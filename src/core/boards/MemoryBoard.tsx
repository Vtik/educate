import { useEffect, useState } from 'react';
import { Events } from '../eventBus';
import type { BoardProps } from '../exercise';
import { fr } from '../strings.fr';

export interface MemoryProblem {
  prompt: string;
  /** Two cards share the same `pair` id. */
  cards: { pair: string; label: string; image?: string; audio?: string }[];
}

/** Generic memory game: flip two cards, matching pairs stay up. */
export function MemoryBoard({ problem, bus }: BoardProps<MemoryProblem>) {
  const { cards } = problem;
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const done = matched.length === cards.length / 2;

  // Two different cards are shown for a moment, then turned back.
  useEffect(() => {
    if (flipped.length !== 2) return;
    const id = setTimeout(() => setFlipped([]), 900);
    return () => clearTimeout(id);
  }, [flipped]);

  const flip = (i: number) => {
    if (flipped.length >= 2 || flipped.includes(i) || matched.includes(cards[i].pair)) return;
    // a sound card is heard when turned over
    if (cards[i].audio) new Audio(cards[i].audio).play().catch(() => {});
    const f = [...flipped, i];
    setFlipped(f);
    if (f.length < 2) return;
    if (cards[f[0]].pair === cards[f[1]].pair) {
      const m = [...matched, cards[i].pair];
      setMatched(m);
      setFlipped([]);
      bus.emit(Events.StepSolved);
      if (m.length === cards.length / 2) bus.emit(Events.ProblemSolved);
    } else {
      bus.emit(Events.WrongAnswer);
    }
  };

  return (
    <div>
      <p className="message">{done ? fr.bravo : problem.prompt}</p>
      <div className="memory" style={{ gridTemplateColumns: `repeat(${cards.length <= 6 ? 3 : 4}, minmax(0, 1fr))` }}>
        {cards.map((c, i) => {
          const up = flipped.includes(i) || matched.includes(c.pair);
          return (
            <button
              key={i}
              type="button"
              className={`mcard ${up ? 'up' : ''} ${matched.includes(c.pair) ? 'ok' : ''}`}
              onClick={() => flip(i)}
            >
              {up ? c.image ? <img className="pic" src={c.image} alt={c.label} draggable={false} /> : c.label : '❓'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
