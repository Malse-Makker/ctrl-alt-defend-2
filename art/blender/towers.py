"""Towers: things from the office, as if they were made in 1974 and never replaced.

Every tower is one model with pieces that come and go with its upgrades. `show` says when:
a, b and c are the tiers of the three paths, max is the highest of them. Tier 1 and 2 add
something at a fixed spot, tier 3 puts a new thing on top, tier 4 a bigger one. The game repaints
'@trim' at tier 3 and '@hull' at tier 4 in the colour of the leading path.

A tower's front is +z. Anim: AIM turns to the target, KICK also recoils, SPIN and friends just move.
"""
import math
from kit import Model, mix

STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX = 0, 16, 17, 18, 19, 20, 21, 22, 23
# the same but on top of an aiming head
A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX = 24, 25, 26, 27, 28
# 34 turns the other way round x, 35 hinges up on a shot (on an aiming head)
SPINBACK, FLICK = 34, 35
# 38 slides out as far as the drawer is open, 39 stretches along. Their pivot is a direction (x, _, z).
SLIDE, STRETCH = 38, 39

C, Si = lambda a: math.cos(math.radians(a)), lambda a: math.sin(math.radians(a))
FWD = (90, 0, 0)  # turns a cylinder that stands up into one that points forward
SIDE = (0, 0, -90)  # and into one that points right


def foot(m, r=0.33, h=0.055, c='soot'):
    m.lathe([(0, 0), (r, 0), (r, 0), (r, h * 0.55), (r - 0.02, h), (r - 0.02, h), (0, h)], c=c, s='gloss', seg=28)
    m.ring(r - 0.045, 0.008, at=(0, h, 0), c='@trim:brass', s='metal', seg=28, tseg=5)


def keys(m, cols, rows, w, d, at, r, palette, h=0.03):
    """A small keyboard: rows of keycaps on a slope."""
    kw, kd = w / cols, d / rows
    with m.at(*at, r=r):
        for i in range(cols):
            for j in range(rows):
                c = palette[(i * 3 + j * 5 + i * j) % len(palette)]
                m.box(kw * 0.8, h, kd * 0.8, at=(-w / 2 + kw * (i + 0.5), 0, -d / 2 + kd * (j + 0.5)), c=c, s='gloss', b=0.006, taper=(0.8, 0.8))


def envelope(m, w=0.2, h=0.13, c='chalk', at=(0, 0, 0), r=None):
    with m.at(*at, r=r):
        m.box(w, h, 0.014, c=c, s='paper', b=0.004)
        m.tube([(-w / 2 + 0.01, h - 0.012, 0.009), (0, h * 0.42, 0.012), (w / 2 - 0.01, h - 0.012, 0.009)], 0.0045, mix(c, 'ink', 0.35), 'matte', seg=4, caps=False)


def screen(m, w, h, at, r=None, c='g_screen', bezel='ink'):
    with m.at(*at, r=r):
        m.pad(w + 0.05, h + 0.05, 0.05, at=(0, -0.025, 0), c=bezel, s='gloss', b=0.024, n=2)
        m.pad(w, h, 0.04, at=(0, 0, 0.02), c=c, s='screen', b=0.02, n=3, puff=0.012)


def cup(m, at, r=0.05, c='chalk'):
    x, y, z = at
    m.lathe([(0, 0), (r * 0.6, 0), (r * 0.65, 0.004), (r, r * 1.25), (r, r * 1.25), (r * 0.88, r * 1.25), (r * 0.8, r * 1.1), (0, r * 1.1)], at=at, c=c, s='gloss', seg=12)
    m.tube([(x + r * 0.85, y + r * 1.0, z), (x + r * 1.5, y + r * 0.95, z), (x + r * 1.4, y + r * 0.45, z), (x + r * 0.75, y + r * 0.35, z)], r * 0.13, c, 'gloss', seg=5, smooth=2)


def paper_cup(m, at, k=1.0, c='tomato', lid=True):
    with m.at(*at, s=k):
        m.lathe([(0, 0), (0.036, 0), (0.05, 0.11), (0.046, 0.11), (0, 0.09)], c='chalk', s='paper', seg=14)
        m.lathe([(0.0405, 0.03), (0.0415, 0.03), (0.0475, 0.075), (0.046, 0.076)], c=c, s='paper', seg=14)
        if lid:
            m.lathe([(0, 0.108), (0.053, 0.108), (0.053, 0.12), (0.042, 0.13), (0, 0.13)], c='walnut_d', seg=14)


def coins(m, at, n, r=0.036, c='brass'):
    x, y, z = at
    for i in range(n):
        m.cyl(r, 0.014, at=(x + 0.004 * (i % 3), y + i * 0.0145, z - 0.003 * (i % 2)), c=c, s='metal', seg=14, b=0.003)


def beans(m, w, d, at, n=16, c='coffee'):
    for i in range(n):
        x, z = ((i * 0.618) % 1 - 0.5) * w, ((i * 0.7549 + 0.2) % 1 - 0.5) * d
        m.ball(0.026, 0.016, 0.018, at=(at[0] + x, at[1] + 0.008 * (i % 3), at[2] + z), c=c, s='gloss', seg=7, rings=5, r=(0, i * 47, 0))


