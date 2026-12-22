"""The other towers, first half: Headphones, Office Artillery, The Shredder, Typewriter,
Thumbtacks and Take a Number. Same rules as towers.py."""
import math
from kit import Model, mix
from towers import STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX, A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX, foot, keys, screen

C, Si = lambda a: math.cos(math.radians(a)), lambda a: math.sin(math.radians(a))
FWD = (90, 0, 0)  # turns a cylinder that stands up into one that points forward
SIDE = (0, 0, -90)  # and into one that points right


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


# ------------------------------------------------------------------ Headphones
def headphones():
    m = Model('headphones')
    foot(m, 0.36)
    # the amplifier underneath
    m.pad(0.54, 0.17, 0.42, at=(0, 0.05, 0), c='walnut', s='wood', b=0.03, n=2)
    m.box(0.49, 0.125, 0.02, at=(0, 0.075, 0.205), c='chrome', s='metal', b=0.006)
    m.pad(0.15, 0.08, 0.016, at=(-0.13, 0.1, 0.216), c='g_amber', s='screen', b=0.01, n=2)
    m.box(0.005, 0.05, 0.008, at=(-0.115, 0.11, 0.228), c='ink', s='matte', b=0.001, r=(0, 0, -24))
    knob(m, 0.028, (0.03, 0.137, 0.213))
    knob(m, 0.028, (0.11, 0.137, 0.213))
    for i in range(5):
        m.box(0.3, 0.006, 0.014, at=(0, 0.218, -0.12 + i * 0.035), c='ink', s='matte', b=0.002)
    m.cyl(0.028, 0.46, at=(0, 0.2, -0.02), c='chrome', s='metal', seg=12)
    with m.part('cans', (0, 0.62, 0), BOB):
        arc = [(0.29 * C(a), 0.6 + 0.35 * Si(a), -0.02) for a in range(0, 181, 15)]
        m.tube(arc, 0.026, '@trim:chrome', 'metal', seg=8)
        m.tube([(p[0] * 0.9, 0.6 + (p[1] - 0.6) * 0.92, p[2]) for p in arc[3:10]], 0.036, 'soot', 'fabric', seg=8, flat=0.7)
        for sx in (-1, 1):
            with m.at(sx * 0.2, 0.55, -0.02, r=(0, 0, -sx * 90)):
                m.lathe([(0, 0.0), (0.12, 0.0), (0.155, 0.02), (0.17, 0.06), (0.165, 0.1), (0.13, 0.125), (0, 0.13)], c='@hull:mustard', seg=26)
                m.ring(0.125, 0.045, at=(0, -0.01, 0), c='rubber', s='fabric', seg=24, tseg=8)
                m.cyl(0.075, 0.012, at=(0, 0.127, 0), c='@trim:chalk', seg=20)
                m.ring(0.105, 0.008, at=(0, 0.128, 0), c='chrome', s='metal', seg=22, tseg=5)
            m.tube([(sx * 0.29, 0.6, -0.02), (sx * 0.31, 0.56, -0.02)], 0.03, 'chrome', 'metal', seg=8)
    m.tube([(-0.24, 0.42, 0.02), (-0.2, 0.3, 0.14), (-0.06, 0.3, 0.17), (0.08, 0.26, 0.17), (0.19, 0.16, 0.225)], 0.012, 'ink', 'matte', seg=6, smooth=5)
    # --- NOISE CANCELLING
    with m.part('a1', (0, 0.62, 0), BOB, 'a>=1'):
        for sx in (-1, 1):
            with m.at(sx * 0.17, 0.55, -0.02, r=(0, 0, -sx * 90)):
                m.ring(0.14, 0.07, at=(0, -0.01, 0), c='plum', s='fabric', seg=24, tseg=8)
    with m.part('a2', (0, 0.62, 0), BOB, 'a>=2'):
        m.tube([(-0.32, 0.5, 0.05), (-0.3, 0.42, 0.2), (-0.12, 0.39, 0.3)], 0.013, 'ink', seg=6, smooth=4)
        m.ball(0.035, at=(-0.1, 0.388, 0.305), c='tomato', s='fabric', seg=10, rings=7)
        for sx in (-1, 1):
            m.cyl(0.028, 0.02, at=(sx * 0.33, 0.55, -0.02), c='g_screen', s='glow', seg=12, r=(0, 0, -sx * 90))
    with m.part('a3', (0, 0, 0), STILL, 'a==3'):
        for sx in (-1, 1):
            with m.at(sx * 0.385, 0.0, 0.06, r=(0, sx * -10, 0)):
                m.cyl(0.03, 0.1, c='chrome', s='metal', seg=10)
                m.pad(0.24, 0.44, 0.24, at=(0, 0.1, 0), c='@trim:walnut', b=0.03, n=2)
                cone(m, 0.085, (0, 0.24, 0.12))
                cone(m, 0.04, (0, 0.42, 0.12), dust='tomato')
    with m.part('a4', (0, 0, 0), STILL, 'a==4'):
        # a booth lined with foam
        m.box(0.98, 1.22, 0.07, at=(0, 0, -0.34), c='@trim:petrol', b=0.02)
        for sx in (-1, 1):
            m.box(0.07, 1.22, 0.56, at=(sx * 0.455, 0, -0.08), c='@trim:petrol', b=0.02)
            m.box(0.012, 0.42, 0.3, at=(sx * 0.496, 0.62, -0.06), c='g_warm', s='lamp', b=0.004)
        m.pad(1.0, 0.14, 0.66, at=(0, 1.19, -0.06), c='@trim:petrol', b=0.05, n=2)
        m.box(0.5, 0.085, 0.02, at=(0, 1.215, 0.27), c='g_warm', s='lamp', b=0.006)
        m.text('QUIET', 0.085, at=(0, 1.23, 0.284), c='ink', depth=0.006)
        for i in range(6):
            for j in range(5):
                m.box(0.13, 0.13, 0.05, at=(-0.36 + i * 0.144, 0.45 + j * 0.143, -0.28), c='soot', s='fabric', b=0.004, taper=(1, 0.2) if (i + j) % 2 else (0.2, 1), r=None)
    # --- VOLUME
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        with m.at(0.2, 0.215, 0.1):
            m.lathe([(0, 0), (0.08, 0), (0.078, 0.05), (0.066, 0.062), (0, 0.062)], c='brass', s='metal', seg=22)
            m.box(0.012, 0.008, 0.05, at=(0, 0.06, 0.035), c='tomato', b=0.002)
    with m.part('b2', (0, 0, 0), POP, 'b>=2'):
        m.pad(0.17, 0.26, 0.26, at=(0.4, 0.0, -0.12), c='soot', b=0.03, n=2)
        cone(m, 0.085, (0.485, 0.13, -0.12), SIDE, dust='mustard')
    with m.part('b3', (0, 0.98, 0), BOB, 'b==3'):
        m.box(0.12, 0.05, 0.1, at=(0, 0.96, -0.03), c='ink', b=0.012)
        for sx in (-1, 1):
            horn(m, (sx * 0.03, 1.01, -0.02), (62, 0, -sx * 26), 1.35, '@trim:brass', 'gloss')
    with m.part('b4', (0, 0.9, -0.03), SPINY, 'b==4'):
        m.cyl(0.03, 0.26, at=(0, 0.95, -0.03), c='chrome', s='metal', seg=10)
        for i in range(4):
            with m.at(0, 1.2, -0.03, r=(0, i * 90, 0)):
                m.pad(0.25, 0.25, 0.13, at=(0, -0.05, 0.13), c='@trim:petrol', b=0.05, n=2)
                cone(m, 0.085, (0, 0.075, 0.2))
        m.pad(0.22, 0.05, 0.22, at=(0, 1.38, -0.03), c='chrome', s='metal', b=0.02, n=2)
    # --- FOCUS MUSIC
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        # a cassette, sticking out of the amplifier
        m.box(0.16, 0.1, 0.03, at=(-0.19, 0.215, 0.1), c='pink', b=0.008, r=(-12, 0, 0))
        m.box(0.12, 0.045, 0.006, at=(-0.19, 0.25, 0.108), c='chalk', s='paper', b=0.002, r=(-12, 0, 0))
        for dx in (-0.03, 0.03):
            m.cyl(0.013, 0.008, at=(-0.19 + dx, 0.27, 0.109), c='ink', seg=10, r=(78, 0, 0))
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        m.pad(0.26, 0.17, 0.11, at=(-0.36, 0.0, -0.16), c='leather', b=0.025, n=2, r=(0, -20, 0))
        m.box(0.12, 0.1, 0.01, at=(-0.385, 0.035, -0.1), c='brass', s='metal', b=0.003, r=(0, -20, 0))
        m.tube([(-0.44, 0.16, -0.2), (-0.5, 0.48, -0.24)], 0.006, 'chrome', 'metal', seg=5)
    with m.part('c3', (0, 0.99, -0.02), SPINY, 'c==3'):
        m.cyl(0.24, 0.018, at=(0, 1.04, -0.02), c='ink', seg=30, b=0.004)
        for r in (0.13, 0.17, 0.21):
            m.ring(r, 0.003, at=(0, 1.059, -0.02), c='slate', seg=26, tseg=4)
        m.cyl(0.08, 0.022, at=(0, 1.041, -0.02), c='@trim:mustard', seg=20)
        m.box(0.03, 0.004, 0.05, at=(0.03, 1.062, -0.02), c='chalk', s='paper', b=0.001)
    with m.part('c3b', (0, 0.99, 0), STILL, 'c==3'):
        m.pad(0.52, 0.06, 0.46, at=(0, 0.98, -0.02), c='walnut', s='wood', b=0.02, n=2)
        m.tube([(0.22, 1.05, -0.2), (0.22, 1.09, -0.18), (0.19, 1.09, 0.0), (0.11, 1.07, 0.09)], 0.01, 'chrome', 'metal', seg=6, smooth=2)
    with m.part('c4b', (0, 0.98, 0), STILL, 'c==4'):
        m.pad(0.66, 0.44, 0.13, at=(0, 0.97, -0.07), c='@trim:walnut', b=0.03, n=2)
        m.box(0.6, 0.11, 0.02, at=(0, 0.99, 0.0), c='chrome', s='metal', b=0.005)
        for dx in (-0.2, 0.2):
            m.pad(0.13, 0.07, 0.014, at=(dx, 1.01, 0.008), c='g_amber', s='screen', b=0.01, n=2)
        knob(m, 0.024, (-0.05, 1.045, 0.01))
        knob(m, 0.024, (0.05, 1.045, 0.01))
    for sx in (-1, 1):
        with m.part('c4' + 'ab'[sx > 0], (sx * 0.16, 1.26, 0.02), SPINZ, 'c==4'):
            with m.at(sx * 0.16, 1.26, 0.0, r=FWD):
                m.cyl(0.135, 0.03, c='chrome', s='metal', seg=26)
                m.cyl(0.095, 0.036, c='coffee', seg=22)
                m.cyl(0.03, 0.045, c='chalk', seg=12)
                for a in (0, 120, 240):
                    m.cyl(0.024, 0.034, at=(0.112 * C(a), 0, 0.112 * Si(a)), c='ink', s='matte', seg=8)
    return m


