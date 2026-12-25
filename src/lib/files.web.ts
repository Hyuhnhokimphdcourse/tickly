/** Web: save a text file through the share sheet (iOS) or as a download, and pick one back. */
export const filePickSupported = true;

export async function saveTextFile(name: string, text: string, mime: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const blob = new Blob([text], { type: mime });
  const file = new File([blob], name, { type: mime });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  // the share sheet is the only way to keep a file in an installed iOS web app
  if (nav.share && nav.canShare?.({ files: [file] }) && /iPhone|iPad|iPod|Android/.test(navigator.userAgent)) {
    try {
      await nav.share({ files: [file], title: name });
      return 'shared';
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}

export function pickTextFile(accept: string): Promise<{ name: string; text: string } | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.onchange = async () => {
      const f = input.files?.[0];
      if (!f) { resolve(null); return; }
      try { resolve({ name: f.name, text: await f.text() }); } catch (e) { reject(e); }
    };
    input.click();
  });
}

/** Share a short text (share sheet where available, otherwise the clipboard). */
export async function shareText(text: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
  if (nav.share && /iPhone|iPad|iPod|Android/.test(navigator.userAgent)) {
    try { await nav.share({ text }); return 'shared'; } catch (e) { if (e instanceof Error && e.name === 'AbortError') return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(text); return 'copied'; } catch { return 'failed'; }
}