# ------------------------------------------------------------------ Coffee Machine
def coffee():
    m = Model('coffee')
    m.pad(0.66, 0.07, 0.56, c='soot', b=0.03, n=2)
    for x in (-0.26, 0.26):
        for z in (-0.2, 0.2):
            m.cyl(0.04, 0.03, at=(x, -0.005, z), c='rubber', s='matte', seg=8)
    with m.part('body', (0, 0.06, 0), BOB):
        m.pad(0.56, 0.6, 0.26, at=(0, 0.07, -0.13), c='@hull:tomato', b=0.07, n=3)
        m.pad(0.6, 0.19, 0.48, at=(0, 0.5, -0.02), c='@hull:tomato', b=0.07, n=3)
        m.box(0.605, 0.022, 0.485, at=(0, 0.52, -0.02), c='chrome', s='metal', b=0.008)
        m.pad(0.5, 0.05, 0.38, at=(0, 0.68, -0.03), c='chrome', s='metal', b=0.02, n=2)
        for i in range(5):
            m.box(0.42, 0.012, 0.02, at=(0, 0.728, -0.15 + i * 0.06), c='ink', s='matte', b=0.004)
        # pressure gauge and buttons
        m.cyl(0.062, 0.03, at=(-0.17, 0.605, 0.215), c='@trim:brass', s='metal', seg=18, r=FWD)
        m.cyl(0.05, 0.006, at=(-0.17, 0.605, 0.243), c='chalk', s='paper', seg=18, r=FWD)
        m.box(0.006, 0.042, 0.006, at=(-0.17, 0.6, 0.25), c='tomato_d', s='matte', b=0.001, r=(0, 0, -38))
        for i, c in enumerate(('mustard', 'chalk', 'petrol')):
            m.cyl(0.022, 0.025, at=(0.02 + i * 0.075, 0.605, 0.215), c=c, s='gloss', seg=12, r=FWD)
        m.box(0.46, 0.03, 0.28, at=(0, 0.07, 0.13), c='chrome', s='metal', b=0.01)
        for i in range(6):
            m.box(0.4, 0.008, 0.016, at=(0, 0.1, 0.03 + i * 0.038), c='ink', s='matte', b=0.003)

    def spout(x):
        m.cyl(0.062, 0.07, at=(x, 0.445, 0.1), c='chrome', s='metal', seg=16)
        m.cyl(0.075, 0.025, at=(x, 0.425, 0.1), c='ink', seg=16)
        m.tube([(x, 0.437, 0.14), (x, 0.42, 0.3)], [0.016, 0.022], 'walnut', 'wood', seg=8)

    def pot(x, k):
        with m.at(x, 0.1, 0.11, s=k):
            m.lathe([(0, 0), (0.1, 0), (0.125, 0.05), (0.12, 0.13), (0.075, 0.2), (0.075, 0.2), (0.08, 0.215), (0, 0.215)], c='coffee', s='gloss', seg=20)
            m.ring(0.078, 0.012, at=(0, 0.21, 0), c='chrome', s='metal', seg=18, tseg=6)
            m.tube([(0.07, 0.2, 0), (0.17, 0.19, 0), (0.175, 0.09, 0), (0.12, 0.06, 0)], 0.015, 'ink', 'gloss', seg=7, smooth=3)
    with m.part('one', (0, 0, 0), STILL, 'a<2'):
        spout(0)
    with m.part('pot0', (0, 0, 0), STILL, 'a<1'):
        pot(0, 1.0)
    # --- BEANS
    with m.part('a1', (0, 0, 0), STILL, 'a==1'):
        pot(0, 1.42)
        m.cyl(0.128, 0.016, at=(0, 0.175, 0.11), c='tomato', seg=20)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        for x in (-0.135, 0.135):
            spout(x)
            pot(x, 1.02)
    with m.part('a3', (0, 0.7, 0), BOB, 'a==3'):
        # an Italian one, with a lever and an eagle
        m.lathe([(0, 0.72), (0.2, 0.72), (0.23, 0.76), (0.23, 0.98), (0.2, 1.08), (0.1, 1.15), (0.03, 1.17), (0.03, 1.17), (0.03, 1.2), (0, 1.2)], at=(-0.03, 0, -0.06), c='brass', s='metal', seg=26)
        for y in (0.78, 0.96):
            m.ring(0.232, 0.014, at=(-0.03, y, -0.06), c='@trim:tomato', seg=26, tseg=6)
        m.ball(0.045, at=(-0.03, 1.235, -0.06), c='@trim:tomato', seg=12, rings=8)
        for sx in (-1, 1):
            m.slab([(0, 0), (sx * 0.14, 0.05), (sx * 0.2, 0.16), (sx * 0.1, 0.11), (sx * 0.03, 0.12)], 0.02, at=(-0.03, 1.2, -0.05), c='brass', s='metal', r=(-90, 0, 0), b=0.004)
            m.tube([(-0.03 + sx * 0.12, 0.8, 0.13), (-0.03 + sx * 0.12, 0.9, 0.2), (-0.03 + sx * 0.12, 1.08, 0.24)], 0.014, 'chrome', 'metal', seg=7, smooth=3)
            m.cyl(0.022, 0.1, at=(-0.03 + sx * 0.12, 1.06, 0.235), c='@trim:walnut', seg=10, r=(12, 0, 0))
    with m.part('a4', (0, 0.7, 0), BOB, 'a==4'):
        # a drum roaster, with a chimney
        for x in (-0.24, 0.24):
            m.box(0.05, 0.2, 0.2, at=(x, 0.7, -0.08), c='soot', b=0.012, taper=(1, 0.7))
        m.cyl(0.24, 0.5, at=(-0.25, 1.02, -0.08), c='@hull:tomato', seg=30, r=SIDE)
        for x in (-0.25, 0.22):
            m.cyl(0.255, 0.03, at=(x, 1.02, -0.08), c='brass', s='metal', seg=30, r=SIDE)
        m.tube([(0.1, 1.2, -0.14), (0.1, 1.42, -0.16), (0.1, 1.66, -0.16)], 0.055, 'steel', 'metal', seg=14)
        m.lathe([(0.1, 0), (0.0, 0.07)], at=(0.1, 1.68, -0.16), c='steel', s='metal', seg=16)
        m.lathe([(0.05, 0), (0.14, 0.15), (0.145, 0.16), (0.12, 0.155), (0, 0.15)], at=(-0.1, 1.24, -0.08), c='chrome', s='metal', seg=20)
        beans(m, 0.18, 0.18, (-0.1, 1.41, -0.08), 14)
        m.cyl(0.11, 0.025, at=(0, 1.02, 0.145), c='brass', s='metal', seg=22, r=FWD)
        m.cyl(0.085, 0.012, at=(0, 1.02, 0.165), c='g_amber', s='screen', seg=20, r=FWD)
    with m.part('a4t', (0, 0.76, 0.1), SPINY, 'a==4'):
        m.box(0.3, 0.012, 0.03, at=(0, 0.775, 0.1), c='brass', s='metal', b=0.004)
    with m.part('a4s', (0, 0, 0), STILL, 'a>=3'):
        # a sack that has been cut open
        with m.at(-0.4, 0, 0.12, r=(0, 20, 0)):
            m.pad(0.22, 0.26, 0.2, c='cork', s='fabric', b=0.07, n=3, puff=0.02)
            m.ring(0.08, 0.026, at=(0, 0.255, 0), c='cork', s='fabric', seg=18, tseg=6)
            beans(m, 0.11, 0.11, (0, 0.262, 0), 10)
            m.box(0.12, 0.1, 0.012, at=(0, 0.09, 0.112), c='tomato', s='paper', b=0.004)
    # --- COFFEE FUND
    with m.part('b1', (0, 0, 0), STILL, 'b==1'):
        # a tin with a slot in the lid
        with m.at(0.4, 0, 0.14):
            m.cyl(0.11, 0.24, c='petrol', s='gloss', seg=22)
            m.cyl(0.1125, 0.1, at=(0, 0.07, 0), c='chalk', s='paper', seg=22, b=0.002)
            m.cyl(0.116, 0.03, at=(0, 0.235, 0), c='chrome', s='metal', seg=22)
            m.box(0.075, 0.006, 0.016, at=(0, 0.264, 0), c='ink', s='matte', b=0.001)
            m.cyl(0.036, 0.012, at=(0, 0.28, 0), c='brass', s='metal', seg=14, r=FWD)
            for i in range(3):
                m.box(0.012, 0.05, 0.004, at=(-0.03 + i * 0.03, 0.095, 0.111), c='petrol', s='matte', b=0.001)
    with m.part('b2', (0, 0, 0), STILL, 'b==2'):
        with m.at(0.42, 0, 0.1, r=(0, -14, 0)):
            m.pad(0.26, 0.15, 0.34, c='petrol', b=0.02, n=2)
            m.box(0.22, 0.012, 0.3, at=(0, 0.147, 0), c='ink', s='matte', b=0.003)
            m.pad(0.26, 0.05, 0.34, at=(0.14, 0.15, 0), c='petrol', b=0.02, n=2, r=(0, 0, -76))
            for i, (x, z, n) in enumerate(((-0.06, 0.1, 4), (0.03, 0.09, 2), (-0.06, 0.0, 6), (0.03, -0.01, 3), (-0.05, -0.1, 3))):
                coins(m, (x, 0.155, z), n)
            m.box(0.1, 0.02, 0.06, at=(0.05, 0.16, -0.1), c='mint', s='paper', b=0.002)
    with m.part('b3', (0, 0.7, 0), BOB, 'b==3'):
        # it did not fit anywhere else
        m.pad(0.46, 0.42, 0.36, at=(0, 0.73, -0.04), c='@trim:petrol', b=0.035, n=2)
        m.pad(0.37, 0.33, 0.03, at=(0, 0.775, 0.14), c='slate', s='metal', b=0.015, n=2)
        m.cyl(0.075, 0.03, at=(0.05, 0.94, 0.16), c='chrome', s='metal', seg=22, r=FWD)
        for i in range(8):
            m.box(0.006, 0.02, 0.006, at=(0.05 + 0.058 * Si(i * 45), 0.93 + 0.058 * C(i * 45), 0.19), c='ink', s='matte', b=0.001)
        m.cyl(0.03, 0.03, at=(0.05, 0.94, 0.188), c='brass', s='metal', seg=14, r=FWD)
        m.tube([(-0.1, 0.86, 0.17), (-0.1, 0.94, 0.2), (-0.1, 1.02, 0.17)], 0.015, 'brass', 'metal', seg=7, smooth=3)
        coins(m, (-0.1, 1.15, -0.05), 5, 0.045)
        coins(m, (0.02, 1.15, 0.0), 3, 0.045)
    with m.part('b4', (0, 0.7, 0), BOB, 'b==4'):
        # a bank round the door
        m.box(0.86, 0.08, 0.34, at=(0, 0.72, -0.08), c='concrete', s='matte', b=0.012)
        m.box(0.82, 0.74, 0.26, at=(0, 0.8, -0.1), c='concrete', s='matte', b=0.02)
        m.box(0.92, 0.07, 0.36, at=(0, 1.54, -0.09), c='concrete', s='matte', b=0.014)
        m.slab([(-0.46, 0), (0.46, 0), (0, 0.17)], 0.3, at=(0, 1.61, 0.06), c='@hull:petrol', r=(-90, 0, 0), b=0.012)
        m.cyl(0.32, 0.06, at=(0, 1.17, 0.03), c='steel', s='metal', seg=34, r=FWD)
        m.cyl(0.27, 0.05, at=(0, 1.17, 0.08), c='@trim:petrol', s='metal', seg=34, r=FWD)
        for i in range(10):
            m.cyl(0.018, 0.02, at=(0.235 * C(i * 36), 1.17 + 0.235 * Si(i * 36), 0.125), c='brass', s='metal', seg=8, r=FWD)
    with m.part('b4w', (0, 1.17, 0.16), SPINZ, 'b==4'):
        m.ring(0.13, 0.017, at=(0, 1.17, 0.18), c='brass', s='metal', seg=26, tseg=7, r=FWD)
        for i in range(5):
            m.tube([(0, 1.17, 0.18), (0.18 * C(i * 72), 1.17 + 0.18 * Si(i * 72), 0.18)], 0.013, 'brass', 'metal', seg=6)
        m.cyl(0.035, 0.06, at=(0, 1.17, 0.13), c='chrome', s='metal', seg=14, r=FWD)
    with m.part('b4c', (0, 0, 0), STILL, 'b>=3'):
        for i, (x, z, n) in enumerate(((0.4, 0.2, 7), (0.47, 0.13, 4), (0.4, 0.08, 9), (0.48, 0.02, 5), (0.42, 0.29, 3))):
            coins(m, (x, 0, z), n, 0.042)
    # --- DECAF
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        # help yourself
        m.box(0.26, 0.022, 0.42, at=(-0.42, 0.3, 0.02), c='mustard', b=0.006)
        for z in (-0.13, 0.17):
            m.tube([(-0.32, 0.18, z), (-0.45, 0.3, z)], 0.012, 'chrome', 'metal', seg=6)
        for i in range(5):
            paper_cup(m, (-0.46, 0.322 + i * 0.03, -0.1), 1.05, 'mustard', i == 4 and False)
        for i in range(4):
            paper_cup(m, (-0.36, 0.322 + i * 0.03, -0.1), 1.05, 'mustard', False)
        paper_cup(m, (-0.47, 0.322, 0.05), 1.05, 'mustard')
        paper_cup(m, (-0.37, 0.322, 0.14), 1.05, 'mustard')
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        with m.at(0.4, 0.0, 0.1):
            m.lathe([(0, 0), (0.1, 0), (0.115, 0.02), (0.115, 0.22), (0.085, 0.27), (0.085, 0.27), (0, 0.27)], c='bone', seg=22)
            m.lathe([(0, 0.27), (0.095, 0.27), (0.095, 0.31), (0.03, 0.325), (0, 0.325)], c='walnut', s='wood', seg=20)
            m.pad(0.17, 0.1, 0.02, at=(0, 0.08, 0.106), c='mustard', s='paper', b=0.008, n=2)
            m.text('DECAF', 0.05, at=(0, 0.113, 0.118), c='ink')
    with m.part('c3', (0, 0.72, 0), BOB, 'c==3'):
        # a churn, straight from the farm
        m.lathe([(0, 0.72), (0.18, 0.72), (0.19, 0.74), (0.19, 1.02), (0.12, 1.12), (0.12, 1.12), (0.12, 1.17), (0, 1.17)], at=(-0.04, 0, -0.05), c='steel', s='metal', seg=24)
        m.lathe([(0.0, 1.17), (0.15, 1.17), (0.155, 1.2), (0.05, 1.24), (0, 1.24)], at=(-0.04, 0, -0.05), c='@trim:mustard', seg=22)
        for y in (0.8, 0.98):
            m.ring(0.192, 0.01, at=(-0.04, y, -0.05), c='@trim:mustard', seg=24, tseg=5)
        for sx in (-1, 1):
            m.tube([(-0.04 + sx * 0.17, 1.02, -0.05), (-0.04 + sx * 0.25, 1.06, -0.05), (-0.04 + sx * 0.22, 1.13, -0.05), (-0.04 + sx * 0.12, 1.13, -0.05)], 0.014, 'steel', 'metal', seg=6, smooth=3)
        with m.at(0.22, 0.73, 0.06):
            m.lathe([(0, 0), (0.05, 0), (0.05, 0.13), (0.026, 0.18), (0.026, 0.21), (0, 0.21)], c='chalk', seg=14)
            m.cyl(0.03, 0.02, at=(0, 0.21, 0), c='mustard', seg=12)
    with m.part('c4', (0, 0.72, 0), BOB, 'c==4'):
        # a pot for the whole floor, and a field of flowers
        m.lathe([(0, 0.73), (0.17, 0.73), (0.18, 0.75), (0.28, 0.84), (0.32, 0.98), (0.28, 1.12), (0.16, 1.21), (0.16, 1.21), (0, 1.21)], at=(0, 0, -0.03), c='@hull:mustard', seg=30)
        m.lathe([(0, 1.21), (0.17, 1.21), (0.15, 1.26), (0.05, 1.3), (0.0, 1.3)], at=(0, 0, -0.03), c='@trim:chalk', seg=24)
        m.ball(0.045, at=(0, 1.33, -0.03), c='@trim:chalk', seg=12, rings=8)
        m.tube([(0.27, 0.92, 0.0), (0.42, 0.98, 0.03), (0.47, 1.14, 0.05), (0.54, 1.2, 0.06)], [0.06, 0.045, 0.034, 0.032], '@hull:mustard', seg=12, smooth=4)
        m.tube([(-0.27, 1.08, -0.03), (-0.46, 1.1, -0.03), (-0.47, 0.88, -0.03), (-0.3, 0.86, -0.03)], 0.028, '@hull:mustard', seg=9, smooth=4)
        for i, (a, y, k) in enumerate(((60, 0.98, 1), (100, 1.03, 0.8), (130, 0.9, 1.0), (85, 0.86, 0.7), (40, 0.88, 0.7))):
            with m.at(0.3 * C(a), y, -0.03 + 0.31 * Si(a), r=(90, 90 - a, 0), s=k):
                for j in range(8):
                    m.ball(0.024, 0.008, 0.042, at=(0.055 * Si(j * 45), 0.004, 0.055 * C(j * 45)), c='chalk', s='paper', seg=8, rings=5, r=(0, j * 45, 0))
                m.ball(0.03, 0.018, 0.03, at=(0, 0.01, 0), c='mustard_d', s='matte', seg=10, rings=6)
        m.tube([(0.14, 1.23, 0.02), (0.2, 1.12, 0.2), (0.21, 0.98, 0.27)], 0.004, 'chalk', 'fabric', seg=4)
        m.box(0.09, 0.1, 0.01, at=(0.21, 0.88, 0.285), c='tomato', s='paper', b=0.003)
    return m


