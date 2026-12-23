"""Furniture. Every builder gets the model, the size in tiles (already turned: w is along its front)
and options, and draws around the middle of its rectangle with the front facing +z.

TALL lists what blocks sight; the simulation has the same list (src/sim/data/props.ts, checked by a test).
"""
import math
import random
from kit import Model, mix, T, R
from parts import screen, keys, cup

PROPS = {}


def prop(f):
    PROPS[f.__name__] = f
    return f


def rnd(o, *k):
    return random.Random('|'.join(str(x) for x in (o.get('_seed', 0), *k)))


# ------------------------------------------------------------------ building blocks
def leaf(m, at, yaw, length, width, droop=0.5, c='leaf', up=0.6):
    """A long leaf as a bent, slightly folded strip."""
    import numpy as np
    n = 5
    P, N, I = [], [], []
    for i in range(n + 1):
        t = i / n
        x = length * (t * 0.95)
        y = length * (up * t - droop * t * t)
        wd = width * math.sin(math.pi * min(0.97, t * 0.88 + 0.09)) ** 0.8
        for k in (-1, 0, 1):
            P.append((x, y + (0.0 if k == 0 else wd * 0.25), k * wd))
            N.append((-0.4, 1, -k * 0.35))
    for i in range(n):
        for k in (0, 1):
            a = i * 3 + k
            I += [(a, a + 1, a + 4), (a, a + 4, a + 3)]
    P, N, I = np.array(P), np.array(N, float), np.array(I)
    with m.at(*at, r=(0, yaw, 0)):
        m.add(P, N, I, c, 'leaf')
        m.add(P - [0, 0.002, 0], -N, I[:, ::-1], mix(c, 'ink', 0.25), 'leaf')


def pot(m, r=0.2, h=0.3, at=(0, 0, 0), c='clay', s='matte'):
    m.lathe([(0, 0), (r * 0.72, 0), (r * 0.76, 0.02), (r, h - 0.05), (r * 1.06, h - 0.045), (r * 1.06, h), (r * 0.9, h), (r * 0.88, h - 0.04), (0, h - 0.04)], at=at, c=c, s=s, seg=18)
    m.cyl(r * 0.87, 0.012, at=(at[0], at[1] + h - 0.045, at[2]), c='soil', s='matte', seg=14, b=0.002)


def monitor(m, at, ry=0, c='putty', scr='g_screen', s=1.0):
    with m.at(*at, r=(0, ry, 0), s=s):
        m.cyl(0.09, 0.03, c='soot', seg=12)
        m.cyl(0.03, 0.06, at=(0, 0.02, 0), c='soot', seg=8)
        m.pad(0.36, 0.28, 0.2, at=(0, 0.07, 0), c=c, b=0.045, n=2)
        m.pad(0.24, 0.2, 0.14, at=(0, 0.1, -0.13), c=c, b=0.04, n=2)
        screen(m, 0.25, 0.16, (0, 0.14, 0.09), c=scr)


def chair(m, at, ry=0, c='petrol', arms=False):
    with m.at(*at, r=(0, ry, 0)):
        for a in range(0, 360, 72):
            x, z = math.sin(math.radians(a)), math.cos(math.radians(a))
            m.tube([(0, 0.07, 0), (x * 0.2, 0.05, z * 0.2)], [0.022, 0.014], 'chrome', 'metal', seg=6)
            m.ball(0.026, at=(x * 0.2, 0.026, z * 0.2), c='ink', seg=6, rings=4)
        m.cyl(0.026, 0.24, at=(0, 0.06, 0), c='chrome', s='metal', seg=8)
        m.pad(0.4, 0.09, 0.38, at=(0, 0.29, 0), c=c, s='fabric', b=0.04, n=2, puff=0.01)
        m.tube([(0, 0.32, -0.16), (0, 0.38, -0.23), (0, 0.52, -0.22)], 0.016, 'chrome', 'metal', seg=6, smooth=2)
        m.pad(0.38, 0.32, 0.075, at=(0, 0.45, -0.2), c=c, s='fabric', b=0.035, n=2, puff=0.01, r=(-8, 0, 0))
        if arms:
            for sx in (-1, 1):
                m.tube([(sx * 0.2, 0.33, 0.05), (sx * 0.23, 0.46, 0.06), (sx * 0.23, 0.46, -0.12)], 0.016, 'ink', seg=6)


def desk_top(m, w, d, y=0.5, c='walnut', legs='chrome', t=0.05):
    m.box(w, t, d, at=(0, y - t, 0), c=c, s='wood', b=0.015)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.02, y - t, at=(sx * (w / 2 - 0.07), 0, sz * (d / 2 - 0.07)), c=legs, s='metal', seg=8)


