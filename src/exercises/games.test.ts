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
          for (const x of q.questions) expect(x.answer, ex.id).toMatch(/^[0-9A-ZÀ-ÝŒ,]+$/);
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
        } else if (!['items', 'seconds', 'word', 'rounds', 'puzzle', 'half', 'digits', 'syllables', 'sounds'].some((k) => k in p)) {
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

const toCents = (s: string) => Math.round(Number(s.replace(',', '.')) * 100);

test('moneySum: the typed answer is the sum of the coins shown', () => {
  const ex = exercises.find((e) => e.id === 'moneySum')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      for (const q of (ex.generate(d) as QuizProblem).questions) {
        const parts = q.coins!;
        expect(parts.length).toBeGreaterThan(1);
        expect(toCents(q.answer)).toBe(parts.reduce((s, v) => s + v, 0));
        if (d === 'easy') expect(q.answer).not.toContain(',');
        if (d === 'hard') {
          expect(parts.every((v) => v <= 5000)).toBe(true);
          expect(parts.filter((v) => v < 100).reduce((s, v) => s + v, 0)).toBeGreaterThan(100);
        }
        expect(q.answer).toMatch(/^\d+(,\d\d)?$/);
      }
    }
  }
});

test('makeChange: the change is the payment minus the price and is positive', () => {
  const ex = exercises.find((e) => e.id === 'makeChange')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      for (const q of (ex.generate(d) as QuizProblem).questions) {
        const price = toCents(q.tag!.match(/([\d,]+) €/)![1]);
        const paid = Number(q.prompt!.match(/avec (\d+) €/)![1]) * 100;
        expect(toCents(q.answer)).toBe(paid - price);
        expect(paid - price).toBeGreaterThan(0);
        expect(q.answer).toMatch(/^\d+(,\d\d)?$/);
      }
    }
  }
});

test('posed addition and subtraction: 5 calculations per problem', () => {
  for (const id of ['addition', 'subtraction']) {
    const ex = exercises.find((e) => e.id === id)!;
    for (const d of LEVELS) expect((ex.generate(d) as { items: unknown[] }).items, `${id} ${d}`).toHaveLength(5);
  }
});

test('weekDays: the first day is given and the others follow it', () => {
  const ex = exercises.find((e) => e.id === 'weekDays')!;
  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  for (const d of LEVELS) {
    for (let i = 0; i < 50; i++) {
      const p = ex.generate(d) as SlotProblem;
      const first = p.before!.replace(' ›', '');
      expect(days).toContain(first);
      p.solution.forEach((day, k) => expect(day).toBe(days[(days.indexOf(first) + 1 + k) % 7]));
    }
  }
});

test('blocks: target digits rebuild the number', () => {
  const b = exercises.find((e) => e.id === 'blocks')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      const p = b.generate(d) as { n: number; digits: number[] };
      expect(p.digits[0] * 100 + p.digits[1] * 10 + p.digits[2]).toBe(p.n);
      expect(p.n).toBeGreaterThan(10);
    }
  }
});

