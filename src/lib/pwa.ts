// Native build: the app is already installed; nothing to do. Same API as pwa.web.ts.
export const pwaSupported = false;
export const isStandalone = () => true;
export const isIOS = () => false;
export function initPwa() {}
export async function promptInstall() { return false; }
const state = { standalone: true, canPrompt: false, ios: false };
export function useInstallState() { return state; }
