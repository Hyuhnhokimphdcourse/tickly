/** From dial text + dial colour to a short list of catalog models. Rules are app-defined. */
import { CATALOG, type CatalogEntry } from '../catalog';
import type { DialColor } from '../catalog-data';
import type { Img, TextLine } from './ocr';

export interface Learned { entry: CatalogEntry; words: string[]; color: DialColor | null; at: number }
export interface Scan { words: string[]; color: DialColor | null; brand: string | null; day: boolean }
export interface Candidate { entry: CatalogEntry; score: number; learned: boolean; colorMatch: boolean }

const clean = (t: string) => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
/** brands recognised by name; those without catalog entries still fill in the brand field */
const BRANDS = [...new Set(CATALOG.map(e => e.brand)), 'Rolex', 'Omega', 'Tudor', 'Longines', 'Oris', 'Mido', 'Certina', 'Swatch', 'Timex', 'Bulova', 'Junghans', 'Nomos', 'Cartier', 'Breitling', 'IWC', 'Zenith', 'Sinn', 'Laco', 'Steinhart', 'Grand Seiko', 'TAG Heuer', 'Rado', 'Frederique Constant', 'Christopher Ward', 'Baltic', 'San Martin', 'Vostok', 'Fossil', 'Skagen']
  .sort((a, b) => b.length - a.length);

function lev(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let p = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; }
  }
  return d[b.length];
}
/** token found among the words, allowing one wrong letter per five */
function has(words: string[], tok: string): boolean {
  const joined = words.join('|');
  if (joined.includes(tok)) return true;
  return tok.length >= 5 && words.some(w => Math.abs(w.length - tok.length) <= 2 && lev(w, tok) <= Math.floor(tok.length / 5));
}

export function toScan(lines: TextLine[], color: DialColor | null): Scan {
  const words = lines.map(l => clean(l.text)).filter(w => w.length >= 2);
  const brand = BRANDS.find(b => { const c = clean(b); return c.length <= 4 ? words.includes(c) : has(words, c); }) ?? (has(words, 'GSHOCK') ? 'Casio' : null);
  return { words, color, brand, day: words.some(w => DAYS.some(d => w === d || new RegExp(`^${d}[0-9]{1,2}$`).test(w))) };
}

const VOCAB = [...new Set(CATALOG.flatMap(e => e.dial ?? []))];
const linesWith = (tok: string) => new Set(CATALOG.filter(e => e.dial?.includes(tok)).map(e => e.line)).size;
const LINE_N = new Set(CATALOG.map(e => e.line)).size;
const IDF = new Map(VOCAB.map(v => [v, Math.log(1 + LINE_N / linesWith(v))]));
const NEAR: Partial<Record<DialColor, DialColor[]>> = { black: ['grey'], grey: ['black', 'white'], white: ['grey', 'yellow'], orange: ['red', 'brown', 'yellow'], brown: ['orange', 'red'], red: ['orange', 'purple', 'brown'], yellow: ['orange', 'white'] };

export function rank(scan: Scan, learned: Learned[] = [], limit = 3): Candidate[] {
  const out: Candidate[] = [];
  for (const l of learned) {
    if (!l.words.length || !scan.words.length) continue;
    const hit = l.words.filter(w => has(scan.words, w)).length + scan.words.filter(w => has(l.words, w)).length;
    const sim = hit / (l.words.length + scan.words.length);
    const colorMatch = !!scan.color && l.color === scan.color;
    if (sim >= 0.6 && (colorMatch || !l.color || !scan.color)) out.push({ entry: l.entry, score: 20 + sim * 10, learned: true, colorMatch });
  }
  if (scan.brand) {
    // longer words win: 200M inside "WATERRESIST200M" must not also count as the plain phrase's rival
    const seen = VOCAB.filter(v => has(scan.words, v));
    for (const e of CATALOG) {
      if (e.brand !== scan.brand) continue;
      const d = e.dial ?? [];
      let s = 0;
      for (const v of VOCAB) {
        const w = IDF.get(v)!, inLine = d.includes(v) || d.some(x => x.includes(v)), inPhoto = seen.includes(v);
        if (inLine && inPhoto) s += w; else if (inPhoto && !seen.some(x => x !== v && x.includes(v))) s -= 0.6 * w; else if (d.includes(v)) s -= 0.3 * w;
      }
      if (scan.day) s += e.day ? 1 : -1;
      const colorMatch = !!scan.color && e.color === scan.color;
      if (scan.color && e.color) s += colorMatch ? 1.5 : NEAR[scan.color]?.includes(e.color) ? 0.4 : -1;
      out.push({ entry: e, score: s, learned: false, colorMatch });
    }
  }
  out.sort((a, b) => b.score - a.score);
  // one reference per product line, so the short list shows real alternatives
  const res: Candidate[] = [], lines = new Set<string>(), refs = new Set<string>();
  for (const c of out) {
    const k = c.learned ? `my:${c.entry.ref || c.entry.model}` : c.entry.line ?? c.entry.key, r = clean(c.entry.ref ?? c.entry.model);
    if (lines.has(k) || refs.has(r)) continue;
    lines.add(k); refs.add(r); res.push(c);
    if (res.length === limit) break;
  }
  return res;
}

/** Dial colour = most common colour right around the largest line of text (the brand name). */
export function dialColor(im: Img, lines: TextLine[]): DialColor | null {
  const l = lines.slice().sort((a, b) => b.w * b.h - a.w * a.h)[0];
  if (!l) return null;
  const bins = new Map<number, [number, number, number, number]>(), c = Math.cos(l.angle), s = Math.sin(l.angle);
  for (let i = 0; i < 90; i++) for (let j = 0; j < 40; j++) {
    const u = (i / 89 - 0.5) * l.w * 1.15, v = (j / 39 - 0.5) * l.h * 2;
    const x = Math.round(l.cx + u * c - v * s), y = Math.round(l.cy + u * s + v * c);
    if (x < 0 || y < 0 || x >= im.w || y >= im.h) continue;
    const q = (y * im.w + x) * 4, R = im.data[q], G = im.data[q + 1], B = im.data[q + 2];
    const k = ((R >> 5) << 6) | ((G >> 5) << 3) | (B >> 5), e = bins.get(k) ?? [0, 0, 0, 0];
    e[0]++; e[1] += R; e[2] += G; e[3] += B; bins.set(k, e);
  }
  const top = [...bins.values()].sort((a, b) => b[0] - a[0])[0];
  return top ? nameColor(top[1] / top[0], top[2] / top[0], top[3] / top[0]) : null;
}

export function nameColor(r: number, g: number, b: number): DialColor {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), v = mx / 255, sat = mx ? (mx - mn) / mx : 0;
  let h = 0;
  if (mx !== mn) h = (mx === r ? ((g - b) / (mx - mn) + 6) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4) * 60;
  if (v < 0.16 || (v < 0.3 && sat < 0.35)) return 'black';
  if (sat < 0.16 || (v > 0.7 && sat < 0.25)) return v > 0.68 ? 'white' : 'grey';
  if (h < 14 || h >= 340) return 'red';
  if (h < 42) return v < 0.6 ? 'brown' : 'orange';
  if (h < 68) return 'yellow';
  if (h < 172) return 'green';
  if (h < 262) return 'blue';
  return 'purple';
}
