import { useState } from 'react';
import { categories } from './categories';
import type { Difficulty } from './exercise';
import { exercises } from './registry';
import { LENGTHS, loadOptions, type SeriesOptions } from './seriesSettings';
import { fr } from './strings.fr';

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard'];
// Reference exercises (no answer to give) cannot be part of a series.
const playable = exercises.filter((e) => !e.reference);
const ALL_IDS = playable.map((e) => e.id);

interface SeriesSetupProps {
  onStart: (options: SeriesOptions) => void;
  onBack: () => void;
}

/** Choose the level, the length and the exercises of a series. The last options are pre-selected. */
export function SeriesSetup({ onStart, onBack }: SeriesSetupProps) {
  const [opts, setOpts] = useState(() => loadOptions(ALL_IDS));
  const t = fr.series;

  const toggle = (ids: string[], on: boolean) =>
    setOpts((o) => ({ ...o, ids: on ? [...new Set([...o.ids, ...ids])] : o.ids.filter((id) => !ids.includes(id)) }));

  return (
    <div>
      <header>
        <button type="button" className="link" onClick={onBack}>
          {fr.back}
        </button>
        <h2>
          🎯 {t.setupTitle}
        </h2>
        <span />
      </header>
      <div className="stage">
        <section className="board series-setup">
          <div className="opt-row">
            <span className="opt-label">{t.level}</span>
            <div className="chips" role="group" aria-label={t.level}>
              {LEVELS.map((l) => (
                <button key={l} type="button" className={`chip ${opts.difficulty === l ? 'on' : ''}`} aria-pressed={opts.difficulty === l} onClick={() => setOpts({ ...opts, difficulty: l })}>
                  {fr.levels[l]}
                </button>
              ))}
            </div>
          </div>
          <div className="opt-row">
            <span className="opt-label">{t.length}</span>
            <div className="chips" role="group" aria-label={t.length}>
              {LENGTHS.map((n) => (
                <button key={n} type="button" className={`chip ${opts.length === n ? 'on' : ''}`} aria-pressed={opts.length === n} onClick={() => setOpts({ ...opts, length: n })}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="opt-row">
            <span className="opt-label">{t.included}</span>
            <div className="chips">
              <button type="button" className="chip" onClick={() => toggle(ALL_IDS, true)}>
                {t.all}
              </button>
              <button type="button" className="chip" onClick={() => toggle(ALL_IDS, false)}>
                {t.none}
              </button>
            </div>
          </div>
          <div className="series-list">
            {categories.map((c) => {
              const inCat = playable.filter((e) => e.category === c.id);
              if (!inCat.length) return null;
              const ids = inCat.map((e) => e.id);
              const all = ids.every((id) => opts.ids.includes(id));
              return (
                <div key={c.id} className="series-cat">
                  <button type="button" className={`chip cat ${all ? 'on' : ''}`} aria-pressed={all} onClick={() => toggle(ids, !all)}>
                    {c.icon} {c.label}
                  </button>
                  <div className="chips">
                    {inCat.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        className={`chip ${opts.ids.includes(e.id) ? 'on' : ''}`}
                        aria-pressed={opts.ids.includes(e.id)}
                        onClick={() => toggle([e.id], !opts.ids.includes(e.id))}
                      >
                        {e.icon} {e.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="message">{opts.ids.length ? t.chosen(opts.ids.length) : t.pickOne}</p>
          <button type="button" className="next" disabled={!opts.ids.length} onClick={() => onStart(opts)}>
            {t.start}
          </button>
        </section>
      </div>
    </div>
  );
}