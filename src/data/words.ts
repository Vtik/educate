import csv from '../../data/words_fr.csv?raw';

/** One row of data/words_fr.csv (columns: mot;determinant;categorie;phrase;indice_en;mot_ar; indice_en only feeds image generation). */
export interface WordEntry {
  word: string;
  determinant: string;
  category: string;
  /** Every category the word is listed under in the CSV (a word can appear in several). */
  categories: string[];
  /** Example sentence containing the word. */
  phrase: string;
  /** Arabic word with diacritics (column mot_ar), when the CSV has one. */
  arabic?: string;
  /** URL of data/audio_ar/<line number>.wav: the spoken Arabic word of the same row. */
  audio?: string;
  /** URL of data/images/<line number>.png (or jpg, webp, svg, gif) when the file exists. */
  image?: string;
}

// Images are optional and added later: data/images/<n>.png, where n is the line number in words_fr.csv
// (the header is line 1, so the first word is 2.png). An empty folder simply gives no URLs.
const imageUrls = import.meta.glob('../../data/images/*.{png,jpg,jpeg,webp,svg,gif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;
const imageByLine = new Map(
  Object.entries(imageUrls).map(([path, url]) => [Number(path.split('/').pop()!.replace(/\.[^.]+$/, '')), url]),
);

// Same naming for the spoken Arabic words: data/audio_ar/<line number>.wav.
const audioUrls = import.meta.glob('../../data/audio_ar/*.wav', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const audioByLine = new Map(Object.entries(audioUrls).map(([path, url]) => [Number(path.split('/').pop()!.replace(/\.wav$/, '')), url]));

/** Parses the CSV text; a word listed in several categories is kept once (first row wins, any of its rows may hold the image). */
export function parseWords(text: string): WordEntry[] {
  const words = new Map<string, WordEntry>();
  text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .forEach((line, i) => {
      const [word, determinant, category, phrase, , arabic] = line.split(';');
      if (i === 0 || !word) return;
      const image = imageByLine.get(i + 1);
      const ar = arabic?.trim() || undefined;
      const audio = ar ? audioByLine.get(i + 1) : undefined;
      const known = words.get(word);
      if (known) {
        known.image ??= image;
        if (!known.arabic && ar) Object.assign(known, { arabic: ar, audio });
        if (!known.categories.includes(category)) known.categories.push(category);
      } else words.set(word, { word, determinant, category, categories: [category], phrase, image, arabic: ar, audio });
    });
  return [...words.values()];
}
export const ALL_WORDS = parseWords(csv);

/** The example sentence with the word hidden ("Je range mon ____."). */
export const blank = (e: WordEntry) => e.phrase.replace(new RegExp(e.word, 'i'), '____');
