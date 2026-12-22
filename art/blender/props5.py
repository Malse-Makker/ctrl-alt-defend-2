"""Floors that do something: the coffee bar, belts, the table that turns, the lift that never stops."""
import math
import random
from kit import Model, mix
from towers import cup
from props import PROPS, prop, rnd
from props2 import plate, exec_chair, fruit, on_counter


def _round(w, h, r, n=7):
    """Outline of a rectangle with round corners, counter-clockwise seen from above."""
    out = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            out.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    return out


def _frame(m, w, h, t, y, d, c, s='gloss', b=0.012):
    """Four bars that together make a ring of width t."""
    for sz in (-1, 1):
        m.box(w, d, t, at=(0, y, sz * (h - t) / 2), c=c, s=s, b=b, sub=0.5)
    for sx in (-1, 1):
        m.box(t, d, h - 2 * t, at=(sx * (w - t) / 2, y, 0), c=c, s=s, b=b, sub=0.5)


# ------------------------------------------------------------------ the coffee bar
@prop
def bar_island(m, w, h, o):
    """A bar you walk around, open in the middle. The top is free: that is where the towers go."""
    y = 0.56
    W, D = w - 0.12, h - 0.12
    _frame(m, W, D, 0.94, y - 0.06, 0.06, 'oak', 'wood', 0.02)
    _frame(m, W + 0.03, D + 0.03, 0.06, y - 0.045, 0.028, 'brass', 'metal', 0.008)
    _frame(m, W - 0.2, D - 0.2, 0.74, 0.08, y - 0.14, 'petrol', 'gloss', 0.01)
    _frame(m, W - 0.3, D - 0.3, 0.6, 0, 0.08, 'ink', 'matte', 0.004)
    # fluted front, all the way round
    for L, dist, ry in ((W, D / 2, 0), (W, D / 2, 180), (D, W / 2, 90), (D, W / 2, -90)):
        with m.at(0, 0, 0, r=(0, ry, 0)):
            n = int((L - 0.24) / 0.125)
            for i in range(n):
                x = -(L - 0.24) / 2 + (L - 0.24) * (i + 0.5) / n
                m.box(0.075, y - 0.2, 0.05, at=(x, 0.1, dist - 0.09), c=mix('petrol', 'chalk', 0.1), b=0.016)
            m.tube([(-L / 2 + 0.16, 0.14, dist + 0.03), (L / 2 - 0.16, 0.14, dist + 0.03)], 0.02, 'brass', 'metal', seg=6)
    # the floor behind the bar
    m.box(W - 1.9, 0.02, D - 1.9, at=(0, 0, 0), c='tomato_d', s='fabric', b=0.004)


@prop
def on_bar(m, w, h, o):
    """What stands on the bar itself: machines, bread, fruit."""
    items = str(o.get('on', 'espresso')).split(',')
    for i, k in enumerate(items):
        on_counter(m, k, -w / 2 + w * (i + 0.5) / len(items), 0.56, o.get('_seed', 0) + i)


