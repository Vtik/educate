import { stripMarks } from '../core/arabic';
import { ALL_WORDS } from './words';

export interface ArabicWord {
  /** With diacritics. */
  word: string;
  /** Without diacritics. */
  bare: string;
  /** The French word of the same CSV row (shown as the clue, and gives the picture). */
  fr: string;
  category: string;
  image?: string;
  /** Spoken word (data/audio_ar). */
  audio?: string;
}

const seen = new Set<string>();

/** Every `mot_ar` of data/words_fr.csv, once each (some are expressions of several words). */
export const ARABIC_ENTRIES: ArabicWord[] = ALL_WORDS.flatMap((w) => {
  const word = w.arabic?.normalize('NFC');
  if (!word || seen.has(word)) return [];
  seen.add(word);
  return [{ word, bare: stripMarks(word), fr: w.word, category: w.category, image: w.image, audio: w.audio }];
});

/** Single words only: the games that type or cut the word into letters need them (the keypad has no space key). */
export const ARABIC_WORDS: ArabicWord[] = ARABIC_ENTRIES.filter((w) => !/\s/.test(w.word));
