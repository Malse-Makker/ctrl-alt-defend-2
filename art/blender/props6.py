"""The upper floors: the lift that never stops, the mail room, the waiting room, the restaurant that turns."""
import math
from kit import Model
from parts import cup
from props import prop, rnd, leaf
from props2 import bottle, plate, shell_chair

HEAD = 1.62  # underside of the header: everything that rides disappears behind it


def _shaft(m, x, w=0.98):
    """One opening of the lift: walnut casing, brass round the hole, dark inside."""
    top = 2.34
    m.box(w - 0.1, 0.006, 0.86, at=(x, 0.001, 0), c='ink', s='matte', b=0.001)
    m.box(w, top, 0.06, at=(x, 0, -0.46), c='walnut_d', s='wood', b=0.01)
    m.box(w, top - HEAD, 0.1, at=(x, HEAD, 0.42), c='walnut', s='wood', b=0.015)
    m.box(w - 0.1, 0.035, 0.03, at=(x, HEAD, 0.475), c='brass', s='metal', b=0.008)
    m.box(w - 0.2, 0.3, 0.02, at=(x, HEAD + 0.22, 0.47), c='petrol', s='gloss', b=0.006)
    m.box(w - 0.1, 0.02, 0.09, at=(x, 0, 0.44), c='brass', s='metal', b=0.006)
    m.cyl(0.055, 0.03, at=(x, HEAD + 0.13, 0.48), c='ink', s='gloss', seg=14, r=(90, 0, 0))


def _posts(m, xs):
    for x in xs:
        m.box(0.12, 2.34, 0.96, at=(x, 0, 0), c='walnut', s='wood', b=0.018)
        m.box(0.05, HEAD, 0.02, at=(x, 0, 0.485), c='brass', s='metal', b=0.006)


@prop
def paternoster(m, w, h, o):
    """Two shafts next to each other: up on the left, down on the right. The steps are a mover."""
    for x, up in ((-0.5, True), (0.5, False)):
        _shaft(m, x)
        s = 1 if up else -1
        y = HEAD + 0.37
        m.slab([(-0.09, s * 0.06), (0.09, s * 0.06), (0, -s * 0.09)], 0.012, at=(x, y, 0.482), c='brass', s='metal', r=(90, 0, 0))
    _posts(m, (-0.96, 0, 0.96))
    m.box(2.06, 0.09, 1.02, at=(0, 2.34, 0), c='walnut_d', s='wood', b=0.02)
    m.box(2.1, 0.03, 1.05, at=(0, 2.43, 0), c='brass', s='metal', b=0.01)


@prop
def lift_core(m, w, h, o):
    _shaft(m, 0, 0.94)
    _posts(m, (-0.45, 0.45))
    m.box(1.02, 0.09, 1.02, at=(0, 2.34, 0), c='walnut_d', s='wood', b=0.02)
    m.box(1.05, 0.03, 1.05, at=(0, 2.43, 0), c='brass', s='metal', b=0.01)


def liftstep():
    """What you stand on in the lift, with a handle on both sides and a lamp for whoever is below."""
    m = Model('liftstep')
    m.box(0.8, 0.07, 0.78, at=(0, -0.07, 0), c='oak', s='wood', b=0.01)
    m.box(0.82, 0.05, 0.03, at=(0, -0.06, 0.39), c='brass', s='metal', b=0.008)
    m.box(0.66, 0.008, 0.6, at=(0, 0, -0.02), c='tomato', s='fabric', b=0.002)
    for sx in (-1, 1):
        m.tube([(sx * 0.37, 0, 0.3), (sx * 0.37, 0.42, 0.3), (sx * 0.37, 0.42, 0.1), (sx * 0.37, 0, 0.1)], 0.014, 'brass', 'metal', seg=6, smooth=2)
    return m


