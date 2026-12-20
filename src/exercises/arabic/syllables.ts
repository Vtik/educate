import { ARABIC_ALPHABET } from '../../core/arabic';
import type { Difficulty } from '../../core/exercise';
import { sample, shuffle } from '../../core/random';
import { pool } from './letters';

// data/audio_ar/lettres/NN.wav: three sounds per letter, letters in alphabet order, then fatha, damma, kasra (01 = alif + fatha, 04 = ba + fatha...).
const urls = import.meta.glob('../../../data/audio_ar/lettres/*.wav', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const urlByNumber = new Map(Object.entries(urls).map(([path, url]) => [Number(path.split('/').pop()!.replace(/\.wav$/, '')), url]));

export const VOWELS = ['\u064E', '\u064F', '\u0650'];

export interface Syllable {
  letter: string;
  /** The vowel mark. */
  mark: string;
  /** Letter with its vowel mark, e.g. بَ. */
  text: string;
  audio: string;
}

export const SYLLABLES: Syllable[] = ARABIC_ALPHABET.flatMap((letter, i) =>
  VOWELS.flatMap((mark, j) => {
    const audio = urlByNumber.get(i * 3 + j + 1);
    return audio ? [{ letter, mark, text: letter + mark, audio }] : [];
  }),
);

/** Registered only once the folder holds enough sounds. */
export const HAS_SYLLABLES = SYLLABLES.length >= 12;

/** Syllables of the level's letters, all three vowels. */
export const syllablesFor = (d: Difficulty): Syllable[] => {
  const letters = new Set(pool(d).map((l) => l.letter));
  return SYLLABLES.filter((s) => letters.has(s.letter));
};

/** Letters that are easy to mix up by ear. */
const SOUND_ALIKE = [['ت', 'ط'], ['س', 'ص', 'ث'], ['د', 'ض'], ['ذ', 'ظ', 'ز'], ['ح', 'ه', 'خ'], ['ق', 'ك'], ['غ', 'ع']];

/** `n` letters of `from` other than `target`; with `alike`, the ones that sound alike come first. */
export const otherLetters = (target: string, from: readonly string[], n: number, alike: boolean): string[] => {
  const rest = from.filter((l) => l !== target);
  const mates = alike ? shuffle(rest.filter((l) => SOUND_ALIKE.some((g) => g.includes(target) && g.includes(l)))) : [];
  return [...mates, ...sample(rest.filter((l) => !mates.includes(l)), n)].slice(0, n);
};

/** Wrong syllables for `target`: the same letter with another vowel, the same vowel on a close letter, then any. */
export const wrongSyllables = (target: Syllable, d: Difficulty, count: number): Syllable[] => {
  const cands = syllablesFor(d);
  const sameLetter = shuffle(cands.filter((s) => s.letter === target.letter && s !== target));
  const close = otherLetters(target.letter, [...new Set(cands.map((s) => s.letter))], 2, d === 'hard').flatMap((l) =>
    cands.filter((s) => s.letter === l && s.mark === target.mark),
  );
  const near = [...sameLetter.slice(0, 1), ...close];
  const rest = shuffle(cands.filter((s) => s !== target && !near.includes(s)));
  return [...near, ...rest].slice(0, count);
};
