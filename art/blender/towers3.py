"""The other towers, second half: Keyboard Smash, Office Chair, Reply All, Delegation,
Pomodoro Timer and Motivational Poster. Same rules as towers.py."""
import math
from kit import Model, mix
from towers import STILL, AIM, KICK, SPINY, SPINZ, BOB, POP, SWAY, SPINX, A_SPINY, A_SPINZ, A_BOB, A_POP, A_SPINX, SPINBACK, SLAM, foot, keys, screen, envelope
from towers2 import C, Si, FWD, SIDE, knob, horn, gear, bolt


# ------------------------------------------------------------------ Keyboard Smash
def keyboardsmash():
    m = Model('keyboardsmash')
    foot(m, 0.36, 0.07)
    p = (0, 0.3, -0.14)
    with m.part('base', p, AIM):
        m.pad(0.46, 0.16, 0.34, at=(0, 0.06, -0.12), c='soot', b=0.04, n=2)
        for sx in (-1, 1):
            m.box(0.05, 0.26, 0.16, at=(sx * 0.2, 0.14, -0.14), c='@trim:brass', s='metal', b=0.015, taper=(1, 0.55))
            m.cyl(0.05, 0.035, at=(sx * 0.215, 0.3, -0.14), c='chrome', s='metal', seg=14, r=(0, 0, -sx * 90))
        # the spring that does the work
        m.tube([(-0.1 + i * 0.0058, 0.3 + 0.055 * C(i * 45), -0.14 + 0.055 * Si(i * 45)) for i in range(35)], 0.012, 'mustard', seg=5)
    with m.part('arm', p, SLAM):
        for sx in (-1, 1):
            m.tube([(sx * 0.15, 0.3, -0.14), (sx * 0.15, 0.62, -0.26)], 0.024, 'chrome', 'metal', seg=8)
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            # a keyboard the size of a door mat, keys to the front
            m.pad(0.94, 0.1, 0.62, at=(0, -0.05, -0.16), c='@hull:putty', b=0.04, n=2)
            m.box(0.86, 0.02, 0.5, at=(0, 0.035, -0.13), c='putty_d', s='matte', b=0.008)
            keys(m, 10, 4, 0.82, 0.36, (0, 0.05, -0.17), None, ['chalk', 'chalk', 'bone', 'chalk', 'chalk', 'tomato', 'chalk', 'petrol'], h=0.05)
            m.box(0.4, 0.045, 0.075, at=(0, 0.05, 0.065), c='chalk', b=0.01, taper=(0.94, 0.8))
            for sx in (-1, 1):
                m.box(0.12, 0.045, 0.075, at=(sx * 0.32, 0.05, 0.065), c='@trim:mustard', b=0.01, taper=(0.86, 0.8))
            m.tube([(0.3, 0.0, -0.46), (0.36, -0.02, -0.56), (0.46, -0.06, -0.5), (0.5, -0.1, -0.3)], 0.016, 'ink', 'matte', seg=6, smooth=4)
    # --- SLAM
    with m.part('a1', p, SLAM, 'a>=1'):
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            for i in range(5):
                m.box(0.068, 0.085, 0.072, at=(-0.369 + i * 0.082, 0.05, -0.305), c=('tomato', 'mustard')[i % 2], b=0.012, taper=(0.8, 0.8))
    with m.part('a2', p, SLAM, 'a>=2'):
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            for sx in (-1, 1):
                m.box(0.05, 0.13, 0.66, at=(sx * 0.48, -0.065, -0.16), c='tomato', s='metal', b=0.012)
                for k in range(3):
                    bolt(m, (sx * 0.508, 0.0, -0.36 + k * 0.2), 0.02, (0, 0, -sx * 90), 'chrome')
    with m.part('a3', p, SLAM, 'a==3'):
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            for x, t, w in ((-0.2, 'CTRL', 0.34), (0.2, 'Z', 0.24)):
                m.pad(w, 0.11, 0.25, at=(x, 0.09, -0.17), c='@trim:tomato', b=0.035, n=2)
                m.text(t, 0.11 if w > 0.3 else 0.16, at=(x, 0.202, -0.13), c='chalk', r=(-90, 0, 0), depth=0.01)
    with m.part('a4', p, SLAM, 'a==4'):
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            # helmet and horns
            with m.at(0, 0.02, -0.5, r=(-70, 0, 0)):
                m.ball(0.21, 0.22, 0.2, c='steel', s='metal', seg=22, rings=8, cut=(0, 92))
                m.ring(0.21, 0.022, c='brass', s='metal', seg=22, tseg=6)
                m.box(0.045, 0.22, 0.03, at=(0, -0.05, 0.195), c='brass', s='metal', b=0.008)
                m.tube([(0, 0.21, -0.15), (0, 0.23, 0), (0, 0.17, 0.14)], 0.02, 'brass', 'metal', seg=6, smooth=3)
                for sx in (-1, 1):
                    m.tube([(sx * 0.18, 0.08, 0), (sx * 0.32, 0.1, 0), (sx * 0.4, 0.22, 0), (sx * 0.38, 0.35, 0)], [0.055, 0.045, 0.03, 0.006], 'chalk', 'gloss', seg=10, smooth=4)
            m.lathe([(0, 0.0), (0.2, 0.0), (0.21, 0.02), (0.17, 0.05), (0.06, 0.09), (0.05, 0.12), (0, 0.13)], at=(0, 0.09, -0.12), c='@trim:tomato', s='metal', seg=26)
            m.ring(0.19, 0.016, at=(0, 0.11, -0.12), c='brass', s='metal', seg=26, tseg=6)
    # --- CAPS LOCK
    with m.part('b1', p, AIM, 'b>=1'):
        m.pad(0.6, 0.09, 0.15, at=(0, 0.06, 0.27), c='petrol', s='fabric', b=0.04, n=3)
    with m.part('b2', p, SLAM, 'b>=2'):
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            for sx in (-1, 1):
                with m.at(sx * 0.53, 0.0, -0.15, r=(0, sx * -14, sx * -16)):
                    m.pad(0.2, 0.07, 0.42, at=(sx * 0.05, -0.02, 0), c='petrol', b=0.03, n=2)
                    keys(m, 2, 4, 0.15, 0.34, (sx * 0.05, 0.05, 0), None, ['chalk', 'sky'], h=0.035)
    with m.part('b3', p, SLAM, 'b==3'):
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            for i in range(9):
                for j in range(3):
                    m.cyl(0.036, 0.15, at=(-0.34 + i * 0.085, 0.09, -0.3 + j * 0.095), c='@trim:chrome' if (i + j) % 3 == 0 else 'chrome', s='metal', seg=8, top=0.002)
    with m.part('b4', (0, 0, 0), STILL, 'b==4'):
        for sx in (-1, 1):
            m.box(0.15, 1.12, 0.34, at=(sx * 0.53, 0, -0.26), c='@hull:petrol', b=0.02)
            for k in range(7):
                m.box(0.118, 0.1, 0.02, at=(sx * 0.53, 0.09 + k * 0.142, -0.085), c='ink', b=0.006)
                m.ball(0.014, at=(sx * 0.53 - 0.03, 0.14 + k * 0.142, -0.072), c=('g_screen', 'g_amber', 'g_screen')[k % 3], s='glow', seg=8, rings=5)
                m.ball(0.014, at=(sx * 0.53 + 0.02, 0.14 + k * 0.142, -0.072), c='g_blue', s='glow', seg=8, rings=5)
    # --- SHORTCUTS
    with m.part('c1', p, AIM, 'c>=1'):
        with m.at(-0.36, 0.05, 0.14, r=(0, 24, 0)):
            m.pad(0.19, 0.07, 0.24, c='walnut', s='wood', b=0.02, n=2)
            keys(m, 2, 3, 0.15, 0.2, (0, 0.07, 0), (8, 0, 0), ['mustard', 'tomato', 'chalk'], h=0.04)
    for k, (y, z, r, an) in enumerate(((0.26, -0.18, 0.13, A_SPINX), (0.44, -0.3, 0.09, A_SPINX))):
        with m.part('c2' + 'xy'[k], (0.29, y, z), an, 'c>=2'):
            gear(m, r, (0.275, y, z), SIDE, ('brass', 'chrome')[k], 10 - k * 2)
    with m.part('c3', p, AIM, 'c==3'):
        m.box(0.6, 0.05, 0.06, at=(0, 0.5, -0.5), c='soot', b=0.01)
        for sx in (-1, 1):
            m.tube([(sx * 0.2, 0.2, -0.24), (sx * 0.26, 0.5, -0.48)], 0.022, 'chrome', 'metal', seg=7)
    with m.part('c3k', (0, 0.52, -0.48), 36, 'c==3'):
        with m.at(0, 0.55, -0.47, r=(76, 0, 0)):
            m.pad(0.84, 0.09, 0.46, at=(0, -0.05, -0.36), c='@trim:mustard', b=0.035, n=2)
            keys(m, 9, 3, 0.74, 0.32, (0, 0.04, -0.37), None, ['chalk', 'bone', 'chalk', 'ink', 'chalk'], h=0.045)
    with m.part('c4', p, SLAM, 'c==4'):
        with m.at(0, 0.5, -0.24, r=(70, 0, 0)):
            m.box(0.72, 0.1, 0.5, at=(0, 0.08, -0.16), c='mustard_d', b=0.03)
            m.box(0.66, 0.15, 0.44, at=(0, 0.13, -0.16), c='@trim:mustard', b=0.05, taper=(0.82, 0.78))
            m.text('ANY', 0.24, at=(0, 0.282, -0.08), c='ink', r=(-90, 0, 0), depth=0.012)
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
    m.pad(0.5, 0.13, 0.5, at=(0, 0.41, 0.02), c='@hull:petrol', s='fabric', b=0.06, n=4, puff=0.02)
    m.tube([(0, 0.38, -0.12), (0, 0.4, -0.29), (0, 0.52, -0.33), (0, 0.66, -0.31)], 0.024, 'chrome', 'metal', seg=8, smooth=4)
    base_back = 'a<3&c<4'
    with m.part('back', (0, 0.5, -0.27), BOB, base_back):
        m.pad(0.48, 0.42, 0.11, at=(0, 0.58, -0.26), c='@hull:petrol', s='fabric', b=0.055, n=4, r=(-8, 0, 0))
        m.pad(0.44, 0.38, 0.03, at=(0, 0.6, -0.325), c='walnut', s='wood', b=0.05, n=3, r=(-8, 0, 0))
        for sx in (-1, 0, 1):
            m.ball(0.016, 0.016, 0.01, at=(sx * 0.13, 0.8, -0.232), c='@trim:brass', s='metal', seg=8, rings=5)
    # --- RAMMING
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        m.tube([(0.066 * C(i * 40), 0.2 + i * 0.0048, 0.066 * Si(i * 40)) for i in range(36)], 0.012, 'tomato', seg=5)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        for sx in (-1, 1):
            m.tube([(sx * 0.22, 0.42, -0.06), (sx * 0.3, 0.46, -0.06), (sx * 0.31, 0.66, -0.06)], 0.02, 'chrome', 'metal', seg=7, smooth=3)
            m.pad(0.09, 0.05, 0.34, at=(sx * 0.31, 0.66, 0.02), c='tomato', b=0.025, n=2)
    with m.part('a3', (0, 0.5, -0.27), BOB, 'a==3'):
        with m.at(0, 0.5, -0.26, r=(-9, 0, 0)):
            m.pad(0.58, 0.82, 0.16, c='@trim:walnut_d', s='gloss', b=0.075, n=4)
            for j in range(4):
                for i in range(3):
                    m.ball(0.019, 0.019, 0.012, at=(-0.16 + i * 0.16, 0.2 + j * 0.16, 0.08), c='brass', s='metal', seg=8, rings=5)
            m.pad(0.4, 0.17, 0.12, at=(0, 0.72, 0.05), c='@trim:walnut_d', s='gloss', b=0.055, n=3)
    with m.part('a4', (0, 0.5, -0.27), BOB, 'a==4'):
        with m.at(0, 0.48, -0.25, r=(-14, 0, 0)):
            m.slab([(-0.24, 0), (0.24, 0), (0.33, 0.24), (0.25, 0.5), (0.2, 0.86), (0.11, 0.94), (-0.11, 0.94), (-0.2, 0.86), (-0.25, 0.5), (-0.33, 0.24)], 0.13, at=(0, 0, 0.06), c='ink', r=(-90, 0, 0), b=0.04)
            m.slab([(-0.09, 0), (0.09, 0), (0.09, 0.9), (-0.09, 0.9)], 0.02, at=(0, 0.01, 0.075), c='@hull:tomato', r=(-90, 0, 0), b=0.006)
            for sx in (-1, 1):
                m.pad(0.07, 0.4, 0.1, at=(sx * 0.27, 0.1, 0.08), c='@trim:tomato', b=0.03, n=2)
            m.text('07', 0.16, at=(0, 0.62, 0.1), c='chalk', depth=0.01)
        for sx in (-1, 1):
            m.lathe([(0.045, 0), (0.05, 0.01), (0.055, 0.24), (0.055, 0.24), (0.04, 0.23), (0, 0.16)], at=(sx * 0.13, 0.3, -0.2), c='chrome', s='metal', seg=14, r=(-100, 0, 0))
            m.ball(0.036, 0.036, 0.06, at=(sx * 0.13, 0.27, -0.43), c='g_amber', s='glow', seg=10, rings=7)
        m.box(0.66, 0.025, 0.16, at=(0, 1.32, -0.55), c='@trim:tomato', b=0.008, r=(-12, 0, 0))
        for sx in (-1, 1):
            m.box(0.02, 0.2, 0.05, at=(sx * 0.13, 1.15, -0.5), c='chrome', s='metal', b=0.005, r=(-14, 0, 0))
    # --- ROLLING
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        for i in range(5):
            a = i * 72 + 36
            m.ball(0.075, 0.05, 0.075, at=(0.32 * Si(a), 0.09, 0.32 * C(a)), c='petrol', seg=12, rings=6, cut=(0, 90))
    with m.part('b2', (0, 0.05, 0), SPINY, 'b>=2'):
        m.cyl(0.21, 0.035, at=(0, 0.004, 0), c='mustard', s='fabric', seg=24)
        for i in range(12):
            m.box(0.03, 0.03, 0.05, at=(0.215 * C(i * 30), 0.002, 0.215 * Si(i * 30)), c='chalk', s='fabric', b=0.008, r=(0, -i * 30, 0))
    with m.part('b3', (0, 0.35, 0), SPINY, 'b==3'):
        m.ring(0.42, 0.03, at=(0, 0.33, 0), c='@trim:petrol', seg=36, tseg=8)
        for i in range(3):
            a = i * 120
            m.slab([(-0.07, -0.05), (0.07, 0.0), (-0.07, 0.05)], 0.05, at=(0.42 * C(a), 0.31, 0.42 * Si(a)), c='chalk', r=(0, -a + 90, 0), b=0.01)
            m.tube([(0.05 * C(a + 60), 0.33, 0.05 * Si(a + 60)), (0.41 * C(a + 60), 0.33, 0.41 * Si(a + 60))], 0.013, 'chrome', 'metal', seg=6)
    with m.part('b4', (0, 0.6, -0.4), STILL, 'b==4'):
        m.ring(0.27, 0.03, at=(0, 0.72, -0.47), c='@trim:petrol', seg=30, tseg=8, r=FWD)
        for i in range(4):
            m.tube([(0, 0.72, -0.44), (0.27 * C(i * 90 + 45), 0.72 + 0.27 * Si(i * 90 + 45), -0.47)], 0.01, 'chrome', 'metal', seg=5)
        for sx in (-1, 1):
            m.cyl(0.012, 0.72, at=(sx * 0.31, 0.5, -0.3), c='chrome', s='metal', seg=7, r=(-10, 0, sx * -8))
            m.quad((sx * 0.4, 0.98, -0.42), (sx * 0.4, 0.98, -0.72), (sx * 0.41, 1.17, -0.72), (sx * 0.41, 1.17, -0.44), c='@trim:petrol', s='fabric', two=True)
        m.pad(0.26, 0.2, 0.02, at=(0, 0.17, 0.35), c='chalk', b=0.04, n=2, r=(-10, 0, 0))
        m.text('1', 0.17, at=(0, 0.21, 0.355), c='tomato', r=(-10, 0, 0), depth=0.012)
    with m.part('b4s', (0, 0.72, -0.47), SPINZ, 'b==4'):
        for i in range(4):
            with m.at(0, 0.72, -0.48, r=(0, 0, i * 90)):
                m.slab([(-0.02, 0.03), (0.02, 0.03), (0.06, 0.24), (-0.04, 0.24)], 0.012, c='chalk', r=(-90, 14, 0), b=0.003)
        m.ball(0.045, at=(0, 0.72, -0.48), c='brass', s='metal', seg=12, rings=8)
    # --- STURDY
    with m.part('c1', (0, 0, 0), BOB, 'c>=1'):
        m.pad(0.4, 0.1, 0.38, at=(0, 0.52, 0.04), c='mustard', s='fabric', b=0.05, n=4, puff=0.02)
        for sx in (-1, 1):
            for sz in (-1, 1):
                m.ball(0.025, at=(sx * 0.2, 0.57, 0.04 + sz * 0.19), c='tomato', s='fabric', seg=8, rings=6)
    with m.part('c2', (0, 0, 0), KICK, 'c>=2'):
        for y in (0.17, 0.3):
            m.tube([(-0.3, y, 0.22), (-0.24, y, 0.37), (0.24, y, 0.37), (0.3, y, 0.22)], 0.024, 'chrome', 'metal', seg=8, smooth=2)
        for sx in (-1, 1):
            m.tube([(sx * 0.17, 0.12, 0.37), (sx * 0.17, 0.36, 0.37)], 0.02, 'chrome', 'metal', seg=7)
            m.tube([(sx * 0.17, 0.3, 0.37), (sx * 0.12, 0.38, 0.1)], 0.018, 'chrome', 'metal', seg=6)
    with m.part('c3', (0, 0, 0), KICK, 'c==3'):
        # a snow plough
        m.slab([(-0.4, 0.05), (0, 0.24), (0.4, 0.05), (0.4, 0.0), (0, 0.17), (-0.4, 0.0)], 0.3, at=(0, 0.05, 0.33), c='@trim:mustard', b=0.012)
        for i in range(5):
            m.box(0.05, 0.305, 0.012, at=(-0.31 + i * 0.155, 0.05, 0.4 + (2 - abs(i - 2)) * 0.068), c='ink', b=0.002, r=(0, -26 * (1 if i < 2 else -1 if i > 2 else 0), 0))
    with m.part('c4', (0, 0.5, -0.27), BOB, 'c==4'):
        m.pad(0.66, 0.98, 0.12, at=(0, 0.46, -0.31), c='@hull:mustard', b=0.05, n=3)
        m.pad(0.48, 0.74, 0.08, at=(0, 0.56, -0.24), c='tomato', s='fabric', b=0.05, n=3, puff=0.02)
        for i in range(5):
            x = -0.26 + i * 0.13
            top = 1.5 + (0.12 if i == 2 else 0.05 if i % 2 else 0.0)
            m.lathe([(0.055, 1.42), (0.03, 1.45), (0.012, top), (0, top)], at=(x, 0, -0.31), c='@trim:brass', s='metal', seg=10)
            m.ball(0.034, at=(x, top + 0.02, -0.31), c='@trim:brass' if i != 2 else 'tomato', s='gloss', seg=10, rings=7)
        for sx in (-1, 1):
            m.pad(0.1, 0.09, 0.42, at=(sx * 0.31, 0.62, 0.0), c='@trim:brass', b=0.035, n=2)
            m.ball(0.065, at=(sx * 0.31, 0.68, 0.21), c='@trim:brass', s='metal', seg=12, rings=8)
            m.cyl(0.035, 0.24, at=(sx * 0.31, 0.4, 0.16), c='@trim:brass', s='metal', seg=10)
    return m


