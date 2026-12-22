"""The other towers, last part: Landline, Desk Fan, Overhead Projector and Internal Mail.
Same rules as towers.py."""
import math
from kit import Model, mix
from towers import STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX, A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX, foot, keys, screen, envelope
from towers2 import C, Si, FWD, SIDE, knob, horn, gear, bolt


def handset(m, at, r=None, c='@hull:leaf_l', k=1.0):
    """The part you hold, lying along x."""
    with m.at(*at, r=r, s=k):
        m.tube([(-0.2, 0.0, 0), (-0.15, 0.05, 0), (0, 0.065, 0), (0.15, 0.05, 0), (0.2, 0.0, 0)], [0.036, 0.034, 0.03, 0.034, 0.036], c, seg=10, smooth=3)
        for sx in (-1, 1):
            m.lathe([(0, -0.05), (0.062, -0.05), (0.068, -0.03), (0.055, 0.015), (0.03, 0.035), (0, 0.035)], at=(sx * 0.2, -0.012, 0), c=c, seg=18)
            m.cyl(0.05, 0.006, at=(sx * 0.2, -0.067, 0), c='ink', s='matte', seg=14)


# ------------------------------------------------------------------ Landline
def landline():
    m = Model('landline')
    foot(m, 0.35)
    m.cyl(0.08, 0.2, at=(0, 0.05, 0), c='chrome', s='metal', seg=16)
    p = (0, 0.24, 0)
    with m.part('body', p, AIM):
        # avocado green, like the bathroom at home
        m.slab([(-0.33, -0.26), (0.33, -0.26), (0.36, 0.0), (0.33, 0.32), (-0.33, 0.32), (-0.36, 0.0)], 0.07, at=(0, 0.22, 0), c='@hull:leaf_l', b=0.03)
        m.slab([(-0.28, 0), (0.28, 0), (0.24, 0.29), (-0.24, 0.29)], 0.42, at=(0, 0.27, -0.2), c='@hull:leaf_l', r=(0, 0, 0), b=0.05)
        with m.at(0, 0.4, 0.2, r=(52, 0, 0)):
            m.cyl(0.185, 0.03, at=(0, 0, 0), c='@trim:bone', seg=32)
            m.cyl(0.165, 0.018, at=(0, 0.028, 0), c='ink', s='matte', seg=30)
            m.cyl(0.075, 0.03, at=(0, 0.035, 0), c='chalk', s='paper', seg=22)
            for i in range(10):
                a = 40 + i * 28
                m.cyl(0.023, 0.016, at=(0.12 * Si(a), 0.038, 0.12 * C(a)), c='chalk', seg=10)
            m.box(0.018, 0.016, 0.05, at=(0.155, 0.045, 0.06), c='chrome', s='metal', b=0.003)
        for sx in (-1, 1):
            m.pad(0.07, 0.08, 0.13, at=(sx * 0.15, 0.64, -0.1), c='@trim:bone', b=0.02, n=2)
    with m.part('set', (0, 0.72, -0.1), KICK):
        handset(m, (0, 0.77, -0.1), k=1.18)
    # --- HOTLINE
    with m.part('a1', p, KICK, 'a>=1'):
        # two brass bells and a hammer between them
        for sx in (-1, 1):
            m.lathe([(0, 0), (0.02, 0), (0.095, 0.0), (0.09, 0.035), (0.055, 0.07), (0, 0.085)], at=(sx * 0.3, 0.52, -0.1), c='brass', s='metal', seg=20, r=(0, 0, -sx * 90))
            m.tube([(sx * 0.2, 0.52, -0.1), (sx * 0.31, 0.52, -0.1)], 0.02, 'chrome', 'metal', seg=6)
    with m.part('a2', p, AIM, 'a>=2'):
        with m.at(0.4, 0.27, 0.08, r=(24, 0, 0)):
            m.pad(0.13, 0.06, 0.25, c='soot', b=0.02, n=2)
            for i in range(4):
                m.box(0.075, 0.02, 0.036, at=(0, 0.058, -0.08 + i * 0.054), c=('g_red', 'chalk', 'mustard', 'chalk')[i], s='glow' if i == 0 else 'gloss', b=0.006)
    with m.part('a3', (0, 0.9, -0.1), A_BOB, 'a==3'):
        # under a dome, as if that helps
        m.cyl(0.26, 0.03, at=(0, 0.88, -0.1), c='@trim:tomato', seg=30)
        m.ball(0.24, 0.24, 0.24, at=(0, 0.91, -0.1), c='sky', s='glass', seg=26, rings=9, cut=(0, 90))
        m.cyl(0.075, 0.05, at=(0, 0.91, -0.1), c='soot', seg=16)
        m.lathe([(0, 0.96), (0.06, 0.96), (0.056, 1.03), (0.03, 1.07), (0, 1.075)], at=(0, 0, -0.1), c='g_red', s='glow', seg=16)
    with m.part('a4', (0, 0.9, -0.1), A_SPINY, 'a==4'):
        m.cyl(0.05, 0.12, at=(0, 0.86, -0.1), c='chrome', s='metal', seg=12)
        m.cyl(0.13, 0.05, at=(0, 0.97, -0.1), c='soot', seg=20)
        m.lathe([(0, 1.02), (0.105, 1.02), (0.1, 1.15), (0.06, 1.22), (0, 1.235)], at=(0, 0, -0.1), c='g_red', s='glow', seg=20)
        for a in (0, 180):
            with m.at(0, 1.0, -0.1, r=(0, a, 0)):
                horn(m, (0.1, 0, 0), (0, 0, -90), 1.35, '@trim:tomato', 'gloss')
    # --- SWITCHBOARD
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        for i in range(4):
            m.ring(0.1 - i * 0.004, 0.017, at=(-0.36, 0.022 + i * 0.03, 0.2), c='soot', s='gloss', seg=20, tseg=6)
    with m.part('b2', p, SWAY, 'b>=2'):
        pts = []
        for i in range(56):
            t = i / 55
            a = i * 72
            pts.append((-0.36 - 0.06 * math.sin(t * math.pi) + 0.034 * C(a), 0.74 - t * 0.5 + 0.034 * Si(a) * 0.4, -0.08 + t * 0.16 + 0.034 * Si(a)))
        m.tube(pts, 0.011, 'petrol', seg=5)
    with m.part('b3', (0, 0.9, -0.05), A_BOB, 'b==3'):
        m.cyl(0.03, 0.24, at=(0, 0.84, -0.12), c='chrome', s='metal', seg=10)
        for a, y in ((35, 1.02), (-35, 1.16)):
            handset(m, (0, y, -0.12), (0, a, 0), '@trim:petrol', 0.95)
    with m.part('b4', p, AIM, 'b==4'):
        # number please
        m.pad(0.74, 0.62, 0.16, at=(0, 0.72, -0.28), c='walnut', s='wood', b=0.03, n=2)
        m.box(0.66, 0.54, 0.03, at=(0, 0.76, -0.205), c='ink', s='matte', b=0.008)
        for i in range(7):
            for j in range(4):
                m.cyl(0.021, 0.02, at=(-0.27 + i * 0.09, 0.93 + j * 0.095, -0.19), c='brass', s='metal', seg=9, r=FWD)
                if (i * 5 + j * 3) % 7 == 0:
                    m.ball(0.014, at=(-0.27 + i * 0.09, 0.97 + j * 0.095, -0.17), c='g_amber', s='glow', seg=7, rings=5)
        for (x1, y1), (x2, y2), c in (((-0.27, 0.93), (0.09, 1.12), 'tomato'), ((0.27, 0.93), (-0.09, 1.21), 'mustard'), ((-0.09, 0.93), (0.27, 1.12), 'petrol'), ((-0.18, 1.02), (0.0, 1.21), 'pink')):
            m.tube([(x1, y1, -0.17), (x1 * 0.8 + x2 * 0.2, min(y1, y2) - 0.03, -0.08), (x1 * 0.2 + x2 * 0.8, y2 - 0.1, -0.08), (x2, y2, -0.17)], 0.013, c, seg=6, smooth=4)
    # --- PLEASE HOLD
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        with m.at(0.33, 0.05, 0.27, r=(0, 24, 0)):
            m.box(0.17, 0.025, 0.21, c='mustard', s='paper', b=0.004)
            m.box(0.16, 0.008, 0.2, at=(0, 0.025, 0), c='chalk', s='paper', b=0.002)
            m.tube([(-0.05, 0.045, 0.07), (0.07, 0.05, -0.05)], 0.011, 'tomato', seg=6)
    with m.part('c2', p, AIM, 'c>=2'):
        with m.at(-0.41, 0.3, 0.08, r=(-14, 14, 0)):
            m.pad(0.18, 0.13, 0.1, c='soot', b=0.025, n=2)
            m.box(0.14, 0.07, 0.01, at=(0, 0.035, 0.05), c='g_amber', s='screen', b=0.004)
            m.box(0.09, 0.012, 0.004, at=(0, 0.07, 0.058), c='ink', s='matte', b=0.001)
            m.box(0.06, 0.012, 0.004, at=(-0.015, 0.048, 0.058), c='ink', s='matte', b=0.001)
    with m.part('c3', p, A_BOB, 'c==3'):
        m.cyl(0.03, 0.14, at=(0, 0.84, -0.12), c='chrome', s='metal', seg=10)
        m.ball(0.05, at=(0, 0.99, -0.12), c='ink', seg=12, rings=8)
        horn(m, (0, 1.0, -0.12), (68, 0, 0), 2.1, '@trim:mustard', 'gloss')
    with m.part('c4', (0, 1.0, -0.1), A_SPINY, 'c==4'):
        # everyone on one line, nobody muted
        m.cyl(0.04, 0.14, at=(0, 0.84, -0.1), c='chrome', s='metal', seg=12)
        m.lathe([(0, 0.98), (0.12, 0.98), (0.13, 1.02), (0.08, 1.07), (0, 1.085)], at=(0, 0, -0.1), c='soot', seg=22)
        m.cyl(0.035, 0.02, at=(0, 1.08, -0.1), c='g_red', s='glow', seg=12)
        for a in (0, 120, 240):
            with m.at(0, 1.0, -0.1, r=(0, a, 0)):
                m.tube([(0, 0.02, 0.08), (0, 0.03, 0.24)], 0.034, '@trim:mustard', seg=9)
                handset(m, (0, 0.06, 0.3), None, '@hull:mustard', 0.85)
    return m


