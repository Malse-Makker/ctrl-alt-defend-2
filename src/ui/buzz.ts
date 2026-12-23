// A short tick in your hand, on phones that can.
let on = true;

export const buzz = (pattern: number | number[]): void => {
  if (on && matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(pattern);
};
export const buzzing = (yes: boolean): void => {
  on = yes;
};
