"""Furniture for the house, the car park, the flex floor and the town hall."""
import math
import random
from kit import mix
from towers import screen, keys, cup
from props import PROPS, prop, rnd, leaf, pot, monitor, chair, desk_top, papers, books
from props2 import bottle, plate, fruit, shell_chair, laptop


# ------------------------------------------------------------------ at home
@prop
def wall_low(m, w, h, o):
    """A wall inside the house, lower than the outside ones so you can look over it. Any straight run."""
    H = float(o.get('h', 1.25))
    a, b, trim = o.get('a', 'bone'), o.get('b', 'petrol'), o.get('trim', 'oak')
    along = w >= h
    L = w if along else h
    with m.at(0, 0, 0, r=(0, 0 if along else 90, 0)):
        t = 0.2
        x0, x1 = -L / 2, L / 2
        # corners: reach half a tile further where it meets another wall
        x0 -= float(o.get('l', 0)) * 0.4
        x1 += float(o.get('r', 0)) * 0.4
        n = max(1, round(x1 - x0))
        for i in range(n):
            cx = x0 + (x1 - x0) * (i + 0.5) / n
            m.box((x1 - x0) / n, H, t, at=(cx, 0, 0), c=a, s='matte', b=0.0, sub=0.5)
        for sz in (-1, 1):
            m.box(x1 - x0, 0.45, 0.02, at=((x0 + x1) / 2, 0, sz * (t / 2 + 0.005)), c=b, s='matte', b=0.0, sub=0.8)
            m.box(x1 - x0, 0.035, 0.035, at=((x0 + x1) / 2, 0.45, sz * (t / 2 + 0.01)), c=trim, s='wood', b=0.008)
            m.box(x1 - x0, 0.08, 0.03, at=((x0 + x1) / 2, 0, sz * (t / 2 + 0.015)), c=trim, s='wood', b=0.008)
        m.box(x1 - x0 + 0.06, 0.05, t + 0.07, at=((x0 + x1) / 2, H, 0), c=trim, s='wood', b=0.014)
        for side, x in (('dl', x0), ('dr', x1)):
            if o.get(side):
                m.box(0.09, H + 0.02, t + 0.1, at=(x, 0, 0), c=trim, s='wood', b=0.014)


@prop
def bed(m, w, h, o):
    """Head against -z."""
    W, D = w - 0.24, h - 0.16
    m.box(W, 0.2, D, at=(0, 0.06, 0), c='oak', s='wood', b=0.02)
    m.pad(W + 0.08, 0.72, 0.1, at=(0, 0, -D / 2 + 0.04), c='oak', s='wood', b=0.04, n=2)
    m.pad(W - 0.04, 0.2, D - 0.12, at=(0, 0.24, 0.03), c='chalk', s='fabric', b=0.07, n=3)
    c = o.get('c', 'mustard')
    m.pad(W + 0.02, 0.17, D * 0.62, at=(0, 0.31, D * 0.17), c=c, s='fabric', b=0.07, n=3, puff=0.02)
    m.pad(W + 0.03, 0.18, 0.24, at=(0, 0.31, -D * 0.12), c=mix(c, 'chalk', 0.75), s='fabric', b=0.06, n=2)
    n = 2 if w > 1.6 else 1
    for i in range(n):
        m.pad(W / n - 0.14, 0.14, 0.34, at=(-W / 2 + W * (i + 0.5) / n, 0.42, -D * 0.34), c=('chalk', 'pink')[i % 2], s='fabric', b=0.06, n=3, puff=0.03, r=(-10, 0, 0))
    laptop(m, (W * 0.18, 0.49, D * 0.12), 160)


@prop
def night_stand(m, w, h, o):
    m.box(0.52, 0.4, 0.46, at=(0, 0.06, -0.15), c='oak', s='wood', b=0.02)
    m.box(0.44, 0.14, 0.02, at=(0, 0.26, 0.085), c='walnut', s='wood', b=0.006)
    m.ball(0.02, at=(0, 0.33, 0.105), c='brass', s='metal', seg=8, rings=5)
    m.lathe([(0, 0), (0.08, 0), (0.05, 0.06), (0.075, 0.13), (0.015, 0.18), (0.015, 0.22), (0, 0.22)], at=(-0.06, 0.46, -0.18), c='tomato', seg=16)
    m.lathe([(0.17, 0.17), (0.1, 0.38), (0, 0.385)], at=(-0.06, 0.46, -0.18), c='g_warm', s='lamp', seg=18)
    m.light((-0.06, 0.7, -0.1), 15, 'g_warm', 0.1)
    m.box(0.14, 0.03, 0.1, at=(0.15, 0.46, -0.02), c='petrol', b=0.006)


@prop
def wardrobe(m, w, h, o):
    W = w - 0.1
    c = o.get('c', 'oak')
    m.box(W, 1.62, 0.64, at=(0, 0.06, -0.12), c=c, s='wood', b=0.02)
    n = max(2, round(w * 1.4))
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        m.box(W / n - 0.05, 1.46, 0.02, at=(x, 0.13, 0.205), c=mix(c, 'chalk', 0.12), s='wood', b=0.008)
        for j in range(9):
            m.box(W / n - 0.15, 0.02, 0.014, at=(x, 0.3 + j * 0.12, 0.218), c=c, s='wood', b=0.003)
        m.ball(0.02, at=(x + (W / n / 2 - 0.07) * (1 if i % 2 == 0 else -1), 0.84, 0.23), c='brass', s='metal', seg=8, rings=5)
    m.pad(0.5, 0.22, 0.36, at=(-W * 0.2, 1.68, -0.12), c='leather', b=0.05, n=2)
    m.box(0.52, 0.03, 0.37, at=(-W * 0.2, 1.77, -0.12), c='brass', s='metal', b=0.01)


