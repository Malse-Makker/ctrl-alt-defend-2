"""The Desk Fan, the Tape Dispenser, the Copier, and the two specials: the Office Chair and the
Birthday Cake. Same rules as towers.py."""
import math
from kit import Model, mix
from towers import STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX, A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX, SLIDE, FWD, SIDE, C, Si, foot, keys, screen, cup
from towers2 import knob, horn, gear, bolt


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
    with m.part('cage', p, KICK, 'c<1'):
        _cage(m, 0.06)
    with m.part('blades', (0, 0.78, 0.04), A_SPINZ, 'c<1&a<4'):
        _blades(m, 0.05, 0.29, 'chalk')
    with m.part('c1c', p, KICK, 'c>=1'):
        # the cage had to go
        for i in range(4):
            a = i * 90 + 45
            m.tube([(0.1 * C(a), 0.78 + 0.1 * Si(a), -0.1), (0.2 * C(a), 0.78 + 0.2 * Si(a), -0.09), (0.24 * C(a), 0.78 + 0.24 * Si(a), -0.02)], 0.008, 'chrome', 'metal', seg=5)
        m.ring(0.24, 0.012, at=(0, 0.78, -0.02), c='chrome', s='metal', seg=28, tseg=5, r=FWD)
    with m.part('c1', (0, 0.78, 0.04), A_SPINZ, 'c>=1&a<4'):
        _blades(m, 0.05, 0.44, 'mustard')
    # --- MOTOR
    for k, n in enumerate(('2', '3')):
        with m.part('a1%d' % k, (0, 0, 0), STILL, 'a==1' if k == 0 else 'a>=2'):
            # the switch, as big as a saucer
            with m.at(0.0, 0.1, 0.21, r=(34, 0, 0)):
                m.cyl(0.115, 0.03, c='tomato', seg=24)
                m.cyl(0.092, 0.012, at=(0, 0.028, 0), c='chalk', seg=22)
                m.text(n, 0.13, at=(0, 0.04, 0.045), c='ink', depth=0.01, r=(-90, 0, 0))
    with m.part('a2', (0, 0.78, -0.3), A_SPINZ, 'a>=2'):
        for i in range(6):
            with m.at(0, 0.78, -0.27, r=(0, 0, i * 60)):
                m.box(0.05, 0.13, 0.012, at=(0, 0.03, 0), c='tomato', b=0.004, r=(0, 24, 0))
        m.ball(0.05, at=(0, 0.78, -0.28), c='brass', s='metal', seg=12, rings=8)
    with m.part('a3', p, KICK, 'a==3'):
        # do not press it. Somebody pressed it.
        m.cyl(0.05, 0.1, at=(0, 1.08, -0.08), c='chrome', s='metal', seg=14)
        m.lathe([(0, 0), (0.17, 0), (0.18, 0.02), (0.18, 0.08), (0.15, 0.1), (0, 0.1)], at=(0, 1.14, -0.08), c='ink', seg=28)
        m.lathe([(0, 0.09), (0.125, 0.09), (0.125, 0.15), (0.1, 0.19), (0, 0.205)], at=(0, 1.14, -0.08), c='@trim:tomato', seg=26)
        for i in range(8):
            m.box(0.03, 0.012, 0.05, at=(0.155 * Si(i * 45), 1.238, -0.08 + 0.155 * C(i * 45)), c='mustard', b=0.003, r=(0, i * 45, 0))
        m.lathe([(0.35, 0), (0.37, 0.0), (0.4, 0.2), (0.415, 0.22), (0.4, 0.23), (0.375, 0.2), (0.345, 0.02)], at=(0, 0.78, 0.02), c='@trim:tomato', seg=32, r=FWD)
        for a in (0, 180, 270):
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
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        # in, and out again
        with m.at(-0.43, 0, 0.02):
            m.box(0.27, 0.014, 0.34, c='petrol', b=0.004)
            for sx in (-1, 1):
                m.box(0.014, 0.075, 0.34, at=(sx * 0.13, 0, 0), c='petrol', b=0.004)
            m.box(0.27, 0.075, 0.014, at=(0, 0, -0.165), c='petrol', b=0.004)
            for i in range(6):
                m.box(0.21, 0.012, 0.29, at=(0, 0.014 + i * 0.0135, 0.01), c=('chalk', 'paper', 'pink')[i % 3], s='paper', b=0.002, r=(0, (i * 13) % 11 - 5, 0))
    with m.part('b1s', p, SWAY, 'b>=1&b<3&c<1'):
        for i, (x, c) in enumerate(((-0.2, 'petrol'), (-0.07, 'chalk'), (0.07, 'petrol'), (0.2, 'chalk'))):
            y = 0.78 + math.sqrt(max(0, 0.3 ** 2 - x * x)) * (1 if i % 2 else -1) * 0.8
            m.box(0.03, 0.006, 0.26, at=(x, y, 0.3), c=c, s='paper', b=0.002, r=(12 if i % 2 else -10, x * 60, 0))
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        # a paper cutter, so the edges are nice and straight
        with m.at(0.44, 0, 0.04, r=(0, -8, 0)):
            m.box(0.26, 0.04, 0.38, c='walnut', s='wood', b=0.008)
            m.box(0.2, 0.006, 0.3, at=(-0.01, 0.04, 0.0), c='chalk', s='paper', b=0.001)
            m.box(0.012, 0.03, 0.38, at=(0.125, 0.03, 0), c='chrome', s='metal', b=0.003)
            with m.at(0.14, 0.04, -0.17, r=(-34, 0, 0)):
                m.box(0.014, 0.06, 0.38, at=(0, 0, 0.19), c='chrome', s='metal', b=0.003)
                m.tube([(0, 0.035, 0.36), (0, 0.035, 0.5)], 0.024, 'petrol', seg=9)
    with m.part('b3', p, KICK, 'b==3'):
        # three rings, one kilo
        m.box(0.42, 0.03, 0.34, at=(0, 1.1, -0.04), c='chrome', s='metal', b=0.006)
        for i, (x, c) in enumerate(((-0.135, '@trim:petrol'), (0.0, 'tomato'), (0.135, '@trim:petrol'))):
            m.box(0.115, 0.36, 0.3, at=(x, 1.125, -0.04), c=c, b=0.01, r=(0, 0, (i - 1) * -5))
            m.box(0.07, 0.13, 0.008, at=(x + (i - 1) * 0.018, 1.27, 0.113), c='chalk', s='paper', b=0.002, r=(0, 0, (i - 1) * -5))
            m.ring(0.024, 0.006, at=(x + (i - 1) * 0.004, 1.19, 0.114), c='chrome', s='metal', seg=12, tseg=4, r=FWD)
    for i in range(3):
        with m.part(f'b3{i}', (0, 0.9, 0), (A_BOB, A_POP)[i % 2], 'b==3'):
            a = 10 + i * 160
            m.box(0.19, 0.007, 0.26, at=(0.46 * C(a), 0.76 + 0.3 * Si(a), 0.14 + i * 0.1), c=('chalk', '@trim:petrol')[i % 2], s='paper', b=0.002, r=(50 + i * 40, i * 50, 30 * i))
    with m.part('b4', p, KICK, 'b==4'):
        with m.at(0, 1.15, -0.02, r=(-14, 0, 0)):
            m.box(0.5, 0.05, 0.36, c='@hull:petrol', b=0.01)
            m.box(0.47, 0.15, 0.335, at=(0.005, 0.045, 0.006), c='paper', s='paper', b=0.004)
            m.box(0.5, 0.05, 0.36, at=(0, 0.19, 0), c='@hull:petrol', b=0.01)
            m.box(0.22, 0.01, 0.12, at=(0, 0.238, 0.04), c='@trim:brass', s='metal', b=0.002)
        m.box(0.06, 0.13, 0.12, at=(0, 1.04, -0.02), c='chrome', s='metal', b=0.01)
    for i in range(3):
        with m.part(f'b4{i}', (0, 0.9, 0), A_BOB, 'b==4'):
            a = -10 + i * 100
            m.box(0.17, 0.007, 0.24, at=(0.47 * C(a), 0.76 + 0.3 * Si(a), 0.22), c='chalk', s='paper', b=0.002, r=(40 + i * 50, i * 40, 20))
    # --- GRILLE
    with m.part('c2', p, KICK, 'c>=2'):
        # borrowed from the gardener
        with m.at(0.0, 0.42, 0.0):
            m.cyl(0.085, 0.3, at=(0, 0, -0.2), c='petrol', seg=20, r=FWD)
            m.lathe([(0.085, 0), (0.05, 0.08), (0.05, 0.28), (0.07, 0.36), (0.06, 0.36), (0.045, 0.28), (0.0, 0.2)], at=(0, 0, 0.1), c='ink', seg=18, r=FWD)
            m.cyl(0.06, 0.05, at=(0.06, 0, -0.1), c='mustard', seg=14, r=SIDE)
            m.ring(0.058, 0.014, at=(0, 0, 0.18), c='mustard', seg=16, tseg=6, r=FWD)
            for i, (x, y, z) in enumerate(((0.05, 0.09, 0.5), (-0.07, -0.02, 0.55), (0.02, -0.1, 0.62))):
                m.slab([(0, -0.05), (0.026, 0), (0, 0.055), (-0.026, 0)], 0.006, at=(x, y, z), c=('leaf_l', 'mustard', 'leaf')[i], s='leaf', r=(40 * i, 50 * i, 30), b=0.001)
    with m.part('c3', p, KICK, 'c==3'):
        # from the kitchen, and the kitchen wants it back
        m.box(0.06, 0.1, 0.1, at=(0, 1.02, -0.08), c='chrome', s='metal', b=0.01)
        with m.at(0, 1.1, -0.06):
            m.lathe([(0, 0), (0.15, 0), (0.21, 0.26), (0.225, 0.27), (0.215, 0.285), (0.195, 0.27), (0.18, 0.2), (0, 0.2)], c='chrome', s='metal', seg=26)
            for y, r in ((0.05, 0.164), (0.2, 0.199)):
                m.ring(r, 0.009, at=(0, y, 0), c='@trim:mustard', seg=26, tseg=5)
            for sx in (-1, 1):
                m.ring(0.045, 0.01, at=(sx * 0.225, 0.2, 0), c='@trim:mustard', s='metal', seg=14, tseg=5, r=FWD)
            for i in range(11):
                a, r = i * 137.5, 0.05 * math.sqrt(i * 0.9)
                m.box(0.09, 0.09, 0.09, at=(r * C(a), 0.2 + 0.03 * (i % 3) + (0.05 if i < 4 else 0), r * Si(a)), c='sky', s='gloss', b=0.018, r=(i * 31, i * 57, i * 23))
            for i, a in enumerate((60, 110, 85)):
                m.lathe([(0.018, 0), (0.014, -0.1 - 0.04 * i), (0.0, -0.13 - 0.04 * i)], at=(0.2 * C(a), 0.24, 0.2 * Si(a)), c='sky', s='gloss', seg=8)
    with m.part('c4p', p, KICK, 'c==4'):
        # it came down, and it did not stop
        m.cyl(0.032, 0.5, at=(0, 0.88, -0.09), c='@trim:brass', s='metal', seg=12)
        m.lathe([(0, 0), (0.09, 0.01), (0.13, 0.05), (0.13, 0.12), (0.08, 0.16), (0, 0.17)], at=(0, 1.34, -0.09), c='@hull:mustard', seg=24)
        m.ball(0.07, 0.05, 0.07, at=(0, 1.33, -0.09), c='g_warm', s='glow', seg=14, rings=8)
        m.tube([(0.1, 1.38, -0.09), (0.11, 1.2, -0.09)], 0.004, 'brass', 'metal', seg=4)
        m.ball(0.014, at=(0.11, 1.19, -0.09), c='@trim:walnut', seg=8, rings=6)
    with m.part('c4', (0, 1.4, -0.09), A_SPINY, 'c==4'):
        for i in range(4):
            with m.at(0, 1.41, -0.09, r=(0, i * 90, 0)):
                m.box(0.05, 0.014, 0.16, at=(0, 0.0, 0.17), c='brass', s='metal', b=0.004)
                m.slab([(-0.05, 0.2), (0.05, 0.2), (0.085, 0.62), (0.05, 0.68), (-0.05, 0.68), (-0.085, 0.62)], 0.018, c='walnut', s='wood', r=(0, 0, 10), b=0.005)
    return m


