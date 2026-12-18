import { useCallback, useEffect, useState } from 'react';
import { bus, Events } from './eventBus';

/** Counts correct / wrong answers by listening to the shared bus. */
export function useScore() {
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);

  useEffect(() => {
    const onOk = () => setCorrect((n) => n + 1);
    const onKo = () => setWrong((n) => n + 1);
    bus.on(Events.StepSolved, onOk);
    bus.on(Events.WrongAnswer, onKo);
    return () => {
      bus.off(Events.StepSolved, onOk);
      bus.off(Events.WrongAnswer, onKo);
    };
  }, []);

  const reset = useCallback(() => {
    setCorrect(0);
    setWrong(0);
  }, []);

  return { correct, wrong, reset };
}