def outoforder():
    """The sign that has stood here since 1974."""
    m = Model('outoforder')
    for sz in (-1, 1):
        with m.at(0, 0, sz * 0.11, r=(-sz * 14, 0, 0)):
            m.box(0.5, 0.58, 0.022, at=(0, 0.02, 0), c='mustard', s='gloss', b=0.008)
            if sz > 0:
                m.box(0.42, 0.36, 0.006, at=(0, 0.16, 0.012), c='chalk', s='paper', b=0.002)
                m.text('OUT OF', 0.11, at=(0, 0.37, 0.017), c='tomato')
                m.text('ORDER', 0.13, at=(0, 0.21, 0.017), c='tomato')
    return m


def halldoor():
    """A door in a low wall. Local x runs along the wall. Above it a lamp that says whose turn it is."""
    m = Model('halldoor')
    for sx in (-1, 1):
        m.box(0.07, 1.42, 0.3, at=(sx * 0.5, 0, 0), c='walnut_d', s='wood', b=0.012)
    m.box(1.12, 0.09, 0.32, at=(0, 1.4, 0), c='walnut_d', s='wood', b=0.014)
    m.box(0.3, 0.14, 0.14, at=(0, 1.49, 0), c='ink', s='gloss', b=0.02)
    with m.part('leaf', (-0.45, 0, 0), 30):
        m.box(0.9, 1.36, 0.07, at=(0, 0.02, 0), c='tomato', s='gloss', b=0.014)
        for sz in (-1, 1):
            m.box(0.5, 0.36, 0.012, at=(0, 0.86, sz * 0.036), c='sky', s='gloss', b=0.004)
            m.box(0.8, 0.14, 0.01, at=(0, 0.08, sz * 0.037), c='brass', s='metal', b=0.004)
            m.ball(0.036, at=(0.34, 0.68, sz * 0.06), c='brass', s='metal', seg=10, rings=7)
    return m


# ------------------------------------------------------------------ the mail room
def _parcel(m, at, s, c='cork', ry=0, d=None, hgt=None):
    d, hgt = d or s, hgt or s * 0.8
    with m.at(*at, r=(0, ry, 0)):
        m.box(s, hgt, d, c=c, s='paper', b=0.01)
        m.box(s * 0.16, hgt + 0.004, d + 0.004, c='putty' if c != 'putty' else 'cork', s='paper', b=0.002)
        m.box(s * 0.34, 0.004, d * 0.24, at=(s * 0.26, hgt, d * 0.24), c='chalk', s='paper', b=0.001)


@prop
def parcels(m, w, h, o):
    """A heap somebody will look at later."""
    n = int(o.get('n', 0))
    r = rnd(o, 'pc')
    sets = (
        ((-0.18, 0, 0.08, 0.46, 'cork'), (0.24, 0, -0.14, 0.34, 'putty'), (-0.12, 0.37, 0.05, 0.32, 'putty')),
        ((0, 0, 0, 0.62, 'cork'), (0.02, 0.5, -0.02, 0.4, 'mustard')),
        ((-0.22, 0, -0.16, 0.38, 'putty'), (0.2, 0, -0.12, 0.42, 'cork'), (0.02, 0, 0.26, 0.32, 'tomato'), (0, 0.33, -0.14, 0.34, 'cork')),
        ((-0.2, 0, 0, 0.44, 'cork'), (0.24, 0, 0.06, 0.4, 'cork'), (0, 0.35, 0.02, 0.42, 'putty'), (0.02, 0.69, 0.02, 0.24, 'petrol')),
    )
    for x, y, z, s, c in sets[n % 4]:
        _parcel(m, (x, y, z), s, c, r.uniform(-12, 12))


def parcel(c, s, hgt, d):
    def make():
        m = Model('parcel')
        _parcel(m, (0, 0, 0), s, c, 0, d, hgt)
        return m
    return make