# ------------------------------------------------------------------ Desk Fan
def _blades(m, z, r, c, n=4, y=0.78):
    for i in range(n):
        with m.at(0, y, z, r=(0, 0, i * 360 / n)):
            m.slab([(-0.03, 0.03), (0.04, 0.03), (r * 0.42, r * 0.55), (r * 0.36, r * 0.92), (r * 0.1, r), (-r * 0.12, r * 0.7)], 0.012, at=(0, 0, 0), c=c, r=(-78, 0, 0), b=0.004)
    m.ball(0.06, 0.06, 0.05, at=(0, y, z + 0.02), c='@trim:brass', s='metal', seg=14, rings=9)


def _cage(m, z, r=0.33, y=0.78, spokes=14, c='chrome'):
    for dz, k in ((0.1, 0.62), (0.075, 0.86), (0.0, 1.0), (-0.09, 0.9)):
        m.ring(r * k, 0.009 if k < 1 else 0.016, at=(0, y, z + dz), c=c, s='metal', seg=30, tseg=5, r=FWD)
    for i in range(spokes):
        a = i * 360 / spokes
        m.tube([(0.05 * C(a), y + 0.05 * Si(a), z + 0.115), (r * 0.62 * C(a), y + r * 0.62 * Si(a), z + 0.1), (r * 0.9 * C(a), y + r * 0.9 * Si(a), z + 0.07), (r * C(a), y + r * Si(a), z), (r * 0.9 * C(a), y + r * 0.9 * Si(a), z - 0.09)], 0.005, c, 'metal', seg=4, caps=False)
    m.cyl(0.06, 0.012, at=(0, y, z + 0.112), c='@trim:brass', s='metal', seg=18, r=FWD)