test('splitNumber gives single digits that rebuild the number shown', () => {
  const split = exercises.find((e) => e.id === 'splitNumber')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      const p = split.generate(d) as SlotProblem;
      p.solution.forEach((v) => expect(v).toMatch(/^\d$/));
      const shown = Number(p.before!.replace(' =', ''));
      expect(p.solution.reduce((s, v, k) => s + Number(v) * 10 ** (p.solution.length - 1 - k), 0)).toBe(shown % 10 ** p.solution.length);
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

test('mini-sudoku: one solution, filled cells match it, easy has 10 of 16 given', async () => {
  const { makePuzzle, countSolutions } = await import('./sudoku/logic');
  for (const blanks of [6, 8, 10]) {
    for (let i = 0; i < 30; i++) {
      const { puzzle, solution } = makePuzzle(blanks);
      expect(countSolutions([...puzzle])).toBe(1);
      expect(puzzle.filter((v) => v === 0).length).toBeLessThanOrEqual(blanks);
      puzzle.forEach((v, k) => v && expect(v).toBe(solution[k]));
    }
  }
  expect(makePuzzle(6).puzzle.filter((v) => v > 0).length).toBe(10);
});

test('robot: the arrows lead from the robot to the house, in any order', () => {
  const robot = exercises.find((e) => e.id === 'robot')!;
  const step: Record<string, [number, number]> = { '⬆️': [-1, 0], '➡️': [0, 1], '⬇️': [1, 0], '⬅️': [0, -1] };
  for (const d of LEVELS) {
    for (let i = 0; i < 50; i++) {
      const p = robot.generate(d) as SlotProblem;
      const rows = p.hint!.split('\n').map((r) => Array.from(r));
      const find = (e: string) => rows.flatMap((r, y) => r.map((c, x) => (c === e ? [y, x] : null))).find(Boolean)!;
      const [y0, x0] = find('🤖');
      const [y1, x1] = find('🏠');
      const reversed = [...p.solution].reverse();
      const end = reversed.reduce(([y, x], a) => [y + step[a][0], x + step[a][1]], [y0, x0]);
      expect(end).toEqual([y1, x1]);
      // an arrow the path does not need is refused
      const unused = Object.keys(step).find((a) => !p.solution.includes(a));
      if (unused) expect(p.accept!(p.solution.map(() => null), 0, unused)).toBe(false);
    }
  }
});

test('whereIs: every answer is a cell of the grid', () => {
  const where = exercises.find((e) => e.id === 'whereIs')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      const p = where.generate(d) as { cells: string[]; rounds: { answers: number[] }[] };
      expect(new Set(p.cells).size).toBe(9);
      for (const r of p.rounds) for (const a of r.answers) expect(a >= 0 && a < 9).toBe(true);
    }
  }
});

test('symmetry: at least 3 cells to colour on the right', () => {
  const sym = exercises.find((e) => e.id === 'symmetry')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 50; i++) {
      const p = sym.generate(d) as { rows: number; cols: number; half: boolean[] };
      expect(p.half).toHaveLength((p.rows * p.cols) / 2);
      expect(p.half.filter(Boolean).length).toBeGreaterThanOrEqual(3);
    }
  }
});
test('series screens render', async () => {
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  const { SeriesSetup } = await import('../core/SeriesSetup');
  const { SeriesScreen } = await import('../core/SeriesScreen');
  const noop = () => {};
  expect(renderToString(createElement(SeriesSetup, { onStart: noop, onBack: noop }))).toContain('aria-pressed');
  const options = { difficulty: 'easy' as const, length: 5, ids: exercises.map((e) => e.id) };
  expect(renderToString(createElement(SeriesScreen, { options, onSettings: noop, onHome: noop }))).toContain('1 / 5');
});

test('every exercise sits under a known category, ids are unique, no category is empty', async () => {
  const { categories } = await import('../core/categories');
  const ids = categories.map((c) => c.id as string);
  expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
  for (const e of exercises) expect(ids, e.id).toContain(e.category);
  for (const c of categories) expect(exercises.some((e) => e.category === c.id), c.id).toBe(true);
});

test('patterns: the hidden symbol follows from the repeating unit', async () => {
  const { makePattern } = await import('./logicGames');
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      const { sequence, hidden, period } = makePattern(d);
      // periodic, and the hidden symbol comes after a full repetition so it can be worked out
      sequence.forEach((s, k) => k >= period && expect(s).toBe(sequence[k - period]));
      expect(hidden).toBeGreaterThanOrEqual(period);
      expect(sequence.length).toBeGreaterThanOrEqual(period * 2);
    }
  }
});

test('arabic: a letter and its diacritics are one unit', async () => {
  const { splitLetters, stripMarks } = await import('../core/arabic');
  expect(splitLetters('سِكِّين')).toHaveLength(4);
  expect(splitLetters('بَيْضَة')).toHaveLength(4);
  expect(stripMarks('سِكِّين')).toBe('سكين');
});

