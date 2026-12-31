import { type ReactNode, useEffect, useState } from 'react';
import { Events } from '../eventBus';
import type { BoardProps } from '../exercise';
import { KeyPad } from '../KeyPad';
import { Message } from './Message';
import { fr } from '../strings.fr';

export interface Question {
  /** Text before the typed answer, e.g. "3 + 4 =". */
  before: string;
  /** Text after the typed answer, e.g. "= 12" for "7 + ? = 12". */
  after?: string;
  answer: string;
  /** Emoji or text shown above the equation. */
  visual?: string;
  /** Notes and coins in cents, drawn as a purse above the equation. */
  coins?: number[];
  /** Small label shown above the equation (e.g. an article and its price). */
  tag?: string;
  /** Picture shown above the equation (URL). */
  image?: string;
  /** Instruction shown under the equation (default: "Combien ça fait ?"). */
  prompt?: string;
}

export interface QuizProblem {
  questions: Question[];
  /** Pad to show: digits (default) or letters. */
  keys?: 'digits' | 'money' | 'letters';
}

/** Answers can have several characters: 'partial' while typed is a prefix of the answer. */
export function checkInput(typed: string, expected: string): 'partial' | 'correct' | 'wrong' {
  if (typed === expected) return 'correct';
  return expected.startsWith(typed) ? 'partial' : 'wrong';
}

/**
 * Generic "type the answer" board: a series of questions answered on a key pad.
 * The typed answer (right or wrong) stays visible for a moment before moving on.
 */
export function QuizBoard({ problem, bus, header }: BoardProps<QuizProblem> & { header?: ReactNode }) {
  const { questions } = problem;
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [hint, setHint] = useState('');
  const [pause, setPause] = useState<'ok' | 'ko' | null>(null);
  const answered = idx + (pause === 'ok' ? 1 : 0);
  const done = answered >= questions.length;
  const q = questions[Math.min(idx, questions.length - 1)];

  useEffect(() => {
    if (!pause) return;
    const id = setTimeout(() => {
      if (pause === 'ok') setIdx((i) => i + 1);
      setTyped('');
      setPause(null);
    }, 700);
    return () => clearTimeout(id);
  }, [pause]);

  const onKey = (k: string) => {
    if (done || pause) return;
    const result = checkInput(typed + k, q.answer);
    setTyped(typed + k);
    if (result === 'partial') {
      setHint('');
    } else if (result === 'correct') {
      setPause('ok');
      setHint('');
      bus.emit(Events.StepSolved);
      if (idx + 1 === questions.length) bus.emit(Events.ProblemSolved);
    } else {
      setPause('ko');
      setHint(fr.retry);
      bus.emit(Events.WrongAnswer);
    }
  };

  return (
    <div>
      {header}
      {q.image && <img className="word-img" src={q.image} alt="" />}
      {q.visual && <div className="visual">{q.visual}</div>}
      {q.tag && <div className="pricetag">{q.tag}</div>}
      {q.coins && (
        <div className="purse" role="img" aria-label="Billets et pièces">
          {q.coins.map((c, i) => (
            <span key={i} className={`coin v${c} ${c >= 500 ? 'note' : c >= 100 ? 'euro' : 'cent'}`}>
              {c >= 100 ? `${c / 100} €` : c}
            </span>
          ))}
        </div>
      )}
      <div className={`eq ${pause === 'ko' ? 'wrong' : ''}`}>
        {[q.before, done ? q.answer : typed || '?', q.after].filter(Boolean).join(' ')}
      </div>
      <div className="dots" aria-hidden="true">
        {questions.map((_, i) => (
          <span key={i} className={i < answered ? 'dot on' : 'dot'} />
        ))}
      </div>
      <Message done={done} prompt={q.prompt || fr.compute} retry={!!hint} />
      <KeyPad mode={problem.keys ?? 'digits'} onKey={onKey} disabled={done || !!pause} />
    </div>
  );
}
