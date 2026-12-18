import { useState } from 'react';
import { Message } from '../../core/boards/Message';
import { Events } from '../../core/eventBus';
import type { BoardProps } from '../../core/exercise';

export interface SudokuProblem {
  prompt: string;
  /** 16 values, 0 = empty. */
  puzzle: number[];
  /** The completed grid. */
  full: number[];
  /** What to show for 1, 2, 3, 4 (digits or emojis). */
  symbols: string[];
}

/** 4x4 sudoku: tap an empty cell, then tap what goes in it. */
export function Board({ problem, bus }: BoardProps<SudokuProblem>) {
  const { puzzle, full, symbols } = problem;
  const [values, setValues] = useState(puzzle);
  const [sel, setSel] = useState(() => puzzle.indexOf(0));
  const [wrong, setWrong] = useState(false);
  const done = values.every((v) => v > 0);

  const put = (n: number) => {
    if (done || sel < 0) return;
    if (full[sel] !== n) {
      setWrong(true);
      bus.emit(Events.WrongAnswer);
      return;
    }
    const next = [...values];
    next[sel] = n;
    setValues(next);
    setWrong(false);
    bus.emit(Events.StepSolved);
    const after = next.findIndex((v, i) => v === 0 && i > sel);
    const target = after >= 0 ? after : next.indexOf(0);
    setSel(target);
    if (target < 0) bus.emit(Events.ProblemSolved);
  };

  return (
    <div>
      <Message done={done} prompt={problem.prompt} retry={wrong} />
      <div className="sudoku">
        {values.map((v, i) => {
          const r = Math.floor(i / 4);
          const c = i % 4;
          const empty = puzzle[i] === 0;
          return (
            <button
              key={i}
              type="button"
              className={`scell ${puzzle[i] ? 'given' : ''} ${i === sel ? 'sel' : ''} ${c === 1 ? 'edge-r' : ''} ${r === 1 ? 'edge-b' : ''}`}
              disabled={!empty || v > 0}
              onClick={() => {
                setSel(i);
                setWrong(false);
              }}
            >
              {v ? symbols[v - 1] : ''}
            </button>
          );
        })}
      </div>
      <div className="palette">
        {symbols.map((s, i) => (
          <button key={i} type="button" disabled={done} onClick={() => put(i + 1)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