# ------------------------------------------------------------------ Office Artillery
def artillery():
    m = Model('artillery')
    foot(m, 0.36)
    for a in (90, 210, 330):
        m.tube([(0.28 * C(a), 0.05, 0.28 * Si(a)), (0.07 * C(a), 0.36, 0.07 * Si(a))], [0.035, 0.028], 'soot', seg=8)
    m.cyl(0.085, 0.16, at=(0, 0.3, 0), c='chrome', s='metal', seg=18)
    p = (0, 0.5, 0)
    with m.part('yoke', p, AIM):
        m.cyl(0.15, 0.05, at=(0, 0.44, 0), c='soot', seg=22)
        for sx in (-1, 1):
            m.box(0.04, 0.24, 0.17, at=(sx * 0.13, 0.46, -0.06), c='soot', b=0.012, taper=(1, 0.6))
            m.cyl(0.04, 0.03, at=(sx * 0.145, 0.645, -0.06), c='brass', s='metal', seg=14, r=(0, 0, -sx * 90))
    with m.part('jaw', p, KICK):
        # the lower jaw and the magazine of staples
        m.pad(0.19, 0.06, 0.88, at=(0, 0.53, 0.02), c='@hull:cobalt', b=0.025, n=2)
        m.box(0.13, 0.06, 0.8, at=(0, 0.59, 0.03), c='chrome', s='metal', b=0.008)
        m.box(0.13, 0.02, 0.09, at=(0, 0.585, 0.4), c='steel', s='metal', b=0.004)
        # the upper jaw: a long nose
        with m.at(0, 0.665, -0.4, r=(-5, 0, 0)):
            m.slab([(-0.085, 0), (0.085, 0), (0.1, 0.3), (0.095, 0.62), (0.075, 0.82), (0.04, 0.88), (-0.04, 0.88), (-0.075, 0.82), (-0.095, 0.62), (-0.1, 0.3)], 0.13, c='@hull:cobalt', b=0.03)
            m.box(0.12, 0.02, 0.5, at=(0, 0.125, 0.46), c='@trim:chrome', s='metal', b=0.006)
        m.box(0.16, 0.1, 0.03, at=(0, 0.6, 0.475), c='ink', s='matte', b=0.008)
        m.box(0.085, 0.012, 0.02, at=(0, 0.655, 0.485), c='chrome', s='metal', b=0.003)
    # --- HEAVY DUTY
    with m.part('a1', p, KICK, 'a>=1'):
        m.pad(0.15, 0.065, 0.4, at=(0, 0.815, 0.12), c='tomato', b=0.03, n=2, r=(-5, 0, 0))
    with m.part('a2', p, KICK, 'a>=2'):
        for sx in (-1, 1):
            m.tube([(sx * 0.11, 0.7, 0.15), (sx * 0.13, 0.86, -0.22), (sx * 0.1, 0.9, -0.44)], 0.018, 'chrome', 'metal', seg=7, smooth=3)
        m.tube([(-0.12, 0.9, -0.45), (0.12, 0.9, -0.45)], 0.028, 'tomato', seg=8)
    with m.part('a3', p, KICK, 'a==3'):
        m.lathe([(0, -0.34), (0.05, -0.34), (0.095, -0.3), (0.095, 0.24), (0.05, 0.3), (0, 0.31)], at=(0, 0.95, 0.02), c='@trim:tomato', seg=22, r=FWD)
        m.ring(0.098, 0.01, at=(0, 0.95, -0.12), c='brass', s='metal', seg=20, tseg=5, r=FWD)
        m.ring(0.098, 0.01, at=(0, 0.95, 0.16), c='brass', s='metal', seg=20, tseg=5, r=FWD)
        m.cyl(0.055, 0.03, at=(0, 1.03, 0.04), c='brass', s='metal', seg=16)
        m.cyl(0.045, 0.006, at=(0, 1.058, 0.04), c='chalk', s='paper', seg=16)
        m.tube([(0, 0.95, 0.32), (0, 0.93, 0.42), (0, 0.8, 0.46), (0, 0.72, 0.44)], 0.02, 'ink', seg=7, smooth=3)
    with m.part('a4', p, KICK, 'a==4'):
        # a nail gun out of a shipyard
        m.cyl(0.13, 0.52, at=(0, 0.99, -0.34), c='@hull:tomato', seg=22, r=FWD)
        m.cyl(0.075, 0.42, at=(0, 0.99, 0.14), c='chrome', s='metal', seg=18, r=FWD)
        m.cyl(0.095, 0.09, at=(0, 0.99, 0.5), c='ink', seg=18, r=FWD)
        for i in range(3):
            m.ring(0.133, 0.014, at=(0, 0.99, -0.24 + i * 0.13), c='mustard', seg=20, tseg=5, r=FWD)
        m.cyl(0.15, 0.08, at=(0.17, 0.94, -0.06), c='brass', s='metal', seg=24, r=SIDE)
        m.cyl(0.05, 0.02, at=(0.25, 0.94, -0.06), c='ink', seg=12, r=SIDE)
        m.box(0.05, 0.16, 0.08, at=(0, 0.8, -0.24), c='soot', b=0.012)
    # --- RAPID FIRE
    with m.part('b1', p, KICK, 'b>=1'):
        pts = [(0.05 * C(i * 40) - 0.0, 0.6 + 0.05 * Si(i * 40), -0.42 - i * 0.0045) for i in range(37)]
        m.tube(pts, 0.011, 'mustard', 'gloss', seg=5)
        m.cyl(0.06, 0.02, at=(0, 0.6, -0.61), c='chrome', s='metal', seg=14, r=FWD)
    with m.part('b2', p, KICK, 'b>=2'):
        m.pad(0.1, 0.05, 0.62, at=(-0.215, 0.55, 0.06), c='petrol', b=0.02, n=2)
        m.pad(0.1, 0.09, 0.6, at=(-0.215, 0.63, 0.07), c='petrol', b=0.035, n=2, r=(-4, 0, 0))
        m.box(0.075, 0.03, 0.56, at=(-0.215, 0.6, 0.07), c='chrome', s='metal', b=0.005)
    with m.part('b3', p, KICK, 'b==3'):
        m.pad(0.3, 0.13, 0.26, at=(0, 0.85, 0.02), c='@trim:petrol', b=0.04, n=2)
        for k in (-1, 0, 1):
            with m.at(k * 0.07, 0.915, 0.1, r=(90, 0, 0)):
                with m.at(0, 0, 0, r=(0, 0, -k * 17)):
                    m.cyl(0.036, 0.34, c='chrome', s='metal', seg=14)
                    m.cyl(0.044, 0.05, at=(0, 0.31, 0), c='ink', seg=14)
    with m.part('b4', p, KICK, 'b==4'):
        m.pad(0.26, 0.24, 0.3, at=(0, 0.86, -0.22), c='@hull:petrol', b=0.05, n=2)
        m.pad(0.17, 0.2, 0.24, at=(0.25, 0.84, -0.2), c='@trim:petrol', b=0.03, n=2)
        for i in range(6):
            m.box(0.045, 0.012, 0.1, at=(0.17 - i * 0.012, 1.045 - 0.003 * i * i, -0.13 + i * 0.012), c='chrome', s='metal', b=0.003, r=(0, 0, 18 + i * 4))
        m.ring(0.13, 0.025, at=(0, 0.98, -0.05), c='ink', seg=20, tseg=6, r=FWD)
    with m.part('b4s', (0, 0.98, 0.1), A_SPINZ, 'b==4'):
        for i in range(6):
            m.cyl(0.03, 0.46, at=(0.08 * C(i * 60), 0.98 + 0.08 * Si(i * 60), -0.04), c='chrome', s='metal', seg=10, r=FWD)
        for z in (0.12, 0.36):
            m.cyl(0.12, 0.03, at=(0, 0.98, z), c='brass', s='metal', seg=20, r=FWD)
    # --- PRECISION
    with m.part('c1', p, KICK, 'c>=1'):
        for sx in (-1, 1):
            m.ring(0.062, 0.012, at=(sx * 0.075, 0.875, 0.3), c='ink', seg=18, tseg=6, r=(84, 0, 0))
            m.cyl(0.055, 0.006, at=(sx * 0.075, 0.875, 0.297), c='g_blue', s='screen', seg=16, r=(84, 0, 0))
            m.tube([(sx * 0.137, 0.88, 0.3), (sx * 0.13, 0.86, 0.08)], 0.009, 'ink', seg=5)
        m.tube([(-0.015, 0.885, 0.305), (0.015, 0.885, 0.305)], 0.01, 'ink', seg=5)
    with m.part('c2', p, KICK, 'c>=2'):
        m.cyl(0.014, 0.06, at=(0.16, 0.63, 0.18), c='ink', seg=8, r=SIDE)
        m.cyl(0.045, 0.34, at=(0.235, 0.66, 0.0), c='ink', seg=16, r=FWD)
        m.cyl(0.056, 0.06, at=(0.235, 0.66, 0.32), c='brass', s='metal', seg=16, r=FWD)
        m.cyl(0.045, 0.008, at=(0.235, 0.66, 0.377), c='g_red', s='screen', seg=14, r=FWD)
    with m.part('c3', (0, 0, 0), STILL, 'c==3'):
        # the till this all goes on
        m.pad(0.36, 0.2, 0.26, at=(0, 0.02, 0.36), c='@trim:mustard', b=0.03, n=2)
        with m.at(0, 0.2, 0.36, r=(24, 0, 0)):
            keys(m, 5, 3, 0.28, 0.15, (0, 0.03, 0.02), None, ['chalk', 'chalk', 'tomato', 'chalk', 'petrol'], h=0.035)
        m.pad(0.26, 0.1, 0.06, at=(0, 0.25, 0.25), c='@trim:mustard', b=0.02, n=2)
        m.text('$9', 0.07, at=(0, 0.275, 0.283), c='ink')
        m.box(0.09, 0.2, 0.004, at=(-0.09, 0.32, 0.24), c='chalk', s='paper', b=0.001, r=(-10, 0, 4))
    with m.part('c4', (0, 1.0, 0), BOB, 'c==4'):
        for i in range(8):
            a0 = 45 * i
            m.lathe([(0.34, 1.32), (0.31, 1.43), (0.2, 1.52), (0.0, 1.56)], c=('@trim:mustard', 'chalk')[i % 2], s='fabric', seg=2, arc=(a0, a0 + 45))
            m.lathe([(0.0, 1.55), (0.2, 1.505), (0.305, 1.42), (0.335, 1.32)], c='soot', s='fabric', seg=2, arc=(a0, a0 + 45))
            m.tube([(0.335 * C(a0), 1.33, 0.335 * Si(a0)), (0.09 * C(a0), 1.12, 0.09 * Si(a0))], 0.004, 'cork', 'matte', seg=4, caps=False)
        m.box(0.24, 0.2, 0.24, at=(0, 0.93, 0), c='oak', s='wood', b=0.012)
        for y in (0.945, 1.09):
            m.box(0.25, 0.03, 0.25, at=(0, y, 0), c='walnut', s='wood', b=0.006)
    return m


