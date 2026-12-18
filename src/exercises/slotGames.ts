import { SlotBoard, type SlotProblem } from '../core/boards/SlotBoard';
import type { Difficulty, Exercise } from '../core/exercise';
import { int, pick, range, sample, shuffle, shuffleUnsolved } from '../core/random';
import { WORDS } from './spelling/words';

/** Drag-into-slots games: each is just a problem generator. */
export function slots(
  id: string,
  title: string,
  icon: string,
  category: Exercise['category'],
  generate: (d: Difficulty) => SlotProblem,
): Exercise<SlotProblem> {
  return { id, title, category, icon, Board: SlotBoard, generate };
}

/** Tiles in a shuffled order that is not already the solution. */
export const problem = (p: Omit<SlotProblem, 'tiles'>, tiles = p.solution): SlotProblem => ({
  ...p,
  tiles: shuffleUnsolved(tiles, p.solution),
});

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const ORDERING = { easy: { count: 4, max: 20 }, medium: { count: 5, max: 100 }, hard: { count: 6, max: 1000 } };

/** One sign per problem ('<' ascending, '>' descending); it varies from one problem to the next. */
export const ordering = slots('ordering', 'Range les nombres', '🪜', 'numbers', (d) => {
  const { count, max } = ORDERING[d];
  const nums = sample(range(1, max), count);
  const sign = pick(['<', '>']);
  const solution = nums.sort((a, b) => (sign === '<' ? a - b : b - a)).map(String);
  return problem({ prompt: 'Place les nombres pour que les signes soient justes', solution, separator: sign });
});

export const compare = slots('compare', 'Plus grand, plus petit', '🐊', 'numbers', (d) => {
  const max = d === 'easy' ? 20 : d === 'medium' ? 100 : 999;
  const a = int(1, max);
  const b = d !== 'easy' && Math.random() < 0.2 ? a : d === 'hard' ? Math.min(max, Math.max(1, a + int(-15, 15))) : int(1, max);
  const sign = a < b ? '<' : a > b ? '>' : '=';
  return problem(
    { prompt: 'Quel signe faut-il ?', before: String(a), after: String(b), solution: [sign] },
    ['<', '=', '>'],
  );
});

export const compose = slots('compose', 'Compose le nombre', '🧱', 'numbers', (d) => {
  const k = d === 'easy' ? 2 : d === 'medium' ? 3 : 4;
  const n = int(10 ** (k - 1), 10 ** k - 1);
  return problem({
    prompt: `Où vont les chiffres de ${n} ?`,
    solution: String(n).split(''),
    slotLabels: ['milliers', 'centaines', 'dizaines', 'unités'].slice(-k),
  });
});

export const decompose = slots('decompose', 'Décompose le nombre', '✂️', 'numbers', (d) => {
  const t = d === 'easy' ? int(5, 10) : d === 'medium' ? int(10, 20) : int(20, 100);
  const a = int(1, t - 1);
  const pair = [a, t - a];
  // Distractors never complete a pair with another tile, so only real pairs work.
  const e1 = pick(range(1, t - 1).filter((x) => !pair.includes(x) && !pair.includes(t - x)));
  const rest = range(1, t - 1).filter((x) => !pair.includes(x) && !pair.includes(t - x) && x !== e1 && x !== t - e1);
  const extra = [e1, ...(rest.length ? [pick(rest)] : [])].filter((x) => x !== undefined);
  const tiles = [...pair, ...extra].map(String);
  return {
    prompt: `Trouve deux nombres qui font ${t}`,
    before: `${t} =`,
    separator: '+',
    solution: pair.map(String),
    tiles: shuffle(tiles),
    // Any two tiles adding up to t are valid, in either order.
    accept: (placed, slot, value) => {
      const other = placed[1 - slot];
      if (other !== null) return Number(value) + Number(other) === t;
      const left = [...tiles];
      left.splice(left.indexOf(value), 1);
      return left.includes(String(t - Number(value)));
    },
  };
});

export const alphabet = slots('alphabet', "L'alphabet", '🔠', 'letters', (d) => {
  const len = d === 'easy' ? 4 : 5;
  const start = int(0, 26 - len);
  const idx = d === 'hard' ? sample(range(0, 25), len).sort((x, y) => x - y) : range(start, start + len - 1);
  return problem({ prompt: "Mets les lettres dans l'ordre de l'alphabet", solution: idx.map((i) => LETTERS[i]), separator: '›' });
});

export const unscramble = slots('unscramble', 'Remets les lettres', '🔀', 'letters', (d) => {
  const { word, image, phrase } = pick(WORDS[d]);
  return problem({ prompt: "Remets les lettres dans l'ordre", hint: phrase, image, solution: word.split('') });
});

const SYLLABLES: { syl: string[]; emoji: string }[] = [
  { syl: ['MAI', 'SON'], emoji: '🏠' },
  { syl: ['BAL', 'LON'], emoji: '🎈' },
  { syl: ['LA', 'PIN'], emoji: '🐰' },
  { syl: ['TOR', 'TUE'], emoji: '🐢' },
  { syl: ['CHE', 'VAL'], emoji: '🐴' },
  { syl: ['POIS', 'SON'], emoji: '🐟' },
  { syl: ['SO', 'LEIL'], emoji: '☀️' },
  { syl: ['CHA', 'PEAU'], emoji: '🎩' },
  { syl: ['DAU', 'PHIN'], emoji: '🐬' },
  { syl: ['BA', 'NA', 'NE'], emoji: '🍌' },
  { syl: ['GI', 'RA', 'FE'], emoji: '🦒' },
  { syl: ['TO', 'MA', 'TE'], emoji: '🍅' },
  { syl: ['VOI', 'TU', 'RE'], emoji: '🚗' },
  { syl: ['CHO', 'CO', 'LAT'], emoji: '🍫' },
  { syl: ['PA', 'PIL', 'LON'], emoji: '🦋' },
  { syl: ['O', 'RAN', 'GE'], emoji: '🍊' },
];
export const syllables = slots('syllables', 'Les syllabes', '🧩', 'letters', (d) => {
  const pool = SYLLABLES.filter((s) => (d === 'easy' ? s.syl.length === 2 : d === 'hard' ? s.syl.length === 3 : true));
  const { syl, emoji } = pick(pool);
  return problem({ prompt: 'Assemble les syllabes', hint: emoji, solution: syl });
});
