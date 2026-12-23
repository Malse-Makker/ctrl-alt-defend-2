"""The Loudspeaker, the Filing Cabinet, Take a Number and the Microwave. Same rules as towers.py."""
import math
from kit import Model, mix
from towers import STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX, A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX, SLIDE, STRETCH, FWD, SIDE, C, Si, foot, keys, screen


def knob(m, r, at, c='chrome', dot='ink', h=0.03, rr=FWD):
    with m.at(*at, r=rr):
        m.cyl(r, h, c=c, s='metal' if c in ('chrome', 'brass') else 'gloss', seg=16)
        m.box(r * 0.16, 0.006, r * 0.8, at=(0, h, -r * 0.35), c=dot, s='matte', b=0.002)


def cone(m, r, at, rr=FWD, c='ink', dust='chrome'):
    """A loudspeaker cone."""
    with m.at(*at, r=rr):
        m.ring(r, r * 0.13, c='rubber', s='matte', seg=22, tseg=6)
        m.lathe([(r * 0.95, 0.0), (r * 0.42, -r * 0.35), (r * 0.42, -r * 0.35), (0, -r * 0.35)], c=c, s='paper', seg=22)
        m.ball(r * 0.34, r * 0.24, r * 0.34, at=(0, -r * 0.3, 0), c=dust, s='metal' if dust == 'chrome' else 'gloss', seg=12, rings=6, cut=(0, 90))


def horn(m, at, rr, size=1.0, c='brass', s='metal'):
    """A loud-hailer, mouth towards +y before turning."""
    with m.at(*at, r=rr):
        m.lathe([(0, 0), (0.03 * size, 0), (0.035 * size, 0.08 * size), (0.075 * size, 0.18 * size), (0.15 * size, 0.24 * size), (0.155 * size, 0.245 * size), (0.14 * size, 0.24 * size), (0.06 * size, 0.17 * size), (0, 0.12 * size)], c=c, s=s, seg=20)


def gear(m, r, at, rr=SIDE, c='brass', n=10, h=0.03):
    with m.at(*at, r=rr):
        m.cyl(r * 0.82, h, c=c, s='metal', seg=18)
        for i in range(n):
            a = 360 * i / n
            m.box(r * 0.3, h, r * 0.3, at=(r * 0.86 * Si(a), 0, r * 0.86 * C(a)), c=c, s='metal', b=0.006, r=(0, a, 0))
        m.cyl(r * 0.25, h * 1.3, at=(0, 0, 0), c='ink', seg=10)


def bolt(m, at, r=0.016, rr=FWD, c='brass'):
    m.cyl(r, 0.012, at=at, c=c, s='metal', seg=8, r=rr)


