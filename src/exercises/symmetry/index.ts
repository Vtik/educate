import type { Exercise } from '../../core/exercise';
import { int, pick } from '../../core/random';
import { Board, type SymmetryProblem } from './Board';

const SIZE = { easy: { rows: 3, cols: 4 }, medium: { rows: 4, cols: 6 }, hard: { rows: 5, cols: 8 } };
const COLORS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4dabf7', '#cc5de8', '#ffa94d'];

export const symmetry: Exercise<SymmetryProblem> = {
  id: 'symmetry',
  title: 'Symétrie',
  category: 'logic',
  icon: '🦋',
  Board,
  generate: (d) => {
    const { rows, cols } = SIZE[d];
    const cells = rows * (cols / 2);
    // about 40 % of the left half is coloured, at least 3 cells
    const wanted = Math.max(3, Math.round(cells * 0.4) + int(0, 1));
    const half = Array<boolean>(cells).fill(false);
    while (half.filter(Boolean).length < wanted) half[int(0, cells - 1)] = true;
    return { prompt: 'Colorie l’autre côté pour faire le miroir', rows, cols, half, color: pick(COLORS) };
  },
};
