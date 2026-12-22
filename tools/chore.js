// Does whatever job is on the desk, the way a hand would: used by tools/drive.ts ("run tools/chore.js").
(() => {
  const c = document.querySelector('.chore');
  if (!c) return 'no job';
  const knobs = [...c.querySelectorAll('.knob input')];
  if (knobs.length) {
    const set = (k, v) => ((k.value = String(v)), k.dispatchEvent(new Event('input')));
    const slide = c.querySelector('.slide');
    for (let v = 0; v <= 100; v++) {
      set(knobs[0], v);
      if (Math.abs(parseFloat(slide.style.transform.slice(7))) < 0.5) break;
    }
    for (let v = 0; v <= 100 && !c.classList.contains('good'); v++) set(knobs[1], v);
    return `projector ${c.className}`;
  }
  const plugs = [...c.querySelectorAll('.plug')];
  if (plugs.length) {
    for (const p of plugs) if (!c.classList.contains('good')) p.click();
    return `cables ${c.className}`;
  }
  const sign = c.querySelector('.autograph');
  if (sign) {
    for (let i = 0; i < 3; i++) [...c.querySelectorAll('.tick')].at(-1).click();
    sign.click();
    return `form ${c.className}`;
  }
  c.querySelector('.key.red').click();
  return 'phone: hung up';
})();