# ------------------------------------------------------------------ Tape Dispenser
def tape():
    m = Model('tape')
    foot(m, 0.35)
    m.cyl(0.1, 0.05, at=(0, 0.05, 0), c='chrome', s='metal', seg=18)
    p = (0, 0.3, 0)
    CY, CZ = 0.44, -0.08  # the middle of the roll. The strip leaves at 0.42, over the teeth.
    side = [(0.36, 0), (-0.42, 0), (-0.47, 0.05), (-0.47, 0.24), (-0.42, 0.31), (-0.34, 0.3), (-0.2, 0.16), (0.0, 0.14), (0.1, 0.24), (0.12, 0.38), (0.2, 0.41), (0.29, 0.38), (0.36, 0.22)]
    with m.part('body', p, AIM):
        # as heavy as it looks: there is sand in it
        for sx in (-1, 1):
            m.slab(side, 0.05, at=(sx * 0.155 + 0.025, 0.1, 0), c='@hull:walnut_d', r=(-90, 90, 0), b=0.018)
        m.box(0.3, 0.1, 0.74, at=(0, 0.1, 0.03), c='@hull:walnut_d', b=0.02)
        m.box(0.27, 0.2, 0.08, at=(0, 0.2, 0.4), c='@hull:walnut_d', b=0.015)
        m.box(0.25, 0.014, 0.1, at=(0, 0.396, 0.41), c='chrome', s='metal', b=0.003)
        for i in range(11):
            m.slab([(-0.012, 0), (0.012, 0), (0, 0.032)], 0.01, at=(-0.115 + i * 0.023, 0.396, 0.462), c='chrome', s='metal', b=0.001)
        m.cyl(0.03, 0.4, at=(-0.2, CY, CZ), c='chrome', s='metal', seg=12, r=SIDE)
        for sx in (-1, 1):
            m.cyl(0.055, 0.02, at=(sx * 0.18, CY, CZ), c='@trim:brass', s='metal', seg=16, r=(0, 0, -sx * 90))

    # the roll: what is on it, and how much. The same rule as tapeLook() in src/game/look.ts.
    KINDS = (('w', 'a==4', 'pink', 0.26), ('d', 'a==3', 'steel', 0.25), ('r', 'b==4', 'tomato', 0.24), ('f', 'c>=3&a<3&b<4', 'mustard', 0.24),
             ('p', 'a>=1&a<3&b<4&c<3', 'cork', 0.23), ('s', 'a<1&b<4&c<3', 'cream', 0.2))
    for k, show, c, w in KINDS:
        for big in (0, 1):
            if k == 'r' and not big:
                continue
            R = 0.3 if k == 'r' else 0.27 if big else 0.2
            col = '#f0e2ac' if c == 'cream' else c
            with m.part('roll%s%d' % (k, big), (0, CY, CZ), A_SPINX, show if k == 'r' else show + ('&b>=1' if big else '&b<1')):
                with m.at(-w / 2, CY, CZ, r=SIDE):
                    m.lathe([(0.1, 0), (R - 0.006, 0), (R, 0.006), (R, w - 0.006), (R - 0.006, w), (0.1, w)], c=col, s='gloss', seg=34)
                    for r in (0.13, 0.165, 0.2, 0.235):
                        if r < R - 0.02:
                            for y in (0, w):
                                m.ring(r, 0.004, at=(0, y, 0), c=mix(col, 'ink', 0.3), seg=30, tseg=4)
                    m.lathe([(0.06, -0.006), (0.1, -0.006), (0.1, w + 0.006), (0.06, w + 0.006), (0.06, -0.006)], c='oak' if k != 's' else 'chalk', s='matte', seg=26)
                    for i in range(3):
                        m.box(0.03, w, 0.05, at=(0.05 * C(i * 120), 0, 0.05 * Si(i * 120)), c='chalk', b=0.004, r=(0, -i * 120, 0))
            with m.part('lip%s%d' % (k, big), p, AIM, show if k == 'r' else show + ('&b>=1' if big else '&b<1')):
                # from the roll to the teeth
                a = 24
                m.quad((-w / 2, CY + R * C(a), CZ + R * Si(a)), (w / 2, CY + R * C(a), CZ + R * Si(a)), (w / 2, 0.418, 0.47), (-w / 2, 0.418, 0.47), c=col, s='gloss', two=True)
    # --- TAPE
    def spare(at, r, w, c, core='oak', rr=(0, 0, 0)):
        with m.at(*at, r=rr):
            m.lathe([(r * 0.5, 0), (r, 0), (r, w), (r * 0.5, w), (r * 0.5, 0)], c=c, s='gloss', seg=26)
            m.lathe([(r * 0.42, 0), (r * 0.5, 0), (r * 0.5, w), (r * 0.42, w), (r * 0.42, 0)], c=core, s='matte', seg=22)
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        # a parcel, taped by somebody who meant it
        with m.at(-0.42, 0, -0.06, r=(0, 16, 0)):
            m.box(0.27, 0.2, 0.25, c='oak', s='paper', b=0.006)
            m.box(0.075, 0.204, 0.254, at=(0, -0.001, 0), c='cork', s='gloss', b=0.004)
            m.box(0.09, 0.06, 0.004, at=(0.075, 0.1, 0.127), c='chalk', s='paper', b=0.001)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        with m.at(0.42, 0, 0.08, r=(0, -24, 0)):
            # an offcut, rolled up
            m.cyl(0.075, 0.36, at=(-0.18, 0.075, 0), c='tomato', s='fabric', seg=20, r=SIDE)
            m.box(0.36, 0.014, 0.16, at=(0, 0.0, 0.08), c='tomato', s='fabric', b=0.004)
            for sx in (-1, 1):
                m.ring(0.045, 0.009, at=(sx * 0.181, 0.075, 0), c='walnut_d', s='fabric', seg=16, tseg=5, r=SIDE)
    with m.part('a3', p, AIM, 'a==3'):
        # it holds aeroplanes together
        for sx in (-1, 1):
            with m.at(sx * 0.215, CY, CZ, r=(0, 0, -sx * 90)):
                m.cyl(0.2, 0.03, c='@trim:tomato', seg=28)
                for i in range(6):
                    m.cyl(0.022, 0.016, at=(0.145 * C(i * 60), 0.028, 0.145 * Si(i * 60)), c='chrome', s='metal', seg=6)
                m.cyl(0.07, 0.05, at=(0, 0.02, 0), c='chrome', s='metal', seg=16)
        m.box(0.4, 0.06, 0.05, at=(0, 0.3, 0.44), c='steel', s='metal', b=0.006, r=(0, 0, 4))
        m.box(0.44, 0.08, 0.05, at=(0, 0.15, 0.42), c='steel', s='metal', b=0.006, r=(0, 0, -3))
    with m.part('a4', p, A_BOB, 'a==4'):
        # it only hurts for a week
        with m.at(0, 0.78, -0.12):
            m.lathe([(0, 0), (0.17, 0), (0.2, 0.03), (0.2, 0.22), (0.17, 0.25), (0.15, 0.25), (0.14, 0.2), (0, 0.2)], c='@hull:chalk', seg=28)
            m.cyl(0.145, 0.03, at=(0, 0.19, 0), c='rose', s='gloss', seg=24)
            m.cyl(0.035, 0.02, at=(0.0, 0.09, 0.19), c='@trim:brass', s='metal', seg=14, r=FWD)
            m.ball(0.015, at=(0.09, 0.09, 0.185), c='g_red', s='glow', seg=8, rings=6)
            for i, (a, L) in enumerate(((20, 0.13), (75, 0.18), (150, 0.1))):
                m.tube([(0.16 * C(a), 0.25, 0.16 * Si(a)), (0.205 * C(a), 0.23, 0.205 * Si(a)), (0.205 * C(a), 0.23 - L, 0.205 * Si(a))], [0.035, 0.03, 0.024], 'rose', 'gloss', seg=8, smooth=2)
            m.tube([(-0.02, 0.18, 0.0), (0.12, 0.55, -0.05)], [0.02, 0.016], 'oak', 'wood', seg=8)
            m.box(0.075, 0.16, 0.02, at=(-0.045, 0.16, 0.0), c='oak', s='wood', b=0.008, r=(0, 0, -18))
        m.cyl(0.03, 0.1, at=(0, 0.7, -0.12), c='chrome', s='metal', seg=10)
    # --- ROLL
    with m.part('b2', (0, 0, 0), STILL, 'b>=2'):
        # a fresh one is always at hand
        with m.at(0.42, 0, -0.18):
            m.cyl(0.13, 0.025, c='petrol', seg=22)
            m.cyl(0.02, 0.36, at=(0, 0.02, 0), c='chrome', s='metal', seg=9)
            for i in range(3):
                spare((0, 0.026 + i * 0.098, 0), 0.12, 0.09, ('chalk', 'petrol', 'mustard')[i], 'cork')
            m.ball(0.03, at=(0, 0.39, 0), c='petrol', seg=10, rings=7)
    with m.part('b3', p, A_BOB, 'b==3'):
        # both sides stick. So does everything that has touched it.
        spare((-0.16, 1.0, -0.1), 0.19, 0.12, '@trim:petrol', 'chalk', SIDE)
        spare((0.04, 1.0, -0.1), 0.19, 0.12, '@trim:petrol', 'chalk', SIDE)
        m.cyl(0.022, 0.42, at=(-0.21, 1.0, -0.1), c='chrome', s='metal', seg=9, r=SIDE)
        for sx in (-1, 1):
            m.box(0.03, 0.5, 0.07, at=(sx * 0.21, 0.52, -0.1), c='chrome', s='metal', b=0.008)
        for i, (x, y, z, a) in enumerate(((-0.1, 0.8, 0.12, 14), (0.1, 0.84, 0.1, -10))):
            m.box(0.1, 0.2, 0.008, at=(x, y - 0.06, z), c=('chalk', 'pink')[i], s='paper', b=0.002, r=(-12, 0, a))
            m.box(0.12, 0.04, 0.01, at=(x, y + 0.1, z - 0.02), c='@trim:petrol', s='gloss', b=0.002, r=(-12, 0, a))
    with m.part('b4', p, A_BOB, 'b==4'):
        # approved, sealed, signed and stuck
        m.box(0.36, 0.34, 0.05, at=(0, 0.8, -0.18), c='chalk', s='paper', b=0.006, r=(-6, 0, 0))
        for k in range(4):
            m.box(0.24 - 0.05 * (k % 2), 0.012, 0.004, at=(-0.02, 1.05 - k * 0.045, -0.158 - k * 0.0), c='ink', s='matte', b=0.001, r=(-6, 0, 0))
        m.box(0.41, 0.06, 0.07, at=(0, 0.94, -0.18), c='tomato', s='gloss', b=0.005, r=(-6, 0, 0))
        m.box(0.06, 0.38, 0.07, at=(0.08, 0.78, -0.18), c='tomato', s='gloss', b=0.005, r=(-6, 0, 0))
        m.cyl(0.075, 0.025, at=(0.08, 0.965, -0.15), c='tomato_d', s='gloss', seg=18, r=(84, 0, 0))
        m.cyl(0.05, 0.012, at=(0.08, 0.967, -0.128), c='tomato', s='gloss', seg=18, r=(84, 0, 0))
        for sx in (-1, 1):
            m.tube([(sx * 0.02, 1.13, -0.2), (sx * 0.15, 1.27, -0.2), (sx * 0.2, 1.16, -0.2), (sx * 0.02, 1.13, -0.2)], 0.03, 'tomato', 'gloss', seg=8, smooth=4, flat=0.4)
        m.box(0.05, 0.12, 0.05, at=(0, 0.72, -0.18), c='chrome', s='metal', b=0.008)
        for i, a in enumerate((-70, 40, 160)):
            m.tube([(0.2 * C(a), 0.16, 0.2 * Si(a)), (0.38 * C(a), 0.12, 0.38 * Si(a)), (0.46 * C(a), -0.02, 0.46 * Si(a))], 0.03, 'tomato', 'gloss', seg=8, smooth=3, flat=0.25)
    # --- GLUE
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        with m.at(0.38, 0, 0.24):
            m.lathe([(0, 0), (0.07, 0), (0.075, 0.012), (0.075, 0.17), (0.04, 0.21), (0.03, 0.24), (0, 0.24)], c='chalk', s='gloss', seg=20, sq=(1, 0.7))
            m.lathe([(0.03, 0.235), (0.035, 0.235), (0.035, 0.26), (0.01, 0.34), (0, 0.34)], c='mustard', seg=14)
            m.box(0.1, 0.075, 0.006, at=(0, 0.05, 0.05), c='mustard', s='paper', b=0.002)
            m.ball(0.05, 0.012, 0.04, at=(-0.03, 0.006, 0.09), c='chalk', s='gloss', seg=12, rings=6)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        # all ten, please
        with m.at(-0.42, 0, 0.17, r=(0, 20, 0)):
            m.box(0.3, 0.008, 0.2, c='chalk', s='paper', b=0.002)
            for i in range(5):
                for j in range(2):
                    m.ball(0.02, 0.004, 0.026, at=(-0.11 + i * 0.055, 0.009, -0.045 + j * 0.085), c='ink', s='matte', seg=9, rings=5)
        with m.at(-0.36, 0.0, -0.14, r=(0, -12, 0)):
            m.box(0.16, 0.03, 0.12, c='slate', s='metal', b=0.006)
            m.box(0.13, 0.008, 0.09, at=(0, 0.028, 0), c='ink', s='matte', b=0.002)
    with m.part('c3', (0, 1.55, -0.12), SWAY, 'c==3'):
        # count them if you like
        m.tube([(0, 0.55, -0.3), (0, 1.3, -0.32), (0, 1.52, -0.22), (0, 1.52, -0.06)], 0.016, 'chrome', 'metal', seg=8, smooth=4)
        m.cyl(0.05, 0.08, at=(0, 1.42, -0.06), c='@trim:tomato', s='paper', seg=16)
        pts = []
        for i in range(29):
            a = i * 42
            pts.append((0.062 * C(a), 1.42 - i * 0.0215, -0.06 + 0.062 * Si(a)))
        m.tube(pts, 0.036, 'mustard', 'gloss', seg=8, flat=0.18)
        for i in range(8):
            q = pts[3 + i * 3]
            m.ball(0.016, 0.011, 0.02, at=(q[0] * 1.45, q[1] + 0.008, -0.06 + (q[2] + 0.06) * 1.45), c='ink', s='gloss', seg=8, rings=5)
    with m.part('c4', p, A_BOB, 'c==4'):
        # one drop is enough. This is not one drop.
        with m.at(0, 1.02, -0.18, r=(58, 0, 0)):
            m.lathe([(0, -0.28), (0.15, -0.28), (0.15, -0.26), (0.14, -0.1), (0.145, 0.24), (0.13, 0.3), (0.03, 0.4), (0.025, 0.42), (0, 0.42)], c='@hull:mustard', s='gloss', seg=24, sq=(1.15, 0.8))
            m.box(0.36, 0.05, 0.05, at=(0, -0.3, 0), c='chrome', s='metal', b=0.01)
            m.box(0.22, 0.22, 0.012, at=(0, -0.04, 0.116), c='ink', b=0.006)
            m.text('SUPER', 0.062, at=(0, 0.09, 0.124), c='mustard')
            m.text('GLUE', 0.075, at=(0, 0.0, 0.124), c='chalk')
            m.lathe([(0.035, 0.4), (0.035, 0.46), (0.012, 0.56), (0, 0.56)], c='@trim:chalk', seg=14)
            m.tube([(0, 0.55, 0), (0, 0.6, 0.02)], [0.016, 0.03], 'chalk', 'gloss', seg=9)
        for sx in (-1, 1):
            m.tube([(sx * 0.19, 0.5, -0.1), (sx * 0.2, 0.86, -0.2), (sx * 0.12, 0.98, -0.24)], 0.018, 'chrome', 'metal', seg=7)
        m.ball(0.1, 0.03, 0.08, at=(0.0, 0.41, 0.42), c='chalk', s='gloss', seg=14, rings=7)
        m.tube([(0.05, 0.4, 0.49), (0.05, 0.25, 0.5)], [0.02, 0.032], 'chalk', 'gloss', seg=9)
        m.tube([(-0.06, 0.4, 0.49), (-0.06, 0.32, 0.5)], [0.016, 0.026], 'chalk', 'gloss', seg=9)
    return m