@prop
def roaster(m, w, h, o):
    """A copper drum that turns green beans into the reason everybody is here."""
    m.box(1.5, 0.12, 1.2, at=(0, 0, 0), c='ink', s='metal', b=0.02)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube([(sx * 0.6, 0.1, sz * 0.45), (sx * 0.5, 0.52, sz * 0.36)], 0.045, 'soot', 'metal', seg=8)
    m.lathe([(0, -0.62), (0.36, -0.62), (0.42, -0.58), (0.46, -0.5), (0.46, 0.5), (0.42, 0.58), (0.36, 0.62), (0, 0.62)], at=(0, 0.86, 0), c='clay', s='metal', seg=30, r=(0, 0, 90))
    for x in (-0.44, 0, 0.44):
        m.lathe([(0.455, -0.03), (0.485, -0.03), (0.485, 0.03), (0.455, 0.03)], at=(x, 0.86, 0), c='brass', s='metal', seg=30, r=(0, 0, 90))
    # the window, glowing, and the tray where the beans cool
    m.cyl(0.17, 0.05, at=(0.12, 0.86, 0.45), c='brass', s='metal', seg=20, r=(90, 0, 0))
    m.cyl(0.13, 0.05, at=(0.12, 0.86, 0.462), c='g_amber', s='glow', seg=20, r=(90, 0, 0))
    m.lathe([(0, 0), (0.42, 0), (0.44, 0.03), (0.44, 0.12), (0.41, 0.12), (0.41, 0.05), (0, 0.05)], at=(-0.32, 0.36, 0.5), c='brass', s='metal', seg=26)
    m.cyl(0.4, 0.05, at=(-0.32, 0.4, 0.5), c='coffee', s='gloss', seg=26)
    r = random.Random(4)
    for i in range(46):
        a, d = r.uniform(0, 6.3), 0.38 * math.sqrt(r.random())
        m.ball(0.032, 0.018, 0.024, at=(-0.32 + math.cos(a) * d, 0.455, 0.5 + math.sin(a) * d), c=r.choice(['walnut_d', 'coffee', 'walnut']), s='gloss', seg=6, rings=4)
    m.tube([(-0.32, 0.5, 0.5), (-0.32, 0.62, 0.5)], 0.02, 'chrome', 'metal', seg=6)
    # hopper and chimney
    m.lathe([(0.07, 0), (0.09, 0.08), (0.3, 0.34), (0.31, 0.37), (0.27, 0.37), (0, 0.2)], at=(0.42, 1.28, 0), c='brass', s='metal', seg=24)
    m.tube([(-0.42, 1.28, -0.05), (-0.42, 1.7, -0.05), (-0.42, 2.0, -0.3)], 0.1, 'clay', 'metal', seg=14, smooth=3)
    m.cyl(0.14, 0.05, at=(-0.42, 1.36, -0.05), c='brass', s='metal', seg=16)
    m.lathe([(0, 0), (0.12, 0), (0.12, 0.04), (0, 0.04)], at=(0.48, 0.62, 0.42), c='chalk', seg=18, r=(90, 0, 0))
    m.box(0.012, 0.08, 0.01, at=(0.48, 0.62, 0.465), c='tomato', b=0.002, r=(0, 0, -40))
    m.light((0.12, 0.86, 0.75), 6, 'g_amber', 0.1)


@prop
def sacks(m, w, h, o):
    """Beans, still asleep."""
    r = rnd(o, 'sk')
    for x, z, y, s, c in ((-0.2, 0.12, 0, 1.0, 'cork'), (0.22, 0.05, 0, 0.94, 'oak'), (0.02, -0.24, 0, 1.05, 'cork'), (0.03, 0.04, 0.36, 0.86, 'cork')):
        m.pad(0.4 * s, 0.38 * s, 0.34 * s, at=(x, y, z), c=c, s='fabric', b=0.12, n=3, puff=0.03, r=(0, r.uniform(-25, 25), 0))
        m.tube([(x - 0.05, y + 0.37 * s, z), (x + 0.05, y + 0.41 * s, z)], 0.045, c, 'fabric', seg=8)
    m.text('BEANS', 0.075, at=(-0.2, 0.17, 0.3), c='walnut_d', depth=0.003)


# ------------------------------------------------------------------ the belt with the trays
BELT_Y = 0.42


@prop
def tray_belt(m, w, h, o):
    """The housing of a belt that goes round along the edge of w x h. The trays on it are movers."""
    c = o.get('c', 'tomato')
    y = BELT_Y
    _frame(m, w - 0.06, h - 0.06, 0.06, 0.05, y + 0.01, c, 'gloss', 0.014)
    _frame(m, w - 1.88, h - 1.88, 0.06, 0.05, y + 0.01, c, 'gloss', 0.014)
    _frame(m, w - 0.12, h - 0.12, 0.88, 0.05, y - 0.09, 'soot', 'matte', 0.004)
    _frame(m, w - 0.02, h - 0.02, 0.05, y + 0.05, 0.03, 'chrome', 'metal', 0.01)
    _frame(m, w - 1.9, h - 1.9, 0.05, y + 0.05, 0.03, 'chrome', 'metal', 0.01)
    _frame(m, w - 0.2, h - 0.2, 0.7, 0, 0.06, 'ink', 'matte', 0.004)
    # chalk panels in the front, so it reads as a serving counter
    for L, dist, ry in ((w, h / 2, 0), (w, h / 2, 180), (h, w / 2, 90), (h, w / 2, -90)):
        with m.at(0, 0, 0, r=(0, ry, 0)):
            n = max(1, round(L))
            for i in range(n):
                m.box(L / n - 0.14, 0.2, 0.014, at=(-L / 2 + L * (i + 0.5) / n, 0.14, dist - 0.026), c='chalk', b=0.005)