# ------------------------------------------------------------------ The Shredder
def shredder():
    m = Model('shredder')
    m.pad(0.66, 0.05, 0.54, c='rubber', s='matte', b=0.02, n=2)
    # the bin, with a window full of yesterday
    m.pad(0.6, 0.44, 0.48, at=(0, 0.04, 0), c='soot', b=0.05, n=2)
    m.pad(0.42, 0.25, 0.02, at=(0, 0.12, 0.235), c='bone', s='paper', b=0.02, n=2)
    for i in range(16):
        x = -0.17 + (i * 0.137) % 0.34
        y = 0.15 + (i * 0.071) % 0.17
        m.box(0.012, 0.09, 0.012, at=(x, y, 0.247), c=('chalk', 'pink', 'chalk', 'sky')[i % 4], s='paper', b=0.002, r=(0, 0, (i * 53) % 120 - 60))
    m.box(0.46, 0.014, 0.03, at=(0, 0.375, 0.24), c='@trim:chrome', s='metal', b=0.004)
    m.box(0.46, 0.014, 0.03, at=(0, 0.105, 0.24), c='@trim:chrome', s='metal', b=0.004)
    # the head
    m.pad(0.7, 0.24, 0.56, at=(0, 0.47, 0), c='@hull:steel', b=0.06, n=3)
    m.box(0.56, 0.03, 0.22, at=(0, 0.695, 0), c='ink', s='matte', b=0.008)
    for i in range(4):
        m.cyl(0.018, 0.02, at=(0.17 + i * 0.045, 0.6, 0.275), c=('g_red', 'g_screen', 'chalk', 'chalk')[i], s='glow' if i < 2 else 'gloss', seg=10, r=FWD)
    m.box(0.22, 0.05, 0.014, at=(-0.16, 0.58, 0.276), c='@trim:tomato', b=0.004)
    for sz, nm in ((-1, 'r1'), (1, 'r2')):
        with m.part(nm, (0, 0.715, sz * 0.055), SPINX if sz < 0 else 34):
            m.cyl(0.04, 0.5, at=(-0.25, 0.715, sz * 0.055), c='chrome', s='metal', seg=12, r=SIDE)
            for i in range(9):
                x = -0.235 + i * 0.056
                m.cyl(0.062, 0.02, at=(x, 0.715, sz * 0.055), c='steel', s='metal', seg=8, r=SIDE, b=0.002)
    with m.part('sheet', (0, 0.8, 0), POP):
        m.box(0.3, 0.24, 0.008, at=(0, 0.74, 0), c='chalk', s='paper', b=0.002, r=(-7, 0, 2))
        for i in range(4):
            m.box(0.2 - (i % 2) * 0.06, 0.012, 0.004, at=(-0.02, 0.93 - i * 0.04, 0.0 - i * -0.004), c='ink', s='matte', b=0.001, r=(-7, 0, 2))
    # --- CROSS-CUT
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        for i in range(10):
            m.box(0.035, 0.07, 0.02, at=(-0.245 + i * 0.054, 0.7, 0.13), c='chrome', s='metal', b=0.003, taper=(0.1, 0.6), r=(-20, 0, 0))
    with m.part('a2', (0.38, 0.5, 0), SPINX, 'a>=2'):
        m.cyl(0.17, 0.014, at=(0.375, 0.5, 0), c='chrome', s='metal', seg=30, r=SIDE, b=0.002)
        for i in range(12):
            a = i * 30
            m.box(0.014, 0.05, 0.04, at=(0.382, 0.5 + 0.165 * C(a), 0.165 * Si(a)), c='chrome', s='metal', b=0.003, r=(a, 0, 0), taper=(1, 0.1))
        m.cyl(0.05, 0.025, at=(0.375, 0.5, 0), c='tomato', seg=14, r=SIDE)
    with m.part('a3', (0, 0.98, -0.18), SPINX, 'a==3'):
        m.lathe([(0.1, 0), (0.17, 0), (0.17, 0), (0.17, 0.2), (0.17, 0.2), (0.1, 0.2), (0.1, 0.2), (0.1, 0)], at=(-0.1, 0.98, -0.18), c='@trim:mustard', s='gloss', seg=26, r=SIDE)
        m.lathe([(0.075, 0), (0.1, 0), (0.1, 0), (0.1, 0.2), (0.1, 0.2), (0.075, 0.2), (0.075, 0.2), (0.075, 0)], at=(-0.1, 0.98, -0.18), c='cork', s='paper', seg=20, r=SIDE)
    with m.part('a3b', (0, 0, 0), STILL, 'a==3'):
        for sx in (-1, 1):
            m.box(0.03, 0.34, 0.09, at=(sx * 0.135, 0.68, -0.18), c='soot', b=0.01)
        m.box(0.19, 0.006, 0.2, at=(0, 0.93, 0.0), c='mustard', b=0.002, r=(58, 0, 0))
    with m.part('a4', (0, 0, 0), STILL, 'a==4'):
        for (x, z, ry) in ((0, 0.28, 0), (0, -0.28, 180), (0.36, 0, 90), (-0.36, 0, 270)):
            wd = 0.74 if x == 0 else 0.56
            with m.at(x, 0.72, z, r=(0, ry, 0)):
                m.slab([(-wd / 2, 0), (wd / 2, 0), (wd / 2 + 0.13, 0.34), (-wd / 2 - 0.13, 0.34)], 0.025, c='@hull:tomato', s='gloss', r=(-67, 0, 0), b=0.006)
        for i in range(12):
            a = i * 30 + 15
            m.box(0.12, 0.05, 0.02, at=(0.47 * Si(a) * 1.05, 1.02, 0.4 * C(a) * 1.02), c=('mustard', 'ink')[i % 2], b=0.005, r=(0, a, 0))
    for sz in (-1, 1):
        with m.part('a4' + 'xy'[sz > 0], (0, 0.86, sz * 0.12), SPINX if sz < 0 else 34, 'a==4'):
            m.cyl(0.075, 0.6, at=(-0.3, 0.86, sz * 0.12), c='chrome', s='metal', seg=14, r=SIDE)
            for i in range(6):
                for k in range(5):
                    a = k * 72 + i * 25
                    m.box(0.07, 0.07, 0.05, at=(-0.25 + i * 0.1, 0.86 + 0.075 * C(a), sz * 0.12 + 0.075 * Si(a)), c='steel', s='metal', b=0.006, r=(a, 0, 0), taper=(0.8, 0.2))
    # --- PAPER JAM
    with m.part('b1', (0, 0.42, 0.28), SWAY, 'b>=1'):
        for i, (x, y, r) in enumerate(((-0.12, 0.45, 0.07), (0.0, 0.41, 0.085), (0.12, 0.46, 0.065), (0.05, 0.5, 0.05))):
            m.ball(r, r * 0.8, r, at=(x, y, 0.29), c=('chalk', 'paper', 'pink', 'chalk')[i], s='paper', seg=6, rings=4, r=(i * 40, i * 70, 0))
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        with m.at(-0.43, 0.0, 0.06):
            m.cyl(0.13, 0.32, c='petrol', seg=20, top=0.155)
            m.ring(0.155, 0.013, at=(0, 0.32, 0), c='chrome', s='metal', seg=20, tseg=6)
            for i in range(6):
                m.ball(0.05, at=(0.07 * C(i * 60), 0.33, 0.07 * Si(i * 60)), c=('chalk', 'pink', 'paper')[i % 3], s='paper', seg=6, rings=4, r=(i * 50, 0, i * 30))
    with m.part('b3', (0, 0, 0), STILL, 'b==3'):
        pts = [(0.62 * C(a) * (1 - i * 0.004), 0.02 + 0.012 * (i % 2), 0.56 * Si(a)) for i, a in enumerate(range(-150, 200, 14))]
        for (x0, y0, z0), (x1, y1, z1) in zip(pts, pts[1:]):
            k = 0.86
            m.quad((x0, y0, z0), (x1, y1, z1), (x1 * k, y1, z1 * k), (x0 * k, y0, z0 * k), c='chalk', two=True)
        m.cyl(0.13, 0.34, at=(-0.17, 0.88, -0.05), c='chalk', s='paper', seg=22, r=SIDE)
        m.cyl(0.045, 0.42, at=(-0.21, 0.88, -0.05), c='@trim:petrol', seg=12, r=SIDE)
        for sx in (-1, 1):
            m.box(0.03, 0.22, 0.08, at=(sx * 0.2, 0.69, -0.05), c='soot', b=0.01)
    with m.part('b4', (0, 0, 0), SWAY, 'b==4'):
        m.box(0.66, 0.24, 0.025, at=(0, 0.9, 0.05), c='@trim:petrol', b=0.01, r=(-6, 0, -5))
        m.text('OUT OF', 0.1, at=(-0.0, 1.03, 0.063), c='chalk', r=(-6, 0, -5))
        m.text('ORDER', 0.1, at=(0.01, 0.935, 0.074), c='chalk', r=(-6, 0, -5))
        m.box(0.03, 0.26, 0.03, at=(0, 0.68, 0.03), c='chrome', s='metal', b=0.006)
        for i in range(14):
            a = i * 25.7
            m.ball(0.075, 0.055, 0.07, at=(0.43 * C(a), 0.04, 0.38 * Si(a)), c=('chalk', 'paper', 'pink', 'chalk', 'sky')[i % 5], s='paper', seg=6, rings=4, r=(i * 31, i * 77, 0))
    with m.part('b4l', (0.24, 1.15, 0.05), SPINY, 'b==4'):
        m.cyl(0.05, 0.1, at=(0.24, 1.12, 0.05), c='g_amber', s='glow', seg=12)
        m.box(0.08, 0.06, 0.012, at=(0.24, 1.14, 0.1), c='chrome', s='metal', b=0.003)
    # --- CONFIDENTIAL
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        with m.at(-0.31, 0.62, 0.0, r=(0, -90, 0)):
            for k in range(3):
                with m.at(0, 0, 0.012, r=(0, 0, k * 120)):
                    m.slab([(-0.05, 0.05), (0.02, 0.05), (0.02, 0.085), (0.075, 0.03), (0.02, -0.02), (0.02, 0.012), (-0.05, 0.012)], 0.014, at=(0, 0.02, 0.012), c='leaf_l', r=(90, 0, 0), b=0.002)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        m.box(0.12, 0.1, 0.05, at=(0, 0.2, 0.27), c='brass', s='metal', b=0.012)
        m.tube([(-0.036, 0.29, 0.27), (-0.034, 0.345, 0.27), (0.034, 0.345, 0.27), (0.036, 0.29, 0.27)], 0.012, 'chrome', 'metal', seg=6, smooth=3)
        m.cyl(0.014, 0.01, at=(0, 0.255, 0.293), c='ink', s='matte', seg=8, r=FWD)
        for sx in (-1, 1):
            m.tube([(sx * 0.05, 0.27, 0.262), (sx * 0.3, 0.33, 0.25), (sx * 0.31, 0.34, -0.1)], 0.012, 'steel', 'metal', seg=5, smooth=1)
    with m.part('c3b', (0, 0, 0), STILL, 'c==3'):
        for sx in (-1, 1):
            m.cyl(0.03, 0.56, at=(sx * 0.29, 0.7, -0.12), c='chrome', s='metal', seg=10)
        m.pad(0.7, 0.13, 0.2, at=(0, 1.2, -0.12), c='@trim:mustard', b=0.03, n=2)
    with m.part('c3', (0, 1, 0), POP, 'c==3'):
        m.cyl(0.05, 0.24, at=(0, 0.99, -0.1), c='chrome', s='metal', seg=14)
        m.box(0.5, 0.09, 0.32, at=(0, 0.91, -0.08), c='ink', b=0.015)
        for i in range(7):
            m.box(0.05, 0.091, 0.012, at=(-0.21 + i * 0.07, 0.91, 0.082), c='mustard', b=0.002, r=(0, 0, 25))
    with m.part('c4', (0, 0, 0), STILL, 'c==4'):
        m.pad(0.6, 0.42, 0.4, at=(0, 0.72, -0.06), c='@hull:mustard', b=0.05, n=2)
        m.cyl(0.13, 0.03, at=(0, 0.92, 0.135), c='ink', seg=22, r=FWD)
        m.cyl(0.105, 0.012, at=(0, 0.92, 0.16), c='g_amber', s='glow', seg=20, r=FWD)
        for i in range(4):
            m.box(0.012, 0.21, 0.014, at=(-0.06 + i * 0.04, 0.815, 0.175), c='ink', b=0.003)
        m.cyl(0.075, 0.34, at=(0.17, 1.1, -0.12), c='soot', seg=16)
        m.ring(0.078, 0.014, at=(0.17, 1.42, -0.12), c='brass', s='metal', seg=16, tseg=6)
        m.ball(0.05, 0.02, 0.05, at=(0.17, 1.435, -0.12), c='g_red', s='glow', seg=10, rings=5)
    return m


