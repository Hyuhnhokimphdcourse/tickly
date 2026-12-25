import { Platform, useColorScheme } from 'react-native';

/**
 * Tickly's palette comes from a watch movement on the bench: rhodium-plated plates (cool greys),
 * blued-steel screws and hands (primary), synthetic ruby jewels (accent), brass wheels (highlights).
 * The timing diagram is drawn like the thermal paper strip of a bench timegrapher.
 */
const light = {
  bg: '#E9ECF0', surface: '#FFFFFF', surface2: '#F3F5F8', ink: '#16202E', muted: '#566172', faint: '#8A93A1', line: '#D3D8DF',
  accent: '#23407D', accentSoft: '#DCE4F3', onAccent: '#FFFFFF',
  ruby: '#B0164E', rubySoft: '#F6DCE5', brass: '#9C7434', brassSoft: '#F2E7D3',
  toc: '#B0164E',
  good: '#1D7448', goodSoft: '#DCEFE3', warn: '#9E6200', warnSoft: '#F6EAD2', bad: '#B3261E', badSoft: '#F7DEDA',
  // paper-strip timing diagram
  scope: '#F6F4EE', scopeGrid: '#E2DDD1', scopeInk: '#1E2A3C', scopeToc: '#B0164E', scopeLabel: '#8C8577',
};
const dark: typeof light = {
  bg: '#0D121A', surface: '#151C27', surface2: '#1B2331', ink: '#E6E9EE', muted: '#9AA4B3', faint: '#6C7686', line: '#263042',
  accent: '#8DAEEF', accentSoft: '#1D2A47', onAccent: '#0D121A',
  ruby: '#EE5C8B', rubySoft: '#3A1826', brass: '#D6B374', brassSoft: '#30281A',
  toc: '#EE5C8B',
  good: '#5CC28C', goodSoft: '#132C20', warn: '#E5A83C', warnSoft: '#322610', bad: '#F2786D', badSoft: '#3A1B19',
  scope: '#111823', scopeGrid: '#222C3C', scopeInk: '#D4DCEA', scopeToc: '#EE5C8B', scopeLabel: '#6C7686',
};
export type Palette = typeof light;

export function useT(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

/** Numerals: Barlow Condensed, a DIN-like face with tabular figures, read like a tool-watch dial. */
export const F = {
  num: 'BarlowCondensed_500Medium',
  numSemi: 'BarlowCondensed_600SemiBold',
  numBold: 'BarlowCondensed_700Bold',
} as const;

/** Numeric display face (kept under the old name so charts and screens pick it up). */
export const mono = F.numSemi;
/** Real monospace, for keys and JSON only. */
export const code = Platform.select({ ios: 'Menlo', web: 'ui-monospace, SFMono-Regular, Menlo, monospace', default: 'monospace' });

export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const R = { sm: 8, md: 12, lg: 16, xl: 22 } as const;
