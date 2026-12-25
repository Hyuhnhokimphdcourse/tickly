import { fitPrecision } from './precision';
import type { AppData } from './types';
import { SERVICE_LABEL } from './types';
import { watchName } from './util';

/** CSV exports for spreadsheets. UTF-8 with BOM so Excel shows Korean correctly. */
const cell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (rows: unknown[][]) => '\uFEFF' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
const iso = (ms: number) => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

export function readingsCsv(data: AppData): string {
  const byId = new Map(data.watches.map(w => [w.id, w]));
  const rows: unknown[][] = [['watch', 'reference', 'caliber', 'measured_at', 'position', 'rate_s_per_day', 'beat_error_ms', 'amplitude_deg', 'bph', 'lift_angle_deg', 'signal_pct', 'beats', 'seconds']];
  for (const r of data.readings.slice().sort((a, b) => a.at - b.at)) {
    const w = byId.get(r.watchId);
    rows.push([w ? watchName(w) : '', w?.ref ?? '', w?.caliber ?? '', iso(r.at), r.position ?? '', r.rate.toFixed(2),
      r.beatError?.toFixed(2) ?? '', r.amplitude != null ? Math.round(r.amplitude) : '', r.bph, r.liftAngle ?? '', Math.round(r.quality * 100), r.beats, r.seconds]);
  }
  return csv(rows);
}

export function precisionCsv(data: AppData): string {
  const byId = new Map(data.watches.map(w => [w.id, w]));
  const rows: unknown[][] = [['watch', 'cycle_started', 'cycle_rate_s_per_day', 'entry_time', 'offset_s']];
  for (const c of data.cycles.slice().sort((a, b) => a.startedAt - b.startedAt)) {
    const w = byId.get(c.watchId);
    const fit = fitPrecision(c.entries);
    for (const e of c.entries) rows.push([w ? watchName(w) : '', iso(c.startedAt), fit ? fit.rate.toFixed(3) : '', iso(e.t), e.off.toFixed(2)]);
  }
  return csv(rows);
}

export function servicesCsv(data: AppData): string {
  const rows: unknown[][] = [['watch', 'date', 'kind', 'shop', 'cost', 'notes']];
  for (const w of data.watches) for (const s of w.services ?? []) rows.push([watchName(w), s.date, SERVICE_LABEL[s.kind], s.shop, s.cost ?? '', s.notes]);
  return csv(rows);
}

export const stamp = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
};