def papers(m, at, n=3, seed=0):
    r = random.Random(seed)
    for i in range(n):
        m.box(0.15, 0.006, 0.2, at=(at[0] + r.uniform(-0.02, 0.02), at[1] + i * 0.007, at[2] + r.uniform(-0.02, 0.02)), c=r.choice(['chalk', 'paper', 'pink', 'mint']), s='paper', b=0.001, r=(0, r.uniform(-20, 20), 0))


def books(m, w, h, d, at, seed=0, pal=('tomato', 'petrol', 'mustard', 'bone', 'navy', 'olive', 'pink')):
    r = random.Random(seed)
    x = -w / 2
    while x < w / 2 - 0.03:
        bw = min(r.uniform(0.028, 0.06), w / 2 - x)
        bh = h * r.uniform(0.72, 1.0)
        m.box(bw * 0.92, bh, d, at=(at[0] + x + bw / 2, at[1], at[2]), c=r.choice(pal), s='matte', b=0.004)
        x += bw


# ------------------------------------------------------------------ greenery and light
@prop
def plant_big(m, w, h, o):
    pot(m, 0.24, 0.34, c=o.get('c', 'chalk'), s='gloss')
    r = rnd(o, 'p')
    for i in range(11):
        a = i * 137.5 + r.uniform(-15, 15)
        k = i / 10
        y = 0.32 + k * 0.55
        m.tube([(0, 0.3, 0), (0.03 * math.cos(a), y, 0.03 * math.sin(a))], 0.01, 'leaf_d', 'leaf', seg=4, caps=False)
        leaf(m, (0, y, 0), a, 0.52 - 0.16 * k, 0.12 - 0.02 * k, 0.75 - 0.35 * k, ('leaf', 'leaf_d', 'leaf_l')[i % 3], 0.6 + 0.5 * k)


@prop
def plant_snake(m, w, h, o):
    m.pad(0.44, 0.36, 0.44, c=o.get('c', 'mustard'), b=0.04, n=2)
    m.box(0.38, 0.01, 0.38, at=(0, 0.352, 0), c='soil', s='matte', b=0.002)
    r = rnd(o, 's')
    for i in range(10):
        a = r.uniform(0, 6.28)
        d = r.uniform(0.02, 0.14)
        hh = r.uniform(0.4, 0.8)
        x, z = math.cos(a) * d, math.sin(a) * d
        m.tube([(x, 0.34, z), (x * 1.5, 0.34 + hh * 0.5, z * 1.5), (x * 1.9, 0.34 + hh, z * 1.9)], [0.035, 0.05, 0.004], 'leaf' if i % 3 else 'leaf_l', 'leaf', seg=5, smooth=2, caps=False, flat=0.3)


@prop
def planter(m, w, h, o):
    m.pad(w - 0.12, 0.38, h - 0.2, c=o.get('c', 'walnut'), s='wood', b=0.03, n=2)
    m.box(w - 0.24, 0.01, h - 0.32, at=(0, 0.372, 0), c='soil', s='matte', b=0.002)
    r = rnd(o, 'pl')
    for i in range(int(7 * w)):
        x, z = r.uniform(-w / 2 + 0.2, w / 2 - 0.2), r.uniform(-0.2, 0.2) * h
        if i % 3 == 0:
            m.ball(0.17, 0.15, 0.16, at=(x, 0.45, z), c=r.choice(['leaf', 'leaf_d', 'leaf_l']), s='leaf', seg=8, rings=6)
        else:
            for k in range(3):
                leaf(m, (x, 0.4, z), r.uniform(0, 360), r.uniform(0.25, 0.42), 0.07, 0.4, r.choice(['leaf', 'leaf_l']), 0.9)


@prop
def globe_lamp(m, w, h, o):
    m.lathe([(0, 0), (0.17, 0), (0.17, 0.02), (0.06, 0.05), (0.02, 0.09), (0, 0.09)], c='brass', s='metal', seg=20)
    m.cyl(0.014, 1.15, at=(0, 0.05, 0), c='brass', s='metal', seg=8)
    m.ball(0.17, at=(0, 1.32, 0), c='g_warm', s='lamp', seg=18, rings=12)
    m.cyl(0.05, 0.04, at=(0, 1.14, 0), c='brass', s='metal', seg=12)
    m.light((0, 1.32, 0), 26, 'g_warm', 0.17)


