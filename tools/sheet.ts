// A contact sheet of models, for looking at them up close: /tools/sheet.html?m=people/intern,people/courier&hour=11
import * as THREE from 'three';
import { Stage } from '../src/render/stage';
import { Puppets } from '../src/render/puppets';
import { floorMaterial, tableMaterial } from '../src/render/materials';

const q = new URLSearchParams(location.search);
const list = (q.get('m') ?? 'people/intern').split(',');
const stage = new Stage(document.querySelector('canvas')!);
const cols = Number(q.get('cols') ?? Math.min(6, list.length));
const rows = Math.ceil(list.length / cols);
const gap = Number(q.get('gap') ?? 1.35);
const w = cols * gap;
const h = rows * gap * 1.25;
const px = (c: number[]): THREE.DataTexture => {
  const t = new THREE.DataTexture(new Uint8Array(c), 1, c.length / 4, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
};
stage.resize(innerWidth, innerHeight);
stage.setRoom(w, h, { floor: { kind: 'lino', a: '#fff', b: '#fff', c: '#fff', gloss: 0 }, path: { a: '#fff', edge: '#fff', kind: 'worn' }, wall: { a: '#fff', b: '#fff', trim: '#fff', height: 1.2 }, windows: [], doors: [], day: [9, 17] }, px([90, 90, 90, 255, 235, 235, 235, 255]));
const g = new THREE.PlaneGeometry(w, h);
g.rotateX(-Math.PI / 2);
g.translate(w / 2, 0, h / 2);
stage.scene.add(new THREE.Mesh(g, floorMaterial(stage.u, px([196, 184, 156, 20]), 0)));
const t2 = new THREE.PlaneGeometry(80, 80);
t2.rotateX(-Math.PI / 2);
t2.translate(0, -0.3, 0);
stage.scene.add(new THREE.Mesh(t2, tableMaterial(stage.u)));
stage.setHour(Number(q.get('hour') ?? 11));
void Puppets.load(stage, q.has('small'), '/models/').then((p) => {
  stage.scene.add(p.group);
  stage.casters.add(p.shadows);
  const f = (): void => {
    p.begin();
    list.forEach((m, i) => p.add(m, { x: ((i % cols) + 0.5) * gap, y: 0, z: (Math.floor(i / cols) + 0.62) * gap * 1.25, turn: Number(q.get('turn') ?? 0.45), aim: Number(q.get('aim') ?? 0), spin: Number(q.get('spin') ?? 0), phase: Number(q.get('phase') ?? 1), stride: Number(q.get('stride') ?? 0), open: Number(q.get('open') ?? 0) }));
    p.end();
    stage.render(0.016);
    (window as unknown as { __n: number }).__n = ((window as unknown as { __n?: number }).__n ?? 0) + 1;
    requestAnimationFrame(f);
  };
  f();
});
