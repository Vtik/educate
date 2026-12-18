interface KeyPadProps {
  mode: 'digits' | 'letters';
  onKey: (key: string) => void;
  disabled?: boolean;
}

const DIGITS = '1234567890'.split('');
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Accented letters, then hyphen, apostrophe and space (for words like "cerf-volant" or "brosse à dents").
const EXTRA = [...'ÉÈÊËÀÂÎÏÔÙÛÇŒ', '-', '’', ' '];
const keyLabel = (k: string) => (k === ' ' ? '␣' : k);

/** Large touch-friendly pad, reusable by any exercise. Letters mode adds accented, hyphen, apostrophe and space keys. */
export function KeyPad({ mode, onKey, disabled }: KeyPadProps) {
  const keys = mode === 'digits' ? DIGITS : LETTERS;
  const key = (k: string) => (
    <button key={k} type="button" aria-label={k === ' ' ? 'espace' : k} disabled={disabled} onClick={() => onKey(k)}>
      {keyLabel(k)}
    </button>
  );
  return (
    <>
      <div className={`keypad keypad-${mode}`}>{keys.map(key)}</div>
      {mode === 'letters' && <div className="keypad keypad-accents">{EXTRA.map(key)}</div>}
    </>
  );
}