@prop
def pillar(m, w, h, o):
    c = o.get('c', 'bone')
    m.box(0.72, 0.1, 0.72, c='soot', s='matte', b=0.02)
    m.pad(0.6, 1.95, 0.6, at=(0, 0.1, 0), c=c, s='matte', b=0.08, n=2)
    m.box(0.61, 0.1, 0.61, at=(0, 1.15, 0), c=o.get('band', 'tomato'), s='matte', b=0.03)
    m.box(0.61, 0.04, 0.61, at=(0, 1.31, 0), c=o.get('band', 'tomato'), s='matte', b=0.015)


# ------------------------------------------------------------------ sitting and waiting
@prop
def sofa(m, w, h, o):
    c = o.get('c', 'tomato')
    d = 0.78
    W = w - 0.12
    m.box(W - 0.1, 0.06, d - 0.14, at=(0, 0.07, 0), c='walnut', s='wood', b=0.015)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.025, 0.08, at=(sx * (W / 2 - 0.12), 0, sz * 0.25), c='brass', s='metal', seg=8)
    n = max(1, round(w))
    cw = (W - 0.24) / n
    for i in range(n):
        x = -W / 2 + 0.12 + cw * (i + 0.5)
        m.pad(cw - 0.015, 0.19, 0.56, at=(x, 0.13, 0.09), c=c, s='fabric', b=0.06, n=3, puff=0.02)
        m.pad(cw - 0.015, 0.36, 0.2, at=(x, 0.27, -0.26), c=c, s='fabric', b=0.07, n=3, puff=0.015, r=(-10, 0, 0))
    for sx in (-1, 1):
        m.pad(0.13, 0.34, 0.72, at=(sx * (W / 2 - 0.065), 0.1, 0.0), c=c, s='fabric', b=0.06, n=3)


@prop
def armchair(m, w, h, o):
    sofa(m, 1, 1, o)


@prop
def low_table(m, w, h, o):
    m.cyl(0.36, 0.035, at=(0, 0.25, 0), c='walnut', s='wood', seg=28)
    m.lathe([(0, 0), (0.18, 0), (0.18, 0.015), (0.04, 0.05), (0.035, 0.2), (0.1, 0.25), (0, 0.25)], c='chalk', seg=20)
    papers(m, (0.1, 0.286, 0.05), 3, 4)
    cup(m, (-0.13, 0.285, 0.08), 0.045, 'mustard')
    m.pad(0.12, 0.035, 0.12, at=(-0.08, 0.285, -0.13), c='petrol', b=0.015, n=2)


@prop
def bench(m, w, h, o):
    W = w - 0.2
    m.box(W, 0.05, 0.42, at=(0, 0.26, 0), c='walnut', s='wood', b=0.015)
    n = max(1, round(w * 1.3))
    for i in range(n):
        m.pad(W / n - 0.03, 0.07, 0.4, at=(-W / 2 + W / n * (i + 0.5), 0.3, 0), c=o.get('c', 'petrol'), s='fabric', b=0.03, n=2)
    for sx in (-1, 1):
        m.box(0.05, 0.27, 0.36, at=(sx * (W / 2 - 0.2), 0, 0), c='chrome', s='metal', b=0.01)


@prop
def coat_stand(m, w, h, o):
    m.lathe([(0, 0), (0.2, 0), (0.2, 0.02), (0.04, 0.06), (0, 0.06)], c='walnut', s='wood', seg=18)
    m.cyl(0.022, 1.35, at=(0, 0.04, 0), c='walnut', s='wood', seg=8)
    for a in range(0, 360, 90):
        x, z = math.cos(math.radians(a + 20)), math.sin(math.radians(a + 20))
        m.tube([(0, 1.25, 0), (x * 0.12, 1.22, z * 0.12), (x * 0.17, 1.33, z * 0.17)], 0.012, 'brass', 'metal', seg=6, smooth=2)
    for a, c, l in ((20, 'mustard', 0.62), (110, 'navy', 0.7), (200, 'tomato_d', 0.55)):
        x, z = math.cos(math.radians(a)) * 0.13, math.sin(math.radians(a)) * 0.13
        m.lathe([(0.0, 0), (0.12, 0.0), (0.115, l * 0.5), (0.1, l * 0.86), (0.03, l)], at=(x, 1.27 - l, z), c=c, s='fabric', seg=10, sq=(1, 0.62), r=(0, -a + 90, 0))
    m.lathe([(0, 0), (0.15, 0), (0.15, 0.01), (0.08, 0.02), (0.075, 0.1), (0, 0.12)], at=(0, 1.36, 0), c='walnut_d', s='fabric', seg=16)


