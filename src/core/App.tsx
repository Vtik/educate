import { useState } from 'react';
import { CardMenu } from './CardMenu';
import { type CategoryId, categories } from './categories';
import { PlayScreen } from './PlayScreen';
import { exercises } from './registry';
import { fr } from './strings.fr';

type Screen = { name: 'categories' } | { name: 'games'; category: CategoryId } | { name: 'play'; exId: string };

export function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'categories' });

  return (
    <main className="app">
      {screen.name !== 'play' && (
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
          items={categories.filter((c) => exercises.some((e) => e.category === c.id))}
          onPick={(id) => setScreen({ name: 'games', category: id as CategoryId })}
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
    </main>
  );
}