# ------------------------------------------------------------------ Loudspeaker
def speaker():
    m = Model('speaker')
    foot(m, 0.36)
    # a wooden box on a stand, as in every canteen
    m.cyl(0.04, 0.2, at=(0, 0.05, -0.02), c='chrome', s='metal', seg=14)
    with m.part('box', (0, 0.4, 0), POP):
        m.pad(0.58, 0.46, 0.32, at=(0, 0.22, -0.02), c='@hull:walnut', s='wood', b=0.04, n=2)
        m.pad(0.5, 0.38, 0.03, at=(0, 0.26, 0.135), c='@trim:cork', s='fabric', b=0.02, n=2)
        cone(m, 0.145, (-0.06, 0.45, 0.155))
        cone(m, 0.05, (0.17, 0.55, 0.155), dust='tomato')
        knob(m, 0.026, (0.17, 0.4, 0.15), 'brass')
        knob(m, 0.026, (0.17, 0.32, 0.15), 'brass')
    with m.part('horn0', (0, 0.72, 0), KICK, 'b<1'):
        m.cyl(0.022, 0.13, at=(0, 0.67, -0.04), c='chrome', s='metal', seg=10)
        horn(m, (0, 0.84, -0.17), FWD, 1.25, '@hull:mustard', 'gloss')
    # --- MESSAGE
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        # what has to be said, and something to say it into
        with m.at(-0.37, 0, 0.2, r=(0, 14, 0)):
            m.pad(0.17, 0.045, 0.15, c='soot', b=0.015, n=2)
            m.tube([(0, 0.04, -0.02), (0, 0.2, -0.05), (0.01, 0.31, 0.01)], 0.012, 'chrome', 'metal', seg=6, smooth=4)
            m.ball(0.045, 0.05, 0.045, at=(0.012, 0.345, 0.025), c='tomato', s='fabric', seg=14, rings=9)
            m.box(0.03, 0.012, 0.03, at=(0.045, 0.045, 0.04), c='g_red', s='glow', b=0.004)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        # on tape, so it can be played again
        with m.at(-0.42, 0, -0.1, r=(0, 10, 0)):
            m.pad(0.26, 0.2, 0.26, c='tomato', b=0.03, n=2)
            for i, x in enumerate((-0.06, 0.06)):
                m.cyl(0.055, 0.014, at=(x, 0.2, 0.01), c='chrome', s='metal', seg=18)
                m.cyl(0.043, 0.012, at=(x, 0.208, 0.01), c='walnut_d', seg=18)
                m.cyl(0.012, 0.02, at=(x, 0.21, 0.01), c='chalk', seg=8)
            m.box(0.14, 0.03, 0.01, at=(0, 0.06, 0.13), c='chalk', b=0.003)
    with m.part('a3', (0, 1.2, -0.12), BOB, 'a==3'):
        # what it sounded like
        m.cyl(0.018, 0.62, at=(0.0, 0.66, -0.17), c='chrome', s='metal', seg=8)
        m.pad(0.82, 0.32, 0.06, at=(0, 1.22, -0.16), c='chalk', b=0.1, n=3)
        m.slab([(-0.1, 0), (0.06, 0), (-0.16, -0.15)], 0.05, at=(-0.12, 1.25, -0.135), c='chalk', r=(-90, 0, 0), b=0.006)
        m.text('KRRZT', 0.21, at=(0, 1.31, -0.128), c='@trim:tomato', depth=0.014)
    with m.part('a4', (0, 1.0, -0.12), BOB, 'a==4'):
        # nobody claps first
        m.box(0.6, 0.36, 0.22, at=(0, 1.08, -0.16), c='@hull:walnut', s='wood', b=0.025, taper=(1.12, 1.1))
        m.box(0.74, 0.04, 0.32, at=(0, 1.43, -0.15), c='@trim:brass', s='metal', b=0.01, r=(14, 0, 0))
        m.cyl(0.13, 0.02, at=(0, 1.26, -0.045), c='brass', s='metal', seg=24, r=FWD)
        pts = [((0.095 if i % 2 == 0 else 0.042) * Si(i * 36), (0.095 if i % 2 == 0 else 0.042) * C(i * 36)) for i in range(10)]
        m.slab(pts[::-1], 0.014, at=(0, 1.26, -0.012), c='tomato', r=(-90, 0, 0), b=0.003)
        m.cyl(0.04, 0.42, at=(0, 0.66, -0.17), c='chrome', s='metal', seg=12)
        for i, (x, c) in enumerate(((-0.2, 'tomato'), (-0.1, 'ink'), (0.0, 'mustard'), (0.1, 'ink'), (0.2, 'petrol'))):
            m.tube([(x * 0.5, 1.45, -0.1), (x * 0.8, 1.6, -0.06), (x, 1.68, 0.02)], 0.011, 'chrome', 'metal', seg=6, smooth=3)
            m.ball(0.046, 0.05, 0.046, at=(x * 1.04, 1.71, 0.04), c=c, s='fabric', seg=12, rings=8)
    # --- VOLUME
    with m.part('b1', (0, 0.72, 0), KICK, 'b==1'):
        m.cyl(0.026, 0.14, at=(0, 0.67, -0.06), c='chrome', s='metal', seg=10)
        horn(m, (0, 0.88, -0.24), FWD, 1.85, '@hull:mustard', 'gloss')
    with m.part('b2', (0, 0.72, 0), KICK, 'b>=2&b<4'):
        m.cyl(0.03, 0.14, at=(0, 0.67, -0.06), c='chrome', s='metal', seg=10)
        for sx in (-1, 1):
            horn(m, (sx * 0.06, 0.88, -0.2), (90, 0, sx * -34), 1.75, 'petrol' if sx > 0 else '@hull:mustard', 'gloss')
    with m.part('b3', (0, 0.3, 0), KICK, 'b==3'):
        # you hear this one with your stomach
        m.pad(0.98, 0.62, 0.36, at=(0, 0.0, -0.36), c='@trim:petrol', b=0.04, n=2)
        for sx in (-1, 1):
            m.pad(0.3, 0.42, 0.34, at=(sx * 0.46, 0.0, 0.0), c='@trim:petrol', b=0.035, n=2)
            cone(m, 0.135, (sx * 0.46, 0.21, 0.175), dust='mustard')
    with m.part('b4', (0, 0.5, 0), KICK, 'b==4'):
        # five trucks came with it
        for sx in (-1, 1):
            m.box(0.07, 1.75, 0.07, at=(sx * 0.47, 0, -0.25), c='steel', s='metal', b=0.01)
            for j in range(5):
                with m.at(sx * 0.42, 0.24 + j * 0.3, -0.1 - 0.016 * (j - 2) ** 2, r=((j - 2) * -5, sx * -16, 0)):
                    m.pad(0.32, 0.27, 0.27, c='@hull:petrol' if j % 2 else 'ink', b=0.03, n=2)
                    cone(m, 0.1, (0, 0.135, 0.137), dust='@trim:mustard')
        m.box(1.0, 0.06, 0.07, at=(0, 1.72, -0.25), c='steel', s='metal', b=0.01)
        for i in range(4):
            x = -0.3 + i * 0.2
            m.cyl(0.05, 0.09, at=(x, 1.63, -0.2), c='ink', seg=12, r=(110, 0, 0))
            m.cyl(0.043, 0.01, at=(x, 1.6, -0.115), c=('g_red', 'g_amber', 'g_blue', 'g_red')[i], s='glow', seg=12, r=(110, 0, 0))
    # --- JINGLE
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        with m.at(0.4, 0, 0.18, r=(0, -16, 0)):
            m.pad(0.27, 0.18, 0.1, c='mustard', b=0.025, n=2)
            m.pad(0.13, 0.1, 0.01, at=(-0.05, 0.04, 0.05), c='chalk', b=0.02, n=2)
            for i in range(5):
                m.box(0.1, 0.006, 0.004, at=(-0.05, 0.056 + i * 0.016, 0.056), c='ink', s='matte', b=0.001)
            knob(m, 0.024, (0.075, 0.115, 0.05))
            m.box(0.07, 0.03, 0.006, at=(0.075, 0.045, 0.05), c='g_amber', s='screen', b=0.002)
            m.tube([(-0.09, 0.17, -0.02), (-0.09, 0.24, -0.02), (0.09, 0.24, -0.02), (0.09, 0.17, -0.02)], 0.01, 'ink', seg=6, smooth=2)
            m.tube([(0.12, 0.17, -0.03), (0.22, 0.5, -0.06)], 0.006, 'chrome', 'metal', seg=5)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        # the big ones
        for i, (x, z, c) in enumerate(((0.38, -0.14, 'ink'), (0.5, -0.06, 'ink'))):
            m.cyl(0.062, 0.27, at=(x, 0, z), c=c, seg=16, b=0.008)
            m.cyl(0.0635, 0.08, at=(x, 0.17, z), c='brass', s='metal', seg=16, b=0.003)
            m.cyl(0.022, 0.022, at=(x, 0.268, z), c='chrome', s='metal', seg=10)
            m.box(0.012, 0.045, 0.006, at=(x, 0.08, z + 0.062), c='chalk', b=0.001)
            m.box(0.045, 0.012, 0.006, at=(x, 0.097, z + 0.062), c='chalk', b=0.001)
    with m.part('c3', (0, 1.5, -0.12), SWAY, 'c==3'):
        # bing, bong, and the two in between
        m.box(0.76, 0.06, 0.08, at=(0, 1.52, -0.15), c='@trim:walnut', s='wood', b=0.015)
        for sx in (-1, 1):
            m.box(0.05, 0.92, 0.06, at=(sx * 0.36, 0.66, -0.17), c='@trim:walnut', s='wood', b=0.012)
        for i in range(4):
            x = -0.24 + i * 0.16
            m.tube([(x, 1.54, -0.13), (x, 1.46, -0.13)], 0.005, 'ink', seg=4)
            m.cyl(0.036, 0.44 - i * 0.07, at=(x, 1.02 + i * 0.07, -0.13), c='brass', s='metal', seg=14)
    with m.part('c4f', (0, 1.2, -0.12), BOB, 'c==4'):
        m.box(0.5, 0.05, 0.16, at=(0, 0.98, -0.15), c='@trim:walnut', s='wood', b=0.015)
        m.cyl(0.03, 0.34, at=(0, 0.66, -0.17), c='chrome', s='metal', seg=10)
        for sx in (-1, 1):
            m.tube([(sx * 0.22, 1.0, -0.15), (sx * 0.38, 1.2, -0.17), (sx * 0.38, 1.5, -0.17), (sx * 0.26, 1.66, -0.17)], 0.028, ('g_red', 'g_amber')[sx > 0], 'glow', seg=8, smooth=4)
        m.text('No.1', 0.2, at=(0, 1.74, -0.15), c='@trim:tomato', depth=0.03)
    with m.part('c4', (0, 1.36, -0.12), SPINZ, 'c==4'):
        m.cyl(0.31, 0.02, at=(0, 1.36, -0.13), c='brass', s='metal', seg=36, r=FWD)
        for r in (0.16, 0.2, 0.24, 0.28):
            m.ring(r, 0.004, at=(0, 1.36, -0.107), c='mustard_d', s='metal', seg=32, tseg=4, r=FWD)
        m.cyl(0.1, 0.012, at=(0, 1.36, -0.11), c='tomato', seg=24, r=FWD)
        m.box(0.09, 0.02, 0.004, at=(0, 1.4, -0.096), c='chalk', s='paper', b=0.001)
        m.cyl(0.014, 0.02, at=(0, 1.36, -0.1), c='ink', seg=8, r=FWD)
    return m