# ------------------------------------------------------------------ Reply All
def replyall():
    m = Model('replyall')
    foot(m, 0.35)
    m.cyl(0.09, 0.14, at=(0, 0.05, 0), c='chrome', s='metal', seg=16)
    p = (0, 0.3, 0)
    with m.part('body', p, AIM):
        # a duplicator: purple ink and the smell of spirits
        m.pad(0.7, 0.14, 0.56, at=(0, 0.17, 0), c='@hull:lilac', b=0.05, n=2)
        for sx in (-1, 1):
            m.slab([(-0.24, 0), (0.24, 0), (0.2, 0.3), (0.1, 0.4), (-0.12, 0.4), (-0.22, 0.3)], 0.06, at=(sx * 0.27 + 0.03, 0.29, 0), c='@hull:lilac', r=(-90, 90, 0), b=0.02)
            m.cyl(0.06, 0.02, at=(sx * 0.315, 0.52, 0), c='@trim:chrome', s='metal', seg=16, r=(0, 0, -sx * 90))
        m.slab([(-0.17, 0), (0.17, 0), (0.19, 0.3), (-0.19, 0.3)], 0.02, at=(0, 0.33, 0.24), c='chrome', s='metal', r=(18, 0, 0), b=0.005)
        m.slab([(-0.18, 0), (0.18, 0), (0.18, 0.3), (-0.18, 0.3)], 0.02, at=(0, 0.52, -0.2), c='chrome', s='metal', r=(24, 180, 0), b=0.005)
        for i in range(6):
            m.box(0.3, 0.006, 0.23, at=(0, 0.565 + i * 0.007, -0.32 + i * 0.002), c=('chalk', 'paper')[i % 2], s='paper', b=0.001, r=(24, (i * 7) % 5 - 2, 0))
    with m.part('drum', (0, 0.54, 0), A_SPINX):
        m.cyl(0.2, 0.42, at=(-0.21, 0.54, 0), c='chrome', s='metal', seg=30, r=SIDE)
        m.lathe([(0.203, 0), (0.206, 0.01), (0.206, 0.33), (0.203, 0.34)], at=(-0.17, 0.54, 0), c='chalk', s='paper', seg=26, r=SIDE, arc=(0, 210))
        for k in range(5):
            a = 20 + k * 33
            m.box(0.22, 0.006, 0.022, at=(-0.02, 0.54 + 0.207 * C(a), 0.207 * Si(a)), c='plum', s='matte', b=0.002, r=(a, 0, 0))
    with m.part('crank', (0.36, 0.54, 0), A_SPINX):
        m.cyl(0.035, 0.05, at=(0.33, 0.54, 0), c='chrome', s='metal', seg=12, r=SIDE)
        m.box(0.022, 0.17, 0.035, at=(0.375, 0.53, 0), c='chrome', s='metal', b=0.008)
        m.cyl(0.028, 0.1, at=(0.38, 0.68, 0), c='@trim:walnut', seg=12, r=SIDE)
    with m.part('out', p, A_POP):
        for i in range(3):
            m.box(0.27, 0.007, 0.2, at=(0.006 * i, 0.375 + i * 0.012, 0.36), c='chalk', s='paper', b=0.002, r=(18, i * 3 - 3, 0))
        for i in range(3):
            m.box(0.17, 0.003, 0.014, at=(-0.02, 0.423 - i * 0.014, 0.33 + i * 0.045), c='plum', s='matte', b=0.001, r=(18, 0, 0))
    # --- URGENT
    with m.part('a1', p, AIM, 'a>=1'):
        m.cyl(0.012, 0.42, at=(-0.36, 0.3, -0.2), c='chrome', s='metal', seg=7)
        m.slab([(0, 0), (0, 0.15), (-0.24, 0.075)], 0.014, at=(-0.36, 0.57, -0.2), c='tomato', s='fabric', r=(-90, 0, 0), b=0.003)
    with m.part('a2', p, AIM, 'a>=2'):
        m.pad(0.16, 0.1, 0.07, at=(0.25, 0.2, 0.28), c='ink', b=0.015, n=2)
        m.box(0.12, 0.055, 0.01, at=(0.25, 0.222, 0.318), c='chalk', s='paper', b=0.002)
        m.text('0:01', 0.05, at=(0.25, 0.234, 0.326), c='tomato')
    with m.part('a3', p, A_BOB, 'a==3'):
        m.pad(0.62, 0.2, 0.09, at=(0, 0.92, -0.06), c='@trim:tomato', b=0.03, n=2)
        m.text('URGENT', 0.135, at=(0, 0.975, -0.012), c='chalk', depth=0.012)
        for sx in (-1, 1):
            m.cyl(0.016, 0.24, at=(sx * 0.2, 0.7, -0.06), c='chrome', s='metal', seg=8)
            m.lathe([(0, 1.12), (0.06, 1.12), (0.055, 1.18), (0.03, 1.22), (0, 1.225)], at=(sx * 0.2, 0, -0.06), c='g_red', s='glow', seg=14)
    with m.part('a4', p, A_BOB, 'a==4'):
        # a mountain of red letters
        for i, (x, y, z, ry, rz) in enumerate(((-0.24, 0.8, 0.02, 12, 6), (0.22, 0.8, 0.0, -14, -4), (0, 0.84, 0.1, 4, 2), (0.0, 0.8, -0.18, 180, 3), (-0.12, 0.98, 0.0, -8, 14), (0.14, 0.99, 0.02, 10, -10), (0.0, 1.15, 0.0, 0, 4))):
            with m.at(x, y, z, r=(-14, ry, rz)):
                m.box(0.32, 0.21, 0.05, c='@trim:tomato', s='paper', b=0.01)
                m.tube([(-0.15, 0.195, 0.028), (0, 0.09, 0.032), (0.15, 0.195, 0.028)], 0.007, 'chalk', 'matte', seg=4, caps=False)
                m.cyl(0.03, 0.012, at=(0, 0.085, 0.022), c='mustard', seg=12, r=FWD)
        m.box(0.06, 0.2, 0.05, at=(0, 1.42, 0), c='mustard', b=0.012, taper=(1.4, 1))
        m.ball(0.04, at=(0, 1.38, 0), c='mustard', seg=10, rings=7)
    # --- THREAD
    with m.part('b1', p, A_BOB, 'b>=1'):
        m.tube([(-0.25, 0.71, 0.13), (-0.2, 0.82, 0.05), (-0.25, 0.86, -0.08)], 0.028, 'petrol', seg=8, smooth=4)
        m.slab([(-0.075, 0), (0.075, 0), (0, 0.13)], 0.04, at=(-0.245, 0.83, -0.06), c='petrol', r=(-20, 172, 0), b=0.01)
    with m.part('b2', (0.36, 0.3, 0.1), A_SPINX, 'b>=2'):
        m.cyl(0.1, 0.13, at=(0.34, 0.33, 0.12), c='petrol', seg=18, r=SIDE)
        m.cyl(0.05, 0.15, at=(0.34, 0.33, 0.12), c='chrome', s='metal', seg=12, r=SIDE)
        for k in range(5):
            m.box(0.11, 0.012, 0.03, at=(0.405, 0.33 + 0.1 * C(k * 72), 0.12 + 0.1 * Si(k * 72)), c='chalk', b=0.003, r=(k * 72, 0, 0))
    for sx in (-1, 1):
        with m.part('b3' + 'xy'[sx > 0], (sx * 0.2, 0.98, -0.04), A_SPINX, 'b==3'):
            m.cyl(0.135, 0.3, at=(sx * 0.2 - 0.15, 0.98, -0.04), c='@trim:petrol', seg=24, r=SIDE)
            for k in range(6):
                m.box(0.24, 0.007, 0.055, at=(sx * 0.2, 0.98 + 0.135 * C(k * 60), -0.04 + 0.135 * Si(k * 60)), c='chalk', s='paper', b=0.002, r=(k * 60, 0, 0))
    with m.part('b3b', p, AIM, 'b==3'):
        for x in (-0.38, 0, 0.38):
            m.box(0.022, 0.36, 0.09, at=(x, 0.68, -0.04), c='soot', b=0.008)
    with m.part('b4', p, A_BOB, 'b==4'):
        pts = []
        for i in range(40):
            t = 2 * math.pi * i / 40
            d = 1 + math.sin(t) ** 2
            pts.append((0.5 * math.cos(t) / d, 1.08 + 0.62 * math.sin(t) * math.cos(t) / d, -0.02 + 0.045 * math.sin(t)))
        m.tube(pts, 0.05, '@trim:petrol', seg=8, closed=True)
        for i in range(0, 40, 5):
            x, y, z = pts[i]
            envelope(m, 0.13, 0.09, ('chalk', 'pink')[i % 2], at=(x, y - 0.045, z + 0.06))
        m.box(0.05, 0.32, 0.06, at=(0, 0.72, -0.04), c='chrome', s='metal', b=0.012)
    # --- EVERYONE
    with m.part('c1', p, AIM, 'c>=1'):
        for i, c in enumerate(('mint', 'pink', 'sky')):
            m.box(0.15, 0.007, 0.24, at=(-0.42 - i * 0.012, 0.3 + i * 0.03, 0.06), c=c, s='paper', b=0.002, r=(0, i * 7, 14))
        m.box(0.14, 0.02, 0.26, at=(-0.41, 0.265, 0.06), c='walnut', s='wood', b=0.005, r=(0, 0, 14))
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        with m.at(0, 0.05, -0.36):
            m.box(0.6, 0.36, 0.13, c='walnut', s='wood', b=0.012)
            for i in range(5):
                for j in range(3):
                    m.box(0.095, 0.09, 0.01, at=(-0.224 + i * 0.112, 0.025 + j * 0.112, -0.062), c='walnut_d', s='matte', b=0.002)
                    if (i * 3 + j * 5) % 4:
                        m.box(0.07, 0.03, 0.05, at=(-0.224 + i * 0.112, 0.03 + j * 0.112, -0.062), c=('chalk', 'pink', 'sky')[(i + j) % 3], s='paper', b=0.002, r=(0, 8 * (i - 2), 0))
    with m.part('c3', p, A_BOB, 'c==3'):
        m.cyl(0.024, 0.42, at=(0, 0.72, -0.12), c='chrome', s='metal', seg=9)
        for a in (0, 120, 240):
            with m.at(0, 1.1, -0.12, r=(0, a, 0)):
                horn(m, (0, 0.0, 0.0), (80, 0, 0), 1.5, '@trim:mustard', 'gloss')
        m.ball(0.06, at=(0, 1.1, -0.12), c='ink', seg=12, rings=8)
    with m.part('c4b', p, AIM, 'c==4'):
        m.cyl(0.026, 0.14, at=(0, 0.72, -0.02), c='chrome', s='metal', seg=10)
        m.ring(0.29, 0.014, at=(0, 1.12, -0.02), c='brass', s='metal', seg=32, tseg=6, r=(90, 0, 24))
    with m.part('c4', (0, 1.12, -0.02), A_SPINY, 'c==4'):
        m.ball(0.25, at=(0, 1.12, -0.02), c='sky', s='gloss', seg=26, rings=16)
        for i, (a, e, s) in enumerate(((0, 20, 0.12), (50, -10, 0.1), (100, 35, 0.11), (160, 5, 0.13), (215, -30, 0.09), (260, 25, 0.12), (310, -5, 0.1), (330, 50, 0.08))):
            x, y, z = C(a) * C(e), Si(e), Si(a) * C(e)
            m.ball(s, s * 0.75, s * 0.35, at=(x * 0.222, 1.12 + y * 0.222, -0.02 + z * 0.222), c='@trim:leaf_l', s='gloss', seg=10, rings=6, r=(-e, 90 - a, i * 30))
        for i in range(6):
            a = i * 60
            envelope(m, 0.15, 0.1, 'chalk', at=(0.39 * Si(a), 1.07 + 0.05 * Si(a * 2 + 30), -0.02 + 0.39 * C(a)), r=(0, a, 10))
    return m