@prop
def roll_cage(m, w, h, o):
    """A cage on wheels, full of whatever the machine could not read."""
    n = int(o.get('n', 0))
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.055, 0.04, at=(sx * 0.32, 0.055, sz * 0.28), c='rubber', s='matte', seg=12, r=(0, 0, 90))
            m.cyl(0.018, 1.32, at=(sx * 0.38, 0.1, sz * 0.33), c='steel', s='metal', seg=8)
    m.box(0.8, 0.05, 0.7, at=(0, 0.1, 0), c='petrol', s='gloss', b=0.012)
    for y in (0.4, 0.7, 1.0, 1.3, 1.41):
        for sx in (-1, 1):
            m.box(0.014, 0.014, 0.66, at=(sx * 0.38, y, 0), c='steel', s='metal', b=0.003)
        m.box(0.76, 0.014, 0.014, at=(0, y, -0.33), c='steel', s='metal', b=0.003)
    for i in range(5):
        m.box(0.012, 1.3, 0.012, at=(-0.26 + i * 0.13, 0.12, -0.33), c='steel', s='metal', b=0.003)
    m.box(0.3, 0.14, 0.016, at=(0, 1.18, 0.33 if n == 9 else -0.31), c='mustard', s='gloss', b=0.004)
    r = rnd(o, 'rc')
    heap = (((-0.15, 0.4, 'cork'), (0.19, 0.3, 'putty')), ((-0.1, 0.36, 'putty'), (0.2, 0.28, 'mustard')), ((0, 0.46, 'cork'),), ((0.1, 0.3, 'tomato'),))
    y = 0.15
    for row in heap[:max(1, 4 - n)]:
        t = 0
        for x, s, c in row:
            _parcel(m, (x, y, r.uniform(-0.05, 0.08)), s, c, r.uniform(-8, 8))
            t = max(t, s * 0.8)
        y += t


@prop
def conveyor(m, w, h, o):
    """A belt in the floor. The arrows on it are drawn by the game, because it can turn round."""
    W = w - 0.04
    m.box(W, 0.02, 0.88, c='soot', s='matte', b=0.004)
    for sz in (-1, 1):
        m.box(W, 0.075, 0.075, at=(0, 0, sz * 0.465), c='mustard', s='gloss', b=0.012)
        for i in range(int(w * 2)):
            m.cyl(0.014, 0.012, at=(-W / 2 + (i + 0.5) * W / (w * 2), 0.036, sz * 0.503), c='ink', s='metal', seg=8, r=(90, 0, 0))
    for sx in (-1, 1):
        m.cyl(0.032, 0.88, at=(sx * (W / 2 - 0.02), 0.012, -0.44), c='chrome', s='metal', seg=12, r=(90, 0, 0))