# ------------------------------------------------------------------ Filing Cabinet
def cabinet():
    m = Model('cabinet')
    H = 0.92
    # its front is where the drawer comes out
    m.box(0.56, 0.05, 0.5, c='soot', b=0.012)
    m.box(0.56, 0.03, 0.5, at=(0, H, 0), c='@hull:mint', b=0.012)
    for sx in (-1, 1):
        m.box(0.03, H - 0.04, 0.5, at=(sx * 0.265, 0.045, 0), c='@hull:mint', b=0.01)
    with m.part('back', (0, 0, 0), STILL, 'b<3'):
        m.box(0.54, H - 0.05, 0.03, at=(0, 0.045, -0.235), c='@hull:mint', b=0.008)
    m.box(0.5, H - 0.06, 0.02, at=(0, 0.05, 0.0), c='ink', s='matte', b=0.004)
    for y in (0.045, 0.485):
        m.box(0.52, 0.025, 0.46, at=(0, y, 0), c='@hull:mint', b=0.006)

    def front(y, h, c='@hull:mint', trim='@trim:chrome', z=0.24):
        m.box(0.5, h, 0.035, at=(0, y, z), c=c, b=0.012)
        m.box(0.15, 0.06, 0.012, at=(0, y + h * 0.58, z + 0.02), c='chrome', s='metal', b=0.004)
        m.box(0.12, 0.04, 0.006, at=(0, y + h * 0.58 + 0.01, z + 0.028), c='chalk', s='paper', b=0.002)
        m.tube([(-0.09, y + h * 0.33, z + 0.015), (-0.08, y + h * 0.3, z + 0.055), (0.08, y + h * 0.3, z + 0.055), (0.09, y + h * 0.33, z + 0.015)], 0.014, trim, 'metal', seg=7, smooth=2)

    # the lower drawer stays shut
    with m.part('low', (0, 0, 0), STILL):
        front(0.08, 0.38)

    def drawer(name, deg, show):
        d = (Si(deg), 0.7, C(deg))
        with m.part(name + 'b', d, STRETCH, show):
            with m.at(r=(0, deg, 0)):
                m.box(0.46, 0.02, 0.22, at=(0, 0.53, 0.12), c='steel', s='metal', b=0.004)
                for sx in (-1, 1):
                    m.box(0.016, 0.24, 0.22, at=(sx * 0.225, 0.53, 0.12), c='steel', s='metal', b=0.004)
                    m.box(0.02, 0.03, 0.22, at=(sx * 0.24, 0.63, 0.12), c='chrome', s='metal', b=0.004)
                # everything in it, on its way out
                for i in range(6):
                    m.box(0.4, 0.27 - 0.03 * (i % 2), 0.012, at=(0, 0.55, 0.05 + i * 0.03), c=('cork', 'mustard', 'cork', 'pink', 'cork', 'sky')[i], s='paper', b=0.003)
                    m.box(0.09, 0.04, 0.012, at=(-0.14 + (i % 4) * 0.09, 0.81 - 0.03 * (i % 2), 0.05 + i * 0.03), c='chalk', s='paper', b=0.003)
        with m.part(name + 'f', d, SLIDE, show):
            with m.at(r=(0, deg, 0)):
                front(0.52, 0.38)

    drawer('d0', 0, 'max>=0')
    # --- CONTENTS
    with m.part('a1', (0, 0, 0), STILL, 'a>=1&a<3'):
        # what did not fit
        for i in range(6):
            m.box(0.34, 0.022, 0.25, at=(0.05, H + 0.03 + i * 0.023, -0.05), c=('cork', 'mustard', 'cork', 'pink', 'cork', 'chalk')[i], s='paper', b=0.003, r=(0, (i * 13) % 15 - 7, 0))
        m.box(0.3, 0.004, 0.2, at=(0.055, H + 0.166, -0.05), c='chalk', s='paper', b=0.001, r=(0, 12, 0))
    with m.part('a2', (0, 0, 0), STILL, 'a==2'):
        for i in range(7):
            m.box(0.012, 0.22, 0.24, at=(-0.23 + i * 0.022, H + 0.03, -0.05), c=('tomato', 'chalk', 'petrol', 'chalk', 'mustard', 'chalk', 'tomato')[i], s='paper', b=0.003, r=(0, 0, 6 - i * 1.5))
            m.box(0.014, 0.03, 0.05, at=(-0.24 + i * 0.023, H + 0.245, 0.03 - (i % 3) * 0.055), c='chalk', s='paper', b=0.002)
    with m.part('a3', (0, H, 0), BOB, 'a==3'):
        # A to Z, and nobody ever got past C
        for i in range(8):
            w = 0.062
            x = -0.235 + i * 0.066
            r = (0, 0, -14 if i == 7 else 0)
            m.box(w, 0.36, 0.27, at=(x + (0.03 if i == 7 else 0), H + 0.03, -0.03), c='@trim:tomato' if i % 2 else 'walnut_d', b=0.012, r=r)
            for y in (0.07, 0.27):
                m.box(w + 0.004, 0.022, 0.274, at=(x + (0.045 if i == 7 and y > 0.1 else 0.03 if i == 7 else 0), H + 0.03 + y, -0.03), c='brass', s='metal', b=0.002, r=r)
        m.box(0.4, 0.085, 0.27, at=(0, H + 0.39, -0.03), c='petrol', b=0.014, r=(0, 9, 0))
        m.box(0.38, 0.06, 0.262, at=(0.012, H + 0.4025, -0.024), c='paper', s='paper', b=0.004, r=(0, 9, 0))
    with m.part('a4', (0, H, 0), BOB, 'a==4'):
        # the drawer nobody was supposed to open
        def bar(x, y, z, ry=0):
            m.box(0.15, 0.085, 0.29, at=(x, y, z), c='brass', s='metal', b=0.012, taper=(0.72, 0.88), r=(0, ry, 0))
        for j, n in enumerate((3, 3, 2, 1)):
            for i in range(n):
                if j % 2:
                    bar(0, H + 0.03 + j * 0.087, (i - (n - 1) / 2) * 0.15 - 0.02, 90)
                else:
                    bar((i - (n - 1) / 2) * 0.165, H + 0.03 + j * 0.087, -0.02)
        for i, (x, z, n) in enumerate(((0.22, 0.17, 3), (-0.2, 0.18, 2))):
            for k in range(n):
                m.cyl(0.036, 0.014, at=(x, H + 0.03 + k * 0.0145, z), c='brass', s='metal', seg=14, b=0.003)
        m.ball(0.03, 0.03, 0.03, at=(0.0, H + 0.42, -0.02), c='g_warm', s='glow', seg=8, rings=6)
    # --- RAILS
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        with m.at(0.37, 0, 0.14):
            m.lathe([(0, 0), (0.075, 0), (0.08, 0.015), (0.08, 0.12), (0.03, 0.17), (0.026, 0.19), (0, 0.19)], c='petrol', seg=18)
            m.tube([(0, 0.18, 0), (0.0, 0.26, 0.03), (0.0, 0.32, 0.15)], [0.02, 0.013, 0.006], 'chrome', 'metal', seg=8, smooth=3)
            m.tube([(0.02, 0.15, -0.03), (0.02, 0.16, -0.11), (0.02, 0.06, -0.12), (0.02, 0.04, -0.07)], 0.011, 'petrol', seg=6, smooth=3)
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        # rails that run on past the cabinet
        for sx in (-1, 1):
            m.box(0.022, 0.05, 0.86, at=(sx * 0.3, 0.7, 0.02), c='chrome', s='metal', b=0.006)
            m.box(0.03, 0.07, 0.03, at=(sx * 0.3, 0.69, 0.44), c='petrol', b=0.008)
            m.cyl(0.018, 0.012, at=(sx * 0.311, 0.725, 0.12), c='ink', seg=8, r=(0, 0, -sx * 90))
    drawer('d2', 180, 'b>=3')
    with m.part('b3', (0, 0, 0), STILL, 'b==3'):
        m.box(0.62, 0.06, 0.56, at=(0, H + 0.02, 0), c='@trim:petrol', b=0.015)
        for i, a in enumerate((0, 180)):
            with m.at(0, H + 0.085, 0, r=(0, a, 0)):
                m.slab([(-0.1, 0.02), (0.1, 0.02), (0, 0.2)], 0.02, c='chalk', b=0.004)
        m.box(0.05, 0.02, 0.1, at=(0, H + 0.085, 0), c='chalk', b=0.004)
    with m.part('b4', (0, 0, 0), STILL, 'b==4'):
        # a cabinet with only fronts
        for sx in (-1, 1):
            m.box(0.06, H, 0.56, at=(sx * 0.31, 0, 0), c='@hull:petrol', b=0.015)
        m.box(0.76, 0.08, 0.7, at=(0, H + 0.02, 0), c='@trim:petrol', b=0.02)
        m.cyl(0.06, 0.24, at=(0, H + 0.09, 0), c='chrome', s='metal', seg=14)
    with m.part('b4s', (0, H + 0.3, 0), SPINY, 'b==4'):
        for i in range(4):
            with m.at(0, H + 0.24, 0, r=(0, i * 90, 0)):
                m.slab([(-0.06, 0.05), (0.06, 0.05), (0.06, 0.2), (0.13, 0.2), (0, 0.36), (-0.13, 0.2), (-0.06, 0.2)], 0.05, c='@trim:mustard', b=0.01)
        m.ball(0.075, at=(0, H + 0.28, 0), c='chrome', s='metal', seg=14, rings=9)
    drawer('d1', 90, 'b==4')
    drawer('d3', 270, 'b==4')
    # --- SPRING
    def coil(x, y, r, turns, z0, z1, rad, c):
        n = turns * 9
        return [(x + r * C(i * 40), y + r * Si(i * 40), z0 + (z1 - z0) * i / n) for i in range(n + 1)], rad, c
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        for sx in (-1, 1):
            pts, rad, c = coil(sx * 0.35, 0.6, 0.055, 6, -0.2, 0.2, 0.015, 'mustard')
            m.tube(pts, rad, c, seg=6)
            m.box(0.12, 0.12, 0.02, at=(sx * 0.34, 0.54, -0.215), c='chrome', s='metal', b=0.006)
    with m.part('c2', (0, 0.7, 1), SLIDE, 'c>=2'):
        # that corner
        for sx in (-1, 1):
            for y in (0.52, 0.84):
                m.box(0.09, 0.07, 0.05, at=(sx * 0.225, y, 0.245), c='mustard', b=0.006)
                m.box(0.03, 0.074, 0.054, at=(sx * 0.225, y - 0.002, 0.245), c='ink', b=0.004)
            m.slab([(0, 0), (sx * 0.075, 0.035), (0, 0.07)], 0.05, at=(sx * 0.255, 0.915, 0.22), c='chrome', s='metal', r=(90, 0, 0), b=0.004)
    with m.part('c3', (0, 0.7, 1), SLIDE, 'c==3'):
        # three so far this week
        for i, (x, c, L) in enumerate(((-0.14, '@trim:tomato', 0.42), (0.02, '@trim:mustard', 0.5), (0.16, 'petrol', 0.36))):
            m.slab([(-0.03, 0), (0.03, 0), (0.05, -L + 0.06), (0, -L), (-0.05, -L + 0.06)], 0.014, at=(x, 0.9, 0.282), c=c, s='fabric', r=(-90, 0, 0), b=0.003)
            for k in range(3):
                m.box(0.085, 0.022, 0.006, at=(x, 0.9 - 0.12 - k * 0.1, 0.281), c='chalk', s='fabric', b=0.002, r=(0, 0, 28))
        m.box(0.54, 0.035, 0.07, at=(0, 0.89, 0.24), c='chrome', s='metal', b=0.008)
        for i in range(9):
            m.slab([(-0.02, 0), (0.02, 0), (0, 0.04)], 0.012, at=(-0.24 + i * 0.06, 0.925, 0.27), c='chrome', s='metal', r=(-90, 0, 0), b=0.001)
    with m.part('c3t', (0, H, 0), BOB, 'c==3'):
        m.box(0.5, 0.26, 0.05, at=(0, H + 0.08, -0.12), c='@trim:mustard', b=0.02)
        m.text('TIES?', 0.15, at=(0, H + 0.15, -0.093), c='ink', depth=0.01)
        for sx in (-1, 1):
            m.cyl(0.014, 0.07, at=(sx * 0.17, H + 0.02, -0.12), c='chrome', s='metal', seg=6)
    with m.part('c4b', (0, 0, 0), STILL, 'c==4'):
        # do not stand here, do not stand there either
        m.box(0.5, 0.44, 0.07, at=(0, H + 0.02, -0.24), c='@hull:mustard', b=0.02)
        for i in range(4):
            m.box(0.07, 0.445, 0.074, at=(-0.19 + i * 0.13, H + 0.018, -0.24), c='ink', b=0.004, r=(0, 0, 0))
    with m.part('c4', (0, 0.7, 1), STRETCH, 'c==4'):
        pts, rad, c = coil(0, H + 0.24, 0.16, 7, -0.2, 0.2, 0.036, 'chrome')
        m.tube(pts, rad, c, 'metal', seg=8)
    with m.part('c4f', (0, 0.7, 1), SLIDE, 'c==4'):
        m.cyl(0.22, 0.05, at=(0, H + 0.24, 0.2), c='@trim:tomato', seg=28, r=FWD)
        m.cyl(0.12, 0.012, at=(0, H + 0.24, 0.25), c='chalk', seg=24, r=FWD)
        m.box(0.16, 0.3, 0.04, at=(0, 0.72, 0.262), c='@trim:tomato', b=0.012)
    return m


