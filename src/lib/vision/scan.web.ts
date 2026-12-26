import { loadLearned } from './learn';
import { dialColor, rank, toScan, type Candidate, type Scan } from './match';
import { readDial, type Infer, type Tensor } from './ocr';

export const scanSupported = true;
export interface ScanResult { scan: Scan; candidates: Candidate[] }

interface Ort {
  env: { wasm: { wasmPaths: string; numThreads: number } };
  Tensor: new (t: string, d: Float32Array, dims: readonly number[]) => unknown;
  InferenceSession: { create(url: string, o: object): Promise<{ inputNames: string[]; outputNames: string[]; run(f: Record<string, unknown>): Promise<Record<string, { data: Float32Array; dims: number[] }>> }> };
}
interface Engine { det: Infer; rec: Infer; keys: string[] }
let engine: Promise<Engine> | null = null;

/** ~30 MB, fetched on first use only and then kept by the service worker for offline use. */
async function load(): Promise<Engine> {
  const base = `${(process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '')}/ocr/`;
  const w = window as unknown as { ort?: Ort };
  if (!w.ort) await new Promise<void>((ok, no) => {
    const s = document.createElement('script');
    s.src = `${base}ort.wasm.min.js`; s.onload = () => ok(); s.onerror = () => { s.remove(); no(new Error('ort')); };
    document.head.appendChild(s);
  });
  const ort = w.ort!;
  ort.env.wasm.wasmPaths = new URL(base, location.href).href;
  ort.env.wasm.numThreads = 1; // GitHub Pages sends no cross-origin isolation headers
  const mk = async (f: string): Promise<Infer> => {
    const s = await ort.InferenceSession.create(base + f, { executionProviders: ['wasm'] });
    return async (t: Tensor) => (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', t.data, t.dims) }))[s.outputNames[0]];
  };
  const r = await fetch(`${base}keys.txt`);
  if (!r.ok) throw new Error('keys');
  const keys = (await r.text()).replace(/\n$/, '').split('\n');
  const det = await mk('det.onnx'), rec = await mk('rec.onnx');
  return { det, rec, keys };
}

export async function scanPhoto(uri: string): Promise<ScanResult> {
  engine ??= load();
  let e: Engine;
  try { e = await engine; } catch (x) { engine = null; throw x; }
  const img = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = uri; });
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, c.width, c.height);
  const im = { w: c.width, h: c.height, data: g.getImageData(0, 0, c.width, c.height).data };
  const lines = await readDial(im, e.det, e.rec, e.keys);
  const scan = toScan(lines, dialColor(im, lines));
  return { scan, candidates: rank(scan, await loadLearned()) };
}
