"""Thumbtacks, the Telephone, the Ruler Catapult and the Desk Lamp. Same rules as towers.py."""
import math
from kit import Model, mix
from towers import STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX, A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX, FLICK, FWD, SIDE, C, Si, foot, keys, screen, cup, coins
from towers2 import knob, horn, gear, bolt


# ------------------------------------------------------------------ Thumbtacks
def tack(m, at, r=None, c='tomato', k=1.0, long=True):
    with m.at(*at, r=r):
        if long:
            m.lathe([(0.0, 0.0), (0.05 * k, 0.0), (0.05 * k, 0.012 * k), (0.026 * k, 0.03 * k), (0.024 * k, 0.075 * k), (0.04 * k, 0.1 * k), (0.036 * k, 0.112 * k), (0, 0.116 * k)], c=c, s='gloss', seg=12)
        else:
            m.ball(0.055 * k, 0.026 * k, 0.055 * k, at=(0, 0, 0), c=c, s='metal' if c in ('brass', 'chrome') else 'gloss', seg=12, rings=5, cut=(0, 90))
        m.cyl(0.006 * k, 0.09 * k, at=(0, -0.088 * k, 0), c='chrome', s='metal', seg=5, top=0.005 * k)


def tacks():
    m = Model('tacks')
    foot(m, 0.36)
    p = (0, 0.3, 0)
    CS = ('tomato', 'mustard', 'petrol', 'chalk', 'brass')
    with m.part('stand', p, AIM):
        for sx in (-1, 1):
            m.tube([(sx * 0.2, 0.05, 0.12), (sx * 0.24, 0.32, 0.02), (sx * 0.24, 0.5, -0.12)], 0.02, 'chrome', 'metal', seg=7, smooth=3)
        m.tube([(-0.2, 0.06, -0.2), (-0.24, 0.42, -0.16), (0.24, 0.42, -0.16), (0.2, 0.06, -0.2)], 0.02, 'chrome', 'metal', seg=7, smooth=2)
    with m.part('box', p, KICK):
        # a box that went over
        with m.at(0, 0.27, -0.24, r=(24, 0, 0)):
            m.box(0.52, 0.03, 0.5, at=(0, 0, 0.25), c='@hull:rose', s='paper', b=0.006)
            for sx in (-1, 1):
                m.box(0.03, 0.36, 0.5, at=(sx * 0.245, 0, 0.25), c='@hull:rose', s='paper', b=0.006)
            m.box(0.52, 0.36, 0.03, at=(0, 0, 0.01), c='@hull:rose', s='paper', b=0.006)
            m.box(0.52, 0.03, 0.34, at=(0, 0.345, 0.17), c='@hull:rose', s='paper', b=0.006)
            m.box(0.4, 0.004, 0.26, at=(0, 0.375, 0.16), c='@trim:chalk', s='paper', b=0.001)
            m.box(0.52, 0.02, 0.15, at=(0, 0.35, 0.39), c='@hull:rose', s='paper', b=0.004, r=(-38, 0, 0))
            m.box(0.52, 0.02, 0.16, at=(0, 0.0, 0.56), c='@hull:rose', s='paper', b=0.004, r=(26, 0, 0))
            m.box(0.46, 0.2, 0.38, at=(0, 0.03, 0.24), c='walnut_d', s='matte', b=0.03)
            for i in range(26):
                x = ((i * 0.618) % 1 - 0.5) * 0.4
                z = 0.12 + ((i * 0.7549 + 0.13) % 1) * 0.4
                tack(m, (x, 0.23 - max(0, z - 0.36) * 0.9, z), ((i * 67) % 150 - 75, i * 41, (i * 97) % 160 - 80), CS[i % 5], 0.95)
        with m.at(0, 0.66, -0.155, r=(24, 0, 0)):
            tack(m, (0, 0.015, 0.05), (90, 0, 0), '@trim:tomato', 1.5)
    # --- POINT
    with m.part('a1', p, KICK, 'a>=1'):
        for i in range(4):
            for sx in (-1, 1):
                tack(m, (sx * 0.275, 0.33 + (i % 2) * 0.14, -0.13 + i * 0.1), (0, 0, sx * 90), 'brass', 0.95, False)
    with m.part('a2', p, A_BOB, 'a>=2'):
        for i, (x, c) in enumerate(((-0.18, 'tomato'), (0.0, 'brass'), (0.18, 'petrol'))):
            with m.at(x, 0.63, -0.17, r=(-12, 0, -x * 70)):
                m.cyl(0.011, 0.2, c='chrome', s='metal', seg=7)
                m.ball(0.042, at=(0, 0.22, 0), c=c, seg=12, rings=8)
    with m.part('a3', p, A_BOB, 'a==3'):
        # out of a very expensive sofa
        m.pad(0.62, 0.2, 0.42, at=(0, 0.72, -0.12), c='leather', s='gloss', b=0.08, n=4, puff=0.02)
        for i in range(7):
            for z in (0.075, -0.315):
                m.ball(0.034, 0.034, 0.024, at=(-0.24 + i * 0.08, 0.77, z), c='brass', s='metal', seg=10, rings=6)
        for i, (x, a) in enumerate(((-0.16, -16), (0.0, 0), (0.16, 16))):
            with m.at(x, 0.9, -0.12, r=(0, 0, -a)):
                m.cyl(0.024, 0.32, c='steel', s='metal', seg=10, top=0.02)
                m.ball(0.09, 0.05, 0.09, at=(0, 0.33, 0), c='@trim:tomato', s='gloss', seg=16, rings=8)
    with m.part('a4', p, A_BOB, 'a==4'):
        # every bill since 1974
        m.box(0.66, 0.05, 0.34, at=(0, 0.72, -0.14), c='@trim:walnut', s='wood', b=0.015)
        for i, (x, h) in enumerate(((-0.22, 0.78), (0.0, 0.96), (0.22, 0.78))):
            m.cyl(0.08, 0.03, at=(x, 0.77, -0.14), c='brass', s='metal', seg=18)
            m.cyl(0.019, h, at=(x, 0.79, -0.14), c='chrome', s='metal', seg=9, top=0.001)
            for k in range(8 + (i == 1) * 2):
                m.box(0.17, 0.007, 0.2, at=(x, 0.84 + k * 0.045, -0.14), c=('chalk', 'pink', 'paper', 'mint', 'mustard')[(k + i * 2) % 5], s='paper', b=0.001, r=((k * 7) % 11 - 5, k * 37, (k * 5) % 9 - 4))
    # --- BOX
    with m.part('b1', p, KICK, 'b>=1'):
        # it does not close any more
        for i in range(20):
            a = i * 137.5
            r = 0.028 * math.sqrt(i) * 1.45
            tack(m, (r * C(a) * 1.3, 0.71 + 0.055 * (1 - i / 20), -0.14 + r * Si(a)), ((i * 53) % 140 - 70, i * 47, (i * 71) % 120 - 60), CS[(i * 2) % 5], 0.95)
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        with m.at(-0.4, 0, 0.14, r=(0, 26, 0)):
            m.box(0.24, 0.2, 0.28, c='petrol', s='paper', b=0.006)
            m.box(0.26, 0.05, 0.3, at=(0, 0.17, 0), c='chalk', s='paper', b=0.006)
            m.box(0.15, 0.08, 0.006, at=(0, 0.05, 0.141), c='chalk', s='paper', b=0.002)
            tack(m, (0, 0.09, 0.146), (90, 0, 0), 'tomato', 0.9, False)
            tack(m, (-0.05, 0.22, 0.05), (100, 20, 0), 'mustard', 0.9)
            tack(m, (0.06, 0.22, -0.03), (80, 120, 0), 'tomato', 0.9)
    with m.part('b3', p, A_BOB, 'b==3'):
        # one wholesale jar
        with m.at(0, 0.74, -0.14):
            m.lathe([(0, 0), (0.2, 0), (0.22, 0.02), (0.2, 0.03), (0, 0.03)], c='@trim:petrol', seg=26)
            for i in range(34):
                a, r = i * 137.5, 0.03 * math.sqrt((i * 7) % 34)
                tack(m, (r * C(a), 0.05 + (i % 9) * 0.036, r * Si(a)), (i * 67, i * 41, i * 97), CS[i % 4], 0.95)
            m.lathe([(0.2, 0.03), (0.21, 0.05), (0.21, 0.36), (0.16, 0.42), (0.16, 0.42)], c='glass', s='glass', seg=26)
            m.lathe([(0, 0.42), (0.18, 0.42), (0.185, 0.44), (0.185, 0.5), (0.17, 0.52), (0, 0.52)], c='@trim:petrol', seg=26)
            m.box(0.2, 0.12, 0.01, at=(0, 0.14, 0.212), c='chalk', s='paper', b=0.004)
            m.text('10 000', 0.058, at=(0, 0.177, 0.219), c='ink')
    with m.part('b4', p, KICK, 'b==4'):
        # it was heavier than it looked
        with m.at(0, 0.8, -0.16, r=(20, -8, 7)):
            for y in (0.0, 0.16, 0.32):
                for sz in (-1, 1):
                    m.box(0.76, 0.13, 0.03, at=(0, y, sz * 0.23), c='oak', s='wood', b=0.008)
                for sx in (-1, 1):
                    m.box(0.03, 0.13, 0.46, at=(sx * 0.37, y, 0), c='oak', s='wood', b=0.008)
            m.box(0.74, 0.03, 0.46, at=(0, 0, 0), c='oak', s='wood', b=0.006)
            for sx in (-1, 1):
                for sz in (-1, 1):
                    m.box(0.07, 0.5, 0.05, at=(sx * 0.34, -0.01, sz * 0.23), c='@hull:petrol', b=0.01)
            m.text('TACKS', 0.16, at=(0, 0.17, 0.247), c='@trim:petrol', depth=0.008)
            m.box(0.68, 0.36, 0.42, at=(0, 0.03, 0), c='walnut_d', s='matte', b=0.03)
            for i in range(44):
                x = ((i * 0.618) % 1 - 0.5) * 0.64
                z = ((i * 0.7549 + 0.13) % 1 - 0.5) * 0.4
                tack(m, (x, 0.41 + 0.09 * (1 - (x / 0.32) ** 2) * (1 - (z / 0.2) ** 2), z), ((i * 67) % 150 - 75, i * 41, (i * 97) % 160 - 80), CS[i % 5], 1.05)
    # --- SHOES
    with m.part('c1', p, KICK, 'c>=1'):
        # a scoop from the sweet shop
        with m.at(0.2, 0.42, 0.3, r=(24, -14, 0)):
            m.lathe([(0.085, -0.1), (0.09, 0.1)], c='mustard', s='metal', seg=16, r=(90, 0, 0), arc=(0, 180))
            m.lathe([(0.082, 0.1), (0.082, -0.1)], c='mustard', s='metal', seg=16, r=(90, 0, 0), arc=(0, 180))
            m.tube([(0, -0.04, -0.09), (0.01, 0.02, -0.2), (0.02, 0.05, -0.3)], [0.026, 0.02, 0.026], 'walnut', 'wood', seg=9)
            for i in range(4):
                tack(m, (-0.03 + (i % 2) * 0.06, -0.04, -0.05 + i * 0.04), (i * 70, i * 50, i * 33), CS[i], 0.9)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        m.ball(0.11, 0.03, 0.09, at=(0.36, 0.015, 0.26), c='pink', s='gloss', seg=18, rings=8)
        m.ball(0.06, 0.05, 0.05, at=(0.38, 0.04, 0.24), c='pink', s='gloss', seg=14, rings=8)
        m.tube([(0.37, 0.05, 0.24), (0.33, 0.18, 0.18), (0.27, 0.3, 0.1)], [0.03, 0.009, 0.02], 'pink', 'gloss', seg=8, smooth=4)
        with m.at(0.42, 0.0, 0.02, r=(0, -30, 0)):
            for i in range(3):
                m.box(0.06, 0.02, 0.2, at=(-0.04 + i * 0.05, 0.005 + i * 0.012, 0), c=('chalk', 'mint', 'chalk')[i], s='paper', b=0.004, r=(0, i * 9, 0))
    with m.part('c3', p, A_BOB, 'c==3'):
        # pins up: every parent knows this one
        m.pad(0.46, 0.2, 0.34, at=(0, 0.72, -0.14), c='@trim:mustard', b=0.06, n=3)
        m.box(0.06, 0.24, 0.04, at=(0, 0.91, -0.22), c='brass', s='metal', b=0.008)
        for sx in (-1, 1):
            m.box(0.05, 0.19, 0.07, at=(sx * 0.12, 0.91, -0.07), c='brass', s='metal', b=0.008)
        m.tube([(0.22, 0.8, -0.14), (0.4, 0.8, -0.16), (0.46, 0.6, -0.2), (0.42, 0.06, -0.26)], 0.028, 'chalk', seg=8, smooth=4)
    with m.part('c4', p, A_BOB, 'c==4'):
        # there is always one you do not see
        def brick(x, y, z, nx, nz, c, r=(0, 0, 0)):
            with m.at(x, y, z, r=r):
                m.box(nx * 0.1, 0.11, nz * 0.1, c=c, b=0.007)
                for i in range(nx):
                    for j in range(nz):
                        m.cyl(0.031, 0.024, at=((i - (nx - 1) / 2) * 0.1, 0.108, (j - (nz - 1) / 2) * 0.1), c=c, seg=12, b=0.005)
        brick(-0.2, 0.73, -0.12, 4, 2, '@trim:mustard')
        brick(0.21, 0.73, -0.12, 4, 2, 'petrol')
        brick(0.0, 0.84, -0.16, 4, 2, '@hull:tomato')
        brick(-0.25, 0.84, -0.1, 2, 2, 'leaf_l', (0, 12, 0))
        brick(0.27, 0.84, -0.12, 2, 2, 'chalk', (0, -9, 0))
        brick(-0.06, 0.95, -0.15, 2, 2, 'sky')
        brick(0.12, 0.96, -0.14, 2, 2, '@trim:mustard', (0, 20, 0))
        brick(0.02, 1.07, -0.15, 2, 1, '@hull:tomato', (0, -14, 0))
        brick(-0.36, 0.7, 0.16, 2, 1, 'petrol', (24, 30, 90))
        brick(0.36, 0.68, 0.16, 2, 1, 'tomato', (60, -20, 14))
    return m