@prop
def hood(m, w, h, o):
    """The kitchen in the middle of a belt: stoves, pans and a copper hood on chains."""
    c = o.get('c', 'petrol')
    W, D = w - 0.24, h - 0.24
    m.box(W, 0.5, D, at=(0, 0.04, 0), c='chalk', b=0.02)
    m.box(W + 0.04, 0.05, D + 0.04, at=(0, 0.53, 0), c='chrome', s='metal', b=0.014)
    for L, dist, ry in ((W, D / 2, 0), (W, D / 2, 180), (D, W / 2, 90), (D, W / 2, -90)):
        with m.at(0, 0, 0, r=(0, ry, 0)):
            n = max(1, round(L / 0.75))
            for i in range(n):
                x = -L / 2 + L * (i + 0.5) / n
                m.box(L / n - 0.08, 0.34, 0.02, at=(x, 0.12, dist), c=c, b=0.008)
                m.box(L / n * 0.4, 0.02, 0.03, at=(x, 0.38, dist + 0.015), c='brass', s='metal', b=0.006)
    r = rnd(o, 'hd')
    foods = ['orange', 'leaf_l', 'tomato', 'mustard']
    spots = [(-0.3, -0.28), (0.3, -0.28), (-0.3, 0.28), (0.3, 0.28)]
    for i, (fx, fz) in enumerate(spots):
        x, z = fx * W * 0.9, fz * D
        m.cyl(0.24, 0.02, at=(x, 0.58, z), c='ink', s='metal', seg=18)
        if i % 3 == 0:
            m.lathe([(0, 0), (0.2, 0), (0.23, 0.04), (0.23, 0.24), (0.25, 0.26), (0.22, 0.26), (0.21, 0.2), (0, 0.2)], at=(x, 0.6, z), c='clay', s='metal', seg=20)
            m.cyl(0.21, 0.012, at=(x, 0.8, z), c=foods[i % 4], s='gloss', seg=20)
            m.tube([(x + 0.08, 0.8, z), (x + 0.24, 1.02, z + 0.08)], 0.014, 'chrome', 'metal', seg=6)
        else:
            m.lathe([(0, 0), (0.17, 0), (0.24, 0.06), (0.22, 0.06), (0, 0.02)], at=(x, 0.6, z), c='ink', s='metal', seg=18)
            m.tube([(x + 0.2, 0.65, z), (x + 0.46, 0.7, z)], 0.02, 'ink', 'matte', seg=6)
            for k in range(6):
                m.ball(0.05, 0.03, 0.05, at=(x + r.uniform(-0.1, 0.1), 0.63, z + r.uniform(-0.1, 0.1)), c=foods[i % 4], s='gloss', seg=7, rings=5)
    # chopping boards, clean plates and a rail of tea towels along the edge
    for x, z, ry in ((0, D * 0.4, 0), (-W * 0.4, 0, 90), (0, -D * 0.4, 0)):
        m.box(0.62, 0.03, 0.34, at=(x, 0.58, z), c='oak', s='wood', b=0.01, r=(0, ry, 0))
        for k in range(5):
            m.cyl(0.035, 0.02, at=(x + r.uniform(-0.12, 0.12), 0.61, z + r.uniform(-0.1, 0.1)), c=foods[(k + int(x * 3)) % 4], s='gloss', seg=9)
    for x, z in ((W * 0.41, D * 0.12), (W * 0.41, -D * 0.12), (W * 0.41, D * 0.41), (-W * 0.41, D * 0.41)):
        for k in range(6):
            plate(m, (x, 0.58 + k * 0.016, z), 0.15, 'bone')
    for x in (-W * 0.2, W * 0.2):
        m.box(0.3, 0.3, 0.02, at=(x, 0.2, D / 2 + 0.03), c='tomato' if x < 0 else 'mustard', s='fabric', b=0.004)
    # low enough to see the pans, narrow enough to see past
    hh = 1.42
    m.box(W * 0.5, 0.1, D * 0.4, at=(0, hh, 0), c='clay', s='metal', b=0.02)
    m.box(W * 0.5, 0.34, D * 0.4, at=(0, hh + 0.1, 0), c='clay', s='metal', b=0.02, taper=(0.4, 0.4))
    m.box(W * 0.2, 0.42, D * 0.16, at=(0, hh + 0.42, 0), c='clay', s='metal', b=0.02)
    m.box(W * 0.5 + 0.02, 0.035, D * 0.4 + 0.02, at=(0, hh, 0), c='brass', s='metal', b=0.01)
    for sx in (-1, 1):
        m.tube([(sx * W * 0.2, 0.56, 0), (sx * W * 0.2, hh, 0)], 0.028, 'brass', 'metal', seg=8)
    m.light((0, hh - 0.12, 0), 16, 'g_warm', 0.2)