def fan():
    m = Model('fan')
    m.lathe([(0, 0), (0.33, 0), (0.34, 0.03), (0.3, 0.09), (0.14, 0.13), (0.07, 0.17), (0, 0.17)], c='@hull:sky', seg=30)
    m.ring(0.33, 0.012, at=(0, 0.03, 0), c='@trim:brass', s='metal', seg=30, tseg=6)
    for i in range(3):
        m.box(0.05, 0.03, 0.035, at=(-0.07 + i * 0.07, 0.105, 0.2), c=('chalk', 'chalk', 'tomato')[i], b=0.008, r=(20, 0, 0))
    m.cyl(0.035, 0.5, at=(0, 0.15, -0.09), c='chrome', s='metal', seg=14)
    p = (0, 0.78, 0)
    with m.part('head', p, KICK):
        m.lathe([(0, -0.27), (0.06, -0.26), (0.11, -0.2), (0.12, -0.08), (0.085, -0.03), (0, -0.03)], at=(0, 0.78, 0), c='@hull:sky', seg=22, r=FWD)
        m.ball(0.06, at=(0, 0.66, -0.12), c='@hull:sky', seg=12, rings=8)
        _cage(m, 0.06)
    with m.part('blades', (0, 0.78, 0.04), A_SPINZ):
        _blades(m, 0.05, 0.29, 'chalk')
    # --- SPEED THREE
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        with m.at(0.25, 0.09, 0.17, r=(24, 28, 0)):
            m.cyl(0.075, 0.05, c='soot', seg=20)
            m.cyl(0.055, 0.03, at=(0, 0.05, 0), c='tomato', seg=18)
            m.box(0.012, 0.012, 0.05, at=(0, 0.078, 0.02), c='chalk', b=0.002)
    with m.part('a2', (0, 0.78, -0.3), A_SPINZ, 'a>=2'):
        for i in range(6):
            with m.at(0, 0.78, -0.27, r=(0, 0, i * 60)):
                m.box(0.05, 0.13, 0.012, at=(0, 0.03, 0), c='tomato', b=0.004, r=(0, 24, 0))
        m.ball(0.05, at=(0, 0.78, -0.28), c='brass', s='metal', seg=12, rings=8)
    with m.part('a3', p, KICK, 'a==3'):
        m.lathe([(0.35, 0), (0.37, 0.0), (0.4, 0.2), (0.415, 0.22), (0.4, 0.23), (0.375, 0.2), (0.345, 0.02)], at=(0, 0.78, 0.02), c='@trim:tomato', seg=32, r=FWD)
        for a in (45, 135, 225, 315):
            m.box(0.03, 0.03, 0.2, at=(0.36 * C(a), 0.765 + 0.36 * Si(a), -0.03), c='chrome', s='metal', b=0.006)
    with m.part('a4', p, KICK, 'a==4'):
        # nobody signed for this one
        m.lathe([(0.36, -0.22), (0.44, -0.24), (0.44, -0.16), (0.39, -0.08), (0.39, 0.16), (0.46, 0.34), (0.475, 0.35), (0.455, 0.36), (0.365, 0.17), (0.36, -0.2)], at=(0, 0.78, 0.02), c='@hull:tomato', seg=34, r=FWD)
        m.ring(0.39, 0.02, at=(0, 0.78, 0.05), c='chrome', s='metal', seg=32, tseg=6, r=FWD)
        for a in range(0, 360, 45):
            bolt(m, (0.4 * C(a), 0.78 + 0.4 * Si(a), 0.05), 0.02)
    with m.part('a4b', (0, 0.78, 0.26), A_SPINZ, 'a==4'):
        _blades(m, 0.25, 0.35, '@trim:tomato', 6)
    # --- LOOSE PAPER
    with m.part('b1', p, SWAY, 'b>=1'):
        for i, (x, c) in enumerate(((-0.2, 'petrol'), (-0.07, 'chalk'), (0.07, 'petrol'), (0.2, 'chalk'))):
            y = 0.78 + math.sqrt(max(0, 0.3 ** 2 - x * x)) * (1 if i % 2 else -1) * 0.8
            m.box(0.03, 0.006, 0.26, at=(x, y, 0.3), c=c, s='paper', b=0.002, r=(12 if i % 2 else -10, x * 60, 0))
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        for i in range(9):
            m.box(0.22, 0.02, 0.28, at=(-0.36, 0.0 + i * 0.021, -0.1), c=('chalk', 'paper', 'putty')[i % 3], s='paper', b=0.002, r=(0, (i * 13) % 17 - 8, 0))
        m.box(0.07, 0.05, 0.05, at=(-0.36, 0.19, -0.1), c='petrol', b=0.012)
    for i in range(4):
        with m.part(f'b3{i}', (0, 0.9, 0), (A_BOB, A_POP)[i % 2], 'b==3'):
            a = 30 + i * 85
            m.box(0.19, 0.007, 0.26, at=(0.44 * C(a), 0.8 + 0.36 * Si(a), 0.12 + (i % 3) * 0.1), c=('chalk', '@trim:petrol')[i % 2], s='paper', b=0.002, r=(50 + i * 40, i * 50, 30 * i))
    with m.part('b4', p, KICK, 'b==4'):
        with m.at(0, 1.15, -0.02, r=(-14, 0, 0)):
            m.box(0.5, 0.05, 0.36, c='@hull:petrol', b=0.01)
            m.box(0.47, 0.15, 0.335, at=(0.005, 0.045, 0.006), c='paper', s='paper', b=0.004)
            m.box(0.5, 0.05, 0.36, at=(0, 0.19, 0), c='@hull:petrol', b=0.01)
            m.box(0.22, 0.01, 0.12, at=(0, 0.238, 0.04), c='@trim:brass', s='metal', b=0.002)
        m.box(0.06, 0.09, 0.12, at=(0, 1.08, -0.02), c='chrome', s='metal', b=0.01)
    for i in range(3):
        with m.part(f'b4{i}', (0, 0.9, 0), A_BOB, 'b==4'):
            a = -10 + i * 100
            m.box(0.17, 0.007, 0.24, at=(0.47 * C(a), 0.76 + 0.3 * Si(a), 0.22), c='chalk', s='paper', b=0.002, r=(40 + i * 50, i * 40, 20))
    # --- AIR CONDITIONING
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        for i in range(3):
            m.ring(0.1, 0.016, at=(0.33, 0.02 + i * 0.03, -0.22), c='mustard', seg=20, tseg=6)
        m.box(0.06, 0.05, 0.08, at=(0.33, 0.1, -0.12), c='chalk', b=0.01)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        # a very small open window
        with m.at(-0.16, 0.13, -0.3, r=(0, 0, 0)):
            for x in (-0.14, 0.14):
                m.box(0.025, 0.34, 0.03, at=(x, 0, 0), c='chalk', b=0.005)
            for y in (0, 0.32):
                m.box(0.3, 0.025, 0.03, at=(0, y, 0), c='chalk', b=0.005)
            m.box(0.13, 0.28, 0.012, at=(0.2, 0.03, 0.045), c='sky', s='glass', b=0.003, r=(0, -50, 0))
    with m.part('c3', p, KICK, 'c==3'):
        m.pad(0.52, 0.24, 0.24, at=(0, 1.13, -0.06), c='bone', b=0.04, n=2)
        m.box(0.46, 0.09, 0.02, at=(0, 1.16, 0.055), c='ink', s='matte', b=0.005)
        for i in range(3):
            m.box(0.44, 0.008, 0.05, at=(0, 1.175 + i * 0.026, 0.065), c='@trim:mustard', b=0.002, r=(28, 0, 0))
        m.box(0.09, 0.035, 0.012, at=(0.16, 1.285, 0.06), c='g_blue', s='glow', b=0.004)
        for x in (-0.18, 0.18):
            m.box(0.03, 0.08, 0.06, at=(x, 1.07, -0.05), c='chrome', s='metal', b=0.006)
    with m.part('c4', p, KICK, 'c==4'):
        for a in (90, 180, 270):
            with m.at(0, 0, 0, r=(0, a, 0)):
                m.lathe([(0, 0.0), (0.075, 0.0), (0.09, 0.08), (0.06, 0.12), (0, 0.12)], at=(0, 0.78, 0.0), c='@hull:mustard', seg=16, r=FWD)
                _cage(m, 0.2, 0.26, spokes=9)
        m.cyl(0.13, 0.16, at=(0, 0.72, 0), c='@hull:mustard', seg=22)
        m.lathe([(0, 1.12), (0.09, 1.12), (0.1, 1.15), (0.05, 1.21), (0, 1.22)], c='@trim:brass', s='metal', seg=18)
        m.cyl(0.03, 0.3, at=(0, 0.85, 0), c='chrome', s='metal', seg=10)
    return m


