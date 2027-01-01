import type { Difficulty } from '../core/exercise';
import { int, pick, sample } from '../core/random';
import { choice, withOptions } from './choiceGames';
import { quiz } from './quizGames';
import { problem, slots } from './slotGames';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** `count` consecutive items of a cycle, starting anywhere (wrapping around). */
const run = (list: string[], count: number) => {
  const start = int(0, list.length - 1);
  return Array.from({ length: count }, (_, i) => list[(start + i) % list.length]);
};

// ---- Days, weeks, months ------------------------------------------------

export const weekDays = slots('weekDays', 'Les jours de la semaine', '📅', 'time', (d) => {
  // the first day is given, the child places the ones that follow
  const [first, ...solution] = run(DAYS, d === 'easy' ? 5 : d === 'medium' ? 6 : 7);
  return problem({ prompt: 'Range les jours dans l\'ordre', before: `${first} ›`, separator: '›', solution });
});

export const monthsOrder = slots('monthsOrder', 'Les mois de l\'année', '🗓️', 'time', (d) => {
  const count = d === 'easy' ? 4 : d === 'medium' ? 6 : 8;
  const start = int(0, MONTHS.length - count);
  return problem({ prompt: 'Range les mois dans l\'ordre', solution: MONTHS.slice(start, start + count) });
});

export const calendar = choice('calendar', 'Avant, après', '⏭️', 'time', (d) => {
  const useMonths = d !== 'easy' && Math.random() < 0.5;
  const list = useMonths ? MONTHS : DAYS;
  const noun = useMonths ? 'mois' : 'jour';
  const i = int(0, list.length - 1);
  const n = d === 'hard' ? int(2, 3) : 1;
  const after = Math.random() < 0.5;
  const right = list[(i + (after ? n : -n) + list.length * 2) % list.length];
  const wrong = sample(list.filter((x) => x !== right && x !== list[i]), d === 'easy' ? 2 : 3);
  const gap = n === 1 ? `Quel ${noun} vient` : `Quel ${noun} vient ${n} ${useMonths ? 'mois' : 'jours'}`;
  return withOptions(`${gap} ${after ? 'après' : 'avant'} ${list[i].toLowerCase()} ?`, right, wrong);
});

