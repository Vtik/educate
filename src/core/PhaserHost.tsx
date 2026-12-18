import Phaser from 'phaser';
import { useEffect, useRef } from 'react';
import { EffectsScene } from '../phaser/EffectsScene';

/** Transparent Phaser canvas that fills its parent (the exercise board) and is destroyed on unmount. */
export function PhaserHost() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: ref.current!,
      transparent: true,
      scene: [EffectsScene],
      scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    });
    return () => game.destroy(true);
  }, []);

  return <div className="fx" ref={ref} />;
}
