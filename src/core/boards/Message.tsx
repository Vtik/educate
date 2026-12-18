import { fr } from '../strings.fr';

interface MessageProps {
  /** The exercise is finished: "Bravo !" replaces the question. */
  done: boolean;
  /** The question or instruction, always shown until the exercise is finished. */
  prompt: string;
  /** True after a wrong answer: the question stays and is shown in red. */
  retry?: boolean;
}

/** Instruction line shared by every board. */
export function Message({ done, prompt, retry }: MessageProps) {
  return (
    <p className={`message ${!done && retry ? 'wrong' : ''}`} aria-live="polite">
      {done ? fr.bravo : prompt}
    </p>
  );
}