export const timeUnits = quiz('timeUnits', 'Jours, semaines, mois', '⏳', 'time', (d) => {
  const prompt = 'Combien ?';
  if (d === 'easy') {
    return {
      ...pick([
        { before: 'Une semaine =', after: 'jours', answer: '7' },
        { before: 'Une année =', after: 'mois', answer: '12' },
        { before: 'Le week-end =', after: 'jours', answer: '2' },
      ]),
      prompt,
    };
  }
  if (d === 'medium') {
    const k = int(2, 4);
    return pick([
      { before: `${k} semaines =`, after: 'jours', answer: String(7 * k), prompt },
      { before: `${k} ans =`, after: 'mois', answer: String(12 * k), prompt },
    ]);
  }
  const k = int(5, 8);
  const m = pick([0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); // not February (28 or 29 days)
  return pick([
    { before: `${k} semaines =`, after: 'jours', answer: String(7 * k), prompt },
    { before: 'Une année =', after: 'semaines', answer: '52', prompt },
    { before: `Jours en ${MONTHS[m].toLowerCase()} =`, answer: String(MONTH_DAYS[m]), prompt },
  ]);
});

// ---- Distances ----------------------------------------------------------

export const lengths = quiz('lengths', 'Mètres et centimètres', '📏', 'measures', (d) => {
  const prompt = '1 m = 100 cm';
  if (d === 'hard') {
    const m = int(1, 5);
    const cm = int(1, 9) * 10;
    return { before: `${m} m ${cm} cm =`, after: 'cm', answer: String(m * 100 + cm), prompt };
  }
  const m = int(1, d === 'easy' ? 5 : 10);
  return Math.random() < 0.5
    ? { before: `${m} m =`, after: 'cm', answer: String(m * 100), prompt }
    : { before: `${m * 100} cm =`, after: 'm', answer: String(m), prompt };
});

const THINGS: [string, 'cm' | 'm'][] = [
  ['✏️ un crayon', 'cm'],
  ['🐜 une fourmi', 'cm'],
  ['📖 un livre', 'cm'],
  ['🧽 une gomme', 'cm'],
  ['🚪 une porte', 'm'],
  ['🏫 la classe', 'm'],
  ['⚽ un terrain de foot', 'm'],
  ['🌳 un arbre', 'm'],
];
export const unitChoice = choice('unitChoice', 'Quelle unité ?', '📐', 'measures', () => {
  const [thing, unit] = pick(THINGS);
  return withOptions(`En quelle unité mesure-t-on ${thing} ?`, unit, [unit === 'cm' ? 'm' : 'cm']);
});

// ---- Euros and cents ----------------------------------------------------

export const euroCents = quiz('euroCents', 'Euros et centimes', '💱', 'measures', (d) => {
  const prompt = '1 € = 100 centimes';
  if (d === 'hard') {
    const e = int(1, 5);
    const c = int(1, 9) * 10;
    return { before: `${e} € ${c} =`, after: 'centimes', answer: String(e * 100 + c), prompt };
  }
  const e = int(1, d === 'easy' ? 5 : 10);
  return Math.random() < 0.5
    ? { before: `${e} € =`, after: 'centimes', answer: String(e * 100), prompt }
    : { before: `${e * 100} centimes =`, after: '€', answer: String(e), prompt };
});

export const cents = quiz('cents', 'Les centimes', '🪙', 'measures', (d: Difficulty) => {
  const values = d === 'easy' ? [10, 20, 50] : d === 'medium' ? [5, 10, 20, 50] : [1, 2, 5, 10, 20, 50];
  const items = Array.from({ length: d === 'easy' ? int(2, 3) : int(3, 5) }, () => pick(values));
  return {
    before: '',
    after: 'centimes',
    visual: items.map((v) => `🪙${v}c`).join('  '),
    answer: String(items.reduce((s, v) => s + v, 0)),
    prompt: 'Combien de centimes ?',
  };
});

/** Amount in cents as typed by the child: "21,15", or "21" when there are no cents. */
const euros = (c: number) => (c % 100 === 0 ? String(c / 100) : `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')}`);

export const moneySum = quiz(
  'moneySum',
  'Compte ton argent',
  '💰',
  'measures',
  (d) => {
    const bigs = d === 'hard' ? [100, 200, 500, 1000, 2000, 5000] : [100, 200, 500, 1000, 2000];
    const smalls = [1, 2, 5, 10, 20, 50];
    const coins = d === 'easy' ? [] : Array.from({ length: d === 'medium' ? int(2, 3) : int(1, 2) }, () => pick(smalls));
    // hard: the coins alone must add up to more than 1 €
    while (d === 'hard' && (coins.length < 5 || coins.reduce((s, c) => s + c, 0) <= 100)) coins.push(pick(smalls));
    const items = [...Array.from({ length: d === 'easy' ? int(2, 4) : d === 'medium' ? int(2, 3) : int(1, 2) }, () => pick(bigs)), ...coins].sort(
      (a, b) => b - a,
    );
    return {
      before: '',
      after: '€',
      coins: items,
      answer: euros(items.reduce((s, c) => s + c, 0)),
      prompt: 'Écris la somme en euros (ex : 21,15)',
    };
  },
  'money',
);

const GOODS = ['🍬', '🎈', '📒', '✏️', '🍦', '🧸', '🍎', '🚗'];

export const makeChange = quiz(
  'makeChange',
  'Rends la monnaie',
  '🛒',
  'measures',
  (d) => {
    const price = d === 'easy' ? int(1, 9) * 100 : d === 'medium' ? int(1, 15) * 100 + int(0, 9) * 10 : int(1, 40) * 100 + int(0, 19) * 5;
    const paid = pick([500, 1000, 2000, 5000, 10000].filter((p) => p > price));
    return {
      before: '',
      after: '€',
      tag: `${pick(GOODS)} ${euros(price)} €`,
      answer: euros(paid - price),
      prompt: `Tu paies avec ${paid / 100} €. Combien te rend-on ?`,
    };
  },
  'money',
);

// ---- Hundreds, tens, units ---------------------------------------------

/** A number with 2 digits (easy) or 3 digits; hard sometimes has zero digits (407, 350, 400). */
const number = (d: Difficulty) => {
  if (d === 'easy') return int(10, 99);
  if (d === 'hard' && Math.random() < 0.5) return int(1, 9) * 100 + pick([0, int(1, 9)]) * 10 + pick([0, int(1, 9)]);
  return int(100, 999);
};

export const hundredsTensUnits = quiz('hundredsTensUnits', 'Centaines, dizaines, unités', '💯', 'numbers', (d) => {
  const n = number(d);
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const u = n % 10;
  const sum = d === 'easy' ? `${t} dizaines + ${u} unités =` : `${h} centaines + ${t} dizaines + ${u} unités =`;
  if (d === 'easy' || Math.random() < 0.4) return { before: sum, answer: String(n), prompt: 'Quel est le nombre ?' };
  if (d === 'hard' && Math.random() < 0.4) {
    return { before: `Dans ${n}, combien de dizaines ?`, answer: String(Math.floor(n / 10)), prompt: 'Compte toutes les dizaines' };
  }
  const [unit, digit] = pick([['centaines', h], ['dizaines', t], ['unités', u]] as const);
  return { before: `${n} : chiffre des ${unit} =`, answer: String(digit), prompt: 'Quel est le chiffre ?' };
});

export const splitNumber = slots('splitNumber', 'Décompose en c, d, u', '🔪', 'numbers', (d) => {
  const n = number(d);
  const parts = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
  const solution = (d === 'easy' ? parts.slice(1) : parts).map(String);
  return problem({
    prompt: 'Glisse les bonnes valeurs',
    before: `${n} =`,
    separator: '+',
    solution,
    slotLabels: (d === 'easy' ? ['dizaines', 'unités'] : ['centaines', 'dizaines', 'unités']),
  });
});
