import Phaser from 'phaser';
import { useEffect, useRef } from 'react';
import { MascotScene } from '../phaser/MascotScene';

/** Mounts the Phaser canvas (mascot) and destroys it on unmount. */
export function PhaserHost() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: ref.current!,
      width: 300,
      height: 300,
      transparent: true,
      scene: [MascotScene],
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    });
    return () => game.destroy(true);
  }, []);

  return <div className="mascot" ref={ref} />;
}
