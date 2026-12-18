import { expect, test, vi } from 'vitest';
import type { Difficulty } from '../core/exercise';
import type { ChoiceProblem } from '../core/boards/ChoiceBoard';
import type { MemoryProblem } from '../core/boards/MemoryBoard';
import type { QuizProblem } from '../core/boards/QuizBoard';
import type { SlotProblem } from '../core/boards/SlotBoard';
import type { SortProblem } from '../core/boards/SortBoard';
import { exercises } from '../core/registry';

// Phaser needs a browser (window); the generators only touch the event bus, so a stub is enough.
vi.mock('phaser', () => ({ default: { Events: { EventEmitter: class {} } } }));

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];

/** Every game must generate well-formed problems at every level. */
test('all registered games generate valid problems', () => {
  for (const ex of exercises) {
    for (const d of LEVELS) {
      for (let i = 0; i < 40; i++) {
        const p = ex.generate(d);
        if ('questions' in p) {
          const q = p as QuizProblem;
          expect(q.questions.length, ex.id).toBeGreaterThan(0);
          for (const x of q.questions) expect(x.answer, ex.id).toMatch(/^[0-9A-ZÀ-ÝŒ]+$/);
        } else if ('solution' in p) {
          const s = p as SlotProblem;
          const left = [...s.tiles];
          for (const v of s.solution) {
            const k = left.indexOf(v);
            expect(k, `${ex.id}: tile ${v}`).toBeGreaterThanOrEqual(0);
            left.splice(k, 1);
          }
        } else if ('bins' in p) {
          const s = p as SortProblem;
          for (const it of s.items) expect(s.bins.map((b) => b.id), ex.id).toContain(it.bin);
        } else if ('options' in p) {
          const c = p as ChoiceProblem;
          expect(new Set(c.options).size, ex.id).toBe(c.options.length);
          expect(c.answer, ex.id).toBeLessThan(c.options.length);
          if (c.images) expect(c.images, ex.id).toHaveLength(c.options.length);
        } else if ('cards' in p) {
          const m = p as MemoryProblem;
          for (const c of m.cards) expect(m.cards.filter((x) => x.pair === c.pair), ex.id).toHaveLength(2);
        } else if (!('a' in p) && !('seconds' in p) && !('word' in p)) {
          throw new Error(`${ex.id}: unknown problem shape`);
        }
      }
    }
  }
});

test('ordering: one sign per problem, solution sorted accordingly', () => {
  const ordering = exercises.find((e) => e.id === 'ordering')!;
  for (let i = 0; i < 100; i++) {
    const p = ordering.generate('hard') as SlotProblem;
    const nums = p.solution.map(Number);
    const sorted = [...nums].sort((a, b) => (p.separator === '<' ? a - b : b - a));
    expect(nums).toEqual(sorted);
    expect(p.tiles).not.toEqual(p.solution);
  }
});

test('decompose accepts any pair adding up to the target, and only those', () => {
  const decompose = exercises.find((e) => e.id === 'decompose')!;
  for (let i = 0; i < 100; i++) {
    const p = decompose.generate('medium') as SlotProblem;
    const t = p.solution.reduce((s, v) => s + Number(v), 0);
    const [a, b] = p.solution;
    expect(p.accept!([null, null], 0, a)).toBe(true);
    expect(p.accept!([null, b], 0, a)).toBe(true);
    expect(p.accept!([b, null], 1, a)).toBe(true);
    for (const v of p.tiles) if (!p.solution.includes(v)) expect(p.accept!([null, null], 0, v), `${v} of ${t}`).toBe(false);
  }
});

test('splitNumber parts add up to the number shown', () => {
  const split = exercises.find((e) => e.id === 'splitNumber')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      const p = split.generate(d) as SlotProblem;
      expect(p.solution.reduce((s, v) => s + Number(v), 0)).toBe(Number(p.before!.replace(' =', '')));
    }
  }
});

test('word games: every level has words and each letter is on the pad', async () => {
  const { TYPED_WORDS } = await import('./spelling/words');
  const pad = new Set([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ...'ÉÈÊËÀÂÎÏÔÙÛÇŒ-’ ']);
  for (const d of LEVELS) {
    expect(TYPED_WORDS[d].length, d).toBeGreaterThan(10);
    for (const w of TYPED_WORDS[d]) for (const c of w.word) expect(pad.has(c), `${w.word}: ${c}`).toBe(true);
  }
});

test('word phrases come from the 4th CSV column only, and œuf is typeable', async () => {
  const { WORDS } = await import('./spelling/words');
  const all = Object.values(WORDS).flat();
  for (const w of all) expect(w.phrase, w.word).not.toContain(';');
  expect(all.find((w) => w.word === 'ŒUF')?.phrase).toBe('Je mange un ____.');
});

test('every board renders without crashing at every level', async () => {
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  const { KeyPad } = await import('../core/KeyPad');
  expect(renderToString(createElement(KeyPad, { mode: 'letters', onKey: () => {} }))).toContain('espace');
  const bus = { emit: () => true } as never;
  for (const ex of exercises) {
    for (const d of LEVELS) {
      const html = renderToString(createElement(ex.Board, { problem: ex.generate(d), bus }));
      expect(html.length, ex.id).toBeGreaterThan(20);
    }
  }
});

test('picture games are registered when images exist', () => {
  for (const id of ['matchImage', 'memoryImages', 'oddImage', 'sortImages', 'mysteryWord']) expect(exercises.map((e) => e.id), id).toContain(id);
});