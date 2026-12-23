"""What every tower has in common.

A tower stands on a piece of desk: a walnut top with rounded corners on a dark foot. The band around
it says what kind it is (petrol: a message or a sound, tomato: something you can hold, mustard: a
helper), and the brass pips on the front edge say which model of the catalogue it is. On top of that
stands one thing from the office, and it fills the desk. Every model is another thing, never the
last one with something stuck to it.

A model is a function (m, v) with v one of 1, 2, a3, a4, a5, b3, b4, b5. y = 0 is the desk top, +z is
the front, and the desk runs from -0.42 to 0.42.
"""
import math
from kit import Model, T, mix

STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX = 0, 16, 17, 18, 19, 20, 21, 22, 23
# the same but on top of an aiming head
A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX = 24, 25, 26, 27, 28
# 35 hinges up on a shot (on an aiming head), 37 fills up from the bottom
FLICK, LEVEL = 35, 37
# 40 jumps up as high as its pivot and drops, 41 stays behind when the rest rolls off
SLAM, STAY = 40, 41

C, Si = lambda a: math.cos(math.radians(a)), lambda a: math.sin(math.radians(a))
FWD = (90, 0, 0)  # turns a cylinder that stands up into one that points forward
SIDE = (0, 0, -90)  # and into one that points right

GOLD = '#c98f35'
NOTE = '#f4d455'
SIGNAL = '#f2b01e'
CREAM = 'bone'
CLASS = {'d': 'petrol', 'p': 'tomato', 'h': 'mustard'}
TOP = 0.092


def base(m, lv, cls):
    w = 0.94 if lv == 5 else 0.88
    m.pad(w - 0.06, 0.05, w - 0.06, c='soot', b=0.025, n=2)
    m.pad(w, 0.05, w, at=(0, 0.026, 0), c=CLASS[cls], b=0.024, n=2)
    if lv == 5:
        m.pad(w + 0.012, 0.014, w + 0.012, at=(0, 0.044, 0), c=GOLD, s='metal', b=0.006, n=1)
    m.pad(w - 0.1, 0.03, w - 0.1, at=(0, TOP - 0.03, 0), c='walnut', s='wood', b=0.014, n=2)
    for i in range(lv):
        x = (i - (lv - 1) / 2) * 0.115
        m.pad(0.085, 0.034, 0.05, at=(x, 0.05, w / 2 - 0.016), c='#e8b04a', s='metal', b=0.012, n=1)
    if lv == 5:
        for x in (-1, 1):
            for z in (-1, 1):
                m.cyl(0.05, 0.02, at=(x * (w / 2 - 0.075), TOP - 0.004, z * (w / 2 - 0.075)), c=GOLD, s='metal', seg=14, b=0.008)


def start(k, v, cls, stay=False):
    m = Model(f'{k}.{v}')
    lv = int(v[-1])
    if stay:
        with m.part('desk', (0, 0, 0), STAY):
            base(m, lv, cls)
    else:
        base(m, lv, cls)
    m.push(T(0, TOP, 0))
    return m


def part(m, name, pivot=(0, 0, 0), anim=STILL):
    """A piece that moves around a point in the place where you are working now."""
    if anim in (SLAM, STAY):
        return m.part(name, pivot, anim)
    p = m.stack[-1] @ [*pivot, 1.0]
    return m.part(name, tuple(p[:3]), anim)


# ------------------------------------------------------------------ bits and pieces
def paper_ball(m, r, at, c='chalk', turn=0):
    m.ball(r, r * 0.92, r * 0.96, at=at, c=c, s='paper', seg=7, rings=5, r=(turn, turn * 1.7, 20))


def sheet(m, w, h, at, r=None, c='chalk', lines=3, ink='slate', head=None):
    """A piece of paper lying flat, with something written on it."""
    with m.at(*at, r=r):
        m.box(w, 0.006, h, c=c, s='paper', b=0.002)
        if head:
            m.box(w * 0.72, 0.003, h * 0.14, at=(0, 0.0055, -h * 0.34), c=head, s='paper', b=0.001)
        for i in range(lines):
            z = -h * (0.14 if head else 0.3) + i * h * (0.52 if head else 0.62) / max(1, lines - 1)
            m.box(w * (0.72 if i % 3 != 2 else 0.45), 0.002, h * 0.035, at=(0 if i % 3 != 2 else -w * 0.135, 0.0055, z), c=ink, s='matte', b=0.0005)


def upright(m, w, h, at, r=None, c='chalk', d=0.012):
    """A card that stands up, front to +z."""
    m.box(w, h, d, at=at, c=c, s='paper', b=0.003, r=r)


def knob(m, r, at, c='chrome', d=0.03, ax=FWD, mark='ink'):
    m.cyl(r, d, at=at, c=c, s='metal' if c in ('chrome', 'brass', GOLD, 'steel') else 'gloss', seg=16, r=ax, b=r * 0.25)
    if mark and ax == FWD:
        m.box(r * 0.22, r * 0.8, 0.004, at=(at[0], at[1] + r * 0.05, at[2] + d), c=mark, s='matte', b=0.001)