test('arabic: every character of every word is on the keypad and each level has words', async () => {
  const { ARABIC_KEYS, ARABIC_MARKS } = await import('../core/arabic');
  const { ARABIC_WORDS } = await import('../data/words_ar');
  const pad = new Set([...ARABIC_KEYS, ...ARABIC_MARKS]);
  expect(ARABIC_WORDS.length).toBeGreaterThan(40);
  for (const w of ARABIC_WORDS) for (const ch of w.word) expect(pad.has(ch), `${w.fr}: U+${ch.codePointAt(0)!.toString(16)}`).toBe(true);
  for (const id of ['arabicSpelling', 'arabicUnscramble']) {
    const ex = exercises.find((e) => e.id === id)!;
    for (const d of LEVELS) expect(() => ex.generate(d), `${id} ${d}`).not.toThrow();
  }
});

test('arabic letters: 28 unique names, every letter of the alphabet, unique dots within a family', async () => {
  const { LETTERS, FAMILIES } = await import('./arabic/letters');
  const { ARABIC_ALPHABET } = await import('../core/arabic');
  expect(new Set(LETTERS.map((l) => l.name)).size).toBe(28);
  expect(LETTERS.map((l) => l.letter).sort()).toEqual([...ARABIC_ALPHABET].sort());
  for (const f of FAMILIES) expect(new Set(f.map((x) => x.dots)).size).toBe(f.length);
});

test('arabic learning games generate valid problems at every level', () => {
  for (const id of ['arabicLetterMemory', 'arabicLetterName', 'arabicFirstLetter', 'arabicForms', 'arabicDots']) {
    const ex = exercises.find((e) => e.id === id)!;
    for (const d of LEVELS) for (let i = 0; i < 200; i++) expect(() => ex.generate(d), `${id} ${d}`).not.toThrow();
  }
});

test('arabic audio: every Arabic word has a sound file and the listening games generate valid problems', async () => {
  const { ARABIC_ENTRIES } = await import('../data/words_ar');
  expect(ARABIC_ENTRIES.filter((w) => !w.audio).map((w) => w.fr)).toEqual([]);
  for (const id of ['arabicListenImage', 'arabicListenWord', 'arabicListenFrench', 'arabicDictation']) {
    const ex = exercises.find((e) => e.id === id)!;
    expect(ex, id).toBeDefined();
    for (const d of LEVELS) for (let i = 0; i < 200; i++) expect(() => ex.generate(d), `${id} ${d}`).not.toThrow();
  }
});

test('arabic pronunciation: 3 sounds per letter and the sound games generate valid problems', async () => {
  const { SYLLABLES } = await import('./arabic/syllables');
  const { ARABIC_ALPHABET } = await import('../core/arabic');
  expect(SYLLABLES).toHaveLength(ARABIC_ALPHABET.length * 3);
  expect(new Set(SYLLABLES.map((s) => s.audio)).size).toBe(SYLLABLES.length);
  for (const id of ['soundTable', 'soundLetter', 'soundVowel', 'soundMark', 'soundSyllable', 'syllableDictation', 'findSound', 'soundMemory']) {
    const ex = exercises.find((e) => e.id === id)!;
    expect(ex, id).toBeDefined();
    for (const d of LEVELS) for (let i = 0; i < 200; i++) expect(() => ex.generate(d), `${id} ${d}`).not.toThrow();
  }
  const find = exercises.find((e) => e.id === 'findSound')!;
  for (const d of LEVELS) {
    for (let i = 0; i < 100; i++) {
      const p = find.generate(d) as { sounds: string[]; answer: number; text: string };
      expect(new Set(p.sounds).size).toBe(p.sounds.length);
      expect(SYLLABLES.find((s) => s.audio === p.sounds[p.answer])!.text).toBe(p.text);
    }
  }
});

test('reference exercises (the table of sounds) are left out of the series setup', async () => {
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  const { SeriesSetup } = await import('../core/SeriesSetup');
  const noop = () => {};
  const html = renderToString(createElement(SeriesSetup, { onStart: noop, onBack: noop }));
  expect(exercises.find((e) => e.id === 'soundTable')!.reference).toBe(true);
  expect(html).not.toContain('Le tableau des sons');
  expect(html).toContain('Quelle lettre entends-tu');
});
