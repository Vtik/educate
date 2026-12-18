import { SortBoard, type SortProblem } from '../core/boards/SortBoard';
import type { Difficulty, Exercise } from '../core/exercise';
import { pick, range, sample, shuffle } from '../core/random';
import { ALL_WORDS } from '../data/words';

/** Drag-into-boxes games: each is just a problem generator. */
export function sorting(
  id: string,
  title: string,
  icon: string,
  category: Exercise['category'],
  generate: (d: Difficulty) => SortProblem,
): Exercise<SortProblem> {
  return { id, title, category, icon, Board: SortBoard, generate };
}

/** Items per level: 4 / 6 / 8. */
export const count = (d: Difficulty) => (d === 'easy' ? 4 : d === 'medium' ? 6 : 8);

export const parity = sorting('parity', 'Pairs et impairs', '⚖️', 'maths', (d) => {
  const max = d === 'easy' ? 20 : d === 'medium' ? 100 : 999;
  let nums: number[];
  do nums = sample(range(1, max), count(d));
  while (nums.filter((n) => n % 2 === 0).length < 2 || nums.filter((n) => n % 2).length < 2);
  return {
    prompt: 'Glisse chaque nombre dans la bonne boîte',
    bins: [
      { id: 'pair', label: 'Pairs' },
      { id: 'impair', label: 'Impairs' },
    ],
    items: nums.map((n) => ({ label: String(n), bin: n % 2 ? 'impair' : 'pair' })),
  };
});

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const caseMatch = sorting('caseMatch', 'Majuscule, minuscule', '🔤', 'letters', (d) => {
  const letters = sample(ALPHABET, d === 'easy' ? 3 : d === 'medium' ? 4 : 6);
  return {
    prompt: 'Glisse chaque lettre sur sa majuscule',
    bins: letters.map((l) => ({ id: l, label: l })),
    items: shuffle(letters).map((l) => ({ label: l.toLowerCase(), bin: l })),
  };
});

/** Nouns from data/words_fr.csv that take un or une (words with des or du are skipped). */
const NOUNS = ALL_WORDS.filter((w) => w.determinant === 'un' || w.determinant === 'une');

export const gender = sorting('gender', 'Un ou une ?', '🙋', 'letters', (d) => {
  const n = count(d);
  const picked = [...sample(NOUNS.filter((x) => x.determinant === 'un'), n / 2), ...sample(NOUNS.filter((x) => x.determinant === 'une'), n / 2)];
  return {
    prompt: 'Est-ce un ou une ?',
    bins: [
      { id: 'un', label: 'un' },
      { id: 'une', label: 'une' },
    ],
    items: shuffle(picked).map((x) => ({ label: x.word, bin: x.determinant })),
  };
});

const PLURALS = [
  ['le chat', 'les chats'],
  ['la fleur', 'les fleurs'],
  ['un livre', 'des livres'],
  ['une pomme', 'des pommes'],
  ['le chien', 'les chiens'],
  ['la maison', 'les maisons'],
  ['un arbre', 'des arbres'],
  ['une voiture', 'des voitures'],
];
export const plural = sorting('plural', 'Singulier, pluriel', '👥', 'letters', (d) => {
  const n = count(d);
  const items = sample(PLURALS, n).map((pair, i) =>
    // half singular, half plural, shuffled below
    i % 2 ? { label: pair[1], bin: 'plusieurs' } : { label: pair[0], bin: 'un seul' },
  );
  return {
    prompt: 'Un seul ou plusieurs ?',
    bins: [
      { id: 'un seul', label: '1 seul' },
      { id: 'plusieurs', label: 'Plusieurs' },
    ],
    items: shuffle(items),
  };
});

const COLORS = [
  { id: 'red', label: '🔴 Rouge', items: ['🍎', '🍓', '🚒', '🍅'] },
  { id: 'yellow', label: '🟡 Jaune', items: ['🍌', '🌻', '⭐', '🍋'] },
  { id: 'green', label: '🟢 Vert', items: ['🐸', '🥦', '🌳', '🥒'] },
  { id: 'blue', label: '🔵 Bleu', items: ['🐳', '🌊', '💧', '🧊'] },
];
const SHAPES = [
  { id: 'square', label: '⬛ Carré', items: ['🟥', '🟦', '🟩', '🟨'] },
  { id: 'circle', label: '⚫ Rond', items: ['🔴', '🔵', '🟢', '🟡'] },
  { id: 'triangle', label: '🔺 Triangle', items: ['🔺', '🔻', '🔼', '🔽'] },
];
export const colorsShapes = sorting('colorsShapes', 'Couleurs et formes', '🎨', 'logic', (d) => {
  const groups = pick([COLORS, SHAPES]);
  const bins = sample(groups, Math.min(groups.length, d === 'easy' ? 2 : d === 'medium' ? 3 : 4));
  // at least one item per box, the rest spread at random
  const items = bins.map((b) => ({ b, item: pick(b.items) }));
  while (items.length < count(d)) {
    const b = pick(bins);
    const item = pick(b.items);
    if (!items.some((x) => x.item === item)) items.push({ b, item });
  }
  return {
    prompt: 'Glisse chaque image dans la bonne boîte',
    bins: bins.map((b) => ({ id: b.id, label: b.label })),
    items: shuffle(items).map((x) => ({ label: x.item, bin: x.b.id })),
  };
});