# ------------------------------------------------------------------ Typewriter
def typewriter():
    m = Model('typewriter')
    foot(m, 0.3)
    m.cyl(0.08, 0.18, at=(0, 0.05, 0), c='chrome', s='metal', seg=16)
    p = (0, 0.25, 0)
    with m.part('body', p, AIM):
        # a portable typewriter
        with m.at(0, 0.2, 0):
            m.slab([(-0.34, -0.3), (0.34, -0.3), (0.36, 0.0), (0.33, 0.36), (-0.33, 0.36), (-0.36, 0.0)], 0.09, c='@hull:mint', b=0.03)
            m.pad(0.68, 0.24, 0.34, at=(0, 0.06, -0.13), c='@hull:mint', b=0.07, n=3)
            m.box(0.36, 0.02, 0.13, at=(0, 0.292, -0.07), c='ink', s='matte', b=0.01)
            for i in range(9):
                m.tube([(-0.12 + i * 0.03, 0.27, -0.05), (-0.03 + i * 0.0075, 0.325, -0.16)], 0.005, 'chrome', 'metal', seg=4, caps=False)
            keys(m, 9, 3, 0.56, 0.22, (0, 0.105, 0.19), (16, 0, 0), ['chalk', 'chalk', 'chalk', 'bone', 'chalk', 'tomato', 'chalk'], h=0.035)
            m.box(0.3, 0.024, 0.035, at=(0, 0.075, 0.33), c='@trim:walnut', b=0.008)
            for sx in (-1, 1):
                m.cyl(0.075, 0.03, at=(sx * 0.19, 0.29, -0.11), c='@trim:tomato', seg=18)
                m.cyl(0.02, 0.04, at=(sx * 0.19, 0.29, -0.11), c='chrome', s='metal', seg=8)
    with m.part('car', p, KICK):
        m.cyl(0.055, 0.76, at=(-0.38, 0.56, -0.2), c='ink', s='matte', seg=16, r=SIDE)
        for sx in (-1, 1):
            m.cyl(0.05, 0.05, at=(sx * 0.4 - 0.025, 0.56, -0.2), c='chrome', s='metal', seg=14, r=SIDE)
        m.tube([(-0.38, 0.57, -0.16), (-0.46, 0.6, -0.08), (-0.47, 0.62, -0.02)], 0.012, 'chrome', 'metal', seg=6, smooth=2)
        m.box(0.36, 0.34, 0.008, at=(0, 0.57, -0.245), c='chalk', s='paper', b=0.002, r=(-12, 0, 0))
        for i in range(5):
            m.box(0.26 - (i * 37 % 3) * 0.05, 0.012, 0.004, at=(-0.02, 0.84 - i * 0.045, -0.295 + i * 0.0095), c='ink', s='matte', b=0.001, r=(-12, 0, 0))
    # --- HEAVY KEYS
    with m.part('a1', p, KICK, 'a>=1'):
        # a fresh ribbon, black and red, up from one spool and down to the other
        for dz, c in ((0.0, 'tomato'), (-0.03, 'ink')):
            m.tube([(-0.19, 0.4, -0.1 + dz), (-0.16, 0.47, -0.08 + dz), (-0.05, 0.5, -0.06 + dz), (0.05, 0.5, -0.06 + dz), (0.16, 0.47, -0.08 + dz), (0.19, 0.4, -0.1 + dz)], 0.017, c, 'fabric', seg=6, smooth=3)
        with m.at(-0.42, 0.2, -0.12, r=(0, 20, 0)):
            m.cyl(0.085, 0.05, c='tomato', seg=20)
            m.cyl(0.05, 0.006, at=(0, 0.05, 0), c='chalk', s='paper', seg=16)
    with m.part('a2', p, AIM, 'a>=2'):
        with m.at(0.44, 0.24, 0.12, r=(0, -14, 0)):
            m.box(0.12, 0.2, 0.12, c='chrome', s='metal', b=0.014)
            m.box(0.08, 0.02, 0.08, at=(0, 0.2, 0), c='steel', s='metal', b=0.004)
            m.text('A', 0.12, at=(0, 0.1, 0.064), c='tomato', depth=0.008)
    with m.part('a3', (0, 0.95, -0.12), A_BOB, 'a==3'):
        m.cyl(0.03, 0.1, at=(0, 0.88, -0.17), c='chrome', s='metal', seg=8)
        with m.at(0, 0.98, -0.12, r=(24, 0, 0)):
            m.box(0.5, 0.17, 0.3, c='@trim:tomato', b=0.03, taper=(0.86, 0.84))
            m.box(0.4, 0.01, 0.22, at=(0, 0.166, 0), c='chalk', b=0.004)
            m.text('SHIFT', 0.12, at=(0, 0.18, 0.0), c='tomato_d', r=(-90, 0, 0))
        m.ball(0.022, at=(0.2, 1.17, -0.17), c='g_red', s='glow', seg=8, rings=6)
    for i, h in enumerate((0.36, 0.48, 0.36)):
        with m.part('a4' + 'xyz'[i], (0, 0.95, -0.12), (A_BOB, A_POP, A_BOB)[i], 'a==4'):
            x = -0.22 + i * 0.22
            m.box(0.1, h, 0.09, at=(x, 1.04, -0.14), c='@trim:tomato', b=0.02, r=(0, 0, 7 - i * 7), taper=(1.55, 1.2))
            m.ball(0.066, at=(x, 0.95, -0.14), c='@trim:tomato', seg=14, rings=9)
    # --- DEADLINE
    with m.part('b1', p, AIM, 'b>=1'):
        with m.at(-0.42, 0.22, 0.14, r=(0, 30, 0)):
            m.lathe([(0, 0), (0.075, 0), (0.08, 0.015), (0.07, 0.07), (0.02, 0.12), (0, 0.12)], c='petrol', seg=18)
            m.tube([(0, 0.11, 0), (0.02, 0.2, 0), (0.09, 0.27, 0)], [0.016, 0.011, 0.005], 'brass', 'metal', seg=7, smooth=3)
    with m.part('b2', p, KICK, 'b>=2'):
        m.box(0.7, 0.05, 0.012, at=(0, 0.63, -0.14), c='petrol', b=0.004)
        for i in range(13):
            m.box(0.005, 0.02 if i % 3 else 0.034, 0.004, at=(-0.3 + i * 0.05, 0.636, -0.132), c='chalk', s='matte', b=0.001)
        for x in (-0.17, 0.17):
            m.slab([(-0.03, 0), (0.03, 0), (0, 0.05)], 0.02, at=(x, 0.69, -0.13), c='tomato', r=(90, 0, 0), b=0.004)
    with m.part('b3', p, KICK, 'b==3'):
        for i, (c, dx) in enumerate((('ink', 0.05), ('chalk', 0.1), ('ink', 0.15), ('chalk', 0.2))):
            m.box(0.36, 0.36, 0.006, at=(dx, 0.6 + i * 0.05, -0.262 - i * 0.02), c=c, s='paper', b=0.002, r=(-12, 0, 0))
        m.pad(0.46, 0.07, 0.08, at=(0.12, 1.1, -0.42), c='@trim:petrol', b=0.02, n=2)
    with m.part('b4', p, STILL + AIM, 'b==4'):
        m.pad(0.34, 0.24, 0.2, at=(0, 0.74, -0.36), c='@hull:petrol', b=0.05, n=2)
        screen(m, 0.2, 0.11, (0, 0.8, -0.25), c='g_screen')
    for sx in (-1, 1):
        with m.part('b4' + 'xy'[sx > 0], (sx * 0.22, 0.88, -0.36), A_POP if sx < 0 else A_BOB, 'b==4'):
            m.ball(0.06, at=(sx * 0.22, 0.88, -0.34), c='brass', s='metal', seg=12, rings=8)
            m.tube([(sx * 0.22, 0.88, -0.34), (sx * 0.44, 0.98, -0.1)], 0.03, 'chrome', 'metal', seg=8)
            m.ball(0.045, at=(sx * 0.44, 0.98, -0.1), c='brass', s='metal', seg=12, rings=8)
            m.tube([(sx * 0.44, 0.98, -0.1), (sx * 0.24, 0.56, 0.2)], [0.028, 0.02], 'chrome', 'metal', seg=8)
            for k in (-1, 0, 1):
                m.tube([(sx * 0.24, 0.56, 0.2), (sx * 0.24 + k * 0.04, 0.47, 0.23)], 0.012, 'ink', seg=5)
    # --- CARRIAGE
    with m.part('c1', (0.3, 0.42, 0.0), A_POP, 'c>=1'):
        m.cyl(0.07, 0.02, at=(0.3, 0.33, 0.02), c='soot', seg=16)
        m.lathe([(0.075, 0), (0.08, 0.005), (0.068, 0.045), (0.03, 0.068), (0, 0.07)], at=(0.3, 0.352, 0.02), c='brass', s='metal', seg=20)
        m.ball(0.016, at=(0.3, 0.43, 0.02), c='brass', s='metal', seg=8, rings=6)
    with m.part('c2', p, KICK, 'c>=2'):
        for sx in (-1, 1):
            m.cyl(0.05, 0.16, at=(sx * 0.48 - 0.08, 0.56, -0.2), c='ink', s='matte', seg=16, r=SIDE)
            m.cyl(0.075, 0.05, at=(sx * 0.57 - 0.025, 0.56, -0.2), c='mustard', seg=18, r=SIDE)
    for sx in (-1, 1):
        with m.part('c3' + 'xy'[sx > 0], p, KICK, 'c==3'):
            # for people who stand too close
            m.tube([(sx * 0.58, 0.56, -0.2), (sx * 0.68, 0.56, -0.2)], 0.03, 'chrome', 'metal', seg=8)
            m.pad(0.12, 0.17, 0.17, at=(sx * 0.7, 0.475, -0.2), c='chalk', s='fabric', b=0.03, n=2)
            m.ball(0.13, 0.125, 0.125, at=(sx * 0.8, 0.565, -0.18), c='@trim:mustard', s='gloss', seg=18, rings=12)
            m.ball(0.05, 0.05, 0.07, at=(sx * 0.77, 0.64, -0.08), c='@trim:mustard', s='gloss', seg=12, rings=8)
    with m.part('c4', (0, 0.95, -0.12), A_POP, 'c==4'):
        m.cyl(0.05, 0.14, at=(0, 0.84, -0.16), c='chrome', s='metal', seg=10)
        with m.at(0, 0.97, -0.14, r=(26, 0, 0)):
            m.slab([(-0.26, -0.24), (0.36, -0.24), (0.36, 0.24), (-0.36, 0.24), (-0.36, 0.0), (-0.26, 0.0)], 0.19, c='@trim:mustard', b=0.035)
            m.tube([(0.2, 0.2, -0.13), (0.2, 0.2, 0.06), (-0.12, 0.2, 0.06)], 0.024, 'ink', 'matte', seg=6)
            m.slab([(-0.22, 0.06), (-0.1, -0.03), (-0.1, 0.15)], 0.014, at=(0, 0.192, 0), c='ink', s='matte', b=0.002)
    return m