# ------------------------------------------------------------------ Stapler
def stapler():
    m = Model('stapler')
    foot(m, 0.35)
    m.lathe([(0.2, 0.05), (0.12, 0.09), (0.085, 0.2), (0.075, 0.36), (0, 0.36)], c='chrome', s='metal', seg=22)
    p = (0, 0.44, 0)
    with m.part('yoke', p, AIM):
        m.cyl(0.13, 0.05, at=(0, 0.35, 0), c='soot', seg=22)
        for sx in (-1, 1):
            m.box(0.035, 0.22, 0.18, at=(sx * 0.125, 0.38, -0.06), c='soot', b=0.012, taper=(1, 0.6))
            m.cyl(0.04, 0.03, at=(sx * 0.13, 0.56, -0.06), c='brass', s='metal', seg=14, r=(0, 0, -sx * 90))
    with m.part('jaw', p, KICK):
        # the lower jaw and the magazine
        m.pad(0.2, 0.06, 0.92, at=(0, 0.45, 0.02), c='@hull:cobalt', b=0.025, n=2)
        m.box(0.14, 0.055, 0.84, at=(0, 0.51, 0.03), c='chrome', s='metal', b=0.008)
        m.box(0.1, 0.02, 0.09, at=(0, 0.51, 0.42), c='steel', s='metal', b=0.004)
        m.box(0.17, 0.09, 0.03, at=(0, 0.515, 0.49), c='ink', s='matte', b=0.008)
        m.box(0.09, 0.014, 0.02, at=(0, 0.565, 0.5), c='chrome', s='metal', b=0.003)
    with m.part('nose', p, KICK, 'a<4&b<4'):
        # the upper jaw, wide open
        with m.at(0, 0.585, -0.42, r=(-9, 0, 0)):
            m.slab([(-0.09, 0), (0.09, 0), (0.105, 0.3), (0.1, 0.64), (0.08, 0.86), (0.045, 0.92), (-0.045, 0.92), (-0.08, 0.86), (-0.1, 0.64), (-0.105, 0.3)], 0.13, c='@hull:cobalt', b=0.035)
            m.box(0.1, 0.016, 0.5, at=(0, 0.127, 0.44), c='@trim:chrome', s='metal', b=0.006)
            m.box(0.08, 0.05, 0.05, at=(0, -0.045, 0.84), c='chrome', s='metal', b=0.006)
    # --- STAPLES
    with m.part('a1', p, KICK, 'a>=1'):
        # the strip sticks out at the back
        for i in range(9):
            m.box(0.115, 0.075, 0.018, at=(0, 0.505, -0.42 - i * 0.023), c='chrome' if i % 2 else 'steel', s='metal', b=0.003)
        m.box(0.13, 0.09, 0.03, at=(0, 0.498, -0.64), c='tomato', b=0.008)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        with m.at(-0.38, 0, 0.16, r=(0, 24, 0)):
            m.box(0.2, 0.16, 0.28, c='tomato', s='paper', b=0.006)
            m.box(0.17, 0.012, 0.25, at=(0, 0.156, 0), c='ink', s='matte', b=0.002)
            m.box(0.12, 0.07, 0.005, at=(0, 0.045, 0.14), c='chalk', s='paper', b=0.002)
            for i in range(3):
                for k in (-1, 1):
                    m.box(0.016, 0.07, 0.22, at=(-0.055 + i * 0.055 + k * 0.016, 0.13 + i * 0.012, 0), c='chrome', s='metal', b=0.003)
                m.box(0.048, 0.014, 0.22, at=(-0.055 + i * 0.055, 0.195 + i * 0.012, 0), c='chrome', s='metal', b=0.003)
    with m.part('a3', p, KICK, 'a==3'):
        # the one from the print room: a lever as long as your arm
        m.box(0.24, 0.16, 0.3, at=(0, 0.66, -0.28), c='@trim:tomato', b=0.03)
        for sx in (-1, 1):
            m.cyl(0.05, 0.025, at=(sx * 0.12, 0.76, -0.26), c='brass', s='metal', seg=16, r=(0, 0, -sx * 90))
            m.box(0.03, 0.07, 0.62, at=(sx * 0.105, 0.83, 0.02), c='steel', s='metal', b=0.01, r=(-20, 0, 0))
        m.cyl(0.045, 0.32, at=(-0.16, 1.0, 0.3), c='@trim:tomato', s='gloss', seg=16, r=SIDE)
        m.tube([(0.0625 * C(i * 45), 0.7 + i * 0.0052, 0.12 + 0.0625 * Si(i * 45)) for i in range(33)], 0.014, 'chrome', 'metal', seg=6)
    with m.part('a4', p, KICK, 'a==4'):
        # it says "for roofing only"
        m.cyl(0.14, 0.52, at=(0, 0.72, -0.4), c='@hull:tomato', seg=24, r=FWD)
        m.cyl(0.085, 0.46, at=(0, 0.72, 0.1), c='chrome', s='metal', seg=18, r=FWD)
        m.cyl(0.11, 0.1, at=(0, 0.72, 0.5), c='ink', seg=18, r=FWD)
        for i in range(3):
            m.ring(0.143, 0.014, at=(0, 0.72, -0.3 + i * 0.13), c='mustard', seg=22, tseg=5, r=FWD)
        m.cyl(0.17, 0.09, at=(0.13, 0.72, -0.08), c='brass', s='metal', seg=26, r=SIDE)
        for i in range(10):
            m.cyl(0.016, 0.02, at=(0.215, 0.72 + 0.12 * C(i * 36), -0.08 + 0.12 * Si(i * 36)), c='steel', s='metal', seg=6, r=SIDE)
        m.cyl(0.05, 0.02, at=(0.215, 0.72, -0.08), c='ink', seg=12, r=SIDE)
        m.tube([(0, 0.84, -0.36), (0, 1.02, -0.32), (0, 1.02, -0.08), (0, 0.86, -0.02)], 0.03, 'ink', 'fabric', seg=9, smooth=3)
        m.tube([(-0.05, 0.7, -0.4), (-0.12, 0.62, -0.62), (-0.3, 0.2, -0.56), (-0.34, 0.03, -0.3)], 0.022, 'ink', seg=7, smooth=5)
    # --- SPRING
    def spring(x):
        m.tube([(x + 0.045 * C(i * 40), 0.5 + 0.0062 * i, -0.36 + 0.045 * Si(i * 40)) for i in range(46)], 0.012, 'mustard', 'gloss', seg=5)
    with m.part('b1', p, KICK, 'b>=1'):
        for sx in (-1, 1):
            m.box(0.02, 0.04, 0.04, at=(sx * 0.17, 0.48, -0.36), c='chrome', s='metal', b=0.006)
        spring(-0.17)
        m.box(0.34, 0.03, 0.05, at=(0, 0.775, -0.36), c='mustard', s='metal', b=0.008)
        m.box(0.05, 0.12, 0.04, at=(0, 0.68, -0.36), c='chrome', s='metal', b=0.006)
    with m.part('b2', p, KICK, 'b>=2'):
        spring(0.17)
    with m.part('b3', p, KICK, 'b==3'):
        # with a motor, a light and a lead
        m.pad(0.32, 0.2, 0.44, at=(0, 0.71, -0.16), c='@trim:petrol', b=0.06, n=3)
        for i in range(5):
            m.box(0.2, 0.008, 0.02, at=(0, 0.908, -0.28 + i * 0.045), c='ink', s='matte', b=0.002)
        m.cyl(0.026, 0.02, at=(0, 0.92, 0.0), c='g_screen', s='glow', seg=12)
        m.tube([(0, 0.76, -0.38), (0.02, 0.7, -0.56), (0.12, 0.3, -0.6), (0.3, 0.03, -0.42), (0.42, 0.03, -0.24)], 0.018, 'ink', 'matte', seg=7, smooth=5)
        m.pad(0.12, 0.17, 0.1, at=(0.19, 0.55, 0.36), c='@trim:petrol', b=0.02, n=2)
        m.pad(0.12, 0.17, 0.1, at=(-0.19, 0.55, 0.36), c='@trim:petrol', b=0.02, n=2)
        for sx in (-1, 1):
            m.box(0.08, 0.016, 0.02, at=(sx * 0.19, 0.6, 0.415), c='chrome', s='metal', b=0.003)
    with m.part('b4', p, KICK, 'b==4'):
        # five heads on one bar
        m.box(1.02, 0.16, 0.22, at=(0, 0.62, 0.12), c='@hull:petrol', b=0.03)
        m.box(1.04, 0.03, 0.24, at=(0, 0.76, 0.12), c='chrome', s='metal', b=0.008)
        for i in range(5):
            x = -0.4 + i * 0.2
            m.box(0.12, 0.2, 0.2, at=(x, 0.56, 0.3), c='@trim:petrol', b=0.02)
            m.box(0.09, 0.05, 0.05, at=(x, 0.6, 0.41), c='ink', s='matte', b=0.006)
            m.box(0.07, 0.014, 0.02, at=(x, 0.618, 0.435), c='chrome', s='metal', b=0.003)
            m.cyl(0.03, 0.1, at=(x, 0.78, 0.2), c='brass', s='metal', seg=12)
        m.pad(0.36, 0.26, 0.34, at=(0, 0.6, -0.18), c='@hull:petrol', b=0.05, n=2)
        m.lathe([(0, 0), (0.12, 0), (0.12, 0.02), (0.06, 0.03), (0.06, 0.13), (0.12, 0.14), (0.12, 0.16), (0, 0.16)], at=(0, 0.88, -0.18), c='chrome', s='metal', seg=22)
        m.cyl(0.09, 0.1, at=(0, 0.91, -0.18), c='@trim:mustard', s='metal', seg=20)
    with m.part('b4w', (0.24, 0.74, -0.18), A_SPINX, 'b==4'):
        m.ring(0.17, 0.022, at=(0.24, 0.74, -0.18), c='ink', seg=26, tseg=7, r=SIDE)
        for i in range(3):
            m.tube([(0.24, 0.74 + 0.17 * C(i * 120), -0.18 + 0.17 * Si(i * 120)), (0.24, 0.74, -0.18)], 0.014, 'brass', 'metal', seg=6)
        m.cyl(0.035, 0.1, at=(0.17, 0.74, -0.18), c='brass', s='metal', seg=12, r=SIDE)
    # --- ARM
    with m.part('c1', p, KICK, 'c>=1'):
        # an extension, for the middle of a very wide sheet
        for sx in (-1, 1):
            m.box(0.028, 0.04, 0.5, at=(sx * 0.105, 0.52, 0.46), c='mustard', b=0.008)
        m.box(0.24, 0.05, 0.05, at=(0, 0.515, 0.7), c='mustard', b=0.012)
        m.box(0.12, 0.09, 0.07, at=(0, 0.515, 0.72), c='ink', b=0.012)
        m.box(0.07, 0.012, 0.02, at=(0, 0.565, 0.756), c='chrome', s='metal', b=0.003)
    with m.part('c2', p, KICK, 'c>=2'):
        for sx in (-1, 1):
            m.ring(0.078, 0.014, at=(sx * 0.095, 0.86, 0.26), c='ink', seg=20, tseg=6, r=(84, 0, 0))
            m.cyl(0.07, 0.006, at=(sx * 0.095, 0.86, 0.257), c='g_blue', s='screen', seg=18, r=(84, 0, 0))
            m.tube([(sx * 0.172, 0.865, 0.26), (sx * 0.165, 0.83, -0.02), (sx * 0.15, 0.76, -0.1)], 0.011, 'ink', seg=5)
        m.tube([(-0.02, 0.87, 0.265), (0.02, 0.87, 0.265)], 0.012, 'ink', seg=5)
    with m.part('c3', p, SWAY, 'c==3'):
        # evidence
        m.cyl(0.016, 0.8, at=(0, 0.6, -0.34), c='chrome', s='metal', seg=8)
        m.tube([(0, 1.4, -0.34), (0.03, 1.45, -0.34), (0.06, 1.41, -0.34)], 0.011, 'chrome', 'metal', seg=6, smooth=3)
        m.tube([(-0.2, 1.27, -0.34), (0, 1.38, -0.34), (0.2, 1.27, -0.34)], 0.015, 'walnut', 'wood', seg=7)
        m.box(0.36, 0.07, 0.07, at=(0, 1.2, -0.34), c='@trim:mustard', s='fabric', b=0.02)
        for sx in (-1, 1):
            m.box(0.16, 0.46, 0.06, at=(sx * 0.095, 0.77, -0.34), c='@trim:mustard', s='fabric', b=0.025, taper=(1.1, 1))
        for y in (0.82, 0.92, 1.02):
            m.box(0.09, 0.016, 0.02, at=(0, y, -0.305), c='chrome', s='metal', b=0.003)
    with m.part('c4', p, KICK, 'c==4'):
        # it goes wherever the carpet goes
        m.cyl(0.17, 0.96, at=(-0.48, 0.93, -0.22), c='@hull:mustard', s='fabric', seg=26, r=SIDE)
        for x in (-0.36, -0.12, 0.12, 0.36):
            m.cyl(0.174, 0.07, at=(x - 0.035, 0.93, -0.22), c='@trim:tomato', s='fabric', seg=26, r=SIDE)
        for sx in (-1, 1):
            for r in (0.05, 0.095, 0.135):
                m.ring(r, 0.01, at=(sx * 0.482, 0.93, -0.22), c='walnut_d', s='fabric', seg=20, tseg=5, r=SIDE)
            m.box(0.05, 0.3, 0.06, at=(sx * 0.2, 0.64, -0.22), c='soot', b=0.01)
        m.box(0.9, 0.012, 0.3, at=(0, 0.76, 0.02), c='@hull:mustard', s='fabric', b=0.003, r=(24, 0, 0))
        for i in range(12):
            m.box(0.03, 0.01, 0.06, at=(-0.41 + i * 0.075, 0.695, 0.17), c='chalk', s='fabric', b=0.003, r=(24, 0, 0))
    return m


