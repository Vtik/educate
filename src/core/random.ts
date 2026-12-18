export const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
export const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];
export const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sample = <T>(items: readonly T[], k: number): T[] => shuffle(items).slice(0, k);

/** Shuffle so that the result is not already the solved order (gives up after a few tries, e.g. "AA"). */
export function shuffleUnsolved<T>(items: readonly T[], solved: readonly T[]): T[] {
  let out = shuffle(items);
  for (let i = 0; i < 50 && out.every((v, k) => v === solved[k]); i++) out = shuffle(items);
  return out;
}