# ------------------------------------------------------------------ Take a Number
def number():
    m = Model('number')
    foot(m, 0.35)
    m.cyl(0.05, 0.42, at=(0, 0.05, 0), c='chrome', s='metal', seg=16)
    m.ring(0.056, 0.012, at=(0, 0.2, 0), c='@trim:brass', s='metal', seg=16, tseg=6)
    p = (0, 0.5, 0)
    with m.part('drum', p, AIM):
        # take a number
        with m.at(0, 0.6, 0, r=SIDE):
            m.lathe([(0, -0.15), (0.17, -0.15), (0.21, -0.12), (0.215, 0.0), (0.21, 0.12), (0.17, 0.15), (0, 0.15)], c='@hull:orange', seg=30)
            for sy in (-1, 1):
                m.cyl(0.1, 0.02, at=(0, 0.145 if sy > 0 else -0.165, 0), c='@trim:chalk', seg=22)
        m.slab([(-0.15, 0), (0.15, 0), (0.15, 0.24), (-0.15, 0.24)], 0.16, at=(0, 0.435, 0.02), c='@hull:orange', r=(14, 0, 0), b=0.05)
        m.box(0.2, 0.024, 0.02, at=(0, 0.47, 0.245), c='ink', s='matte', b=0.004, r=(14, 0, 0))
        m.box(0.24, 0.05, 0.012, at=(0, 0.56, 0.21), c='chalk', b=0.004, r=(-28, 0, 0))
        # now serving
        m.cyl(0.022, 0.14, at=(0, 0.79, -0.05), c='chrome', s='metal', seg=10)
        m.pad(0.4, 0.21, 0.11, at=(0, 0.89, -0.05), c='soot', b=0.03, n=2)
        m.box(0.34, 0.15, 0.014, at=(0, 0.92, 0.0), c='ink', s='matte', b=0.004)
        m.text('47', 0.16, at=(0, 0.94, 0.012), c='g_red', s='glow', depth=0.01)
    with m.part('ticket', p, A_POP):
        m.slab([(-0.07, 0), (0.07, 0), (0.07, 0.15), (0.045, 0.17), (0.02, 0.15), (0, 0.17), (-0.02, 0.15), (-0.045, 0.17), (-0.07, 0.15)], 0.006, at=(0, 0.478, 0.22), c='chalk', s='paper', r=(38, 0, 0))
        m.text('48', 0.075, at=(0, 0.41, 0.327), c='tomato', r=(-52, 0, 0))
    # --- FORMS
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        # block capitals, so that somebody can read it
        for i, (x, z, ry, t, c) in enumerate(((0.3, 0.24, 18, 'A', 'tomato'), (0.44, 0.16, -8, 'B', 'chalk'))):
            with m.at(x, 0.0, z, r=(0, ry, 0)):
                m.box(0.13, 0.13, 0.13, c=c, b=0.014)
                m.text(t, 0.11, at=(0, 0.028, 0.065), c='chalk' if c == 'tomato' else 'ink', depth=0.006)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        # white for us, pink for them, yellow for nobody
        for k, (c, dx) in enumerate((('chalk', 0), ('pink', 0.035), ('mustard', 0.07))):
            for i in range(4):
                m.box(0.22, 0.014, 0.29, at=(-0.36 - dx * 0.4, 0.005 + (k * 4 + i) * 0.0148, 0.02 + dx), c=c, s='paper', b=0.002, r=(0, (i * 11) % 7 - 3 + k * 5, 0))
        m.tube([(-0.44, 0.2, 0.14), (-0.33, 0.205, 0.0)], 0.011, 'tomato', seg=6)
    with m.part('a3', p, A_BOB, 'a==3'):
        m.cyl(0.02, 0.42, at=(0, 1.06, -0.05), c='chrome', s='metal', seg=8)
        m.slab([(0.34, -0.12), (-0.24, -0.12), (-0.42, 0.0), (-0.24, 0.12), (0.34, 0.12)], 0.05, at=(0, 1.33, -0.075), c='@trim:tomato', r=(90, 0, 0), b=0.012)
        m.text('WRONG', 0.14, at=(0.02, 1.285, -0.018), c='chalk', depth=0.008)
    with m.part('a4', p, A_BOB, 'a==4'):
        # the other form
        with m.at(0, 1.08, -0.1, r=(-8, 0, 0)):
            m.box(0.7, 0.8, 0.04, c='@hull:walnut', s='wood', b=0.015)
            m.box(0.61, 0.7, 0.012, at=(0, 0.03, 0.022), c='chalk', s='paper', b=0.003)
            m.pad(0.26, 0.08, 0.05, at=(0, 0.74, 0.03), c='chrome', s='metal', b=0.02, n=2)
            m.text('27-B', 0.19, at=(0, 0.53, 0.036), c='ink', depth=0.008)
            for i in range(5):
                m.box(0.5 - 0.1 * (i % 2), 0.014, 0.004, at=(-0.03 * (i % 2), 0.44 - i * 0.07, 0.036), c='ink', s='matte', b=0.001)
            m.ring(0.1, 0.014, at=(0.17, 0.17, 0.04), c='tomato', s='matte', seg=20, tseg=5, r=(78, 0, 0))
            m.text('NO', 0.11, at=(0.17, 0.135, 0.04), c='tomato', depth=0.006, r=(0, 0, 14))
    # --- WAITING ROOM
    def seat(x, z, a, c, k=1.0):
        with m.at(x, 0.0, z, r=(0, a, 0), s=k):
            m.pad(0.19, 0.045, 0.18, at=(0, 0.13, 0), c=c, b=0.02, n=2)
            m.pad(0.19, 0.17, 0.035, at=(0, 0.18, -0.09), c=c, b=0.016, n=2, r=(-10, 0, 0))
            for sx in (-1, 1):
                for sz in (-1, 1):
                    m.cyl(0.01, 0.14, at=(sx * 0.075, 0, sz * 0.07), c='chrome', s='metal', seg=6)
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        seat(-0.37, 0.26, 30, 'petrol')
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        seat(0.4, 0.06, -60, 'petrol')
        with m.at(0.36, 0, -0.27):
            m.cyl(0.1, 0.015, at=(0, 0.12, 0), c='walnut', s='wood', seg=18)
            m.cyl(0.014, 0.12, c='chrome', s='metal', seg=8)
            for i, c in enumerate(('tomato', 'mustard', 'sky')):
                m.box(0.09, 0.01, 0.12, at=(0, 0.135 + i * 0.01, 0), c=c, s='paper', b=0.002, r=(0, i * 32, 0))
    with m.part('b3', p, A_BOB, 'b==3'):
        m.pad(0.3, 0.1, 0.26, at=(0, 1.06, -0.05), c='walnut', s='wood', b=0.02, n=2)
        m.cyl(0.115, 0.014, at=(0, 1.16, -0.05), c='ink', seg=24)
        m.cyl(0.035, 0.006, at=(0, 1.173, -0.05), c='@trim:petrol', seg=14)
        m.tube([(0.11, 1.17, -0.13), (0.14, 1.28, -0.18), (0.06, 1.33, -0.16)], 0.018, 'brass', 'metal', seg=7, smooth=3)
        horn(m, (0.05, 1.32, -0.15), (52, 0, 14), 1.55, '@trim:petrol', 'gloss')
    with m.part('b4', p, A_BOB, 'b==4'):
        # back at one. ish.
        m.cyl(0.27, 0.09, at=(0, 1.35, -0.1), c='@hull:petrol', seg=34, r=FWD, b=0.02)
        m.cyl(0.225, 0.012, at=(0, 1.35, -0.018), c='chalk', s='paper', seg=32, r=FWD)
        for i in range(12):
            a = i * 30
            m.box(0.014, 0.04, 0.006, at=(0.185 * Si(a), 1.33 + 0.185 * C(a), -0.002), c='ink', s='matte', b=0.001)
        m.box(0.022, 0.13, 0.008, at=(0, 1.35, 0.0), c='ink', s='matte', b=0.002)
        m.box(0.018, 0.17, 0.008, at=(0, 1.35, 0.006), c='tomato', s='matte', b=0.002, r=(0, 0, -24))
        m.cyl(0.02, 0.02, at=(0, 1.35, 0.0), c='brass', s='metal', seg=10, r=FWD)
        m.box(0.42, 0.13, 0.03, at=(0, 0.985 + 0.02, 0.05), c='@trim:petrol', b=0.008)
        m.text('LUNCH', 0.1, at=(0, 1.07, 0.068), c='chalk')
    # --- WINDOWS
    def board(x, y, z, a, txt, c, k=0.8):
        with m.at(x, y, z, r=(0, a, 0), s=k):
            m.pad(0.4, 0.21, 0.11, c=c, b=0.03, n=2)
            m.box(0.34, 0.15, 0.014, at=(0, 0.03, 0.05), c='ink', s='matte', b=0.004)
            m.text(txt, 0.16, at=(0, 0.05, 0.062), c='g_amber', s='glow', depth=0.01)
    with m.part('c1', p, AIM, 'c>=1'):
        m.tube([(-0.14, 0.62, -0.05), (-0.34, 0.7, -0.03)], 0.016, 'chrome', 'metal', seg=6)
        board(-0.36, 0.68, -0.02, -14, '48', 'mustard', 0.62)
    with m.part('c2', p, AIM, 'c>=2'):
        m.tube([(0.19, 0.6, 0), (0.31, 0.64, 0.02)], 0.016, 'chrome', 'metal', seg=6)
        with m.at(0.35, 0.6, 0.02, r=(0, 14, 0)):
            m.pad(0.16, 0.12, 0.09, c='soot', b=0.02, n=2)
            m.cyl(0.042, 0.05, at=(0, 0.06, 0.04), c='chrome', s='metal', seg=16, r=FWD)
            m.cyl(0.03, 0.01, at=(0, 0.06, 0.087), c='g_blue', s='screen', seg=14, r=FWD)
            m.box(0.04, 0.03, 0.02, at=(0.045, 0.12, 0.02), c='chalk', b=0.006)
            m.box(0.15, 0.1, 0.01, at=(0.0, -0.12, 0.03), c='mustard', s='paper', b=0.004)
            m.ball(0.022, 0.026, 0.008, at=(-0.04, -0.065, 0.037), c='skin2', s='matte', seg=8, rings=6)
            for k in range(3):
                m.box(0.06, 0.008, 0.004, at=(0.03, -0.055 - k * 0.018, 0.036), c='ink', s='matte', b=0.001)
    with m.part('c3', p, A_BOB, 'c==3'):
        m.box(0.86, 0.04, 0.05, at=(0, 1.07, -0.08), c='chrome', s='metal', b=0.01)
        for i, t in enumerate(('48', '49', '50')):
            board(-0.31 + i * 0.31, 1.12 + (0.05 if i == 1 else 0), -0.06, (i - 1) * 16, t, '@trim:mustard', 0.76)
    with m.part('c4', p, A_POP, 'c==4'):
        # five o'clock, whoever you are
        m.cyl(0.075, 0.74, at=(-0.37, 1.32, -0.06), c='@hull:mustard', seg=20, r=SIDE)
        for sx in (-1, 1):
            m.box(0.035, 0.42, 0.08, at=(sx * 0.36, 1.0, -0.04), c='@trim:brass', s='metal', b=0.008)
        for i in range(5):
            m.box(0.68, 0.046, 0.02, at=(0, 1.23 - i * 0.052, 0.0), c='chrome', s='metal', b=0.006)
        m.box(0.4, 0.13, 0.02, at=(0, 1.05, 0.02), c='tomato', b=0.006)
        m.text('CLOSED', 0.085, at=(0, 1.08, 0.032), c='chalk')
        m.lathe([(0, 1.39), (0.06, 1.39), (0.055, 1.46), (0.03, 1.5), (0, 1.505)], at=(0, 0, -0.06), c='g_red', s='glow', seg=14)
    return m