@prop
def tv_stand(m, w, h, o):
    W = w - 0.16
    m.box(W, 0.26, 0.5, at=(0, 0.1, -0.15), c='walnut', s='wood', b=0.02)
    for sx in (-1, 1):
        for z in (-0.32, 0.02):
            m.cyl(0.018, 0.1, at=(sx * (W / 2 - 0.1), 0, z), c='brass', s='metal', seg=6)
    m.pad(0.86, 0.56, 0.4, at=(-W * 0.08, 0.37, -0.17), c='walnut', s='wood', b=0.05, n=2)
    screen(m, 0.58, 0.4, (-W * 0.08 - 0.08, 0.45, 0.045), c='g_blue', bezel='ink')
    for j in range(2):
        m.cyl(0.035, 0.03, at=(-W * 0.08 + 0.34, 0.7 - j * 0.12, 0.05), c='brass', s='metal', seg=12, r=(90, 0, 0))
    for sx in (-1, 1):
        m.tube([(-W * 0.08, 0.93, -0.17), (-W * 0.08 + sx * 0.24, 1.3, -0.2)], 0.008, 'chrome', 'metal', seg=5)
    books(m, 0.3, 0.2, 0.18, (W * 0.38, 0.36, -0.16), 5)


@prop
def bathtub(m, w, h, o):
    W, D = w - 0.24, h - 0.28
    m.pad(W, 0.42, D, at=(0, 0.06, 0), c='chalk', b=0.16, n=4)
    m.pad(W - 0.16, 0.04, D - 0.16, at=(0, 0.45, 0), c='sky', s='gloss', b=0.02, n=2)
    r = rnd(o, 'tub')
    for i in range(16):
        m.ball(r.uniform(0.04, 0.09), at=(r.uniform(-0.4, 0.4) * W, 0.48, r.uniform(-0.35, 0.35) * D), c='chalk', s='gloss', seg=8, rings=6)
    m.pad(0.13, 0.08, 0.1, at=(W * 0.2, 0.5, 0.02), c='mustard', b=0.035, n=2)
    m.ball(0.045, at=(W * 0.2 + 0.05, 0.6, 0.02), c='mustard', seg=10, rings=7)
    m.box(0.03, 0.012, 0.025, at=(W * 0.2 + 0.1, 0.595, 0.02), c='orange', b=0.004)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.ball(0.05, at=(sx * W * 0.36, 0.05, sz * D * 0.34), c='brass', s='metal', seg=8, rings=6)
    m.tube([(-W / 2 + 0.04, 0.45, 0), (-W / 2 + 0.04, 0.68, 0), (-W / 2 + 0.17, 0.68, 0), (-W / 2 + 0.19, 0.6, 0)], 0.022, 'brass', 'metal', seg=8, smooth=3)


@prop
def toilet(m, w, h, o):
    m.pad(0.42, 0.34, 0.2, at=(0, 0.36, -0.3), c='chalk', b=0.05, n=2)
    m.lathe([(0, 0), (0.12, 0), (0.1, 0.12), (0.2, 0.3), (0.21, 0.34), (0, 0.34)], at=(0, 0, -0.02), c='chalk', seg=20, sq=(0.9, 1.15))
    m.lathe([(0, 0), (0.215, 0), (0.215, 0.03), (0, 0.035)], at=(0, 0.34, -0.02), c=o.get('c', 'oak'), s='wood', seg=20, sq=(0.9, 1.15))
    m.cyl(0.025, 0.02, at=(0, 0.7, -0.3), c='brass', s='metal', seg=10)
    m.cyl(0.055, 0.1, at=(0.36, 0.3, -0.3), c='chalk', s='paper', seg=12, r=(0, 0, 90))


@prop
def basin(m, w, h, o):
    m.box(0.74, 0.46, 0.46, at=(0, 0.06, -0.2), c='petrol', b=0.02)
    m.pad(0.82, 0.1, 0.54, at=(0, 0.52, -0.18), c='chalk', b=0.04, n=2)
    m.lathe([(0.2, 0.012), (0.12, 0.004), (0, 0.004)], at=(0, 0.612, -0.14), c='sky', seg=18)
    m.tube([(0, 0.62, -0.36), (0, 0.8, -0.36), (0, 0.8, -0.2)], 0.02, 'brass', 'metal', seg=8, smooth=2)
    m.cyl(0.3, 0.03, at=(0, 1.2, -0.46), c='brass', s='metal', seg=28, r=(90, 0, 0))
    m.cyl(0.27, 0.035, at=(0, 1.2, -0.46), c='sky', s='gloss', seg=28, r=(90, 0, 0))


@prop
def washer(m, w, h, o):
    m.pad(0.76, 0.76, 0.66, at=(0, 0.03, -0.1), c='chalk', b=0.05, n=2)
    m.cyl(0.24, 0.03, at=(0, 0.36, 0.235), c='chrome', s='metal', seg=26, r=(90, 0, 0))
    m.cyl(0.19, 0.036, at=(0, 0.36, 0.235), c='petrol', s='gloss', seg=24, r=(90, 0, 0))
    m.box(0.66, 0.09, 0.02, at=(0, 0.67, 0.235), c='bone', b=0.01)
    m.cyl(0.035, 0.03, at=(0.22, 0.715, 0.25), c='tomato', seg=12, r=(90, 0, 0))
    m.lathe([(0, 0), (0.19, 0), (0.24, 0.22), (0.22, 0.22), (0, 0.05)], at=(-0.08, 0.79, -0.1), c='cork', s='fabric', seg=16)
    r = rnd(o, 'wa')
    for i in range(6):
        m.ball(0.08, 0.05, 0.07, at=(-0.08 + r.uniform(-0.1, 0.1), 1.0, -0.1 + r.uniform(-0.1, 0.1)), c=r.choice(['tomato', 'sky', 'chalk', 'mustard']), s='fabric', seg=8, rings=5)


