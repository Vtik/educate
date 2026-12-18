import { QuizBoard, type Question, type QuizProblem } from '../core/boards/QuizBoard';
import type { Difficulty, Exercise } from '../core/exercise';
import { int, pick } from '../core/random';
import { WORDS } from './spelling/words';

/** Games where the child types the answer: each is just a question generator. */
const QUESTIONS = 5;

export function quiz(
  id: string,
  title: string,
  icon: string,
  category: Exercise['category'],
  make: (d: Difficulty) => Question,
  keys?: QuizProblem['keys'],
): Exercise<QuizProblem> {
  return {
    id,
    title,
    category,
    icon,
    Board: QuizBoard,
    generate: (d) => ({ questions: Array.from({ length: QUESTIONS }, () => make(d)), keys }),
  };
}

export const fillBlank = quiz('fillBlank', 'Compléter le calcul', '❓', 'calc', (d) => {
  const max = d === 'easy' ? 10 : d === 'medium' ? 20 : 100;
  const c = int(Math.ceil(max / 2), max);
  const a = int(1, c - 1);
  const b = c - a;
  const prompt = 'Trouve le nombre manquant';
  const form = pick(d === 'easy' ? [0, 1] : [0, 1, 2]);
  if (form === 0) return { before: `${a} +`, after: `= ${c}`, answer: String(b), prompt };
  if (form === 1) return { before: '', after: `+ ${a} = ${c}`, answer: String(b), prompt };
  return { before: `${c} −`, after: `= ${a}`, answer: String(b), prompt }; // c − b = a
});

const THINGS = ['🍎', '⭐', '🐟', '🎈', '🐱', '🌸', '🚗'];
export const counting = quiz('counting', 'Compte les objets', '🍎', 'numbers', (d) => {
  const n = d === 'easy' ? int(1, 5) : d === 'medium' ? int(3, 10) : int(8, 20);
  return { before: '', visual: pick(THINGS).repeat(n), answer: String(n), prompt: 'Combien y en a-t-il ?' };
});

export const sequence = quiz('sequence', 'Suite de nombres', '➡️', 'numbers', (d) => {
  const down = d === 'hard' && Math.random() < 0.5;
  const step = d === 'easy' ? pick([1, 2]) : d === 'medium' ? pick([2, 5, 10]) : pick([3, 4, 6, 7, 9]);
  const start = down ? int(40, 90) : d === 'easy' ? int(1, 10) : int(0, 30);
  const dir = down ? -step : step;
  const shown = [0, 1, 2].map((i) => start + i * dir);
  return { before: `${shown.join(', ')},`, answer: String(start + 3 * dir), prompt: 'Quel est le nombre suivant ?' };
});

export const doubleHalf = quiz('doubleHalf', 'Double et moitié', '✌️', 'calc', (d) => {
  if (d === 'easy' || Math.random() < 0.5) {
    const n = int(1, d === 'easy' ? 10 : d === 'medium' ? 25 : 50);
    return { before: `Le double de ${n} =`, answer: String(2 * n) };
  }
  const h = int(1, d === 'medium' ? 10 : 30);
  return { before: `La moitié de ${2 * h} =`, answer: String(h) };
});

export const money = quiz('money', 'La monnaie', '💶', 'measures', (d) => {
  const values = d === 'easy' ? [1, 2, 5] : d === 'medium' ? [1, 2, 5, 10] : [1, 2, 5, 10, 20];
  const count = d === 'easy' ? int(2, 3) : int(3, 5);
  const items = Array.from({ length: count }, () => pick(values));
  const visual = items.map((v) => (v >= 5 ? `💶${v}€` : `🪙${v}€`)).join('  ');
  return { before: '', after: '€', visual, answer: String(items.reduce((s, v) => s + v, 0)), prompt: "Combien d'euros ?" };
});

const missing = (d: Difficulty): Question => {
  const { word, image, phrase } = pick(WORDS[d]);
  const i = int(0, word.length - 1);
  return { before: word.slice(0, i), after: word.slice(i + 1), image, answer: word[i], prompt: phrase };
};
export const missingLetter = quiz('missingLetter', 'Lettre manquante', '🔡', 'letters', missing, 'letters');
