import { useState } from 'react';
import { Message } from '../../core/boards/Message';
import { Tile } from '../../core/boards/Tile';
import { Events } from '../../core/eventBus';
import type { BoardProps } from '../../core/exercise';
import { useDragDrop } from '../../core/useDragDrop';

export interface BlocksProblem {
  n: number;
  /** Target digits: [hundreds, tens, units]. */
  digits: [number, number, number];
}

const KINDS = [
  { label: 'centaines', cls: 'hundred', value: 100 },
  { label: 'dizaines', cls: 'ten', value: 10 },
  { label: 'unités', cls: 'unit', value: 1 },
] as const;

/** Build a number by dragging blocks of 100, 10 and 1 onto the mat. A block beyond the target digit is refused. */
export function Board({ problem, bus }: BoardProps<BlocksProblem>) {
  const { n, digits } = problem;
  const [count, setCount] = useState([0, 0, 0]);
  const [wrong, setWrong] = useState(false);
  const done = count.every((c, i) => c === digits[i]);

  const { drag, begin } = useDragDrop((id, target) => {
    if (target !== 'mat' || done) return; // released elsewhere: the block just returns
    const i = Number(id);
    if (count[i] >= digits[i]) {
      setWrong(true);
      bus.emit(Events.WrongAnswer);
      return;
    }
    const next = count.map((c, k) => (k === i ? c + 1 : c));
    setCount(next);
    setWrong(false);
    bus.emit(Events.StepSolved);
    if (next.every((c, k) => c === digits[k])) bus.emit(Events.ProblemSolved);
  });

  const shown = count[0] * 100 + count[1] * 10 + count[2];

  return (
    <div className="blocks">
      <Message done={done} prompt={`Glisse des blocs pour faire ${n}`} retry={wrong} />
      <p className="blocks-total" aria-live="polite">{shown} / {n}</p>
      <div className="blocks-mat" data-drop="mat">
        {KINDS.map((k, i) => (
          <div key={k.cls} className="blocks-col">
            <div className="blocks-pile">
              {Array.from({ length: count[i] }, (_, j) => <span key={j} className={`blk ${k.cls}`} />)}
            </div>
            <span className="blocks-label">{count[i]} {k.label}</span>
          </div>
        ))}
      </div>
      <div className="tiles blocks-tray">
        {KINDS.map((k, i) => (
          <Tile key={k.cls} id={String(i)} drag={done ? null : drag} begin={begin}>
            <span className={`blk ${k.cls}`} role="img" aria-label={`Bloc de ${k.value}`} />
          </Tile>
        ))}
      </div>
    </div>
  );
}
