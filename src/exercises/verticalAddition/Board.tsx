import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { Events } from '../../core/eventBus';
import type { BoardProps } from '../../core/exercise';
import { Message } from '../../core/boards/Message';
import { KeyPad } from '../../core/KeyPad';
import { fr } from '../../core/strings.fr';
import { type ColumnProblem, type ColumnSeries, solveColumns } from './logic';
import { frAddition as t } from './strings.fr';

const digitAt = (n: number, i: number) => (10 ** i <= n ? String(Math.floor(n / 10 ** i) % 10) : '');

/** Column-by-column board shared by the posed addition and subtraction. */
function ColumnBoard({
  problem,
  bus,
  final,
  onDone,
  progress,
}: BoardProps<ColumnProblem> & { final: boolean; onDone: () => void; progress: ReactNode }) {
  const cols = useMemo(() => solveColumns(problem), [problem]);
  const [step, setStep] = useState(0); // active column, 0 = ones
  const [hint, setHint] = useState('');
  const done = step >= cols.length;
  const order = cols.map((_, i) => cols.length - 1 - i); // left to right

  const onKey = (k: string) => {
    if (done) return;
    if (Number(k) === cols[step].digit) {
      setStep(step + 1);
      setHint('');
      bus.emit(Events.StepSolved);
      if (step + 1 === cols.length) {
        if (final) bus.emit(Events.ProblemSolved);
        onDone();
      }
    } else {
      setHint(fr.retry);
      bus.emit(Events.WrongAnswer);
    }
  };

  const carryRow = [
    <span key="c" />,
    ...order.map((i) => (
      <span key={`c${i}`} className="cell carry" aria-label={t.carry}>
        {i >= 1 && step >= i && cols[i].carryIn > 0 ? cols[i].carryIn : ''}
      </span>
    )),
  ];
  const row = (n: number, symbol: string, key: string) => [
    <span key={`${key}op`} className="op">
      {symbol}
    </span>,
    ...order.map((i) => (
      <span key={`${key}${i}`} className={`cell ${i === step ? 'active' : ''}`}>
        {digitAt(n, i)}
      </span>
    )),
  ];
  // Addition: carries sit above the numbers. Subtraction: the retenue sits next to the bottom number.
  const add = problem.op === '+';

  return (
    <div>
      <div className="grid" style={{ gridTemplateColumns: `2rem repeat(${cols.length}, minmax(0, 1fr))` }}>
        <span />
        {order.map((i) => (
          <span key={i} className={`head ${i === step ? 'active' : ''}`}>
            {t.headers[i]}
          </span>
        ))}

        {add && carryRow}
        {row(problem.a, '', 'a')}
        {!add && carryRow}
        {row(problem.b, problem.op, 'b')}

        <span className="rule" style={{ gridColumn: '1 / -1' }} />

        <span />
        {order.map((i) => (
          <span key={i} className={`cell answer ${i === step ? 'active' : ''}`}>
            {i < step ? cols[i].digit : ''}
          </span>
        ))}
      </div>

      {progress}
      <Message done={done} prompt={t.prompt(t.columns[step])} retry={!!hint} />
      <KeyPad mode="digits" onKey={onKey} disabled={done} />
    </div>
  );
}

const PAUSE_MS = 700;

/** A series of column calculations: the finished one stays visible for a moment, then the next comes. */
export function Board({ problem, bus }: BoardProps<ColumnSeries>) {
  const { items } = problem;
  const [idx, setIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const answered = idx + (solved ? 1 : 0);
  const final = idx === items.length - 1;

  useEffect(() => {
    if (!solved || final) return;
    const id = setTimeout(() => {
      setIdx((i) => i + 1);
      setSolved(false);
    }, PAUSE_MS);
    return () => clearTimeout(id);
  }, [solved, final]);

  // same place as the other typed-answer games: between the calculation and the instruction
  const dots = (
    <div className="dots" aria-hidden="true">
      {items.map((_, i) => (
        <span key={i} className={i < answered ? 'dot on' : 'dot'} />
      ))}
    </div>
  );

  return <ColumnBoard key={idx} problem={items[idx]} bus={bus} final={final} onDone={() => setSolved(true)} progress={dots} />;
}