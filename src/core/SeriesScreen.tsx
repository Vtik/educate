import { useEffect, useState } from 'react';
import { bus, Events } from './eventBus';
import { ExerciseStage } from './ExerciseStage';
import { exercises } from './registry';
import { planSeries } from './series';
import type { SeriesOptions } from './seriesSettings';
import { fr } from './strings.fr';
import { useScore } from './useScore';

interface SeriesScreenProps {
  options: SeriesOptions;
  onSettings: () => void;
  onHome: () => void;
}

const start = (options: SeriesOptions) => {
  const plan = planSeries(options.ids, options.length);
  return { plan, index: 0, problem: build(plan[0], options), solved: false, successes: 0, errors: {} as Record<string, number>, finished: false };
};
const build = (id: string, o: SeriesOptions) => exercises.find((e) => e.id === id)!.generate(o.difficulty);

/** A series: one exercise after the other, taken from the chosen list, with a summary at the end. */
export function SeriesScreen({ options, onSettings, onHome }: SeriesScreenProps) {
  const [run, setRun] = useState(() => start(options));
  const score = useScore();
  const t = fr.series;
  const ex = exercises.find((e) => e.id === run.plan[run.index])!;
  const last = run.index === run.plan.length - 1;

  // The exercise on screen is solved when its board says so; skipping it does not count as a success.
  useEffect(() => {
    const onSolved = () => setRun((r) => (r.solved ? r : { ...r, solved: true, successes: r.successes + 1 }));
    // every wrong answer is counted against the exercise on screen
    const onWrong = () =>
      setRun((r) => {
        const id = r.plan[r.index];
        return { ...r, errors: { ...r.errors, [id]: (r.errors[id] ?? 0) + 1 } };
      });
    bus.on(Events.ProblemSolved, onSolved);
    bus.on(Events.WrongAnswer, onWrong);
    return () => {
      bus.off(Events.ProblemSolved, onSolved);
      bus.off(Events.WrongAnswer, onWrong);
    };
  }, []);

  const next = () =>
    setRun((r) =>
      r.index === r.plan.length - 1
        ? { ...r, finished: true }
        : { ...r, index: r.index + 1, problem: build(r.plan[r.index + 1], options), solved: false },
    );

  // every exercise of the series with its number of errors, the most missed first
  const errorList = [...new Set(run.plan)]
    .map((id) => ({ ex: exercises.find((e) => e.id === id)!, n: run.errors[id] ?? 0 }))
    .sort((a, b) => b.n - a.n);

  if (run.finished) {
    return (
      <div>
        <header>
          <span />
          <h2>🎯 {t.doneTitle}</h2>
          <span />
        </header>
        <div className="stage">
          <section className="board series-end">
            <p className="eq">{t.result(run.successes, run.plan.length)}</p>
            <p className="message">{t.errorsTitle}</p>
            <ul className="err-list">
              {errorList.map(({ ex: e, n }) => (
                <li key={e.id} className={n ? '' : 'zero'}>
                  <span>
                    {e.icon} {e.title}
                  </span>
                  <b>{t.errors(n)}</b>
                </li>
              ))}
            </ul>
            <div className="chips">
              <button type="button" className="chip on" onClick={() => { setRun(start(options)); score.reset(); }}>
                {t.replay}
              </button>
              <button type="button" className="chip" onClick={onSettings}>
                {t.settings}
              </button>
              <button type="button" className="chip" onClick={onHome}>
                {t.home}
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div>
      <header>
        <button type="button" className="link" onClick={onSettings}>
          {fr.back}
        </button>
        <h2>
          {ex.icon} {ex.title}
        </h2>
        <span className="levels">{t.counter(run.index + 1, run.plan.length)}</span>
        <div className="score">
          <span className="ok">✅ {score.correct}</span>
          <span className="ko">❌ {score.wrong}</span>
        </div>
      </header>
      <ExerciseStage
        ex={ex}
        problem={run.problem}
        boardKey={run.index}
        onNext={next}
        nextLabel={last ? t.finish : t.next}
        nextHighlight={run.solved}
      />
    </div>
  );
}