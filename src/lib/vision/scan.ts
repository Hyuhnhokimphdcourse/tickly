import type { Candidate, Scan } from './match';

// Native build: needs an ONNX runtime module; not wired yet. Same API as scan.web.ts.
export const scanSupported = false;
export interface ScanResult { scan: Scan; candidates: Candidate[] }
export async function scanPhoto(_uri: string): Promise<ScanResult> { throw new Error('unsupported'); }