# ------------------------------------------------------------------ Telephone
def handset(m, at, r=None, c='@hull:leaf_l', k=1.0):
    """The part you hold, lying along x."""
    with m.at(*at, r=r, s=k):
        m.tube([(-0.2, 0.0, 0), (-0.15, 0.05, 0), (0, 0.065, 0), (0.15, 0.05, 0), (0.2, 0.0, 0)], [0.036, 0.034, 0.03, 0.034, 0.036], c, seg=10, smooth=3)
        for sx in (-1, 1):
            m.lathe([(0, -0.05), (0.062, -0.05), (0.068, -0.03), (0.055, 0.015), (0.03, 0.035), (0, 0.035)], at=(sx * 0.2, -0.012, 0), c=c, seg=18)
            m.cyl(0.05, 0.006, at=(sx * 0.2, -0.067, 0), c='ink', s='matte', seg=14)


# ------------------------------------------------------------------ Landline
def phone():
    m = Model('phone')
    foot(m, 0.35)
    m.cyl(0.08, 0.2, at=(0, 0.05, 0), c='chrome', s='metal', seg=16)
    p = (0, 0.24, 0)
    with m.part('body', p, AIM):
        # avocado green, like the bathroom at home
        m.slab([(-0.33, -0.26), (0.33, -0.26), (0.36, 0.0), (0.33, 0.32), (-0.33, 0.32), (-0.36, 0.0)], 0.07, at=(0, 0.22, 0), c='@hull:leaf_l', b=0.03)
        m.slab([(-0.28, 0), (0.28, 0), (0.24, 0.29), (-0.24, 0.29)], 0.42, at=(0, 0.27, -0.2), c='@hull:leaf_l', r=(0, 0, 0), b=0.05)
        for sx in (-1, 1):
            m.pad(0.07, 0.08, 0.13, at=(sx * 0.15, 0.64, -0.1), c='@trim:bone', b=0.02, n=2)
    with m.part('set', (0, 0.72, -0.1), KICK):
        handset(m, (0, 0.77, -0.1), k=1.18)
    with m.part('dial', p, AIM, 'b<1'):
        with m.at(0, 0.4, 0.2, r=(52, 0, 0)):
            m.cyl(0.185, 0.03, at=(0, 0, 0), c='@trim:bone', seg=32)
            m.cyl(0.165, 0.018, at=(0, 0.028, 0), c='ink', s='matte', seg=30)
            m.cyl(0.075, 0.03, at=(0, 0.035, 0), c='chalk', s='paper', seg=22)
            for i in range(10):
                a = 40 + i * 28
                m.cyl(0.023, 0.016, at=(0.12 * Si(a), 0.038, 0.12 * C(a)), c='chalk', seg=10)
            m.box(0.018, 0.016, 0.05, at=(0.155, 0.045, 0.06), c='chrome', s='metal', b=0.003)
    # --- LINE
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        # abroad, please
        with m.at(-0.4, 0, 0.14):
            m.cyl(0.08, 0.03, c='walnut', s='wood', seg=18)
            m.cyl(0.014, 0.07, at=(0, 0.03, 0), c='brass', s='metal', seg=8)
            m.ball(0.115, at=(0, 0.2, 0), c='sky_d', s='gloss', seg=22, rings=14)
            for i, (a, b, r) in enumerate(((60, 20, 0.05), (110, -10, 0.045), (85, 45, 0.035), (150, 30, 0.05), (20, -25, 0.04), (80, -38, 0.03))):
                x, y, z = C(a) * C(b), Si(b), Si(a) * C(b)
                m.ball(r, r * 0.8, r * 0.5, at=(x * 0.095, 0.2 + y * 0.095, z * 0.095), c='leaf_l', s='matte', seg=9, rings=6, r=(0, 90 - a, 0))
            m.ring(0.132, 0.009, at=(0, 0.2, 0), c='brass', s='metal', seg=26, tseg=5, r=(0, 0, 66))
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        # and they pay for it
        with m.at(0.42, 0, 0.12, r=(0, -12, 0)):
            m.pad(0.2, 0.32, 0.2, c='tomato', b=0.03, n=2)
            m.box(0.012, 0.055, 0.01, at=(0, 0.23, 0.1), c='ink', s='matte', b=0.002)
            m.cyl(0.036, 0.012, at=(0, 0.258, 0.104), c='brass', s='metal', seg=14, r=(90, 0, 0))
            m.box(0.13, 0.06, 0.02, at=(0, 0.05, 0.1), c='chrome', s='metal', b=0.008)
            m.box(0.1, 0.035, 0.012, at=(0, 0.063, 0.108), c='ink', s='matte', b=0.004)
            coins(m, (0.03, 0.0, 0.17), 3)
            coins(m, (-0.05, 0.0, 0.16), 2)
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
    # --- DIAL
    with m.part('b1', p, AIM, 'b>=1'):
        with m.at(0, 0.4, 0.2, r=(52, 0, 0)):
            m.pad(0.34, 0.03, 0.34, c='petrol', b=0.014, n=2)
            for i in range(3):
                for k in range(4):
                    m.pad(0.074, 0.035, 0.058, at=(-0.1 + i * 0.1, 0.026, -0.12 + k * 0.08), c='chalk' if k < 3 or i == 1 else 'mustard', b=0.012, n=2)
    with m.part('b2', p, AIM, 'b>=2'):
        # the nine people you call most
        with m.at(0.0, 0.235, 0.42, r=(16, 0, 0)):
            m.pad(0.56, 0.06, 0.2, c='soot', b=0.02, n=2)
            for i in range(5):
                for k in range(2):
                    m.box(0.045, 0.02, 0.04, at=(-0.225 + i * 0.105, 0.056, -0.045 + k * 0.08), c=('g_red', 'g_amber', 'chalk', 'g_screen', 'mustard')[(i + k * 2) % 5], s='glow' if (i + k * 2) % 5 in (0, 1, 3) else 'gloss', b=0.005)
                    m.box(0.036, 0.004, 0.034, at=(-0.18 + i * 0.105, 0.059, -0.045 + k * 0.08), c='chalk', s='paper', b=0.001)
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
    # --- ON HOLD
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        with m.at(-0.37, 0.0, 0.18):
            for y in (0.0, 0.31):
                m.cyl(0.085, 0.03, at=(0, y, 0), c='mustard', seg=18)
            for k in range(3):
                m.cyl(0.01, 0.29, at=(0.066 * C(k * 120), 0.02, 0.066 * Si(k * 120)), c='brass', s='metal', seg=6)
            m.lathe([(0, 0.03), (0.05, 0.032), (0.044, 0.06), (0.01, 0.1), (0, 0.1)], c='tomato', s='matte', seg=14)
            m.lathe([(0.055, 0.032), (0.057, 0.08), (0.03, 0.135), (0.008, 0.17), (0.03, 0.205), (0.057, 0.255), (0.055, 0.308)], c='glass', s='glass', seg=16)
            m.lathe([(0.0, 0.175), (0.03, 0.205), (0.042, 0.23), (0, 0.23)], c='tomato', s='matte', seg=12)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        # everybody is in here, plants or no plants
        with m.at(0.38, 0.0, 0.16, r=(0, 18, 0)):
            for k, (c, h) in enumerate((('mustard', 0.11), ('chalk', 0.085))):
                y = k * 0.12
                m.box(0.27, 0.014, 0.34, at=(0, y, 0), c=c, s='paper', b=0.003, r=(0, k * 11, 0))
                m.box(0.255, h - 0.02, 0.325, at=(0.004, y + 0.013, 0), c='paper', s='paper', b=0.003, r=(0, k * 11, 0))
                m.box(0.27, 0.014, 0.34, at=(0, y + h, 0), c=c, s='paper', b=0.003, r=(0, k * 11, 0))
            m.pad(0.1, 0.03, 0.12, at=(0, 0.222, 0.02), c='ink', b=0.012, n=2, r=(0, 11, 0))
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


