import { MemoryBoard, type MemoryProblem } from '../../core/boards/MemoryBoard';
import { splitLetters } from '../../core/arabic';
import type { Difficulty, Exercise } from '../../core/exercise';
import { pick, sample, shuffle } from '../../core/random';
import { ARABIC_WORDS } from '../../data/words_ar';
import type { ChoiceProblem } from '../../core/boards/ChoiceBoard';
import { choice, withOptions } from '../choiceGames';
import { LETTERS, FAMILIES, form, joins, others, pool, type Place } from './letters';

/** Games that teach the Arabic letters: their name, their first place in words, their forms and their dots. */
const WRONG: Record<Difficulty, number> = { easy: 2, medium: 3, hard: 4 };

/** Options that are Arabic letters or forms are shown larger. */
const arabic = (p: ChoiceProblem): ChoiceProblem => ({ ...p, arabic: true });

const big = (text: string) => (
  <span className="ar-big" dir="rtl">
    {text}
  </span>
);

export const arabicLetterMemory: Exercise<MemoryProblem> = {
  id: 'arabicLetterMemory',
  title: 'Mémoire des lettres arabes',
  category: 'arabic',
  icon: '🎴',
  Board: MemoryBoard,
  generate: (d) => {
    const letters = sample(pool(d), d === 'easy' ? 3 : d === 'medium' ? 4 : 6);
    return {
      prompt: 'Retrouve chaque lettre et son nom',
      cards: shuffle(letters.flatMap((l) => [{ pair: l.letter, label: l.letter }, { pair: l.letter, label: l.name }])),
    };
  },
};

export const arabicLetterName = choice('arabicLetterName', 'Le nom des lettres arabes', '🔤', 'arabic', (d) => {
  const letters = pool(d);
  const target = pick(letters);
  const wrong = sample(letters.filter((l) => l !== target), WRONG[d]);
  return Math.random() < 0.5
    ? withOptions("Comment s'appelle cette lettre ?", target.name, wrong.map((l) => l.name), big(target.letter))
    : arabic(withOptions(`Quelle lettre s'appelle « ${target.name} » ?`, target.letter, wrong.map((l) => l.letter)));
});

const FIRST = ARABIC_WORDS.map((w) => ({ ...w, first: splitLetters(w.bare)[0] })).filter((w) => LETTERS.some((l) => l.letter === w.first));

export const arabicFirstLetter = choice('arabicFirstLetter', 'Première lettre du mot', '🔠', 'arabic', (d) => {
  const w = pick(FIRST);
  const wrong = others(w.first, pool(d).map((l) => l.letter), WRONG[d], d === 'hard');
  return arabic(
    withOptions(
      'Par quelle lettre commence ce mot ?',
      w.first,
      wrong,
      <>
        {w.image && <img className="word-img" src={w.image} alt="" />}
        {big(d === 'hard' ? w.word : w.bare)}
      </>,
    ),
  );
});

const PLACE_NAME: Record<Place, string> = { initial: 'au début', medial: 'au milieu', final: 'à la fin' };

export const arabicForms = choice('arabicForms', 'Les formes des lettres', '🔗', 'arabic', (d) => {
  const place = pick<Place>(d === 'easy' ? ['initial', 'final'] : ['initial', 'medial', 'final']);
  const candidates = pool(d)
    .map((l) => l.letter)
    .filter((l) => place === 'final' || joins(l));
  const target = pick(candidates);
  const wrong = others(target, candidates, WRONG[d], d === 'hard');
  return arabic(
    Math.random() < 0.5
      ? withOptions('Quelle est cette lettre ?', target, wrong, big(form(target, place)))
      : withOptions(
          `Comment s'écrit cette lettre ${PLACE_NAME[place]} d'un mot ?`,
          form(target, place),
          wrong.map((l) => form(l, place)),
          big(target),
        ),
  );
});

export const arabicDots = choice('arabicDots', 'Les points des lettres', '⚫', 'arabic', (d) => {
  const allowed = new Set(pool(d).map((l) => l.letter));
  const family = pick(FAMILIES.filter((f) => f.some((x) => allowed.has(x.letter))));
  const target = pick(family.filter((x) => allowed.has(x.letter)));
  const wrong = sample(family.filter((x) => x !== target), WRONG[d]);
  if (d !== 'easy' && Math.random() < 0.4) {
    return withOptions('Quels points a cette lettre ?', target.dots, wrong.map((x) => x.dots), big(target.letter));
  }
  const prompt = target.dots === 'aucun point' ? "Laquelle n'a aucun point ?" : `Laquelle a ${target.dots} ?`;
  return arabic(withOptions(prompt, target.letter, wrong.map((x) => x.letter)));
});
