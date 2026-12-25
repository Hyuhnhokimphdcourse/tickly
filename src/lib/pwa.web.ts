import { useSyncExternalStore } from 'react';

/** Installable web app: service worker, persistent storage, and the install prompt. */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => { snap = compute(); listeners.forEach(l => l()); };

export const pwaSupported = true;

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

export function initPwa() {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as BeforeInstallPromptEvent; emit(); });
  window.addEventListener('appinstalled', () => { installed = true; deferred = null; emit(); });
  // ask the browser not to evict our local data under storage pressure
  void navigator.storage?.persist?.().catch(() => {});
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  const base = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '') + '/';
  void navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(() => {});
}

export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false;
  const e = deferred;
  deferred = null;
  await e.prompt();
  const { outcome } = await e.userChoice;
  emit();
  return outcome === 'accepted';
}

function compute() {
  return { standalone: isStandalone() || installed, canPrompt: !!deferred, ios: isIOS() };
}
let snap = compute();

export function useInstallState(): { standalone: boolean; canPrompt: boolean; ios: boolean } {
  return useSyncExternalStore(l => { listeners.add(l); return () => listeners.delete(l); }, () => snap, () => snap);
}
