import Phaser from 'phaser';
import { bus, Events } from '../core/eventBus';
import { fr } from '../core/strings.fr';

const CX = 150;
const CY = 190;
const COLORS = [0xff6b6b, 0xffa94d, 0xffd93d, 0x6bcb77, 0x4dabf7, 0xcc5de8];

/** Animated mascot drawn from shapes; reacts to the shared event bus. */
export class MascotScene extends Phaser.Scene {
  private mascot!: Phaser.GameObjects.Container;
  private stars!: Phaser.GameObjects.Particles.ParticleEmitter;
  private confetti!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('mascot');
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
    g.destroy();

    const smile = this.add.graphics();
    smile.lineStyle(5, 0x222222);
    smile.beginPath();
    smile.arc(0, 0, 22, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
    smile.strokePath();
    smile.setPosition(0, 5);

    const body = this.add.container(0, 0, [
      this.add.ellipse(-35, 68, 40, 22, 0x4fae5c),
      this.add.ellipse(35, 68, 40, 22, 0x4fae5c),
      this.add.ellipse(0, 0, 150, 140, 0x6bcb77),
      this.add.ellipse(0, 25, 100, 70, 0xc9f5d0),
      this.add.ellipse(-28, -28, 30, 34, 0xffffff),
      this.add.ellipse(28, -28, 30, 34, 0xffffff),
      this.add.circle(-28, -25, 8, 0x222222),
      this.add.circle(28, -25, 8, 0x222222),
      this.add.circle(-48, -2, 9, 0xff9aa2),
      this.add.circle(48, -2, 9, 0xff9aa2),
      smile,
    ]);
    this.mascot = this.add.container(CX, CY, [body]);

    this.tweens.add({
      targets: body,
      scaleX: 1.04,
      scaleY: 0.94,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    this.stars = this.add.particles(CX, CY - 60, 'star', {
      speed: { min: 120, max: 260 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.8, end: 0 },
      lifespan: 800,
      gravityY: 300,
      emitting: false,
    });

    const sp = this.add.graphics();
    sp.fillStyle(0xffffff);
    sp.fillCircle(4, 4, 4);
    sp.generateTexture('spark', 8, 8);
    sp.destroy();

    const c = this.add.graphics();
    c.fillStyle(0xffffff);
    c.fillRect(0, 0, 10, 6);
    c.generateTexture('confetti', 10, 6);
    c.destroy();
    this.confetti = this.add.particles(0, -10, 'confetti', {
      x: { min: 0, max: 300 },
      speedY: { min: 80, max: 200 },
      speedX: { min: -40, max: 40 },
      rotate: { min: 0, max: 360 },
      lifespan: 1800,
      frequency: 25,
      color: [0xff6b6b, 0xffd93d, 0x6bcb77, 0x4dabf7, 0xcc5de8],
      emitting: false,
    });

    bus.on(Events.StepSolved, this.onStep);
    bus.on(Events.WrongAnswer, this.onWrong);
    bus.on(Events.ProblemSolved, this.onDone);
    const off = () => {
      bus.off(Events.StepSolved, this.onStep);
      bus.off(Events.WrongAnswer, this.onWrong);
      bus.off(Events.ProblemSolved, this.onDone);
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    this.events.once(Phaser.Scenes.Events.DESTROY, off);
  }

  private reset() {
    this.tweens.killTweensOf(this.mascot);
    this.mascot.setPosition(CX, CY).setAngle(0).setScale(1);
  }

  private jump(height: number, stars: number) {
    this.reset();
    this.tweens.add({ targets: this.mascot, y: CY - height, duration: 220, yoyo: true, ease: 'Quad.easeOut' });
    this.stars.explode(stars);
  }

  private onStep = () => this.jump(90, 12);

  // Random funny celebration when a whole problem is solved.
  private onDone = () => {
    this.reset();
    const celebrations = [this.spin, this.dance, this.grow, this.confettiRain, this.rainbow, this.fireworks, this.balloons];
    Phaser.Utils.Array.GetRandom(celebrations).call(this);
    this.popWord();
  };

  private spin() {
    this.stars.explode(24);
    this.tweens.add({ targets: this.mascot, y: CY - 120, duration: 350, yoyo: true, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: this.mascot, angle: 720, duration: 700, ease: 'Cubic.inOut', onComplete: () => this.mascot.setAngle(0) });
  }

  private dance() {
    this.stars.explode(16);
    this.mascot.setAngle(-10);
    this.tweens.add({
      targets: this.mascot,
      x: CX + 50,
      angle: 10,
      duration: 160,
      yoyo: true,
      repeat: 7,
      onComplete: () => this.reset(),
    });
  }

  private grow() {
    this.stars.explode(40);
    this.tweens.add({
      targets: this.mascot,
      scale: 1.45,
      duration: 350,
      yoyo: true,
      repeat: 1,
      ease: 'Back.easeOut',
      onComplete: () => this.mascot.setScale(1),
    });
  }

  private confettiRain() {
    this.jump(110, 20);
    this.confetti.start();
    this.time.delayedCall(1300, () => this.confetti.stop());
  }

  /** Short-lived coloured spark burst (fireworks, balloon pops). */
  private burst(x: number, y: number, color: number, count: number) {
    const e = this.add.particles(x, y, 'spark', {
      speed: { min: 80, max: 240 },
      angle: { min: 0, max: 360 },
      scale: { start: 1, end: 0 },
      lifespan: 800,
      gravityY: 150,
      tint: color,
      emitting: false,
    });
    e.explode(count);
    this.time.delayedCall(1000, () => e.destroy());
  }

  private rainbow() {
    this.jump(80, 10);
    const g = this.add.graphics({ x: CX, y: 235 }).setDepth(-1).setAlpha(0).setScale(0.3);
    COLORS.forEach((c, i) => {
      g.lineStyle(9, c);
      g.beginPath();
      g.arc(0, 0, 140 - i * 9, Math.PI, Math.PI * 2, false);
      g.strokePath();
    });
    this.tweens.add({ targets: g, alpha: 1, scale: 1, duration: 600, ease: 'Back.easeOut' });
    this.tweens.add({ targets: g, alpha: 0, delay: 2200, duration: 500, onComplete: () => g.destroy() });
  }

  private fireworks() {
    this.jump(60, 8);
    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 300, () =>
        this.burst(Phaser.Math.Between(50, 250), Phaser.Math.Between(40, 140), Phaser.Utils.Array.GetRandom(COLORS), 32),
      );
    }
  }

  /** Balloons float up; tap one to pop it, the rest pop by themselves at the top. */
  private balloons() {
    this.jump(60, 8);
    for (let i = 0; i < 7; i++) {
      const color = COLORS[i % COLORS.length];
      const b = this.add
        .container(30 + i * 40, 340, [
          this.add.rectangle(0, 40, 2, 26, 0x888888),
          this.add.ellipse(0, 0, 40, 50, color),
          this.add.circle(0, 26, 3, color),
          this.add.ellipse(-8, -10, 8, 12, 0xffffff, 0.5),
        ])
        .setSize(44, 56)
        .setDepth(5)
        .setData('color', color)
        .setInteractive({ useHandCursor: true });
      b.once('pointerdown', () => this.popBalloon(b));
      this.tweens.add({
        targets: b,
        y: -30,
        delay: i * 150,
        duration: Phaser.Math.Between(3000, 4500),
        onComplete: () => this.popBalloon(b),
      });
      this.tweens.add({ targets: b, x: b.x + 12, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  private popBalloon(b: Phaser.GameObjects.Container) {
    if (!b.active) return;
    this.burst(b.x, b.y, b.getData('color'), 18);
    this.tweens.killTweensOf(b);
    b.destroy();
  }

  private popWord() {
    const txt = this.add
      .text(CX, 55, Phaser.Utils.Array.GetRandom([...fr.cheers]), {
        fontSize: '38px',
        fontStyle: 'bold',
        color: '#e8590c',
        stroke: '#ffffff',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScale(0);
    this.tweens.add({ targets: txt, scale: 1, duration: 300, ease: 'Back.easeOut' });
    this.tweens.add({ targets: txt, alpha: 0, delay: 1400, duration: 400, onComplete: () => txt.destroy() });
  }

  private onWrong = () => {
    this.reset();
    this.mascot.setAngle(-8);
    this.tweens.add({
      targets: this.mascot,
      angle: 8,
      duration: 90,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.mascot.setAngle(0),
    });
  };
}
