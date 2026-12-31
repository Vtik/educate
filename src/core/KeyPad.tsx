import { ARABIC_KEYS, ARABIC_MARKS } from './arabic';

interface KeyPadProps {
  mode: 'digits' | 'money' | 'letters' | 'arabic';
  onKey: (key: string) => void;
  disabled?: boolean;
}

const DIGITS = '1234567890'.split('');
const MONEY = [...'123456789', ',', '0'];
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Accented letters, then hyphen, apostrophe and space (for words like "cerf-volant" or "brosse à dents").
const EXTRA = [...'ÉÈÊËÀÂÎÏÔÙÛÇŒ', '-', '’', ' '];
const keyLabel = (k: string) => (k === ' ' ? '␣' : k);

/** Large touch-friendly pad, reusable by any exercise. Letters mode adds accented, hyphen, apostrophe and space keys. */
export function KeyPad({ mode, onKey, disabled }: KeyPadProps) {
  const keys = mode === 'digits' ? DIGITS : mode === 'money' ? MONEY : mode === 'arabic' ? ARABIC_KEYS : LETTERS;
  const key = (k: string) => (
    <button key={k} type="button" aria-label={k === ' ' ? 'espace' : k} disabled={disabled} onClick={() => onKey(k)}>
      {ARABIC_MARKS.includes(k) ? '\u0640' + k : keyLabel(k)}
    </button>
  );
  return (
    <>
      <div className={`keypad ${mode === 'arabic' ? 'keypad-letters keypad-arabic' : `keypad-${mode}`}`} dir={mode === 'arabic' ? 'rtl' : undefined}>
        {keys.map(key)}
      </div>
      {mode === 'arabic' && (
        <div className="keypad keypad-accents keypad-marks" dir="rtl">
          {ARABIC_MARKS.map(key)}
        </div>
      )}
      {mode === 'letters' && <div className="keypad keypad-accents">{EXTRA.map(key)}</div>}
    </>
  );
}
