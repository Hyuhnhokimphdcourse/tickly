import { Share } from 'react-native';

/** Native: hand the text to the share sheet (save to Files, AirDrop, mail…). Same API as files.web.ts. */
export const filePickSupported = false;

export async function saveTextFile(name: string, text: string, _mime: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const r = await Share.share({ message: text, title: name });
  return r.action === Share.dismissedAction ? 'cancelled' : 'shared';
}

export async function pickTextFile(_accept: string): Promise<{ name: string; text: string } | null> {
  return null;
}

export async function shareText(text: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  try {
    const r = await Share.share({ message: text });
    return r.action === Share.dismissedAction ? 'cancelled' : 'shared';
  } catch {
    return 'failed';
  }
}