@prop
def piano(m, w, h, o):
    W = w - 0.14
    m.box(W, 0.98, 0.42, at=(0, 0.02, -0.26), c='walnut', s='wood', b=0.025)
    m.box(W, 0.12, 0.34, at=(0, 0.5, 0.08), c='walnut', s='wood', b=0.02)
    m.box(W - 0.16, 0.025, 0.2, at=(0, 0.62, 0.12), c='chalk', b=0.004)
    n = int((W - 0.16) / 0.055)
    for i in range(n):
        if i % 7 in (0, 1, 3, 4, 5):
            m.box(0.026, 0.02, 0.11, at=(-(W - 0.16) / 2 + (i + 1) * 0.055, 0.645, 0.075), c='ink', b=0.003)
    for sx in (-1, 1):
        m.box(0.07, 0.5, 0.07, at=(sx * (W / 2 - 0.05), 0, 0.2), c='walnut_d', s='wood', b=0.015)
    m.box(0.4, 0.24, 0.012, at=(0, 0.72, -0.03), c='chalk', s='paper', b=0.003, r=(-14, 0, 0))
    pot(m, 0.08, 0.1, at=(W * 0.34, 1.0, -0.24), c='tomato')
    for i in range(6):
        leaf(m, (W * 0.34, 1.09, -0.24), i * 60, 0.22, 0.05, 0.8, 'leaf_l', 0.8)


@prop
def shoe_rack(m, w, h, o):
    W = w - 0.16
    for y in (0.1, 0.32):
        m.box(W, 0.025, 0.34, at=(0, y, -0.25), c='oak', s='wood', b=0.008)
    for sx in (-1, 1):
        m.box(0.04, 0.46, 0.34, at=(sx * W / 2, 0, -0.25), c='oak', s='wood', b=0.01)
    r = rnd(o, 'shoe')
    n = round(w * 4)
    for y in (0.125, 0.345):
        for i in range(n):
            if r.random() < 0.85:
                m.pad(0.08, 0.09, 0.24, at=(-W / 2 + 0.1 + (W - 0.2) * (i + 0.5) / n, y, -0.22), c=r.choice(['tomato', 'navy', 'leather', 'mustard', 'chalk']), s='matte', b=0.035, n=2)


@prop
def cot(m, w, h, o):
    W, D = w - 0.2, h - 0.3
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.05, 0.72, 0.05, at=(sx * W / 2, 0, sz * D / 2), c='chalk', b=0.014)
    for y in (0.24, 0.66):
        for sz in (-1, 1):
            m.box(W, 0.04, 0.03, at=(0, y, sz * D / 2), c='chalk', b=0.01)
        for sx in (-1, 1):
            m.box(0.03, 0.04, D, at=(sx * W / 2, y, 0), c='chalk', b=0.01)
    n = round(W / 0.12)
    for i in range(1, n):
        for sz in (-1, 1):
            m.cyl(0.011, 0.42, at=(-W / 2 + W * i / n, 0.25, sz * D / 2), c='chalk', seg=5)
    m.pad(W - 0.06, 0.12, D - 0.06, at=(0, 0.24, 0), c='sky', s='fabric', b=0.05, n=2)
    m.ball(0.1, 0.09, 0.09, at=(W * 0.2, 0.42, 0), c='oak', s='fabric', seg=12, rings=8)
    for sx in (-1, 1):
        m.ball(0.035, at=(W * 0.2 + sx * 0.07, 0.5, 0), c='oak', s='fabric', seg=8, rings=6)


@prop
def door_mat(m, w, h, o):
    m.box(w - 0.3, 0.02, h - 0.3, c='cork', s='fabric', b=0.006)
    m.text(o.get('text', 'GO AWAY'), 0.17, at=(0, 0.022, 0.06), c='ink', r=(-90, 0, 0))


@prop
def router(m, w, h, o):
    """The thing everything hangs on."""
    m.box(0.5, 0.42, 0.4, at=(0, 0, -0.1), c='oak', s='wood', b=0.02)
    m.pad(0.36, 0.09, 0.24, at=(0, 0.42, -0.1), c='ink', b=0.03, n=2)
    for sx in (-1, 1):
        m.cyl(0.012, 0.26, at=(sx * 0.13, 0.5, -0.18), c='ink', seg=6, r=(0, 0, -sx * 14))
    for i, c in enumerate(('g_screen', 'g_screen', 'g_amber', 'g_red')):
        m.box(0.03, 0.02, 0.01, at=(-0.09 + i * 0.06, 0.455, 0.022), c=c, s='glow', b=0.003)
    m.tube([(0.1, 0.44, 0.0), (0.24, 0.2, 0.18), (0.34, 0.02, 0.1), (0.3, 0.015, 0.36), (0.0, 0.015, 0.4)], 0.014, 'mustard', seg=6, smooth=4)


# ------------------------------------------------------------------ the car park
def wheel(m, x, z, r=0.2):
    m.cyl(r, 0.13, at=(x, r, z), c='rubber', s='matte', seg=18, r=(0, 0, 90), b=0.03)
    for sx in (-1, 1):
        m.cyl(r * 0.6, 0.01, at=(x + sx * 0.068, r, z), c='chrome', s='metal', seg=14, r=(0, 0, 90))


