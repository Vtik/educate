import type { Difficulty } from './exercise';

/** What the child picked for a series; remembered in the browser. */
export interface SeriesOptions {
  difficulty: Difficulty;
  /** Number of exercises in a series. */
  length: number;
  /** Ids of the exercises that may come up. */
  ids: string[];
}

export const LENGTHS = [5, 10, 20, 50, 100];
const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];
const KEY = 'educate.series.v1';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** localStorage, or null where it is missing or blocked (private mode, tests). */
function browserStore(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** First launch: easy, 10 exercises, every exercise. */
export const defaultOptions = (allIds: string[]): SeriesOptions => ({ difficulty: 'easy', length: 10, ids: allIds });

/**
 * Saved options, checked against the exercises that exist now; anything unusable falls back to the defaults.
 * Exercises added to the app since the last launch are ticked, so a new game is never silently left out.
 */
export function loadOptions(allIds: string[], store: Store | null = browserStore()): SeriesOptions {
  const fallback = defaultOptions(allIds);
  try {
    const saved = JSON.parse(store?.getItem(KEY) ?? 'null') as (Partial<SeriesOptions> & { known?: string[] }) | null;
    if (!saved || typeof saved !== 'object') return fallback;
    const picked = Array.isArray(saved.ids) ? saved.ids.filter((id) => allIds.includes(id)) : [];
    const known = Array.isArray(saved.known) ? saved.known : allIds;
    const ids = picked.length ? [...picked, ...allIds.filter((id) => !known.includes(id))] : [];
    return {
      difficulty: LEVELS.includes(saved.difficulty as Difficulty) ? (saved.difficulty as Difficulty) : fallback.difficulty,
      length: LENGTHS.includes(saved.length as number) ? (saved.length as number) : fallback.length,
      ids: ids.length ? ids : fallback.ids,
    };
  } catch {
    return fallback;
  }
}

/** Called at each launch, so the browser always holds the options of the last series (and which exercises existed). */
export function saveOptions(options: SeriesOptions, allIds: string[], store: Store | null = browserStore()) {
  try {
    store?.setItem(KEY, JSON.stringify({ ...options, known: allIds }));
  } catch {
    // storage full or blocked: the series still works, it is just not remembered
  }
}