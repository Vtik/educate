interface MessageProps {
  /** The exercise is finished (no retry colour any more). */
  done: boolean;
  /** The question or instruction, always shown. */
  prompt: string;
  /** True after a wrong answer: the question stays and is shown in red. */
  retry?: boolean;
}

/** Instruction line shared by every board. */
export function Message({ done, prompt, retry }: MessageProps) {
  return (
    <p className={`message ${!done && retry ? 'wrong' : ''}`} aria-live="polite">
      {prompt}
    </p>
  );
}