# ------------------------------------------------------------------ Copier
def copier():
    m = Model('copier')
    p = (0, 0, 0)
    H = 0.62
    for sx in (-1, 1):
        for z in (-0.2, 0.2):
            m.cyl(0.035, 0.04, at=(sx * 0.27, 0, z), c='rubber', s='matte', seg=10)
    with m.part('body', p, POP):
        # it turns its glass towards whatever it copies
        m.pad(0.72, H - 0.04, 0.54, at=(0, 0.035, 0), c='@hull:bone', b=0.03, n=2)
        for i in range(2):
            m.box(0.6, 0.14, 0.02, at=(0, 0.08 + i * 0.16, 0.268), c='@hull:putty', b=0.008)
            m.box(0.2, 0.03, 0.02, at=(0, 0.17 + i * 0.16, 0.277), c='ink', s='matte', b=0.006)
            m.box(0.05, 0.05, 0.004, at=(0.24, 0.12 + i * 0.16, 0.279), c='chalk', s='paper', b=0.001)
        m.box(0.74, 0.07, 0.56, at=(0, H - 0.05, 0), c='@hull:petrol', b=0.015)
        m.box(0.5, 0.012, 0.4, at=(-0.06, H + 0.016, -0.01), c='ink', s='gloss', b=0.003)
        m.box(0.13, 0.02, 0.34, at=(0.275, H + 0.012, 0.0), c='slate', b=0.006)
        for i in range(3):
            for k in range(3):
                m.box(0.026, 0.014, 0.026, at=(0.24 + k * 0.035, H + 0.028, 0.0 + i * 0.036), c='chalk', b=0.004)
        m.cyl(0.03, 0.02, at=(0.275, H + 0.026, 0.13), c='leaf_l', seg=14)
        m.box(0.09, 0.012, 0.05, at=(0.275, H + 0.028, -0.09), c='g_screen', s='screen', b=0.003)
        # the exit
        m.box(0.02, 0.1, 0.36, at=(-0.362, 0.42, 0), c='ink', s='matte', b=0.004)
        m.box(0.2, 0.014, 0.34, at=(-0.44, 0.4, 0), c='@hull:petrol', b=0.004, r=(0, 0, -14))
        for i in range(3):
            m.box(0.17, 0.006, 0.24, at=(-0.43, 0.424 + i * 0.008, 0), c='chalk', s='paper', b=0.001, r=(0, i * 4 - 4, -14))
    with m.part('light', (1, 0.7, 0), SLIDE):
        # there and back, under the glass
        m.box(0.045, 0.02, 0.38, at=(-0.27, H + 0.014, -0.01), c='g_screen', s='glow', b=0.006)
    with m.part('lid', (0, 0, 0), POP, 'max<3'):
        # the lid never shuts all the way
        with m.at(-0.06, H + 0.04, -0.23, r=(-38, 0, 0)):
            m.pad(0.54, 0.05, 0.45, at=(0, 0, 0.225), c='@hull:petrol', b=0.02, n=2)
            m.box(0.49, 0.008, 0.4, at=(0, -0.006, 0.225), c='chalk', b=0.002)
            m.box(0.16, 0.03, 0.03, at=(0, 0.01, 0.455), c='chrome', s='metal', b=0.008)
        for x in (-0.22, 0.1):
            m.cyl(0.022, 0.07, at=(x, H + 0.03, -0.23), c='chrome', s='metal', seg=10, r=SIDE)
    # --- TONER
    with m.part('a1', p, STILL, 'a>=1'):
        with m.at(0.46, 0, 0.18):
            m.box(0.19, 0.24, 0.13, c='slate', b=0.02)
            m.box(0.15, 0.12, 0.004, at=(0, 0.06, 0.066), c='chalk', s='paper', b=0.001)
            for i, c in enumerate(('sky', 'rose', 'mustard', 'ink')):
                m.cyl(0.015, 0.004, at=(-0.05 + i * 0.033, 0.1, 0.068), c=c, s='matte', seg=10, r=FWD)
            m.lathe([(0, 0.23), (0.05, 0.23), (0.05, 0.26), (0.018, 0.31), (0.018, 0.35), (0, 0.35)], at=(-0.03, 0, 0), c='sky', seg=14)
            m.tube([(0.04, 0.235, 0), (0.06, 0.3, 0), (0.09, 0.2, 0)], 0.012, 'slate', seg=7, smooth=3)
            m.ball(0.1, 0.012, 0.075, at=(0.0, 0.006, 0.09), c='ink', s='matte', seg=14, rings=5)
    with m.part('a2', p, STILL, 'a>=2'):
        # somebody from quality was here
        pts = [((0.13 if i % 2 == 0 else 0.095) * Si(i * 15), (0.13 if i % 2 == 0 else 0.095) * C(i * 15)) for i in range(24)]
        for sx in (-1, 1):
            m.slab([(-0.03, 0), (0.03, 0), (0.035, -0.17), (0, -0.14), (-0.035, -0.17)], 0.01, at=(-0.15 + sx * 0.035, 0.37, 0.292), c='tomato', s='fabric', r=(-90, 0, sx * 12), b=0.002)
        m.slab(pts, 0.024, at=(-0.15, 0.4, 0.312), c='brass', s='metal', r=(-90, 0, 0), b=0.004)
        m.cyl(0.075, 0.008, at=(-0.15, 0.4, 0.31), c='chalk', s='paper', seg=20, r=FWD)
        m.text('1', 0.1, at=(-0.15, 0.363, 0.319), c='tomato', depth=0.006)
    with m.part('a3', p, A_BOB, 'a==3'):
        m.box(0.56, 0.62, 0.012, at=(0, 0.8, -0.1), c='chalk', s='paper', b=0.003, r=(-8, 0, 0))
        m.text('A', 0.46, at=(0, 1.09, -0.115), c='@trim:tomato', r=(-8, 0, 0))
        for x in (-0.2, 0.2):
            m.box(0.05, 0.06, 0.04, at=(x, 1.39, -0.19), c='@trim:tomato', b=0.01)
        m.box(0.5, 0.02, 0.03, at=(0, 1.415, -0.2), c='chrome', s='metal', b=0.005)
        for sx in (-1, 1):
            m.cyl(0.013, 0.68, at=(sx * 0.24, 0.76, -0.22), c='chrome', s='metal', seg=7)
    with m.part('a4', p, A_BOB, 'a==4'):
        # hung in a frame, next to the original
        with m.at(0, 0.66, 0.06, r=(-10, 0, 0)):
            m.box(0.66, 0.06, 0.07, at=(0, 0, 0), c='brass', s='metal', b=0.015)
            m.box(0.66, 0.06, 0.07, at=(0, 0.66, 0), c='brass', s='metal', b=0.015)
            for sx in (-1, 1):
                m.box(0.06, 0.62, 0.07, at=(sx * 0.3, 0.04, 0), c='brass', s='metal', b=0.015)
            m.box(0.6, 0.66, 0.01, at=(0, 0.03, -0.02), c='walnut', s='wood', b=0.002)
            m.box(0.52, 0.58, 0.02, at=(0, 0.07, 0.0), c='chalk', s='paper', b=0.003)
            m.box(0.28, 0.2, 0.03, at=(0, 0.24, 0.012), c='bone', b=0.008)
            m.box(0.3, 0.035, 0.04, at=(0, 0.435, 0.012), c='petrol', b=0.006)
            m.box(0.22, 0.05, 0.03, at=(-0.02, 0.47, 0.01), c='petrol', b=0.006, r=(0, 0, 8))
            for i in range(2):
                m.box(0.2, 0.05, 0.012, at=(0, 0.27 + i * 0.075, 0.03), c='putty', b=0.004)
            for i in range(2):
                m.box(0.3 - i * 0.1, 0.014, 0.006, at=(0, 0.16 - i * 0.04, 0.012), c='ink', s='matte', b=0.001)
            for i in range(8):
                a = i * 45
                m.slab([(-0.03, 0.03), (0.03, 0.03), (0, 0.1)], 0.02, at=(0.3 + 0.01 * Si(a), 0.04, 0.04), c='tomato', r=(90, 0, a), b=0.003)
            m.cyl(0.05, 0.03, at=(0.3, 0.04, 0.045), c='tomato_d', seg=16, r=FWD)
    # --- PAPER
    with m.part('b1', p, STILL, 'b>=1'):
        # the whole pack, wrapper and all
        with m.at(0.47, 0, -0.14):
            for i in range(3):
                m.box(0.2, 0.075, 0.28, at=(0, i * 0.078, 0), c=('petrol', 'chalk', 'petrol')[i], s='paper', b=0.005, r=(0, i * 7 - 7, 0))
                m.box(0.204, 0.03, 0.1, at=(0, 0.022 + i * 0.078, 0), c='mustard', s='paper', b=0.002, r=(0, i * 7 - 7, 0))
    with m.part('b2', p, POP, 'b>=2'):
        # twice the size, half in the way
        m.box(0.52, 0.014, 0.3, at=(0, 0.36, 0.41), c='petrol', b=0.004, r=(12, 0, 0))
        for i in range(3):
            m.box(0.46, 0.006, 0.3, at=(0, 0.378 + i * 0.008, 0.425), c='chalk', s='paper', b=0.001, r=(12, i * 2 - 2, 0))
        m.text('A3', 0.14, at=(0, 0.402, 0.46), c='petrol', depth=0.004, r=(-78, 0, 0))
    with m.part('b3', p, A_BOB, 'b==3'):
        # it does not look at the page any more
        m.box(0.52, 0.12, 0.34, at=(-0.02, H + 0.03, -0.02), c='slate', b=0.02)
        for sx in (-1, 1):
            m.box(0.05, 0.44, 0.2, at=(-0.02 + sx * 0.25, H + 0.1, -0.02), c='slate', b=0.015)
    for k, y in enumerate((0.86, 1.06)):
        with m.part('b3%d' % k, (0, y, -0.02), A_SPINX, 'b==3'):
            m.cyl(0.095, 0.44, at=(-0.24, y, -0.02), c='@trim:petrol', seg=22, r=SIDE)
            for i in range(5):
                m.box(0.4, 0.012, 0.03, at=(-0.02, y + 0.093 * C(i * 72), -0.02 + 0.093 * Si(i * 72)), c='chalk', b=0.002, r=(i * 72, 0, 0))
    with m.part('b3p', p, A_POP, 'b==3'):
        for i in range(4):
            m.box(0.32, 0.007, 0.24, at=(-0.02 + 0.02 * (i % 2), 0.93 + i * 0.05 - 0.02 * i * i, 0.2 + i * 0.12), c='chalk', s='paper', b=0.002, r=(8 + i * 16, i * 6 - 9, i * 5 - 7))
    with m.part('b4', p, A_BOB, 'b==4'):
        # both sides, forever
        pts = []
        for i in range(40):
            t = 2 * math.pi * i / 40
            d = 1 + math.sin(t) ** 2
            pts.append((0.5 * math.cos(t) / d, 1.08 + 0.62 * math.sin(t) * math.cos(t) / d, -0.02 + 0.045 * math.sin(t)))
        m.tube(pts, 0.05, '@trim:petrol', seg=8, closed=True)
        for i in range(0, 40, 5):
            x, y, z = pts[i]
            m.box(0.12, 0.15, 0.006, at=(x, y - 0.07, z + 0.06), c=('chalk', 'pink')[i % 2], s='paper', b=0.002, r=(0, 0, (i * 23) % 40 - 20))
        m.box(0.05, 0.42, 0.06, at=(0, H + 0.02, -0.04), c='chrome', s='metal', b=0.012)
    # --- MANUALS
    with m.part('c1', p, STILL, 'c>=1'):
        # part 114 is always out of stock
        with m.at(-0.46, 0, 0.24, r=(-16, 18, 0)):
            m.box(0.22, 0.3, 0.02, c='mustard', b=0.006)
            m.box(0.19, 0.25, 0.006, at=(0, 0.015, 0.012), c='chalk', s='paper', b=0.001)
            m.box(0.08, 0.035, 0.02, at=(0, 0.275, 0.012), c='chrome', s='metal', b=0.005)
            for i in range(5):
                m.box(0.018, 0.018, 0.004, at=(-0.07, 0.05 + i * 0.04, 0.016), c='tomato' if i != 1 else 'ink', s='matte', b=0.001)
                m.box(0.09, 0.008, 0.003, at=(0.012, 0.055 + i * 0.04, 0.016), c='ink', s='matte', b=0.001)
        with m.at(-0.48, 0.03, -0.02):
            m.cyl(0.07, 0.03, at=(0, -0.03, 0), c='brass', s='metal', seg=18)
            for i in range(9):
                m.box(0.03, 0.03, 0.03, at=(0.08 * C(i * 40), -0.03, 0.08 * Si(i * 40)), c='brass', s='metal', b=0.003, r=(0, -i * 40, 0))
            m.cyl(0.025, 0.034, at=(0, -0.03, 0), c='ink', s='matte', seg=10)
    with m.part('c2', p, STILL, 'c>=2'):
        # better like this, or better like this?
        with m.at(0.44, 0, -0.26, r=(0, -14, 0)):
            m.cyl(0.09, 0.02, c='soot', seg=18)
            m.cyl(0.013, 0.8, at=(0, 0.02, 0), c='chrome', s='metal', seg=7)
            m.box(0.27, 0.46, 0.02, at=(0, 0.76, 0.01), c='chalk', s='paper', b=0.004)
            m.box(0.29, 0.025, 0.03, at=(0, 1.21, 0.01), c='mustard', b=0.006)
            for t, size, y in (('E', 0.17, 1.06), ('F P', 0.1, 0.965), ('T O Z', 0.065, 0.895), ('L P E D', 0.042, 0.845)):
                m.text(t, size, at=(0, y, 0.021), c='ink', depth=0.004)
            m.box(0.22, 0.012, 0.004, at=(0, 0.81, 0.021), c='tomato', s='matte', b=0.001)
    with m.part('c3', p, A_BOB, 'c==3'):
        # in eleven languages, none of them this one
        with m.at(-0.02, H + 0.13, -0.05, r=(24, 0, 0)):
            for sx in (-1, 1):
                m.box(0.38, 0.03, 0.5, at=(sx * 0.19, 0, 0), c='@trim:mustard', b=0.008, r=(0, 0, sx * 10))
                m.pad(0.35, 0.09, 0.46, at=(sx * 0.18, 0.02, 0), c='paper', s='paper', b=0.02, n=2, r=(0, 0, sx * 7))
                for i in range(5):
                    if sx < 0 and i < 3:
                        continue
                    m.box(0.24 - 0.06 * (i % 2), 0.005, 0.016, at=(sx * 0.18, 0.112 + 0.022, -0.16 + i * 0.075), c='ink', s='matte', b=0.001, r=(0, 0, sx * 7))
            m.box(0.2, 0.006, 0.14, at=(-0.18, 0.133, -0.11), c='mustard', s='paper', b=0.001, r=(0, 0, -7))
            m.text('?', 0.16, at=(-0.18, 0.142, -0.055), c='tomato', depth=0.006, r=(-90, 0, -7))
            m.slab([(-0.02, 0), (0.02, 0), (0.02, 0.12), (0, 0.09), (-0.02, 0.12)], 0.006, at=(0.04, 0.12, 0.23), c='tomato', s='fabric', b=0.001, r=(24, 0, 0))
        m.box(0.4, 0.1, 0.3, at=(-0.02, H + 0.03, -0.06), c='slate', b=0.015)
    with m.part('c4', p, STILL, 'c==4'):
        # his coat has been on that hook since March
        m.box(0.5, 0.2, 0.26, at=(-0.03, H + 0.035, -0.06), c='@hull:mustard', b=0.02)
        m.box(0.52, 0.03, 0.28, at=(-0.03, H + 0.13, -0.06), c='@trim:soot', b=0.006)
        for x in (-0.16, 0.1):
            m.box(0.05, 0.05, 0.02, at=(x, H + 0.12, 0.085), c='chrome', s='metal', b=0.005)
        m.tube([(-0.2, H + 0.23, -0.06), (-0.2, H + 0.36, -0.06), (0.14, H + 0.36, -0.06), (0.14, H + 0.23, -0.06)], 0.02, '@trim:soot', seg=8, smooth=2)
        m.tube([(-0.12, H + 0.22, 0.02), (0.02, H + 0.56, 0.06)], 0.026, 'chrome', 'metal', seg=8)
        m.ring(0.055, 0.022, at=(0.045, H + 0.615, 0.066), c='chrome', s='metal', seg=14, tseg=6, r=(80, 0, 0))
        m.tube([(0.1, H + 0.22, -0.08), (0.2, H + 0.44, -0.08)], [0.034, 0.026], 'tomato', seg=9)
        m.tube([(0.2, H + 0.44, -0.08), (0.27, H + 0.6, -0.08)], 0.01, 'chrome', 'metal', seg=6)
    with m.part('c4c', (-0.3, 1.5, -0.28), SWAY, 'c==4'):
        m.cyl(0.018, 1.6, at=(-0.36, 0, -0.3), c='walnut', s='wood', seg=8)
        m.tube([(-0.36, 1.5, -0.3), (-0.3, 1.52, -0.22), (-0.3, 1.58, -0.2)], 0.014, 'brass', 'metal', seg=6, smooth=2)
        m.box(0.36, 0.62, 0.1, at=(-0.3, 0.84, -0.2), c='@hull:petrol', s='fabric', b=0.04, taper=(0.82, 0.8))
        for sx in (-1, 1):
            m.tube([(-0.3 + sx * 0.13, 1.4, -0.2), (-0.3 + sx * 0.21, 1.2, -0.19), (-0.3 + sx * 0.22, 0.95, -0.17)], [0.055, 0.052, 0.045], '@hull:petrol', 'fabric', seg=9, smooth=3)
        m.box(0.1, 0.07, 0.01, at=(-0.24, 1.22, -0.148), c='chalk', s='paper', b=0.002)
        m.lathe([(0.1, 0), (0.11, 0.01), (0.1, 0.08), (0.04, 0.12), (0, 0.125)], at=(-0.36, 1.56, -0.3), c='@trim:mustard', s='fabric', seg=18)
    return m