# ------------------------------------------------------------------ Ruler Catapult
def ammo(m):
    """Everything that has ever been on the end of the ruler. Stands on y 0."""
    def mug(full):
        m.lathe([(0, 0), (0.075, 0), (0.08, 0.01), (0.08, 0.15), (0.08, 0.15), (0.068, 0.15), (0.066, 0.12), (0, 0.12)], c='chalk', s='gloss', seg=18)
        m.cyl(0.0815, 0.03, at=(0, 0.06, 0), c='tomato', seg=18, b=0.002)
        m.tube([(0.075, 0.125, 0), (0.135, 0.12, 0), (0.135, 0.05, 0), (0.075, 0.035, 0)], 0.014, 'chalk', 'gloss', seg=7, smooth=3)
        if full:
            m.cyl(0.069, 0.012, at=(0, 0.13, 0), c='coffee', s='gloss', seg=16, b=0.002)
            m.tube([(0.02, 0.14, 0), (0.05, 0.22, 0.02)], [0.022, 0.008], 'coffee', 'gloss', seg=7)

    def weight():
        m.cyl(0.1, 0.03, c='tomato_d', seg=20)
        m.ball(0.1, 0.09, 0.1, at=(0, 0.035, 0), c='sky', s='gloss', seg=20, rings=8, cut=(0, 90))
        for i in range(5):
            m.ball(0.026, 0.014, 0.026, at=(0.045 * C(i * 72), 0.112, 0.045 * Si(i * 72)), c='chalk', seg=8, rings=5)

    def flask(k=1.0):
        with m.at(0, 0, 0, s=k):
            m.lathe([(0, 0), (0.075, 0), (0.08, 0.012), (0.08, 0.2), (0.05, 0.24), (0, 0.24)], c='@trim:tomato', s='gloss', seg=20)
            m.cyl(0.082, 0.03, at=(0, 0.05, 0), c='chalk', seg=20, b=0.002)
            m.cyl(0.055, 0.08, at=(0, 0.23, 0), c='chrome', s='metal', seg=16)

    def urn(k=1.0):
        with m.at(0, 0, 0, s=k):
            m.lathe([(0, 0), (0.1, 0), (0.1, 0.02), (0.06, 0.05), (0.13, 0.12), (0.15, 0.22), (0.13, 0.32), (0.08, 0.36), (0.08, 0.36), (0.03, 0.4), (0, 0.4)], c='brass', s='metal', seg=24)
            m.ball(0.026, at=(0, 0.42, 0), c='@trim:tomato', seg=10, rings=7)
            for sx in (-1, 1):
                m.tube([(sx * 0.13, 0.28, 0), (sx * 0.2, 0.27, 0), (sx * 0.19, 0.18, 0), (sx * 0.14, 0.16, 0)], 0.013, '@trim:walnut', 'wood', seg=6, smooth=3)
            m.tube([(0, 0.12, 0.12), (0, 0.12, 0.18), (0, 0.09, 0.19)], 0.014, 'brass', 'metal', seg=7)

    def stress():
        m.ball(0.095, at=(0, 0.09, 0), c='mustard', s='fabric', seg=20, rings=13)
        for x in (-0.032, 0.032):
            m.ball(0.012, 0.018, 0.008, at=(x, 0.115, 0.088), c='ink', s='matte', seg=8, rings=6)
        m.tube([(-0.035, 0.075, 0.09), (0, 0.06, 0.092), (0.035, 0.075, 0.09)], 0.006, 'ink', 'matte', seg=5, smooth=3)

    def football(k=1.0):
        r = 0.12 * k
        m.ball(r, at=(0, r, 0), c='chalk', s='gloss', seg=22, rings=14)
        f = (1 + 5 ** 0.5) / 2
        for a, b, c in ((0, 1, f), (0, -1, f), (0, 1, -f), (0, -1, -f), (1, f, 0), (-1, f, 0), (1, -f, 0), (-1, -f, 0), (f, 0, 1), (-f, 0, 1), (f, 0, -1), (-f, 0, -1)):
            n = math.sqrt(a * a + b * b + c * c)
            m.ball(r * 0.34, at=(a / n * r * 0.71, r + b / n * r * 0.71, c / n * r * 0.71), c='ink', s='gloss', seg=9, rings=6)

    def gym(k=1.0):
        r = 0.27 * k
        m.ball(r, r * 0.95, r, at=(0, r * 0.95, 0), c='@hull:sky_d', s='gloss', seg=30, rings=18)
        for i in range(-3, 4):
            h = i * r * 0.2
            q = math.sqrt(max(0, r * r - h * h))
            m.ring(q * 1.0, r * 0.022, at=(0, r * 0.95 + h * 0.95, 0), c='@trim:chalk', s='gloss', seg=30, tseg=5)
    return {'mug': mug, 'weight': weight, 'flask': flask, 'urn': urn, 'stress': stress, 'football': football, 'gym': gym}


