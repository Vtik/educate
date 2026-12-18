import { lazy, Suspense, useEffect, useState } from 'react';
import { bus, Events } from './eventBus';
import type { Difficulty, Exercise } from './exercise';
import { fr } from './strings.fr';
import { useScore } from './useScore';

// Phaser (~1.2 MB) is only fetched when a game opens; the menus load without it.
const PhaserHost = lazy(() => import('./PhaserHost').then((m) => ({ default: m.PhaserHost })));

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];

interface PlayScreenProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ex: Exercise<any>;
  onBack: () => void;
}

/** One game: board with its effects layer, difficulty and counters. Counters live and die with this screen. */
export function PlayScreen({ ex, onBack }: PlayScreenProps) {
  const [diff, setDiff] = useState<Difficulty>('easy');
  const [round, setRound] = useState(() => ({ n: 0, problem: ex.generate('easy') }));
  const score = useScore();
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

  const next = (d = diff) => setRound((r) => ({ n: r.n + 1, problem: ex.generate(d) }));

  return (
    <div>
      <header>
        <button type="button" className="link" onClick={onBack}>
          {fr.back}
        </button>
        <h2>
          {ex.icon} {ex.title}
        </h2>
        <div className="levels" role="group" aria-label={fr.difficulty}>
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              className={l === diff ? 'on' : ''}
              onClick={() => {
                setDiff(l);
                next(l);
              }}
            >
              {fr.levels[l]}
            </button>
          ))}
        </div>
        <div className="score">
          <span className="ok">✅ {fr.correct} : {score.correct}</span>
          <span className="ko">❌ {fr.wrong} : {score.wrong}</span>
          <button type="button" className="link" onClick={score.reset}>
            {fr.reset}
          </button>
        </div>
      </header>

      <div className="stage">
        <section className={`board ${wobble ? 'wobble' : ''}`} onAnimationEnd={(e) => e.target === e.currentTarget && setWobble(false)}>
          <Suspense fallback={null}>
            <PhaserHost />
          </Suspense>
          <ex.Board key={round.n} problem={round.problem} bus={bus} />
          <button type="button" className="next" onClick={() => next()}>
            {fr.next}
          </button>
        </section>
      </div>
    </div>
  );
}
