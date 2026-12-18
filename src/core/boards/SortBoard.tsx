import { useState } from 'react';
import { Events } from '../eventBus';
import type { BoardProps } from '../exercise';
import { fr } from '../strings.fr';
import { useDragDrop } from '../useDragDrop';
import { Message } from './Message';
import { Tile } from './Tile';

export interface SortProblem {
  prompt: string;
  bins: { id: string; label: string }[];
  /** Each item belongs to the bin with the id `bin`. */
  /** image (URL) is shown instead of the label when present; the label is then the accessible name. */
  items: { label: string; bin: string; image?: string }[];
}

/** Generic "drag each item into the right box" board. */
export function SortBoard({ problem, bus }: BoardProps<SortProblem>) {
  const { bins, items } = problem;
  const [placed, setPlaced] = useState<boolean[]>(() => items.map(() => false));
  const [msg, setMsg] = useState('');
  const done = placed.every(Boolean);

  const { drag, begin } = useDragDrop((id, target) => {
    if (target === null) return;
    const i = Number(id);
    if (items[i].bin === target) {
      const next = [...placed];
      next[i] = true;
      setPlaced(next);
      setMsg('');
      bus.emit(Events.StepSolved);
      if (next.every(Boolean)) bus.emit(Events.ProblemSolved);
    } else {
      setMsg(fr.retry);
      bus.emit(Events.WrongAnswer);
    }
  });

  return (
    <div>
      <Message done={done} prompt={problem.prompt} retry={!!msg} />
      <div className="bins">
        {bins.map((b) => (
          <div key={b.id} className="bin" data-drop={b.id}>
            <span className="bin-label">{b.label}</span>
            <div className="bin-items">
              {items.map((it, i) =>
                placed[i] && it.bin === b.id ? (
                  <span key={i} className="bin-item">
                    {it.image ? <img className="pic" src={it.image} alt={it.label} draggable={false} /> : it.label}
                  </span>
                ) : null,
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="tiles">
        {items.map((it, i) =>
          placed[i] ? null : (
            <Tile key={i} id={String(i)} drag={drag} begin={begin}>
              {it.image ? <img className="pic" src={it.image} alt={it.label} draggable={false} /> : it.label}
            </Tile>
          ),
        )}
      </div>
    </div>
  );
}