# ------------------------------------------------------------------ Office Chair
def chair():
    m = Model('chair')
    for i in range(5):
        a = i * 72 + 36
        m.tube([(0.03 * Si(a), 0.15, 0.03 * C(a)), (0.31 * Si(a), 0.1, 0.31 * C(a))], [0.04, 0.026], 'chrome', 'metal', seg=8)
        x, z = 0.32 * Si(a), 0.32 * C(a)
        with m.part(f'w{i}', (x, 0.045, z), SPINX):
            m.cyl(0.045, 0.05, at=(x - 0.025, 0.045, z), c='rubber', s='matte', seg=14, r=SIDE)
            m.box(0.054, 0.05, 0.012, at=(x, 0.02, z), c='steel', s='metal', b=0.003)
    m.cyl(0.055, 0.13, at=(0, 0.12, 0), c='soot', seg=14)
    m.cyl(0.032, 0.2, at=(0, 0.22, 0), c='chrome', s='metal', seg=12)
    m.pad(0.26, 0.05, 0.26, at=(0, 0.37, 0), c='soot', b=0.02, n=2)
    with m.part('seat', (0, 0, 0), STILL, 'c<3'):
        m.pad(0.5, 0.13, 0.5, at=(0, 0.41, 0.02), c='@hull:petrol', s='fabric', b=0.06, n=4, puff=0.02)
        m.tube([(0, 0.38, -0.12), (0, 0.4, -0.29), (0, 0.52, -0.33), (0, 0.66, -0.31)], 0.024, 'chrome', 'metal', seg=8, smooth=4)
    base_back = 'a<3&c<3'
    with m.part('back', (0, 0.5, -0.27), BOB, base_back):
        m.pad(0.48, 0.42, 0.11, at=(0, 0.58, -0.26), c='@hull:petrol', s='fabric', b=0.055, n=4, r=(-8, 0, 0))
        m.pad(0.44, 0.38, 0.03, at=(0, 0.6, -0.325), c='walnut', s='wood', b=0.05, n=3, r=(-8, 0, 0))
        for sx in (-1, 0, 1):
            m.ball(0.016, 0.016, 0.01, at=(sx * 0.13, 0.8, -0.232), c='@trim:brass', s='metal', seg=8, rings=5)
    # --- SEAT
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        m.tube([(0.066 * C(i * 40), 0.2 + i * 0.0048, 0.066 * Si(i * 40)) for i in range(36)], 0.012, 'tomato', seg=5)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2&c<3'):
        for sx in (-1, 1):
            m.tube([(sx * 0.22, 0.42, -0.06), (sx * 0.3, 0.46, -0.06), (sx * 0.31, 0.66, -0.06)], 0.02, 'chrome', 'metal', seg=7, smooth=3)
            m.pad(0.09, 0.05, 0.34, at=(sx * 0.31, 0.66, 0.02), c='tomato', b=0.025, n=2)
    with m.part('a2w', (0, 0.4, -0.2), BOB, 'a>=2&c>=3'):
        # the same two, on something wider
        for sx in (-1, 1):
            m.pad(0.13, 0.06, 0.42, at=(sx * 0.54, 0.665, 0.02), c='tomato', b=0.028, n=2)
    with m.part('a3', (0, 0.5, -0.27), BOB, 'a==3'):
        with m.at(0, 0.5, -0.26, r=(-9, 0, 0)):
            m.pad(0.58, 0.82, 0.16, c='@trim:walnut_d', s='gloss', b=0.075, n=4)
            for j in range(4):
                for i in range(3):
                    m.ball(0.019, 0.019, 0.012, at=(-0.16 + i * 0.16, 0.2 + j * 0.16, 0.08), c='brass', s='metal', seg=8, rings=5)
            m.pad(0.4, 0.17, 0.12, at=(0, 0.72, 0.05), c='@trim:walnut_d', s='gloss', b=0.055, n=3)
    with m.part('a4', (0, 0.5, -0.27), BOB, 'a==4'):
        # eight programmes. This is number eight.
        with m.at(0, 0.44, -0.24, r=(-16, 0, 0)):
            m.pad(0.66, 1.0, 0.2, c='@hull:walnut_d', s='gloss', b=0.09, n=4, puff=0.02)
            for sx in (-1, 1):
                m.pad(0.13, 0.72, 0.3, at=(sx * 0.3, 0.12, 0.07), c='@hull:walnut_d', s='gloss', b=0.06, n=3)
            m.pad(0.42, 0.2, 0.14, at=(0, 0.78, 0.07), c='@trim:tomato', s='gloss', b=0.07, n=3)
            for y in (0.14, 0.3, 0.46, 0.62):
                m.cyl(0.05, 0.34, at=(-0.17, y, 0.1), c='@trim:tomato', s='gloss', seg=16, r=SIDE)
                for x in (-0.12, 0.0, 0.12):
                    m.ball(0.04, 0.05, 0.04, at=(x, y, 0.128), c='chalk', s='gloss', seg=10, rings=7)
        for sx in (-1, 1):
            m.pad(0.15, 0.15, 0.5, at=(sx * 0.33, 0.52, 0.06), c='@hull:walnut_d', s='gloss', b=0.06, n=3)
        m.pad(0.44, 0.13, 0.26, at=(0, 0.3, 0.38), c='@hull:walnut_d', s='gloss', b=0.055, n=3, r=(34, 0, 0))
        with m.at(0.33, 0.68, 0.18, r=(20, 0, 0)):
            m.box(0.09, 0.03, 0.17, c='ink', b=0.01)
            for i in range(3):
                m.box(0.05, 0.014, 0.024, at=(0, 0.026, -0.045 + i * 0.045), c=('g_red', 'g_amber', 'g_screen')[i], s='glow', b=0.004)
    # --- CASTORS
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        for i in range(5):
            a = i * 72 + 36
            m.ball(0.075, 0.05, 0.075, at=(0.32 * Si(a), 0.1, 0.32 * C(a)), c='petrol', seg=12, rings=6, cut=(0, 90))
    for i in range(5):
        a = i * 72 + 36
        x, z = 0.33 * Si(a), 0.33 * C(a)
        with m.part(f'b2{i}', (x, 0.075, z), SPINX, 'b>=2'):
            # off a shopping trolley, but better
            m.lathe([(0.03, -0.035), (0.07, -0.035), (0.085, -0.02), (0.085, 0.02), (0.07, 0.035), (0.03, 0.035)], at=(x, 0.075, z), c='rubber', s='matte', seg=20, r=SIDE)
            m.cyl(0.05, 0.078, at=(x - 0.039, 0.075, z), c='mustard', seg=14, r=SIDE)
            m.box(0.082, 0.07, 0.016, at=(x, 0.04, z), c='chrome', s='metal', b=0.003)
    with m.part('b3', (0, 0.2, 0), KICK, 'b==3'):
        # from the fair
        m.ring(0.42, 0.07, at=(0, 0.22, 0), c='@trim:petrol', s='matte', seg=40, tseg=10)
        m.ring(0.475, 0.022, at=(0, 0.22, 0), c='chalk', s='matte', seg=40, tseg=6)
        for i in range(8):
            a = i * 45 + 22
            m.ball(0.03, at=(0.44 * C(a), 0.285, 0.44 * Si(a)), c=('g_amber', 'g_red')[i % 2], s='glow', seg=9, rings=6)
        for i in range(4):
            a = i * 90 + 45
            m.tube([(0.05 * C(a), 0.26, 0.05 * Si(a)), (0.4 * C(a), 0.23, 0.4 * Si(a))], 0.016, 'chrome', 'metal', seg=6)
    with m.part('b4', (0, 0.5, -0.4), KICK, 'b==4'):
        # break the glass, pull the pin, hold on
        with m.at(0, 0.66, -0.62, r=(-78, 0, 0), s=0.82):
            m.lathe([(0, -0.34), (0.1, -0.33), (0.15, -0.28), (0.15, 0.2), (0.11, 0.28), (0.05, 0.31), (0.05, 0.35), (0, 0.35)], c='tomato', s='gloss', seg=28)
            m.cyl(0.152, 0.13, at=(0, -0.1, 0), c='chalk', s='paper', seg=28, b=0.002)
            m.cyl(0.04, 0.06, at=(0, 0.34, 0), c='brass', s='metal', seg=14)
            m.box(0.04, 0.03, 0.16, at=(0, 0.4, 0.06), c='ink', b=0.008, r=(12, 0, 0))
            m.box(0.04, 0.02, 0.15, at=(0, 0.375, 0.07), c='ink', b=0.006)
            m.ring(0.03, 0.006, at=(0.05, 0.38, 0.02), c='brass', s='metal', seg=12, tseg=4, r=FWD)
            m.cyl(0.03, 0.02, at=(0.045, 0.35, 0), c='chalk', seg=12, r=SIDE)
        m.lathe([(0.03, 0), (0.035, 0.02), (0.11, 0.24), (0.095, 0.24), (0, 0.06)], at=(0, 0.62, -0.92), c='ink', seg=18, r=(-94, 0, 0))
        for y in (0.56, 0.78):
            m.ring(0.13, 0.016, at=(0, 0.635 if y < 0.6 else 0.68, -0.49 if y < 0.6 else -0.7), c='@trim:petrol', s='fabric', seg=26, tseg=6, r=(102, 0, 0))
        m.box(0.3, 0.05, 0.12, at=(0, 0.6, -0.33), c='@hull:petrol', b=0.012)
    # --- FRAME
    with m.part('c1', (0, 0, 0), BOB, 'c>=1&c<3'):
        m.pad(0.4, 0.1, 0.38, at=(0, 0.52, 0.04), c='mustard', s='fabric', b=0.05, n=4, puff=0.02)
        for sx in (-1, 1):
            for sz in (-1, 1):
                m.ball(0.025, at=(sx * 0.2, 0.57, 0.04 + sz * 0.19), c='tomato', s='fabric', seg=8, rings=6)
    with m.part('c2', (0, 0, 0), KICK, 'c>=2&c<4'):
        for y in (0.17, 0.3):
            m.tube([(-0.3, y, 0.22), (-0.24, y, 0.37), (0.24, y, 0.37), (0.3, y, 0.22)], 0.024, 'chrome', 'metal', seg=8, smooth=2)
        for sx in (-1, 1):
            m.tube([(sx * 0.17, 0.12, 0.37), (sx * 0.17, 0.36, 0.37)], 0.02, 'chrome', 'metal', seg=7)
            m.tube([(sx * 0.17, 0.3, 0.37), (sx * 0.12, 0.38, 0.1)], 0.018, 'chrome', 'metal', seg=6)
    with m.part('c3', (0, 0.5, -0.27), BOB, 'c==3'):
        # bring somebody
        m.box(0.96, 0.05, 0.4, at=(0, 0.375, 0), c='chrome', s='metal', b=0.012)
        for sx in (-1, 1):
            m.pad(0.5, 0.13, 0.5, at=(sx * 0.26, 0.41, 0.02), c='@hull:petrol', s='fabric', b=0.06, n=4, puff=0.02)
            m.pad(0.48, 0.44, 0.12, at=(sx * 0.26, 0.58, -0.26), c='@trim:mustard', s='fabric', b=0.055, n=4, r=(-8, 0, 0))
            m.pad(0.44, 0.4, 0.03, at=(sx * 0.26, 0.6, -0.33), c='walnut', s='wood', b=0.05, n=3, r=(-8, 0, 0))
            m.pad(0.36, 0.09, 0.34, at=(sx * 0.26, 0.52, 0.04), c='mustard' if sx < 0 else 'tomato', s='fabric', b=0.045, n=4, puff=0.02)
            m.tube([(sx * 0.5, 0.4, -0.12), (sx * 0.55, 0.5, -0.12), (sx * 0.55, 0.64, -0.1), (sx * 0.54, 0.66, 0.18)], 0.024, 'chrome', 'metal', seg=8, smooth=3)
    with m.part('c4', (0, 0.4, -0.2), BOB, 'c==4'):
        # it folds out. It does not fold back.
        m.pad(1.12, 0.2, 0.5, at=(0, 0.24, -0.04), c='@hull:mustard', s='fabric', b=0.07, n=3)
        for sx in (-1, 1):
            m.pad(0.17, 0.42, 0.58, at=(sx * 0.53, 0.26, -0.04), c='@hull:mustard', s='fabric', b=0.08, n=4)
        m.pad(1.0, 0.54, 0.18, at=(0, 0.38, -0.3), c='@hull:mustard', s='fabric', b=0.08, n=4, r=(-10, 0, 0))
        for i in range(3):
            for j in range(2):
                m.ball(0.02, 0.02, 0.012, at=(-0.3 + i * 0.3, 0.6 + j * 0.16, -0.225 - j * 0.028), c='@trim:walnut', seg=8, rings=5)
        # the bed
        m.pad(0.86, 0.13, 0.66, at=(0, 0.4, 0.23), c='chalk', s='fabric', b=0.05, n=3)
        m.pad(0.89, 0.07, 0.4, at=(0, 0.485, 0.38), c='@trim:tomato', s='fabric', b=0.03, n=3)
        m.box(0.89, 0.02, 0.1, at=(0, 0.55, 0.2), c='chalk', s='fabric', b=0.008)
        for sx in (-1, 1):
            m.pad(0.36, 0.12, 0.22, at=(sx * 0.21, 0.52, -0.02), c='sky', s='fabric', b=0.055, n=4, r=(-18, sx * 6, 0))
            m.tube([(sx * 0.38, 0.4, 0.5), (sx * 0.38, 0.05, 0.52)], 0.018, 'chrome', 'metal', seg=7)
    return m