@prop
def rug_round(m, w, h, o):
    r = min(w, h) / 2 - 0.1
    m.cyl(r, 0.012, c=o.get('a', 'mustard'), s='fabric', seg=44, b=0.004)
    m.cyl(r * 0.8, 0.016, c=o.get('b', 'tomato'), s='fabric', seg=40, b=0.002)
    m.cyl(r * 0.58, 0.02, c=o.get('a', 'mustard'), s='fabric', seg=36, b=0.002)
    m.cyl(r * 0.34, 0.024, c=o.get('d', 'chalk'), s='fabric', seg=30, b=0.002)


# ------------------------------------------------------------------ reception
@prop
def reception_desk(m, w, h, o):
    # a horseshoe counter: walnut slats, a stone top, someone's whole day on it
    W, D = w - 0.16, h - 0.3
    outer, inner = [], []
    for i in range(17):
        a = math.pi * i / 16
        x = math.cos(a)
        z = math.sin(a) ** 0.8
        outer.append((x * W / 2, -D / 2 + 0.18 + z * (D - 0.18)))
        inner.append((x * (W / 2 - 0.36), -D / 2 + 0.18 + z * (D - 0.54)))
    shape = [(W / 2, -D / 2)] + outer + [(-W / 2, -D / 2), (-W / 2 + 0.36, -D / 2)] + inner[::-1] + [(W / 2 - 0.36, -D / 2)]
    m.slab(shape, 0.52, c='walnut', s='wood')
    top = [(x * 1.03, z * 1.03 + 0.005) for x, z in shape]
    m.slab(top, 0.05, at=(0, 0.52, 0), c='chalk', s='gloss', b=0.012)
    for i in range(1, 32):
        a = math.pi * i / 32
        x, z = math.cos(a) * W / 2, -D / 2 + 0.18 + math.sin(a) ** 0.8 * (D - 0.18)
        m.cyl(0.02, 0.46, at=(x, 0.03, z), c='oak', s='wood', seg=6)
    m.slab([(x * 1.012, z * 1.012) for x, z in shape], 0.035, c='brass', s='metal')
    monitor(m, (-0.55, 0.57, -0.02), 200, scr='g_amber', s=0.8)
    # bell, flowers, sign-in book, lamp
    m.lathe([(0, 0.02), (0.05, 0.02), (0.05, 0.03), (0.035, 0.06), (0, 0.075)], at=(0.12, 0.57, D / 2 - 0.12), c='brass', s='metal', seg=14)
    m.cyl(0.055, 0.02, at=(0.12, 0.57, D / 2 - 0.12), c='ink', seg=14)
    m.box(0.26, 0.03, 0.18, at=(-0.2, 0.57, D / 2 - 0.13), c='tomato', b=0.006)
    m.box(0.24, 0.012, 0.165, at=(-0.2, 0.595, D / 2 - 0.13), c='paper', s='paper', b=0.002)
    m.lathe([(0, 0), (0.05, 0), (0.07, 0.08), (0.035, 0.16), (0.05, 0.2), (0, 0.19)], at=(0.95, 0.57, 0.1), c='petrol', seg=16)
    r = rnd(o, 'fl')
    for i in range(9):
        a = r.uniform(0, 6.28)
        k = r.uniform(0.04, 0.14)
        p = (0.95 + math.cos(a) * k, 0.57 + r.uniform(0.32, 0.45), 0.1 + math.sin(a) * k)
        m.tube([(0.95, 0.75, 0.1), p], 0.006, 'leaf', 'leaf', seg=4, caps=False)
        m.ball(0.045, 0.03, 0.045, at=p, c=r.choice(['mustard', 'pink', 'tomato', 'chalk']), s='leaf', seg=8, rings=5)
    m.lathe([(0, 0), (0.07, 0), (0.07, 0.015), (0.012, 0.03), (0.012, 0.22), (0, 0.22)], at=(-1.05, 0.57, 0.05), c='brass', s='metal', seg=14)
    m.lathe([(0.12, 0.17), (0.07, 0.29), (0, 0.3)], at=(-1.05, 0.57, 0.05), c='g_warm', s='lamp', seg=18)
    m.light((-1.05, 0.72, 0.05), 7, 'g_warm', 0.06)
    chair(m, (0.25, 0, -0.42), 0, 'mustard')


