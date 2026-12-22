// The working day as light. Every value the lamps, the sun and the grade need, by the hour.
import * as THREE from 'three';

interface Hour {
  h: number;
  sun: string;
  sunI: number;
  sky: string;
  skyI: number;
  key: string;
  keyI: number;
  gnd: string;
  lamp: number;
  bg: string;
  out0: string;
  out1: string;
  lift: string;
  sat: number;
}

const HOURS: Hour[] = [
  { h: 6.5, sun: '#ff9f7a', sunI: 1.2, sky: '#8fa3c4', skyI: 0.75, key: '#d9b7b0', keyI: 0.35, gnd: '#5a4a50', lamp: 0.8, bg: '#1b2a30', out0: '#f3b28d', out1: '#7f94b8', lift: '#060a12', sat: 1.04 },
  { h: 9, sun: '#ffd89a', sunI: 2.5, sky: '#cfdfe6', skyI: 0.82, key: '#fff0d8', keyI: 0.86, gnd: '#8a7a64', lamp: 0.3, bg: '#1d4a4b', out0: '#fbe6c4', out1: '#9cc7d3', lift: '#04090a', sat: 1.08 },
  { h: 12, sun: '#fff0cf', sunI: 2.5, sky: '#e4ecea', skyI: 0.88, key: '#fff8ea', keyI: 0.98, gnd: '#94866c', lamp: 0.15, bg: '#205556', out0: '#e6f0ea', out1: '#86bccb', lift: '#040808', sat: 1.08 },
  { h: 15, sun: '#ffcf80', sunI: 2.8, sky: '#e3dcc9', skyI: 0.8, key: '#ffe7bd', keyI: 0.92, gnd: '#957c56', lamp: 0.3, bg: '#254d48', out0: '#fbe0ae', out1: '#92b7b8', lift: '#080705', sat: 1.1 },
  { h: 17, sun: '#ff9a4d', sunI: 3.0, sky: '#cdb5a8', skyI: 0.8, key: '#ffc48e', keyI: 0.6, gnd: '#8a5e44', lamp: 0.75, bg: '#2a2f33', out0: '#ffba6e', out1: '#b98a86', lift: '#0c0707', sat: 1.12 },
  { h: 18.5, sun: '#ff6a4a', sunI: 1.5, sky: '#8d86ad', skyI: 0.62, key: '#d99a92', keyI: 0.42, gnd: '#5c4350', lamp: 1.0, bg: '#1b2233', out0: '#f08a62', out1: '#5f5f92', lift: '#0a0812', sat: 1.12 },
  { h: 20.5, sun: '#5a78b8', sunI: 0.35, sky: '#5c6f9c', skyI: 0.5, key: '#8a9cc4', keyI: 0.36, gnd: '#33344a', lamp: 1.15, bg: '#101827', out0: '#33406b', out1: '#141d38', lift: '#060914', sat: 1.08 },
  { h: 24, sun: '#5a78b8', sunI: 0.3, sky: '#4d6090', skyI: 0.42, key: '#7d90bd', keyI: 0.32, gnd: '#2b2d42', lamp: 1.2, bg: '#0c1220', out0: '#26315a', out1: '#0f1730', lift: '#050812', sat: 1.06 },
  // Release Night goes on until the sun is back.
  { h: 27, sun: '#6a80b4', sunI: 0.35, sky: '#56699a', skyI: 0.46, key: '#8496c2', keyI: 0.34, gnd: '#2f3148', lamp: 1.15, bg: '#0f1626', out0: '#3d4a78', out1: '#161f40', lift: '#050812', sat: 1.06 },
  { h: 29.5, sun: '#ff9f7a', sunI: 1.5, sky: '#8fa3c4', skyI: 0.75, key: '#d9b7b0', keyI: 0.4, gnd: '#5a4a50', lamp: 0.8, bg: '#1b2a30', out0: '#f3b28d', out1: '#7f94b8', lift: '#060a12', sat: 1.06 },
];

const lin = (hex: string): THREE.Vector3 => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return new THREE.Vector3(c[0], c[1], c[2]);
};

const TABLE = HOURS.map((h) => ({
  h: h.h,
  sun: lin(h.sun).multiplyScalar(h.sunI),
  sky: lin(h.sky).multiplyScalar(h.skyI),
  key: lin(h.key).multiplyScalar(h.keyI),
  gnd: lin(h.gnd).multiplyScalar(h.skyI),
  bg: lin(h.bg),
  out0: lin(h.out0),
  out1: lin(h.out1),
  lift: lin(h.lift),
  lamp: h.lamp,
  sat: h.sat,
}));

export interface DayLight {
  sun: THREE.Vector3;
  sky: THREE.Vector3;
  key: THREE.Vector3;
  gnd: THREE.Vector3;
  bg: THREE.Vector3;
  out0: THREE.Vector3;
  out1: THREE.Vector3;
  lift: THREE.Vector3;
  lamp: number;
  sat: number;
  sunDir: THREE.Vector3;
  keyDir: THREE.Vector3;
}

export function dayLight(hour: number, indoor = false): DayLight {
  const h = Math.max(TABLE[0].h, Math.min(TABLE[TABLE.length - 1].h, hour));
  let i = 0;
  while (i < TABLE.length - 2 && TABLE[i + 1].h < h) i++;
  const a = TABLE[i];
  const b = TABLE[i + 1];
  const t = (h - a.h) / (b.h - a.h);
  const mix = (k: 'sun' | 'sky' | 'key' | 'gnd' | 'bg' | 'out0' | 'out1' | 'lift'): THREE.Vector3 => a[k].clone().lerp(b[k], t);
  // The sun walks from the back left to the back right, and never quite overhead.
  // After midnight it goes back to where it comes up.
  const d = Math.max(0, Math.min(1, h > 24 ? 1 - (h - 24) / 3 : (h - 7) / 11.5));
  const az = (-62 + 118 * d) * (Math.PI / 180);
  const el = (22 + 24 * Math.sin(Math.PI * d)) * (Math.PI / 180);
  const sunDir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
  const ka = az * 0.6;
  const ke = (50 + 8 * Math.sin(Math.PI * d)) * (Math.PI / 180);
  const keyDir = new THREE.Vector3(Math.sin(ka) * Math.cos(ke), Math.sin(ke), -Math.cos(ka) * Math.cos(ke) * 0.55 + 0.12).normalize();
  const out: DayLight = { sun: mix('sun'), sky: mix('sky'), key: mix('key'), gnd: mix('gnd'), bg: mix('bg'), out0: mix('out0'), out1: mix('out1'), lift: mix('lift'), lamp: a.lamp + (b.lamp - a.lamp) * t, sat: a.sat + (b.sat - a.sat) * t, sunDir, keyDir };
  if (indoor) {
    out.sun.set(0, 0, 0);
    out.lamp = 1.1;
  }
  return out;
}
