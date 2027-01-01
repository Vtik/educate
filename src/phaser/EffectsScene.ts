import Phaser from 'phaser';
import { bus, Events } from '../core/eventBus';

const COLORS = [0xff6b6b, 0xffa94d, 0xffd93d, 0x6bcb77, 0x4dabf7, 0xcc5de8];

/**
 * Transparent effects layer drawn over the exercise area (the canvas is resized to it). One instance for the whole app (core/PhaserHost).
 * A star burst for each solved step, and a random celebration when the whole problem is solved.
 * The wobble for a wrong answer is done in CSS on the board (see PlayScreen).
 */
export class EffectsScene extends Phaser.Scene {
  private balloonsLeft = 0;
  /** The render loop sleeps while nothing is animating, so an idle exercise costs no frame at all. */
  private quietAt = 0;
  /** Longest effect (confetti) lasts 4.5 s. */
  private static readonly EFFECT_MS = 5000;

  constructor() {
    super('effects');
  }

  private get w() {
    return this.scale.width;
  }
  private get h() {
    return this.scale.height;
  }

  create() {
    const g = this.add.graphics();
    g.fillStyle(0xffd93d);
    const pts = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 7 : 16;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      return new Phaser.Math.Vector2(16 + r * Math.cos(a), 16 + r * Math.sin(a));
    });
    g.fillPoints(pts, true);
    g.generateTexture('star', 32, 32);
    g.clear();
    g.fillStyle(0xffffff);
    g.fillCircle(4, 4, 4);
    g.generateTexture('spark', 8, 8);
    g.clear();
    g.fillRect(0, 0, 10, 6);
    g.generateTexture('confetti', 10, 6);
    g.destroy();

    bus.on(Events.StepSolved, this.onStep);
    bus.on(Events.ProblemSolved, this.onDone);
    const off = () => {
      bus.off(Events.StepSolved, this.onStep);
      bus.off(Events.ProblemSolved, this.onDone);
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.events.once(Phaser.Scenes.Events.DESTROY, off);

    // Warm-up while the menu is shown: one invisible burst of each texture makes the GPU build its
    // particle pipeline and upload the textures now, not on the child's first right answer.
    for (const t of ['star', 'spark', 'confetti']) this.burst(this.w / 2, this.h / 2, t, 2, { alpha: 0, lifespan: 100 });
    this.quietAt = performance.now() + 400;
  }

  /** Runs the render loop, then starts the effect once the tap itself has been painted. */
  private play(effect: () => void) {
    this.quietAt = performance.now() + EffectsScene.EFFECT_MS;
    if (!this.game.loop.running) this.game.loop.wake();
    requestAnimationFrame(() => setTimeout(effect, 0));
  }

  update() {
    // Phaser also wakes the loop on its own (focus, tab shown): it goes back to sleep once effects are over
    if (this.balloonsLeft <= 0 && performance.now() > this.quietAt) this.game.loop.sleep();
  }

  /** Short-lived particle burst; the emitter removes itself. */
  private burst(x: number, y: number, texture: string, count: number, config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig = {}) {
    const e = this.add.particles(x, y, texture, {
      speed: { min: 100, max: 300 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      lifespan: 900,
      gravityY: 250,
      emitting: false,
      ...config,
    });
    e.explode(count);
    this.time.delayedCall(1500, () => e.destroy());
  }

  private onStep = () => this.play(() => this.burst(this.w / 2, this.h * 0.4, 'star', 8, { scale: { start: 0.9, end: 0 } }));

  // Random celebration when a whole problem is solved.
  private onDone = () => {
    const celebrations = [this.starShower, this.confettiRain, this.rainbow, this.fireworks, this.balloons];
    this.play(() => Phaser.Utils.Array.GetRandom(celebrations).call(this));
  };

  private starShower() {
    this.burst(this.w / 2, this.h * 0.5, 'star', 24, { speed: { min: 150, max: 450 }, lifespan: 1400 });
  }

  private confettiRain() {
    const e = this.add.particles(0, -10, 'confetti', {
      x: { min: 0, max: this.w },
      speedY: { min: 120, max: 260 },
      speedX: { min: -40, max: 40 },
      rotate: { min: 0, max: 360 },
      lifespan: 3000,
      frequency: 60,
      color: COLORS,
    });
    this.time.delayedCall(1500, () => e.stop());
    this.time.delayedCall(4500, () => e.destroy());
  }

  private rainbow() {
    const radius = Math.min(this.w * 0.45, this.h * 0.7);
    const width = Math.max(8, radius / 14);
    const g = this.add.graphics({ x: this.w / 2, y: this.h * 0.85 }).setAlpha(0).setScale(0.3);
    COLORS.forEach((c, i) => {
      g.lineStyle(width, c);
      g.beginPath();
      g.arc(0, 0, radius - i * width, Math.PI, Math.PI * 2, false);
      g.strokePath();
    });
    this.tweens.add({ targets: g, alpha: 0.85, scale: 1, duration: 600, ease: 'Back.easeOut' });
    this.tweens.add({ targets: g, alpha: 0, delay: 2200, duration: 500, onComplete: () => g.destroy() });
  }

  private fireworks() {
    for (let i = 0; i < 4; i++) {
      this.time.delayedCall(i * 280, () =>
        this.burst(Phaser.Math.Between(this.w * 0.1, this.w * 0.9), Phaser.Math.Between(this.h * 0.1, this.h * 0.55), 'spark', 16, {
          tint: Phaser.Utils.Array.GetRandom(COLORS),
          gravityY: 150,
          lifespan: 900,
        }),
      );
    }
  }

  /** Balloons float up; tap one to pop it, the rest pop by themselves at the top. The canvas takes taps only while balloons are up. */
  private balloons() {
    const count = 5;
    this.balloonsLeft += count;
    this.game.canvas.style.pointerEvents = 'auto';
    for (let i = 0; i < count; i++) {
      const color = COLORS[i % COLORS.length];
      const b = this.add
        .container(((i + 0.5) * this.w) / count, this.h + 40, [
          this.add.rectangle(0, 40, 2, 26, 0x888888),
          this.add.ellipse(0, 0, 44, 56, color),
          this.add.circle(0, 28, 3, color),
          this.add.ellipse(-9, -11, 9, 13, 0xffffff, 0.5),
        ])
        .setSize(52, 64)
        .setDepth(5)
        .setData('color', color)
        .setInteractive({ useHandCursor: true });
      b.once('pointerdown', () => this.popBalloon(b));
      this.tweens.add({
        targets: b,
        y: -50,
        delay: i * 150,
        duration: Phaser.Math.Between(3500, 5000),
        onComplete: () => this.popBalloon(b),
      });
      this.tweens.add({ targets: b, x: b.x + 14, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  private popBalloon(b: Phaser.GameObjects.Container) {
    if (!b.active) return;
    this.burst(b.x, b.y, 'spark', 10, { tint: b.getData('color'), speed: { min: 80, max: 240 }, gravityY: 150 });
    this.tweens.killTweensOf(b);
    b.destroy();
    if (--this.balloonsLeft <= 0) this.game.canvas.style.pointerEvents = 'none';
    this.quietAt = Math.max(this.quietAt, performance.now() + 1500); // let the last burst finish
  }
}