# ------------------------------------------------------------------ Birthday Cake
# How high the top of the cake is, and how wide, for zero to four LAYERS.
TOPS = {0: (0.17, 0.25), 1: (0.29, 0.21), 2: (0.4, 0.16), 3: (0.62, 0.12), 4: (0.44, 0.13)}


def candle(m, x, y, z, c='chalk', h=0.1, lit=True):
    m.cyl(0.011, h, at=(x, y, z), c=c, seg=5, b=0)
    m.ball(0.013, 0.026, 0.013, at=(x, y + h + 0.022, z), c="g_amber", s="glow", seg=5, rings=4)


def cakes(m, y0=0.0, p=(0, 0, 0), an=STILL):
    """The cake itself, on the trolley and on the walkway alike: every upgrade is on it."""
    def tier(y, r, h, c, drip='pink', n=12):
        m.cyl(r, h, at=(0, y, 0), c=c, s='matte', seg=34, b=0.02)
        m.cyl(r + 0.006, 0.02, at=(0, y + h * 0.45, 0), c='tomato_d', s='gloss', seg=34, b=0.006)
        m.lathe([(0, 0), (r + 0.004, 0), (r + 0.016, 0.012), (r + 0.004, 0.034), (0, 0.036)], at=(0, y + h - 0.014, 0), c=drip, s='gloss', seg=34)
        for i in range(n):
            a = i * 360 / n
            L = 0.03 + 0.03 * ((i * 7) % 5) / 4
            m.tube([(r * C(a), y + h, r * Si(a)), ((r + 0.012) * C(a), y + h - 0.012, (r + 0.012) * Si(a)), ((r + 0.012) * C(a), y + h - L, (r + 0.012) * Si(a))], [0.016, 0.018, 0.013], drip, 'gloss', seg=6)

    with m.at(0, y0, 0):
        with m.part('plate', p, an, 'b<4'):
            m.lathe([(0, 0), (0.3, 0), (0.36, 0.014), (0.36, 0.022), (0.3, 0.012), (0, 0.012)], c='chalk', s='gloss', seg=36)
            for i in range(24):
                a = i * 15
                m.ball(0.028, 0.006, 0.028, at=(0.33 * C(a), 0.012, 0.33 * Si(a)), c='@trim:rose', s='paper', seg=8, rings=4)
        with m.part('one', p, an, 'b<3'):
            tier(0.012, 0.27, 0.15, 'oak', '@hull:pink')
        with m.part('two', p, an, 'b>=1&b<3'):
            tier(0.16, 0.215, 0.125, 'walnut', 'chalk', 10)
        with m.part('three', p, an, 'b==2'):
            tier(0.28, 0.165, 0.11, 'oak', 'mint', 9)
        with m.part('wedding', p, an, 'b==3'):
            # for two people from different departments
            for y, r, h in ((0.012, 0.3, 0.13), (0.2, 0.215, 0.12), (0.4, 0.14, 0.11)):
                m.cyl(r, h, at=(0, y, 0), c='chalk', s='matte', seg=34, b=0.02)
                for i in range(int(r * 60)):
                    a = i * 360 / int(r * 60)
                    m.ball(0.02, at=(r * C(a), y + 0.012, r * Si(a)), c='chalk', s='gloss', seg=8, rings=5)
                    if i % 2 == 0:
                        m.ball(0.018, 0.026, 0.012, at=(r * 1.0 * C(a), y + h * 0.62, r * 1.0 * Si(a)), c='@trim:petrol', s='gloss', seg=7, rings=5, r=(0, 90 - a, 0))
            for y, r in ((0.135, 0.15), (0.31, 0.1)):
                for i in range(4):
                    a = i * 90 + 45
                    m.cyl(0.017, 0.09, at=(r * C(a), y, r * Si(a)), c='@trim:brass', s='metal', seg=9)
            for sx, c, hair in ((-1, 'ink', 'h_brown'), (1, 'chalk', 'h_red')):
                m.lathe([(0, 0), (0.035, 0), (0.02, 0.06), (0.014, 0.075), (0, 0.075)] if sx > 0 else [(0, 0), (0.017, 0), (0.021, 0.05), (0.014, 0.075), (0, 0.075)], at=(sx * 0.032, 0.51, 0), c=c, seg=10)
                m.ball(0.018, at=(sx * 0.032, 0.6, 0), c='skin1' if sx < 0 else 'skin3', s='matte', seg=9, rings=7)
                m.ball(0.019, 0.013, 0.019, at=(sx * 0.032, 0.61, -0.004), c=hair, s='matte', seg=9, rings=6)
        with m.part('buffet', p, an, 'b==4'):
            # there is quiche as well
            m.pad(0.98, 0.09, 0.62, c='chalk', s='fabric', b=0.02, n=2)
            for i in range(12):
                x = -0.44 + i * 0.08
                for sz in (-1, 1):
                    m.slab([(-0.04, 0), (0.04, 0), (0, -0.05)], 0.008, at=(x, 0.085, sz * 0.318 + 0.004), c='@hull:petrol', s='fabric', r=(-90, 0, 0), b=0.001)
            with m.at(0, 0.09, -0.06):
                tier(0, 0.2, 0.13, 'oak', '@hull:pink', 11)
                tier(0.125, 0.15, 0.11, 'walnut', 'chalk', 9)
                tier(0.23, 0.1, 0.1, 'oak', '@trim:mint', 7)
            # sandwiches, a jelly, a quiche and a bowl of crisps
            m.cyl(0.13, 0.014, at=(-0.35, 0.09, 0.14), c='chrome', s='metal', seg=22)
            for i in range(4):
                with m.at(-0.35 + 0.05 * C(i * 90), 0.104, 0.14 + 0.05 * Si(i * 90), r=(0, -i * 90, 0)):
                    for k, c in enumerate(('chalk', 'leaf_l', 'chalk')):
                        m.slab([(-0.03, -0.045), (0.05, 0), (-0.03, 0.045)], 0.018, at=(0, k * 0.018, 0), c=c, s='matte', b=0.002)
            m.lathe([(0, 0), (0.1, 0), (0.09, 0.05), (0.06, 0.1), (0.055, 0.13), (0, 0.13)], at=(0.35, 0.105, 0.13), c='tomato', s='gloss', seg=14)
            m.cyl(0.14, 0.014, at=(0.35, 0.09, 0.13), c='chrome', s='metal', seg=22)
            m.cyl(0.12, 0.04, at=(-0.34, 0.09, -0.17), c='oak', seg=22)
            m.cyl(0.105, 0.012, at=(-0.34, 0.122, -0.17), c='mustard', s='matte', seg=22)
            m.lathe([(0, 0), (0.05, 0), (0.12, 0.08), (0.11, 0.08), (0, 0.05)], at=(0.35, 0.09, -0.17), c='sky', seg=22)
            for i in range(9):
                m.ball(0.04, 0.01, 0.03, at=(0.35 + 0.06 * C(i * 137), 0.165 + 0.008 * (i % 3), -0.17 + 0.06 * Si(i * 137)), c='mustard', s='matte', seg=8, rings=4, r=(i * 40, i * 60, 0))
        # --- what is on top depends on how high the top is
        for b, (h, r) in TOPS.items():
            with m.at(0, 0, -0.06 if b == 4 else 0):
                hh = h + 0.02 if b != 4 else 0.435
                if b == 3:
                    hh, r = 0.52, 0.115
                only = f'b=={b}'
                with m.part(f'plain{b}', p, an, f'a<1&{only}' if b < 3 else 'b>9'):
                    m.ball(0.035, at=(0, hh + 0.02, 0), c='tomato', s='gloss', seg=14, rings=10)
                    m.tube([(0, hh + 0.05, 0), (0.012, hh + 0.09, 0), (0.03, hh + 0.12, 0)], 0.004, 'leaf_d', seg=5)
                with m.part(f'a1{b}', p, an, f'a==1&{only}'):
                    for i in range(6):
                        candle(m, r * 0.7 * C(i * 60), hh, r * 0.7 * Si(i * 60), ('tomato', 'petrol', 'mustard')[i % 3])
                with m.part(f'a2{b}', p, an, f'a==2&{only}'):
                    for i in range(5):
                        x, z = r * 0.68 * C(i * 72), r * 0.68 * Si(i * 72)
                        m.cyl(0.006, 0.15, at=(x, hh, z), c='steel', s='metal', seg=5)
                        m.ball(0.02, at=(x, hh + 0.17, z), c='g_white', s='glow', seg=7, rings=5)
                        for k in range(9):
                            w, e = k * 137.5, -60 + k * 16
                            m.tube([(x, hh + 0.17, z), (x + 0.075 * C(w) * C(e), hh + 0.17 + 0.075 * Si(e), z + 0.075 * Si(w) * C(e))], [0.005, 0.0015], 'g_amber', 'glow', seg=4)
                if b > 2:
                    continue
                with m.part(f'a3{b}', p, an, f'a==3&{only}'):
                    # for outdoor use
                    for i, (x, z, c, k) in enumerate(((0, 0, '@trim:tomato', 1.25), (r * 0.62, r * 0.2, 'petrol', 1), (-r * 0.6, r * 0.24, 'mustard', 1), (r * 0.1, -r * 0.62, 'sky', 1), (-0.02, r * 0.66, 'petrol', 0.85))):
                        with m.at(x, hh - 0.02, z, r=(z * 60, 0, -x * 60), s=k):
                            m.cyl(0.006, 0.2, c='oak', s='wood', seg=5)
                            m.cyl(0.032, 0.17, at=(0, 0.13, 0), c=c, s='paper', seg=14)
                            for y in (0.16, 0.24):
                                m.cyl(0.033, 0.018, at=(0, y, 0), c='chalk', s='paper', seg=14, b=0.002)
                            m.cyl(0.042, 0.08, at=(0, 0.3, 0), c='chalk', s='paper', seg=14, top=0.001)
                            m.tube([(0.02, 0.13, 0.01), (0.05, 0.08, 0.03), (0.045, 0.04, 0.05)], 0.004, 'ink', 'matte', seg=4, smooth=2)
                            m.ball(0.012, at=(0.045, 0.035, 0.05), c='g_amber', s='glow', seg=6, rings=5)
                with m.part(f'a4{b}', p, an, f'a==4&{only}'):
                    # the fire service has been told
                    for ring, n in ((0.88, 15), (0.62, 10), (0.36, 6)):
                        for i in range(n):
                            a = i * 360 / n + ring * 70
                            candle(m, r * ring * C(a), hh, r * ring * Si(a), ('@trim:tomato', 'chalk', '@trim:mustard')[i % 3], 0.13)
                    for k in range(b):
                        rr, yy = (0.243, 0.176) if k == 0 else (0.19, 0.3)
                        for i in range(14):
                            candle(m, rr * C(i * 360 / 14), yy, rr * Si(i * 360 / 14), ('@trim:tomato', 'chalk')[i % 2], 0.1)
                    m.text('99', 0.24, at=(0, hh + 0.13, 0.0), c='@trim:tomato', depth=0.05)
                    for x in (-0.07, 0.07):
                        m.cyl(0.01, 0.14, at=(x, hh, 0.025), c='chalk', seg=6)
                        m.ball(0.018, 0.036, 0.018, at=(x, hh + 0.33, 0.025), c='g_amber', s='glow', seg=8, rings=6)
        # --- RECIPE
        with m.part('c2', p, an, 'c>=2&b<3'):
            for i in range(11):
                a = i * 360 / 11 + 8
                with m.at(0.33 * C(a), 0.014, 0.33 * Si(a)):
                    m.lathe([(0, 0), (0.04, 0), (0.045, 0.018), (0.03, 0.034), (0.033, 0.042), (0.016, 0.06), (0, 0.08)], c='chalk', s='gloss', seg=10)
        with m.part('c2w', p, an, 'c>=2&b>=3'):
            for i in range(9):
                a = i * 40 + 8
                with m.at(0.35 * C(a), 0.014, 0.35 * Si(a)):
                    m.lathe([(0, 0), (0.04, 0), (0.045, 0.018), (0.03, 0.034), (0.016, 0.06), (0, 0.08)], c='chalk', s='gloss', seg=10)
        with m.part('c3', p, an, 'c==3'):
            # it is mostly sugar
            for i in range(20):
                a, k = i * 137.5, i % 4
                x, z = 0.285 * C(a), 0.285 * Si(a)
                m.ball(0.024, at=(x, 0.04 + 0.03 * k, z), c=('tomato', '@trim:mustard', 'petrol', 'pink', 'sky')[i % 5], s='gloss', seg=9, rings=6)
            for i, (a, c) in enumerate(((30, 'tomato'), (150, '@trim:mustard'), (265, 'petrol'))):
                x, z = 0.24 * C(a), 0.24 * Si(a)
                m.cyl(0.008, 0.26, at=(x, 0.13, z), c='chalk', seg=6)
                with m.at(x, 0.43, z, r=(90, 90 - a, 0)):
                    m.cyl(0.075, 0.022, at=(0, -0.011, 0), c=c, s='gloss', seg=20, b=0.008)
                    for r_ in (0.028, 0.052):
                        m.ring(r_, 0.007, at=(0, 0.012, 0), c='chalk', s='gloss', seg=16, tseg=4)
        with m.part('c4', p, an, 'c==4'):
            # Accounts, Sales and Whoever Is On Four
            for i, (a, c) in enumerate(((60, '@trim:tomato'), (180, 'petrol'), (300, '@hull:mustard'))):
                x, z = 0.27 * C(a), 0.27 * Si(a)
                m.cyl(0.008, 0.42, at=(x, 0.1, z), c='oak', s='wood', seg=6)
                m.slab([(0, 0), (0.17, 0.0), (0.13, 0.05), (0.17, 0.1), (0, 0.1)], 0.01, at=(x, 0.41, z), c=c, s='fabric', r=(-90, -20, 0), b=0.002)


