import { MemoryBoard, type MemoryProblem } from '../core/boards/MemoryBoard';
import type { ChoiceProblem } from '../core/boards/ChoiceBoard';
import type { Difficulty, Exercise } from '../core/exercise';
import { int, pick, sample, shuffle } from '../core/random';
import { ALL_WORDS, blank, type WordEntry } from '../data/words';
import { choice, withOptions } from './choiceGames';
import { quiz } from './quizGames';
import { problem, slots } from './slotGames';
import { WORDS } from './spelling/words';
import { count, sorting } from './sortGames';

/** Word games built on data/words_fr.csv (word, determinant, categories, example sentence). */
const CATEGORIES = [...new Set(ALL_WORDS.flatMap((w) => w.categories))];
const shares = (w: WordEntry, categories: string[]) => w.categories.some((c) => categories.includes(c));

/** Number of wrong options per level. */
const WRONG: Record<Difficulty, number> = { easy: 2, medium: 3, hard: 4 };

export const fillSentence = choice('fillSentence', 'Complète la phrase', '✍️', 'letters', (d) => {
  const target = pick(ALL_WORDS);
  const wrong = sample(ALL_WORDS.filter((w) => !shares(w, target.categories)), WRONG[d]);
  return withOptions('Quel mot manque ?', target.word, wrong.map((w) => w.word), blank(target));
});

export const determiner = choice('determiner', 'Le bon petit mot', '🏷️', 'letters', (d) => {
  const options = d === 'easy' ? ['un', 'une'] : d === 'medium' ? ['un', 'une', 'des'] : ['un', 'une', 'des', 'du'];
  const target = pick(ALL_WORDS.filter((w) => options.includes(w.determinant)));
  return withOptions(`Quel petit mot va devant « ${target.word} » ?`, target.determinant, options.filter((o) => o !== target.determinant));
});

/** Sentences are split into words; the longer the sentence, the harder. */
const SENTENCES = ALL_WORDS.map((w) => w.phrase.split(' '));
const LENGTH: Record<Difficulty, (n: number) => boolean> = {
  easy: (n) => n <= 4,
  medium: (n) => n === 5,
  hard: (n) => n >= 6,
};
export const sentenceOrder = slots('sentenceOrder', 'Remets la phrase', '💬', 'letters', (d) => {
  const solution = pick(SENTENCES.filter((s) => LENGTH[d](s.length)));
  return problem({ prompt: "Remets la phrase dans l'ordre", solution, wide: true });
});

export const wordCategory = sorting('wordCategory', 'Range par catégorie', '🗂️', 'letters', (d) => {
  const bins = sample(CATEGORIES, d === 'easy' ? 2 : d === 'medium' ? 3 : 4);
  const per = count(d) / bins.length;
  // A word listed under several categories only counts if exactly one of the chosen boxes fits it.
  const items = bins.flatMap((bin) =>
    sample(ALL_WORDS.filter((w) => w.categories.includes(bin) && !shares(w, bins.filter((b) => b !== bin))), per).map((w) => ({
      label: w.word,
      bin,
    })),
  );
  return { prompt: 'Dans quelle boîte va chaque mot ?', bins: bins.map((b) => ({ id: b, label: b })), items: shuffle(items) };
});

export const oddWord = choice('oddWord', 'Le mot intrus', '🧐', 'logic', (d) => {
  const n = d === 'easy' ? 3 : d === 'medium' ? 4 : 5;
  const category = pick(CATEGORIES.filter((c) => ALL_WORDS.filter((w) => w.categories.includes(c)).length >= n));
  const group = sample(ALL_WORDS.filter((w) => w.categories.includes(category)), n - 1);
  const intruder = pick(ALL_WORDS.filter((w) => !w.categories.includes(category)));
  return withOptions('Quel mot n\'est pas comme les autres ?', intruder.word, group.map((w) => w.word));
});

/** Needs pictures: it is only registered once data/images has files matching the word list. */
export const matchImage = choice('matchImage', 'Associe le mot à son image', '🖼️', 'letters', (d) => {
  const target = pick(ALL_WORDS.filter((w) => w.image));
  const pool = ALL_WORDS.filter((w) => w !== target && (d === 'hard' ? target.categories.some((c) => w.categories.includes(c)) : !shares(w, target.categories)));
  const wrong = sample(pool, WRONG[d]);
  return withOptions('Quel est ce mot ?', target.word, wrong.map((w) => w.word), <img className="word-img" src={target.image} alt="" />);
});

