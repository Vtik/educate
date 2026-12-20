import { useEffect, useRef, useState } from 'react';
import { Events } from '../../core/eventBus';
import type { BoardProps } from '../../core/exercise';
import { Message } from '../../core/boards/Message';
import type { Syllable } from './syllables';

/** One sound at a time: starting a new one stops the previous. */
const useSound = () => {
  const ref = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => ref.current?.pause(), []);
  return (src: string) => {
    ref.current?.pause();
    ref.current = new Audio(src);
    ref.current.play().catch(() => {});
  };
};

export interface SoundProblem {
  prompt: string;
  /** The written syllable. */
  text: string;
  /** The sounds to choose from (URLs). */
  sounds: string[];
  /** Index of the sound that matches `text`. */
  answer: number;
}

/** Shown a written syllable, listen to the sounds and choose the one that matches. */
export function SoundBoard({ problem, bus }: BoardProps<SoundProblem>) {
  const play = useSound();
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
      <div className="visual">
        <span className="ar-big" dir="rtl">
          {problem.text}
        </span>
      </div>
      <div className="sounds">
        {problem.sounds.map((src, i) => (
          <div key={src} className={`sound ${solved && i === problem.answer ? 'right' : ''} ${wrong.includes(i) ? 'bad' : ''}`}>
            <button type="button" className="speaker" aria-label={`Écouter le son ${i + 1}`} onClick={() => play(src)}>
              🔊
            </button>
            <button type="button" className="choice" disabled={solved || wrong.includes(i)} onClick={() => pick(i)}>
              C'est ça
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface SoundTableProblem {
  syllables: Syllable[];
}

/** The table of sounds: one row per letter, one column per vowel; touch a syllable to hear it. A reference, not a game: no score, no effects. */
export function SoundTableBoard({ problem }: BoardProps<SoundTableProblem>) {
  const play = useSound();
  const [heard, setHeard] = useState<string[]>([]);

  const listen = (s: Syllable) => {
    play(s.audio);
    if (!heard.includes(s.text)) setHeard([...heard, s.text]);
  };

  return (
    <div>
      <Message done={false} prompt="Touche une case pour écouter le son" />
      <div className="sound-table-wrap">
        <div className="sound-table" dir="rtl">
        {problem.syllables.map((s) => (
          <button key={s.text} type="button" className={heard.includes(s.text) ? 'heard' : ''} onClick={() => listen(s)}>
            {s.text}
          </button>
        ))}
        </div>
      </div>
    </div>
  );
}