def feet(m, w, d, r=0.03, h=0.02):
    for x in (-w, w):
        for z in (-d, d):
            m.cyl(r, h, at=(x, 0, z), c='rubber', s='matte', seg=8, b=0.005)


def cone(m, r, at, c='ink', ring='chrome', deep=0.4):
    """A loudspeaker cone that looks forward."""
    x, y, z = at
    m.cyl(r, 0.02, at=(x, y, z), c=ring, s='metal' if ring in ('chrome', GOLD) else 'gloss', seg=22, r=FWD, b=0.008)
    m.cyl(r * 0.84, 0.01, at=(x, y, z + 0.014), c=c, s='matte', seg=20, r=FWD, b=0.003)
    m.ball(r * 0.34, r * 0.34, r * 0.22, at=(x, y, z + 0.024), c='slate', s='gloss', seg=12, rings=8)


def cord(m, pts, c='ink', r=0.012, smooth=4):
    m.tube(pts, r, c, 'gloss', seg=6, smooth=smooth)


def curl(m, a, b, turns, r=0.03, thick=0.009, c='ink', sag=0.0):
    """A curly cord from a to b."""
    n = turns * 7
    pts = []
    for i in range(n + 1):
        t = i / n
        ph = t * turns * 360
        pts.append((a[0] + (b[0] - a[0]) * t + r * C(ph), a[1] + (b[1] - a[1]) * t - sag * math.sin(t * math.pi) + r * Si(ph), a[2] + (b[2] - a[2]) * t))
    m.tube(pts, thick, c, 'gloss', seg=5)


def crt(m, w, h, d, at=(0, 0, 0), c='putty', glow='g_screen', r=None, bezel='ink'):
    """A tube screen: a rounded box with a bulging window."""
    with m.at(*at, r=r):
        m.pad(w, h, d * 0.62, at=(0, 0, d * 0.19), c=c, b=0.05, n=3)
        m.pad(w * 0.78, h * 0.76, d * 0.5, at=(0, h * 0.1, -d * 0.22), c=c, b=0.05, n=2)
        m.pad(w * 0.8, h * 0.74, 0.04, at=(0, h * 0.14, d * 0.48), c=bezel, b=0.03, n=2)
        m.pad(w * 0.7, h * 0.62, 0.04, at=(0, h * 0.2, d * 0.49), c=glow, s='screen', b=0.03, n=3, puff=0.014)


def keyboard(m, cols, rows, w, d, at, r=None, palette=('bone', 'bone', 'putty', 'tomato'), body='putty_d'):
    with m.at(*at, r=r):
        m.pad(w + 0.05, 0.035, d + 0.045, c=body, b=0.015, n=2)
        kw, kd = w / cols, d / rows
        for i in range(cols):
            for j in range(rows):
                m.box(kw * 0.8, 0.024, kd * 0.8, at=(-w / 2 + kw * (i + 0.5), 0.032, -d / 2 + kd * (j + 0.5)), c=palette[(i * 3 + j * 5 + i * j) % len(palette)], b=0.005, taper=(0.82, 0.82))


def reel(m, name, r, at, c='chrome', spin=SPINZ):
    x, y, z = at
    with part(m, name, (x, y, z), spin):
        m.cyl(r, 0.018, at=at, c='walnut_d', seg=22, r=FWD, b=0.004)
        m.cyl(r * 0.98, 0.006, at=(x, y, z + 0.018), c=c, s='metal', seg=22, r=FWD, b=0.002)
        for i in range(3):
            m.cyl(r * 0.24, 0.004, at=(x + r * 0.56 * C(i * 120 + 30), y + r * 0.56 * Si(i * 120 + 30), z + 0.024), c='ink', s='matte', seg=10, r=FWD, b=0.001)
        m.cyl(r * 0.2, 0.012, at=(x, y, z + 0.022), c='tomato', seg=12, r=FWD, b=0.003)


def wheel(m, r, w, at, c='rubber', hub='chrome'):
    x, y, z = at
    m.cyl(r, w, at=(x - w / 2, y, z), c=c, s='matte', seg=14, r=SIDE, b=r * 0.25)
    m.cyl(r * 0.5, w + 0.012, at=(x - w / 2 - 0.006, y, z), c=hub, s='metal', seg=12, r=SIDE, b=0.004)


def awning(m, w, d, at, c='tomato', n=7, drop=0.09):
    """A striped shade over a counter."""
    x, y, z = at
    sw = w / n
    for i in range(n):
        cc = c if i % 2 == 0 else 'chalk'
        xx = x - w / 2 + sw * (i + 0.5)
        m.box(sw * 1.0, 0.018, d, at=(xx, y, z), c=cc, s='fabric', b=0.002, r=(14, 0, 0))
        m.cyl(sw * 0.5, 0.014, at=(xx, y - drop * 0.42 - d * 0.12, z + d * 0.485), c=cc, s='fabric', seg=12, r=FWD, b=0.002)
        m.box(sw, drop * 0.5, 0.014, at=(xx, y - drop * 0.42 - d * 0.12, z + d * 0.485 + 0.007), c=cc, s='fabric', b=0.002)