@prop
def mail_slots(m, w, h, o):
    W, H = w - 0.1, 1.5
    m.box(W, H, 0.42, at=(0, 0, -0.2), c='walnut', s='wood', b=0.02)
    nx, ny = int(w * 3), 5
    cw, ch = (W - 0.1) / nx, (H - 0.45) / ny
    r = rnd(o, 'ms')
    for i in range(nx):
        for j in range(ny):
            x, y = -W / 2 + 0.05 + cw * (i + 0.5), 0.36 + ch * j
            m.box(cw - 0.035, ch - 0.035, 0.012, at=(x, y, 0.008), c='walnut_d', s='matte', b=0.003)
            if r.random() < 0.72:
                n = r.randint(1, 3)
                for k in range(n):
                    m.box(cw * 0.66, ch * r.uniform(0.45, 0.75), 0.014, at=(x + r.uniform(-0.015, 0.015), y + 0.004, 0.02 + k * 0.014), c=r.choice(['chalk', 'paper', 'mustard', 'pink', 'sky', 'chalk']), s='paper', b=0.002, r=(-8, 0, r.uniform(-7, 7)))
    for i in range(int(w)):
        m.box(W / w - 0.05, 0.24, 0.02, at=(-W / 2 + W / w * (i + 0.5), 0.06, 0.012), c='oak', s='wood', b=0.01)
        m.ball(0.02, at=(-W / 2 + W / w * (i + 0.5), 0.19, 0.035), c='brass', s='metal', seg=8, rings=5)
    m.box(W + 0.05, 0.05, 0.5, at=(0, H, -0.18), c='walnut_d', s='wood', b=0.015)
    m.pad(0.3, 0.2, 0.26, at=(W / 2 - 0.35, H + 0.05, -0.2), c='cork', s='paper', b=0.02, n=2)
    pot(m, 0.1, 0.13, at=(-W / 2 + 0.3, H + 0.05, -0.18), c='tomato')
    for i in range(7):
        leaf(m, (-W / 2 + 0.3, H + 0.16, -0.18), i * 51, 0.24, 0.05, 0.9, 'leaf_l', 0.7)


@prop
def brochures(m, w, h, o):
    m.box(0.62, 1.25, 0.1, at=(0, 0, -0.28), c='chrome', s='metal', b=0.02)
    r = rnd(o, 'br')
    for j in range(4):
        m.box(0.6, 0.05, 0.14, at=(0, 0.16 + j * 0.28, -0.18), c='petrol', b=0.01)
        for i in range(4):
            m.box(0.12, 0.2, 0.02, at=(-0.21 + i * 0.14, 0.19 + j * 0.28, -0.19), c=r.choice(['tomato', 'mustard', 'chalk', 'sky', 'pink']), s='paper', b=0.003, r=(-14, 0, r.uniform(-3, 3)))


@prop
def wall_word(m, w, h, o):
    t = str(o.get('text', 'HELLO'))
    m.text(t, float(o.get('size', 0.42)), at=(0, float(o.get('y', 1.72)), -0.5 + 0.02), c=o.get('c', 'brass'), s='metal', depth=0.05)


@prop
def wall_clock(m, w, h, o):
    # the hands are a mover: they show the real time of the day
    m.cyl(0.27, 0.06, at=(0, 1.75, -0.5), c='ink', seg=32, r=(90, 0, 0))
    m.cyl(0.235, 0.01, at=(0, 1.75, -0.436), c='chalk', s='paper', seg=32, r=(90, 0, 0))
    for i in range(12):
        a = math.radians(i * 30)
        m.box(0.018, 0.05 if i % 3 else 0.075, 0.008, at=(math.sin(a) * 0.185, 1.75 + math.cos(a) * 0.185 - 0.025, -0.428), c='ink', s='matte', b=0.002, r=(0, 0, 0))


@prop
def sculpture(m, w, h, o):
    m.pad(0.6, 0.42, 0.6, c='chalk', b=0.03, n=2)
    m.ring(0.24, 0.07, at=(0, 0.72, 0), c='tomato', s='gloss', seg=32, tseg=10, r=(78, 0, 24))
    m.ball(0.12, at=(0.02, 0.72, 0.02), c='brass', s='metal', seg=16, rings=10)


# ------------------------------------------------------------------ gates and glass
@prop
def glass_wall(m, w, h, o):
    """Runs along its long side."""
    L = max(w, h)
    with m.at(0, 0, 0, r=(0, 0 if w >= h else 90, 0)):
        m.box(L, 0.06, 0.1, c='brass', s='metal', b=0.01)
        m.box(L, 0.05, 0.08, at=(0, 1.38, 0), c='brass', s='metal', b=0.01)
        n = max(1, round(L))
        for i in range(n + 1):
            m.box(0.045, 1.38, 0.06, at=(-L / 2 + L * i / n * 0.999, 0, 0), c='brass', s='metal', b=0.01)
        for i in range(n):
            x = -L / 2 + L * (i + 0.5) / n
            m.box(L / n - 0.05, 1.32, 0.02, at=(x, 0.06, 0), c='glass', s='glass', b=0.004)
            m.box(L / n - 0.05, 0.035, 0.024, at=(x, 0.62, 0), c='tomato', s='matte', b=0.004)


