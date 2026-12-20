import { type ReactNode, useState } from 'react';
import { Events } from '../eventBus';
import type { BoardProps } from '../exercise';
import { fr } from '../strings.fr';
import { Message } from './Message';

export interface ChoiceProblem {
  prompt: string;
  /** Emoji, text or any React node (e.g. a clock) shown above the options. */
  visual?: ReactNode;
  options: string[];
  /** Optional picture (URL) for each option, same order as options; the option text then becomes the accessible name. */
  images?: (string | undefined)[];
  /** Index of the right option. */
  answer: number;
  /** Options are Arabic: shown larger ('marks' for lone diacritics, larger still). */
  arabic?: boolean | 'marks';
}

/** Generic "tap the right option" board (one question). */
export function ChoiceBoard({ problem, bus }: BoardProps<ChoiceProblem>) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const pick = (i: number) => {
    if (solved || wrong.includes(i)) return;
    if (i === problem.answer) {
      setSolved(true);
      bus.emit(Events.StepSolved);
      bus.emit(Events.ProblemSolved);
    } else {
      setWrong([...wrong, i]);
      bus.emit(Events.WrongAnswer);
    }
  };

  return (
    <div>
      <Message done={solved} prompt={problem.prompt} retry={wrong.length > 0} />
      {problem.visual && <div className="visual">{problem.visual}</div>}
      <div className={`choices ${problem.arabic ? 'ar-choices' : ''} ${problem.arabic === 'marks' ? 'ar-marks' : ''}`}>
        {problem.options.map((o, i) => (
          <button
            key={i}
            type="button"
            className={`choice ${solved && i === problem.answer ? 'right' : ''} ${wrong.includes(i) ? 'bad' : ''}`}
            disabled={wrong.includes(i) || solved}
            onClick={() => pick(i)}
          >
            {problem.images?.[i] ? <img className="pic" src={problem.images[i]} alt={o} draggable={false} /> : o}
          </button>
        ))}
      </div>
    </div>
  );
}
