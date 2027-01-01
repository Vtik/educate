import { expect, test } from 'vitest';
import { countCarries, generate, generateSubtraction, solveColumns } from './logic';

test('567 + 278 = 845 with two carries', () => {
  const cols = solveColumns({ a: 567, b: 278, op: '+' });
  expect(cols.map((c) => c.digit)).toEqual([5, 4, 8]);
  expect(cols.map((c) => c.carryIn)).toEqual([0, 1, 1]);
});

test('a final carry adds a column (567 + 478 = 1045)', () => {
  expect(solveColumns({ a: 567, b: 478, op: '+' }).map((c) => c.digit)).toEqual([5, 4, 0, 1]);
});

test('52 − 38 = 14 with one retenue', () => {
  const cols = solveColumns({ a: 52, b: 38, op: '−' });
  expect(cols.map((c) => c.digit)).toEqual([4, 1]);
  expect(cols.map((c) => c.carryIn)).toEqual([0, 1]);
});

test('difficulty rules hold', () => {
  for (let i = 0; i < 200; i++) {
    for (const make of [generate, generateSubtraction]) {
      const e = make('easy');
      expect(countCarries(e)).toBe(0);
      expect(e.a).toBeLessThan(100);
      const h = make('hard');
      expect(countCarries(h)).toBeGreaterThanOrEqual(2);
      expect(h.a).toBeGreaterThanOrEqual(100);
    }
  }
});

test('addition results never exceed three digits', () => {
  for (const d of ['easy', 'medium', 'hard'] as const) {
    for (let i = 0; i < 500; i++) {
      const p = generate(d);
      expect(p.a + p.b, ` + ${p.b}`).toBeLessThanOrEqual(999);
    }
  }
});

test('subtraction results are positive and keep the digit count of a', () => {
  for (let i = 0; i < 200; i++) {
    const p = generateSubtraction('medium');
    expect(p.a - p.b).toBeGreaterThan(0);
    expect(String(p.a - p.b)).toHaveLength(String(p.a).length);
  }
});
