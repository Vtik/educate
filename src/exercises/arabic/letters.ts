import type { Difficulty } from '../../core/exercise';
import { sample, shuffle } from '../../core/random';

/** The 28 letters in teaching order, with their name. Names are unique ("ha fort" is ح, "ha" is ه). */
export const LETTERS: { letter: string; name: string }[] = [
  { letter: 'ا', name: 'alif' },
  { letter: 'ب', name: 'ba' },
  { letter: 'ت', name: 'ta' },
  { letter: 'ث', name: 'tha' },
  { letter: 'ن', name: 'nun' },
  { letter: 'ي', name: 'ya' },
  { letter: 'ج', name: 'jim' },
  { letter: 'ح', name: 'ha fort' },
  { letter: 'خ', name: 'kha' },
  { letter: 'د', name: 'dal' },
  { letter: 'ذ', name: 'dhal' },
  { letter: 'ر', name: 'ra' },
  { letter: 'ز', name: 'zay' },
  { letter: 'س', name: 'sin' },
  { letter: 'ش', name: 'shin' },
  { letter: 'ص', name: 'sad' },
  { letter: 'ض', name: 'dad' },
  { letter: 'ط', name: 'ta fort' },
  { letter: 'ظ', name: 'za fort' },
  { letter: 'ع', name: 'ayn' },
  { letter: 'غ', name: 'ghayn' },
  { letter: 'ف', name: 'fa' },
  { letter: 'ق', name: 'qaf' },
  { letter: 'ك', name: 'kaf' },
  { letter: 'ل', name: 'lam' },
  { letter: 'م', name: 'mim' },
  { letter: 'ه', name: 'ha' },
  { letter: 'و', name: 'waw' },
];

/** Letters in play per level: the first ones of the teaching order, then all of them. */
const POOL_SIZE: Record<Difficulty, number> = { easy: 6, medium: 14, hard: 28 };
export const pool = (d: Difficulty) => LETTERS.slice(0, POOL_SIZE[d]);

export type Place = 'initial' | 'medial' | 'final';

/** These letters never join the next one, so they have no initial or medial form. */
const NON_JOINING = new Set([...'ادذرزو']);
export const joins = (letter: string) => !NON_JOINING.has(letter);

/** The letter as it looks at the start, in the middle or at the end of a word (zero-width joiners ask the font for the joined shape). */
export const form = (letter: string, place: Place) =>
  place === 'initial' ? `${letter}\u200D` : place === 'medial' ? `\u200D${letter}\u200D` : `\u200D${letter}`;

/** Letters with the same skeleton, told apart by their dots. */
export const FAMILIES: { letter: string; dots: string }[][] = [
  [
    { letter: 'ب', dots: '1 point en dessous' },
    { letter: 'ت', dots: '2 points au-dessus' },
    { letter: 'ث', dots: '3 points au-dessus' },
    { letter: 'ن', dots: '1 point au-dessus' },
    { letter: 'ي', dots: '2 points en dessous' },
  ],
  [
    { letter: 'ج', dots: '1 point en dessous' },
    { letter: 'ح', dots: 'aucun point' },
    { letter: 'خ', dots: '1 point au-dessus' },
  ],
  [{ letter: 'د', dots: 'aucun point' }, { letter: 'ذ', dots: '1 point au-dessus' }],
  [{ letter: 'ر', dots: 'aucun point' }, { letter: 'ز', dots: '1 point au-dessus' }],
  [{ letter: 'س', dots: 'aucun point' }, { letter: 'ش', dots: '3 points au-dessus' }],
  [{ letter: 'ص', dots: 'aucun point' }, { letter: 'ض', dots: '1 point au-dessus' }],
  [{ letter: 'ط', dots: 'aucun point' }, { letter: 'ظ', dots: '1 point au-dessus' }],
  [{ letter: 'ع', dots: 'aucun point' }, { letter: 'غ', dots: '1 point au-dessus' }],
  [{ letter: 'ف', dots: '1 point au-dessus' }, { letter: 'ق', dots: '2 points au-dessus' }],
];
export const familyOf = (letter: string) => FAMILIES.find((f) => f.some((x) => x.letter === letter));

/** `n` letters of `from` other than `target`; with `alike`, its look-alikes (same skeleton) come first. */
export const others = (target: string, from: readonly string[], n: number, alike = false): string[] => {
  const rest = from.filter((l) => l !== target);
  const mates = alike ? shuffle(rest.filter((l) => familyOf(target)?.some((x) => x.letter === l))) : [];
  return [...mates, ...sample(rest.filter((l) => !mates.includes(l)), n)].slice(0, n);
};