# ------------------------------------------------------------------ Thumbtacks
def tack(m, at, r=None, c='tomato', k=1.0, long=True):
    with m.at(*at, r=r):
        if long:
            m.lathe([(0.0, 0.0), (0.05 * k, 0.0), (0.05 * k, 0.012 * k), (0.026 * k, 0.03 * k), (0.024 * k, 0.075 * k), (0.04 * k, 0.1 * k), (0.036 * k, 0.112 * k), (0, 0.116 * k)], c=c, s='gloss', seg=12)
        else:
            m.ball(0.055 * k, 0.026 * k, 0.055 * k, at=(0, 0, 0), c=c, s='metal' if c in ('brass', 'chrome') else 'gloss', seg=12, rings=5, cut=(0, 90))
        m.cyl(0.006 * k, 0.09 * k, at=(0, -0.088 * k, 0), c='chrome', s='metal', seg=5, top=0.005 * k)


def thumbtacks():
    m = Model('thumbtacks')
    foot(m, 0.34)
    m.lathe([(0.22, 0.05), (0.16, 0.09), (0.13, 0.2), (0.13, 0.2)], c='@hull:rose', seg=24)
    # a gumball machine, filled with something else
    p = (0, 0.3, 0)
    with m.part('base', p, AIM):
        m.lathe([(0.15, 0.18), (0.24, 0.2), (0.26, 0.24), (0.25, 0.42), (0.21, 0.46), (0.21, 0.46), (0, 0.46)], c='@hull:rose', seg=26)
        m.pad(0.15, 0.11, 0.05, at=(0, 0.27, 0.225), c='chrome', s='metal', b=0.015, n=2)
        m.box(0.09, 0.05, 0.03, at=(0, 0.285, 0.245), c='ink', s='matte', b=0.006)
        m.slab([(-0.055, 0), (0.055, 0), (0.07, 0.16), (-0.07, 0.16)], 0.014, at=(0, 0.262, 0.24), c='chrome', s='metal', r=(22, 0, 0), b=0.004)
        m.ring(0.222, 0.016, at=(0, 0.465, 0), c='@trim:brass', s='metal', seg=26, tseg=6)
        for i, (a, y, r, c) in enumerate(((10, 0.55, 0.13, 'tomato'), (80, 0.53, 0.14, 'mustard'), (150, 0.55, 0.13, 'chalk'), (220, 0.54, 0.14, 'petrol'), (290, 0.55, 0.13, 'sky'), (330, 0.63, 0.09, 'brass'), (40, 0.66, 0.1, 'petrol'), (115, 0.64, 0.12, 'tomato'), (190, 0.66, 0.1, 'mustard'), (260, 0.65, 0.12, 'chalk'), (0, 0.6, 0.0, 'tomato'), (20, 0.71, 0.07, 'mustard'), (200, 0.72, 0.06, 'tomato'))):
            tack(m, (r * C(a), y, r * Si(a)), (i * 67 % 150 - 75, i * 41, i * 97 % 160 - 80), c, 0.9)
        m.ball(0.225, 0.215, 0.225, at=(0, 0.655, 0), c='glass', s='glass', seg=24, rings=14)
    with m.part('lid', p, A_BOB):
        m.lathe([(0.14, 0.82), (0.145, 0.85), (0.11, 0.9), (0.03, 0.915), (0.03, 0.915), (0.0, 0.92)], c='@hull:rose', seg=22)
        m.ring(0.14, 0.012, at=(0, 0.83, 0), c='@trim:brass', s='metal', seg=22, tseg=5)
        m.ball(0.03, at=(0, 0.935, 0), c='brass', s='metal', seg=10, rings=7)
    with m.part('crank', (0, 0.4, 0.25), A_SPINZ):
        m.box(0.13, 0.024, 0.02, at=(0, 0.385, 0.255), c='brass', s='metal', b=0.006)
        m.cyl(0.03, 0.03, at=(0, 0.397, 0.24), c='brass', s='metal', seg=12, r=FWD)
    # --- SHARPER
    with m.part('a1', p, AIM, 'a>=1'):
        for i in range(8):
            a = i * 45 + 22
            tack(m, (0.262 * Si(a), 0.33, 0.262 * C(a)), (90, a, 0), 'brass', 0.62, False)
    with m.part('a2', p, A_BOB, 'a>=2'):
        for i, (a, c) in enumerate(((-55, 'tomato'), (0, 'mustard'), (55, 'petrol'))):
            tack(m, (0.1 * Si(a), 0.9, 0.09 * C(a) - 0.02), (18 * C(a), 0, -30 * Si(a)), c, 1.05)
    with m.part('a3', p, A_BOB, 'a==3'):
        m.lathe([(0.0, 0.93), (0.13, 0.93), (0.15, 0.96), (0.13, 1.0), (0, 1.01)], c='soot', seg=22)
        for i in range(9):
            a = i * 40
            tack(m, (0.15 * Si(a), 0.97, 0.15 * C(a)), (-90, a + 180, 0), '@trim:tomato', 1.25, False)
        tack(m, (0, 1.13, 0), (180, 0, 0), '@trim:tomato', 1.7, False)
    with m.part('a4b', p, AIM, 'a==4'):
        for sx in (-1, 1):
            m.tube([(sx * 0.2, 0.45, -0.12), (sx * 0.4, 0.8, -0.12), (sx * 0.4, 1.12, -0.05)], 0.022, 'chrome', 'metal', seg=7, smooth=1)
    with m.part('a4', (0, 1.13, -0.04), A_SPINX, 'a==4'):
        m.cyl(0.15, 0.74, at=(-0.37, 1.13, -0.04), c='@hull:tomato', s='fabric', seg=22, r=SIDE)
        for sx in (-1, 1):
            m.cyl(0.07, 0.03, at=(sx * 0.385 - 0.015, 1.13, -0.04), c='brass', s='metal', seg=14, r=SIDE)
        for i in range(6):
            for k in range(7):
                a = k * 51.4 + i * 26
                with m.at(-0.3 + i * 0.12, 1.13 + 0.148 * C(a), -0.04 + 0.148 * Si(a), r=(a, 0, 0)):
                    m.cyl(0.026, 0.012, c='brass', s='metal', seg=8)
                    m.cyl(0.011, 0.075, c='chrome', s='metal', seg=5, top=0.002)
    # --- SUPPLY
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        with m.at(0.36, 0.0, 0.12, r=(0, 24, 0)):
            m.box(0.24, 0.16, 0.26, c='walnut', s='wood', b=0.012)
            m.box(0.2, 0.09, 0.16, at=(0, 0.035, 0.14), c='oak', s='wood', b=0.006)
            m.ball(0.018, at=(0, 0.08, 0.232), c='brass', s='metal', seg=8, rings=6)
            for i in range(5):
                tack(m, (-0.06 + i * 0.03, 0.125, 0.13 + (i % 2) * 0.05), (i * 60, i * 40, 40), ('tomato', 'petrol', 'mustard')[i % 3], 0.6)
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        with m.at(-0.38, 0.05, 0.16, r=(0, 30, 74)):
            m.box(0.17, 0.12, 0.22, c='petrol', s='paper', b=0.006)
            m.box(0.12, 0.05, 0.224, at=(0, 0.035, 0), c='chalk', s='paper', b=0.002)
        for i in range(8):
            tack(m, (-0.44 + (i * 0.07) % 0.24, 0.035, 0.26 + (i * 0.053) % 0.16), (70, i * 50, i * 33), ('petrol', 'mustard', 'tomato', 'chalk')[i % 4], 0.55)
    with m.part('b3', p, A_BOB, 'b==3'):
        m.lathe([(0.05, 0.92), (0.1, 0.95), (0.11, 1.0), (0.1, 1.02), (0, 1.02)], c='@trim:petrol', seg=18)
        for i in range(8):
            a = i * 45
            tack(m, (0.075 * C(a), 1.09 + (i % 3) * 0.05, 0.075 * Si(a)), (i * 67, i * 41, i * 97), ('tomato', 'mustard', 'chalk', 'petrol')[i % 4], 0.7)
        m.ball(0.15, 0.145, 0.15, at=(0, 1.14, 0), c='glass', s='glass', seg=20, rings=12)
        m.lathe([(0.09, 1.25), (0.09, 1.28), (0.02, 1.32), (0, 1.32)], c='@trim:petrol', seg=18)
        m.ball(0.024, at=(0, 1.335, 0), c='brass', s='metal', seg=8, rings=6)
    with m.part('b4', (0, 0, 0), STILL, 'b==4'):
        m.box(0.92, 1.2, 0.24, at=(0, 0, -0.36), c='@hull:petrol', s='gloss', b=0.02)
        m.box(0.8, 1.06, 0.02, at=(0, 0.07, -0.245), c='ink', s='matte', b=0.004)
        for j in range(4):
            m.box(0.82, 0.025, 0.08, at=(0, 0.1 + j * 0.27, -0.23), c='@trim:petrol', b=0.005)
            for i in range(5):
                if (i * 7 + j * 3) % 6 == 0:
                    continue
                m.box(0.12, 0.13 + (i * j % 3) * 0.025, 0.09, at=(-0.31 + i * 0.155, 0.125 + j * 0.27, -0.21), c=('tomato', 'chalk', 'mustard', 'sky', 'pink')[(i + j * 2) % 5], s='paper', b=0.005)
        for sx in (-1, 1):
            m.box(0.03, 1.12, 0.36, at=(sx * 0.475, 0.04, -0.09), c='@hull:petrol', b=0.01, r=(0, sx * 16, 0))
    # --- HEALTH AND SAFETY
    with m.part('c1', p, AIM, 'c>=1'):
        m.slab([(-0.05, 0), (0.05, 0), (0.06, 0.3), (-0.06, 0.3)], 0.014, at=(0, 0.25, 0.3), c='mustard', r=(24, 0, 0), b=0.004)
        for sx in (-1, 1):
            m.slab([(-0.006, 0), (0.006, 0), (0.006, 0.3), (-0.006, 0.3)], 0.045, at=(sx * 0.055, 0.25, 0.3), c='mustard', r=(24, 0, 0), b=0.003)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        with m.at(-0.27, 0.05, -0.26):
            m.lathe([(0, 0), (0.07, 0), (0.075, 0.02), (0.075, 0.2), (0.03, 0.25), (0.03, 0.25)], c='chalk', seg=16)
            m.box(0.1, 0.08, 0.02, at=(0, 0.07, 0.068), c='petrol', s='paper', b=0.004)
            m.lathe([(0.032, 0.25), (0.034, 0.28), (0.01, 0.36), (0, 0.362)], c='tomato', seg=12)
    with m.part('c3', p, A_BOB, 'c==3'):
        # prongs up: every parent knows this one
        m.pad(0.34, 0.16, 0.24, at=(0, 0.94, -0.01), c='@trim:mustard', b=0.05, n=3)
        m.box(0.045, 0.17, 0.03, at=(0, 1.09, -0.07), c='brass', s='metal', b=0.006)
        for sx in (-1, 1):
            m.box(0.035, 0.13, 0.05, at=(sx * 0.085, 1.09, 0.04), c='brass', s='metal', b=0.006)
        m.tube([(0.16, 1.0, -0.01), (0.3, 1.0, -0.02), (0.36, 0.86, -0.06), (0.33, 0.55, -0.14)], 0.022, 'chalk', seg=7, smooth=4)
    with m.part('c4', p, A_BOB, 'c==4'):
        # hard hat and a warning sign
        m.ball(0.21, 0.17, 0.24, at=(0, 0.92, 0), c='@trim:mustard', seg=24, rings=8, cut=(0, 90))
        m.lathe([(0.19, 0.915), (0.27, 0.905), (0.275, 0.915), (0.19, 0.935)], c='@trim:mustard', seg=24, sq=(0.95, 1.12))
        m.pad(0.07, 0.03, 0.4, at=(0, 1.075, 0), c='chalk', b=0.012, n=2)
    with m.part('c4s', p, AIM, 'c==4'):
        m.cyl(0.018, 0.75, at=(-0.36, 0.4, -0.1), c='chrome', s='metal', seg=8)
        m.tube([(-0.18, 0.42, -0.06), (-0.36, 0.42, -0.1)], 0.018, 'chrome', 'metal', seg=7)
        m.slab([(-0.21, 0), (0.21, 0), (0, -0.36)], 0.03, at=(-0.36, 1.08, -0.1), c='ink', r=(90, 0, 0), b=0.01)
        m.slab([(-0.165, -0.025), (0.165, -0.025), (0, -0.31)], 0.012, at=(-0.36, 1.08, -0.066), c='mustard', r=(90, 0, 0), b=0.004)
        m.box(0.03, 0.12, 0.012, at=(-0.36, 1.18, -0.056), c='ink', b=0.004)
        m.box(0.032, 0.03, 0.012, at=(-0.36, 1.125, -0.056), c='ink', b=0.004)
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
    # --- COUNTER 4
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        with m.at(0.33, 0.05, 0.2, r=(0, 20, 0)):
            m.box(0.17, 0.03, 0.12, c='ink', b=0.01)
            m.box(0.14, 0.012, 0.09, at=(0, 0.028, 0), c='tomato', s='fabric', b=0.003)
            m.box(0.11, 0.035, 0.07, at=(0.01, 0.045, 0), c='walnut', s='wood', b=0.008)
            m.lathe([(0, 0.075), (0.022, 0.075), (0.018, 0.12), (0.034, 0.16), (0.03, 0.19), (0, 0.2)], at=(0.01, 0, 0), c='tomato', seg=14)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        for i in range(9):
            m.box(0.2, 0.017, 0.27, at=(-0.34, 0.05 + i * 0.018, 0.02), c=('chalk', 'pink', 'chalk', 'putty')[i % 4], s='paper', b=0.002, r=(0, (i * 11) % 15 - 7, 0))
        m.tube([(-0.38, 0.225, 0.1), (-0.29, 0.232, -0.05)], 0.011, 'tomato', seg=6)
    with m.part('a3', p, A_BOB, 'a==3'):
        m.cyl(0.02, 0.36, at=(0, 1.06, -0.05), c='chrome', s='metal', seg=8)
        m.slab([(-0.26, -0.09), (0.18, -0.09), (0.32, 0.0), (0.18, 0.09), (-0.26, 0.09)], 0.05, at=(0, 1.3, -0.075), c='@trim:tomato', r=(90, 0, 0), b=0.012)
        m.text('4', 0.14, at=(0.0, 1.3, -0.018), c='chalk', depth=0.008)
        m.slab([(-0.24, -0.06), (0.16, -0.06), (0.16, 0.06), (-0.24, 0.06), (-0.33, 0)], 0.04, at=(0, 1.13, -0.07), c='chalk', r=(90, 0, 0), b=0.01)
        m.text('27-B', 0.085, at=(-0.03, 1.13, -0.022), c='ink')
    with m.part('a4', (0, 1.1, -0.05), A_POP, 'a==4'):
        # DENIED
        m.box(0.56, 0.1, 0.36, at=(0, 1.06, -0.05), c='@trim:tomato', b=0.02)
        m.box(0.5, 0.03, 0.3, at=(0, 1.035, -0.05), c='ink', s='fabric', b=0.004)
        m.lathe([(0, 1.16), (0.1, 1.16), (0.07, 1.2), (0.055, 1.3), (0.09, 1.4), (0.125, 1.47), (0.1, 1.55), (0, 1.58)], at=(0, 0, -0.05), c='walnut', s='wood', seg=22)
        m.ring(0.098, 0.016, at=(0, 1.175, -0.05), c='brass', s='metal', seg=22, tseg=6)
        m.box(0.36, 0.07, 0.006, at=(0, 1.075, 0.132), c='chalk', s='paper', b=0.002)
        m.text('DENIED', 0.07, at=(0, 1.11, 0.138), c='tomato')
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
    # --- EXPRESS DESK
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
    with m.part('c3', p, A_BOB, 'c==3'):
        m.box(0.86, 0.04, 0.05, at=(0, 1.07, -0.08), c='chrome', s='metal', b=0.01)
        for i, t in enumerate(('49', '50', '51')):
            board(-0.31 + i * 0.31, 1.12 + (0.05 if i == 1 else 0), -0.06, (i - 1) * 16, t, '@trim:mustard', 0.76)
    with m.part('c4', p, A_POP, 'c==4'):
        # five o'clock, whoever you are
        m.cyl(0.075, 0.74, at=(-0.37, 1.32, -0.06), c='@hull:mustard', seg=20, r=SIDE)
        for sx in (-1, 1):
            m.box(0.035, 0.42, 0.08, at=(sx * 0.36, 1.0, -0.04), c='@trim:brass', s='metal', b=0.008)
        for i in range(5):
            m.box(0.68, 0.046, 0.02, at=(0, 1.23 - i * 0.052, 0.0), c='chrome', s='metal', b=0.006)
        m.lathe([(0, 1.39), (0.06, 1.39), (0.055, 1.46), (0.03, 1.5), (0, 1.505)], at=(0, 0, -0.06), c='g_red', s='glow', seg=14)
    return m


MORE = {'headphones': headphones, 'artillery': artillery, 'shredder': shredder, 'typewriter': typewriter, 'thumbtacks': thumbtacks, 'number': number}