# ------------------------------------------------------------------ Overhead Projector
def _phead(m, at, r=None, k=1.0, c='@hull:plum'):
    """The mirror box on the arm: light goes up into it and comes out of the front."""
    with m.at(*at, r=r, s=k):
        m.pad(0.22, 0.15, 0.19, at=(0, -0.05, 0), c=c, b=0.04, n=2)
        m.box(0.21, 0.012, 0.23, at=(0, 0.115, -0.045), c='chrome', s='metal', b=0.004, r=(-32, 0, 0))
        m.cyl(0.075, 0.07, at=(0, 0.02, 0.08), c='ink', s='gloss', seg=20, r=FWD)
        m.ring(0.074, 0.012, at=(0, 0.02, 0.148), c='@trim:brass', s='metal', seg=20, tseg=6, r=FWD)
        m.ball(0.062, 0.062, 0.03, at=(0, 0.02, 0.14), c='g_warm', s='glow', seg=16, rings=8)


def projector():
    m = Model('projector')
    foot(m, 0.36)
    m.cyl(0.08, 0.1, at=(0, 0.05, 0), c='chrome', s='metal', seg=16)
    p = (0, 0.14, 0)
    with m.part('body', p, AIM):
        m.pad(0.62, 0.25, 0.54, at=(0, 0.13, 0), c='@hull:plum', b=0.05, n=2)
        m.box(0.5, 0.018, 0.44, at=(0, 0.375, 0.01), c='ink', s='matte', b=0.006)
        m.box(0.43, 0.014, 0.37, at=(0, 0.386, 0.01), c='g_warm', s='screen', b=0.004)
        # slide one of eighty-four
        for i in range(4):
            m.box(0.05, 0.004, 0.05 + 0.055 * i, at=(-0.12 + i * 0.075, 0.401, 0.13 - (0.05 + 0.055 * i) / 2), c=('petrol', 'petrol', 'mustard', 'tomato')[i], s='matte', b=0.001)
        for i in range(4):
            m.box(0.012, 0.09, 0.03, at=(0.309, 0.19, -0.12 + i * 0.075), c='ink', s='matte', b=0.003)
        m.cyl(0.03, 0.02, at=(-0.2, 0.25, 0.265), c='tomato', seg=14, r=FWD)
        m.box(0.06, 0.62, 0.05, at=(-0.27, 0.36, -0.2), c='chrome', s='metal', b=0.012)
        m.box(0.035, 0.03, 0.26, at=(-0.2, 0.93, -0.12), c='chrome', s='metal', b=0.008, r=(0, 48, 0))
        knob(m, 0.035, (-0.27, 0.66, -0.235), rr=(-90, 0, 0))
    with m.part('head', (0, 0.95, 0), KICK):
        _phead(m, (0, 0.93, 0.0))
    # --- BULB
    with m.part('a1', p, AIM, 'a>=1'):
        with m.at(0.37, 0.24, 0.12):
            m.cyl(0.05, 0.03, at=(0, -0.02, 0), c='soot', seg=14)
            m.cyl(0.03, 0.05, at=(0, 0.01, 0), c='brass', s='metal', seg=12)
            m.ball(0.058, 0.065, 0.058, at=(0, 0.11, 0), c='g_amber', s='glow', seg=14, rings=10)
    with m.part('a2', p, AIM, 'a>=2'):
        for i in range(6):
            m.box(0.42, 0.13, 0.014, at=(0, 0.16, -0.29 - i * 0.022), c='chrome' if i % 2 else 'tomato', s='metal' if i % 2 else 'gloss', b=0.004)
    with m.part('a3', p, A_BOB, 'a==3'):
        m.lathe([(0, 1.09), (0.15, 1.09), (0.16, 1.12), (0.1, 1.2), (0.09, 1.24), (0, 1.24)], c='@trim:tomato', seg=22)
        for i in range(5):
            a = i * 72
            m.box(0.012, 0.09, 0.05, at=(0.12 * C(a), 1.11, 0.12 * Si(a)), c='g_red', s='glow', b=0.003, r=(0, -a, 0))
        m.tube([(0, 1.24, 0), (0.03, 1.3, 0), (-0.02, 1.36, 0)], [0.035, 0.028, 0.012], 'putty_d', 'fabric', seg=8, smooth=3)
    with m.part('a4', (0, 1.05, 0), A_BOB, 'a==4'):
        for a, h, r in ((0, 0.42, 0.1), (72, 0.28, 0.07), (144, 0.33, 0.075), (216, 0.26, 0.07), (288, 0.31, 0.07)):
            x, z = (0, 0) if a == 0 else (0.11 * C(a), 0.11 * Si(a))
            m.lathe([(0, 0), (r, 0.03), (r * 1.15, h * 0.28), (r * 0.7, h * 0.6), (r * 0.2, h * 0.9), (0, h)], at=(x, 1.07, z), c='g_red' if a else 'g_amber', s='glow', seg=12)
        m.lathe([(0, 1.05), (0.2, 1.05), (0.22, 1.1), (0.19, 1.1), (0, 1.07)], c='soot', seg=22)
    # --- TRANSPARENCIES
    with m.part('b1', (0, 0.95, 0), KICK, 'b>=1'):
        m.ring(0.098, 0.024, at=(0, 0.95, 0.12), c='petrol', seg=22, tseg=8, r=FWD)
    with m.part('b2', p, AIM, 'b>=2'):
        m.tube([(0.36, 0.16, -0.14), (0.42, 0.62, 0.02)], 0.012, 'chrome', 'metal', seg=6)
        m.tube([(0.42, 0.62, 0.02), (0.445, 0.82, 0.09)], 0.008, 'petrol', seg=6)
        m.ball(0.022, at=(0.447, 0.835, 0.095), c='g_red', s='glow', seg=9, rings=6)
    with m.part('b3', (0, 0.95, 0), KICK, 'b==3'):
        for sx in (-1, 1):
            _phead(m, (sx * 0.27, 0.98, -0.03), (0, sx * 22, 0), 0.85, '@trim:petrol')
        m.box(0.5, 0.03, 0.04, at=(0, 1.0, -0.12), c='chrome', s='metal', b=0.008)
    with m.part('b4', (0, 1.16, -0.02), A_SPINY, 'b==4'):
        m.lathe([(0, 1.13), (0.32, 1.13), (0.34, 1.15), (0.34, 1.2), (0.28, 1.21), (0.1, 1.2), (0, 1.2)], at=(0, 0, -0.02), c='@trim:petrol', seg=32)
        for i in range(20):
            a = i * 18
            m.box(0.012, 0.085, 0.1, at=(0.26 * Si(a), 1.195, -0.02 + 0.26 * C(a)), c='chalk' if i % 5 else 'mustard', s='paper', b=0.002, r=(0, a, 0))
        m.cyl(0.05, 0.05, at=(0, 1.2, -0.02), c='chrome', s='metal', seg=16)
    with m.part('b4b', (0, 0.95, 0), KICK, 'b==4'):
        for sx in (-1, 1):
            _phead(m, (sx * 0.25, 0.92, -0.05), (0, sx * 30, 0), 0.8, '@hull:petrol')
        m.cyl(0.05, 0.1, at=(0, 1.05, -0.02), c='chrome', s='metal', seg=14)
    # --- NEXT SLIDE
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        for i in range(6):
            m.box(0.24, 0.007, 0.2, at=(-0.36, 0.055 + i * 0.011, 0.22), c=('sky', 'mustard', 'chalk')[i % 3], s='paper', b=0.002, r=(0, 20 + (i * 17) % 13, 0))
    with m.part('c2', p, SWAY, 'c>=2'):
        m.tube([(0.2, 0.2, 0.27), (0.27, 0.08, 0.36), (0.38, 0.08, 0.33)], 0.01, 'ink', 'matte', seg=5, smooth=4)
        m.pad(0.07, 0.04, 0.13, at=(0.4, 0.06, 0.29), c='mustard', b=0.015, n=2)
        m.cyl(0.018, 0.012, at=(0.4, 0.098, 0.27), c='tomato', seg=10)
    with m.part('c3', (0, 1.12, 0), KICK, 'c==3'):
        m.cyl(0.025, 0.12, at=(0, 1.04, -0.05), c='chrome', s='metal', seg=9)
        m.lathe([(0, -0.2), (0.09, -0.18), (0.13, -0.06), (0.13, 0.12), (0.115, 0.12), (0.11, 0.05), (0, 0.04)], at=(0, 1.26, 0), c='@trim:mustard', seg=22, r=FWD)
        m.cyl(0.1, 0.01, at=(0, 1.26, 0.09), c='g_warm', s='glow', seg=20, r=FWD)
        for a in (0, 90, 180, 270):
            with m.at(0, 1.26, 0.12, r=(0, 0, a)):
                m.box(0.17, 0.12, 0.008, at=(0, 0.12, 0.02), c='ink', s='matte', b=0.002, r=(38, 0, 0))
    with m.part('c4', (0, 1.1, -0.03), A_BOB, 'c==4'):
        pts = [(-0.13, 1.42, -0.03), (-0.1, 1.53, -0.03), (0.0, 1.57, -0.03), (0.11, 1.52, -0.03), (0.12, 1.41, -0.03), (0.03, 1.33, -0.03), (0.0, 1.25, -0.03)]
        m.tube(pts, 0.05, '@trim:mustard', seg=12, smooth=5)
        m.ball(0.062, at=(0, 1.13, -0.03), c='@trim:mustard', seg=16, rings=10)
        for sx in (-1, 1):
            m.box(0.05, 0.24, 0.04, at=(sx * 0.24, 1.0, -0.06), c='rose', s='skin', b=0.018, r=(0, 0, -sx * 10))
            m.pad(0.08, 0.09, 0.05, at=(sx * 0.27, 1.22, -0.06), c='rose', s='skin', b=0.02, n=2)
    return m


