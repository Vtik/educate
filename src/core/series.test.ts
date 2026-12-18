import { expect, test } from 'vitest';
import { planSeries } from './series';
import { loadMemory, recordPlay, saveMemory, weightOf } from './seriesMemory';
import { defaultOptions, loadOptions, saveOptions } from './seriesSettings';

const fakeStore = () => {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
};
const ALL = ['a', 'b', 'c', 'd'];

test('planSeries: right length, only chosen ids, never the same exercise twice in a row', () => {
  for (let i = 0; i < 200; i++) {
    const plan = planSeries(['a', 'b', 'c'], 20);
    expect(plan).toHaveLength(20);
    plan.forEach((id, k) => {
      expect(['a', 'b', 'c']).toContain(id);
      if (k) expect(id).not.toBe(plan[k - 1]);
    });
  }
  expect(planSeries(['solo'], 5)).toEqual(['solo', 'solo', 'solo', 'solo', 'solo']);
});

test('series options: easy, 10, everything by default; saved options come back', () => {
  const store = fakeStore();
  expect(loadOptions(ALL, store)).toEqual(defaultOptions(ALL));
  saveOptions({ difficulty: 'hard', length: 5, ids: ['b', 'c'] }, ALL, store);
  expect(loadOptions(ALL, store)).toEqual({ difficulty: 'hard', length: 5, ids: ['b', 'c'] });
});

test('series options: unknown ids dropped, new exercises ticked, garbage ignored', () => {
  const store = fakeStore();
  saveOptions({ difficulty: 'medium', length: 20, ids: ['a', 'gone'] }, ['a', 'b', 'gone'], store);
  // "gone" no longer exists, "c" and "d" are new since the last launch
  expect(loadOptions(ALL, store).ids).toEqual(['a', 'c', 'd']);
  store.setItem('educate.series.v1', '{"difficulty":"insane","length":7,"ids":[]}');
  expect(loadOptions(ALL, store)).toEqual(defaultOptions(ALL));
  store.setItem('educate.series.v1', 'not json');
  expect(loadOptions(ALL, store)).toEqual(defaultOptions(ALL));
  expect(loadOptions(ALL, null)).toEqual(defaultOptions(ALL));
});
test('planSeries: an exercise with a higher weight comes up more often, but gently', () => {
  const count = { a: 0, b: 0 };
  for (let i = 0; i < 300; i++) {
    for (const id of planSeries(['a', 'b', 'c', 'd'], 20, { a: 2, b: 1.25 })) if (id in count) count[id as 'a' | 'b']++;
  }
  // a: 2 places out of 5 per round (40 %), b: about 1.25 out of 4.25 (29 %), c and d about 24 %
  expect(count.a).toBeGreaterThan(count.b);
  expect(count.a / (300 * 20)).toBeLessThan(0.5);
  expect(count.b / (300 * 20)).toBeGreaterThan(0.2);
});

test('series memory: weights stay between 1 and 2, only the last 5 plays count, garbage is ignored', () => {
  expect(weightOf(undefined)).toBe(1);
  expect(weightOf([0, 0, 0])).toBe(1);
  expect(weightOf([1])).toBe(1.25);
  expect(weightOf([9, 9])).toBe(2);
  let memory = {};
  for (const errors of [3, 0, 0, 0, 0, 0]) memory = recordPlay(memory, 'a', errors);
  expect(memory).toEqual({ a: [0, 0, 0, 0, 0] });
  const store = fakeStore();
  saveMemory(recordPlay({}, 'a', 2), store);
  expect(loadMemory(store)).toEqual({ a: [2] });
  store.setItem('educate.series.memory.v1', '{"a":[1,"x",-3],"b":"nope"}');
  expect(loadMemory(store)).toEqual({ a: [1] });
  store.setItem('educate.series.memory.v1', '[1,2]');
  expect(loadMemory(store)).toEqual({});
  expect(loadMemory(null)).toEqual({});
});
