/**
 * Model list behind photo search. Movement specs live once per caliber; each line lists its
 * references with the dial colour. `dial` holds the words printed on that line's dial (typical
 * layout, used only for matching a photo, never shown as a spec).
 * A null spec means no checked source was found: leave it empty rather than guess.
 */
import type { CatalogEntry } from './catalog';
import type { Movement, Source } from './types';

export type DialColor = 'black' | 'white' | 'grey' | 'blue' | 'green' | 'red' | 'orange' | 'yellow' | 'brown' | 'purple';

interface Cal {
  brand: string; name: string; mv: Movement; bph: number | null; la: number | null;
  acc: [number, number] | null; accLabel: string; pr: number | null; jewels: number | null; src: Source[];
}
const s = (title: string, url: string): Source => ({ title, url });
const M = 30.4;

export const CALIBERS: Record<string, Cal> = {
  '4R36': { brand: 'Seiko', name: '4R36', mv: 'auto', bph: 21600, la: 53, acc: [-35, 45], accLabel: '−35/+45 초/일 (Seiko 공식)', pr: 41, jewels: 24, src: [s('Seiko 공식 설명서 — 4R35/4R36 사양', 'https://www.seikowatches.com/instructions/html/SEIKO_4R35_4R36_4R37_4R38_4R39_4R71_4R72_EN/BONDSYkqbeszsf.html'), s('Caliber Corner — 4R35B/4R36A 기술자료 (리프트각 53°)', 'https://calibercorner.com/?p=3726')] },
  '4R35': { brand: 'Seiko', name: '4R35', mv: 'auto', bph: 21600, la: 53, acc: [-35, 45], accLabel: '−35/+45 초/일 (Seiko 공식)', pr: 41, jewels: 23, src: [s('Seiko 공식 설명서 — 4R35/4R36 사양', 'https://www.seikowatches.com/instructions/html/SEIKO_4R35_4R36_4R37_4R38_4R39_4R71_4R72_EN/BONDSYkqbeszsf.html'), s('Caliber Corner — 4R35B/4R36A 기술자료 (리프트각 53°)', 'https://calibercorner.com/?p=3726')] },
  '4R34': { brand: 'Seiko', name: '4R34 (GMT)', mv: 'auto', bph: 21600, la: null, acc: [-35, 45], accLabel: '−35/+45 초/일 (Seiko 공식)', pr: 41, jewels: 24, src: [s('Seiko 공식 설명서 — 4R34 사양', 'https://www.seikowatches.com/instructions/html/SEIKO_4R34_EN/BONDSYkqbeszsf')] },
  '6R35': { brand: 'Seiko', name: '6R35', mv: 'auto', bph: 21600, la: null, acc: [-15, 25], accLabel: '−15/+25 초/일 (Seiko 발표)', pr: 70, jewels: 24, src: [s('Caliber Corner — Seiko 6R35', 'https://calibercorner.com/seiko-caliber-6r35')] },
  '6R55': { brand: 'Seiko', name: '6R55', mv: 'auto', bph: 21600, la: null, acc: [-15, 25], accLabel: '−15/+25 초/일 (Seiko 공식)', pr: 72, jewels: 24, src: [s('Seiko 공식 — 6R55', 'https://www.seikowatches.com/uk-en/products/prospex/6R55'), s('Seiko 보도자료 — 6R55 (21,600진동)', 'https://www.seikowatches.com/us-en/news/2024/pr/20240307-2')] },
  F6922: { brand: 'Orient', name: 'F6922', mv: 'auto', bph: 21600, la: null, acc: [-15, 25], accLabel: '−15/+25 초/일 (Orient 공식)', pr: 40, jewels: 22, src: [s('Orient 설명서 — F69 사양', 'https://www.manualslib.com/manual/1098704/Orient-Aa-F69.html?page=7')] },
  F6724: { brand: 'Orient', name: 'F6724', mv: 'auto', bph: 21600, la: null, acc: [-15, 25], accLabel: '−15/+25 초/일 (Orient 공식)', pr: 40, jewels: 22, src: [s('Orient 설명서 — F67 사양', 'https://www.manualslib.com/manual/1098704/Orient-Aa-F69.html?page=7')] },
  F6722: { brand: 'Orient', name: 'F6722', mv: 'auto', bph: 21600, la: null, acc: [-15, 25], accLabel: '−15/+25 초/일 (Orient 공식)', pr: 40, jewels: 22, src: [s('Orient 공식 — RA-AC0R04N (F6722)', 'https://orient-watch.com/en/orient/collection/contemporary/stretto-date/RA-AC0R04N/')] },
  '8210': { brand: 'Citizen', name: '8210', mv: 'auto', bph: 21600, la: null, acc: [-20, 40], accLabel: '−20/+40 초/일 (Citizen Cal.82** 공식)', pr: 42, jewels: 21, src: [s('Citizen 공식 매뉴얼 — Cal.82**/83** 사양', 'https://citizen.jp/support/manual/pmm05.pdf'), s('WatchTime — Tsuyosa와 8210 (21석, 21,600진동)', 'https://www.watchtime.com/featured/casual-wear-close-up-with-the-citizen-tsuyosa-collection/')] },
  PM80: { brand: 'Tissot', name: 'Powermatic 80.111', mv: 'auto', bph: 21600, la: null, acc: [-2, 8], accLabel: '−2/+8 초/일 (Tissot 공식, Elaborated 등급)', pr: 80, jewels: 23, src: [s('Tissot 공식 — Powermatic 80 (PRX, Le Locle 정확도)', 'https://www.tissotwatches.com/en-in/magazine-news-powermatic-80.html'), s('Your Watch Hub — Powermatic 80.111 (21,600진동, 23석)', 'https://www.yourwatchhub.com/tag/tissot-caliber-powermatic-80-111')] },
  PM80S: { brand: 'Tissot', name: 'Powermatic 80.111', mv: 'auto', bph: 21600, la: null, acc: null, accLabel: '공식 오차 범위 확인 안 됨', pr: 80, jewels: 23, src: [s('Your Watch Hub — Powermatic 80.111', 'https://www.yourwatchhub.com/tag/tissot-caliber-powermatic-80-111')] },
  C07811: { brand: 'Tissot', name: 'Powermatic 80.811 (실리콘)', mv: 'auto', bph: 21600, la: null, acc: null, accLabel: '공식 오차 범위 확인 안 됨', pr: 80, jewels: 25, src: [s('WatchBase — ETA C07.811', 'https://watchbase.com/eta/caliber/c07-811')] },
  'H-10': { brand: 'Hamilton', name: 'H-10', mv: 'auto', bph: 21600, la: null, acc: null, accLabel: '공식 오차 범위 확인 안 됨', pr: 80, jewels: 25, src: [s('Your Watch Hub — Hamilton H-10', 'https://www.yourwatchhub.com/tag/hamilton-caliber-h-10')] },
  'H-50': { brand: 'Hamilton', name: 'H-50', mv: 'manual', bph: 21600, la: null, acc: null, accLabel: '공식 오차 범위 확인 안 됨', pr: 80, jewels: 17, src: [s('WatchBase — Hamilton H-50 ND', 'https://watchbase.com/hamilton/caliber/h-50-nd'), s('Hamilton 공식 — Khaki Field Mechanical', 'https://hamiltonwatch.com/en-ch/h69429931-khaki-field-mechanical.html')] },
  CASIO30: { brand: 'Casio', name: '디지털 쿼츠', mv: 'quartz', bph: null, la: null, acc: [-30 / M, 30 / M], accLabel: '±30 초/월', pr: null, jewels: null, src: [s('sharoma — Casio 모델별 정확도 표기 (비공식 정리)', 'https://sharoma.com/casio.htm')] },
  CASIOX: { brand: 'Casio', name: '디지털 쿼츠', mv: 'quartz', bph: null, la: null, acc: null, accLabel: '공식 오차 범위 확인 안 됨', pr: null, jewels: null, src: [s('Casio 공식 제품 목록', 'https://www.casio.com/us/watches/')] },
};

