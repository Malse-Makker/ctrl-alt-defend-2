"""Builds the model files in public/models.

  blender -b --factory-startup --python-exit-code 1 --python art/blender/build.py -- people towers movers level:1
  Options: --draft (fast bake, for looking around)
"""
import json
import multiprocessing
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'public', 'models')
import numpy as np  # noqa: E402
import kit  # noqa: E402
from kit import ambient  # noqa: E402
from pack import Pack  # noqa: E402

kit.FONT_PATH = os.path.join(ROOT, 'node_modules/@fontsource/national-park/files/national-park-latin-700-normal.woff2')


_job = None


def _run(k):
    return _job(k)


def puppets(name, table, reach, detail=1.0):
    kit.Model.detail = detail
    p = Pack()
    # Every model on its own processor core: all the towers in a minute.
    global _job
    _job = lambda k: (lambda m: (k, m, ambient(m, rays=40, reach=reach)))(table[k]())
    with multiprocessing.get_context('fork').Pool(min(8, len(table))) as pool:
        done = pool.map(_run, list(table), chunksize=1)
    for k, m, ao in done:
        p.add(k, m, ao=ao)
        if m.glass:
            p.add(k + '.glass', m.glass)
        print(f'    {k}: {m.tris()} triangles, {len(m.parts)} parts')
    p.save(os.path.join(OUT, name + '.bin'))


def level(n, draft):
    import bpy
    import levels
    L = json.load(open(os.path.join(HERE, 'levels.json')))[str(n)]
    parts = levels.build_room(L)
    t = time.time()
    res = 16 if draft else 40
    v, fl = levels.bake(L, parts, res, 12 if draft else 220)
    print(f'    baked in {time.time() - t:.1f}s')
    p = Pack()
    glass = []
    for k, m in parts.items():
        if m.arrays() is None:
            continue
        p.add(k, m, sky=v[k]['sky'], lamp=v[k]['lamp'])
        if m.glass:
            glass.append((k + '.glass', m.glass))
    for k, g in glass:
        p.add(k, g)
    p.extra['lights'] = [dict(at=[round(x, 3) for x in l['at']], color=l['color'], size=l['size'], energy=l['energy']) for m in parts.values() for l in m.lights]
    p.save(os.path.join(OUT, f'l{n:02d}.bin'))
    # floor light: skylight on top, lamplight below, square-root coded
    im = np.concatenate([levels.blur(fl['sky'], 1), levels.blur(fl['lamp'], 1)], 0)
    im = np.sqrt(np.clip(im, 0, 1))
    hh, ww = im.shape[:2]
    img = bpy.data.images.new('out', ww, hh, alpha=False)
    img.colorspace_settings.name = 'Non-Color'
    img.pixels.foreach_set(np.concatenate([im[::-1], np.ones((hh, ww, 1))], 2).astype(np.float32).ravel())
    img.file_format = 'WEBP'
    img.filepath_raw = os.path.join(OUT, f'l{n:02d}.webp')
    img.save(quality=92)


if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]
    draft = '--draft' in args
    os.makedirs(OUT, exist_ok=True)
    for a in args:
        t = time.time()
        if a == 'people':
            from people import PEOPLE
            puppets('people', PEOPLE, 0.35, 0.66)
        elif a == 'towers':
            from towers import catalogue
            puppets('towers', catalogue(), 0.4, 0.8)
        elif a == 'towers.s':  # for phones: a third fewer triangles, and as much less to download
            from towers import catalogue
            kit.Model.lite = True
            puppets('towers.s', catalogue(), 0.4, 0.56)
            kit.Model.lite = False
        elif a == 'movers':
            from props import MOVERS
            puppets('movers', MOVERS, 0.5, 0.8)
        elif a == 'items':
            from items import ITEMS
            puppets('items', ITEMS, 0.2, 0.9)
        elif a.startswith('level:'):
            level(int(a[6:]), draft)
        else:
            continue
        print(f'  {a}: {time.time() - t:.1f}s')