# ------------------------------------------------------------------ Internal Mail
def _capsule(m, at, c='@trim:tomato', r=None, k=1.0):
    with m.at(*at, r=r, s=k):
        m.cyl(0.062, 0.19, at=(0, -0.095, 0), c='chalk', seg=16)
        for y in (-0.11, 0.075):
            m.cyl(0.075, 0.04, at=(0, y, 0), c=c, s='fabric', seg=16)
        m.cyl(0.03, 0.02, at=(0, 0.112, 0), c='brass', s='metal', seg=10)


def _pipe(m, pts, r=0.095, c='sky'):
    m.tube(pts, r, c, 'glass', seg=14, smooth=5, caps=False)
    # rails along it, or nobody sees the glass
    for a in (35, 145, 270):
        dx, dy, dz = r * C(a), r * Si(a) * 0.45, r * Si(a)
        m.tube([(x + dx * (0.55 if i in (0, len(pts) - 1) else 0.8), y + dy, z + dz) for i, (x, y, z) in enumerate(pts)], 0.013, '@trim:brass', 'metal', seg=5, smooth=5)


def tube():
    m = Model('tube')
    m.lathe([(0, 0), (0.42, 0), (0.43, 0.03), (0.4, 0.07), (0, 0.07)], c='soot', seg=34)
    m.ring(0.4, 0.012, at=(0, 0.07, 0), c='@trim:brass', s='metal', seg=34, tseg=6)
    m.pad(0.62, 0.42, 0.36, at=(0, 0.07, -0.13), c='@hull:walnut', s='gloss', b=0.05, n=2)
    m.box(0.5, 0.2, 0.02, at=(0, 0.2, 0.05), c='@trim:brass', s='metal', b=0.006)
    m.box(0.3, 0.03, 0.02, at=(0, 0.35, 0.06), c='ink', s='matte', b=0.004)
    m.text('MAIL', 0.1, at=(0, 0.26, 0.064), c='ink')
    p = (0, 0.5, 0)
    # the mouth
    with m.part('mouth', (0.17, 0.5, 0.02), POP):
        m.lathe([(0.1, 0.49), (0.11, 0.49), (0.12, 0.62), (0.17, 0.74), (0.235, 0.8), (0.24, 0.81), (0.22, 0.81), (0.15, 0.75), (0.1, 0.63)], at=(0.17, 0, 0.0), c='@trim:brass', s='metal', seg=26)
        m.cyl(0.1, 0.01, at=(0.17, 0.6, 0.0), c='ink', s='matte', seg=20)
    m.cyl(0.11, 0.06, at=(-0.17, 0.48, -0.1), c='@trim:brass', s='metal', seg=20)
    _pipe(m, [(-0.17, 0.52, -0.1), (-0.17, 1.0, -0.1), (-0.13, 1.26, -0.1), (0.02, 1.34, -0.1), (0.2, 1.3, -0.1), (0.33, 1.18, -0.1)])
    for x, y, r in ((-0.17, 0.8, None), (-0.03, 1.325, (0, 0, -78)), (0.33, 1.18, (0, 0, -135))):
        m.ring(0.1, 0.018, at=(x, y, -0.1), c='@trim:brass', s='metal', seg=20, tseg=6, r=r)
    with m.part('cap', (-0.17, 0.66, -0.1), BOB):
        _capsule(m, (-0.17, 0.68, -0.1))
    # --- VACUUM
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        m.cyl(0.11, 0.24, at=(0.34, 0.2, -0.2), c='tomato', seg=20, r=(0, 0, -90))
        for i in range(4):
            m.ring(0.112, 0.01, at=(0.38 + i * 0.05, 0.2, -0.2), c='soot', seg=20, tseg=5, r=(0, 0, 90))
    with m.part('a2', (0.17, 0.8, 0), POP, 'a>=2'):
        m.lathe([(0.23, 0.8), (0.24, 0.8), (0.31, 0.88), (0.33, 0.9), (0.3, 0.9), (0.225, 0.82)], at=(0.17, 0, 0), c='tomato', seg=28)
    with m.part('a3', p, POP, 'a==3'):
        for x, z in ((0.32, 0.28), (-0.08, 0.3)):
            m.tube([(0.1, 0.42, 0.04), (x * 0.8, 0.44, z * 0.8), (x, 0.5, z)], 0.06, 'chrome', 'metal', seg=12, smooth=4)
            m.lathe([(0.06, 0.48), (0.075, 0.48), (0.09, 0.58), (0.16, 0.68), (0.165, 0.69), (0.15, 0.69), (0.07, 0.58)], at=(x, 0, z), c='@trim:tomato', seg=22)
    with m.part('a4', (0.12, 0.8, 0.05), SWAY, 'a==4'):
        m.lathe([(0.12, 0.76), (0.2, 0.8), (0.24, 0.94), (0.36, 1.1), (0.52, 1.17), (0.53, 1.185), (0.5, 1.185), (0.33, 1.12), (0.2, 0.96)], at=(0.14, 0, 0.05), c='@trim:tomato', seg=32)
        m.cyl(0.19, 0.01, at=(0.14, 0.95, 0.05), c='ink', s='matte', seg=24)
    # --- CAPSULE
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        _capsule(m, (-0.4, 0.17, 0.16), 'petrol')
        _capsule(m, (-0.31, 0.115, 0.31), 'petrol', (0, 40, 90))
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        m.cyl(0.075, 0.22, at=(0.42, 0.03, 0.2), c='chrome', s='metal', seg=18)
        m.cyl(0.085, 0.03, at=(0.42, 0.25, 0.2), c='petrol', seg=18)
        m.cyl(0.085, 0.03, at=(0.42, 0.02, 0.2), c='petrol', seg=18)
    with m.part('b3', (0, 0, 0), STILL, 'b==3'):
        m.tube([(-0.28, 0.4, 0.1), (-0.34, 0.75, 0.1), (-0.05, 0.9, 0.1), (-0.36, 1.1, 0.1), (-0.05, 1.24, 0.06), (-0.14, 1.5, 0.0), (0.1, 1.6, -0.05)], 0.06, '@trim:petrol', 'gloss', seg=12, smooth=3)
        for x, y in ((-0.34, 0.75), (-0.05, 0.9), (-0.36, 1.1), (-0.05, 1.24)):
            m.ball(0.075, at=(x, y, 0.1 if y < 1.2 else 0.06), c='brass', s='metal', seg=12, rings=8)
    with m.part('b4', (0, 1.4, -0.1), BOB, 'b==4'):
        _capsule(m, (0, 1.62, -0.1), '@trim:petrol', (0, 0, -68), 2.3)
        m.cyl(0.03, 0.2, at=(0, 1.32, -0.1), c='chrome', s='metal', seg=10)
    # --- EXPRESS
    with m.part('c1', (-0.3, 0.6, 0.05), SWAY, 'c>=1'):
        m.cyl(0.011, 0.5, at=(-0.33, 0.45, 0.02), c='chrome', s='metal', seg=6)
        m.slab([(0, 0), (0.0, 0.17), (-0.25, 0.085)], 0.014, at=(-0.33, 0.77, 0.027), c='mustard', s='fabric', r=(-90, 0, 0), b=0.003)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        _pipe(m, [(0.33, 1.18, -0.1), (0.4, 1.06, -0.1), (0.42, 0.8, -0.16), (0.42, 0.4, -0.22)], 0.08)
        m.ring(0.085, 0.016, at=(0.42, 0.8, -0.16), c='mustard', seg=18, tseg=6)
        m.ring(0.085, 0.016, at=(0.42, 0.42, -0.22), c='mustard', seg=18, tseg=6)
    with m.part('c3', (0, 0, 0), STILL, 'c==3'):
        m.cyl(0.11, 0.06, at=(0.02, 0.48, -0.24), c='@trim:mustard', seg=18)
        _pipe(m, [(0.02, 0.52, -0.24), (0.02, 1.2, -0.24), (0.06, 1.46, -0.22), (0.2, 1.54, -0.18), (0.36, 1.5, -0.12)])
        for x, y, r in ((0.02, 0.95, None), (0.2, 1.54, (0, 0, -90)), (0.36, 1.5, (0, 0, -100))):
            m.ring(0.1, 0.02, at=(x, y, -0.24 if y < 1 else -0.18 if x < 0.3 else -0.12), c='@trim:mustard', seg=18, tseg=6, r=r)
    with m.part('c3c', (0.02, 0.8, -0.24), POP, 'c==3'):
        _capsule(m, (0.02, 0.78, -0.24), 'mustard')
    with m.part('c4', (0, 1.4, -0.05), BOB, 'c==4'):
        # the hand from the stamp
        m.cyl(0.02, 0.3, at=(0, 1.32, -0.05), c='chrome', s='metal', seg=8)
        with m.at(0, 1.7, -0.05):
            m.pad(0.24, 0.24, 0.09, at=(0.08, -0.12, 0), c='chalk', b=0.05, n=3)
            m.tube([(0.02, 0.07, 0), (-0.34, 0.07, 0)], [0.046, 0.034], 'chalk', seg=10)
            for i in range(3):
                m.tube([(0.02, 0.0 - i * 0.065, 0.03), (-0.09, 0.0 - i * 0.065, 0.045), (-0.02, 0.0 - i * 0.065, 0.075)], 0.034, 'chalk', seg=8, smooth=3)
            m.tube([(0.1, 0.1, 0), (0.04, 0.2, 0)], [0.042, 0.032], 'chalk', seg=9)
            m.pad(0.11, 0.27, 0.13, at=(0.24, -0.135, 0), c='@trim:mustard', s='fabric', b=0.02, n=2)
    return m


MORE = {'landline': landline, 'fan': fan, 'projector': projector, 'tube': tube}