interface Line { id: string; brand: string; model: string; cal: string; dial: string[]; day?: boolean; src: Source; refs: string }

const WB36 = s('WatchBase — 4R36 탑재 모델', 'https://watchbase.com/seiko/caliber/4r36');
const WB35 = s('WatchBase — 4R35 탑재 모델', 'https://watchbase.com/seiko/caliber/4r35');
const ETA = s('WatchBase — C07.811 탑재 모델', 'https://watchbase.com/eta/caliber/c07-811');
const DIV = ['DIVERS200M', 'AUTOMATIC'];

/** refs: "REF:colour" separated by spaces (k black, w white/silver, g grey, b blue, n green, r red, o orange, y yellow, t brown, p purple, - unknown) */
export const LINES: Line[] = [
  { id: 'srpd', brand: 'Seiko', model: '5 Sports SKX', cal: '4R36', dial: ['5SPORTS', 'AUTOMATIC'], day: true, src: WB36, refs: 'SRPD51:b SRPD53:b SRPD55:k SRPD57:k SRPD59:o SRPD61:n SRPD63:n SRPD65:k SRPD67:t SRPD69:r SRPD71:b SRPD73:k SRPD75:n SRPD76:k SRPD77:n SRPD79:k SRPD81:k SRPD83:k SRPD85:t' },
  { id: 'srpk', brand: 'Seiko', model: '5 Sports SKX 38mm', cal: '4R36', dial: ['5SPORTS', 'AUTOMATIC'], day: true, src: s('Teddy Baldassarre — SRPK33', 'https://teddybaldassarre.com/en-ca/products/5-sports-38mm-srpk33'), refs: 'SRPK33:n' },
  { id: 'srpk0', brand: 'Seiko', model: '5 Sports 레트로 컬러', cal: '4R36', dial: ['5SPORTS', 'AUTOMATIC'], day: true, src: s('Time+Tide — 5 Sports Retro Colour', 'https://timeandtidewatches.com/hands-on-the-seiko-5-sports-retro-colour-collection/'), refs: 'SRPK09:- SRPK11:- SRPK13:-' },
  { id: 'srpg', brand: 'Seiko', model: '5 Sports Field', cal: '4R36', dial: ['5SPORTS', 'AUTOMATIC'], day: true, src: s('The Gadgeteer — SRPG37', 'https://the-gadgeteer.com/?p=550563'), refs: 'SRPG37:k SRPG27:k' },
  { id: 'ssk', brand: 'Seiko', model: '5 Sports GMT', cal: '4R34', dial: ['5SPORTS', 'AUTOMATIC', 'GMT'], src: s('Caliber Corner — 4R34 탑재 모델', 'https://calibercorner.com/seiko-caliber-4r34/'), refs: 'SSK001:k SSK003:b SSK005:o SSK033:w' },
  { id: 'turtle', brand: 'Seiko', model: 'Prospex Turtle', cal: '4R36', dial: DIV, day: true, src: WB36, refs: 'SRP773:b SRP775:k SRP777:k SRP779:k SRP787:k SRP789:k SRPA19:g SRPA21:b SRPB01:n SRPB11:b SRPC23:g SRPC25:b SRPC44:k SRPC49:k SRPD21:b' },
  { id: 'tuna', brand: 'Seiko', model: 'Prospex Diver (Street)', cal: '4R36', dial: DIV, day: true, src: WB36, refs: 'SRPA79:k SRPA81:k SRPA82:k SRPA83:b' },
  { id: 'samurai', brand: 'Seiko', model: 'Prospex Samurai', cal: '4R35', dial: DIV, src: WB35, refs: 'SRPB49:b SRPB51:k SRPB53:b SRPB55:k SRPB97:o SRPB99:k SRPB09:b SRPC43:k SRPD03:g' },
  { id: 'sky', brand: 'Seiko', model: 'Prospex Sky', cal: '4R35', dial: ['AUTOMATIC'], src: WB35, refs: 'SRPB57:k SRPB59:w SRPB61:k' },
  { id: 'land', brand: 'Seiko', model: 'Prospex Land', cal: '4R35', dial: ['AUTOMATIC'], src: WB35, refs: 'SRPA71:k SRPA73:k SRPA75:k SRPA77:k' },
  { id: 'cocktail', brand: 'Seiko', model: 'Presage Cocktail Time', cal: '4R35', dial: ['PRESAGE', 'AUTOMATIC'], src: s('Notebookcheck — Cocktail Time 4R35 신모델', 'https://www.notebookcheck.net/Seiko-unveils-3-new-Presage-Cocktail-Time-automatic-watches-with-sunburst-dials.1336581.0.html'), refs: 'HCB001:- HCB002:- HCB003:-' },
  { id: 'alp35', brand: 'Seiko', model: 'Prospex Alpinist', cal: '6R35', dial: ['AUTOMATIC'], src: s('Seiko 공식 — SPB121J1', 'https://seikowatches.com/ca-en/products/prospex/spb121j1'), refs: 'SPB121:n' },
  { id: 'mas35', brand: 'Seiko', model: 'Prospex 1965 Diver', cal: '6R35', dial: ['AUTOMATIC', 'DIVERS200M', '70HOURS'], src: s('Seiko 보도자료 — SPB143과 후속 모델', 'https://www.seikowatches.com/us-en/news/2024/pr/20240307-2'), refs: 'SPB143:g SPB101:-' },
  { id: 'slim', brand: 'Seiko', model: 'Prospex Slim Turtle', cal: '6R35', dial: ['AUTOMATIC', 'DIVERS200M'], src: s('The Watchology — SPB317 (6R35)', 'https://thewatchology.com/articles/seiko/seiko-4r36-vs-6r35-vs-6r55/'), refs: 'SPB317:k' },
  { id: 'mas55', brand: 'Seiko', model: 'Prospex 1965 Heritage Diver', cal: '6R55', dial: ['AUTOMATIC', 'DIVERS300M'], src: s('Worn & Wound — SPB451/SPB453', 'https://wornandwound.com/review/video-review-the-seiko-prospex-spb451-and-spb453-divers/'), refs: 'SPB451:k SPB453:b SPB455:g' },
  { id: 'alp55', brand: 'Seiko', model: 'Prospex Alpinist', cal: '6R55', dial: ['AUTOMATIC'], src: s('Notebookcheck — Alpinist 6R55', 'https://www.notebookcheck.net/Seiko-launches-three-new-Prospex-Alpinist-stainless-steel-watches-refreshed-with-6R55-movement.1134604.0.html'), refs: 'SPB503:- SPB505:- SPB507:-' },

  { id: 'tsuyosa', brand: 'Citizen', model: 'Tsuyosa', cal: '8210', dial: ['AUTOMATIC'], src: s('Citizen 공식 — NJ0150 (8210)', 'https://www.citizenwatch.com/ca/en/product/NJ0150-56X.html?cgid=mens-sport'), refs: 'NJ0150-56E:k NJ0150-56L:b NJ0150-56X:n NJ0150-56Z:y NJ0150-56A:w NJ0150-56W:-' },
  { id: 'shore', brand: 'Citizen', model: 'Tsuyosa Shore', cal: '8210', dial: ['AUTOMATIC'], src: s('Notebookcheck — Tsuyosa Shore', 'https://www.notebookcheck.net/New-Citizen-stainless-steel-watches-launched-with-Caliber-8210-and-sapphire-crystal.1230611.0.html'), refs: 'NJ0230-59L:b NJ0231-56L:b NJ0232-53X:n NJ0234-58X:r' },

  { id: 'kamasu', brand: 'Orient', model: 'Mako III Kamasu', cal: 'F6922', dial: ['AUTOMATIC', 'WATERRESIST200M'], day: true, src: s('Orient UK — RA-AA0004E (F6922)', 'https://www.orientwatch.co.uk/or/en_GB/c/orient-mako/p/RA-AA0004E'), refs: 'RA-AA0001B:k RA-AA0002L:b RA-AA0003R:r RA-AA0004E:n RA-AA0810N:g RA-AA0812L:b' },
  { id: 'mako', brand: 'Orient', model: 'Mako', cal: 'F6922', dial: ['AUTOMATIC', 'WATERRESIST200M'], day: true, src: s('Europa Star — Mako 아라비아 숫자 모델', 'https://www.europastar.com/1004113601.html'), refs: 'RA-AA0818L:b RA-AA0819N:g RA-AA0820R:r RA-AA0821S:w' },
  { id: 'bambino38', brand: 'Orient', model: 'Bambino 38', cal: 'F6724', dial: ['AUTOMATIC', 'WATERRESIST'], src: s('Europa Star — Bambino 38 (F6724)', 'https://www.europastar.com/1004114560.html'), refs: 'RA-AC0M01S:w RA-AC0M06L:b RA-AC0M09E:n RA-AC0M10L:b RA-AC0M14L:b RA-AC0M15Y:t' },
  { id: 'bambino', brand: 'Orient', model: 'Bambino', cal: 'F6724', dial: ['AUTOMATIC', 'WATERRESIST'], src: s('Europa Star — Bambino RA-AC0P01E', 'https://www.europastar.com/watch-gallery/1004113562-orient-classic-collection-bambino-model-light.html'), refs: 'RA-AC0P01E:n' },
  { id: 'stretto', brand: 'Orient', model: 'Stretto Date', cal: 'F6722', dial: ['AUTOMATIC', 'WATERRESIST'], src: s('Orient 공식 — RA-AC0R04N', 'https://orient-watch.com/en/orient/collection/contemporary/stretto-date/RA-AC0R04N/'), refs: 'RA-AC0R04N:g' },
  { id: 'symphony', brand: 'Orient', model: 'Classic RA-AC0E', cal: 'F6722', dial: ['AUTOMATIC', 'WATERRESIST'], src: s('Caliber Corner — F6722 탑재 모델', 'https://calibercorner.com/orient-caliber-f6722/orient-symphony-3-f6722-black-gold/'), refs: 'RA-AC0E01B:k RA-AC0E02S:w RA-AC0E04L:b RA-AC0E05N:g RA-AC0E06E:n' },

  { id: 'prx', brand: 'Tissot', model: 'PRX Powermatic 80', cal: 'PM80', dial: ['1853', 'POWERMATIC80'], src: s('Tissot 공식 — PRX Powermatic 80', 'https://tissotwatches.com/en-ie/T1374071105100.html'), refs: 'T137.407.11.041.00:b T137.407.11.051.00:k T137.407.11.091.00:n T137.407.16.051.00:k T137.407.21.031.00:w T137.407.33.041.00:b T137.407.33.051.00:k' },
  { id: 'lelocle', brand: 'Tissot', model: 'Le Locle Powermatic 80', cal: 'PM80', dial: ['1853', 'LELOCLE', 'AUTOMATIC'], src: s('Tissot 공식 — Le Locle Powermatic 80', 'https://tissotwatches.com/en-ie/T0064071105300.html'), refs: 'T006.407.11.053.00:k T006.407.36.033.00:w' },
  { id: 'seastar', brand: 'Tissot', model: 'Seastar 1000 Powermatic 80', cal: 'PM80S', dial: ['1853', 'SEASTAR', 'POWERMATIC80'], src: s('Ethos — Seastar T120.407', 'https://www.ethoswatches.com/product-tissot-t-sport-t120-407-11-081-01.html'), refs: 'T120.407.17.051.00:k T120.407.11.081.01:g' },
  { id: 'seastars', brand: 'Tissot', model: 'Seastar 1000 Silicium', cal: 'C07811', dial: ['1853', 'SEASTAR', 'POWERMATIC80', 'SILICIUM'], src: ETA, refs: 'T120.407.11.041.01:b T120.407.17.041.01:b' },
  { id: 'gentleman', brand: 'Tissot', model: 'Gentleman Powermatic 80', cal: 'C07811', dial: ['1853', 'POWERMATIC80', 'SILICIUM'], src: ETA, refs: 'T127.407.11.031.00:w T127.407.11.041.00:b T127.407.11.051.00:k T127.407.11.061.00:g T127.407.11.091.01:n T127.407.16.031.00:w T127.407.16.041.00:b T127.407.16.051.00:k T927.407.41.031.00:w T927.407.46.041.01:b T927.407.46.061.01:g T927.407.46.291.00:t' },
  { id: 'ballade', brand: 'Tissot', model: 'Ballade Powermatic 80', cal: 'C07811', dial: ['1853', 'POWERMATIC80', 'CHRONOMETER'], src: ETA, refs: 'T108.408.11.037.00:w T108.408.11.057.00:k T108.408.16.037.00:w T108.408.16.057.00:k T108.408.22.037.00:w' },

  { id: 'khakimech', brand: 'Hamilton', model: 'Khaki Field Mechanical', cal: 'H-50', dial: ['KHAKI'], src: s('Hamilton 공식 — Khaki Field Mechanical', 'https://hamiltonwatch.com/en-ch/h69429931-khaki-field-mechanical.html'), refs: 'H69439931:k H69439531:k H69439411:w H69439910:w H69439940:b H69439901:t H69439363:- H69439131:-' },
  { id: 'khakiauto', brand: 'Hamilton', model: 'Khaki Field Auto', cal: 'H-10', dial: ['KHAKI', 'AUTOMATIC'], src: s('Hamilton 공식 — H70455533', 'https://www.hamiltonwatch.com/zhs-mo/h70455533-khaki-field-auto.html'), refs: 'H70455533:k H70575733:-' },
  { id: 'pilot', brand: 'Hamilton', model: 'Khaki Aviation Pilot Pioneer', cal: 'H-50', dial: ['KHAKI'], src: s('Hamilton 공식 — H76419931', 'https://www.hamiltonwatch.com/en-my/h76419931-khaki-pilot.html'), refs: 'H76419931:k' },

  { id: 'f91', brand: 'Casio', model: 'F-91W', cal: 'CASIOX', dial: ['F91W', 'ALARMCHRONOGRAPH', 'WATERRESIST'], src: s('Casio 공식 — F-91W-1', 'https://www.casio.com/us/watches/casio/product.F-91W-1/spec/'), refs: 'F-91W:-' },
  { id: 'a158', brand: 'Casio', model: 'A158W', cal: 'CASIO30', dial: ['ALARMCHRONO', 'WATERRESIST'], src: s('Casio 공식 — A158W', 'https://www.casio.com/in/watches/casio/standard/vintage/a158w/'), refs: 'A158W:-' },
  { id: 'ae1200', brand: 'Casio', model: 'AE-1200WH', cal: 'CASIO30', dial: ['WORLDTIME', '10YEARBATTERY', 'ILLUMINATOR'], src: s('sharoma — Casio 정리', 'https://sharoma.com/casio.htm'), refs: 'AE-1200WH:-' },
  { id: 'dw6900', brand: 'Casio', model: 'G-SHOCK DW-6900', cal: 'CASIO30', dial: ['GSHOCK'], src: s('sharoma — Casio 정리', 'https://sharoma.com/casio.htm'), refs: 'DW-6900U:-' },
  { id: 'gwm5610', brand: 'Casio', model: 'G-SHOCK GW-M5610 (전파·솔라)', cal: 'CASIOX', dial: ['GSHOCK', 'TOUGHSOLAR', 'MULTIBAND6'], src: s('sharoma — Casio 정리', 'https://sharoma.com/casio.htm'), refs: 'GW-M5610U:-' },
];