def catapult():
    m = Model('catapult')
    p = (0, 0.3, 0)
    T = 0.6
    HY, HZ = T + 0.085, -0.27  # the edge of the desk, where the ruler bends

    def ruler(x, c, s='gloss', w=0.12, L=0.5, marks='ink'):
        m.box(w, 0.016, L, at=(x, HY - 0.008, HZ - L / 2 + 0.01), c=c, s=s, b=0.004)
        for i in range(int(L / 0.045)):
            m.box(w * (0.42 if i % 5 == 0 else 0.24), 0.004, 0.006, at=(x - w * (0.29 if i % 5 == 0 else 0.38), HY + 0.0075, HZ - 0.02 - i * 0.045), c=marks, s='matte', b=0.001)
    with m.part('desk', p, AIM, 'b<4'):
        # the end of somebody's desk
        m.box(0.74, 0.07, 0.56, at=(0, T, 0), c='@hull:oak', s='wood', b=0.02)
        m.box(0.3, T - 0.02, 0.46, at=(-0.2, 0.02, 0), c='@hull:walnut', s='wood', b=0.015)
        for i in range(3):
            m.box(0.25, 0.155, 0.02, at=(-0.2, 0.06 + i * 0.175, 0.235), c='@hull:oak', s='wood', b=0.008)
            m.box(0.08, 0.02, 0.025, at=(-0.2, 0.135 + i * 0.175, 0.25), c='@trim:brass', s='metal', b=0.006)
        for z in (-0.2, 0.2):
            m.cyl(0.03, T, at=(0.3, 0, z), c='chrome', s='metal', seg=12)
        m.box(0.02, 0.03, 0.4, at=(0.3, 0.1, 0), c='chrome', s='metal', b=0.006)
    with m.part('books', p, AIM, 'b<4'):
        # heavy, so the other end stays put
        for i, (c, w, ry) in enumerate((('petrol', 0.34, 4), ('mustard', 0.32, -7), ('tomato_d', 0.29, 9))):
            m.box(w, 0.055, 0.22, at=(0, T + 0.095 + i * 0.057, -0.06), c=c, b=0.01, r=(0, ry, 0))
            m.box(w - 0.02, 0.038, 0.222, at=(0.012, T + 0.1035 + i * 0.057, -0.06), c='paper', s='paper', b=0.003, r=(0, ry, 0))
    for show, c, s, mk in (('b==0', 'mustard', 'wood', 'ink'), ('b==1', 'sky', 'gloss', 'petrol'), ('b==2', 'chrome', 'metal', 'ink')):
        with m.part('in' + show, p, AIM, show):
            m.box(0.12, 0.016, 0.42, at=(0, HY - 0.008, HZ + 0.2), c=c, s=s, b=0.004)
        with m.part('r' + show, (0, HY, HZ), FLICK, show):
            ruler(0, c, s, marks=mk)

    # what is on the end of it. The same rule as lobbed() in src/game/look.ts.
    def load(name, show, f, x=0.0, L=0.5):
        with m.part('load' + name, (0, HY, HZ), FLICK, show):
            with m.at(x, HY + 0.008, HZ - L + 0.1):
                f()

    A = ammo(m)
    mug, weight, flask, urn, stress, football, gym = A['mug'], A['weight'], A['flask'], A['urn'], A['stress'], A['football'], A['gym']
    load('0', 'a==0&c<2', lambda: mug(False))
    load('1', 'a==1&c<2', lambda: mug(True))
    load('2', 'a==2&c<2', weight)
    load('3', 'a==3', flask)
    load('4', 'a==4', urn)
    load('c2', 'a<3&c==2', stress)
    load('c3', 'c==3', football)
    load('c4', 'c==4', gym)
    # --- AMMUNITION
    with m.part('a1', p, AIM, 'a>=1&b<4'):
        for i, (x, z) in enumerate(((0.27, 0.16), (0.29, 0.02), (0.17, 0.2))):
            cup(m, (x, T + 0.07, z), 0.06, ('chalk', 'petrol', 'mustard')[i])
    with m.part('a2', p, AIM, 'a>=2&b<4'):
        with m.at(-0.26, T + 0.07, 0.15):
            m.cyl(0.075, 0.025, c='petrol', seg=18)
            m.ball(0.075, 0.07, 0.075, at=(0, 0.025, 0), c='pink', s='gloss', seg=18, rings=7, cut=(0, 90))
    with m.part('a3', (0, 0, 0), STILL, 'a>=3'):
        # the canteen wants these back
        for i, (x, z) in enumerate(((0.48, 0.2), (0.5, 0.0), (0.49, -0.19))):
            with m.at(x, 0, z):
                flask(1.05)
    with m.part('a4', p, AIM, 'a==4'):
        m.box(0.7, 0.03, 0.18, at=(0, T + 0.27, -0.05), c='@trim:brass', s='metal', b=0.008)
        for sx in (-1, 1):
            with m.at(sx * 0.21, T + 0.3, -0.05):
                urn(0.95)
    # --- RULER
    with m.part('b1', p, AIM, 'b==1'):
        for sx in (-1, 1):
            m.box(0.04, 0.12, 0.05, at=(sx * 0.1, T + 0.04, -0.27), c='petrol', b=0.01)
        m.cyl(0.018, 0.26, at=(-0.13, T + 0.155, -0.27), c='chrome', s='metal', seg=10, r=SIDE)
    with m.part('b2', p, AIM, 'b==2'):
        # a clamp instead of a prayer
        m.box(0.3, 0.05, 0.08, at=(0, T + 0.095, -0.235), c='petrol', b=0.012)
        for sx in (-1, 1):
            m.cyl(0.02, 0.2, at=(sx * 0.11, T - 0.02, -0.235), c='chrome', s='metal', seg=9)
            m.box(0.09, 0.022, 0.03, at=(sx * 0.11, T + 0.17, -0.235), c='chrome', s='metal', b=0.006)
    with m.part('b3i', p, AIM, 'b==3'):
        for sx in (-1, 1):
            m.box(0.12, 0.016, 0.42, at=(sx * 0.13, HY - 0.008, HZ + 0.2), c='chrome', s='metal', b=0.004)
        m.box(0.52, 0.06, 0.09, at=(0, T + 0.095, -0.235), c='@trim:petrol', b=0.015)
        for sx in (-1, 1):
            m.ball(0.045, at=(sx * 0.2, T + 0.18, -0.235), c='@trim:petrol', seg=12, rings=8)
    with m.part('b3', (0, HY, HZ), FLICK, 'b==3'):
        for sx in (-1, 1):
            ruler(sx * 0.13, 'chrome', 'metal')
        m.box(0.42, 0.024, 0.16, at=(0, HY + 0.0, HZ - 0.42), c='@trim:petrol', b=0.008)
    with m.part('b4', p, AIM, 'b==4'):
        # it came with an architect
        for sx in (-1, 1):
            m.tube([(sx * 0.36, 0.02, 0.24), (sx * 0.3, 0.36, 0.0), (sx * 0.36, 0.02, -0.24)], 0.026, '@trim:petrol', 'metal', seg=8)
            m.tube([(sx * 0.3, 0.36, 0.0), (sx * 0.3, 0.6, -0.02)], 0.03, '@trim:petrol', 'metal', seg=8)
            m.cyl(0.05, 0.04, at=(sx * 0.3, 0.56, 0), c='brass', s='metal', seg=14, r=(0, 0, -sx * 90))
        with m.at(0, 0.6, 0.02, r=(16, 0, 0)):
            m.box(1.0, 0.05, 0.66, c='@hull:oak', s='wood', b=0.015)
            m.box(0.86, 0.006, 0.52, at=(0, 0.05, 0.02), c='chalk', s='paper', b=0.002)
            m.box(1.04, 0.02, 0.05, at=(0, 0.056, 0.05), c='chrome', s='metal', b=0.004)
            for a, b_ in (((-0.3, -0.12), (0.0, 0.02)), ((0.0, 0.02), (0.32, -0.16)), ((0.32, -0.16), (-0.3, -0.12))):
                m.tube([(a[0], 0.06, a[1]), (b_[0], 0.06, b_[1])], 0.005, 'petrol', 'matte', seg=4)
            m.slab([(-0.12, 0), (0.12, 0), (-0.12, 0.2)], 0.012, at=(-0.2, 0.06, 0.1), c='@trim:mustard', b=0.003)
            for i, x in enumerate((0.16, 0.24, 0.32)):
                m.cyl(0.012, 0.2, at=(x, 0.066, 0.12), c=('tomato', 'mustard', 'petrol')[i], seg=6, r=(90, 14 * i, 0))
    with m.part('b4r', (0, HY, HZ), FLICK, 'b==4'):
        m.box(0.22, 0.024, 0.62, at=(0, HY - 0.008, HZ - 0.24), c='chrome', s='metal', b=0.006)
        for i in range(12):
            m.box(0.08 if i % 4 == 0 else 0.045, 0.004, 0.008, at=(-0.065 if i % 4 == 0 else -0.083, HY + 0.017, HZ + 0.03 - i * 0.046), c='ink', s='matte', b=0.001)
        m.box(0.5, 0.05, 0.07, at=(0, HY - 0.012, HZ + 0.02), c='@trim:petrol', b=0.012)
    # --- BOUNCE
    with m.part('c1', p, AIM, 'c>=1'):
        with m.at(0.0, 0.6 + 0.07, 0.17):
            m.ball(0.075, at=(0, 0.07, 0), c='tomato', s='matte', seg=16, rings=11)
            for i in range(9):
                m.ring(0.076, 0.009, at=(0, 0.07, 0), c=('mustard', 'petrol', 'pink', 'chalk')[i % 4], s='matte', seg=20, tseg=4, r=(i * 43, i * 71, i * 29))
    with m.part('c2', (0, 0, 0), STILL, 'c==2'):
        # a bin full of them, from the wellbeing week
        with m.at(-0.5, 0, 0.12):
            m.lathe([(0, 0.0), (0.09, 0.0), (0.12, 0.22), (0.132, 0.22), (0.132, 0.236), (0.11, 0.236), (0.084, 0.014), (0, 0.014)], c='petrol', seg=18)
            for i, (x, y, z) in enumerate(((-0.045, 0.2, 0.03), (0.05, 0.2, 0.035), (0.0, 0.2, -0.055), (0.005, 0.27, 0.0))):
                m.ball(0.055, at=(x, y, z), c=('mustard', 'pink', 'mustard', 'tomato')[i], s='matte', seg=12, rings=8)
    with m.part('c1b', (0, HY, HZ), FLICK, 'c>=1'):
        for i in range(3):
            m.box(0.15, 0.036, 0.018, at=(0, HY - 0.018, HZ - 0.06 - i * 0.034), c=('mustard', 'tomato', 'mustard')[i], s='matte', b=0.007)
    with m.part('c3', (0, 0, 0), STILL, 'c==3'):
        # from the five-a-side team
        for i, (x, y, z) in enumerate(((0.5, 0, 0.18), (0.5, 0, -0.08), (0.5, 0.2, 0.05))):
            with m.at(x, y, z, r=(i * 40, i * 70, 0)):
                m.ball(0.001, at=(0, 0, 0), seg=5, rings=4)
            with m.at(x, y, z):
                football(0.95)
        for i in range(5):
            m.tube([(0.4, 0.02 + i * 0.09, 0.3), (0.62, 0.02 + i * 0.09, 0.05), (0.4, 0.02 + i * 0.09, -0.2)], 0.007, '@trim:mustard', 'fabric', seg=4, smooth=4)
        m.tube([(0.5, 0.42, 0.05), (0.44, 0.62, 0.0), (0.32, 0.67, 0.0)], 0.014, '@trim:mustard', 'fabric', seg=6, smooth=3)
    with m.part('c4', (0, 0, 0), STILL, 'c==4'):
        with m.at(0.5, 0, 0.16):
            m.pad(0.18, 0.05, 0.3, c='@trim:mustard', b=0.02, n=2)
            m.cyl(0.05, 0.3, at=(0, 0.05, -0.05), c='chrome', s='metal', seg=14)
            m.cyl(0.056, 0.03, at=(0, 0.32, -0.05), c='ink', seg=14)
            m.tube([(-0.13, 0.42, -0.05), (0.13, 0.42, -0.05)], 0.022, '@trim:mustard', seg=8)
            m.cyl(0.013, 0.1, at=(0, 0.33, -0.05), c='chrome', s='metal', seg=7)
    return m