# ------------------------------------------------------------------ Computer
def computer():
    m = Model('computer')
    piv = (0, 0.4, 0)
    foot(m)
    m.cyl(0.07, 0.34, at=(0, 0.05, 0), c='chrome', s='metal', seg=16, top=0.055)
    m.lathe([(0.14, 0.05), (0.1, 0.075), (0.072, 0.13)], c='soot', seg=20)
    with m.part('head', piv, AIM):
        m.cyl(0.13, 0.045, at=(0, 0.375, 0), c='soot', seg=20)
        m.box(0.52, 0.045, 0.2, at=(0, 0.395, 0.33), c='@hull:putty', b=0.015, r=(10, 0, 0))
        keys(m, 8, 3, 0.47, 0.16, (0, 0.432, 0.335), (10, 0, 0), ['chalk', 'chalk', 'putty_d', 'chalk', 'chalk', 'chalk', 'tomato'])
    with m.part('case', piv, KICK):
        m.pad(0.64, 0.5, 0.42, at=(0, 0.42, 0.01), c='@hull:putty', b=0.085, n=3)
        m.pad(0.46, 0.38, 0.24, at=(0, 0.47, -0.24), c='@hull:putty', b=0.08, n=3)
        m.pad(0.56, 0.35, 0.04, at=(0, 0.55, 0.2), c='soot', b=0.018, n=2)
        screen(m, 0.42, 0.255, (0, 0.6, 0.215))
        # an envelope on the screen: you have mail
        m.box(0.19, 0.125, 0.008, at=(-0.03, 0.665, 0.262), c='chalk', s='paper', b=0.002)
        m.tube([(-0.12, 0.784, 0.271), (-0.03, 0.72, 0.273), (0.06, 0.784, 0.271)], 0.0065, 'petrol', 'matte', seg=4, caps=False)
        m.pad(0.4, 0.06, 0.05, at=(0, 0.46, 0.205), c='@trim:cobalt', b=0.02, n=2)
        m.box(0.3, 0.018, 0.02, at=(0, 0.48, 0.228), c='ink', s='matte', b=0.004)
        for i in range(2):
            m.cyl(0.02, 0.02, at=(0.245, 0.7 - i * 0.065, 0.235), c='chrome' if i else '@trim:cobalt', s='metal' if i else 'gloss', seg=12, r=FWD)
        for i in range(5):
            for sx in (-1, 1):
                m.box(0.006, 0.16, 0.016, at=(sx * 0.321, 0.6, -0.1 + i * 0.035), c='putty_d', s='matte', b=0.002)
    # --- ATTACHMENTS
    with m.part('a1', piv, KICK, 'a>=1'):
        # a paperclip the size of a hand
        m.tube([(-0.2, 0.78, 0.26), (-0.2, 0.99, 0.2), (-0.13, 1.03, 0.19), (-0.07, 0.99, 0.2), (-0.07, 0.72, 0.265), (-0.11, 0.68, 0.27), (-0.155, 0.72, 0.265), (-0.155, 0.93, 0.21)], 0.014, 'tomato', 'gloss', seg=7, smooth=4)
        m.box(0.2, 0.15, 0.008, at=(-0.135, 0.9, 0.17), c='chalk', s='paper', b=0.002, r=(-8, 0, 5))
    with m.part('a2', piv, KICK, 'a>=2'):
        # printed, with every column
        m.box(0.28, 0.008, 0.32, at=(0.2, 0.918, 0.0), c='chalk', s='paper', b=0.002)
        for i in range(4):
            m.box(0.03, 0.004, 0.31, at=(0.1 + i * 0.065, 0.925, 0.0), c='mint', s='paper', b=0.001)
        m.box(0.28, 0.004, 0.006, at=(0.2, 0.927, 0.05), c='petrol', s='matte', b=0.001)
        with m.at(0.335, 0.36, 0.0, r=(0, 90, 0)):
            m.box(0.32, 0.56, 0.008, at=(0, 0, 0.006), c='chalk', s='paper', b=0.002)
            for i in range(7):
                m.box(0.31, 0.034, 0.004, at=(0, 0.03 + i * 0.076, 0.012), c='mint', s='paper', b=0.001)
            for i in range(4):
                m.box(0.006, 0.54, 0.004, at=(-0.09 + i * 0.07, 0.01, 0.014), c='petrol', s='matte', b=0.001)
            m.box(0.07, 0.034, 0.004, at=(0.11, 0.41, 0.015), c='tomato', s='matte', b=0.001)
    with m.part('a3', (0, 1.0, -0.03), A_SPINY, 'a==3'):
        m.cyl(0.05, 0.12, at=(0, 0.9, -0.03), c='chrome', s='metal', seg=14)
        m.lathe([(0, 0.99), (0.3, 0.99), (0.32, 1.01), (0.32, 1.07), (0.27, 1.08), (0.1, 1.07), (0, 1.07)], at=(0, 0, -0.03), c='@trim:tomato', seg=32)
        for i in range(20):
            a = i * 18
            m.box(0.014, 0.1, 0.11, at=(0.245 * Si(a), 1.065, -0.03 + 0.245 * C(a)), c='chalk' if i % 5 else 'mustard', s='paper', b=0.002, r=(0, a, 0))
        m.cyl(0.05, 0.06, at=(0, 1.07, -0.03), c='chrome', s='metal', seg=16)
    with m.part('a4', piv, A_BOB, 'a==4'):
        # there is no reply-by date later than today
        m.box(0.7, 0.4, 0.05, at=(0, 0.98, -0.08), c='@hull:tomato', b=0.02)
        m.box(0.63, 0.33, 0.02, at=(0, 1.015, -0.05), c='chalk', b=0.008)
        m.text('TODAY', 0.17, at=(0, 1.12, -0.038), c='tomato', depth=0.012)
        for x in (-0.2, 0.2):
            m.cyl(0.02, 0.1, at=(x, 0.9, -0.08), c='chrome', s='metal', seg=8)
        for x in (-0.24, 0.24):
            m.cyl(0.075, 0.04, at=(x, 1.38, -0.08), c='soot', seg=16)
            m.lathe([(0, 0), (0.06, 0), (0.056, 0.07), (0.03, 0.11), (0, 0.115)], at=(x, 1.42, -0.08), c='g_red', s='glow', seg=14)
    # --- MAILING LIST
    with m.part('b1', piv, KICK, 'b>=1'):
        # carbon paper: one for them and one for whoever is next
        for i, (c, dx) in enumerate((('chalk', 0), ('sky_d', 0.012), ('chalk', 0.024))):
            envelope(m, 0.24, 0.15, c, at=(-0.17 + dx, 0.915 + i * 0.012, -0.02 - i * 0.03), r=(-14, 0, 6 - i * 5))
    with m.part('b2', (-0.38, 0.6, 0), A_SPINX, 'b>=2'):
        # forward, forward, forward
        m.cyl(0.17, 0.05, at=(-0.4, 0.62, 0), c='petrol', seg=26, r=SIDE)
        m.cyl(0.04, 0.08, at=(-0.42, 0.62, 0), c='chrome', s='metal', seg=12, r=SIDE)
        for i in range(3):
            a = i * 120
            with m.at(-0.41, 0.62, 0, r=(a, 0, 0)):
                m.slab([(-0.045, 0.0), (0.045, 0.0), (0, 0.075)], 0.012, at=(0, 0.06, 0), c='chalk', r=(-90, 90, 0), b=0.002)
    with m.part('b3', (0, 0.92, -0.03), A_SPINY, 'b==3'):
        m.lathe([(0, 0.91), (0.15, 0.91), (0.15, 0.94), (0.05, 0.965), (0.035, 1.0), (0, 1.0)], at=(0, 0, -0.03), c='@trim:walnut', seg=20)
        m.cyl(0.018, 0.3, at=(0, 0.98, -0.03), c='brass', s='metal', seg=8)
        m.ring(0.27, 0.014, at=(0, 1.2, -0.03), c='brass', s='metal', seg=32, tseg=6)
        for i in range(8):
            envelope(m, 0.17, 0.12, ('chalk', '@trim:tomato')[i % 2], at=(0.27 * Si(i * 45), 1.15 + 0.03 * (i % 2), -0.03 + 0.27 * C(i * 45)), r=(0, i * 45, 0))
    with m.part('b4', piv, A_BOB, 'b==4'):
        # a pigeonhole for everybody
        m.box(0.96, 0.72, 0.24, at=(0, 0.93, -0.1), c='@hull:petrol', b=0.02)
        m.box(0.9, 0.66, 0.02, at=(0, 0.96, 0.015), c='ink', s='matte', b=0.004)
        for i in range(6):
            m.box(0.02, 0.68, 0.06, at=(-0.45 + i * 0.18, 0.95, 0.02), c='@trim:petrol', b=0.004)
        for j in range(5):
            m.box(0.92, 0.02, 0.06, at=(0, 0.95 + j * 0.165, 0.02), c='@trim:petrol', b=0.004)
        for i in range(5):
            for j in range(4):
                if (i * 3 + j * 5) % 7 < 5:
                    m.box(0.13, 0.05 + 0.03 * ((i + j) % 3), 0.05, at=(-0.36 + i * 0.18, 0.972 + j * 0.165, 0.025), c=('chalk', 'paper', 'pink', 'chalk', 'sky')[(i + 2 * j) % 5], s='paper', b=0.003, r=(0, 0, (i * 7 + j * 3) % 9 - 4))
    # --- NETWORK
    with m.part('c1', piv, KICK, 'c>=1'):
        # an acoustic modem: put the receiver in the cups
        m.pad(0.17, 0.1, 0.36, at=(0.42, 0.5, 0.0), c='mustard', b=0.03, n=2)
        m.box(0.12, 0.05, 0.06, at=(0.34, 0.52, 0), c='chrome', s='metal', b=0.01)
        for z in (-0.11, 0.11):
            m.ring(0.048, 0.016, at=(0.42, 0.605, z), c='rubber', s='matte', seg=16, tseg=6)
        m.tube([(0.42, 0.65, -0.11), (0.42, 0.7, -0.07), (0.42, 0.7, 0.07), (0.42, 0.65, 0.11)], 0.028, 'ink', seg=8, smooth=2)
        for i in range(4):
            m.box(0.014, 0.014, 0.014, at=(0.51, 0.545, -0.08 + i * 0.045), c='g_red' if i % 2 else 'g_screen', s='glow', b=0.003)
    with m.part('c2', piv, KICK, 'c>=2'):
        # everyone, on cards
        with m.at(-0.17, 0.915, 0.06):
            m.box(0.22, 0.03, 0.18, c='ink', b=0.01)
            for sx in (-1, 1):
                m.cyl(0.03, 0.02, at=(sx * 0.115, 0.1, 0), c='mustard', seg=12, r=SIDE)
            for i in range(14):
                m.box(0.16, 0.09, 0.006, at=(0, 0.1, 0), c='chalk' if i % 3 else 'mustard', s='paper', b=0.001, r=(i * 25.7, 0, 0))
    with m.part('c3', piv, KICK, 'c==3'):
        m.box(0.52, 0.52, 0.34, at=(0, 0.92, -0.08), c='@trim:mustard', b=0.03)
        m.box(0.45, 0.45, 0.02, at=(0, 0.955, 0.085), c='ink', s='matte', b=0.006)
        for i in range(4):
            m.box(0.42, 0.085, 0.024, at=(0, 0.972 + i * 0.108, 0.09), c='slate', s='metal', b=0.008)
            for k in range(6):
                m.box(0.022, 0.022, 0.012, at=(-0.17 + k * 0.042, 1.006 + i * 0.108, 0.104), c=('g_screen', 'g_amber', 'g_screen', 'g_red', 'g_screen')[(i * 2 + k) % 5], s='glow', b=0.003)
            m.box(0.1, 0.012, 0.01, at=(0.13, 1.01 + i * 0.108, 0.104), c='ink', s='matte', b=0.002)
    with m.part('c4', piv, KICK, 'c==4'):
        # it used to have its own building
        m.box(0.94, 0.86, 0.3, at=(0, 0.9, -0.16), c='@hull:mustard', b=0.03)
        m.box(0.86, 0.44, 0.02, at=(0, 1.28, -0.005), c='ink', s='gloss', b=0.01)
        m.box(0.86, 0.26, 0.02, at=(0, 0.96, -0.005), c='chalk', b=0.01)
        for i in range(9):
            for j in range(3):
                m.box(0.045, 0.034, 0.016, at=(-0.36 + i * 0.09, 0.99 + j * 0.07, 0.01), c=('g_red', 'g_amber', 'g_screen', 'g_blue')[(i * 3 + j * 5) % 4] if (i + j) % 3 else 'slate', s='glow' if (i + j) % 3 else 'matte', b=0.003)
    for i, x in enumerate((-0.22, 0.22)):
        with m.part('c4r%d' % i, (x, 1.5, 0.02), A_SPINZ, 'c==4'):
            m.cyl(0.185, 0.02, at=(x, 1.5, 0.012), c='chrome', s='metal', seg=30, r=FWD)
            m.ring(0.135, 0.028, at=(x, 1.5, 0.036), c='walnut_d', seg=28, tseg=6, r=FWD)
            for k in range(3):
                m.box(0.05, 0.1, 0.008, at=(x + 0.09 * Si(k * 120) * 0.6, 1.5 + 0.09 * C(k * 120) * 0.6 - 0.05, 0.034), c='ink', s='matte', b=0.004, r=(0, 0, -k * 120))
            m.cyl(0.035, 0.03, at=(x, 1.5, 0.03), c='tomato', seg=14, r=FWD)
    return m


from towers2 import MORE as _second  # noqa: E402  (they borrow the helpers above)
from towers3 import MORE as _third  # noqa: E402
from towers4 import MORE as _last  # noqa: E402

TOWERS = {'coffee': coffee, 'stapler': stapler, 'computer': computer, **_second, **_third, **_last}
