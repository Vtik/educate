import type { Difficulty } from '../../core/exercise';
import { ALL_WORDS, blank } from '../../data/words';

/** A word for the spelling games, built from data/words_fr.csv. */
export interface Word {
  word: string; // uppercase, only letters the pad has (A-Z, accents, Œ)
  /** Example sentence with the word hidden ("Je range mon ____."). */
  phrase: string;
  image?: string;
}

// WORDS: letters only (scramble, missing letter, letter count). TYPED_WORDS: also words with a space, hyphen or apostrophe, which the pad can type.
const LETTERS_ONLY = /^[a-zàâçéèêëîïôùûœ]+$/;
const TYPEABLE = /^[a-zàâçéèêëîïôùûœ' ’-]+$/;
const LENGTHS: Record<Difficulty, [number, number]> = { easy: [3, 5], medium: [6, 7], hard: [8, 12] };

const byLevel = (accept: RegExp) => {
  const out: Record<Difficulty, Word[]> = { easy: [], medium: [], hard: [] };
  for (const e of ALL_WORDS) {
    if (!accept.test(e.word)) continue;
    const level = (Object.keys(LENGTHS) as Difficulty[]).find((d) => e.word.length >= LENGTHS[d][0] && e.word.length <= LENGTHS[d][1]);
    if (level) out[level].push({ word: e.word.toUpperCase(), phrase: blank(e), image: e.image });
  }
  return out;
};
export const WORDS = byLevel(LETTERS_ONLY);
export const TYPED_WORDS = byLevel(TYPEABLE);
