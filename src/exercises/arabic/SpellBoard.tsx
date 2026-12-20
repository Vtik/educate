import { useState } from 'react';
import { splitLetters } from '../../core/arabic';
import { AudioButton } from '../../core/AudioButton';
import { Events } from '../../core/eventBus';
import type { BoardProps } from '../../core/exercise';
import { Message } from '../../core/boards/Message';
import { KeyPad } from '../../core/KeyPad';

export interface ArabicSpell {
  /** The word to type, with or without diacritics depending on the level (named `word` like the other spelling problems). */
  word: string;
  fr: string;
  image?: string;
  /** Spoken word, shown as a speaker button. */
  audio?: string;
  /** Dictation: the word is only heard, the prompt says so. */
  listen?: boolean;
  /** Replaces the default instruction. */
  prompt?: string;
}

/** Type an Arabic word letter by letter; a letter's diacritics are typed right after it, in any order. */
export function SpellBoard({ problem, bus }: BoardProps<ArabicSpell>) {
  const clusters = splitLetters(problem.word);
  const [pos, setPos] = useState(0);
  const [typed, setTyped] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  const done = pos >= clusters.length;

  const onKey = (k: string) => {
    if (done) return;
    const [base, ...marks] = [...clusters[pos]];
    // marks of this letter not typed yet
    const left = [...marks];
    for (const m of typed.slice(1)) left.splice(left.indexOf(m), 1);
    if (typed.length === 0 ? k !== base : !left.includes(k)) {
      setWrong(true);
      bus.emit(Events.WrongAnswer);
      return;
    }
    setWrong(false);
    bus.emit(Events.StepSolved);
    if (typed.length + 1 < [...clusters[pos]].length) return setTyped([...typed, k]);
    setTyped([]);
    setPos(pos + 1);
    if (pos + 1 === clusters.length) bus.emit(Events.ProblemSolved);
  };

  return (
    <div>
      <div className="clue">
        {problem.audio && <AudioButton src={problem.audio} />}
        {problem.image && <img className="word-img" src={problem.image} alt="" />}
      </div>
      <div className="letters" dir="rtl">
        {clusters.map((c, i) => (
          <span key={i} className={`cell ${i === pos ? 'active' : ''}`}>
            {i < pos ? c : i === pos ? typed.join('') : ''}
          </span>
        ))}
      </div>
      <Message done={done} prompt={problem.prompt ?? (problem.listen ? 'Écoute et écris le mot en arabe' : `Écris en arabe : « ${problem.fr} »`)} retry={wrong} />
      <KeyPad mode="arabic" onKey={onKey} disabled={done} />
    </div>
  );
}
