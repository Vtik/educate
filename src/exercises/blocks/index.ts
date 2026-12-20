import type { Exercise } from '../../core/exercise';
import { int } from '../../core/random';
import { Board, type BlocksProblem } from './Board';

const RANGE = { easy: [11, 99], medium: [100, 399], hard: [100, 999] } as const;

export const blocks: Exercise<BlocksProblem> = {
  id: 'blocks',
  title: 'Construis avec des blocs',
  category: 'numbers',
  icon: '🧱',
  Board,
  generate: (d) => {
    const [lo, hi] = RANGE[d];
    const n = int(lo, hi);
    return { n, digits: [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10] };
  },
};
