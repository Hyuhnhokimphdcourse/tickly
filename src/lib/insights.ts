import { diagnose, type Level } from './diagnose';
import { fitPrecision } from './precision';
import type { AppData, Watch } from './types';
import { DAY_MS, fmtSpan, watchName, YEAR_MS } from './util';

/** Collection-wide to-do list: what to measure, log or service next. Rules are app-defined. */
export interface Todo {
  key: string;
  level: Level;
  title: string;
  detail: string;
  watchId: string;
  action: 'measure' | 'log' | 'detail' | 'backup';
}

const RANK: Record<Level, number> = { bad: 0, warn: 1, none: 2, good: 3 };

/** Next recommended overhaul from the last service (or purchase) date and the interval in years. */
export function serviceDue(w: Watch, now = Date.now()): { due: number; overdue: boolean; base: 'service' | 'acquired' } | null {
  const baseStr = w.lastService || w.acquired;
  if (!baseStr || w.spec.serviceYears == null) return null;
  const base = Date.parse(baseStr);
  if (!isFinite(base)) return null;
  const due = base + w.spec.serviceYears * YEAR_MS;
  return { due, overdue: due < now, base: w.lastService ? 'service' : 'acquired' };
}

export function todos(data: AppData, now = Date.now(), opts: { syncOn?: boolean } = {}): Todo[] {
  const out: Todo[] = [];
  // everything lives on this device unless it is backed up somewhere
  const recorded = data.readings.length + data.cycles.length > 0;
  const lastBackup = data.settings.lastBackupAt ?? 0;
  if (recorded && !opts.syncOn && now - lastBackup > 30 * DAY_MS) {
    out.push({
      key: 'backup', level: 'warn', title: lastBackup ? `백업한 지 ${Math.floor((now - lastBackup) / DAY_MS)}일` : '아직 백업이 없습니다',
      detail: '기록은 이 기기에만 있습니다. 아래 「백업 파일 저장」이나 구글 드라이브 연결로 지켜 두세요.', watchId: '', action: 'backup',
    });
  }
  for (const w of data.watches.filter(x => !x.archived)) {
    const name = watchName(w);
    const rs = data.readings.filter(r => r.watchId === w.id);
    const last = rs.reduce((m, r) => Math.max(m, r.at), 0);
    const cycles = data.cycles.filter(c => c.watchId === w.id);
    const open = cycles.find(c => c.endedAt == null);
    if (w.movement !== 'quartz') {
      if (!rs.length) out.push({ key: `m${w.id}`, level: 'none', title: `${name} 첫 측정`, detail: '타임그래퍼로 한 번 재 두면 이후 변화와 비교할 수 있습니다.', watchId: w.id, action: 'measure' });
      else if (now - last > 30 * DAY_MS) out.push({ key: `m${w.id}`, level: 'none', title: `${name} 측정한 지 ${Math.floor((now - last) / DAY_MS)}일`, detail: '한 달에 한 번 정도 재면 추세가 보입니다.', watchId: w.id, action: 'measure' });
    } else if (!cycles.length) {
      out.push({ key: `q${w.id}`, level: 'none', title: `${name} 월차 확인`, detail: '쿼츠는 정밀 로그를 1주 이상 기록해 한 달 오차를 봅니다.', watchId: w.id, action: 'log' });
    }
    if (open) {
      const lastT = open.entries.length ? open.entries[open.entries.length - 1].t : open.startedAt;
      if (now - lastT > 7 * DAY_MS) out.push({ key: `l${w.id}`, level: 'none', title: `${name} 정밀 로그 기록할 때`, detail: `마지막 기록이 ${Math.floor((now - lastT) / DAY_MS)}일 전입니다.`, watchId: w.id, action: 'log' });
    }
    const due = serviceDue(w, now);
    if (due) {
      const days = Math.round((due.due - now) / DAY_MS);
      if (days < 0) out.push({ key: `s${w.id}`, level: 'warn', title: `${name} 오버홀 주기 지남`, detail: `권장 주기 ${w.spec.serviceYears}년에서 ${fmtSpan(-days)} 지났습니다.`, watchId: w.id, action: 'detail' });
      else if (days <= 90) out.push({ key: `s${w.id}`, level: 'none', title: `${name} 오버홀 ${days}일 남음`, detail: `권장 주기 ${w.spec.serviceYears}년 기준입니다.`, watchId: w.id, action: 'detail' });
    }
    const dg = diagnose(w, data.readings, data.cycles, now);
    if (dg.level === 'bad' || dg.level === 'warn') {
      if (!out.some(t => t.key === `s${w.id}` && dg.findings.every(f => f.level !== 'bad'))) {
        out.push({ key: `d${w.id}`, level: dg.level, title: `${name}: ${dg.verdict}`, detail: dg.summary, watchId: w.id, action: 'detail' });
      }
    }
  }
  return out.sort((a, b) => RANK[a.level] - RANK[b.level]).slice(0, 6);
}

/** Seven-day summary for the 기록 tab. */
export function weekly(data: AppData, now = Date.now()) {
  const from = now - 7 * DAY_MS;
  const week = data.readings.filter(r => r.at >= from);
  const worn: Record<string, number> = {};
  for (const [day, ids] of Object.entries(data.wear)) {
    const t = Date.parse(day);
    if (isFinite(t) && t >= from - DAY_MS) for (const id of ids) worn[id] = (worn[id] ?? 0) + 1;
  }
  const top = Object.entries(worn).sort((a, b) => b[1] - a[1])[0];
  const best = week.slice().sort((a, b) => Math.abs(a.rate) - Math.abs(b.rate))[0];
  const logs = data.cycles.filter(c => c.entries.some(e => e.t >= from)).length;
  return {
    count: week.length,
    avg: week.length ? week.reduce((s, r) => s + r.rate, 0) / week.length : null,
    topWatch: top ? data.watches.find(w => w.id === top[0]) : undefined,
    topDays: top?.[1] ?? 0,
    best,
    bestWatch: best ? data.watches.find(w => w.id === best.watchId) : undefined,
    logs,
    fitOf: (watchId: string) => {
      const c = data.cycles.filter(x => x.watchId === watchId).sort((a, b) => b.startedAt - a.startedAt)[0];
      return c ? fitPrecision(c.entries) : null;
    },
  };
}
