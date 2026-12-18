import { shuffle } from './random';

/**
 * Order of the exercises in a series: each one comes up about equally often
 * (the list is shuffled and used up before the next round) and never twice in a row when there are several.
 */
export function planSeries(ids: string[], length: number): string[] {
  const plan: string[] = [];
  let bag: string[] = [];
  while (plan.length < length) {
    if (!bag.length) {
      bag = shuffle(ids);
      // the next exercise is taken from the end of the bag: keep it different from the previous one
      if (ids.length > 1 && bag[bag.length - 1] === plan[plan.length - 1]) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    plan.push(bag.pop()!);
  }
  return plan;
}