@prop
def car(m, w, h, o):
    """Nose towards +z. 2 x 3 tiles."""
    c = o.get('c', 'tomato')
    k = o.get('k', 'saloon')
    L, W = 2.5, 1.32
    for sx in (-1, 1):
        for z in (-0.8, 0.78):
            wheel(m, sx * (W / 2 - 0.08), z)
    m.pad(W, 0.34, L, at=(0, 0.2, 0), c=c, b=0.12, n=3)
    m.pad(W - 0.05, 0.09, L + 0.06, at=(0, 0.2, 0), c='ink', s='matte', b=0.04, n=2)
    back = {'saloon': (-0.24, 1.2), 'estate': (-0.42, 1.55), 'small': (-0.2, 1.3), 'sport': (-0.32, 0.95)}[k]
    z, l = back
    hh = 0.27 if k == 'sport' else 0.36
    m.box(W - 0.12, hh, l, at=(0, 0.52, z), c='petrol_d' if c != 'petrol' else 'ink', s='gloss', b=0.05, taper=(0.82, 0.68 if k != 'estate' else 0.84))
    m.box((W - 0.12) * 0.83, 0.045, l * (0.68 if k != 'estate' else 0.84), at=(0, 0.52 + hh - 0.02, z), c=c, b=0.02)
    for sx in (-1, 1):
        for zz in (z - l * 0.4, z + l * 0.4):
            m.tube([(sx * (W / 2 - 0.07), 0.52, zz * 1.0), (sx * (W / 2 - 0.12) * 0.9, 0.52 + hh, z + (zz - z) * (0.7 if k != 'estate' else 0.86))], 0.028, c, seg=6)
        m.tube([(sx * (W / 2 - 0.07), 0.52, z), (sx * (W / 2 - 0.12) * 0.9, 0.52 + hh, z)], 0.022, c, seg=6)
        m.box(0.02, 0.03, 0.14, at=(sx * (W / 2 + 0.002), 0.42, z + 0.12), c='chrome', s='metal', b=0.008)
        m.box(0.24, 0.1, 0.03, at=(sx * (W / 2 - 0.22), 0.36, L / 2 + 0.005), c='g_warm', s='lamp', b=0.03)
        m.box(0.24, 0.08, 0.03, at=(sx * (W / 2 - 0.22), 0.38, -L / 2 - 0.005), c='g_red', s='lamp', b=0.02)
        m.pad(0.1, 0.07, 0.06, at=(sx * (W / 2 + 0.04), 0.55, z + l * 0.42), c=c, b=0.025, n=2)
    m.box(0.52, 0.12, 0.03, at=(0, 0.32, L / 2 + 0.01), c='chrome', s='metal', b=0.02)
    for sz in (-1, 1):
        m.box(W - 0.1, 0.07, 0.07, at=(0, 0.2, sz * (L / 2 + 0.03)), c='chrome', s='metal', b=0.03)
        m.box(0.34, 0.09, 0.02, at=(0, 0.21, sz * (L / 2 + 0.07)), c='mustard', s='paper', b=0.006)
    if k == 'estate':
        m.box(W * 0.6, 0.03, 0.03, at=(0, 0.94, z - 0.3), c='chrome', s='metal', b=0.008)
        m.box(W * 0.6, 0.03, 0.03, at=(0, 0.94, z + 0.3), c='chrome', s='metal', b=0.008)
        m.pad(0.5, 0.2, 0.7, at=(-0.1, 0.96, z), c='leather', b=0.05, n=2)
    if k == 'sport':
        for x in (-0.12, 0.12):
            m.box(0.12, 0.012, L * 0.46, at=(x, 0.535, 0.62), c='chalk', s='gloss', b=0.004)
    if o.get('light'):
        m.light((0, 0.4, L / 2 + 0.4), 10, 'g_warm', 0.2)


@prop
def van(m, w, h, o):
    c = o.get('c', 'chalk')
    L, W = 2.75, 1.5
    for sx in (-1, 1):
        for z in (-0.88, 0.88):
            wheel(m, sx * (W / 2 - 0.08), z, 0.22)
    m.pad(W, 1.3, L * 0.72, at=(0, 0.24, -L * 0.14), c=c, b=0.1, n=2)
    m.pad(W - 0.04, 0.52, L, at=(0, 0.22, 0), c=c, b=0.1, n=2)
    m.box(W - 0.14, 0.44, 0.6, at=(0, 0.72, L * 0.3), c='petrol_d', b=0.06, taper=(0.9, 0.4))
    m.box(W + 0.01, 0.16, L * 0.7, at=(0, 0.62, -L * 0.14), c=o.get('stripe', 'tomato'), s='gloss', b=0.01)
    for sx in (-1, 1):
        with m.at(sx * (W / 2 + 0.012), 0.92, -L * 0.14, r=(0, sx * 90, 0)):
            m.text(o.get('text', 'FIXIT'), 0.34, c=o.get('stripe', 'tomato'), depth=0.01)
        m.box(0.26, 0.12, 0.03, at=(sx * (W / 2 - 0.24), 0.4, L / 2 + 0.005), c='g_warm', s='lamp', b=0.03)
        m.box(0.12, 0.2, 0.03, at=(sx * (W / 2 - 0.14), 0.5, -L / 2 - 0.0), c='g_red', s='lamp', b=0.02)
    m.box(W - 0.08, 0.09, 0.08, at=(0, 0.22, L / 2 + 0.03), c='ink', b=0.03)
    m.box(0.36, 0.09, 0.02, at=(0, 0.25, L / 2 + 0.08), c='mustard', s='paper', b=0.006)
    m.box(W * 0.7, 0.05, 0.05, at=(0, 1.56, -L * 0.3), c='chrome', s='metal', b=0.012)
    m.box(W * 0.7, 0.05, 0.05, at=(0, 1.56, L * 0.06), c='chrome', s='metal', b=0.012)
    m.box(0.3, 0.05, L * 0.62, at=(0.15, 1.6, -L * 0.12), c='brass', s='metal', b=0.01)