const COL: Record<string, DialColor> = { k: 'black', w: 'white', g: 'grey', b: 'blue', n: 'green', r: 'red', o: 'orange', y: 'yellow', t: 'brown', p: 'purple' };

export function calEntry(id: string): CatalogEntry {
  const c = CALIBERS[id];
  return {
    key: `cal:${id}`, match: [], brand: c.brand, model: '', caliber: c.name, movement: c.mv, bph: c.bph, liftAngle: c.la,
    accMin: c.acc?.[0] ?? null, accMax: c.acc?.[1] ?? null, accLabel: c.accLabel, powerReserveH: c.pr,
    powerReserveLabel: c.pr ? `파워리저브 ${c.pr}시간` : '', jewels: c.jewels, serviceYears: null, sources: c.src,
  };
}

export const MODELS: CatalogEntry[] = LINES.flatMap(l => l.refs.split(' ').map(r => {
  const [ref, c] = [r.slice(0, r.lastIndexOf(':')), r.slice(r.lastIndexOf(':') + 1)];
  const base = calEntry(l.cal);
  return { ...base, key: `m:${ref}`, match: [ref.toLowerCase()], model: l.model, ref, line: l.id, dial: l.dial, day: l.day, color: COL[c], sources: [l.src, ...base.sources] };
}));
