import TickMic from '../../modules/tick-mic/src/TickMicModule';
import { base64ToArrayBuffer } from './base64';
import type { MicHandlers, MicPermission, MicSession } from './mic.types';

/** No-op on iOS native; see mic.web.ts. */
export function primeAudio() {}

const UNSUPPORTED = '이 기기에서는 아직 마이크 측정을 지원하지 않습니다. 웹 버전을 이용해 주세요.';

export function micPermission(): MicPermission {
  return TickMic?.getPermissionStatus() ?? 'denied';
}

export async function requestMic(): Promise<boolean> {
  if (!TickMic) throw new Error(UNSUPPORTED);
  return TickMic.requestPermission();
}

export async function startMic(h: MicHandlers): Promise<MicSession> {
  const mic = TickMic;
  if (!mic) throw new Error(UNSUPPORTED);
  const audioSub = mic.addListener('onAudio', e => {
    const buf = base64ToArrayBuffer(e.data);
    h.onSamples(new Float32Array(buf, 0, Math.floor(buf.byteLength / 4)), e.sampleRate);
  });
  const intSub = mic.addListener('onInterruption', e => {
    if (e.type === 'began') h.onInterrupted?.();
  });
  try {
    const sampleRate = await mic.start({ preferredSampleRate: 48000, bufferSize: 4096, useBottomMic: true });
    return {
      sampleRate,
      info: () => `iOS · ${Math.round(sampleRate / 100) / 10} kHz · 내장 마이크`,
      stop() {
        mic.stop();
        audioSub.remove();
        intSub.remove();
      },
    };
  } catch (err) {
    audioSub.remove();
    intSub.remove();
    throw err;
  }
}
