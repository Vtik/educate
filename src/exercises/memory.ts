import { MemoryBoard, type MemoryProblem } from '../core/boards/MemoryBoard';
import type { Exercise } from '../core/exercise';
import { int, pick, range, sample, shuffle } from '../core/random';

const THINGS = ['🍎', '⭐', '🐟', '🎈', '🐱', '🌸'];

/** easy/medium: a number and that many objects. hard: a sum and its result. */
export const memory: Exercise<MemoryProblem> = {
  id: 'memory',
  title: 'Mémoire',
  category: 'logic',
  icon: '🃏',
  Board: MemoryBoard,
  generate: (d) => {
    const thing = pick(THINGS);
    const pairs =
      d === 'hard'
        ? sample(range(5, 20), 6).map((r) => {
            const a = int(1, r - 1);
            return { pair: String(r), a: `${a} + ${r - a}`, b: String(r) };
          })
        : sample(range(1, d === 'easy' ? 5 : 8), d === 'easy' ? 3 : 4).map((n) => ({
            pair: String(n),
            a: String(n),
            b: thing.repeat(n),
          }));
    return {
      prompt: 'Retrouve les paires',
      cards: shuffle(pairs.flatMap((p) => [{ pair: p.pair, label: p.a }, { pair: p.pair, label: p.b }])),
    };
  },
};
