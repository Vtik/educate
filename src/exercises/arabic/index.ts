import { ARABIC_ALPHABET, splitLetters } from '../../core/arabic';
import type { Difficulty, Exercise } from '../../core/exercise';
import { int, pick, range, sample } from '../../core/random';
import { ARABIC_WORDS } from '../../data/words_ar';
import { problem, slots } from '../slotGames';
import { SpellBoard, type ArabicSpell } from './SpellBoard';

// Easy and medium use words without diacritics (by length); hard uses the vocalised words.
const LENGTHS: Record<Difficulty, [number, number]> = { easy: [2, 4], medium: [5, 7], hard: [3, 7] };

const wordFor = (d: Difficulty): ArabicSpell => {
  const [min, max] = LENGTHS[d];
  const { word, bare, fr, image, audio } = pick(
    ARABIC_WORDS.filter((w) => {
      const n = splitLetters(w.bare).length;
      return n >= min && n <= max;
    }),
  );
  return { word: d === 'hard' ? word : bare, fr, image, audio };
};

export const arabicSpelling: Exercise<ArabicSpell> = {
  id: 'arabicSpelling',
  title: 'Épelle en arabe',
  category: 'arabic',
  icon: '✍️',
  generate: wordFor,
  Board: SpellBoard,
};

export const arabicUnscramble = slots('arabicUnscramble', 'Remets les lettres arabes', '🧩', 'arabic', (d) => {
  const { word, fr, image, audio } = wordFor(d);
  return problem({ prompt: `Remets les lettres de « ${fr} » dans l'ordre`, image, audio, solution: splitLetters(word), rtl: true });
});

export const arabicAlphabet = slots('arabicAlphabet', "L'alphabet arabe", '🌙', 'arabic', (d) => {
  const len = d === 'easy' ? 4 : 5;
  const start = int(0, ARABIC_ALPHABET.length - len);
  const idx = d === 'hard' ? sample(range(0, ARABIC_ALPHABET.length - 1), len).sort((x, y) => x - y) : range(start, start + len - 1);
  return problem({ prompt: "Mets les lettres dans l'ordre de l'alphabet arabe", solution: idx.map((i) => ARABIC_ALPHABET[i]), rtl: true });
});

/** Hear the word, then type it: the picture helps at the easy level only. */
export const arabicDictation: Exercise<ArabicSpell> = {
  id: 'arabicDictation',
  title: 'Dictée en arabe',
  category: 'arabic',
  icon: '🎧',
  generate: (d) => {
    const p = wordFor(d);
    return { ...p, listen: true, image: d === 'easy' ? p.image : undefined };
  },
  Board: SpellBoard,
};
