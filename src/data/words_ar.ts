import csv from '../../data/words_ar.csv?raw';
import { stripMarks } from '../core/arabic';
import { ALL_WORDS } from './words';

/** One row of data/words_ar.csv (columns: mot;fr). `fr` is the French word, which also gives the picture. */
export interface ArabicWord {
  /** With diacritics. */
  word: string;
  /** Without diacritics. */
  bare: string;
  fr: string;
  image?: string;
}

export const ARABIC_WORDS: ArabicWord[] = csv
  .replace(/^\uFEFF/, '')
  .split(/\r?\n/)
  .slice(1)
  .filter(Boolean)
  .map((line) => {
    const [mot, fr] = line.split(';');
    const word = mot.normalize('NFC');
    return { word, bare: stripMarks(word), fr, image: ALL_WORDS.find((w) => w.word === fr)?.image };
  });
