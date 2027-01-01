import { useState } from 'react';
import { CardMenu } from './CardMenu';
import { type CategoryId, categories } from './categories';
import { PlayScreen } from './PlayScreen';
import { exercises } from './registry';
import { SeriesScreen } from './SeriesScreen';
import { SeriesSetup } from './SeriesSetup';
import { type SeriesOptions, saveOptions } from './seriesSettings';
import { fr } from './strings.fr';
import { useTheme } from './theme';

type Screen =
  | { name: 'categories' }
  | { name: 'games'; category: CategoryId }
  | { name: 'play'; exId: string }
  | { name: 'seriesSetup' }
  | { name: 'series'; options: SeriesOptions };

const SERIES_CARD = { id: 'series', icon: '🎯', label: fr.series.card, color: '#e4e0f3' };

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'categories' });
  const { theme, toggle } = useTheme();

  return (
    <main className="app">
      {screen.name !== 'play' && screen.name !== 'series' && (
        <h1>
          <button type="button" className="home" onClick={() => setScreen({ name: 'categories' })}>
            {fr.appTitle}
          </button>
        </h1>
      )}
      {screen.name === 'categories' && (
        <CardMenu
          title={fr.pickCategory}
          // Hide categories that have no game yet.
          items={[...categories.filter((c) => exercises.some((e) => e.category === c.id)), SERIES_CARD]}
          onPick={(id) => setScreen(id === SERIES_CARD.id ? { name: 'seriesSetup' } : { name: 'games', category: id as CategoryId })}
        />
      )}
      {screen.name === 'games' && (
        <CardMenu
          title={fr.pickGame}
          items={exercises.filter((e) => e.category === screen.category).map((e) => ({ id: e.id, icon: e.icon, label: e.title }))}
          onPick={(id) => setScreen({ name: 'play', exId: id })}
          onBack={() => setScreen({ name: 'categories' })}
          backLabel={fr.back}
        />
      )}
      {screen.name === 'seriesSetup' && (
        <SeriesSetup
          onBack={() => setScreen({ name: 'categories' })}
          onStart={(options) => {
            saveOptions(options, exercises.map((e) => e.id)); // remembered for next time, updated at every launch
            setScreen({ name: 'series', options });
          }}
        />
      )}
      {screen.name === 'series' && (
        <SeriesScreen
          options={screen.options}
          onSettings={() => setScreen({ name: 'seriesSetup' })}
          onHome={() => setScreen({ name: 'categories' })}
        />
      )}
      {screen.name === 'play' && (
        <PlayScreen
          key={screen.exId}
          ex={exercises.find((e) => e.id === screen.exId)!}
          onBack={() => {
            const cat = exercises.find((e) => e.id === screen.exId)!.category;
            setScreen({ name: 'games', category: cat });
          }}
        />
      )}
      <button
        type="button"
        className="theme-toggle"
        onClick={toggle}
        aria-pressed={theme === 'dark'}
        aria-label={theme === 'dark' ? fr.lightMode : fr.darkMode}
        title={theme === 'dark' ? fr.lightMode : fr.darkMode}
      >
        {theme === 'dark' ? '☀' : '☾'}
      </button>
    </main>
  );
}
