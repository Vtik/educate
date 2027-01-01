import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'educate.theme';
const media = () => window.matchMedia?.('(prefers-color-scheme: dark)');

/** Saved choice of the switch, or null when the browser setting applies. */
const saved = (): Theme | null => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
};

/** The theme to show: the saved choice, else the browser / system dark mode. */
export const currentTheme = (): Theme => saved() ?? (media()?.matches ? 'dark' : 'light');

export const applyTheme = (t: Theme) => document.documentElement.setAttribute('data-theme', t);

/** Light / dark state for the switch; follows the browser setting until the child picks one. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const m = media();
    if (!m) return;
    const onChange = () => !saved() && setTheme(m.matches ? 'dark' : 'light');
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // private mode: the choice just lasts for this visit
    }
    setTheme(next);
  };

  return { theme, toggle };
}
