import { ChoiceBoard, type ChoiceProblem } from '../core/boards/ChoiceBoard';
import type { Difficulty, Exercise } from '../core/exercise';
import { int, pick, range, sample, shuffle } from '../core/random';

/** Tap-the-right-option games: each is just a problem generator. */
export function choice(
  id: string,
  title: string,
  icon: string,
  category: Exercise['category'],
  generate: (d: Difficulty) => ChoiceProblem,
): Exercise<ChoiceProblem> {
  return { id, title, category, icon, Board: ChoiceBoard, generate };
}

/** Builds the problem from the right option and the wrong ones; options are shuffled. */
export const withOptions = (prompt: string, right: string, wrong: string[], visual?: ChoiceProblem['visual']): ChoiceProblem => {
  const options = shuffle([right, ...wrong]);
  return { prompt, visual, options, answer: options.indexOf(right) };
};

function Clock({ h, m }: { h: number; m: number }) {
  const hourAngle = (h % 12) * 30 + m * 0.5;
  return (
    <svg className="clock" viewBox="0 0 100 100" role="img" aria-label="Horloge">
      <circle cx="50" cy="50" r="46" fill="#fff" stroke="#a0713b" strokeWidth="5" />
      {[12, 3, 6, 9].map((n) => {
        const a = ((n % 12) * 30 * Math.PI) / 180;
        return (
          <text key={n} x={50 + 35 * Math.sin(a)} y={54 - 35 * Math.cos(a)} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#333">
            {n}
          </text>
        );
      })}
      <line x1="50" y1="50" x2="50" y2="28" stroke="#333" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hourAngle} 50 50)`} />
      <line x1="50" y1="50" x2="50" y2="14" stroke="#e8590c" strokeWidth="3" strokeLinecap="round" transform={`rotate(${m * 6} 50 50)`} />
      <circle cx="50" cy="50" r="3" fill="#333" />
    </svg>
  );
}

const MINUTES: Record<Difficulty, number[]> = { easy: [0], medium: [0, 30], hard: [0, 15, 30, 45] };
const time = (h: number, m: number) => (m === 0 ? `${h} h` : `${h} h ${m}`);

export const clock = choice('clock', "L'heure", '🕒', 'maths', (d) => {
  const h = int(1, 12);
  const m = pick(MINUTES[d]);
  const wrong = new Set<string>();
  const right = time(h, m);
  while (wrong.size < (d === 'easy' ? 2 : 3)) {
    const t = time(int(1, 12), pick(MINUTES[d]));
    if (t !== right) wrong.add(t);
  }
  return withOptions('Quelle heure est-il ?', right, [...wrong], <Clock h={h} m={m} />);
});

const RHYMES: [string, string][][] = [
  [['chapeau', '🎩'], ['bateau', '🚢'], ['gâteau', '🎂'], ['manteau', '🧥']],
  [['ballon', '🎈'], ['mouton', '🐑'], ['citron', '🍋'], ['champignon', '🍄']],
  [['pain', '🍞'], ['main', '✋'], ['train', '🚂'], ['bain', '🛁']],
  [['grenouille', '🐸'], ['citrouille', '🎃'], ['nouille', '🍜']],
  [['fleur', '🌸'], ['cœur', '❤️'], ['peur', '😱'], ['sœur', '👭']],
  [['chaussette', '🧦'], ['fourchette', '🍴'], ['lunette', '👓']],
];
const label = ([word, emoji]: [string, string]) => `${emoji} ${word}`;

export const rhyme = choice('rhyme', 'Les rimes', '🎵', 'letters', (d) => {
  const group = pick(RHYMES);
  const [target, same] = sample(group, 2);
  const others = sample(RHYMES.filter((g) => g !== group).map((g) => pick(g)), d === 'easy' ? 1 : d === 'medium' ? 2 : 3);
  return withOptions(`Quel mot rime avec ${label(target)} ?`, label(same), others.map(label));
});

const GROUPS = [
  ['🐱', '🐶', '🐭', '🐰', '🦊', '🐻'],
  ['🍎', '🍌', '🍓', '🍇', '🍊'],
  ['🚗', '🚌', '🚲', '✈️', '🚂'],
];
export const oddOneOut = choice('oddOneOut', "Trouve l'intrus", '🕵️', 'logic', (d) => {
  const n = d === 'easy' ? 3 : d === 'medium' ? 4 : 5;
  if (d !== 'easy' && Math.random() < 0.4) {
    // numbers: one odd among evens, or one even among odds
    const max = d === 'medium' ? 50 : 200;
    const intrusOdd = Math.random() < 0.5;
    const nums = range(1, max);
    const common = sample(nums.filter((x) => (x % 2 === 0) === intrusOdd), n - 1);
    const intrus = pick(nums.filter((x) => (x % 2 === 0) !== intrusOdd));
    return withOptions(
      intrusOdd ? 'Trouve le nombre impair' : 'Trouve le nombre pair',
      String(intrus),
      common.map(String),
    );
  }
  const [a, b] = sample(GROUPS, 2);
  return withOptions("Trouve l'intrus", pick(b), sample(a, n - 1));
});
