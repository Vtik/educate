import { useEffect, useState } from 'react';
import { Events } from '../eventBus';
import type { BoardProps } from '../exercise';
import { Message } from './Message';

export interface GridProblem {
  cols: number;
  /** Text or emoji shown in each cell, row by row. */
  cells: string[];
  /** One question per round, asked on the same grid: tap any cell listed in `answers` (cell indexes). */
  rounds: { prompt: string; answers: number[] }[];
}

/** Generic "tap the right cell of a grid" board (a series of questions on one grid). */
export function GridBoard({ problem, bus }: BoardProps<GridProblem>) {
  const { cols, cells, rounds } = problem;
  const [round, setRound] = useState(0);
  const [bad, setBad] = useState<number[]>([]);
  const [good, setGood] = useState<number | null>(null);
  const last = round === rounds.length - 1;
  const done = good !== null && last;
  const current = rounds[Math.min(round, rounds.length - 1)];

  // The right cell stays lit for a moment, then the next question comes.
  useEffect(() => {
    if (good === null || last) return;
    const id = setTimeout(() => {
      setRound((r) => r + 1);
      setGood(null);
      setBad([]);
    }, 700);
    return () => clearTimeout(id);
  }, [good, last]);

  const tap = (i: number) => {
    if (good !== null || bad.includes(i)) return;
    if (current.answers.includes(i)) {
      setGood(i);
      bus.emit(Events.StepSolved);
      if (last) bus.emit(Events.ProblemSolved);
    } else {
      setBad([...bad, i]);
      bus.emit(Events.WrongAnswer);
    }
  };

  return (
    <div>
      <Message done={done} prompt={current.prompt} retry={bad.length > 0} />
      <div className="tgrid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {cells.map((c, i) => (
          <button
            key={i}
            type="button"
            className={`tcell ${i === good ? 'right' : ''} ${bad.includes(i) ? 'bad' : ''}`}
            disabled={good !== null || bad.includes(i)}
            onClick={() => tap(i)}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