def slat():
    """One link of the belt, long side across. It overlaps the next one, so corners stay closed."""
    m = Model('slat')
    m.slab(_round(0.86, 0.6, 0.12, 4), 0.022, at=(0, 0, 0), c='petrol', s='gloss', b=0.006)
    m.box(0.5, 0.004, 0.03, at=(0, 0.022, -0.2), c='brass', s='metal', b=0.001)
    return m


def dish(kind):
    def make():
        m = Model('dish%d' % kind)
        c = ('tomato', 'mustard', 'chalk')[kind]
        m.slab(_round(0.6, 0.42, 0.08, 4), 0.022, at=(0, 0.02, 0), c=c, s='gloss', b=0.006)
        if kind == 0:
            m.lathe([(0, 0), (0.09, 0), (0.15, 0.08), (0.14, 0.085), (0, 0.055)], at=(-0.08, 0.042, 0), c='chalk', seg=18)
            m.cyl(0.125, 0.01, at=(-0.08, 0.107, 0), c='orange', s='gloss', seg=18)
            m.ball(0.06, 0.035, 0.045, at=(0.18, 0.042, 0.04), c='oak', s='matte', seg=10, rings=6)
        elif kind == 1:
            plate(m, (-0.08, 0.042, 0), 0.15, 'chalk')
            m.box(0.17, 0.05, 0.13, at=(-0.08, 0.055, 0), c='oak', s='matte', b=0.015)
            m.box(0.176, 0.018, 0.136, at=(-0.08, 0.075, 0), c='leaf_l', s='matte', b=0.006)
            cup(m, (0.18, 0.042, 0), 0.05, 'petrol')
        else:
            fruit(m, (-0.06, 0.042, 0), 0.15, 5)
            m.box(0.012, 0.008, 0.2, at=(0.2, 0.042, 0), c='chrome', s='metal', b=0.002)
        return m
    return make


# ------------------------------------------------------------------ the table that turns
@prop
def table_ring(m, w, h, o):
    """The ring in the floor that the table turns on. The table itself is a mover."""
    m.lathe([(4.02, 0), (4.02, 0.012), (3.94, 0.016), (3.9, 0.012), (3.9, 0)], c='brass', s='metal', seg=72)
    m.lathe([(0, 0), (3.9, 0), (3.9, 0.008), (0, 0.008)], c='petrol', s='fabric', seg=72)
    m.lathe([(3.5, 0.008), (3.56, 0.012), (3.62, 0.008)], c='mustard', s='fabric', seg=72)


def turntable():
    """Six by six tiles of walnut on one big bearing, with the chairs bolted to it."""
    m = Model('turntable')
    y = 0.47
    m.cyl(1.5, 0.05, c='brass', s='metal', seg=40)
    m.cyl(1.36, 0.3, at=(0, 0.05, 0), c='walnut_d', s='wood', seg=40, top=1.1)
    m.cyl(1.14, 0.06, at=(0, 0.35, 0), c='brass', s='metal', seg=40)
    m.slab(_round(5.94, 5.94, 1.1, 9), 0.08, at=(0, y - 0.08, 0), c='walnut', s='wood', b=0.024)
    m.slab(_round(5.96, 5.96, 1.1, 9), 0.024, at=(0, y - 0.052, 0), c='brass', s='metal')
    m.slab(_round(4.9, 4.9, 0.7, 7), 0.006, at=(0, y, 0), c='petrol', s='fabric')
    m.slab(_round(1.9, 1.9, 0.95, 9), 0.006, at=(0, y + 0.005, 0), c='mustard', s='fabric')
    m.slab(_round(1.74, 1.74, 0.87, 9), 0.006, at=(0, y + 0.0075, 0), c='petrol', s='fabric')
    # an arrow: this way round
    for a in range(4):
        with m.at(0, 0, 0, r=(0, a * 90, 0)):
            m.slab([(0.16, -1.42), (-0.13, -1.25), (-0.13, -1.59)], 0.005, at=(0, y + 0.006, 0), c='mustard', s='fabric', r=(0, 180, 0))
            for x in (-1.9, 0, 1.9):
                with m.at(x, 0, -3.18):
                    exec_chair(m, 'leather')
            for x, c in ((-1.9, 'tomato'), (0.0, 'chalk'), (1.9, 'mustard')):
                m.box(0.24, 0.01, 0.3, at=(x, y + 0.002, -2.7), c=c, s='paper', b=0.002, r=(0, 5 * (a - 1.5), 0))
                m.lathe([(0, 0), (0.028, 0), (0.034, 0.09), (0.03, 0.09), (0, 0.02)], at=(x + 0.24, y, -2.74), c='sky', s='gloss', seg=10)
    return m