@prop
def scooter(m, w, h, o):
    c = o.get('c', 'mint')
    for z in (-0.32, 0.34):
        m.cyl(0.14, 0.08, at=(0, 0.14, z), c='rubber', s='matte', seg=14, r=(0, 0, 90), b=0.025)
        m.cyl(0.07, 0.085, at=(0, 0.14, z), c='chrome', s='metal', seg=10, r=(0, 0, 90))
    m.pad(0.26, 0.3, 0.46, at=(0, 0.17, -0.24), c=c, b=0.1, n=3)
    m.pad(0.22, 0.09, 0.44, at=(0, 0.47, -0.22), c='leather', s='fabric', b=0.04, n=2)
    m.box(0.24, 0.04, 0.36, at=(0, 0.16, 0.1), c=c, b=0.015)
    m.box(0.3, 0.42, 0.04, at=(0, 0.18, 0.28), c=c, b=0.02, r=(-14, 0, 0))
    m.tube([(0, 0.18, 0.34), (0, 0.72, 0.2)], 0.024, 'chrome', 'metal', seg=7)
    m.tube([(-0.22, 0.74, 0.14), (0, 0.72, 0.22), (0.22, 0.74, 0.14)], 0.02, 'ink', seg=6, smooth=2)
    m.ball(0.06, at=(0, 0.66, 0.27), c='g_warm', s='lamp', seg=10, rings=7)


@prop
def pillar_park(m, w, h, o):
    m.pad(0.56, 2.0, 0.56, c='concrete', s='matte', b=0.05, n=1)
    for i in range(5):
        m.box(0.575, 0.12, 0.575, at=(0, 0.06 + i * 0.15, 0), c='mustard' if i % 2 == 0 else 'ink', s='matte', b=0.02)
    for a in (0, 90, 180, 270):
        with m.at(0, 0, 0, r=(0, a, 0)):
            m.text(str(o.get('t', 'B2')), 0.34, at=(0, 1.2, 0.283), c='petrol', depth=0.006)


@prop
def tube_light(m, w, h, o):
    """A strip light on a stand-off from the wall; hangs over the bays."""
    n = max(1, round(w / 3))
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        for sx in (-0.5, 0.5):
            m.tube([(x + sx, 1.75, -0.5), (x + sx, 1.75, -0.24)], 0.018, 'slate', 'metal', seg=6)
        m.box(1.5, 0.07, 0.16, at=(x, 1.74, -0.22), c='slate', b=0.02)
        m.cyl(0.032, 1.4, at=(x - 0.7, 1.72, -0.22), c='g_white', s='glow', seg=8, r=(0, 0, -90))
        m.light((x - 0.4, 1.6, 0.0), 17, 'g_white', 0.25)
        m.light((x + 0.4, 1.6, 0.0), 17, 'g_white', 0.25)


@prop
def lamp_post(m, w, h, o):
    """A post with two strip lights, between the rows."""
    m.box(0.36, 0.3, 0.36, c='mustard', s='matte', b=0.03)
    m.cyl(0.04, 1.85, at=(0, 0.28, 0), c='slate', s='metal', seg=10)
    m.box(1.7, 0.06, 0.18, at=(0, 2.08, 0), c='slate', b=0.02)
    m.cyl(0.035, 1.6, at=(-0.8, 2.06, 0), c='g_white', s='glow', seg=8, r=(0, 0, -90))
    for x in (-0.45, 0.45):
        m.light((x, 1.95, 0), 30, 'g_white', 0.25)


@prop
def cone(m, w, h, o):
    for x, z in ((-0.18, 0.1), (0.2, -0.12)):
        m.box(0.3, 0.03, 0.3, at=(x, 0, z), c='ink', s='matte', b=0.01)
        m.lathe([(0.12, 0.03), (0.07, 0.24), (0.07, 0.24), (0.045, 0.34), (0.045, 0.34), (0.02, 0.46), (0, 0.46)], at=(x, 0, z), c='tomato', seg=16)
        m.lathe([(0.0735, 0.24), (0.0485, 0.34)], at=(x, 0, z), c='chalk', s='paper', seg=16)


@prop
def ticket_machine(m, w, h, o):
    m.pad(0.46, 1.05, 0.38, at=(0, 0.05, 0), c='mustard', b=0.05, n=2)
    m.box(0.56, 0.06, 0.48, c='concrete', s='matte', b=0.015)
    screen(m, 0.26, 0.15, (0, 0.76, 0.19), c='g_amber')
    m.box(0.2, 0.03, 0.03, at=(0, 0.6, 0.19), c='ink', b=0.006)
    m.box(0.14, 0.12, 0.012, at=(0, 0.48, 0.22), c='chalk', s='paper', b=0.002, r=(20, 0, 0))
    m.ball(0.035, 0.035, 0.02, at=(0.13, 0.66, 0.19), c='g_red', s='glow', seg=10, rings=6)
    m.cyl(0.2, 0.05, at=(0, 1.32, 0), c='petrol', seg=26, r=(90, 0, 0))
    m.cyl(0.02, 0.14, at=(0, 1.08, 0), c='slate', s='metal', seg=8)
    m.text('P', 0.27, at=(0, 1.23, 0.03), c='chalk')


