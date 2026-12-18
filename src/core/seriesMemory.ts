/**
 * What the series remember between visits: for each exercise, the number of errors in its last plays
 * (most recent last). Exercises with recent errors come up a little more often in the next series.
 */
export type Memory = Record<string, number[]>;

const KEY = 'educate.series.memory.v1';
const PLAYS_KEPT = 5;
/** Errors counted for the weight, so that one bad day does not take over the series. */
const ERRORS_CAPPED_AT = 4;
/** Each recent error adds this to the weight: from 1 (no errors) up to 1 + 4 * 0.25 = 2 (twice as likely). */
const WEIGHT_PER_ERROR = 0.25;

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function browserStore(): Store | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadMemory(store: Store | null = browserStore()): Memory {
  try {
    const saved = JSON.parse(store?.getItem(KEY) ?? 'null') as unknown;
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    const memory: Memory = {};
    for (const [id, plays] of Object.entries(saved)) {
      if (Array.isArray(plays)) memory[id] = plays.filter((n) => Number.isFinite(n) && n >= 0).slice(-PLAYS_KEPT);
    }
    return memory;
  } catch {
    return {};
  }
}

export function saveMemory(memory: Memory, store: Store | null = browserStore()) {
  try {
    store?.setItem(KEY, JSON.stringify(memory));
  } catch {
    // storage full or blocked: the series still work, they just forget
  }
}

/** The memory after one more play of an exercise with `errors` mistakes (the oldest play is forgotten). */
export const recordPlay = (memory: Memory, id: string, errors: number): Memory => ({
  ...memory,
  [id]: [...(memory[id] ?? []), errors].slice(-PLAYS_KEPT),
});

/** How much more often an exercise should come up: 1 = normal, at most 2. */
export const weightOf = (plays: number[] | undefined): number =>
  1 + Math.min((plays ?? []).reduce((a, b) => a + b, 0), ERRORS_CAPPED_AT) * WEIGHT_PER_ERROR;