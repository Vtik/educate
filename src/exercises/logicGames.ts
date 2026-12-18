import { GridBoard, type GridProblem } from '../core/boards/GridBoard';
import type { Difficulty, Exercise } from '../core/exercise';
import { int, pick, sample, shuffle } from '../core/random';
import { slots } from './slotGames';

/** Logic games on a small grid: each one is a problem generator for a generic board. */

// ---- Guide le robot ------------------------------------------------------

const ARROW = { up: '⬆️', right: '➡️', down: '⬇️', left: '⬅️' } as const;
const SIZE: Record<Difficulty, { grid: number; min: number; max: number; extra: number }> = {
  easy: { grid: 3, min: 2, max: 3, extra: 1 },
  medium: { grid: 4, min: 3, max: 5, extra: 2 },
  hard: { grid: 5, min: 5, max: 7, extra: 2 },
};

/**
 * Pick the arrows that lead the robot 🤖 to the house 🏠. The grid is open, so the arrows can be placed in any order;
 * a few extra arrows are offered that must not be used.
 */
export const robot = slots('robot', 'Guide le robot', '🤖', 'logic', (d) => {
  const { grid, min, max, extra } = SIZE[d];
  let r0: number, c0: number, r1: number, c1: number;
  do {
    [r0, c0, r1, c1] = [int(0, grid - 1), int(0, grid - 1), int(0, grid - 1), int(0, grid - 1)];
  } while (Math.abs(r1 - r0) + Math.abs(c1 - c0) < min || Math.abs(r1 - r0) + Math.abs(c1 - c0) > max);
  const need = [
    ...Array(Math.abs(r1 - r0)).fill(r1 > r0 ? ARROW.down : ARROW.up),
    ...Array(Math.abs(c1 - c0)).fill(c1 > c0 ? ARROW.right : ARROW.left),
  ] as string[];
  const solution = shuffle(need);
  const hint = Array.from({ length: grid }, (_, r) =>
    Array.from({ length: grid }, (_, c) => (r === r0 && c === c0 ? '🤖' : r === r1 && c === c1 ? '🏠' : '⬜')).join(''),
  ).join('\n');
  const tiles = shuffle([...solution, ...Array.from({ length: extra }, () => pick(Object.values(ARROW)) as string)]);
  const wanted = (v: string) => solution.filter((s) => s === v).length;
  return {
    prompt: "Choisis les flèches pour aller à la maison",
    hint,
    tiles,
    solution,
    // any order works; each arrow is accepted as long as the path still needs it
    accept: (placed, _slot, value) => placed.filter((p) => p === value).length < wanted(value),
  };
});

// ---- Où est-il ? -----------------------------------------------------------

const PICTURES = ['🐱', '🐶', '🐭', '🐰', '🦊', '🐻', '🐼', '🐸', '🐵', '🦁', '🐯', '🐷', '🐔', '🐧', '🐢', '🐙'];
const SIDE = 3;

/** Left, right, above, below, and (hard) between two pictures, on a 3x3 grid. */
export const whereIs: Exercise<GridProblem> = {
  id: 'whereIs',
  title: 'Où est-il ?',
  category: 'logic',
  icon: '📍',
  Board: GridBoard,
  generate: (d) => {
    const cells = sample(PICTURES, SIDE * SIDE);
    const kinds = d === 'easy' ? ['left', 'right'] : d === 'medium' ? ['left', 'right', 'up', 'down'] : ['left', 'right', 'up', 'down', 'between'];
    const rounds = Array.from({ length: 3 }, () => {
      const kind = pick(kinds);
      if (kind === 'between') {
        const row = Math.random() < 0.5;
        const k = int(0, SIDE - 1);
        const at = (i: number) => (row ? k * SIDE + i : i * SIDE + k);
        return { prompt: `Touche ce qui est entre ${cells[at(0)]} et ${cells[at(2)]}`, answers: [at(1)] };
      }
      // a picture that has a neighbour on that side
      const r = kind === 'up' ? int(1, SIDE - 1) : kind === 'down' ? int(0, SIDE - 2) : int(0, SIDE - 1);
      const c = kind === 'left' ? int(1, SIDE - 1) : kind === 'right' ? int(0, SIDE - 2) : int(0, SIDE - 1);
      const to = { left: -1, right: 1, up: -SIDE, down: SIDE }[kind as 'left'];
      const words = { left: 'à gauche de', right: 'à droite de', up: 'au-dessus de', down: 'en dessous de' }[kind as 'left'];
      return { prompt: `Touche ce qui est ${words} ${cells[r * SIDE + c]}`, answers: [r * SIDE + c + to] };
    });
    return { cols: SIDE, cells, rounds };
  },
};