@prop
def stairwell(m, w, h, o):
    W, D = w - 0.12, h - 0.12
    m.box(W, 1.75, 0.12, at=(0, 0, -D / 2 + 0.06), c='concrete', s='matte', b=0.01)
    for sx in (-1, 1):
        m.box(0.12, 1.75, D, at=(sx * (W / 2 - 0.06), 0, 0), c='concrete', s='matte', b=0.01)
    m.box(W + 0.1, 0.12, D + 0.1, at=(0, 1.75, 0), c='slate', s='matte', b=0.02)
    for i in range(5):
        m.box(W - 0.26, 0.2 * (i + 1), 0.24, at=(0, 0, D / 2 - 0.3 - i * 0.24), c='putty', s='matte', b=0.012)
        m.box(W - 0.26, 0.02, 0.05, at=(0, 0.2 * (i + 1), D / 2 - 0.2 - i * 0.24), c='mustard', s='matte', b=0.004)
    m.box(W * 0.6, 0.2, 0.05, at=(0, 1.5, D / 2), c='g_screen', s='glow', b=0.012)
    m.text('EXIT', 0.17, at=(0, 1.54, D / 2 + 0.028), c='petrol_d')
    m.light((0, 1.3, D / 2 + 0.25), 9, 'g_screen', 0.2)


@prop
def pallet(m, w, h, o):
    r = rnd(o, 'pa')
    for z in (-0.3, 0, 0.3):
        m.box(0.86, 0.08, 0.09, at=(0, 0, z), c='oak', s='wood', b=0.008)
    for i in range(6):
        m.box(0.11, 0.025, 0.78, at=(-0.37 + i * 0.148, 0.08, 0), c='oak', s='wood', b=0.006)
    for i, (x, y, z, s) in enumerate(((-0.18, 0.105, 0, 0.4), (0.24, 0.105, 0.1, 0.34), (-0.1, 0.45, 0.02, 0.32))):
        m.box(s, s * 0.86, s, at=(x, y, z), c='cork', s='paper', b=0.01, r=(0, r.uniform(-9, 9), 0))
        m.box(s * 0.16, s * 0.87, s + 0.006, at=(x, y, z), c='putty', s='paper', b=0.002)


@prop
def bike_rack(m, w, h, o):
    n = max(1, round(w * 1.3))
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        m.tube([(x, 0, 0.3), (x, 0.5, 0.3), (x, 0.5, 0.05), (x, 0, 0.05)], 0.02, 'steel', 'metal', seg=6, smooth=2)
    r = rnd(o, 'bi')
    for i in range(n):
        if r.random() < 0.75:
            x = -w / 2 + w * (i + 0.5) / n + 0.07
            c = r.choice(['tomato', 'mustard', 'petrol', 'mint'])
            for z in (-0.26, 0.28):
                m.ring(0.17, 0.018, at=(x, 0.18, z), c='rubber', s='matte', seg=20, tseg=6, r=(0, 0, 90))
            m.tube([(x, 0.18, -0.26), (x, 0.44, -0.12), (x, 0.42, 0.18), (x, 0.18, 0.28)], 0.016, c, seg=6)
            m.tube([(x, 0.44, -0.12), (x, 0.17, 0.02), (x, 0.42, 0.18), (x, 0.56, 0.2)], 0.014, c, seg=6)
            m.pad(0.08, 0.04, 0.15, at=(x, 0.47, -0.13), c='leather', b=0.018, n=2)
            m.tube([(x - 0.14, 0.57, 0.14), (x, 0.57, 0.2), (x + 0.14, 0.57, 0.14)], 0.013, 'chrome', 'metal', seg=5)


# ------------------------------------------------------------------ hot desks
@prop
def flexdesk(m, w, h, o):
    """A row of worktops you may build on. Thin legs, screens between neighbours on the short sides."""
    c = o.get('c', 'oak')
    n = round(w)
    y = 0.42
    m.box(w - 0.04, 0.05, h - 0.06, at=(0, y - 0.05, 0), c=c, s='wood', b=0.015)
    m.box(w - 0.03, 0.02, h - 0.05, at=(0, y - 0.035, 0), c=o.get('edge', 'mustard'), s='gloss', b=0.006)
    for i in range(n + 1):
        x = -w / 2 + 0.06 + (w - 0.12) * i / n
        for sz in (-1, 1):
            m.tube([(x, y - 0.05, sz * (h / 2 - 0.1)), (x, 0, sz * (h / 2 - 0.06))], 0.018, 'chalk', 'metal', seg=6)
    for i in range(1, n):
        x = -w / 2 + i
        m.box(0.025, 0.004, h - 0.14, at=(x, y, 0), c=o.get('edge', 'mustard'), s='matte', b=0.001)
    if h > 1.5:
        m.box(w - 0.14, 0.004, 0.025, at=(0, y, 0), c=o.get('edge', 'mustard'), s='matte', b=0.001)
    # a socket in every place, chairs pushed in underneath
    for i in range(n):
        x = -w / 2 + i + 0.5
        for sz in ((-1, 1) if h > 1.5 else (1,)):
            m.cyl(0.035, 0.006, at=(x + 0.36, y, sz * (h / 2 - 0.62) if h > 1.5 else -0.3), c='ink', seg=10)


@prop
def flex_chair(m, w, h, o):
    shell_chair(m, o.get('c', 'mustard'))