@prop
def gate_post(m, w, h, o):
    # the gate itself (flaps) is a mover; this is the housing on one side of it
    m.pad(0.9, 0.62, 0.3, at=(0, 0, 0.32), c='bone', b=0.05, n=2)
    m.box(0.86, 0.03, 0.31, at=(0, 0.6, 0.32), c='ink', b=0.01)
    m.box(0.2, 0.02, 0.18, at=(-0.24, 0.628, 0.32), c='g_screen', s='glow', b=0.004)
    m.box(0.92, 0.05, 0.31, at=(0, 0.3, 0.32), c='tomato', s='matte', b=0.01)
    m.box(0.045, 1.38, 0.06, at=(0, 0, -0.45), c='brass', s='metal', b=0.01)
    m.box(0.02, 1.32, 0.6, at=(0, 0.06, -0.13), c='glass', s='glass', b=0.004)


# ------------------------------------------------------------------ the office side
@prop
def cabinets(m, w, h, o):
    n = int(round(w * 1.5))
    W = w - 0.08
    cw = W / n
    r = rnd(o, 'cb')
    for i in range(n):
        x = -W / 2 + cw * (i + 0.5)
        c = o.get('c', ('petrol', 'petrol', 'mustard')[r.randint(0, 2)])
        m.box(cw - 0.02, 0.98, 0.62, at=(x, 0, -0.12), c=c, b=0.02)
        for j in range(3):
            m.box(cw - 0.09, 0.27, 0.02, at=(x, 0.06 + j * 0.305, 0.195), c=mix(c, 'chalk', 0.08), b=0.008)
            m.box(0.12, 0.025, 0.03, at=(x, 0.2 + j * 0.305, 0.21), c='chrome', s='metal', b=0.006)
            m.box(0.09, 0.04, 0.008, at=(x, 0.25 + j * 0.305, 0.205), c='chalk', s='paper', b=0.002)
    papers(m, (-W / 2 + 0.25, 0.985, -0.1), 5, 7)
    m.pad(0.2, 0.24, 0.2, at=(W / 2 - 0.25, 0.98, -0.15), c='cork', s='paper', b=0.02, n=2)


@prop
def cooler(m, w, h, o):
    m.pad(0.38, 0.8, 0.38, at=(0, 0, -0.1), c='bone', b=0.05, n=2)
    m.box(0.26, 0.2, 0.05, at=(0, 0.46, 0.08), c='soot', b=0.015)
    for x, c in ((-0.06, 'tomato'), (0.06, 'sky_d')):
        m.box(0.04, 0.06, 0.05, at=(x, 0.6, 0.11), c=c, b=0.01)
    m.box(0.24, 0.02, 0.09, at=(0, 0.44, 0.12), c='chrome', s='metal', b=0.005)
    m.lathe([(0.05, 0.8), (0.06, 0.85), (0.16, 0.9), (0.165, 1.05), (0.155, 1.07), (0.165, 1.09), (0.165, 1.24), (0.12, 1.3), (0, 1.31)], at=(0, 0, -0.1), c='sky', s='gloss', seg=20)


@prop
def telex(m, w, h, o):
    m.pad(0.72, 0.62, 0.5, at=(0, 0, -0.12), c='bone', b=0.04, n=2)
    m.pad(0.66, 0.2, 0.42, at=(0, 0.6, -0.14), c='petrol', b=0.05, n=2)
    keys(m, 9, 3, 0.46, 0.15, (0, 0.635, 0.1), (14, 0, 0), ['chalk', 'chalk', 'ink'])
    m.box(0.4, 0.3, 0.01, at=(0, 0.78, -0.2), c='chalk', s='paper', b=0.002, r=(-18, 0, 0))
    m.tube([(-0.2, 0.9, -0.25), (0.2, 0.9, -0.25)], 0.05, 'paper', 'paper', seg=10)


