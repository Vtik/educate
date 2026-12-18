import { shuffle } from '../../core/random';

/** 4x4 grids as 16 numbers, row by row; 0 = empty. */
const N = 4;

const fits = (g: number[], i: number, v: number) => {
  const r = Math.floor(i / N);
  const c = i % N;
  for (let k = 0; k < N; k++) {
    if (g[r * N + k] === v || g[k * N + c] === v) return false;
  }
  const br = r - (r % 2);
  const bc = c - (c % 2);
  return ![0, 1].some((dr) => [0, 1].some((dc) => g[(br + dr) * N + bc + dc] === v));
};

/** Number of ways to complete the grid, counted up to `limit`. */
export function countSolutions(g: number[], limit = 2): number {
  const i = g.indexOf(0);
  if (i < 0) return 1;
  let n = 0;
  for (let v = 1; v <= N && n < limit; v++) {
    if (!fits(g, i, v)) continue;
    g[i] = v;
    n += countSolutions(g, limit - n);
    g[i] = 0;
  }
  return n;
}

function randomSolved(): number[] {
  const g = Array<number>(N * N).fill(0);
  const fill = (i: number): boolean => {
    if (i === g.length) return true;
    for (const v of shuffle([1, 2, 3, 4])) {
      if (!fits(g, i, v)) continue;
      g[i] = v;
      if (fill(i + 1)) return true;
      g[i] = 0;
    }
    return false;
  };
  fill(0);
  return g;
}

/** A puzzle with exactly one solution and (when possible) `blanks` empty cells. */
export function makePuzzle(blanks: number) {
  const solution = randomSolved();
  const puzzle = [...solution];
  let removed = 0;
  for (const i of shuffle(puzzle.map((_, k) => k))) {
    if (removed >= blanks) break;
    const v = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions([...puzzle]) === 1) removed++;
    else puzzle[i] = v;
  }
  return { puzzle, solution };
}