# ------------------------------------------------------------------ the hall with the steps
@prop
def terrace(m, w, h, o):
    """A step round the stage. Centre at (0, cz) of its tiles, from r0 to r1; without r1 it runs to the walls."""
    cz, r0, r1, y = float(o['cz']), float(o['r0']), float(o['r1']), float(o['h'])
    c, side = o.get('c', 'tomato_d'), 'walnut'
    a0 = math.radians(float(o.get('a0', 8)))
    n = 64

    def edge(a):
        if r1:
            return r1
        # until the wall
        dx, dz = math.cos(a), math.sin(a)
        ts = [(w / 2 / abs(dx)) if abs(dx) > 1e-6 else 99, ((h / 2 - cz) / dz) if dz > 1e-6 else 99]
        return min(ts)

    def p(r, a, yy):
        return (r * math.cos(a), yy, cz + r * math.sin(a))
    rows = 3 if r1 else 5
    for i in range(n):
        a, b = a0 + (math.pi - 2 * a0) * i / n, a0 + (math.pi - 2 * a0) * (i + 1) / n
        ra, rb = edge(a), edge(b)
        for j in range(rows):
            u, v = j / rows, (j + 1) / rows
            ia, ib, oa, ob = r0 + (ra - r0) * u, r0 + (rb - r0) * u, r0 + (ra - r0) * v, r0 + (rb - r0) * v
            m.quad(p(ob, b, y), p(oa, a, y), p(ia, a, y), p(ib, b, y), mix(c, 'ink', 0.05 if (i // 2 + j) % 2 else 0.0), 'fabric')
        m.quad(p(r0, a, 0), p(r0, b, 0), p(r0, b, y), p(r0, a, y), side, 'wood')
        if r1:
            m.quad(p(r1, b, 0), p(r1, a, 0), p(r1, a, y), p(r1, b, y), side, 'wood')
    for a in (a0, math.pi - a0):
        r = edge(a)
        m.quad(p(r0, a, 0), p(r, a, 0), p(r, a, y), p(r0, a, y), side, 'wood', two=True)
    for r in ([r0, r1] if r1 else [r0]):
        pts = [p(r, a0 + (math.pi - 2 * a0) * i / 72, y) for i in range(73)]
        m.tube(pts, 0.03, 'brass', 'metal', seg=6)
        # little lamps in the riser, so nobody trips on the way out
        k = int(r * 1.3)
        for i in range(k):
            a = a0 + (math.pi - 2 * a0) * (i + 0.5) / k
            s = -0.02 if r == r0 else 0.02
            q = p(r + s, a, y * 0.42)
            m.box(0.12, 0.05, 0.03, at=q, c='g_warm', s='glow', b=0.008, r=(0, 90 - math.degrees(a), 0))


@prop
def fold_seat(m, w, h, o):
    """One folding seat of the hall, looking along `a`."""
    c = o.get('c', 'tomato')
    with m.at(0, 0, 0, r=(0, float(o.get('a', 0)), 0)):
        for sx in (-0.34, 0.34):
            m.box(0.07, 0.4, 0.42, at=(sx, 0, 0), c='walnut', s='wood', b=0.02)
            m.box(0.09, 0.04, 0.46, at=(sx, 0.4, 0), c='brass', s='metal', b=0.012)
        m.pad(0.56, 0.12, 0.42, at=(0, 0.22, 0.04), c=c, s='fabric', b=0.045, n=2, puff=0.015)
        m.pad(0.58, 0.54, 0.13, at=(0, 0.26, -0.22), c=c, s='fabric', b=0.05, n=2, puff=0.02, r=(-9, 0, 0))
        m.box(0.12, 0.05, 0.012, at=(0, 0.66, -0.36), c='brass', s='metal', b=0.004, r=(-9, 0, 0))


@prop
def camera_stand(m, w, h, o):
    with m.at(0, 0, 0):
        for a in (30, 150, 270):
            x, z = math.cos(math.radians(a)), math.sin(math.radians(a))
            m.tube([(x * 0.3, 0, z * 0.3), (0, 0.82, 0)], 0.018, 'ink', 'metal', seg=6)
        m.pad(0.24, 0.24, 0.46, at=(0, 0.84, 0), c='soot', b=0.03, n=2)
        m.cyl(0.08, 0.16, at=(0, 0.96, -0.22), c='ink', s='metal', seg=16, r=(-90, 0, 0))
        m.cyl(0.06, 0.02, at=(0, 0.96, -0.38), c='sky_d', s='gloss', seg=16, r=(-90, 0, 0))
        m.ball(0.02, at=(0.09, 1.09, 0.2), c='g_red', s='glow', seg=8, rings=5)


# ------------------------------------------------------------------ the car park
@prop
def roundabout(m, w, h, o):
    """A kerb, gravel and a ring of arrows: the greenest place two floors down."""
    m.lathe([(0, 0), (2.32, 0), (2.32, 0.1), (2.26, 0.16), (2.08, 0.16), (2.08, 0.15), (0, 0.15)], c='chalk', s='matte', seg=56)
    for i in range(28):
        a = i * 360 / 28
        if i % 2:
            with m.at(0, 0, 0, r=(0, a, 0)):
                m.box(0.5, 0.115, 0.03, at=(0, 0.02, 2.31), c='tomato', s='matte', b=0.004)
    m.cyl(2.06, 0.012, at=(0, 0.152, 0), c='pine', s='fabric', seg=48)
    for i in range(3):
        with m.at(0, 0.166, 0, r=(0, i * 120 + 20, 0)):
            m.box(0.2, 0.006, 0.9, at=(1.72, 0, 0.1), c='leaf_l', s='fabric', b=0.002, r=(0, -8, 0))
            m.slab([(1.56, -0.42), (2.0, -0.42), (1.8, -0.8)], 0.006, c='leaf_l', s='fabric')


def signal():
    """A traffic light for people. The game lights it."""
    m = Model('signal')
    m.cyl(0.13, 0.05, c='ink', s='metal', seg=16)
    m.cyl(0.035, 1.0, c='mustard', s='gloss', seg=10)
    m.pad(0.24, 0.5, 0.18, at=(0, 0.96, 0), c='ink', b=0.05, n=2)
    for y, c in ((1.31, 'tomato_d'), (1.1, 'pine')):
        m.cyl(0.08, 0.03, at=(0, y, 0.085), c=c, s='gloss', seg=16, r=(90, 0, 0))
        m.box(0.2, 0.02, 0.12, at=(0, y + 0.08, 0.12), c='ink', b=0.006)
    return m


def drives(c, k):
    def make():
        m = Model('car')
        PROPS['car'](m, 2, 3, dict(c=c, k=k))
        return m
    return make


# ------------------------------------------------------------------ walls that come out of the floor
def partition():
    """Cork on one side, felt on the other, brass at the edges. Comes up through a slot."""
    m = Model('partition')
    m.box(0.98, 0.84, 0.09, at=(0, 0.02, 0), c='petrol', s='fabric', b=0.02)
    m.box(0.86, 0.6, 0.1, at=(0, 0.16, 0), c='cork', s='paper', b=0.008)
    m.box(1.02, 0.05, 0.12, at=(0, 0.85, 0), c='brass', s='metal', b=0.015)
    for sx in (-1, 1):
        m.box(0.05, 0.88, 0.12, at=(sx * 0.49, 0, 0), c='brass', s='metal', b=0.012)
    for sz in (-1, 1):
        for x, y, c, r in ((-0.26, 0.42, 'chalk', 4), (0.02, 0.5, 'mustard', -6), (0.28, 0.36, 'pink', 5), (0.05, 0.24, 'chalk', 2)):
            m.box(0.18, 0.15, 0.004, at=(x, y, sz * 0.053), c=c, s='paper', b=0.001, r=(0, 0, r))
            m.ball(0.014, at=(x, y + 0.13, sz * 0.058), c='tomato', seg=6, rings=4)
    return m


MOVERS = {'slat': slat, 'dish0': dish(0), 'dish1': dish(1), 'dish2': dish(2), 'turntable': turntable, 'signal': signal, 'partition': partition,
          'car0': drives('tomato', 'saloon'), 'car1': drives('mustard', 'small'), 'car2': drives('sky', 'estate')}
