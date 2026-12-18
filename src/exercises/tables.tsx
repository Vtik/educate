import { useState } from 'react';
import { QuizBoard, type QuizProblem } from '../core/boards/QuizBoard';
import type { BoardProps, Difficulty, Exercise } from '../core/exercise';
import { pick, range, shuffle } from '../core/random';

/** Tables (+, −, ×): the child picks the first number, then answers n op 1, n op 2, ... */
export interface TableProblem {
  /** Initially selected first number (the child can change it on the board). */
  first: number;
  seconds: number[];
}

type Op = '+' | '−' | '×';
const compute = (op: Op, a: number, b: number) => (op === '+' ? a + b : op === '−' ? a - b : a * b);

/** easy: 1-5 in order. medium: 1-10 in order. hard: 1-10 shuffled. */
const seconds = (d: Difficulty) => (d === 'easy' ? range(1, 5) : d === 'hard' ? shuffle(range(1, 10)) : range(1, 10));

function makeTable(id: string, title: string, icon: string, op: Op, firsts: number[]): Exercise<TableProblem> {
  function Board({ problem, bus }: BoardProps<TableProblem>) {
    const [first, setFirst] = useState(problem.first);
    const quiz: QuizProblem = {
      questions: problem.seconds.map((s) => ({ before: `${first} ${op} ${s} =`, answer: String(compute(op, first, s)) })),
    };
    const chips = (
      <div className="chips" role="group" aria-label="Choisis ton nombre">
        {firsts.map((n) => (
          <button key={n} type="button" className={`chip ${n === first ? 'on' : ''}`} onClick={() => setFirst(n)}>
            {n}
          </button>
        ))}
      </div>
    );
    // key: picking another first number restarts the table (not counted as an answer)
    return <QuizBoard key={first} problem={quiz} bus={bus} header={chips} />;
  }
  return { id, title, category: 'maths', icon, generate: (d) => ({ first: pick(firsts), seconds: seconds(d) }), Board };
}

export const additionTable = makeTable('additionTable', "Table d'addition", '🧮', '+', range(1, 10));
export const subtractionTable = makeTable('subtractionTable', 'Table de soustraction', '🔻', '−', range(10, 20));
export const multiplicationTable = makeTable('multiplicationTable', 'Table de multiplication', '✖️', '×', range(1, 10));
