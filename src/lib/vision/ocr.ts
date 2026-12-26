/**
 * Dial text reader: PP-OCRv4 (text detection + recognition) run with ONNX Runtime on the device.
 * Platform-free: the caller passes an RGBA image and two inference functions, so the same code runs
 * in the browser and in the Node tests.
 * Models: PaddleOCR PP-OCRv4 mobile via the npm package @gutenye/ocr-models (MIT).
 */
export interface Img { w: number; h: number; data: Uint8ClampedArray | Uint8Array }
export interface Tensor { data: Float32Array; dims: readonly number[] }
export type Infer = (t: Tensor) => Promise<Tensor>;
export interface TextLine {
  text: string;
  score: number;
  /** centre, size and direction in source pixels */
  cx: number; cy: number; w: number; h: number; angle: number;
}

const DET_SIDE = 960;

function sample(im: Img, x: number, y: number, c: number): number {
  x = Math.max(0, Math.min(im.w - 1.001, x)); y = Math.max(0, Math.min(im.h - 1.001, y));
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = (y0 * im.w + x0) * 4 + c, d = im.data, W = im.w * 4;
  const a = d[i], b = d[i + 4] ?? a, e = d[i + W] ?? a, f = d[i + W + 4] ?? a;
  return (a * (1 - fx) + b * fx) * (1 - fy) + (e * (1 - fx) + f * fx) * fy;
}

/** Smallest rotated rectangle around a point set (angles tried in 2° steps, enough for text lines). */
function minRect(px: number[], py: number[]) {
  let best = { area: Infinity, cx: 0, cy: 0, w: 0, h: 0, a: 0 };
  for (let k = 0; k < 90; k += 2) {
    const a = (k * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (let i = 0; i < px.length; i++) {
      const u = px[i] * c + py[i] * s, v = -px[i] * s + py[i] * c;
      if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
    }
    const w = u1 - u0 + 1, h = v1 - v0 + 1;
    if (w * h < best.area) {
      const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2;
      best = { area: w * h, cx: mu * c - mv * s, cy: mu * s + mv * c, w, h, a };
    }
  }
  if (best.h > best.w) best = { ...best, w: best.h, h: best.w, a: best.a + Math.PI / 2 };
  return best;
}

async function detect(im: Img, det: Infer) {
  const k = Math.min(1.5, DET_SIDE / Math.max(im.w, im.h));
  const W = Math.max(32, Math.round((im.w * k) / 32) * 32), H = Math.max(32, Math.round((im.h * k) / 32) * 32);
  const x = new Float32Array(3 * W * H), mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let c = 0; c < 3; c++) {
    x[c * W * H + j * W + i] = (sample(im, ((i + 0.5) * im.w) / W - 0.5, ((j + 0.5) * im.h) / H - 0.5, c) / 255 - mean[c]) / std[c];
  }
  const p = (await det({ data: x, dims: [1, 3, H, W] })).data;
  const seen = new Uint8Array(W * H), boxes: { cx: number; cy: number; w: number; h: number; a: number }[] = [];
  const stack: number[] = [];
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || p[s] < 0.3) continue;
    const px: number[] = [], py: number[] = []; let sum = 0, n = 0;
    stack.push(s); seen[s] = 1;
    while (stack.length) {
      const q = stack.pop()!, qx = q % W, qy = (q / W) | 0;
      sum += p[q]; n++;
      let edge = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = qx + dx, ny = qy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) { edge = true; continue; }
        const r = ny * W + nx;
        if (p[r] < 0.3) { edge = true; continue; }
        if (!seen[r]) { seen[r] = 1; stack.push(r); }
      }
      if (edge) { px.push(qx); py.push(qy); }
    }
    if (n < 24 || sum / n < 0.5) continue;
    const b = minRect(px, py);
    if (b.h < 3) continue;
    const grow = (b.w * b.h * 1.6) / (2 * (b.w + b.h)); // DB "unclip"
    boxes.push({ cx: (b.cx * im.w) / W, cy: (b.cy * im.h) / H, w: ((b.w + 2 * grow) * im.w) / W, h: ((b.h + 2 * grow) * im.h) / H, a: b.a });
  }
  return boxes.sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 24);
}

async function read(im: Img, b: { cx: number; cy: number; w: number; h: number; a: number }, rec: Infer, keys: string[]) {
  const H = 48, W = Math.max(48, Math.min(960, Math.ceil((b.w / b.h) * H)));
  const x = new Float32Array(3 * W * H), c = Math.cos(b.a), s = Math.sin(b.a);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = ((i + 0.5) / W - 0.5) * b.w, v = ((j + 0.5) / H - 0.5) * b.h;
    for (let ch = 0; ch < 3; ch++) x[ch * W * H + j * W + i] = sample(im, b.cx + u * c - v * s, b.cy + u * s + v * c, ch) / 127.5 - 1;
  }
  const o = await rec({ data: x, dims: [1, 3, H, W] });
  const T = o.dims[1], C = o.dims[2];
  let text = '', last = 0, sum = 0, n = 0;
  for (let t = 0; t < T; t++) {
    let k = 0, m = -1;
    for (let q = 0; q < C; q++) {
      // dials carry Latin text: ignore every other script of the dictionary
      if (q !== 0 && q !== C - 1 && keys[q - 1].charCodeAt(0) > 126) continue;
      const v = o.data[t * C + q]; if (v > m) { m = v; k = q; }
    }
    if (k !== 0 && k !== last) { text += k === C - 1 ? ' ' : keys[k - 1]; sum += m; n++; }
    last = k;
  }
  return { text: text.trim(), score: n ? sum / n : 0 };
}

export async function readDial(im: Img, det: Infer, rec: Infer, keys: string[]): Promise<TextLine[]> {
  const out: TextLine[] = [];
  for (const b of await detect(im, det)) {
    const up = await read(im, b, rec, keys);
    let best = up, a = b.a;
    if (up.score < 0.93) { // may be upside down (or a watch photographed from the other side)
      const down = await read(im, { ...b, a: b.a + Math.PI }, rec, keys);
      if (down.score > up.score) { best = down; a += Math.PI; }
    }
    if (best.text.length >= 2 && best.score > 0.55) out.push({ ...best, cx: b.cx, cy: b.cy, w: b.w, h: b.h, angle: a });
  }
  return out;
}