@prop
def desk_island(m, w, h, o):
    """Two desks back to back with a screen between them, and two people's mess."""
    c = o.get('c', 'oak')
    W = w - 0.1
    r = rnd(o, 'di')
    for sg in (1, -1):
        with m.at(0, 0, sg * 0.42, r=(0, 0 if sg > 0 else 180, 0)):
            desk_top(m, W, 0.78, 0.5, c)
            m.box(0.34, 0.42, 0.6, at=(W / 2 - 0.22, 0.02, -0.02), c=o.get('d', 'tomato'), b=0.02)
            for j in range(3):
                m.box(0.28, 0.115, 0.02, at=(W / 2 - 0.22, 0.04 + j * 0.132, 0.285), c=mix(o.get('d', 'tomato'), 'chalk', 0.1), b=0.006)
                m.box(0.1, 0.018, 0.02, at=(W / 2 - 0.22, 0.1 + j * 0.132, 0.298), c='chrome', s='metal', b=0.004)
            monitor(m, (-0.28, 0.5, -0.12), 0, scr=r.choice(['g_screen', 'g_amber']), s=0.95)
            m.box(0.4, 0.03, 0.15, at=(-0.28, 0.5, 0.2), c='putty', b=0.01)
            keys(m, 8, 3, 0.36, 0.12, (-0.28, 0.528, 0.2), (4, 0, 0), ['chalk', 'chalk', 'sky_d', 'mustard'], 0.02)
            papers(m, (0.3, 0.5, 0.12), 4, r.randint(0, 99))
            cup(m, (0.08, 0.5, 0.22), 0.045, r.choice(['tomato', 'petrol', 'chalk']))
            chair(m, (-0.2, 0, 0.5), 180, r.choice(['petrol', 'mustard', 'tomato']))
    m.pad(W, 0.42, 0.06, at=(0, 0.42, 0), c=o.get('e', 'petrol'), s='fabric', b=0.025, n=2)


# ------------------------------------------------------------------ movers (placed by the game)
def revolving():
    m = Model('revolving')
    with m.part('wings', (0, 0, 0), 18):
        m.cyl(0.05, 1.95, c='brass', s='metal', seg=12)
        for a in (0, 90, 180, 270):
            with m.at(0, 0, 0, r=(0, a, 0)):
                m.box(0.82, 0.08, 0.05, at=(0.44, 0.02, 0), c='brass', s='metal', b=0.01)
                m.box(0.82, 0.06, 0.05, at=(0.44, 1.86, 0), c='brass', s='metal', b=0.01)
                m.box(0.04, 1.9, 0.05, at=(0.84, 0.02, 0), c='brass', s='metal', b=0.01)
                m.tube([(0.2, 0.95, 0.05), (0.7, 0.95, 0.05)], 0.018, 'walnut', 'wood', seg=6)
                m.box(0.78, 1.8, 0.015, at=(0.43, 0.08, 0), c='glass', s='glass', b=0.003)
    return m


def gate():
    """Two flaps that swing open. Local x is across the walkway."""
    m = Model('gate')
    for sg, an in ((-1, 30), (1, 31)):
        with m.part('flap%d' % sg, (sg * 0.48, 0, 0), an):
            m.pad(0.42, 0.5, 0.05, at=(sg * 0.26, 0.12, 0), c='tomato', s='gloss', b=0.02, n=2)
            m.box(0.3, 0.05, 0.055, at=(sg * 0.26, 0.4, 0), c='chalk', s='paper', b=0.004)
    return m


def yourdesk():
    """The desk you defend. Local front (+z) is the side they walk up to. The lamp is your Focus."""
    m = Model('yourdesk')
    m.box(0.74, 0.05, 1.6, at=(0, 0.52, 0), c='walnut', s='wood', b=0.015)
    m.box(0.05, 0.46, 1.5, at=(-0.3, 0.05, 0), c='walnut', s='wood', b=0.012)
    m.box(0.02, 0.3, 1.36, at=(-0.335, 0.13, 0), c='oak', s='wood', b=0.006)
    for z in (-0.6, 0.6):
        m.box(0.62, 0.48, 0.3, at=(0.02, 0.04, z), c='walnut', s='wood', b=0.015)
        for sx in (-0.22, 0.26):
            m.cyl(0.022, 0.05, at=(sx, 0, z), c='brass', s='metal', seg=8)
    # terminal, turned to the chair
    monitor(m, (0.02, 0.57, 0.12), 90, scr='g_screen')
    m.box(0.16, 0.03, 0.42, at=(0.27, 0.57, 0.12), c='putty', b=0.01)
    with m.at(0.27, 0.597, 0.12, r=(0, 90, 0)):
        keys(m, 9, 3, 0.38, 0.13, (0, 0, 0), None, ['chalk', 'chalk', 'sky_d', 'chalk', 'tomato'], 0.02)
    # name plate, pens, photo, papers, the good mug
    m.box(0.05, 0.075, 0.36, at=(-0.3, 0.57, 0.12), c='brass', s='metal', b=0.012, r=(0, 0, 12))
    m.cyl(0.05, 0.1, at=(-0.12, 0.57, -0.22), c='petrol', seg=12)
    for i, c in enumerate(('mustard', 'tomato', 'ink')):
        m.tube([(-0.12, 0.62, -0.22), (-0.14 + i * 0.025, 0.78, -0.25 + i * 0.035)], 0.009, c, seg=5)
    papers(m, (0.1, 0.57, -0.3), 6, 3)
    # The cat sleeps here. She is a model of her own.
    m.pad(0.5, 0.07, 0.42, at=(0.0, 0.57, 0.58), c='petrol', s='fabric', b=0.034, n=3, puff=0.012)
    cup(m, (-0.18, 0.57, 0.3), 0.055, 'tomato')
    # chair behind it
    chair(m, (0.95, 0, 0), -90, 'petrol', arms=True)
    with m.part('lamp', (-0.05, 0.57, -0.6), 22):
        m.cyl(0.1, 0.03, at=(-0.05, 0.57, -0.6), c='brass', s='metal', seg=18)
        m.tube([(-0.05, 0.6, -0.6), (0.06, 0.85, -0.62), (-0.03, 1.08, -0.56)], 0.014, 'brass', 'metal', seg=7, smooth=4)
        m.lathe([(0.05, 0.0), (0.06, -0.02), (0.15, -0.13), (0.15, -0.13), (0.14, -0.125), (0.04, -0.02)], at=(-0.08, 1.12, -0.52), c='tomato', s='gloss', seg=20, r=(16, 0, -12))
        m.ball(0.06, at=(-0.09, 1.03, -0.5), c='g_warm', s='lamp', seg=12, rings=8)
    return m