# ------------------------------------------------------------------ Delegation
def delegation():
    m = Model('delegation')
    foot(m, 0.34)
    m.cyl(0.08, 0.12, at=(0, 0.05, 0), c='chrome', s='metal', seg=16)
    p = (0, 0.3, 0)
    with m.part('body', p, AIM):
        m.pad(0.62, 0.09, 0.42, at=(0, 0.15, 0), c='@hull:walnut', s='gloss', b=0.03, n=2)
        for sx in (-1, 1):
            m.slab([(-0.15, 0), (0.15, 0), (0.09, 0.24), (0.05, 0.37), (-0.05, 0.37), (-0.09, 0.24)], 0.035, at=(sx * 0.255 + 0.017, 0.22, 0), c='@hull:walnut', r=(-90, 90, 0), b=0.012)
        m.box(0.3, 0.06, 0.012, at=(0, 0.165, 0.212), c='@trim:brass', s='metal', b=0.004)
    with m.part('wheel', (0, 0.55, 0), A_SPINX):
        m.cyl(0.055, 0.46, at=(-0.23, 0.55, 0), c='chrome', s='metal', seg=14, r=SIDE)
        n = 26
        for i in range(n):
            a = 360 * i / n
            c = ('chalk', 'paper', 'chalk', 'bone')[i % 4]
            with m.at(0, 0.55, 0, r=(a, 0, 0)):
                m.box(0.36, 0.2, 0.006, at=(0, 0.06, 0), c=c, s='paper', b=0.002)
                if i % 3 == 0:
                    m.box(0.085, 0.045, 0.008, at=(-0.13 + (i % 4) * 0.087, 0.25, 0), c=('tomato', 'petrol', 'mustard', 'sky')[(i // 3) % 4], s='paper', b=0.002)
    for sx in (-1, 1):
        with m.part('knob' + 'ab'[sx > 0], (sx * 0.31, 0.55, 0), A_SPINX):
            with m.at(sx * 0.27, 0.55, 0, r=(0, 0, -sx * 90)):
                m.cyl(0.1, 0.05, c='@trim:mustard', seg=22)
                m.cyl(0.065, 0.065, c='chrome', s='metal', seg=16)
                m.box(0.02, 0.07, 0.05, at=(0, 0.0, 0.04), c='ink', b=0.004)
    # --- ESCALATE
    with m.part('a1', p, AIM, 'a>=1'):
        m.ring(0.095, 0.022, at=(-0.25, 0.23, 0.27), c='tomato', seg=20, tseg=7, r=(74, 0, 0))
        m.ring(0.06, 0.018, at=(-0.13, 0.2, 0.28), c='mustard', seg=16, tseg=7, r=(60, 40, 0))
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        for i in range(4):
            m.box(0.17, 0.07 * (i + 1), 0.085, at=(0.4, 0.0, 0.16 - i * 0.085), c='tomato' if i % 2 == 0 else 'tomato_d', b=0.008)
        m.slab([(-0.055, 0), (0.055, 0), (0, 0.1)], 0.03, at=(0.4, 0.31, -0.08), c='mustard', r=(-90, 0, 0), b=0.006)
        m.box(0.035, 0.07, 0.03, at=(0.4, 0.27, -0.095), c='mustard', b=0.005)
    with m.part('a3b', p, AIM, 'a==3'):
        m.box(0.09, 0.38, 0.09, at=(0, 0.72, -0.18), c='@trim:walnut', s='wood', b=0.02)
    with m.part('a3', (0, 1.08, -0.1), A_SPINZ, 'a==3'):
        m.ring(0.2, 0.032, at=(0, 1.08, -0.1), c='@trim:walnut', s='wood', seg=30, tseg=8, r=FWD)
        for i in range(8):
            a = i * 45
            m.tube([(0.04 * C(a), 1.08 + 0.04 * Si(a), -0.1), (0.29 * C(a), 1.08 + 0.29 * Si(a), -0.1)], [0.015, 0.018, 0.012, 0.024], '@trim:walnut', 'wood', seg=7, smooth=1)
        m.cyl(0.055, 0.06, at=(0, 1.08, -0.13), c='brass', s='metal', seg=18, r=FWD)
    with m.part('a4', p, A_BOB, 'a==4'):
        # carved in stone
        m.box(0.62, 0.08, 0.2, at=(0, 0.86, -0.04), c='@trim:tomato', b=0.02)
        for sx in (-1, 1):
            m.slab([(-0.135, 0), (0.135, 0), (0.135, 0.36), (0.09, 0.44), (0, 0.47), (-0.09, 0.44), (-0.135, 0.36)], 0.07, at=(sx * 0.145, 0.94, -0.0), c='bone', r=(-90, 0, 0), b=0.014)
            for i in range(5):
                m.box(0.17 - (i * 2 + (sx > 0)) % 3 * 0.03, 0.018, 0.008, at=(sx * 0.145, 1.0 + i * 0.062, 0.002), c='slate', s='matte', b=0.002)
        m.cyl(0.07, 0.03, at=(0, 0.9, 0.05), c='tomato_d', seg=14, r=FWD, b=0.012)
        m.cyl(0.02, 0.1, at=(0, 0.76, -0.04), c='chrome', s='metal', seg=8)
    # --- DELEGATE
    with m.part('b1', p, AIM, 'b>=1'):
        m.tube([(-0.36, 0.16, -0.12), (-0.37, 0.6, -0.14), (-0.36, 0.78, -0.08), (-0.34, 0.84, 0.06)], 0.05, 'petrol', seg=10, smooth=4)
        m.ring(0.055, 0.014, at=(-0.338, 0.843, 0.075), c='brass', s='metal', seg=14, tseg=6, r=(80, 0, 0))
        m.cyl(0.042, 0.012, at=(-0.338, 0.843, 0.07), c='ink', s='matte', seg=12, r=(80, 0, 0))
    with m.part('b2', p, AIM, 'b>=2'):
        m.box(0.3, 0.13, 0.05, at=(0.08, 0.055, 0.33), c='petrol', b=0.01, taper=(1, 0.4))
        m.text('YOU', 0.1, at=(0.08, 0.082, 0.351), c='chalk', r=(-8, 0, 0), depth=0.008)
    for sx in (-1, 1):
        with m.part('b3' + 'xy'[sx > 0], p, A_BOB if sx < 0 else A_POP, 'b==3'):
            c = '@trim:petrol'
            m.tube([(sx * 0.16, 0.74, -0.18), (sx * 0.34, 0.96, -0.1), (sx * 0.26, 1.06, 0.06)], [0.05, 0.045, 0.04], c, 'fabric', seg=9, smooth=4)
            m.cyl(0.058, 0.05, at=(sx * 0.27, 1.02, 0.03), c='chalk', seg=14, r=(58, 0, 0))
            m.pad(0.13, 0.05, 0.14, at=(sx * 0.24, 1.06, 0.14), c='skin2' if sx < 0 else 'skin4', s='skin', b=0.024, n=2, r=(8, 0, 0))
            for k in range(4):
                m.tube([(sx * 0.24 - 0.048 + k * 0.032, 1.08, 0.2), (sx * 0.24 - 0.048 + k * 0.032, 1.075, 0.27)], 0.015, 'skin2' if sx < 0 else 'skin4', 'skin', seg=6)
            m.box(0.15, 0.015, 0.2, at=(sx * 0.24, 1.11, 0.19), c=('mustard', 'tomato')[sx > 0], s='paper', b=0.003)
    with m.part('b4b', p, AIM, 'b==4'):
        m.lathe([(0, 0.82), (0.15, 0.82), (0.14, 0.85), (0.03, 0.88), (0.025, 0.95)], at=(0, 0, -0.04), c='brass', s='metal', seg=20)
        m.tube([(0.29 * C(a) * 0.98, 1.2 + 0.29 * Si(a), -0.04) for a in range(-112, 70, 12)], 0.02, 'brass', 'metal', seg=7)
    with m.part('b4', (0, 1.2, -0.04), A_SPINY, 'b==4'):
        m.ball(0.24, at=(0, 1.2, -0.04), c='@trim:petrol', seg=26, rings=16)
        for i, (a, e, s) in enumerate(((0, 20, 0.12), (50, -10, 0.1), (100, 35, 0.11), (160, 5, 0.13), (215, -30, 0.09), (260, 25, 0.12), (310, -5, 0.1))):
            x, y, z = C(a) * C(e), Si(e), Si(a) * C(e)
            m.ball(s, s * 0.75, s * 0.35, at=(x * 0.212, 1.2 + y * 0.212, -0.04 + z * 0.212), c='mustard', seg=10, rings=6, r=(-e, 90 - a, i * 30))
        # and a parcel on its way
        for a in (40, 200):
            m.box(0.11, 0.09, 0.11, at=(0.3 * Si(a), 1.22, -0.04 + 0.3 * C(a)), c='cork', s='paper', b=0.008, r=(0, a, 0))
            m.box(0.114, 0.092, 0.02, at=(0.3 * Si(a), 1.22, -0.04 + 0.3 * C(a)), c='tomato', s='paper', b=0.002, r=(0, a, 0))
    # --- PROTOCOL
    with m.part('c1', p, AIM, 'c>=1'):
        m.tube([(0.3, 0.24, -0.16), (0.36, 0.72, -0.2)], 0.012, 'chrome', 'metal', seg=6)
        m.tube([(0.36, 0.72, -0.2), (0.43, 0.42, -0.2)], 0.012, 'brass', 'metal', seg=6)
        m.tube([(0.36, 0.72, -0.2), (0.3, 0.44, -0.2)], 0.012, 'brass', 'metal', seg=6)
        m.ball(0.032, at=(0.36, 0.74, -0.2), c='brass', s='metal', seg=10, rings=7)
        m.tube([(0.43, 0.42, -0.2), (0.44, 0.36, -0.2)], [0.012, 0.004], 'tomato', seg=6)
    with m.part('c2', (0, 0, 0), STILL, 'c>=2'):
        for i in range(9):
            a = 100 + i * 24
            m.box(0.13, 0.008, 0.17, at=(0.45 * C(a), 0.004 + (i % 2) * 0.004, 0.45 * Si(a)), c=('chalk', 'paper')[i % 2], s='paper', b=0.002, r=(0, -a, 0))
            m.ball(0.024, 0.004, 0.04, at=(0.45 * C(a) + (0.02 if i % 2 else -0.02), 0.014, 0.45 * Si(a)), c='ink', s='matte', seg=8, rings=4, r=(0, -a, 0))
    with m.part('c3', p, A_BOB, 'c==3'):
        # a fountain pen as big as a colleague
        with m.at(0.02, 0.8, 0.12, r=(-32, 0, -16)):
            m.lathe([(0, 0), (0.012, 0.0), (0.045, 0.11), (0.05, 0.13), (0.05, 0.13)], c='brass', s='metal', seg=16)
            m.lathe([(0.05, 0.13), (0.06, 0.16), (0.066, 0.36), (0.066, 0.36), (0.072, 0.37), (0.072, 0.4), (0.066, 0.41), (0.064, 0.68), (0.04, 0.73), (0, 0.74)], c='@trim:mustard', seg=20)
            m.tube([(0, 0.69, 0.066), (0, 0.67, 0.09), (0, 0.45, 0.08)], 0.012, 'brass', 'metal', seg=6, smooth=2)
        m.tube([(-0.14, 0.79, 0.12), (-0.1, 0.86, 0.13), (-0.06, 0.78, 0.13), (-0.02, 0.84, 0.13), (0.02, 0.79, 0.13)], 0.012, 'petrol_d', 'gloss', seg=5, smooth=3)
    with m.part('c4', p, A_BOB, 'c==4'):
        # a shield, and a light that says no
        m.slab([(-0.28, 0.5), (0, 0.56), (0.28, 0.5), (0.28, 0.24), (0.17, 0.07), (0, -0.04), (-0.17, 0.07), (-0.28, 0.24)], 0.06, at=(0, 0.88, -0.08), c='@trim:mustard', r=(-90, 0, 0), b=0.018)
        m.slab([(-0.2, 0.44), (0, 0.48), (0.2, 0.44), (0.2, 0.25), (0.12, 0.13), (0, 0.05), (-0.12, 0.13), (-0.2, 0.25)], 0.02, at=(0, 0.88, -0.065), c='chalk', r=(-90, 0, 0), b=0.005)
        m.tube([(-0.09, 1.16, -0.045), (-0.02, 1.08, -0.04), (0.11, 1.25, -0.045)], 0.028, 'petrol', seg=8)
        m.pad(0.13, 0.34, 0.1, at=(0.38, 0.86, -0.08), c='ink', b=0.03, n=2)
        for i, c in enumerate(('g_red', 'g_amber', 'g_screen')):
            m.ball(0.04, 0.04, 0.02, at=(0.38, 1.13 - i * 0.1, -0.03), c=c, s='glow' if i == 0 else 'gloss', seg=12, rings=6)
        m.cyl(0.018, 0.2, at=(0, 0.74, -0.09), c='chrome', s='metal', seg=8)
    return m


# ------------------------------------------------------------------ Pomodoro Timer
def pomodoro():
    m = Model('pomodoro')
    foot(m, 0.36)
    # a mortar on a gun carriage of kitchen parts
    m.lathe([(0.2, 0.05), (0.17, 0.1), (0.15, 0.17), (0.19, 0.24), (0.27, 0.29), (0.27, 0.29), (0.25, 0.3)], c='@trim:chrome', s='metal', seg=26)
    p = (0, 0.3, 0)
    with m.part('fruit', p, POP):
        m.ball(0.33, 0.27, 0.33, at=(0, 0.5, 0), c='@hull:tomato', seg=30, rings=18)
        for i in range(6):
            a = i * 60
            m.ball(0.2, 0.245, 0.2, at=(0.155 * C(a), 0.5, 0.155 * Si(a)), c='@hull:tomato', seg=16, rings=12)
        # the dial ring: minutes
        m.lathe([(0.335, 0.43), (0.35, 0.435), (0.35, 0.505), (0.335, 0.51)], c='chalk', s='gloss', seg=36)
        for i in range(24):
            a = i * 15
            big = i % 3 == 0
            m.box(0.014 if big else 0.008, 0.045 if big else 0.024, 0.006, at=(0.351 * Si(a), 0.448, 0.351 * C(a)), c='ink', s='matte', b=0.001, r=(0, a, 0))
        m.slab([(-0.035, 0), (0.035, 0), (0, 0.07)], 0.02, at=(0, 0.52, 0.335), c='mustard', r=(-90, 0, 0), b=0.004)
    with m.part('leaf', (0, 0.78, 0), SPINY, 'max<3'):
        for i in range(6):
            a = i * 60
            m.tube([(0.02 * C(a), 0.755, 0.02 * Si(a)), (0.12 * C(a), 0.775, 0.12 * Si(a)), (0.2 * C(a + 12), 0.735, 0.2 * Si(a + 12))], [0.034, 0.04, 0.006], 'leaf_d', 'leaf', seg=6, smooth=3, flat=0.45)
        m.tube([(0, 0.76, 0), (0.01, 0.83, 0), (0.05, 0.88, 0.02)], [0.03, 0.022, 0.026], 'leaf', 'leaf', seg=7, smooth=3)
    # --- FOCUS SPRINT
    with m.part('a1', (0, 0, 0), STILL, 'a>=1'):
        with m.at(-0.38, 0.0, 0.16):
            for y in (0.0, 0.31):
                m.cyl(0.075, 0.025, at=(0, y, 0), c='walnut', s='wood', seg=16)
            for k in range(3):
                m.cyl(0.009, 0.29, at=(0.06 * C(k * 120), 0.02, 0.06 * Si(k * 120)), c='brass', s='metal', seg=6)
            m.lathe([(0, 0.025), (0.045, 0.027), (0.04, 0.05), (0.01, 0.09), (0, 0.09)], c='mustard', s='matte', seg=14)
            m.lathe([(0.052, 0.027), (0.054, 0.08), (0.03, 0.13), (0.008, 0.166), (0.03, 0.2), (0.054, 0.25), (0.052, 0.308)], c='glass', s='glass', seg=16)
            m.lathe([(0.0, 0.17), (0.03, 0.2), (0.038, 0.22), (0, 0.22)], c='mustard', s='matte', seg=12)
    with m.part('a2', (0, 0, 0), STILL, 'a>=2'):
        with m.at(0.38, 0.0, 0.18, r=(-16, 18, 0)):
            m.pad(0.17, 0.26, 0.04, c='ink', b=0.025, n=2)
            m.pad(0.14, 0.19, 0.012, at=(0, 0.045, 0.018), c='g_screen', s='screen', b=0.01, n=2)
            m.text('25', 0.1, at=(0, 0.11, 0.027), c='ink', depth=0.004)
    with m.part('a3', (0, 0.9, 0), POP, 'a==3'):
        m.cyl(0.05, 0.05, at=(0, 0.75, 0), c='chrome', s='metal', seg=12)
        for sx in (-1, 1):
            m.tube([(0, 0.79, 0), (sx * 0.17, 0.83, 0)], 0.02, 'chrome', 'metal', seg=7)
            m.ball(0.15, 0.13, 0.15, at=(sx * 0.19, 0.96, 0), c='@trim:tomato', seg=18, rings=12)
            for i in range(5):
                a = i * 72
                m.tube([(sx * 0.19 + 0.01 * C(a), 1.085, 0.01 * Si(a)), (sx * 0.19 + 0.1 * C(a), 1.075, 0.1 * Si(a))], [0.022, 0.006], 'leaf_d', 'leaf', seg=5)
    with m.part('a4', (0, 0.95, 0), SPINY, 'a==4'):
        m.cyl(0.045, 0.18, at=(0, 0.75, 0), c='chrome', s='metal', seg=12)
        m.lathe([(0.0, 0.9), (0.36, 0.9), (0.37, 0.915), (0.36, 0.93), (0, 0.93)], c='@trim:tomato', seg=30)
        for i in range(5):
            a = i * 72
            x, z = 0.26 * C(a), 0.26 * Si(a)
            m.ball(0.115, 0.1, 0.115, at=(x, 1.02, z), c='@trim:tomato', seg=16, rings=10)
            m.tube([(x, 1.11, z), (x + 0.02, 1.16, z)], [0.03, 0.014], 'leaf_d', 'leaf', seg=6)
        m.lathe([(0.05, 0.93), (0.04, 1.2), (0.07, 1.23), (0.03, 1.3), (0, 1.3)], c='brass', s='metal', seg=14)
    # --- DEEP WORK
    with m.part('b1', (0, 0, 0), STILL, 'b>=1'):
        with m.at(-0.36, 0.0, -0.2):
            m.slab([(-0.09, 0), (0.09, 0), (0.035, 0.32), (-0.035, 0.32)], 0.1, at=(0, 0, 0.05), c='walnut', s='wood', r=(-90, 0, 0), b=0.012)
            m.box(0.05, 0.24, 0.01, at=(0, 0.04, 0.052), c='brass', s='metal', b=0.003)
    with m.part('b1p', (-0.36, 0.05, -0.13), SWAY, 'b>=1'):
        m.box(0.012, 0.32, 0.008, at=(-0.36, 0.06, -0.134), c='chrome', s='metal', b=0.002, r=(0, 0, 14))
        m.box(0.04, 0.045, 0.02, at=(-0.415, 0.26, -0.13), c='petrol', b=0.006, r=(0, 0, 14))
    with m.part('b2', (0.3, 0.3, 0), SWAY, 'b>=2'):
        m.slab([(-0.075, 0), (0.075, 0), (0.075, 0.27), (-0.075, 0.27)], 0.012, at=(0.36, 0.1, -0.16), c='petrol', r=(-90, 0, 0), b=0.003)
        m.ring(0.045, 0.014, at=(0.36, 0.41, -0.165), c='petrol', seg=16, tseg=6, r=FWD)
        m.box(0.09, 0.022, 0.004, at=(0.36, 0.22, -0.146), c='chalk', b=0.002)
        m.cyl(0.014, 0.44, at=(0.36, 0.0, -0.18), c='chrome', s='metal', seg=7)
    with m.part('b3', (0, 0.8, 0), BOB, 'b==3'):
        m.lathe([(0.1, 0.75), (0.15, 0.78), (0.24, 0.9), (0.25, 0.92), (0.23, 0.92), (0.13, 0.8), (0, 0.79)], c='@trim:petrol', s='metal', seg=24)
        for i in range(7):
            m.ball(0.06, 0.05, 0.06, at=(0.11 * C(i * 51), 0.88, 0.11 * Si(i * 51)), c=('ink', 'g_red', 'ink')[i % 3], s=('matte', 'glow', 'matte')[i % 3], seg=7, rings=5)
        for i, (x, z, h, c) in enumerate(((0, 0, 0.34, 'g_amber'), (0.09, 0.03, 0.24, 'g_red'), (-0.08, 0.05, 0.22, 'g_red'), (0.0, -0.09, 0.2, 'g_red'))):
            m.tube([(x, 0.88, z), (x * 1.2 + 0.015, 0.88 + h * 0.5, z), (x * 0.5, 0.88 + h, z)], [0.03, 0.06, 0.045, 0.004], c, 'glow', seg=8, smooth=3)
    with m.part('b4', (0, 0.6, 0), BOB, 'b==4'):
        # nobody can reach you down there
        m.lathe([(0.3, 0.72), (0.34, 0.75), (0.34, 0.8), (0.24, 0.84), (0.24, 0.84)], c='brass', s='metal', seg=28)
        m.ball(0.27, 0.27, 0.27, at=(0, 1.05, 0), c='@trim:petrol', s='metal', seg=28, rings=18)
        for rr, at in (((90, 0, 0), (0, 1.07, 0.235)), ((0, 0, -90), (0.235, 1.07, 0)), ((0, 0, 90), (-0.235, 1.07, 0))):
            with m.at(*at, r=rr):
                m.cyl(0.13, 0.03, c='brass', s='metal', seg=22)
                m.cyl(0.1, 0.012, at=(0, 0.028, 0), c='g_amber', s='screen', seg=20)
                for k in range(6):
                    m.cyl(0.013, 0.012, at=(0.115 * C(k * 60), 0.028, 0.115 * Si(k * 60)), c='chrome', s='metal', seg=6)
        m.box(0.01, 0.01, 0.01, at=(0, 1.3, 0), c='brass', b=0.001)
        m.lathe([(0.07, 1.29), (0.06, 1.33), (0.03, 1.36), (0, 1.36)], c='brass', s='metal', seg=14)
        m.tube([(0, 1.34, -0.02), (-0.05, 1.42, -0.16), (-0.16, 1.2, -0.36), (-0.12, 0.7, -0.4), (-0.1, 0.1, -0.36)], 0.026, 'ink', seg=7, smooth=5)
    # --- BREAK TIME
    with m.part('c1', (0, 0, 0), STILL, 'c>=1'):
        with m.at(0.0, 0.0, 0.42):
            m.cyl(0.05, 0.04, c='walnut', s='wood', seg=14)
            m.lathe([(0.075, 0.05), (0.07, 0.065), (0.045, 0.12), (0.02, 0.145), (0, 0.15)], c='brass', s='metal', seg=18)
            m.ball(0.015, at=(0, 0.16, 0), c='ink', seg=8, rings=5)
    with m.part('c2', (0, 0.7, 0), POP, 'c>=2'):
        for sx in (-1, 1):
            with m.at(sx * 0.27, 0.72, -0.04, r=(0, 0, -sx * 38)):
                m.lathe([(0.09, 0.0), (0.085, 0.03), (0.05, 0.075), (0, 0.09)], c='brass', s='metal', seg=18)
                m.cyl(0.012, 0.05, at=(0, -0.045, 0), c='chrome', s='metal', seg=7)
    with m.part('c3', (0, 0.75, 0), BOB, 'c==3'):
        m.ring(0.2, 0.05, at=(0, 0.75, 0), c='chalk', s='fabric', seg=24, tseg=8)
        m.lathe([(0.2, 0.75), (0.19, 0.84), (0.14, 0.95), (0.09, 1.03), (0.0, 1.06)], c='@trim:mustard', s='fabric', seg=22)
        m.tube([(0.0, 1.0, 0), (0.1, 1.13, 0.02), (0.24, 1.08, 0.06), (0.3, 0.92, 0.1)], [0.1, 0.075, 0.05, 0.03], '@trim:mustard', 'fabric', seg=12, smooth=4)
        m.ball(0.06, at=(0.305, 0.88, 0.105), c='chalk', s='fabric', seg=12, rings=8)
        for k, (x, y, sz) in enumerate(((-0.2, 1.08, 0.1), (-0.3, 1.2, 0.14))):
            m.text('Z', sz, at=(x, y, 0.05), c='petrol', depth=0.02, r=(0, 0, 10))
    with m.part('c4', (0, 0.8, 0), POP, 'c==4'):
        with m.at(0, 1.1, 0.0):
            m.cyl(0.29, 0.16, at=(0, 0, -0.08), c='@trim:mustard', seg=32, r=FWD, b=0.03)
            m.cyl(0.245, 0.012, at=(0, 0, 0.075), c='chalk', s='paper', seg=30, r=FWD)
            for i in range(12):
                a = i * 30
                m.box(0.018 if i % 3 else 0.028, 0.045, 0.006, at=(0.205 * Si(a), 0.205 * C(a) - 0.022, 0.088), c='ink', s='matte', b=0.001, r=(0, 0, -a)) if i % 3 == 0 else m.ball(0.012, 0.012, 0.005, at=(0.205 * Si(a), 0.205 * C(a), 0.09), c='ink', s='matte', seg=7, rings=4)
            m.box(0.025, 0.14, 0.008, at=(0, -0.01, 0.092), c='ink', b=0.004, r=(0, 0, -50))
            m.box(0.018, 0.19, 0.008, at=(0, -0.01, 0.1), c='ink', b=0.004, r=(0, 0, 10))
            m.cyl(0.022, 0.02, at=(0, 0, 0.095), c='tomato', seg=12, r=FWD)
            for sx in (-1, 1):
                with m.at(sx * 0.17, 0.27, 0, r=(0, 0, -sx * 32)):
                    m.lathe([(0.125, 0.0), (0.12, 0.035), (0.07, 0.095), (0, 0.115)], c='brass', s='metal', seg=20)
                m.tube([(sx * 0.12, -0.24, 0), (sx * 0.19, -0.36, 0)], 0.024, 'brass', 'metal', seg=7)
            m.tube([(-0.09, 0.4, 0), (0, 0.46, 0), (0.09, 0.4, 0)], 0.014, 'chrome', 'metal', seg=6, smooth=4)
            m.ball(0.035, 0.05, 0.035, at=(0, 0.36, 0), c='chrome', s='metal', seg=10, rings=7)
    return m


# ------------------------------------------------------------------ Motivational Poster
def poster():
    m = Model('poster')
    foot(m, 0.34)
    # an easel
    for sx in (-1, 1):
        m.tube([(sx * 0.27, 0.05, 0.12), (sx * 0.1, 1.06, -0.12)], 0.022, 'oak', 'wood', seg=7)
    m.tube([(0, 0.05, -0.3), (0, 0.98, -0.13)], 0.02, 'oak', 'wood', seg=7)
    m.box(0.62, 0.035, 0.1, at=(0, 0.3, 0.1), c='oak', s='wood', b=0.008, r=(-14, 0, 0))
    p = (0, 0.33, 0.07)
    TILT = (-14, 0, 0)

    def art(m, w, h, at, sky='sky', big=False):
        """A sun, some mountains, and a word that is supposed to help."""
        with m.at(*at):
            m.box(w, h, 0.012, c=sky, s='paper', b=0.002)
            m.cyl(h * 0.16, 0.006, at=(w * 0.2, h * 0.72, 0.008), c='mustard', s='paper', seg=22, r=FWD, b=0.001)
            for i, (x, ww, hh, c) in enumerate(((-w * 0.22, w * 0.5, h * 0.5, 'petrol'), (w * 0.2, w * 0.58, h * 0.4, 'pine'), (0, w * 0.6, h * 0.3, 'leaf_l'))):
                m.add([(x - ww / 2, h * 0.24, 0.008 + i * 0.002), (x + ww / 2, h * 0.24, 0.008 + i * 0.002), (x + ww * 0.08, h * 0.24 + hh, 0.008 + i * 0.002)], [(0, 0, 1)] * 3, [(0, 1, 2)], c, 'paper')
            m.box(w, h * 0.24, 0.006, at=(0, 0, 0.008), c='chalk', s='paper', b=0.001)
    with m.part('pic', p, SWAY):
        with m.at(0, 0.33, 0.1, r=TILT):
            m.box(0.66, 0.74, 0.035, at=(0, 0, 0), c='@hull:navy', b=0.01)
    with m.part('art', p, SWAY, 'max<4'):
        with m.at(0, 0.33, 0.1, r=TILT):
            art(m, 0.58, 0.66, (0, 0.04, 0.018))
            m.text('YOU CAN', 0.115, at=(0, 0.075, 0.036), c='ink', depth=0.006)
    # --- HANG IN THERE
    with m.part('a1', p, SWAY, 'a>=1&max<4'):
        with m.at(0, 0.33, 0.1, r=TILT):
            # somebody in a mustard jumper is hanging on by one hand
            m.tube([(-0.3, 0.6, 0.05), (0.05, 0.63, 0.05), (0.3, 0.59, 0.05)], 0.018, 'walnut_d', 'wood', seg=7, smooth=3)
            m.tube([(-0.05, 0.61, 0.065), (-0.06, 0.5, 0.06), (-0.04, 0.43, 0.055)], 0.02, 'mustard', 'fabric', seg=7)
            m.ball(0.024, at=(-0.05, 0.62, 0.068), c='skin2', s='skin', seg=8, rings=6)
            m.ball(0.052, at=(-0.0, 0.44, 0.06), c='skin2', s='skin', seg=12, rings=8)
            m.ball(0.055, 0.04, 0.05, at=(0.0, 0.465, 0.052), c='h_brown', s='matte', seg=10, rings=6)
            m.ball(0.05, 0.075, 0.035, at=(-0.02, 0.33, 0.055), c='mustard', s='fabric', seg=10, rings=8)
            m.tube([(0.02, 0.37, 0.06), (0.08, 0.31, 0.07)], 0.018, 'mustard', 'fabric', seg=6)
            for sx in (-1, 1):
                m.tube([(-0.02 + sx * 0.02, 0.28, 0.055), (-0.02 + sx * 0.035, 0.18, 0.065)], 0.019, 'navy', 'fabric', seg=6)
    # when a big print covers the art, the one who hangs in there moves to the edge of the frame
    with m.part('a1x', p, SWAY, 'a>=1&max>=4'):
        with m.at(0.27, 0.3, 0.17, r=TILT):
            m.tube([(-0.02, 0.02, 0), (-0.03, -0.07, 0.01)], 0.017, 'mustard', 'fabric', seg=7)
            m.ball(0.022, at=(-0.02, 0.03, 0.0), c='skin2', s='skin', seg=8, rings=6)
            m.ball(0.046, at=(0.02, -0.09, 0.01), c='skin2', s='skin', seg=12, rings=8)
            m.ball(0.049, 0.035, 0.045, at=(0.02, -0.068, 0.002), c='h_brown', s='matte', seg=10, rings=6)
            m.ball(0.043, 0.065, 0.032, at=(0.005, -0.185, 0.005), c='mustard', s='fabric', seg=10, rings=8)
            for sx in (-1, 1):
                m.tube([(0.005 + sx * 0.017, -0.23, 0.005), (0.005 + sx * 0.03, -0.31, 0.01)], 0.016, 'navy', 'fabric', seg=6)
    with m.part('a2', p, SWAY, 'a>=2'):
        for i in range(7):
            x = -0.36 + i * 0.12
            y = 1.1 - 0.05 * math.sin(i / 6 * math.pi)
            m.slab([(-0.045, 0), (0.045, 0), (0, -0.1)], 0.008, at=(x, y, -0.06), c=('tomato', 'mustard', 'petrol', 'pink')[i % 4], s='fabric', r=(-90, 0, 0))
        m.tube([(-0.4, 1.12, -0.06), (-0.2, 1.075, -0.06), (0, 1.055, -0.06), (0.2, 1.075, -0.06), (0.4, 1.12, -0.06)], 0.007, 'ink', 'matte', seg=4, smooth=2)
    with m.part('a3', p, BOB, 'a==3'):
        for i, (x, h, c, sl) in enumerate(((-0.27, 0.27, 'skin2', '@trim:tomato'), (-0.09, 0.36, 'skin4', 'petrol'), (0.09, 0.31, 'skin1', '@trim:tomato'), (0.27, 0.38, 'skin3', 'mustard'))):
            m.tube([(x, 0.98, -0.12), (x, 1.0 + h * 0.55, -0.1)], [0.042, 0.036], sl, 'fabric', seg=9)
            m.pad(0.075, 0.085, 0.036, at=(x, 1.0 + h * 0.55, -0.1), c=c, s='skin', b=0.016, n=2)
            for k in range(4):
                m.tube([(x - 0.028 + k * 0.019, 1.07 + h * 0.55, -0.1), (x - 0.032 + k * 0.021, 1.13 + h * 0.55 - abs(k - 1.5) * 0.01, -0.1)], 0.01, c, 'skin', seg=5)
            m.tube([(x - 0.036, 1.03 + h * 0.55, -0.1), (x - 0.066, 1.075 + h * 0.55, -0.1)], 0.011, c, 'skin', seg=5)
    with m.part('a4', p, SWAY, 'a==4'):
        with m.at(0, 0.33, 0.12, r=TILT):
            m.box(0.6, 0.68, 0.02, at=(0, 0.03, 0.0), c='@trim:tomato', s='paper', b=0.003)
            m.lathe([(0.0, 0), (0.2, 0), (0.21, 0.012), (0.2, 0.02), (0, 0.02)], at=(0, 0.42, 0.012), c='brass', s='metal', seg=28, r=FWD)
            m.ball(0.1, 0.11, 0.05, at=(0, 0.44, 0.05), c='skin1', s='skin', seg=16, rings=10)
            m.ball(0.108, 0.075, 0.055, at=(0, 0.51, 0.045), c='h_brown', s='matte', seg=14, rings=8)
            for sx in (-1, 1):
                m.ball(0.013, 0.018, 0.008, at=(sx * 0.035, 0.445, 0.098), c='ink', seg=8, rings=5)
            m.tube([(-0.03, 0.395, 0.094), (0, 0.382, 0.097), (0.03, 0.395, 0.094)], 0.007, 'tomato_d', 'matte', seg=5, smooth=3)
            m.ball(0.13, 0.08, 0.045, at=(0, 0.29, 0.04), c='navy', s='fabric', seg=14, rings=8)
            m.text('BEST', 0.13, at=(0, 0.09, 0.022), c='chalk', depth=0.01)
        m.lathe([(0, 1.02), (0.09, 1.02), (0.085, 1.05), (0.03, 1.07), (0.025, 1.13), (0.1, 1.2), (0.13, 1.3), (0.13, 1.3), (0.11, 1.29), (0, 1.2)], at=(0, 0, -0.12), c='brass', s='metal', seg=22)
        for sx in (-1, 1):
            m.tube([(sx * 0.115, 1.28, -0.12), (sx * 0.19, 1.26, -0.12), (sx * 0.17, 1.17, -0.12), (sx * 0.08, 1.16, -0.12)], 0.013, 'brass', 'metal', seg=6, smooth=3)
    # --- FRAMED PRINT
    with m.part('b1', p, SWAY, 'b>=1'):
        with m.at(0, 0.33, 0.1, r=TILT):
            for sx in (-1, 1):
                m.box(0.065, 0.82, 0.07, at=(sx * 0.335, -0.04, 0.012), c='brass', s='metal', b=0.02)
            for y in (-0.05, 0.72):
                m.box(0.72, 0.065, 0.07, at=(0, y, 0.012), c='brass', s='metal', b=0.02)
            for sx in (-1, 1):
                for y in (-0.02, 0.75):
                    m.ball(0.05, 0.05, 0.04, at=(sx * 0.335, y, 0.03), c='brass', s='metal', seg=12, rings=8)
    with m.part('b2', p, BOB, 'b>=2'):
        for sx in (-1, 1):
            m.cyl(0.055, 0.02, at=(sx * 0.055 - 0.36, 0.98, 0.0), c='petrol', seg=14, r=FWD)
            m.tube([(sx * 0.055 - 0.32, 0.99, 0.01), (sx * 0.055 - 0.32, 0.93, 0.01), (sx * 0.055 - 0.36, 0.89, 0.01)], [0.026, 0.02, 0.006], 'petrol', seg=6, smooth=3)
        m.cyl(0.012, 0.3, at=(-0.36, 0.66, 0.0), c='chrome', s='metal', seg=6)
    with m.part('b3', p, BOB, 'b==3'):
        for sx in (-1, 1):
            for k in (0, 1):
                x = sx * 0.2 + (k - 0.5) * 0.16
                f = 1 if sx < 0 else -1
                m.ring(0.05, 0.022, at=(x, 1.2, -0.08), c='g_blue', s='glow', seg=16, tseg=7, r=FWD)
                m.tube([(x + 0.05 * f, 1.2, -0.08), (x + 0.045 * f, 1.12 if f > 0 else 1.28, -0.08), (x - 0.02 * f, 1.07 if f > 0 else 1.33, -0.08)], [0.022, 0.02, 0.012], 'g_blue', 'glow', seg=6, smooth=3)
        m.pad(0.74, 0.34, 0.04, at=(0, 1.03, -0.12), c='@trim:petrol', b=0.08, n=3)
    with m.part('b4', p, BOB, 'b==4'):
        with m.at(0, 0.3, 0.14, r=TILT):
            m.slab([(-0.33, 0), (0.33, 0), (0.33, 0.66), (0.24, 0.8), (0, 0.88), (-0.24, 0.8), (-0.33, 0.66)], 0.08, c='bone', s='gloss', r=(-90, 0, 0), b=0.018)
            m.text('WE', 0.17, at=(0, 0.55, 0.003), c='@trim:petrol', depth=0.016)
            m.text('BELIEVE', 0.125, at=(0, 0.4, 0.003), c='@trim:petrol', depth=0.016)
            for i in range(3):
                m.box(0.42 - i * 0.07, 0.024, 0.01, at=(0, 0.28 - i * 0.07, 0.002), c='slate', s='matte', b=0.003)
        for sx in (-1, 1):
            m.lathe([(0.05, 0.05), (0.035, 0.09), (0.035, 0.86), (0.08, 0.94), (0.08, 0.96), (0, 0.96)], at=(sx * 0.42, 0, 0.0), c='brass', s='metal', seg=14)
            m.tube([(sx * 0.42, 0.95, 0), (sx * 0.43, 1.05, 0), (sx * 0.41, 1.17, 0)], [0.03, 0.055, 0.035, 0.004], 'g_amber', 'glow', seg=8, smooth=3)
    # --- LED WALL
    with m.part('c1', p, SWAY, 'c>=1'):
        with m.at(0, 0.33, 0.06, r=TILT):
            m.box(0.9, 0.52, 0.03, at=(0, 0.1, -0.01), c='mustard', b=0.01)
            for sx in (-1, 1):
                for y in (0.14, 0.56):
                    bolt(m, (sx * 0.41, y, 0.008), 0.018)
    with m.part('c2', p, BOB, 'c>=2'):
        for x in (-0.2, 0.2):
            m.tube([(x, 1.0, -0.12), (x, 1.13, -0.02), (x, 1.1, 0.12)], 0.013, 'brass', 'metal', seg=6, smooth=4)
            m.lathe([(0.02, 0.06), (0.065, 0.0), (0.06, 0.0), (0.0, 0.045)], at=(x, 1.06, 0.13), c='pine', seg=14, r=(24, 0, 0))
            m.ball(0.035, at=(x, 1.06, 0.135), c='g_warm', s='lamp', seg=10, rings=7)
    with m.part('c3', p, SWAY, 'c==3'):
        m.box(0.03, 0.2, 0.03, at=(0, 0.98, -0.12), c='chrome', s='metal', b=0.006)
        m.slab([(-0.36, 0.1), (-0.27, 0), (0.33, 0), (0.33, 0.27), (-0.27, 0.27), (-0.36, 0.17)], 0.05, at=(0, 1.13, -0.08), c='@trim:mustard', r=(-90, 0, 0), b=0.014)
        m.ring(0.02, 0.008, at=(-0.3, 1.265, -0.075), c='ink', seg=10, tseg=5, r=FWD)
        m.text('AD', 0.2, at=(0.04, 1.2, -0.077), c='ink', depth=0.012)
    with m.part('c4', p, BOB, 'c==4'):
        with m.at(0, 0.3, 0.13, r=TILT):
            m.pad(1.06, 0.8, 0.09, at=(0, 0.02, 0), c='@hull:mustard', b=0.035, n=2)
            cols = ('g_red', 'g_amber', 'g_screen', 'g_blue')
            pic = ('00000000000', '01100000110', '11110001111', '11111011111', '11111111111', '01111111110', '00111111100', '00011111000', '00001110000')
            for j, row in enumerate(pic):
                for i, ch in enumerate(row):
                    m.box(0.074, 0.062, 0.02, at=(-0.44 + i * 0.088, 0.71 - j * 0.075, 0.045), c='g_red' if ch == '1' else 'soot', s='glow' if ch == '1' else 'matte', b=0.008)
    return m


MORE = {'keyboardsmash': keyboardsmash, 'chair': chair, 'replyall': replyall, 'delegation': delegation, 'pomodoro': pomodoro, 'poster': poster}
