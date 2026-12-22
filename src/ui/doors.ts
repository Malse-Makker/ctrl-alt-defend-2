// Lift doors: they close, the floor changes behind them, they open again.
import { calm, cls, h, text } from './dom';

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export class Doors {
  readonly el: HTMLElement;
  private readonly sign: HTMLElement;
  private readonly name: HTMLElement;

  constructor(root: HTMLElement) {
    this.sign = h('span', { class: 'num' });
    this.name = h('span', { class: 'fn' });
    this.el = h('div', { class: 'lift shut' }, h('div', { class: 'door l' }), h('div', { class: 'door r' }), h('div', { class: 'over' }, this.sign, this.name));
    root.append(this.el);
  }

  private get ms(): number {
    return calm() ? 10 : 620;
  }

  label(floor: string, name: string): void {
    text(this.sign, floor);
    text(this.name, name);
  }

  async close(): Promise<void> {
    cls(this.el, 'gone', false);
    void this.el.offsetWidth;
    cls(this.el, 'shut', true);
    await wait(this.ms);
  }

  async open(): Promise<void> {
    cls(this.el, 'shut', false);
    await wait(this.ms);
    cls(this.el, 'gone', true);
  }

  /** Close, do the work, open. The doors stay shut long enough to read the name. */
  async around(floor: string, name: string, work: () => Promise<void>, ding: () => void): Promise<void> {
    this.label(floor, name);
    await this.close();
    const t = performance.now();
    await work();
    await wait(Math.max(0, 480 - (performance.now() - t)));
    ding();
    await this.open();
  }
}
