import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './core/App';
import '@fontsource/noto-naskh-arabic/arabic-400.css';
import '@fontsource/noto-naskh-arabic/arabic-700.css';
import './styles.css';
import { applyTheme, currentTheme } from './core/theme';

// before the first paint, so a dark screen does not flash white
applyTheme(currentTheme());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Phaser (~1.2 MB) is fetched, parsed and started while the child looks at the menu, not when the first game opens.
const whenIdle = window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 1500));
whenIdle(() => void import('./core/PhaserHost').then((m) => m.bootEffects()));