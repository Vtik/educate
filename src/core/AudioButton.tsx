import { useEffect, useRef } from 'react';

/** Speaker button that plays `src`; it also starts by itself when a new sound is shown (the browser may refuse before the first tap). */
export function AudioButton({ src }: { src: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const play = () => {
    const a = ref.current;
    if (!a) return;
    a.currentTime = 0;
    a.play().catch(() => {});
  };
  useEffect(() => {
    play();
    const a = ref.current;
    return () => a?.pause();
  }, [src]);
  return (
    <>
      <audio ref={ref} src={src} preload="auto" />
      <button type="button" className="speaker" aria-label="Écouter" onClick={play}>
        🔊
      </button>
    </>
  );
}
