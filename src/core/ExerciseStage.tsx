import { lazy, Suspense, useEffect, useState } from 'react';
import { bus, Events } from './eventBus';
import type { Exercise } from './exercise';

// Phaser (~1.2 MB) is only fetched when a game opens; the menus load without it.
const PhaserHost = lazy(() => import('./PhaserHost').then((m) => ({ default: m.PhaserHost })));

interface ExerciseStageProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ex: Exercise<any>;
  problem: unknown;
  /** Changing it starts a fresh board. */
  boardKey: number | string;
  onNext: () => void;
  nextLabel: string;
  /** Draws attention to the next button (e.g. once the exercise is solved). */
  nextHighlight?: boolean;
}

/** The chalkboard with one exercise, its effects layer (wobble on errors) and the next button. */
export function ExerciseStage({ ex, problem, boardKey, onNext, nextLabel, nextHighlight }: ExerciseStageProps) {
  const [wobble, setWobble] = useState(false);

  // A wrong answer shakes the board (CSS animation, restarted on every wrong answer).
  useEffect(() => {
    const onWrong = () => {
      setWobble(false);
      requestAnimationFrame(() => setWobble(true));
    };
    bus.on(Events.WrongAnswer, onWrong);
    return () => {
      bus.off(Events.WrongAnswer, onWrong);
    };
  }, []);

  return (
    <div className="stage">
      <section className={`board ${wobble ? 'wobble' : ''}`} onAnimationEnd={(e) => e.target === e.currentTarget && setWobble(false)}>
        <Suspense fallback={null}>
          <PhaserHost />
        </Suspense>
        <ex.Board key={boardKey} problem={problem} bus={bus} />
        <button type="button" className={`next ${nextHighlight ? 'pulse' : ''}`} onClick={onNext}>
          {nextLabel}
        </button>
      </section>
    </div>
  );
}