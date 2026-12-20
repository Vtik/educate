import { Fragment, useState } from 'react';
import { AudioButton } from '../AudioButton';
import { Events } from '../eventBus';
import type { BoardProps } from '../exercise';
import { fr } from '../strings.fr';
import { useDragDrop } from '../useDragDrop';
import { Message } from './Message';
import { Tile } from './Tile';

export interface SlotProblem {
  prompt: string;
  /** Emoji or text shown above the slots. */
  hint?: string;
  /** Picture shown above the slots (URL). */
  image?: string;
  /** Spoken word shown as a speaker button above the slots. */
  audio?: string;
  /** Shuffled tiles to drag (may include distractors). Identical values are interchangeable. */
  tiles: string[];
  /** Expected content of the slots, left to right. */
  solution: string[];
  /** Shown between slots (e.g. "<" or "+"). */
  separator?: string;
  /** Small label above each slot. */
  slotLabels?: string[];
  /** Text before / after the row of slots (e.g. "47 [ ] 52"). */
  before?: string;
  after?: string;
  /** Long tokens (words of a sentence): slots wrap and are as wide as the token they expect. */
  wide?: boolean;
  /** Right-to-left slots (Arabic): the first slot is on the right. */
  rtl?: boolean;
  /** Custom rule when several arrangements are valid; default: value equals solution[slot]. */
  accept?: (placed: (string | null)[], slot: number, value: string) => boolean;
}

/** Generic "drag tiles into ordered slots" board. */
export function SlotBoard({ problem, bus }: BoardProps<SlotProblem>) {
  const { tiles, solution, separator, slotLabels, before, after, accept } = problem;
  const [placed, setPlaced] = useState<(number | null)[]>(() => solution.map(() => null));
  const [msg, setMsg] = useState('');
  const done = placed.every((v) => v !== null);

  const { drag, begin } = useDragDrop((id, target) => {
    if (target === null) return; // released over nothing: the tile just returns
    const slot = Number(target);
    const tile = Number(id);
    if (placed[slot] !== null) return;
    const values = placed.map((i) => (i === null ? null : tiles[i]));
    const ok = accept ? accept(values, slot, tiles[tile]) : solution[slot] === tiles[tile];
    if (ok) {
      const next = [...placed];
      next[slot] = tile;
      setPlaced(next);
      setMsg('');
      bus.emit(Events.StepSolved);
      if (next.every((v) => v !== null)) bus.emit(Events.ProblemSolved);
    } else {
      setMsg(fr.retry);
      bus.emit(Events.WrongAnswer);
    }
  });

  return (
    <div>
      <Message done={done} prompt={problem.prompt} retry={!!msg} />
      {problem.audio && <AudioButton src={problem.audio} />}
      {problem.image && <img className="word-img" src={problem.image} alt="" />}
      {problem.hint && <div className={`visual ${problem.hint.includes('\n') ? 'grid-text' : ''}`}>{problem.hint}</div>}
      <div className={`slots ${problem.wide ? 'wide' : ''}`} dir={problem.rtl ? 'rtl' : undefined}>
        {before && <span className="sign">{before}</span>}
        {placed.map((v, i) => (
          <Fragment key={i}>
            <div className="slotcol" style={problem.wide ? { minWidth: `${solution[i].length + 2}ch` } : undefined}>
              {slotLabels && <span className="head">{slotLabels[i]}</span>}
              <div className={`cell slot ${v !== null ? 'answer' : ''}`} data-drop={i}>
                {v !== null && tiles[v]}
              </div>
            </div>
            {separator && i < placed.length - 1 && <span className="sign">{separator}</span>}
          </Fragment>
        ))}
        {after && <span className="sign">{after}</span>}
      </div>
      <div className="tiles">
        {tiles.map((t, i) =>
          placed.includes(i) ? null : (
            <Tile key={i} id={String(i)} drag={drag} begin={begin}>
              {t}
            </Tile>
          ),
        )}
      </div>
    </div>
  );
}