def clockhands():
    m = Model('clockhands')
    with m.part('hour', (0, 0, 0), 32):
        m.box(0.022, 0.13, 0.008, at=(0, -0.02, 0), c='ink', s='matte', b=0.004)
    with m.part('minute', (0, 0, 0), 33):
        m.box(0.014, 0.19, 0.008, at=(0, -0.025, 0.01), c='tomato', s='matte', b=0.003)
    m.cyl(0.02, 0.02, at=(0, 0, 0), c='ink', seg=10, r=(90, 0, 0))
    return m


def _doors(name, W, c, panel):
    """Two doors in a doorway W wide. Local x runs along the wall, +z is the room."""
    m = Model(name)
    for sg, an in ((-1, 30), (1, 31)):
        with m.part('leaf%d' % sg, (sg * W / 2, 0, -0.1), an):
            x = sg * W / 4
            m.box(W / 2 - 0.02, 1.93, 0.07, at=(x, 0.02, -0.1), c=c, s='wood' if c.startswith('walnut') else 'gloss', b=0.015)
            for z in (-0.06, -0.14):
                if panel == 'home':
                    for y0, hh in ((0.14, 0.7), (0.98, 0.72)):
                        m.box(W / 2 - 0.24, hh, 0.02, at=(x, y0, z), c=c, b=0.008)
                    m.ball(0.035, at=(sg * 0.07, 0.9, z), c='brass', s='metal', seg=10, rings=7)
                    if sg > 0:
                        m.box(0.26, 0.06, 0.02, at=(x, 0.89, z), c='brass', s='metal', b=0.01)
                elif panel == 'porthole':
                    m.cyl(0.15, 0.012, at=(x, 1.42, z), c='brass', s='metal', seg=22, r=(90, 0, 0))
                    m.cyl(0.12, 0.016, at=(x, 1.42, z), c='sky', s='gloss', seg=20, r=(90, 0, 0))
                    m.box(0.05, 0.36, 0.03, at=(sg * 0.09, 0.82, z), c='brass', s='metal', b=0.012)
                    m.box(W / 2 - 0.1, 0.2, 0.012, at=(x, 0.06, z), c='brass', s='metal', b=0.004)
                else:
                    m.box(W / 2 - 0.16, 0.07, 0.05, at=(x, 0.92, z), c='chrome', s='metal', b=0.02)
                    m.box(W / 2 - 0.2, 0.42, 0.012, at=(x, 1.28, z), c='sky', s='gloss', b=0.004)
                    m.box(W / 2 - 0.06, 0.1, 0.012, at=(x, 0.3, z), c='mustard', s='matte', b=0.003)
    return m


def door_double():
    return _doors('door_double', 1.8, 'walnut', 'porthole')


def door_boss():
    return _doors('door_boss', 1.6, 'tomato', 'bar')


def door_home():
    return _doors('door_home', 1.6, 'petrol', 'home')


MOVERS = {'door_home': door_home, 'door_double': door_double, 'door_boss': door_boss, 'revolving': revolving, 'gate': gate, 'yourdesk': yourdesk, 'clockhands': clockhands}

import props2  # noqa: E402,F401  (registers more furniture)
import props3  # noqa: E402,F401
import props4  # noqa: E402

MOVERS.update(props4.MOVERS)
import props5  # noqa: E402

MOVERS.update(props5.MOVERS)
import props6  # noqa: E402

MOVERS.update(props6.MOVERS)
