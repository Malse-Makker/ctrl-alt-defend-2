// Just enough to write interfaces without a framework.
type Attrs = Record<string, string | number | boolean | null | undefined | ((e: Event) => void)>;
export type Child = Node | string | number | null | undefined | false | Child[];

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (typeof v === 'function') e.addEventListener(k.replace(/^on/, ''), v);
    else if (k === 'class') e.className = String(v);
    else if (k === 'html') e.innerHTML = String(v);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  put(e, kids);
  return e;
}

function put(e: Element, kids: Child[]): void {
  for (const k of kids) {
    if (k === null || k === undefined || k === false) continue;
    if (Array.isArray(k)) put(e, k);
    else e.append(k instanceof Node ? k : String(k));
  }
}

/** Replace what is inside. */
export function fill(e: Element, ...kids: Child[]): void {
  e.replaceChildren();
  put(e, kids);
}

/** Set text only when it changed, so nothing repaints for free. */
export function text(e: Element, t: string | number): void {
  const s = String(t);
  if (e.textContent !== s) e.textContent = s;
}

export function cls(e: Element, name: string, on: boolean): void {
  if (e.classList.contains(name) !== on) e.classList.toggle(name, on);
}

export const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.calm === '1';
