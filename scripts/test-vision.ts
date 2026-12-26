/** Drawn test dials (not product photos) through the real models, plus matcher rules. */
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import { CATALOG } from '../src/lib/catalog';
import { dialColor, rank, toScan, type Learned } from '../src/lib/vision/match';
import { readDial, type Infer } from '../src/lib/vision/ocr';
const req = createRequire(process.cwd() + '/package.json');
let fail = 0;
const check = (n: string, ok: boolean, info = '') => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n} ${info}`); };
const L = (...t: string[]) => t.map(text => ({ text, score: 1, cx: 0, cy: 0, w: 1, h: 1, angle: 0 }));
const top = (c: any, ...t: string[]) => rank(toScan(L(...t), c)).map(x => x.entry.ref ?? x.entry.model);

(async () => {
  const ort = req('onnxruntime-node'), sharp = req('sharp'), A = 'node_modules/@gutenye/ocr-models/assets/';
  const mk = async (f: string): Promise<Infer> => { const s = await ort.InferenceSession.create(A + f); return async t => (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', t.data, t.dims) }))[s.outputNames[0]]; };
  const det = await mk('ch_PP-OCRv4_det_infer.onnx'), rec = await mk('ch_PP-OCRv4_rec_infer.onnx');
  const keys = readFileSync(A + 'ppocr_keys_v1.txt', 'utf8').replace(/\n$/, '').split('\n');
  const want: Record<string, [string, string]> = { casio: ['Casio', 'black'], citizen: ['Citizen', 'black'], hamilton: ['Hamilton', 'black'], orient: ['Orient', 'white'], seiko5: ['Seiko', 'blue'], tissot: ['Tissot', 'blue'] };
  const dir = 'scripts/fixtures/dials/';
  for (const f of readdirSync(dir)) {
    const { data, info } = await sharp(dir + f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const im = { w: info.width, h: info.height, data }, lines = await readDial(im, det, rec, keys), sc = toScan(lines, dialColor(im, lines));
    const [b, c] = want[f.split('_')[0]];
    check(f, sc.brand === b && sc.color === c, `${sc.brand}/${sc.color} → ${rank(sc).map(x => x.entry.ref).join(', ')}`);
  }
  check('5 Sports, blue, day window', /^SRPD(51|53|71)$/.test(top('blue', 'SEIKO', '5SPORTS', 'AUTOMATIC', 'SAT14')[0]!), top('blue', 'SEIKO', '5SPORTS', 'AUTOMATIC', 'SAT14').join());
  check('misread letters', top('red', 'ORlENT', 'AUTOMATIC', 'WATER RESIST 200m')[0] === 'RA-AA0003R', top('red', 'ORlENT', 'AUTOMATIC', 'WATER RESIST 200m').join());
  check('PRX over Gentleman/Seastar', top('blue', 'TISSOT', '1853', 'POWERMATIC 80')[0] === 'T137.407.11.041.00', top('blue', 'TISSOT', '1853', 'POWERMATIC 80').join());
  check('Seastar', top('blue', 'TISSOT', '1853', 'SEASTAR 1000', 'POWERMATIC 80', 'SILICIUM')[0]!.startsWith('T120.407'));
  check('Khaki manual vs auto', top('black', 'HAMILTON', 'KHAKI')[0] === 'H69439931' && top('black', 'HAMILTON', 'KHAKI', 'AUTOMATIC')[0] === 'H70455533');
  check('Citizen diver / Eco-Drive', top(null, 'CITIZEN', 'AUTOMATIC', "DIVER'S 200m")[0] === 'NY0040-09W' && top(null, 'CITIZEN', 'Eco-Drive', "DIVER'S 200m")[0] === 'BN0266-07E');
  check('unknown brand gives no guess', rank(toScan(L('ROLEX', 'OYSTER PERPETUAL'), 'black')).length === 0 && toScan(L('ROLEX'), null).brand === 'Rolex');
  check('no text gives nothing', rank(toScan([], null)).length === 0);
  const my: Learned = { at: 1, words: ['ROLEX', 'OYSTERPERPETUAL'], color: 'black', entry: { ...CATALOG[0], key: 'my:1', brand: 'Rolex', model: 'Explorer', ref: '124270' } };
  check('learned photo is found again', rank(toScan(L('ROLEX', 'OYSTER PERPETUAL', 'SWISSMADE'), 'black'), [my])[0]?.entry.model === 'Explorer');
  check('learned photo does not hijack others', !rank(toScan(L('SEIKO', '5SPORTS'), 'black'), [my]).some(x => x.learned));
  check('every model has a source and unique key', CATALOG.every(e => e.sources.length && e.sources.every(s => /^https:/.test(s.url))) && new Set(CATALOG.map(e => e.key)).size === CATALOG.length, `${CATALOG.length} models`);
  console.log(fail ? `${fail} failing` : 'all vision cases pass');
  process.exit(fail ? 1 : 0);
})();
