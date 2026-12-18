import { useEffect, useState } from 'react';
import { Message } from '../../core/boards/Message';
import { Events } from '../../core/eventBus';
import type { BoardProps } from '../../core/exercise';

export interface SymmetryProblem {
  prompt: string;
  rows: number;
  /** Total columns (even): the drawing is the left half, the child completes the right half. */
  cols: number;
  /** Left half, row by row (`cols / 2` cells per row): true = coloured. */
  half: boolean[];
  color: string;
}

/** Complete the mirror image of a drawing by tapping cells on the other side of the axis. */
export function Board({ problem, bus }: BoardProps<SymmetryProblem>) {
  const { rows, cols, half, color } = problem;
  const w = cols / 2;
  // The cell on the right of the axis that mirrors left cell (r, c) is (r, cols - 1 - c).
  const need = (r: number, c: number) => half[r * w + (cols - 1 - c)];
  const total = half.filter(Boolean).length;
  const [filled, setFilled] = useState<string[]>([]);
  const [flash, setFlash] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const done = filled.length === total;

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 500);
    return () => clearTimeout(id);
  }, [flash]);

  const tap = (r: number, c: number) => {
    const key = `${r},${c}`;
    if (done || filled.includes(key)) return;
    if (!need(r, c)) {
      setFlash(key);
      setWrong(true);
      bus.emit(Events.WrongAnswer);
      return;
    }
    setFilled([...filled, key]);
    setWrong(false);
    bus.emit(Events.StepSolved);
    if (filled.length + 1 === total) bus.emit(Events.ProblemSolved);
  };

  return (
    <div>
      <Message done={done} prompt={problem.prompt} retry={wrong} />
      <div className="sym" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, ['--cols' as string]: cols }}>
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => {
            const left = c < w;
            const on = left ? half[r * w + c] : filled.includes(`${r},${c}`);
            return (
              <button
                key={`${r},${c}`}
                type="button"
                className={`symcell ${c === w - 1 ? 'axis' : ''} ${flash === `${r},${c}` ? 'bad' : ''}`}
                style={on ? { background: color } : undefined}
                disabled={left || done}
                onClick={() => tap(r, c)}
                aria-label={left ? undefined : `ligne ${r + 1}, colonne ${c + 1}`}
              />
            );
          }),
        )}
      </div>
    </div>
  );
}