@prop
def lockers(m, w, h, o):
    n = round(w * 2)
    W = w - 0.06
    pal = ['tomato', 'mustard', 'petrol', 'mint', 'bone']
    r = rnd(o, 'lo')
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        for j in range(2):
            c = pal[(i * 2 + j * 3 + o.get('_seed', 0)) % 5]
            m.box(W / n - 0.02, 0.5, 0.5, at=(x, 0.08 + j * 0.52, -0.2), c=c, b=0.014)
            for k in range(3):
                m.box(W / n * 0.5, 0.012, 0.01, at=(x, 0.44 + j * 0.52 + k * 0.03, 0.052), c='ink', s='matte', b=0.002)
            m.cyl(0.022, 0.02, at=(x + W / n * 0.3, 0.32 + j * 0.52, 0.055), c='chrome', s='metal', seg=8, r=(90, 0, 0))
    m.box(W, 0.08, 0.46, at=(0, 0, -0.2), c='ink', s='matte', b=0.006)
    for i in range(round(w)):
        if r.random() < 0.6:
            pot(m, 0.1, 0.14, at=(-W / 2 + W * (i + 0.5) / round(w), 1.12, -0.2), c=r.choice(['chalk', 'tomato']))
            for k in range(7):
                leaf(m, (-W / 2 + W * (i + 0.5) / round(w), 1.24, -0.2), k * 51, 0.24, 0.05, 0.9, 'leaf_l', 0.8)


@prop
def phone_booth(m, w, h, o):
    c = o.get('c', 'tomato')
    W = 0.92
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.box(0.08, 1.8, 0.08, at=(sx * (W / 2 - 0.04), 0, sz * (W / 2 - 0.04)), c=c, b=0.015)
    m.box(W, 0.08, W, c=c, b=0.015)
    m.pad(W + 0.06, 0.16, W + 0.06, at=(0, 1.78, 0), c=c, b=0.06, n=2)
    m.box(W - 0.1, 1.7, 0.03, at=(0, 0.08, -W / 2 + 0.03), c=mix(c, 'ink', 0.35), b=0.005)
    m.box(W - 0.2, 0.15, 0.02, at=(0, 1.6, W / 2 - 0.005), c='g_warm', s='glow', b=0.01)
    m.text('QUIET', 0.13, at=(0, 1.625, W / 2 + 0.008), c=c)
    for sx in (-1, 1):
        m.box(0.012, 1.4, W - 0.18, at=(sx * (W / 2 - 0.03), 0.12, 0), c='glass', s='glass', b=0.003)
    m.pad(0.2, 0.34, 0.1, at=(0, 0.8, -W / 2 + 0.1), c='ink', b=0.03, n=2)
    m.pad(0.07, 0.24, 0.07, at=(-0.08, 0.85, -W / 2 + 0.17), c='bone', b=0.03, n=2)
    m.box(0.5, 0.03, 0.24, at=(0, 0.6, -W / 2 + 0.16), c='oak', s='wood', b=0.01)
    m.light((0, 1.5, 0.1), 7, 'g_warm', 0.1)


@prop
def bean_bag(m, w, h, o):
    c = o.get('c', 'tomato')
    m.ball(0.42, 0.24, 0.42, at=(0, 0.2, 0.02), c=c, s='fabric', seg=18, rings=12)
    m.ball(0.3, 0.26, 0.24, at=(0, 0.4, -0.14), c=c, s='fabric', seg=16, rings=10)


@prop
def whiteboard(m, w, h, o):
    W = w - 0.2
    for sx in (-1, 1):
        m.tube([(sx * (W / 2 - 0.1), 0, 0.22), (sx * (W / 2 - 0.1), 0.05, 0), (sx * (W / 2 - 0.1), 0.05, 0), (sx * (W / 2 - 0.1), 0, -0.22)], 0.02, 'chrome', 'metal', seg=6)
        m.cyl(0.02, 1.4, at=(sx * (W / 2 - 0.1), 0.04, 0), c='chrome', s='metal', seg=8)
    m.box(W, 0.86, 0.04, at=(0, 0.55, 0), c='chrome', s='metal', b=0.012)
    m.box(W - 0.06, 0.8, 0.05, at=(0, 0.58, 0), c='chalk', s='gloss', b=0.006)
    r = rnd(o, 'wb')
    for i in range(int(W * 7)):
        m.box(0.13, 0.13, 0.008, at=(r.uniform(-0.42, 0.42) * W, 0.62 + r.randint(0, 4) * 0.145, 0.03), c=r.choice(['mustard', 'pink', 'sky', 'mint', 'orange']), s='paper', b=0.002, r=(0, 0, r.uniform(-7, 7)))
    m.text(o.get('text', 'IDEAS'), 0.13, at=(-W * 0.3, 1.23, 0.028), c='tomato')


# ------------------------------------------------------------------ town hall
@prop
def tribune(m, w, h, o):
    """One step of the stand: a wide wooden box with cushions on it. `top` says how high (0.28, 0.56 ...)."""
    y = float(o.get('y', 0.28))
    m.box(w, y, h, c=o.get('c', 'oak'), s='wood', b=0.015, sub=1.2)
    m.box(w + 0.01, 0.035, 0.06, at=(0, y - 0.035, h / 2 - 0.02), c='mustard', s='gloss', b=0.01)


