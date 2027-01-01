import Phaser from 'phaser';
import { useEffect, useRef } from 'react';
import { EffectsScene } from '../phaser/EffectsScene';

// SHORTCUT: one Phaser game for the whole app, kept alive between screens. Starting one costs 2-3 s on a
// tablet (WebGL context, shaders), so it is created once, while the menu is shown, and its canvas is moved
// into the board of each exercise. If effects ever need per-screen state, give the scene a reset() instead.
let game: Phaser.Game | null = null;
let holder: HTMLDivElement | null = null;

/** Starts the effects engine in an off-screen holder; called when the browser is idle on the menu. */
export function bootEffects(): Phaser.Game {
  if (game) return game;
  holder = document.createElement('div');
  holder.className = 'fx-holder';
  document.body.append(holder);
  game = new Phaser.Game({
    // WebGL (AUTO): the canvas renderer cannot tint particles, so sparks and confetti would all turn white
    type: Phaser.AUTO,
    parent: holder,
    transparent: true,
    banner: false,
    scene: [EffectsScene],
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  });
  return game;
}

/** Puts the canvas in `el` and sizes the game to it right away (the render loop may be asleep). */
const attach = (g: Phaser.Game, el: HTMLElement) => {
  el.append(g.canvas);
  g.scale.parent = el;
  g.scale.getParentBounds();
  g.scale.refresh();
};

/** Transparent effects canvas that fills its parent (the exercise board). */
export function PhaserHost() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const g = bootEffects();
    const el = ref.current!;
    const place = () => attach(g, el);
    if (g.isBooted && g.canvas) place();
    else g.events.once(Phaser.Core.Events.READY, place);
    return () => {
      g.events.off(Phaser.Core.Events.READY, place);
      if (holder && g.canvas?.parentElement === el) attach(g, holder);
    };
  }, []);

  return <div className="fx" ref={ref} />;
}