def cake():
    m = Model('cake')
    p = (0, 0.5, 0)
    Y = 0.52
    # a tea trolley
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.016, 0.62, at=(sx * 0.42, 0.06, sz * 0.27), c='brass', s='metal', seg=9)
            m.cyl(0.055, 0.03, at=(sx * 0.42 - 0.015, 0.055, sz * 0.27), c='rubber', s='matte', seg=16, r=SIDE)
            m.ball(0.022, at=(sx * 0.42, 0.69, sz * 0.27), c='brass', s='metal', seg=9, rings=6)
    for y in (0.17, Y - 0.04):
        m.box(0.88, 0.035, 0.58, at=(0, y, 0), c='walnut', s='wood', b=0.012)
        for sz in (-1, 1):
            m.tube([(-0.42, y + 0.075, sz * 0.27), (0.42, y + 0.075, sz * 0.27)], 0.009, 'brass', 'metal', seg=6)
    m.tube([(-0.42, 0.66, 0.27), (-0.56, 0.72, 0.27), (-0.56, 0.72, -0.27), (-0.42, 0.66, -0.27)], 0.018, 'brass', 'metal', seg=8, smooth=2)
    cakes(m, Y, p, BOB)
    with m.part('forks', (0, 0, 0), STILL, 'c<4'):
        for i in range(5):
            m.lathe([(0, 0), (0.07, 0), (0.095, 0.01), (0.07, 0.007), (0, 0.007)], at=(-0.28, 0.205 + i * 0.011, 0.08), c='chalk', s='gloss', seg=18)
        cup(m, (-0.28, 0.205, -0.14), 0.05, 'petrol')
    # --- RECIPE
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        # preheated since eight
        with m.at(0.12, 0.205, 0.08):
            m.box(0.42, 0.25, 0.42, c='mustard', b=0.02)
            m.box(0.27, 0.16, 0.012, at=(-0.05, 0.035, 0.21), c='ink', b=0.01)
            m.box(0.22, 0.11, 0.008, at=(-0.05, 0.06, 0.218), c='g_amber', s='screen', b=0.004)
            m.tube([(-0.17, 0.21, 0.215), (-0.17, 0.21, 0.245), (0.07, 0.21, 0.245), (0.07, 0.21, 0.215)], 0.009, 'chrome', 'metal', seg=6)
            for i in range(3):
                m.cyl(0.02, 0.02, at=(0.155, 0.055 + i * 0.065, 0.21), c='chalk', seg=12, r=FWD)
        m.tube([(0.36, 0.42, -0.22), (0.36, 0.98, -0.22)], 0.042, 'mustard', 'metal', seg=14)
        for y in (0.56, 0.9):
            m.ring(0.043, 0.01, at=(0.36, y, -0.22), c='brass', s='metal', seg=14, tseg=5)
        for k in range(3):
            m.cyl(0.012, 0.05, at=(0.36 + 0.035 * C(k * 120), 0.97, -0.22 + 0.035 * Si(k * 120)), c='brass', s='metal', seg=6)
        m.lathe([(0, 0.0), (0.085, 0), (0.0, 0.07)], at=(0.36, 1.02, -0.22), c='mustard', s='metal', seg=16)
    with m.part('c2s', (0, 0, 0), STILL, 'c>=2'):
        with m.at(0.38, Y - 0.005, 0.2):
            m.cyl(0.042, 0.2, c='chalk', seg=18)
            m.cyl(0.0435, 0.08, at=(0, 0.06, 0), c='mustard', s='paper', seg=18, b=0.002)
            m.lathe([(0.042, 0.19), (0.02, 0.23), (0.016, 0.29), (0.006, 0.31), (0, 0.31)], c='tomato', seg=14)
    with m.part('c4b', p, BOB, 'c==4'):
        # and one upstairs, for the night porter
        for i in range(3):
            a = i * 120 + 90
            m.cyl(0.013, 0.62, at=(0.3 * C(a), Y, 0.26 * Si(a)), c='brass', s='metal', seg=8)
        with m.at(0, Y + 0.62, 0):
            m.lathe([(0, 0), (0.3, 0), (0.33, 0.014), (0.33, 0.022), (0.3, 0.012), (0, 0.012)], c='brass', s='metal', seg=32)
            m.cyl(0.24, 0.14, at=(0, 0.012, 0), c='walnut', s='matte', seg=30, b=0.02)
            m.lathe([(0, 0), (0.244, 0), (0.256, 0.012), (0.244, 0.034), (0, 0.036)], at=(0, 0.14, 0), c='chalk', s='gloss', seg=30)
            for i in range(9):
                a = i * 40
                m.tube([(0.24 * C(a), 0.155, 0.24 * Si(a)), (0.254 * C(a), 0.14, 0.254 * Si(a)), (0.254 * C(a), 0.11 - 0.02 * (i % 3), 0.254 * Si(a))], [0.016, 0.018, 0.013], 'chalk', 'gloss', seg=6)
                m.ball(0.024, at=(0.18 * C(a), 0.19, 0.18 * Si(a)), c='tomato', s='gloss', seg=9, rings=6)
            m.text('HR', 0.13, at=(0, 0.178, 0.045), c='@trim:petrol', depth=0.01, r=(-90, 0, 0))
    return m


MORE = {'fan': fan, 'tape': tape, 'copier': copier, 'chair': chair, 'cake': cake}
