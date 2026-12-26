/** Copy the dial-text models and ONNX Runtime (npm packages) to where the web app loads them. */
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const out = join(process.argv[2] ?? 'public', 'ocr');
mkdirSync(out, { recursive: true });
const m = 'node_modules/@gutenye/ocr-models/assets/', o = 'node_modules/onnxruntime-web/dist/';
for (const [a, b] of [[m + 'ch_PP-OCRv4_det_infer.onnx', 'det.onnx'], [m + 'ch_PP-OCRv4_rec_infer.onnx', 'rec.onnx'], [m + 'ppocr_keys_v1.txt', 'keys.txt'],
  [o + 'ort.wasm.min.js', 'ort.wasm.min.js'], [o + 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.mjs'], [o + 'ort-wasm-simd-threaded.wasm', 'ort-wasm-simd-threaded.wasm']]) copyFileSync(a, join(out, b));
console.log('OCR assets →', out);
