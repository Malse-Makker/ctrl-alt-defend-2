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
# 34 turns the other way round x, 35 hinges forward on a hit (on an aiming head)
SPINBACK, SLAM = 34, 35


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
        m.cyl(0.062, 0.03, at=(-0.17, 0.605, 0.215), c='@trim:brass', s='metal', seg=18, r=(90, 0, 0))
        m.cyl(0.05, 0.006, at=(-0.17, 0.605, 0.243), c='chalk', s='paper', seg=18, r=(90, 0, 0))
        m.box(0.006, 0.042, 0.006, at=(-0.17, 0.6, 0.25), c='tomato_d', s='matte', b=0.001, r=(0, 0, -38))
        for i, c in enumerate(('mustard', 'chalk', 'petrol')):
            m.cyl(0.022, 0.025, at=(0.02 + i * 0.075, 0.605, 0.215), c=c, s='gloss', seg=12, r=(90, 0, 0))
        # group head and drip tray
        m.cyl(0.062, 0.07, at=(0, 0.445, 0.1), c='chrome', s='metal', seg=16)
        m.cyl(0.075, 0.025, at=(0, 0.425, 0.1), c='ink', seg=16)
        m.tube([(0, 0.437, 0.14), (0, 0.42, 0.3)], [0.016, 0.022], 'walnut', 'wood', seg=8)
        m.box(0.46, 0.03, 0.28, at=(0, 0.07, 0.13), c='chrome', s='metal', b=0.01)
        for i in range(6):
            m.box(0.4, 0.008, 0.016, at=(0, 0.1, 0.03 + i * 0.038), c='ink', s='matte', b=0.003)
    # the pot, filling up
    with m.part('pot', (0, 0.1, 0.11), STILL):
        m.lathe([(0, 0.1), (0.1, 0.1), (0.125, 0.15), (0.12, 0.23), (0.075, 0.3), (0.075, 0.3), (0.08, 0.315), (0, 0.315)], at=(0, 0, 0.11), c='coffee', s='gloss', seg=20)
        m.ring(0.078, 0.012, at=(0, 0.31, 0.11), c='chrome', s='metal', seg=18, tseg=6)
        m.tube([(0.07, 0.3, 0.11), (0.17, 0.29, 0.11), (0.175, 0.19, 0.11), (0.12, 0.16, 0.11)], 0.015, 'ink', 'gloss', seg=7, smooth=3)
    # --- BREWING
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        m.lathe([(0, 0.07), (0.095, 0.07), (0.1, 0.09), (0.1, 0.36), (0.07, 0.42), (0.07, 0.42), (0.06, 0.45), (0, 0.46)], at=(-0.36, 0, 0.1), c='mustard', s='gloss', seg=18)
        m.ring(0.1, 0.01, at=(-0.36, 0.13, 0.1), c='chalk', seg=18, tseg=5)
        m.tube([(-0.36, 0.35, 0.18), (-0.36, 0.33, 0.27), (-0.36, 0.17, 0.27), (-0.36, 0.14, 0.2)], 0.014, 'ink', seg=6, smooth=3)
        m.cyl(0.13, 0.07, at=(-0.36, 0, 0.1), c='soot', seg=18)
    with m.part('a2', (0, 0.6, 0.15), BOB, 'a>=2'):
        for x in (0.13, 0.215):
            m.cyl(0.024, 0.16, at=(x, 0.68, 0.12), c='chrome', s='metal', seg=10)
            m.tube([(x, 0.83, 0.12), (x, 0.86, 0.26), (x, 0.82, 0.36)], [0.013, 0.013, 0.02], 'chrome', 'metal', seg=7, smooth=3)
            m.ball(0.03, at=(x, 0.815, 0.375), c='tomato_d', seg=10, rings=6)
    with m.part('a3', (0, 0.7, 0), BOB, 'a==3'):
        m.lathe([(0, 0.73), (0.09, 0.73), (0.17, 0.92), (0.17, 0.98), (0.17, 0.98), (0, 1.0)], at=(-0.1, 0, -0.08), c='coffee', s='gloss', seg=20)
        m.cyl(0.18, 0.035, at=(-0.1, 0.97, -0.08), c='@trim:brass', s='metal', seg=20)
        m.ball(0.03, at=(-0.1, 1.02, -0.08), c='ink', seg=10, rings=6)
        for i, (x, y, z) in enumerate([(0.12, 0.73, -0.16), (0.21, 0.73, -0.16), (0.165, 0.73, -0.08), (0.145, 0.79, -0.13)]):
            cup(m, (x, y, z), 0.045, ('chalk', 'petrol', 'mustard', 'chalk')[i])
    with m.part('a4', (0, 0.7, 0), BOB, 'a==4'):
        m.lathe([(0, 0.72), (0.2, 0.72), (0.23, 0.76), (0.23, 0.98), (0.2, 1.08), (0.1, 1.15), (0.03, 1.17), (0.03, 1.17), (0.03, 1.2), (0, 1.2)], at=(-0.03, 0, -0.06), c='brass', s='metal', seg=26)
        for y in (0.78, 0.96):
            m.ring(0.232, 0.014, at=(-0.03, y, -0.06), c='@trim:tomato', seg=26, tseg=6)
        m.ball(0.045, at=(-0.03, 1.235, -0.06), c='@trim:tomato', seg=12, rings=8)
        for sx in (-1, 1):
            m.slab([(0, 0), (sx * 0.14, 0.05), (sx * 0.2, 0.16), (sx * 0.1, 0.11), (sx * 0.03, 0.12)], 0.02, at=(-0.03, 1.2, -0.05), c='brass', s='metal', r=(-90, 0, 0), b=0.004)
        for x in (-0.3, 0.24):
            m.tube([(x, 0.6, -0.02), (x * 1.12, 0.8, -0.04), (x * 0.75, 0.93, -0.05)], 0.018, 'brass', 'metal', seg=7, smooth=4)
    # --- EXPENSE CLAIM
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        m.pad(0.22, 0.12, 0.17, at=(0.38, 0, 0.17), c='petrol', b=0.02, n=2)
        m.box(0.225, 0.012, 0.175, at=(0.38, 0.085, 0.17), c='ink', b=0.004)
        m.tube([(0.33, 0.12, 0.17), (0.34, 0.165, 0.17), (0.42, 0.165, 0.17), (0.43, 0.12, 0.17)], 0.01, 'brass', 'metal', seg=6, smooth=2)
        m.cyl(0.016, 0.012, at=(0.38, 0.055, 0.255), c='brass', s='metal', seg=8, r=(90, 0, 0))
    with m.part('b2', (0.36, 0, -0.08), SWAY, 'b>=2'):
        m.cyl(0.075, 0.025, at=(0.37, 0, -0.1), c='ink', seg=14)
        m.cyl(0.007, 0.42, at=(0.37, 0.02, -0.1), c='chrome', s='metal', seg=6)
        for i in range(7):
            m.box(0.11, 0.008, 0.15, at=(0.37, 0.07 + i * 0.04, -0.1), c=('chalk', 'pink', 'paper', 'mint')[i % 4], s='paper', b=0.002, r=(4 - i, i * 33, 5 - i * 1.5))
    with m.part('b3', (0, 0.72, 0), SWAY, 'b==3'):
        with m.at(0, 0.74, -0.04, r=(-10, 0, 4)):
            m.pad(0.46, 0.3, 0.03, c='brass', s='metal', b=0.03, n=2)
            m.box(0.465, 0.05, 0.034, at=(0, 0.2, 0), c='ink', s='gloss', b=0.004)
            m.box(0.08, 0.06, 0.036, at=(-0.14, 0.11, 0), c='chrome', s='metal', b=0.01)
            m.text('CORPORATE', 0.05, at=(0.02, 0.045, 0.017), c='walnut_d', depth=0.008)
    with m.part('b4', (0, 0.72, 0), STILL, 'b==4'):
        m.lathe([(0, 0.72), (0.27, 0.72), (0.25, 0.77), (0.15, 0.84), (0, 0.87)], at=(0, 0, -0.03), c='mustard', s='matte', seg=20)
        m.ring(0.265, 0.02, at=(0, 0.735, -0.03), c='sky', seg=24, tseg=6)
        m.tube([(-0.07, 0.82, -0.05), (-0.05, 0.98, -0.05), (0.02, 1.13, -0.05), (0.06, 1.2, -0.04)], [0.03, 0.024, 0.02], 'walnut', 'wood', seg=8, smooth=3)
        for a in range(0, 360, 60):
            x, z = math.cos(math.radians(a)), math.sin(math.radians(a))
            m.tube([(0.06, 1.2, -0.04), (0.06 + x * 0.11, 1.25, -0.04 + z * 0.11), (0.06 + x * 0.21, 1.17, -0.04 + z * 0.21)], [0.012, 0.036, 0.006], 'leaf', 'leaf', seg=6, smooth=3, flat=0.35)
        m.pad(0.15, 0.13, 0.12, at=(0.13, 0.8, 0.06), c='steel', s='metal', b=0.02, n=2)
        m.cyl(0.035, 0.015, at=(0.13, 0.865, 0.12), c='brass', s='metal', seg=12, r=(90, 0, 0))
    # --- VENDING
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        m.lathe([(0, 0.0), (0.075, 0.0), (0.085, 0.02), (0.085, 0.13), (0.065, 0.16), (0.065, 0.16), (0.072, 0.18), (0.06, 0.18), (0, 0.15)], at=(-0.2, 0.73, 0.06), c='mint', s='gloss', seg=16)
        for i, (x, z, a) in enumerate([(0, 0, 0), (0.03, 0.01, 50), (-0.03, 0.015, -40)]):
            m.cyl(0.026, 0.008, at=(-0.2 + x, 0.9 + i * 0.012, 0.06 + z), c='brass', s='metal', seg=10, r=(60, a, 0))
        m.box(0.09, 0.045, 0.006, at=(-0.2, 0.775, 0.146), c='chalk', s='paper', b=0.002)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        m.box(0.05, 0.5, 0.22, at=(0.32, 0.1, -0.1), c='walnut', s='wood', b=0.012)
        for i in range(3):
            for j in range(2):
                m.box(0.014, 0.11, 0.075, at=(0.35, 0.14 + i * 0.15, -0.15 + j * 0.1), c=('mustard', 'pink', 'chalk')[(i + j) % 3], s='paper', b=0.003)
                m.cyl(0.016, 0.006, at=(0.357, 0.2 + i * 0.15, -0.15 + j * 0.1), c='tomato', s='matte', seg=8, r=(0, 0, -90))
    for show, big in (('c==3', False), ('c==4', True)):
        with m.part('parasol' + ('4' if big else '3'), (0, 0.72, 0), SPINY if not big else STILL, show):
            m.cyl(0.018, 0.62, at=(0.02, 0.72, -0.05), c='chrome', s='metal', seg=8)
            k = 0.42 if not big else 0.34
            for i in range(12):
                a0, a1 = i * 30, i * 30 + 30
                m.lathe([(k, 0), (k * 0.99, 0.02), (k * 0.6, 0.14), (0.02, 0.2)], at=(0.02, 1.2, -0.05), c='chalk' if i % 2 else '@trim:tomato', s='fabric', seg=2, arc=(a0, a1))
                m.lathe([(0.02, 0.19), (k * 0.6, 0.13), (k * 0.98, 0.012), (k, 0)], at=(0.02, 1.2, -0.05), c='chalk' if i % 2 else '@trim:tomato', s='fabric', seg=2, arc=(a0, a1))
            m.ball(0.028, at=(0.02, 1.41, -0.05), c='brass', s='metal', seg=10, rings=6)
    with m.part('c3w', (0, 0, 0), STILL, 'c>=3'):
        for x in (-0.33, 0.33):
            m.ring(0.15, 0.018, at=(x, 0.15, -0.18), c='ink', seg=20, tseg=6, r=(0, 0, 90))
            for a in range(0, 180, 45):
                m.box(0.012, 0.28, 0.012, at=(x, 0.01, -0.18), c='brass', s='metal', b=0.003) if a == 0 else m.tube([(x, 0.15 + 0.14 * math.sin(math.radians(a + d)), -0.18 + 0.14 * math.cos(math.radians(a + d))) for d in (0, 180)], 0.007, 'brass', 'metal', seg=4, caps=False)
    with m.part('c4', (0, 0.7, 0), BOB, 'c==4'):
        # a neon cup on a pole: the franchise sign
        with m.at(0.02, 0.86, 0.2):
            m.pad(0.4, 0.34, 0.05, c='ink', b=0.04, n=2)
            m.tube([(-0.11, 0.24, 0.035), (-0.09, 0.09, 0.035), (0.05, 0.09, 0.035), (0.07, 0.24, 0.035)], 0.011, 'g_amber', 'glow', seg=6, closed=True)
            m.tube([(0.07, 0.21, 0.035), (0.14, 0.2, 0.035), (0.13, 0.13, 0.035), (0.06, 0.125, 0.035)], 0.01, 'g_amber', 'glow', seg=6, smooth=2)
            for x in (-0.05, 0.01):
                m.tube([(x, 0.265, 0.035), (x + 0.02, 0.285, 0.035), (x, 0.31, 0.035)], 0.007, 'g_red', 'glow', seg=5, smooth=2)
    return m