@prop
def seats(m, w, h, o):
    """A row of cinema seats facing you. y: the step they stand on."""
    y0 = float(o.get('y', 0))
    n = round(w * 1.55)
    c = o.get('c', 'tomato')
    r = rnd(o, 'se')
    if y0:
        m.box(w, y0, h, c='oak', s='wood', b=0.015, sub=1.2)
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        up = r.random() < 0.45
        m.pad(w / n - 0.09, 0.42, 0.1, at=(x, y0 + 0.24, -0.2), c=c, s='fabric', b=0.045, n=2, puff=0.012, r=(-8, 0, 0))
        if up:
            m.pad(w / n - 0.1, 0.34, 0.09, at=(x, y0 + 0.24, -0.08), c=c, s='fabric', b=0.04, n=2, r=(-4, 0, 0))
        else:
            m.pad(w / n - 0.1, 0.09, 0.36, at=(x, y0 + 0.24, 0.04), c=c, s='fabric', b=0.04, n=2, puff=0.01)
    for i in range(n + 1):
        x = -w / 2 + w * i / n
        m.box(0.045, 0.45, 0.36, at=(max(-w / 2 + 0.03, min(w / 2 - 0.03, x)), y0, -0.02), c='walnut_d', s='wood', b=0.014)


@prop
def stage(m, w, h, o):
    H = float(o.get('y', 0.34))
    m.box(w - 0.04, H, h, c='walnut', s='wood', b=0.02, sub=1.0)
    n = int(w * 2.5)
    for i in range(1, n):
        m.box(0.012, 0.004, h - 0.04, at=(-w / 2 + w * i / n, H, 0), c='walnut_d', s='wood', b=0.001)
    m.box(w, 0.05, 0.05, at=(0, H - 0.04, -h / 2 + 0.0), c='brass', s='metal', b=0.012)


@prop
def footlights(m, w, h, o):
    n = round(w * 1.4)
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        m.lathe([(0.11, 0), (0.12, 0.1), (0.06, 0.16), (0, 0.17)], at=(x, 0, 0), c='brass', s='metal', seg=14)
        m.ball(0.06, at=(x, 0.1, -0.09), c='g_warm', s='lamp', seg=10, rings=6)
        if i % 2 == 0:
            m.light((x, 0.25, -0.25), 9, 'g_warm', 0.1)


@prop
def spot_stand(m, w, h, o):
    for a in (0, 120, 240):
        m.tube([(0, 0.4, 0), (math.cos(math.radians(a)) * 0.3, 0, math.sin(math.radians(a)) * 0.3)], 0.016, 'ink', seg=6)
    m.cyl(0.022, 1.3, at=(0, 0.3, 0), c='ink', seg=8)
    m.lathe([(0, 0), (0.12, 0), (0.15, 0.16), (0.15, 0.3), (0.13, 0.3), (0, 0.27)], at=(0, 1.6, 0), c='tomato', seg=18, r=(float(o.get('rx', 60)), float(o.get('ry', 0)), 0))
    m.light((0, 1.62, 0.3), 26, 'g_warm', 0.15)
    m.ball(0.11, 0.11, 0.05, at=(0, 1.72, 0.22), c='g_warm', s='lamp', seg=14, rings=8)


@prop
def sound_desk(m, w, h, o):
    W = w - 0.2
    m.box(W, 0.5, 0.6, c='ink', b=0.02)
    m.box(W + 0.06, 0.05, 0.72, at=(0, 0.52, 0), c='walnut', s='wood', b=0.012, r=(10, 0, 0))
    r = rnd(o, 'sd')
    n = int(W * 10)
    for i in range(n):
        x = -W / 2 + 0.08 + (W - 0.16) * i / max(1, n - 1)
        for j in range(3):
            m.cyl(0.014, 0.03, at=(x, 0.6 - j * 0.012, -0.22 + j * 0.08), c=r.choice(['tomato', 'mustard', 'chalk', 'sky']), seg=6, r=(10, 0, 0))
        m.box(0.02, 0.03, 0.035, at=(x, 0.55 - r.uniform(0, 0.02), 0.08 + r.uniform(0, 0.16)), c='chalk', b=0.004, r=(10, 0, 0))
    for i in range(6):
        m.box(0.05, 0.03, 0.02, at=(W * 0.36, 0.63, -0.26 + i * 0.03), c='g_screen' if i > 1 else 'g_red', s='glow', b=0.004)


@prop
def banner(m, w, h, o):
    y = float(o.get('y', 0.95))
    m.box(w - 0.2, 0.92, 0.03, at=(0, y, -0.47), c=o.get('c', 'petrol'), s='fabric', b=0.008)
    m.tube([(-w / 2 + 0.05, y + 0.93, -0.46), (w / 2 - 0.05, y + 0.93, -0.46)], 0.022, 'brass', 'metal', seg=8)
    lines = str(o.get('text', 'ONE TEAM')).split('/')
    for i, t in enumerate(lines):
        m.text(t, float(o.get('size', 0.36)), at=(0, y + 0.52 - i * 0.4 + (0 if len(lines) > 1 else -0.18), -0.45), c=o.get('ink', 'chalk'))


@prop
def aisle(m, w, h, o):
    """The steps down the middle of a stand; highest at the back (-z)."""
    y = float(o.get('y', 0.6))
    n = round(h * 2)
    for i in range(n):
        yy = y * (1 - i / n)
        m.box(w - 0.06, yy, h / n, at=(0, 0, -h / 2 + h * (i + 0.5) / n), c='walnut', s='wood', b=0.01)
        m.box(w - 0.3, 0.012, h / n - 0.03, at=(0, yy, -h / 2 + h * (i + 0.5) / n), c='tomato_d', s='fabric', b=0.003)
        m.box(w - 0.06, 0.02, 0.025, at=(0, yy - 0.015, -h / 2 + h * (i + 1) / n - 0.01), c='brass', s='metal', b=0.005)
