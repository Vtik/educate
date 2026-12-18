import { shuffle } from './random';

/**
 * Order of the exercises in a series. The list is shuffled and used up before the next round, so every exercise
 * comes up about equally often, never twice in a row when there are several.
 * `weights` (1 = normal, 2 = twice as often) put an exercise in the list more than once, e.g. 1.25 gives it a
 * second place in one round out of four.
 */
export function planSeries(ids: string[], length: number, weights: Record<string, number> = {}): string[] {
  const copies = (w: number) => Math.floor(w) + (Math.random() < w - Math.floor(w) ? 1 : 0);
  const plan: string[] = [];
  let bag: string[] = [];
  while (plan.length < length) {
    if (!bag.length) bag = shuffle(ids.flatMap((id) => Array<string>(copies(weights[id] ?? 1)).fill(id)));
    // the next exercise is taken from the end of the bag: keep it different from the previous one
    const previous = plan[plan.length - 1];
    if (bag[bag.length - 1] === previous) {
      const other = bag.findIndex((id) => id !== previous);
      if (other >= 0) [bag[other], bag[bag.length - 1]] = [bag[bag.length - 1], bag[other]];
    }
    plan.push(bag.pop()!);
  }
  return plan;
}