# ------------------------------------------------------------------ Desk Lamp
def lamp():
    m = Model('lamp')
    m.lathe([(0, 0), (0.3, 0), (0.32, 0.02), (0.31, 0.07), (0.2, 0.11), (0.08, 0.13), (0, 0.13)], c='@hull:plum', seg=32)
    m.ring(0.31, 0.011, at=(0, 0.035, 0), c='@trim:brass', s='metal', seg=32, tseg=5)
    m.cyl(0.045, 0.02, at=(0.16, 0.105, 0.16), c='chalk', seg=14)
    p = (0, 0.13, 0)
    with m.part('arm', p, AIM):
        # two arms, four springs, and it never stays where you put it
        m.cyl(0.05, 0.07, at=(0, 0.11, 0), c='soot', seg=16)
        for sx in (-1, 1):
            m.tube([(sx * 0.035, 0.18, 0.0), (sx * 0.035, 0.58, -0.3)], 0.013, 'chrome', 'metal', seg=7)
            m.tube([(sx * 0.035, 0.58, -0.3), (sx * 0.035, 0.96, -0.02)], 0.013, 'chrome', 'metal', seg=7)
            m.tube([(sx * 0.07 + 0.02 * C(i * 60), 0.24 + 0.0052 * i, -0.02 - 0.0039 * i + 0.02 * Si(i * 60)) for i in range(38)], 0.007, 'steel', 'metal', seg=5)
        m.cyl(0.05, 0.12, at=(-0.06, 0.58, -0.3), c='@trim:brass', s='metal', seg=16, r=SIDE)
        m.cyl(0.04, 0.12, at=(-0.06, 0.96, -0.02), c='@trim:brass', s='metal', seg=14, r=SIDE)
    HY = 0.96
    tilt = (106, 0, 0)

    def bulb(k=1.0, c='g_warm'):
        with m.at(0, HY, 0.03, r=tilt):
            m.cyl(0.035 * k, 0.05, at=(0, 0.02, 0), c='brass', s='metal', seg=12)
            m.ball(0.07 * k, 0.08 * k, 0.07 * k, at=(0, 0.06 + 0.075 * k, 0), c=c, s='glow', seg=16, rings=10)

    def shade(c='@hull:plum', k=1.0):
        with m.at(0, HY, 0.0, r=tilt):
            m.lathe([(0, -0.09 * k), (0.05 * k, -0.085 * k), (0.07 * k, -0.04 * k), (0.09 * k, 0.02 * k), (0.2 * k, 0.19 * k), (0.205 * k, 0.2 * k), (0.19 * k, 0.195 * k), (0.08 * k, 0.03 * k), (0, 0.02 * k)], c=c, seg=28)
            m.ring(0.2 * k, 0.011 * k, at=(0, 0.196 * k, 0), c='@trim:brass', s='metal', seg=28, tseg=5)
    with m.part('bulb0', p, AIM, 'a<1&b<3'):
        bulb()
    with m.part('shade', p, AIM, 'a<3&b<3&c<4'):
        shade()
    # --- BULB
    with m.part('a1', p, AIM, 'a>=1&a<3&b<3'):
        bulb(1.3, 'g_white')
    with m.part('a1b', (0, 0, 0), STILL, 'a>=1'):
        # the old one went in the box
        with m.at(-0.42, 0, 0.16, r=(0, 20, 0)):
            m.box(0.15, 0.2, 0.15, c='tomato', s='paper', b=0.005)
            m.box(0.12, 0.09, 0.004, at=(0, 0.06, 0.076), c='chalk', s='paper', b=0.001)
            m.text('100', 0.06, at=(0, 0.082, 0.079), c='ink')
            m.ball(0.055, 0.06, 0.055, at=(0, 0.24, 0), c='g_warm', s='gloss', seg=14, rings=9)
    with m.part('a2', p, AIM, 'a>=2&a<4'):
        # it needs cooling now
        with m.at(0, HY, 0.0, r=tilt):
            for i in range(5):
                m.cyl(0.12 - i * 0.008, 0.012, at=(0, -0.045 - i * 0.03, 0), c='chrome' if i % 2 else 'tomato', s='metal' if i % 2 else 'gloss', seg=22, b=0.003)
    with m.part('a3', p, AIM, 'a==3'):
        # who needs eyelashes
        with m.at(0, HY + 0.08, 0.06, r=(24, 0, 0)):
            m.cyl(0.075, 0.09, at=(0, -0.04, 0), c='brass', s='metal', seg=18)
            for i in range(3):
                m.ring(0.077, 0.009, at=(0, -0.02 + i * 0.025, 0), c='steel', s='metal', seg=18, tseg=5)
            m.ball(0.19, 0.21, 0.19, at=(0, 0.23, 0), c='g_warm', s='glow', seg=26, rings=16)
            m.ring(0.082, 0.014, at=(0, 0.05, 0), c='@trim:tomato', s='metal', seg=20, tseg=6)
    with m.part('a4', p, A_BOB, 'a==4'):
        # borrowed from a stadium. It gets dark there now.
        for sx in (-1, 1):
            m.tube([(sx * 0.05, 0.4, -0.16), (sx * 0.3, 0.85, -0.12), (sx * 0.3, 1.5, -0.12)], 0.026, 'steel', 'metal', seg=8)
        with m.at(0, 0.82, -0.06, r=(10, 0, 0)):
            m.box(0.98, 0.76, 0.08, c='@hull:tomato', b=0.02)
            for i in range(4):
                for j in range(3):
                    with m.at(-0.36 + i * 0.24, 0.135 + j * 0.245, 0.04, r=FWD):
                        m.lathe([(0, 0.0), (0.06, 0.0), (0.105, 0.09), (0.11, 0.09), (0.1, 0.08), (0.055, 0.02), (0, 0.02)], c='chrome', s='metal', seg=18)
                        m.cyl(0.088, 0.012, at=(0, 0.058, 0), c='g_white', s='glow', seg=18)
    # --- ARMS
    with m.part('b1', p, AIM, 'b>=1'):
        m.cyl(0.062, 0.05, at=(0, 0.2, 0), c='petrol', seg=16)
        for sx in (-1, 1):
            m.tube([(sx * 0.055, 0.44, -0.2), (sx * 0.055, 0.58, -0.3), (sx * 0.055, 0.7, -0.46)], 0.022, 'petrol', 'metal', seg=8)
        m.ball(0.085, at=(0, 0.72, -0.49), c='petrol', seg=16, rings=10)
    with m.part('b2', p, AIM, 'b>=2&b<4'):
        # a smaller one on the side
        m.tube([(0.03, 0.58, -0.3), (0.28, 0.68, -0.26), (0.33, 0.84, -0.06)], 0.016, 'chrome', 'metal', seg=7, smooth=3)
        with m.at(0.33, 0.84, -0.05, r=(108, 0, -12), s=0.72):
            m.lathe([(0, -0.09), (0.05, -0.085), (0.09, 0.02), (0.2, 0.19), (0.205, 0.2), (0.19, 0.195), (0.08, 0.03), (0, 0.02)], c='petrol', seg=24)
            m.ball(0.075, 0.085, 0.075, at=(0, 0.12, 0), c='g_warm', s='glow', seg=14, rings=9)
    with m.part('b3', (0, 1.2, 0), A_SPINY, 'b==3'):
        # it used to hang in the boardroom
        m.cyl(0.02, 0.46, at=(0, 0.96, 0), c='brass', s='metal', seg=10)
        m.lathe([(0, 1.04), (0.05, 1.05), (0.09, 1.1), (0.05, 1.15), (0.035, 1.24), (0.06, 1.28), (0, 1.32)], c='@trim:petrol', seg=20)
        for i in range(6):
            a = i * 60
            m.tube([(0.04 * C(a), 1.12, 0.04 * Si(a)), (0.2 * C(a), 1.02, 0.2 * Si(a)), (0.34 * C(a), 1.08, 0.34 * Si(a)), (0.35 * C(a), 1.17, 0.35 * Si(a))], 0.015, 'brass', 'metal', seg=6, smooth=4)
            m.lathe([(0, 0), (0.05, 0.01), (0.055, 0.03), (0, 0.03)], at=(0.35 * C(a), 1.16, 0.35 * Si(a)), c='brass', s='metal', seg=12)
            m.lathe([(0, 0), (0.024, 0), (0.04, 0.045), (0.02, 0.1), (0, 0.13)], at=(0.35 * C(a), 1.19, 0.35 * Si(a)), c='g_warm', s='glow', seg=10)
            m.ball(0.018, 0.03, 0.018, at=(0.27 * C(a + 30), 1.0, 0.27 * Si(a + 30)), c='sky', s='gloss', seg=8, rings=6)
    with m.part('b34', p, AIM, 'b>=3'):
        m.ball(0.06, at=(0, HY, 0.02), c='@trim:petrol', seg=14, rings=9)
    with m.part('b4p', p, AIM, 'b==4'):
        m.cyl(0.022, 0.12, at=(0, 0.98, 0), c='brass', s='metal', seg=10)
    with m.part('b4', (0, 1.36, 0), A_SPINY, 'b==4'):
        # Friday, half past five
        R = 0.3
        m.ball(R - 0.012, at=(0, 1.36, 0), c='slate', s='metal', seg=24, rings=16)
        for j in range(9):
            b_ = -72 + j * 18
            n = max(5, int(18 * C(b_)))
            for i in range(n):
                a = i * 360 / n + j * 11
                x, y, z = C(a) * C(b_), Si(b_), Si(a) * C(b_)
                with m.at(x * R, 1.36 + y * R, z * R, r=(-b_ + 90, 90 - a, 0)):
                    m.box(0.082, 0.012, 0.082, c=('chrome', 'chalk', 'sky', 'chrome', 'pink')[(i * 3 + j * 2) % 5], s='metal' if (i + j) % 2 else 'gloss', b=0.006)
        m.cyl(0.06, 0.05, at=(0, 1.64, 0), c='brass', s='metal', seg=16)
    with m.part('b4s', (0, 1.36, 0), A_SPINY, 'b==4'):
        for i in range(6):
            a = i * 60
            m.ball(0.03, at=(0.36 * C(a), 1.3 + 0.12 * (i % 2), 0.36 * Si(a)), c=('g_red', 'g_amber', 'g_blue')[i % 3], s='glow', seg=8, rings=6)
    # --- INTERROGATION
    with m.part('c1', p, AIM, 'c>=1'):
        # a wing nut that does not hold
        for sx in (-1, 1):
            m.cyl(0.055, 0.03, at=(sx * 0.07 - 0.015, HY, -0.02), c='mustard', s='metal', seg=16, r=SIDE)
        m.slab([(-0.02, 0), (0.02, 0), (0.05, 0.1), (0, 0.06), (-0.05, 0.1)], 0.02, at=(0.12, HY + 0.02, -0.03), c='mustard', s='metal', r=(-90, 90, 0), b=0.005)
        m.cyl(0.055, 0.14, at=(-0.07, 0.58, -0.3), c='mustard', s='metal', seg=16, r=SIDE)
    with m.part('c2', p, AIM, 'c>=2&c<4'):
        # four doors on it, like in a theatre
        with m.at(0, HY, 0.0, r=tilt):
            for i in range(4):
                with m.at(0, 0.2, 0, r=(0, i * 90, 0)):
                    m.slab([(-0.13, 0), (0.13, 0), (0.19, 0.17), (-0.19, 0.17)], 0.012, at=(0, 0, 0.2), c='ink', s='gloss', r=(-52, 0, 0), b=0.003)
    with m.part('c2h', p, AIM, 'c>=2'):
        for sx in (-1, 1):
            m.tube([(sx * 0.12, HY + 0.02, -0.08), (sx * 0.17, HY + 0.05, -0.2), (sx * 0.17, HY - 0.06, -0.24)], 0.016, 'mustard', 'metal', seg=7, smooth=3)
    with m.part('c3', (0, 0, 0), STILL, 'c==3'):
        # two sugars, was it?
        with m.at(0.44, 0, 0.12, r=(0, -20, 0)):
            m.box(0.32, 0.07, 0.3, c='pink', s='paper', b=0.006)
            m.box(0.3, 0.02, 0.28, at=(0, 0.055, 0), c='chalk', s='paper', b=0.003)
            m.box(0.32, 0.02, 0.3, at=(0, 0.17, -0.2), c='pink', s='paper', b=0.004, r=(-66, 0, 0))
            for i, (x, z, c) in enumerate(((-0.075, 0.065, 'pink'), (0.075, 0.065, 'walnut_d'), (-0.075, -0.07, 'mustard'), (0.075, -0.07, 'chalk'))):
                m.ring(0.042, 0.028, at=(x, 0.1, z), c='oak', s='matte', seg=16, tseg=8)
                m.ring(0.042, 0.023, at=(x, 0.115, z), c=c, s='gloss', seg=16, tseg=7)
        cup(m, (-0.42, 0, 0.14), 0.085, 'chalk')
        m.cyl(0.066, 0.01, at=(-0.42, 0.092, 0.14), c='coffee', seg=14, b=0.002)
    with m.part('c3b', p, A_BOB, 'c==3'):
        # the badge
        pts = [((0.15 if i % 2 == 0 else 0.075) * Si(i * 36), (0.15 if i % 2 == 0 else 0.075) * C(i * 36)) for i in range(10)]
        m.slab(pts[::-1], 0.03, at=(0, HY + 0.33, -0.03), c='@trim:brass', s='metal', r=(-102, 0, 0), b=0.008)
        for i in range(5):
            m.ball(0.022, at=(0.155 * Si(i * 72), HY + 0.33 + 0.152 * C(i * 72), -0.02), c='@trim:brass', s='metal', seg=9, rings=6)
        m.cyl(0.05, 0.016, at=(0, HY + 0.33, -0.028), c='chalk', seg=18, r=(78, 0, 0))
        m.cyl(0.014, 0.2, at=(0, HY + 0.03, -0.07), c='chrome', s='metal', seg=7)
    with m.part('c4', p, AIM, 'c==4'):
        # it has been up all night, and it will not go home first
        shade('@hull:mustard', 1.45)
        with m.at(0, HY, 0.03, r=tilt):
            m.ball(0.12, 0.13, 0.12, at=(0, 0.17, 0), c='g_red', s='glow', seg=18, rings=12)
    with m.part('c4b', p, A_BOB, 'c==4'):
        # hat on
        with m.at(0, HY + 0.23, -0.1, r=(-8, 0, 0)):
            m.lathe([(0.19, 0), (0.195, 0.02), (0.2, 0.1), (0.29, 0.17), (0.27, 0.21), (0, 0.24)], c='navy', s='fabric', seg=28, sq=(1, 1.05))
            m.cyl(0.203, 0.05, at=(0, 0.02, 0), c='ink', seg=28)
            m.slab([(-0.19, 0), (0.19, 0), (0.15, 0.13), (0, 0.18), (-0.15, 0.13)], 0.02, at=(0, 0.01, 0.13), c='ink', s='gloss', r=(14, 0, 0), b=0.006)
            pts = [((0.062 if i % 2 == 0 else 0.03) * Si(i * 36), (0.062 if i % 2 == 0 else 0.03) * C(i * 36)) for i in range(10)]
            m.slab(pts[::-1], 0.02, at=(0, 0.13, 0.245), c='@trim:brass', s='metal', r=(-110, 0, 0), b=0.004)
    with m.part('c4s', (0, 0, 0), STILL, 'c==4'):
        # just lying there
        for sx in (-1, 1):
            m.ring(0.075, 0.015, at=(-0.4 + sx * 0.09, 0.02, 0.2 - sx * 0.05), c='chrome', s='metal', seg=20, tseg=6, r=(sx * 6, 0, 0))
        for i in range(3):
            m.ring(0.018, 0.007, at=(-0.42 + i * 0.02, 0.02, 0.21 - i * 0.012), c='steel', s='metal', seg=8, tseg=4, r=(i * 90, 0, 0))
    return m


MORE = {'tacks': tacks, 'phone': phone, 'catapult': catapult, 'lamp': lamp}
