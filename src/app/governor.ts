// Keeps the frame rate up: measures, and draws fewer pixels when the graphics card cannot keep up.
import type { Quality, Stage } from '../render/stage';
import type { Settings } from './profile';

const STEPS = [1, 0.85, 0.72, 0.6, 0.5];

export class Governor {
  private frames: number[] = [];
  private sum = 0;
  private skip = 0;
  private step = 0;
  /** The step that turned out too heavy, and when we may try it again. */
  private tooMuch = -1;
  private rest = 0;
  fps = 60;

  constructor(
    private readonly stage: Stage,
    private readonly set: Settings,
  ) {
    this.choose();
  }

  choose(): void {
    const q = this.set.quality;
    const phone = matchMedia('(pointer: coarse)').matches;
    const pick: Quality = q === 'auto' ? (phone ? 'medium' : 'high') : q;
    this.step = 0;
    this.tooMuch = -1;
    if (this.stage.quality !== pick) this.stage.setQuality(pick);
    this.stage.setScale(1);
  }

  /** Loading a floor says nothing about speed. */
  pause(sec: number): void {
    this.skip = sec;
    this.frames.length = 0;
    this.sum = 0;
  }

  tick(real: number): void {
    if (real <= 0 || document.hidden) return;
    if (this.skip > 0) {
      this.skip -= real;
      return;
    }
    this.sum += real;
    this.frames.push(real);
    if (this.sum < 1.5) return;
    // The slowest of an ordinary run of frames: one hiccup does not count, a slow card does.
    this.frames.sort((a, b) => a - b);
    this.fps = 1 / this.frames[Math.floor(this.frames.length * 0.6)];
    this.sum = this.frames.length = 0;
    this.rest = Math.max(0, this.rest - 1);
    if (this.set.quality !== 'auto') return;
    if (this.fps < 44 && this.step < STEPS.length - 1) {
      this.tooMuch = this.step;
      this.rest = 50;
      this.step += this.fps < 28 ? 2 : 1;
      this.step = Math.min(this.step, STEPS.length - 1);
      this.stage.setScale(STEPS[this.step]);
      // Half the size and still slow: the shadows and the glow go too.
      if (this.step === STEPS.length - 1 && this.stage.quality !== 'low') this.stage.setQuality(this.stage.quality === 'high' ? 'medium' : 'low');
    } else if (this.fps > 56 && this.step > 0 && (this.step - 1 !== this.tooMuch || this.rest <= 0)) {
      this.step--;
      this.stage.setScale(STEPS[this.step]);
    }
  }
}
