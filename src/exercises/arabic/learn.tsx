import { MemoryBoard, type MemoryProblem } from '../../core/boards/MemoryBoard';
import { AudioButton } from '../../core/AudioButton';
import { splitLetters } from '../../core/arabic';
import type { Difficulty, Exercise } from '../../core/exercise';
import { pick, sample, shuffle } from '../../core/random';
import { ARABIC_ENTRIES, ARABIC_WORDS } from '../../data/words_ar';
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
        {w.audio && <AudioButton src={w.audio} />}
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

const COLORS_AR = [
  { ar: 'أَحْمَر', fr: 'rouge', hex: '#e03131' },
  { ar: 'أَزْرَق', fr: 'bleu', hex: '#1c7ed6' },
  { ar: 'أَخْضَر', fr: 'vert', hex: '#2f9e44' },
  { ar: 'أَصْفَر', fr: 'jaune', hex: '#fcc419' },
  { ar: 'أَسْوَد', fr: 'noir', hex: '#212529' },
  { ar: 'أَبْيَض', fr: 'blanc', hex: '#ffffff' },
  { ar: 'بُرْتُقَالِيّ', fr: 'orange', hex: '#fd7e14' },
  { ar: 'بَنَفْسَجِيّ', fr: 'violet', hex: '#7048e8' },
  { ar: 'بُنِّيّ', fr: 'marron', hex: '#7f4f24' },
  { ar: 'وَرْدِيّ', fr: 'rose', hex: '#f783ac' },
  { ar: 'رَمَادِيّ', fr: 'gris', hex: '#868e96' },
];
const COLOR_COUNT: Record<Difficulty, number> = { easy: 6, medium: 9, hard: 11 };

const HEX_BY_FR: Record<string, string> = {
  ...Object.fromEntries(COLORS_AR.map((c) => [c.fr, c.hex])),
  turquoise: '#15aabf',
  beige: '#e8d9b5',
};
const swatchUrl = (hex: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.4" fill="${hex}" stroke="#ffffffaa" stroke-width="0.4"/></svg>`)}`;
/** Colours of the CSV (category "Couleurs") that have a spoken Arabic word and a known colour. */
const HEARD_COLORS = ARABIC_ENTRIES.filter((w) => w.category === 'Couleurs' && w.audio && HEX_BY_FR[w.fr]);

export const arabicColors = choice('arabicColors', 'Les couleurs en arabe', '🎨', 'arabic', (d) => {
  if (d === 'easy' && HEARD_COLORS.length > 3) {
    const target = pick(HEARD_COLORS);
    const words = shuffle([target, ...sample(HEARD_COLORS.filter((w) => w !== target), WRONG.easy)]);
    return {
      prompt: 'Écoute et choisis la bonne couleur',
      visual: <AudioButton src={target.audio!} />,
      options: words.map((w) => w.fr),
      images: words.map((w) => swatchUrl(HEX_BY_FR[w.fr])),
      answer: words.indexOf(target),
    };
  }
  const colors = COLORS_AR.slice(0, COLOR_COUNT[d]);
  const target = pick(colors);
  const wrong = sample(colors.filter((c) => c !== target), WRONG[d]);
  if (d === 'easy') {
    const swatch = <span className="swatch" style={{ background: target.hex }} />;
    return arabic(withOptions('Quelle est cette couleur en arabe ?', target.ar, wrong.map((c) => c.ar), swatch));
  }
  if (d === 'medium') return arabic(withOptions(`Comment dit-on « ${target.fr} » en arabe ?`, target.ar, wrong.map((c) => c.ar)));
  return withOptions('Quelle est cette couleur en français ?', target.fr, wrong.map((c) => c.fr), big(target.ar));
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