# ------------------------------------------------------------------ Microwave
def fish(m, at, r=(0, 0, 0), k=1.0, c='steel', belly='chalk'):
    """Lies on its side, nose towards +x."""
    with m.at(*at, r=r, s=k):
        m.ball(0.17, 0.035, 0.07, at=(0, 0.035, 0), c=c, s='metal', seg=16, rings=9)
        m.ball(0.13, 0.03, 0.045, at=(0.01, 0.034, 0.03), c=belly, s='gloss', seg=12, rings=7)
        m.slab([(-0.14, 0), (-0.25, 0.075), (-0.22, 0), (-0.25, -0.075)], 0.014, at=(0, 0.028, 0), c=c, s='metal', b=0.003)
        m.slab([(-0.03, -0.05), (0.05, -0.055), (-0.02, -0.105)], 0.01, at=(0, 0.03, 0), c=c, s='metal', b=0.002)
        m.ball(0.017, 0.009, 0.017, at=(0.115, 0.06, 0.0), c='chalk', seg=8, rings=5)
        m.ball(0.009, 0.007, 0.009, at=(0.117, 0.067, 0.0), c='ink', seg=6, rings=4)


def microwave():
    m = Model('microwave')
    # on the little cupboard next to the sink
    for sx in (-1, 1):
        for z in (-0.17, 0.17):
            m.cyl(0.022, 0.24, at=(sx * 0.29, 0, z), c='chrome', s='metal', seg=9)
    m.box(0.74, 0.04, 0.5, at=(0, 0.23, 0), c='walnut', s='wood', b=0.012)
    m.box(0.62, 0.02, 0.4, at=(0, 0.06, 0), c='walnut', s='wood', b=0.008)
    Y = 0.27
    with m.part('body', (0, Y, 0), POP):
        # a box with one side missing
        for y, h in ((Y, 0.045), (Y + 0.425, 0.045)):
            m.box(0.72, h, 0.48, at=(0, y, 0), c='@hull:bone', b=0.015)
        m.box(0.04, 0.42, 0.48, at=(-0.34, Y + 0.03, 0), c='@hull:bone', b=0.012)
        m.box(0.2, 0.42, 0.48, at=(0.26, Y + 0.03, 0), c='@hull:bone', b=0.012)
        m.box(0.6, 0.42, 0.03, at=(-0.03, Y + 0.03, -0.22), c='@hull:bone', b=0.008)
        m.box(0.48, 0.38, 0.02, at=(-0.08, Y + 0.045, -0.2), c='g_warm', s='lamp', b=0.004)
        m.box(0.48, 0.01, 0.4, at=(-0.08, Y + 0.045, 0), c='chrome', s='metal', b=0.002)
        # the panel: a clock that is always wrong
        m.box(0.165, 0.38, 0.016, at=(0.265, Y + 0.05, 0.238), c='walnut_d', s='wood', b=0.008)
        m.box(0.125, 0.06, 0.012, at=(0.265, Y + 0.345, 0.248), c='ink', s='gloss', b=0.004)
        m.text('0:00', 0.05, at=(0.265, Y + 0.357, 0.256), c='g_red', s='glow', depth=0.004)
        for y, r in ((0.265, 0.045), (0.15, 0.045)):
            knob(m, r, (0.265, Y + y, 0.245))
        m.box(0.12, 0.04, 0.02, at=(0.265, Y + 0.065, 0.248), c='tomato', b=0.008)
        for i in range(5):
            m.box(0.02, 0.006, 0.26, at=(0.2 + i * 0.03, Y + 0.468, -0.02), c='ink', s='matte', b=0.001)
    with m.part('plate', (-0.08, Y + 0.06, 0), SPINY):
        with m.at(-0.08, Y + 0.055, 0.0):
            m.lathe([(0, 0), (0.12, 0), (0.185, 0.022), (0.185, 0.03), (0.12, 0.012), (0, 0.012)], c='sky', s='gloss', seg=26)
            fish(m, (0.01, 0.014, 0), k=0.92)
    with m.part('door', (0, Y, 0), POP, 'b<1'):
        with m.at(-0.075, Y + 0.035, 0.245):
            for y in (0, 0.355):
                m.box(0.5, 0.045, 0.03, at=(0, y, 0), c='ink', b=0.008)
            for x in (-0.23, 0.23):
                m.box(0.045, 0.4, 0.03, at=(x, 0, 0), c='ink', b=0.008)
            m.box(0.43, 0.33, 0.01, at=(0, 0.035, 0), c='g_amber', s='glass', b=0.002)
            m.box(0.026, 0.3, 0.035, at=(0.215, 0.05, 0.035), c='chrome', s='metal', b=0.01)
    # --- FISH
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        with m.at(-0.42, 0, 0.2, r=(0, -28, 0)):
            m.lathe([(0, 0), (0.13, 0), (0.17, 0.02), (0.17, 0.028), (0.12, 0.012), (0, 0.012)], c='chalk', s='gloss', seg=22, sq=(1.2, 0.8))
            fish(m, (0.01, 0.014, 0), k=0.95, c='cobalt')
            for i in range(4):
                m.box(0.012, 0.012, 0.07, at=(-0.07 + i * 0.045, 0.076, -0.015), c='ink', s='matte', b=0.003, r=(0, 22, 0))
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        # hung up to smoke
        with m.at(-0.46, 0, -0.12):
            m.cyl(0.013, 0.74, at=(0, 0, 0), c='chrome', s='metal', seg=7)
            m.box(0.05, 0.03, 0.26, at=(0, 0.72, 0.0), c='walnut', s='wood', b=0.006)
            for z in (-0.085, 0.085):
                fish(m, (0.03, 0.5, z), (0, 0, -90), 0.95, 'brass', 'mustard')
    with m.part('a3', (0, 0.74, 0), BOB, 'a==3'):
        # it should not be that round
        with m.at(-0.02, 0.745, -0.02):
            m.lathe([(0, 0), (0.24, 0), (0.25, 0.015), (0.262, 0.03), (0.262, 0.25), (0.25, 0.265), (0.23, 0.27), (0.14, 0.325), (0, 0.345)], c='chrome', s='metal', seg=32)
            m.cyl(0.265, 0.17, at=(0, 0.045, 0), c='@trim:tomato', s='gloss', seg=32, b=0.003)
            m.cyl(0.267, 0.025, at=(0, 0.055, 0), c='mustard', s='gloss', seg=32, b=0.002)
            m.cyl(0.267, 0.025, at=(0, 0.18, 0), c='mustard', s='gloss', seg=32, b=0.002)
            m.slab([(-0.12, 0), (-0.02, 0.045), (0.1, 0.0), (-0.02, -0.045)], 0.012, at=(0.0, 0.13, 0.262), c='chalk', r=(90, 0, 0), b=0.003)
            m.slab([(-0.1, 0), (-0.17, 0.045), (-0.17, -0.045)], 0.012, at=(0.0, 0.13, 0.258), c='chalk', r=(90, 0, 0), b=0.003)
            m.tube([(0.02, 0.335, 0.03), (0.04, 0.36, 0.1), (0.04, 0.34, 0.14)], 0.014, 'steel', 'metal', seg=6, smooth=3)
            m.tube([(0.16, 0.32, 0), (0.2, 0.42, 0.0)], [0.012, 0.03], 'lime', 'glow', seg=7)
    with m.part('a4', (0, 0.74, 0), BOB, 'a==4'):
        # nobody dares to look
        for i, (x, z, L) in enumerate(((-0.33, 0.21, 0.3), (-0.16, 0.262, 0.44), (0.04, 0.262, 0.24), (0.2, 0.262, 0.36), (0.37, 0.12, 0.3), (-0.375, 0.02, 0.22))):
            m.tube([(x, 0.76, z * 0.93), (x, 0.73, z), (x, 0.74 - L * 0.6, z), (x, 0.74 - L, z)], [0.05, 0.045, 0.024, 0.036], 'lime', 'gloss', seg=9, smooth=2)
        m.pad(0.8, 0.09, 0.56, at=(0, 0.72, 0), c='lime', s='gloss', b=0.045, n=3)
        for x, z, r in ((-0.24, 0.08, 0.1), (0.2, -0.1, 0.13), (0.28, 0.14, 0.07), (-0.1, -0.14, 0.08)):
            m.ball(r, r * 0.62, r, at=(x, 0.8, z), c='lime', s='gloss', seg=16, rings=9)
        # and what is left of it
        with m.at(0, 1.06, -0.02, r=(0, 0, 24)):
            m.tube([(-0.36, 0, 0), (0.18, 0, 0)], 0.018, 'chalk', seg=7)
            for i in range(6):
                h = 0.09 + 0.025 * (3 - abs(i - 3))
                m.tube([(-0.2 + i * 0.065, -h, 0), (-0.185 + i * 0.065, 0, 0), (-0.2 + i * 0.065, h, 0)], 0.012, 'chalk', seg=5)
            m.slab([(0.16, 0.1), (0.3, 0.06), (0.36, 0), (0.3, -0.06), (0.16, -0.1)], 0.05, at=(0, 0, 0.025), c='chalk', r=(-90, 0, 0), b=0.014)
            m.cyl(0.026, 0.056, at=(0.26, 0.022, -0.028), c='ink', s='matte', seg=10, r=FWD)
            m.slab([(-0.34, 0), (-0.5, 0.12), (-0.45, 0), (-0.5, -0.12)], 0.026, at=(0, 0, 0.013), c='chalk', r=(-90, 0, 0), b=0.004)
        m.tube([(0.0, 0.8, -0.02), (-0.02, 1.0, -0.02)], 0.03, 'lime', 'gloss', seg=8)
    for i in range(3):
        with m.part('a4f%d' % i, (0.0, 1.2, 0.0), SPINY, 'a==4'):
            m.ball(0.02, at=(0.42 * C(i * 120), 1.16 + 0.12 * i, 0.3 * Si(i * 120)), c='ink', seg=7, rings=5)
    # --- SMELL
    with m.part('b1', (0, Y, 0), POP, 'b>=1'):
        # wide open
        with m.at(-0.325, Y + 0.035, 0.24, r=(0, -72, 0)):
            for y in (0, 0.355):
                m.box(0.5, 0.045, 0.03, at=(0.25, y, 0), c='ink', b=0.008)
            for x in (0.02, 0.48):
                m.box(0.045, 0.4, 0.03, at=(x, 0, 0), c='ink', b=0.008)
            m.box(0.43, 0.33, 0.01, at=(0.25, 0.035, 0), c='g_amber', s='glass', b=0.002)
            m.box(0.026, 0.3, 0.035, at=(0.465, 0.05, 0.035), c='petrol', b=0.01)
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        with m.at(0.46, 0, 0.1, r=(0, 26, 0)):
            m.cyl(0.085, 0.03, c='petrol', seg=18)
            m.cyl(0.016, 0.2, at=(0, 0.03, -0.03), c='chrome', s='metal', seg=8)
            m.cyl(0.05, 0.08, at=(0, 0.28, -0.08), c='petrol', seg=14, r=FWD)
            for r in (0.06, 0.1, 0.13):
                m.ring(r, 0.006, at=(0, 0.28, 0.045), c='chrome', s='metal', seg=22, tseg=4, r=FWD)
    with m.part('b2s', (0.46, 0.28, 0.1), SPINZ, 'b>=2'):
        with m.at(0.46, 0.28, 0.1, r=(0, 26, 0)):
            for i in range(4):
                m.box(0.055, 0.1, 0.01, at=(0, 0.015, 0.02), c='chalk', b=0.003, r=(0, 0, i * 90))
    with m.part('b3', (0, 1.4, -0.05), SWAY, 'b==3'):
        # it will not wash out
        m.cyl(0.016, 0.76, at=(0.0, 0.74, -0.14), c='chrome', s='metal', seg=8)
        m.tube([(0, 1.5, -0.14), (0.0, 1.56, -0.1), (0.0, 1.5, -0.06), (0, 1.42, -0.06)], 0.01, 'chrome', 'metal', seg=6, smooth=3)
        m.tube([(-0.24, 1.32, -0.06), (0, 1.42, -0.06), (0.24, 1.32, -0.06)], 0.014, 'walnut', 'wood', seg=7)
        m.box(0.42, 0.46, 0.1, at=(0, 0.88, -0.06), c='@trim:petrol', s='fabric', b=0.035)
        for sx in (-1, 1):
            m.tube([(sx * 0.17, 1.3, -0.06), (sx * 0.29, 1.18, -0.05), (sx * 0.31, 0.96, -0.03)], [0.07, 0.065, 0.055], '@trim:petrol', 'fabric', seg=10, smooth=3)
            m.slab([(0, 0), (sx * 0.1, 0.02), (sx * 0.05, -0.09)], 0.02, at=(sx * 0.01, 1.36, 0.012), c='chalk', s='fabric', r=(-90, 0, 0), b=0.003)
        m.slab([(-0.026, 0), (0.026, 0), (0.042, -0.26), (0, -0.31), (-0.042, -0.26)], 0.012, at=(0, 1.33, 0.016), c='tomato', s='fabric', r=(-90, 0, 0), b=0.003)
        for i, x in enumerate((-0.36, 0.38)):
            m.tube([(x + 0.03 * Si(j * 70), 1.0 + j * 0.055, -0.03) for j in range(8)], 0.013, 'lime', 'glow', seg=5)
    with m.part('b4', (0, 0.74, 0), BOB, 'b==4'):
        # connected to the ventilation
        m.cyl(0.17, 0.32, at=(0, 0.74, -0.02), c='steel', s='metal', seg=24)
        for y in (0.8, 0.9, 1.0):
            m.ring(0.172, 0.012, at=(0, y, -0.02), c='chrome', s='metal', seg=24, tseg=5)
        m.box(0.48, 0.36, 0.44, at=(0, 1.05, -0.02), c='@hull:petrol', b=0.02)
        for i in range(4):
            with m.at(0, 1.23, -0.02, r=(0, i * 90, 0)):
                m.box(0.3, 0.26, 0.16, at=(0, -0.13, 0.27), c='steel', s='metal', b=0.012, taper=(1, 1))
                m.box(0.36, 0.32, 0.03, at=(0, -0.16, 0.36), c='@trim:petrol', b=0.01)
                for k in range(4):
                    m.box(0.29, 0.03, 0.03, at=(0, -0.115 + k * 0.065, 0.375), c='chalk', b=0.004, r=(28, 0, 0))
    # --- NOT IN THE MICROWAVE
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        with m.at(0.24, 0, 0.36):
            m.lathe([(0, 0), (0.07, 0), (0.14, 0.09), (0.145, 0.1), (0.13, 0.1), (0.1, 0.05), (0, 0.05)], c='chalk', s='gloss', seg=24)
            m.cyl(0.128, 0.012, at=(0, 0.075, 0), c='tomato', s='gloss', seg=22, b=0.003)
            for x, z in ((0.03, 0.04), (-0.05, -0.02), (0.04, -0.05)):
                m.ball(0.02, 0.012, 0.02, at=(x, 0.09, z), c='orange', seg=8, rings=5)
            m.tube([(0.05, 0.09, 0.02), (0.17, 0.19, -0.02)], [0.018, 0.009], 'chrome', 'metal', seg=6)
        for x, y, r in ((-0.22, 0.5, 0.032), (0.05, 0.42, 0.024), (-0.05, 0.57, 0.02), (0.13, 0.6, 0.03)):
            m.ball(r, r, 0.006, at=(x, y, 0.262), c='tomato', s='gloss', seg=10, rings=5)
    with m.part('c2', (0, 0.74, 0), BOB, 'c>=2'):
        with m.at(0.26, 0.74, 0.08):
            m.lathe([(0, 0), (0.05, 0), (0.02, 0.03), (0.02, 0.05), (0.06, 0.09), (0.055, 0.09), (0, 0.07)], c='mustard', seg=16)
            m.lathe([(0, 0.05), (0.05, 0.075), (0.066, 0.12), (0.055, 0.18), (0.03, 0.21), (0, 0.22)], c='chalk', s='gloss', seg=18)
            m.tube([(-0.05, 0.13, 0.04), (-0.02, 0.15, 0.062), (0.01, 0.125, 0.067), (0.045, 0.15, 0.05)], 0.005, 'ink', 'matte', seg=4)
    with m.part('c3', (0, 0.8, 0), BOB, 'c==3'):
        # somebody left it on the plate
        with m.at(-0.1, 0.72, -0.04, r=(0, 0, 12)):
            m.tube([(0, 0, 0), (0, 0.26, 0), (0, 0.36, 0)], [0.028, 0.024, 0.03], 'chrome', 'metal', seg=9)
            m.box(0.22, 0.12, 0.035, at=(0, 0.35, 0), c='chrome', s='metal', b=0.015)
            for i in range(4):
                m.box(0.028, 0.26, 0.03, at=(-0.093 + i * 0.062, 0.45, 0), c='chrome', s='metal', b=0.008, taper=(0.6, 0.6))
        for i, (x, y) in enumerate(((-0.33, 1.32), (0.02, 1.46), (0.12, 1.18), (-0.38, 1.05))):
            m.slab([(-0.03, 0.09), (0.03, 0.09), (0.008, 0.02), (0.045, 0.02), (-0.03, -0.1), (-0.005, -0.01), (-0.045, -0.01)], 0.02, at=(x, y, 0.0), c='g_amber', s='glow', r=(-90, 0, 0), b=0.003)
    with m.part('c4', (0, 0.74, 0), BOB, 'c==4'):
        # a swan, by the look of it
        for i in range(9):
            a = i * 40
            m.ball(0.14, 0.12, 0.13, at=(0.15 * C(a), 0.88 + 0.03 * (i % 3), -0.02 + 0.12 * Si(a)), c='chrome' if i % 2 else 'steel', s='metal', seg=7, rings=5, r=(i * 31, i * 47, i * 19))
        m.tube([(0.16, 0.92, 0.02), (0.3, 1.12, 0.03), (0.2, 1.36, 0.03), (0.27, 1.5, 0.05), (0.4, 1.46, 0.06)], [0.1, 0.06, 0.05, 0.05, 0.014], 'chrome', 'metal', seg=7, smooth=4)
        m.slab([(0, 0), (-0.32, 0.12), (-0.28, 0.26), (-0.06, 0.2)], 0.05, at=(-0.06, 0.98, -0.02), c='chrome', s='metal', r=(-90, 0, 0), b=0.012)
        for i, (x, y, k, rz) in enumerate(((-0.42, 1.24, 1.5, 20), (0.5, 1.12, 1.3, -24), (-0.02, 1.58, 1.7, 0))):
            m.slab([(-0.03 * k, 0.1 * k), (0.035 * k, 0.1 * k), (0.01 * k, 0.02 * k), (0.05 * k, 0.02 * k), (-0.035 * k, -0.12 * k), (-0.006 * k, -0.012 * k), (-0.05 * k, -0.012 * k)], 0.03, at=(x, y, 0.02), c='g_blue', s='glow', r=(-90, 0, rz), b=0.004)
    return m


MORE = {'speaker': speaker, 'cabinet': cabinet, 'number': number, 'microwave': microwave}
