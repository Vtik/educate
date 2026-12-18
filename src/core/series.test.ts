import { expect, test } from 'vitest';
import { planSeries } from './series';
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