def cup(m, at, r=0.05, c='chalk'):
    x, y, z = at
    m.lathe([(0, 0), (r * 0.6, 0), (r * 0.65, 0.004), (r, r * 1.25), (r, r * 1.25), (r * 0.88, r * 1.25), (r * 0.8, r * 1.1), (0, r * 1.1)], at=at, c=c, s='gloss', seg=12)
    m.tube([(x + r * 0.85, y + r * 1.0, z), (x + r * 1.5, y + r * 0.95, z), (x + r * 1.4, y + r * 0.45, z), (x + r * 0.75, y + r * 0.35, z)], r * 0.13, c, 'gloss', seg=5, smooth=2)


# ------------------------------------------------------------------ Auto-Reply
def autoreply():
    m = Model('autoreply')
    piv = (0, 0.4, 0)
    foot(m)
    m.cyl(0.07, 0.34, at=(0, 0.05, 0), c='chrome', s='metal', seg=16, top=0.055)
    m.lathe([(0.14, 0.05), (0.1, 0.075), (0.072, 0.13)], c='soot', seg=20)
    with m.part('head', piv, AIM):
        m.cyl(0.13, 0.045, at=(0, 0.375, 0), c='soot', seg=20)
    with m.part('case', piv, KICK):
        m.pad(0.64, 0.5, 0.42, at=(0, 0.42, 0.01), c='@hull:putty', b=0.085, n=3)
        m.pad(0.46, 0.38, 0.24, at=(0, 0.47, -0.24), c='@hull:putty', b=0.08, n=3)
        m.pad(0.56, 0.35, 0.04, at=(0, 0.55, 0.2), c='soot', b=0.018, n=2)
        screen(m, 0.42, 0.255, (0, 0.6, 0.215))
        # the mouth: where the replies come out
        m.pad(0.4, 0.07, 0.05, at=(0, 0.452, 0.205), c='@trim:cobalt', b=0.02, n=2)
        m.box(0.3, 0.02, 0.02, at=(0, 0.477, 0.228), c='ink', s='matte', b=0.004)
        for i in range(2):
            m.cyl(0.02, 0.02, at=(0.245, 0.7 - i * 0.065, 0.235), c='chrome' if i else '@trim:cobalt', s='metal' if i else 'gloss', seg=12, r=(90, 0, 0))
        for i in range(6):
            m.box(0.3, 0.012, 0.014, at=(0, 0.905 + 0.0 * i, -0.09 + i * 0.03), c='putty_d', s='matte', b=0.004)
        for i in range(5):
            m.box(0.006, 0.16, 0.016, at=(0.321, 0.6, -0.1 + i * 0.035), c='putty_d', s='matte', b=0.002)
            m.box(0.006, 0.16, 0.016, at=(-0.321, 0.6, -0.1 + i * 0.035), c='putty_d', s='matte', b=0.002)
    with m.part('mail', piv, A_POP):
        envelope(m, 0.25, 0.13, at=(0, 0.472, 0.19), r=(82, 0, 0))
    # --- TEMPLATES
    with m.part('a1', piv, KICK, 'a>=1'):
        # rubber stamp on its pad
        m.box(0.14, 0.03, 0.12, at=(-0.2, 0.915, 0.08), c='ink', b=0.008)
        m.box(0.1, 0.035, 0.07, at=(-0.2, 0.942, 0.08), c='tomato', s='matte', b=0.008)
        m.lathe([(0, 0.97), (0.022, 0.97), (0.016, 1.0), (0.034, 1.045), (0.02, 1.08), (0, 1.085)], at=(-0.2, 0, 0.08), c='walnut', s='wood', seg=12)
    with m.part('a2', piv, KICK, 'a>=2'):
        # a franking machine bolted to the side, with its own mouth
        m.pad(0.15, 0.3, 0.28, at=(-0.385, 0.45, 0.06), c='tomato', b=0.035, n=2)
        m.box(0.1, 0.018, 0.02, at=(-0.385, 0.52, 0.2), c='ink', s='matte', b=0.004)
        m.cyl(0.07, 0.03, at=(-0.46, 0.64, 0.05), c='brass', s='metal', seg=16, r=(0, 0, 90))
        m.tube([(-0.49, 0.64, 0.05), (-0.5, 0.7, 0.05), (-0.54, 0.7, 0.05)], 0.01, 'ink', seg=5)
    with m.part('a2m', piv, A_POP, 'a>=2'):
        envelope(m, 0.09, 0.1, 'pink', at=(-0.385, 0.525, 0.18), r=(82, 0, 0))
    with m.part('a3', (0, 0.93, 0), A_BOB, 'a==3'):
        # OUT OF OFFICE, with sunglasses on
        for x in (-0.1, 0.16):
            m.cyl(0.012, 0.1, at=(x, 0.9, -0.05), c='chrome', s='metal', seg=6)
        m.pad(0.5, 0.21, 0.07, at=(0.03, 0.98, -0.05), c='@trim:tomato', b=0.03, n=2)
        m.pad(0.44, 0.15, 0.03, at=(0.03, 1.01, -0.02), c='g_warm', s='lamp', b=0.014, n=2)
        m.text('OUT', 0.15, at=(0.03, 1.035, 0.0), c='ink', depth=0.012)
    with m.part('a3g', piv, KICK, 'a==3'):
        for sx in (-1, 1):
            m.pad(0.19, 0.13, 0.03, at=(sx * 0.115, 0.68, 0.262), c='ink', s='gloss', b=0.05, n=3, r=(0, 0, sx * -4))
        m.box(0.46, 0.022, 0.025, at=(0, 0.785, 0.262), c='ink', b=0.008)
    with m.part('a4', (0, 0.92, -0.03), A_SPINY, 'a==4'):
        m.lathe([(0, 0.91), (0.15, 0.91), (0.15, 0.94), (0.05, 0.965), (0.035, 1.0), (0, 1.0)], at=(0, 0, -0.03), c='@trim:walnut', s='wood', seg=20)
        m.ring(0.125, 0.042, at=(0, 1.19, -0.03), c='brass', s='metal', seg=28, tseg=10, r=(90, 0, 0), sq=(0.82, 1.35))
        for sx in (-1, 1):
            for i in range(5):
                a = math.radians(-50 + i * 30)
                m.ball(0.02, 0.05, 0.012, at=(sx * 0.2 * math.cos(a), 1.16 + 0.19 * math.sin(a), -0.03), c='brass', s='metal', seg=6, rings=5, r=(0, 0, sx * (-28 + i * 26)))
    # --- RULES
    with m.part('b1', piv, KICK, 'b>=1'):
        m.box(0.52, 0.045, 0.2, at=(0, 0.395, 0.33), c='@hull:putty', b=0.015, r=(10, 0, 0))
        keys(m, 8, 3, 0.47, 0.16, (0, 0.432, 0.335), (10, 0, 0), ['chalk', 'chalk', 'sky_d', 'chalk', 'mustard', 'chalk', 'tomato'])
    for i, z in enumerate((0.1, -0.12)):
        with m.part('b2' + 'xy'[i], (0.36, 0.72 - i * 0.14, z), A_SPINX, 'b>=2'):
            m.cyl(0.11, 0.03, at=(0.345, 0.72 - i * 0.14, z), c='petrol', seg=18, r=(0, 0, -90))
            m.cyl(0.035, 0.045, at=(0.345, 0.72 - i * 0.14, z), c='chrome', s='metal', seg=10, r=(0, 0, -90))
            for a in range(0, 360, 120):
                m.cyl(0.024, 0.036, at=(0.345, 0.72 - i * 0.14 + 0.065 * math.sin(math.radians(a)), z + 0.065 * math.cos(math.radians(a))), c='ink', s='matte', seg=8, r=(0, 0, -90))
    with m.part('b3', piv, KICK, 'b==3'):
        m.cyl(0.03, 0.08, at=(0.02, 0.89, -0.05), c='chrome', s='metal', seg=10)
        m.pad(0.4, 0.29, 0.27, at=(0.02, 0.95, -0.03), c='@trim:petrol', b=0.06, n=3)
        screen(m, 0.27, 0.15, (0.02, 1.045, 0.09), c='g_amber')
        m.box(0.2, 0.016, 0.016, at=(0.02, 0.985, 0.103), c='ink', s='matte', b=0.004)
    with m.part('b4', piv, KICK, 'b==4'):
        m.cyl(0.035, 0.5, at=(0, 0.89, -0.08), c='chrome', s='metal', seg=10)
        for x, y, ry, c in ((-0.2, 0.93, 14, 'g_amber'), (0.2, 0.93, -14, 'g_screen'), (0, 1.17, 0, 'g_blue')):
            with m.at(x, y, -0.03, r=(0, ry, 0)):
                m.pad(0.35, 0.25, 0.24, c='@hull:petrol', b=0.05, n=2)
                screen(m, 0.24, 0.14, (0, 0.06, 0.108), c=c)
    # --- READ RECEIPTS
    with m.part('c1', piv, KICK, 'c>=1'):
        m.ball(0.035, at=(0.16, 0.92, -0.13), c='ink', seg=10, rings=6)
        for dx in (-0.09, 0.13):
            m.tube([(0.16, 0.93, -0.13), (0.16 + dx, 1.22, -0.16)], 0.008, 'chrome', 'metal', seg=5)
            m.ball(0.018, at=(0.16 + dx, 1.22, -0.16), c='tomato', seg=8, rings=5)
    with m.part('c2', (0.33, 0.98, -0.02), A_SPINY, 'c>=2'):
        m.tube([(0.3, 0.7, -0.02), (0.36, 0.78, -0.02), (0.36, 0.95, -0.02)], 0.016, 'chrome', 'metal', seg=6, smooth=2)
        with m.at(0.36, 1.0, -0.02, r=(70, 0, 0)):
            m.lathe([(0, 0.0), (0.06, 0.012), (0.115, 0.05), (0.125, 0.07), (0.125, 0.07), (0.11, 0.066), (0.05, 0.03), (0, 0.022)], c='chalk', seg=20)
            m.cyl(0.008, 0.1, at=(0, 0.01, 0), c='chrome', s='metal', seg=6)
            m.ball(0.022, at=(0, 0.115, 0), c='g_red', s='glow', seg=8, rings=6)
    with m.part('c3', (0, 0.92, 0), A_BOB, 'c==3'):
        # the red phone: straight to the manager
        m.pad(0.34, 0.12, 0.26, at=(-0.03, 0.91, 0.0), c='@trim:tomato', b=0.05, n=3)
        m.cyl(0.075, 0.03, at=(-0.03, 1.02, 0.05), c='chalk', seg=18, r=(18, 0, 0))
        m.tube([(-0.17, 1.1, -0.05), (-0.1, 1.135, -0.05), (0.04, 1.135, -0.05), (0.11, 1.1, -0.05)], 0.028, '@trim:tomato', seg=8, smooth=2)
        for x in (-0.18, 0.12):
            m.ball(0.052, 0.045, 0.052, at=(x, 1.08, -0.05), c='@trim:tomato', seg=12, rings=8)
        m.cyl(0.03, 0.06, at=(-0.03, 1.15, -0.05), c='g_red', s='glow', seg=10)
    with m.part('c4', (0, 0.92, -0.02), A_BOB, 'c==4'):
        # scales on a plinth, and a wax seal where the mouth was
        m.box(0.3, 0.05, 0.2, at=(0, 0.91, -0.02), c='@trim:walnut', s='wood', b=0.015)
        m.lathe([(0, 0.96), (0.055, 0.96), (0.02, 1.0), (0.016, 1.32), (0.03, 1.35), (0, 1.38)], at=(0, 0, -0.02), c='brass', s='metal', seg=12)
        m.tube([(-0.27, 1.27, -0.02), (0, 1.325, -0.02), (0.27, 1.27, -0.02)], 0.013, 'brass', 'metal', seg=6, smooth=4)
        for sx in (-1, 1):
            for dz in (-0.06, 0.06):
                m.tube([(sx * 0.27, 1.27, -0.02), (sx * 0.27, 1.09, -0.02 + dz)], 0.004, 'brass', 'metal', seg=4, caps=False)
            m.lathe([(0, 1.05), (0.06, 1.06), (0.1, 1.1), (0.1, 1.1), (0.05, 1.075), (0, 1.07)], at=(sx * 0.27, 0, -0.02), c='brass', s='metal', seg=16)
    with m.part('c4s', piv, KICK, 'c==4'):
        m.cyl(0.075, 0.03, at=(0.2, 0.485, 0.225), c='tomato_d', seg=14, r=(90, 0, 0), b=0.012)
        m.cyl(0.05, 0.012, at=(0.2, 0.485, 0.253), c='tomato', seg=14, r=(90, 0, 0))
        for dx in (-0.03, 0.035):
            m.slab([(-0.022, 0), (0.022, 0), (0.026, -0.13), (0, -0.11), (-0.026, -0.13)], 0.008, at=(0.2 + dx, 0.45, 0.225), c='tomato', s='fabric', r=(90, 0, dx * 260), b=0.002)
    return m


from towers2 import MORE as _second  # noqa: E402  (they borrow the helpers above)
from towers3 import MORE as _third  # noqa: E402

TOWERS = {'coffee': coffee, 'autoreply': autoreply, **_second, **_third}
