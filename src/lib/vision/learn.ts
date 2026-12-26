import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Learned } from './match';

/** Photos the user confirmed, kept on this device: dial words + colour + the specs they chose. */
const KEY = 'tickly.vision.v1';
const MAX = 200;

export async function loadLearned(): Promise<Learned[]> {
  try { const r = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]'); return Array.isArray(r) ? r : []; } catch { return []; }
}
export async function learn(item: Learned): Promise<void> {
  if (!item.words.length) return;
  const all = await loadLearned();
  await AsyncStorage.setItem(KEY, JSON.stringify([item, ...all].slice(0, MAX))).catch(() => {});
}
