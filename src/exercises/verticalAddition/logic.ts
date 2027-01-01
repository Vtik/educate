import type { Difficulty } from '../../core/exercise';

export type Op = '+' | '−';

export interface ColumnProblem {
  a: number;
  b: number;
  op: Op;
}
/** One exercise = a series of calculations, like the other typed-answer games. */
export interface ColumnSeries {
  items: ColumnProblem[];
}

export const QUESTIONS = 5;

export interface Column {
  /** Expected answer digit for this column. */
  digit: number;
  /** Retenue brought into this column. */
  carryIn: number;
  carryOut: number;
}

/**
 * Columns from ones (index 0) upwards.
 * Addition: includes a final carry-only column. Subtraction: French "retenue" method —
 * when the top digit is too small, add 10 to it and 1 to the bottom digit of the next column.
 */
export function solveColumns({ a, b, op }: ColumnProblem): Column[] {
  const total = String(op === '+' ? a + b : a).length;
  const cols: Column[] = [];
  let carry = 0;
  for (let i = 0; i < total; i++) {
    const da = Math.floor(a / 10 ** i) % 10;
    const db = Math.floor(b / 10 ** i) % 10;
    if (op === '+') {
      const sum = da + db + carry;
      cols.push({ digit: sum % 10, carryIn: carry, carryOut: Math.floor(sum / 10) });
      carry = Math.floor(sum / 10);
    } else {
      const bottom = db + carry;
      const borrow = da < bottom ? 1 : 0;
      cols.push({ digit: da + 10 * borrow - bottom, carryIn: carry, carryOut: borrow });
      carry = borrow;
    }
  }
  return cols;
}

export const countCarries = (p: ColumnProblem) => solveColumns(p).filter((c) => c.carryOut > 0).length;

const rnd = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

/**
 * easy: 2 digits, no carry. medium: 2 or 3 digits. hard: 3 digits, at least 2 carries. The sum never exceeds 999.
 */
export function generate(difficulty: Difficulty): ColumnProblem {
  const make = (): ColumnProblem => {
    if (difficulty === 'easy') return { a: rnd(10, 99), b: rnd(10, 99), op: '+' };
    if (difficulty === 'hard') return { a: rnd(100, 999), b: rnd(100, 999), op: '+' };
    const hi = rnd(0, 1) ? 99 : 999;
    return { a: rnd(10, hi), b: rnd(10, hi), op: '+' };
  };
  // Rejection sampling; acceptance rates are high so this ends in a few tries.
  for (;;) {
    const p = make();
    if (p.a + p.b > 999) continue;
    if (difficulty === 'easy' && countCarries(p) !== 0) continue;
    if (difficulty === 'hard' && countCarries(p) < 2) continue;
    return p;
  }
}

/**
 * Same levels for subtraction (carry = retenue). The result keeps the digit count of `a`,
 * so every column has an answer digit.
 */
export function generateSubtraction(difficulty: Difficulty): ColumnProblem {
  const digits = difficulty === 'easy' ? 2 : difficulty === 'hard' ? 3 : rnd(2, 3);
  for (;;) {
    const a = rnd(10 ** (digits - 1), 10 ** digits - 1);
    const b = rnd(10 ** (digits - 1), a - 1);
    if (!(b >= 1) || String(a - b).length !== digits) continue;
    const p: ColumnProblem = { a, b, op: '−' };
    if (difficulty === 'easy' && countCarries(p) !== 0) continue;
    if (difficulty === 'hard' && countCarries(p) < 2) continue;
    return p;
  }
}

export const series = (make: (d: Difficulty) => ColumnProblem) => (d: Difficulty): ColumnSeries => ({
  items: Array.from({ length: QUESTIONS }, () => make(d)),
});