export const letterCount = quiz('letterCount', 'Combien de lettres ?', '🔠', 'letters', (d) => {
  const { word, image } = pick(WORDS[d]);
  return { before: `${word} :`, after: 'lettres', image, answer: String(word.length), prompt: 'Compte les lettres' };
});
/**
 * Words that end with the same sound, grouped by spelling. Only endings that are always pronounced the same are listed:
 * a word is picked from a group as the answer, and the wrong options come from the other groups.
 */
const RHYME_ENDINGS = [['eau'], ['ier'], ['oire', 'oir'], ['aire', 'ère'], ['ise'], ['eur'], ['ure'], ['ette'], ['ion'], ['ain'], ['ule']];
const SINGLE_WORDS = ALL_WORDS.filter((w) => /^[a-zàâçéèêëîïôùûœ]+$/.test(w.word));
const RHYME_GROUPS = RHYME_ENDINGS.map((endings) => SINGLE_WORDS.filter((w) => endings.some((e) => w.word.endsWith(e)))).filter((g) => g.length >= 2);

export const rhyme = choice('rhyme', 'Les rimes', '🎵', 'letters', (d) => {
  const group = pick(RHYME_GROUPS);
  const [target, same] = sample(group, 2);
  const others = sample(RHYME_GROUPS.filter((g) => g !== group), WRONG[d] - 1).map((g) => pick(g).word);
  return withOptions(`Quel mot rime avec « ${target.word} » ?`, same.word, others);
});

// ---- Games with pictures (need data/images; registered only when there are enough pictures) ----

const IMAGED = ALL_WORDS.filter((w) => w.image);
export const HAS_IMAGES = IMAGED.length >= 12;

/** A choice problem whose options are the pictures of the given words (shuffled); `right` is the answer. */
const pictureOptions = (prompt: string, right: WordEntry, wrong: WordEntry[]): ChoiceProblem => {
  const words = shuffle([right, ...wrong]);
  return { prompt, options: words.map((w) => w.word), images: words.map((w) => w.image), answer: words.indexOf(right) };
};

export const memoryImages: Exercise<MemoryProblem> = {
  id: 'memoryImages',
  title: 'Mémoire des images',
  category: 'logic',
  icon: '🃏',
  Board: MemoryBoard,
  generate: (d) => {
    const words = sample(IMAGED, d === 'easy' ? 3 : d === 'medium' ? 4 : 6);
    return {
      prompt: 'Retrouve chaque image et son mot',
      cards: shuffle(words.flatMap((w) => [{ pair: w.word, label: w.word, image: w.image }, { pair: w.word, label: w.word }])),
    };
  },
};

export const oddImage = choice('oddImage', "Trouve l'image intruse", '🕵️', 'logic', (d) => {
  const n = d === 'easy' ? 3 : d === 'medium' ? 4 : 5;
  const category = pick(CATEGORIES.filter((c) => IMAGED.filter((w) => w.categories.includes(c)).length >= n - 1));
  const group = sample(IMAGED.filter((w) => w.categories.includes(category)), n - 1);
  const intruder = pick(IMAGED.filter((w) => !w.categories.includes(category)));
  return pictureOptions("Quelle image n'est pas comme les autres ?", intruder, group);
});

export const sortImages = sorting('sortImages', 'Range les images', '🗂️', 'logic', (d) => {
  const bins = sample(CATEGORIES, d === 'easy' ? 2 : d === 'medium' ? 3 : 4);
  const items = bins.flatMap((bin) =>
    sample(IMAGED.filter((w) => w.categories.includes(bin) && !shares(w, bins.filter((b) => b !== bin))), 2).map((w) => ({
      label: w.word,
      image: w.image,
      bin,
    })),
  );
  return { prompt: 'Dans quelle boîte va chaque image ?', bins: bins.map((b) => ({ id: b, label: b })), items: shuffle(items) };
});

/** The picture is blurred at first and slowly becomes clear (CSS animation); the longer, the harder to wait for. */
const REVEAL: Record<Difficulty, string> = { easy: '5s', medium: '8s', hard: '12s' };
export const mysteryWord = choice('mysteryWord', 'Quel est le mot caché ?', '🙈', 'logic', (d) => {
  const target = pick(IMAGED);
  const wrong = sample(ALL_WORDS.filter((w) => !shares(w, target.categories)), WRONG[d]);
  return withOptions(
    'Quel est le mot caché ?',
    target.word,
    wrong.map((w) => w.word),
    <img className="word-img mystery" style={{ animationDuration: REVEAL[d] }} src={target.image} alt="" />,
  );
});