@prop
def sorter(m, w, h, o):
    """The sorting machine: parcels go in on one side and come out on the other, hardly ever the same ones."""
    W = w - 0.1
    for sx in (-1, 1):
        x = sx * (W / 2 - 0.42)
        m.box(0.84, 1.28, 0.86, at=(x, 0.06, 0), c='petrol', s='gloss', b=0.04)
        m.box(0.88, 0.08, 0.9, at=(x, 0, 0), c='ink', s='matte', b=0.01)
        m.box(0.88, 0.05, 0.9, at=(x, 1.32, 0), c='brass', s='metal', b=0.014)
        # the mouth
        m.box(0.02, 0.5, 0.62, at=(x - sx * 0.42, 0.6, 0), c='ink', s='matte', b=0.004)
        for k in range(5):
            m.box(0.012, 0.46, 0.1, at=(x - sx * 0.435, 0.63, -0.24 + k * 0.12), c='tomato', s='fabric', b=0.003)
    m.box(W - 1.6, 0.1, 0.62, at=(0, 0.5, 0), c='soot', s='matte', b=0.012)
    for sz in (-1, 1):
        m.box(W - 1.6, 0.06, 0.04, at=(0, 0.56, sz * 0.32), c='chrome', s='metal', b=0.01)
    for x in (-0.7, 0, 0.7):
        m.box(0.08, 0.5, 0.5, at=(x, 0, 0), c='steel', s='metal', b=0.012)
    # an arch that reads the label
    for sz in (-1, 1):
        m.box(0.14, 0.86, 0.08, at=(0, 0.5, sz * 0.4), c='chalk', s='gloss', b=0.02)
    m.box(0.2, 0.18, 0.92, at=(0, 1.3, 0), c='chalk', s='gloss', b=0.04)
    m.box(0.12, 0.012, 0.5, at=(0, 1.29, 0), c='g_red', s='lamp', b=0.003)
    # panel with buttons and a dial
    x = -W / 2 + 0.42
    m.box(0.6, 0.34, 0.02, at=(x, 0.82, 0.435), c='chalk', s='gloss', b=0.008)
    for i in range(6):
        m.cyl(0.028, 0.02, at=(x - 0.2 + (i % 3) * 0.1, 0.92 + (i // 3) * 0.1, 0.45), c=('tomato', 'mustard', 'pine')[i % 3], s='gloss', seg=10, r=(90, 0, 0))
    m.cyl(0.1, 0.015, at=(x + 0.17, 0.99, 0.447), c='ink', s='gloss', seg=18, r=(90, 0, 0))
    x = W / 2 - 0.42
    for i, t in enumerate('ABC'):
        m.box(0.2, 0.24, 0.02, at=(x - 0.24 + i * 0.24, 0.3, 0.435), c='ink', s='matte', b=0.004)
        m.text(t, 0.13, at=(x - 0.24 + i * 0.24, 0.62, 0.436), c='mustard')


# ------------------------------------------------------------------ the waiting room
@prop
def fish_tank(m, w, h, o):
    """The only one here who is never called in."""
    m.box(0.86, 0.5, 0.5, c='walnut', s='wood', b=0.02)
    m.box(0.36, 0.36, 0.012, at=(-0.2, 0.07, 0.25), c='walnut_d', s='wood', b=0.006)
    m.box(0.36, 0.36, 0.012, at=(0.2, 0.07, 0.25), c='walnut_d', s='wood', b=0.006)
    m.box(0.82, 0.05, 0.46, at=(0, 0.5, 0), c='ink', s='gloss', b=0.01)
    m.box(0.78, 0.06, 0.42, at=(0, 0.55, 0), c='cork', s='matte', b=0.01)
    m.box(0.78, 0.3, 0.02, at=(0, 0.6, -0.2), c='sky_d', s='gloss', b=0.004)
    for x, z, k in ((-0.26, -0.08, 0.2), (0.28, -0.1, 0.26), (0.1, -0.12, 0.16)):
        for i in range(5):
            leaf(m, (x, 0.6, z), i * 72, k, 0.035, 0.3, 'leaf_l', 1.6)
    for x, y, z, c, ry in ((-0.08, 0.78, 0.06, 'orange', 20), (0.17, 0.72, 0.04, 'mustard', 200), (-0.27, 0.71, 0.1, 'orange', -30)):
        with m.at(x, y, z, r=(0, ry, 0)):
            m.ball(0.055, 0.034, 0.022, c=c, s='gloss', seg=10, rings=6)
            m.slab([(-0.045, 0), (-0.1, 0.035), (-0.1, -0.035)], 0.01, at=(0, 0.033, -0.005), c=c, s='gloss', r=(90, 0, 0))
    m.box(0.8, 0.34, 0.44, at=(0, 0.56, 0), c='glass', s='glass', b=0.01)
    m.box(0.84, 0.05, 0.48, at=(0, 0.9, 0), c='ink', s='gloss', b=0.012)
    m.light((0, 0.98, 0.3), 5, 'g_blue', 0.1)


# ------------------------------------------------------------------ release night
@prop
def sensor_lamp(m, w, h, o):
    """A lamp with an eye. The light itself is drawn by the game: it only burns for company."""
    m.lathe([(0, 0), (0.2, 0), (0.2, 0.02), (0.05, 0.05), (0, 0.05)], c='ink', s='metal', seg=22)
    m.cyl(0.022, 1.5, at=(0, 0.04, 0), c='brass', s='metal', seg=10)
    m.lathe([(0.28, 0), (0.26, 0.03), (0.09, 0.2), (0.05, 0.22), (0, 0.22)], at=(0, 1.44, 0), c='tomato', s='gloss', seg=26)
    m.lathe([(0, 0.03), (0.26, 0.02)], at=(0, 1.44, 0), c='chalk', s='matte', seg=26)
    m.ball(0.09, at=(0, 1.36, 0), c='chalk', s='gloss', seg=14, rings=9)
    m.pad(0.13, 0.12, 0.1, at=(0, 0.98, 0.03), c='chalk', b=0.03, n=2)
    m.ball(0.036, at=(0, 1.0, 0.08), c='ink', s='gloss', seg=10, rings=7)


# ------------------------------------------------------------------ the top floor
@prop
def ring_edge(m, w, h, o):
    """The gap in the floor on both sides of the ring."""
    for r0, r1 in ((6.84, 6.98), (4.8, 4.92)):
        m.lathe([(r1, 0), (r1, 0.012), (r0, 0.012), (r0, 0)], c='brass', s='metal', seg=128)


def skyring():
    """Four metres of parquet that goes round, with a mark at every table."""
    m = Model('skyring')
    n = 96
    for i in range(n):
        a0, a1 = (2 * math.pi * (i + k) / n for k in (0, 1))
        c = ('oak', 'cork', 'walnut')[(i * 7) % 3] if i % 2 else 'oak'
        p = [(math.cos(a) * r, 0.02, math.sin(a) * r) for a, r in ((a0, 4.92), (a1, 4.92), (a1, 6.84), (a0, 6.84))]
        m.quad(*p, c=c, s='wood')
    for r0, r1 in ((4.92, 5.02), (6.74, 6.84)):
        m.lathe([(r1, 0.021), (r0, 0.021)], c='tomato_d', s='fabric', seg=96)
    for i in range(24):
        with m.at(0, 0, 0, r=(0, i * 15, 0)):
            m.slab([(5.8, -0.1), (5.96, 0.1), (5.8, 0.1), (5.64, -0.1)], 0.004, at=(0, 0.021, 0), c='brass', s='metal')
    return m


@prop
def sky_bar(m, w, h, o):
    """A long bar along the glass, with the bottles lit from below."""
    W, D = w - 0.1, h
    m.box(W, 0.62, 0.52, at=(0, 0, 0.42), c='tomato_d', s='gloss', b=0.03)
    n = round(W * 3)
    for i in range(n):
        m.cyl(0.05, 0.54, at=(-W / 2 + W * (i + 0.5) / n, 0.04, 0.68), c='tomato', s='gloss', seg=8)
    m.box(W + 0.08, 0.05, 0.68, at=(0, 0.62, 0.46), c='walnut', s='wood', b=0.018)
    m.box(W + 0.1, 0.02, 0.03, at=(0, 0.635, 0.81), c='brass', s='metal', b=0.006)
    m.tube([(-W / 2, 0.16, 0.82), (W / 2, 0.16, 0.82)], 0.018, 'brass', 'metal', seg=8)
    # the back wall of glass shelves
    m.box(W, 0.42, 0.34, at=(0, 0, -0.76), c='walnut', s='wood', b=0.02)
    for y in (0.44, 0.76):
        m.box(W - 0.1, 0.02, 0.3, at=(0, y, -0.76), c='brass', s='metal', b=0.004)
        m.box(W - 0.1, 0.012, 0.02, at=(0, y + 0.02, -0.62), c='g_warm', s='lamp', b=0.003)
    for sx in (-1, 1):
        m.box(0.05, 0.72, 0.34, at=(sx * (W / 2 - 0.03), 0.42, -0.76), c='brass', s='metal', b=0.01)
    r = rnd(o, 'sb')
    for y in (0.46, 0.78):
        k = int(W * 5)
        for i in range(k):
            if r.random() < 0.8:
                bottle(m, (-W / 2 + 0.15 + (W - 0.3) * (i + 0.5) / k, y, -0.76 + r.uniform(-0.06, 0.06)), r.choice(['pine', 'coffee', 'petrol', 'mustard', 'tomato', 'chalk']), r.uniform(0.2, 0.28), 0.032)
    for x in (-W * 0.36, -W * 0.1, W * 0.17, W * 0.4):
        cup(m, (x, 0.67, 0.5), 0.045, 'chalk')
        plate(m, (x + 0.22, 0.67, 0.42), 0.08, 'chalk', 'olive')
    for x in (-W * 0.3, 0, W * 0.3):
        m.light((x, 1.0, -0.3), 14, 'g_amber', 0.2)


@prop
def dinner_table(m, w, h, o):
    """A table for two, a candle, and a view."""
    m.lathe([(0, 0), (0.3, 0), (0.3, 0.02), (0.06, 0.06), (0.05, 0.44), (0, 0.44)], c='brass', s='metal', seg=22)
    m.lathe([(0, 0.44), (0.66, 0.44), (0.68, 0.3), (0.7, 0.3), (0.67, 0.47), (0, 0.475)], c='chalk', s='fabric', seg=36)
    for a, c in ((35, 'tomato'), (215, 'tomato')):
        with m.at(0, 0, 0, r=(0, a, 0)):
            plate(m, (0, 0.476, 0.4), 0.13, 'chalk')
            m.ball(0.05, 0.035, 0.05, at=(0, 0.49, 0.4), c='orange', s='matte', seg=8, rings=5)
            m.box(0.012, 0.006, 0.16, at=(0.17, 0.476, 0.4), c='chrome', s='metal', b=0.002)
            m.box(0.012, 0.006, 0.16, at=(-0.17, 0.476, 0.4), c='chrome', s='metal', b=0.002)
            m.lathe([(0, 0), (0.03, 0), (0.006, 0.01), (0.006, 0.08), (0.035, 0.12), (0.03, 0.17), (0, 0.13)], at=(0.2, 0.476, 0.24), c='sky', s='gloss', seg=10)
            with m.at(0, 0, 0.86, r=(0, 180, 0)):
                shell_chair(m, c)
    m.cyl(0.05, 0.02, at=(0, 0.476, 0), c='brass', s='metal', seg=14)
    m.cyl(0.018, 0.16, at=(0, 0.49, 0), c='chalk', s='matte', seg=8)
    m.ball(0.018, 0.034, 0.018, at=(0, 0.655, 0), c='g_amber', s='lamp', seg=8, rings=6)
    m.light((0, 0.86, 0), 9, 'g_warm', 0.08)


# ------------------------------------------------------------------ the title: your desk, as big as a building
@prop
def desk_edge(m, w, h, o):
    """Walnut all round a sheet of felt. Reaches far enough to fill any screen."""
    with m.at(w / 2, 0, h / 2):
        m.box(w + 60, 0.3, h + 50, at=(0, -0.36, -6), c='walnut_d', s='wood', b=0.05, sub=1.6)
        m.light((-3.5, 7, -7), 900, 'g_warm', 0.8)
        for x0, x1, z0, z1 in ((-w / 2 - 0.5, w / 2 + 0.5, -h / 2 - 0.5, -h / 2), (-w / 2 - 0.5, w / 2 + 0.5, h / 2, h / 2 + 0.5), (-w / 2 - 0.5, -w / 2, -h / 2, h / 2), (w / 2, w / 2 + 0.5, -h / 2, h / 2)):
            m.box(x1 - x0, 0.1, z1 - z0, at=((x0 + x1) / 2, -0.06, (z0 + z1) / 2), c='leather', s='matte', b=0.03, sub=0.8)


def _sheet(w, h, r=0.12, n=5):
    out = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            out.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    return out


@prop
def keycap(m, w, h, o):
    """A key you can walk round. Skirt, a dished top, and the word pressed into it."""
    c, ink = o.get('c', 'bone'), o.get('ink', 'ink')
    side = {'bone': 'putty_d', 'tomato': 'tomato_d', 'petrol': 'petrol_d'}[c]
    m.box(w - 0.04, 0.16, h - 0.04, c='ink', s='matte', b=0.05, sub=1)
    m.box(w - 0.14, 0.56, h - 0.14, at=(0, 0.14, 0), c=side, s='gloss', b=0.12, taper=((w - 0.62) / (w - 0.14), (h - 0.62) / (h - 0.14)), sub=0.8)
    m.slab(_sheet(w - 0.5, h - 0.5, 0.26, 7), 0.16, at=(0, 0.68, -0.04), c=c, s='gloss', b=0.05)
    m.text(str(o['text']), 1.72, at=(0, 0.846, 0.56), c=ink, s='gloss', depth=0.02, r=(-90, 0, 0))


@prop
def in_tray(m, w, h, o):
    """Where everybody comes from. Two trays on brass legs, the lower one empty for now."""
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.05, 2.0, at=(sx * (w / 2 - 0.12), 0, sz * (h / 2 - 0.12)), c='brass', s='metal', seg=12)
            m.ball(0.075, at=(sx * (w / 2 - 0.12), 1.98, sz * (h / 2 - 0.12)), c='brass', s='metal', seg=12, rings=8)
    y = 1.4
    m.box(w - 0.1, 0.07, h - 0.1, at=(0, y, 0), c='walnut', s='wood', b=0.02)
    for sx in (-1, 1):
        m.box(0.07, 0.34, h - 0.1, at=(sx * (w / 2 - 0.08), y, 0), c='walnut', s='wood', b=0.02)
    m.box(w - 0.1, 0.34, 0.07, at=(0, y, -h / 2 + 0.08), c='walnut', s='wood', b=0.02)
    r = rnd(o, 'it')
    for i in range(9):
        m.box(w - 0.6, 0.03, h - 0.5, at=(r.uniform(-0.08, 0.08), y + 0.07 + i * 0.032, r.uniform(-0.06, 0.1)), c=('paper', 'chalk', 'paper', 'pink', 'chalk', 'mustard')[i % 6], s='paper', b=0.004, r=(0, r.uniform(-5, 5), 0))
    m.box(1.0, 0.2, 0.03, at=(0, y + 0.02, h / 2 - 0.03), c='brass', s='metal', b=0.01)
    m.text('IN', 0.15, at=(0, y + 0.06, h / 2 - 0.012), c='ink')


@prop
def giant_mug(m, w, h, o):
    m.lathe([(0, 0), (1.12, 0), (1.16, 0.05), (1.08, 0.08), (0, 0.08)], c='cork', s='matte', seg=48)
    m.lathe([(0, 0.08), (0.78, 0.08), (0.84, 0.14), (0.88, 1.7), (0.85, 1.74), (0.8, 1.7), (0.78, 1.42), (0, 1.42)], c='tomato', s='gloss', seg=56)
    m.lathe([(0.785, 1.44), (0, 1.44)], c='coffee', s='gloss', seg=48)
    m.lathe([(0.62, 1.443), (0.56, 1.447), (0.5, 1.443)], c='oak', s='matte', seg=40)
    m.tube([(0.3, 1.42, 0.8), (0.42, 1.4, 1.16), (0.4, 0.95, 1.36), (0.32, 0.5, 1.1), (0.28, 0.46, 0.8)], 0.11, 'tomato', 'gloss', seg=12, smooth=5)


@prop
def giant_pencil(m, w, h, o):
    L = w - 0.4
    with m.at(0, 0.24, 0.1, r=(0, 2.5, 0)):
        with m.at(-L / 2, 0, 0, r=(0, 0, -90)):
            m.lathe([(0, 0), (0.21, 0), (0.23, 0.06), (0.23, 0.5), (0, 0.5)], c='pink', s='matte', seg=18)
            m.lathe([(0.235, 0.48), (0.25, 0.5), (0.235, 0.6), (0.25, 0.7), (0.235, 0.86)], c='brass', s='metal', seg=20)
            m.lathe([(0.23, 0.84), (0.23, L - 0.9)], c='mustard', s='gloss', seg=6)
            m.lathe([(0.23, L - 0.9), (0.08, L - 0.3)], c='oak', s='wood', seg=12)
            m.lathe([(0.08, L - 0.3), (0, L)], c='ink', s='matte', seg=12)


@prop
def giant_clip(m, w, h, o):
    pts = [(-0.3, 0.06, 0.9), (-0.3, 0.06, -0.8), (0, 0.06, -1.15), (0.34, 0.06, -0.8), (0.34, 0.06, 0.9), (0.08, 0.06, 1.2), (-0.14, 0.06, 0.95), (-0.14, 0.06, -0.55), (0.02, 0.1, -0.78), (0.18, 0.1, -0.55), (0.18, 0.1, 0.6)]
    with m.at(0, 0, 0, r=(0, 24, 0)):
        m.tube(pts, 0.05, 'chrome', 'metal', seg=10, smooth=5)


@prop
def giant_note(m, w, h, o):
    with m.at(0.1, 0, -0.5, r=(0, -7, 0)):
        for i in range(4):
            m.box(2.2, 0.04, 1.6, at=(0.02 * i, 0.04 * i, 0), c='mustard' if i < 3 else 'orange', s='paper', b=0.008)
        m.text('back in', 0.36, at=(0.06, 0.165, -0.12), c='ink', depth=0.004, r=(-90, 0, 0))
        m.text('5 min', 0.46, at=(0.06, 0.165, 0.44), c='ink', depth=0.004, r=(-90, 0, 0))


def set_():
    """The little stage of the demos on the cards: a slab of office, 6 by 3 tiles, with a walkway over it."""
    m = Model('set')
    W, D, r = 6.3, 3.0, 0.3
    ring = []
    for cx, cz, a0 in ((W / 2 - r, D / 2 - r, 0), (-W / 2 + r, D / 2 - r, 90), (-W / 2 + r, -D / 2 + r, 180), (W / 2 - r, -D / 2 + r, 270)):
        for i in range(9):
            a = math.radians(a0 + i * 90 / 8)
            ring.append((cx + math.cos(a) * r, cz + math.sin(a) * r))
    m.slab(ring, 0.3, at=(0, -0.36, 0), c='walnut', s='wood', b=0.03)
    m.slab([(x * 0.985, z * 0.97) for x, z in ring], 0.05, at=(0, -0.06, 0), c='mint', s='fabric', b=0.01)
    # the walkway
    m.box(W * 0.985, 0.012, 1.22, at=(0, -0.012, 0.0), c='chalk', s='fabric', b=0.004)
    m.box(W * 0.985, 0.014, 1.06, at=(0, -0.011, 0.0), c='mustard', s='fabric', b=0.004)
    return m


MOVERS = {'set': set_, 'liftstep': liftstep, 'outoforder': outoforder, 'halldoor': halldoor, 'skyring': skyring,
          'parcel0': parcel('cork', 0.36, 0.26, 0.34), 'parcel1': parcel('putty', 0.28, 0.2, 0.4), 'parcel2': parcel('mustard', 0.3, 0.3, 0.3)}
