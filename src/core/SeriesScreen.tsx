import { useEffect, useRef, useState } from 'react';
import { bus, Events } from './eventBus';
import { ExerciseStage } from './ExerciseStage';
import { exercises } from './registry';
import { planSeries } from './series';
import { loadMemory, type Memory, recordPlay, saveMemory, weightOf } from './seriesMemory';
import type { SeriesOptions } from './seriesSettings';
import { fr } from './strings.fr';
import { ScoreBar } from './ScoreBar';
import { useScore } from './useScore';

interface SeriesScreenProps {
  options: SeriesOptions;
  onSettings: () => void;
  onHome: () => void;
}

/** A new series; exercises with recent errors (from the memory) get a slightly higher chance to come up. */
const start = (options: SeriesOptions, memory: Memory) => {
  const weights = Object.fromEntries(options.ids.map((id) => [id, weightOf(memory[id])]));
  const plan = planSeries(options.ids, options.length, weights);
  return {
    plan,
    index: 0,
    problem: build(plan[0], options),
    solved: false,
    /** Errors made on the exercise now on screen. */
    playErrors: 0,
    successes: 0,
    /** Errors of the whole series, per exercise id. */
    errors: {} as Record<string, number>,
    finished: false,
  };
};
const build = (id: string, o: SeriesOptions) => exercises.find((e) => e.id === id)!.generate(o.difficulty);

/** A series: one exercise after the other, taken from the chosen list, with a summary at the end. */
export function SeriesScreen({ options, onSettings, onHome }: SeriesScreenProps) {
  const memory = useRef<Memory>(null as unknown as Memory);
  memory.current ??= loadMemory();
  const [run, setRun] = useState(() => start(options, memory.current));
  const runRef = useRef(run);
  runRef.current = run;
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
        return { ...r, playErrors: r.playErrors + 1, errors: { ...r.errors, [id]: (r.errors[id] ?? 0) + 1 } };
      });
    bus.on(Events.ProblemSolved, onSolved);
    bus.on(Events.WrongAnswer, onWrong);
    return () => {
      bus.off(Events.ProblemSolved, onSolved);
      bus.off(Events.WrongAnswer, onWrong);
    };
  }, []);

  /** Remembers how the exercise on screen went (an exercise left unsolved counts as one more error). */
  const remember = (r: typeof run, unsolved: boolean) => {
    memory.current = recordPlay(memory.current, r.plan[r.index], r.playErrors + (unsolved ? 1 : 0));
    saveMemory(memory.current);
  };

  // leaving the series in the middle of an exercise keeps the errors made on it
  useEffect(
    () => () => {
      const r = runRef.current;
      if (!r.finished && r.playErrors > 0) remember(r, !r.solved);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const next = () => {
    remember(run, !run.solved);
    setRun(
      last
        ? { ...run, finished: true }
        : { ...run, index: run.index + 1, problem: build(run.plan[run.index + 1], options), solved: false, playErrors: 0 },
    );
  };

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
              <button type="button" className="chip on" onClick={() => { setRun(start(options, memory.current)); score.reset(); }}>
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
        <ScoreBar progress={{ value: run.index + (run.solved ? 1 : 0), max: run.plan.length, label: t.counter(run.index + 1, run.plan.length) }} streak={score.streak} correct={score.correct} wrong={score.wrong} />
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