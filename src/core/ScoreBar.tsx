import { fr } from './strings.fr';

interface ScoreBarProps {
  /** Progress bar (series mode): position in the series. Left out in free play, which has no end. */
  progress?: { value: number; max: number; label: string };
  /** Right answers in a row; shown from 3. */
  streak?: number;
  correct: number;
  wrong: number;
  onReset?: () => void;
}

/** Small counters, with the progress bar of a series when there is one. */
export function ScoreBar({ progress, streak = 0, correct, wrong, onReset }: ScoreBarProps) {
  return (
    <div className="scorebar">
      {progress && (
        <>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={progress.max} aria-valuenow={progress.value} aria-label={fr.progress}>
            <span style={{ width: `${Math.min(100, (progress.value / progress.max) * 100)}%` }} />
          </div>
          <span className="progress-label">{progress.label}</span>
        </>
      )}
      {streak >= 3 && <span className="pill">{fr.streak(streak)}</span>}
      <span className="tally">
        <span className="tally-ok">✓ {correct}</span>
        <span>✗ {wrong}</span>
      </span>
      {onReset && (
        <button type="button" className="link" onClick={onReset}>
          {fr.reset}
        </button>
      )}
    </div>
  );
}
