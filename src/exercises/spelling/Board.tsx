import { useState } from 'react';
import { Events } from '../../core/eventBus';
import type { BoardProps } from '../../core/exercise';
import { Message } from '../../core/boards/Message';
import { KeyPad } from '../../core/KeyPad';
import { fr } from '../../core/strings.fr';
import { frSpelling as t } from './strings.fr';
import type { Word } from './words';

export function Board({ problem, bus }: BoardProps<Word>) {
  const [pos, setPos] = useState(0);
  const [hint, setHint] = useState('');
  const letters = problem.word.split('');
  const done = pos >= letters.length;

  const onKey = (k: string) => {
    if (done) return;
    if (k === letters[pos]) {
      setPos(pos + 1);
      setHint('');
      bus.emit(Events.StepSolved);
      if (pos + 1 === letters.length) bus.emit(Events.ProblemSolved);
    } else {
      setHint(fr.retry);
      bus.emit(Events.WrongAnswer);
    }
  };

  return (
    <div>
      {problem.image && <img className="word-img" src={problem.image} alt={t.imageLabel} />}
      <div className="letters">
        {letters.map((l, i) => (
          <span key={i} className={`cell ${i === pos ? 'active' : ''}`}>
            {i < pos ? (l === ' ' ? '␣' : l) : ''}
          </span>
        ))}
      </div>
      <Message done={done} prompt={problem.phrase || t.prompt} retry={!!hint} />
      <KeyPad mode="letters" onKey={onKey} disabled={done} />
    </div>
  );
}
