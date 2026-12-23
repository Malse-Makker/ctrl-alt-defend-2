"""The office catalogue, first half. Every tower in eight models (see desk.py)."""
from kit import mix
from desk import *  # noqa: F403


# ------------------------------------------------------------------ Coffee Machine
def glass_pot(m, at, k=1.0, full=0.75, handle='ink', turn=-20):
    with m.at(*at, r=(0, turn, 0), s=k):
        m.lathe([(0, 0.006), (0.098, 0.006), (0.122, 0.05), (0.122, 0.05 + 0.1 * full), (0, 0.05 + 0.1 * full)], c='coffee', s='gloss', seg=20)
        m.lathe([(0.1, 0), (0.128, 0.05), (0.126, 0.13), (0.085, 0.19), (0.092, 0.215)], c='glass', s='glass', seg=22)
        m.ring(0.088, 0.013, at=(0, 0.2, 0), c='chrome', s='metal', seg=20, tseg=6)
        m.cyl(0.085, 0.02, at=(0, 0.205, 0), c=handle, seg=18)
        m.tube([(0.085, 0.2, 0), (0.19, 0.19, 0), (0.195, 0.09, 0), (0.125, 0.06, 0)], 0.017, handle, 'gloss', seg=8, smooth=3)


def mug(m, at, r=0.045, c='chalk', turn=0):
    with m.at(*at, r=(0, turn, 0)):
        m.lathe([(0, 0), (r * 0.85, 0), (r, 0.01), (r, r * 1.7), (r, r * 1.7), (r * 0.86, r * 1.7), (r * 0.84, r * 1.4), (0, r * 1.4)], c=c, seg=14)
        m.cyl(r * 0.84, 0.004, at=(0, r * 1.38, 0), c='coffee', seg=12, b=0.001)
        m.tube([(r * 0.95, r * 1.35, 0), (r * 1.6, r * 1.3, 0), (r * 1.55, r * 0.55, 0), (r * 0.95, r * 0.45, 0)], r * 0.16, c, 'gloss', seg=6, smooth=2)


def group_head(m, x, y, z):
    m.cyl(0.05, 0.07, at=(x, y, z), c='chrome', s='metal', seg=16)
    m.cyl(0.058, 0.026, at=(x, y - 0.022, z), c='steel', s='metal', seg=16)
    m.tube([(x, y - 0.008, z + 0.05), (x, y - 0.025, z + 0.2)], [0.014, 0.021], 'walnut', 'wood', seg=8)
    m.tube([(x - 0.015, y - 0.02, z), (x - 0.018, y - 0.055, z)], 0.008, 'chrome', 'metal', seg=6)
    m.tube([(x + 0.015, y - 0.02, z), (x + 0.018, y - 0.055, z)], 0.008, 'chrome', 'metal', seg=6)


SNACK = ('tomato', 'mustard', 'petrol', 'pink', 'lime', 'sky', 'orange', 'bone')


def vending(m, w, h, d, cols, rows, c='orange', at=(0, 0, 0), seed=0):
    with m.at(*at):
        m.pad(w, h, d, c=c, b=0.035, n=2)
        gw, gh = w * 0.64, h * 0.56
        gx, gy = -w * 0.12, h * 0.34
        m.box(gw + 0.04, gh + 0.04, 0.02, at=(gx, gy - 0.02, d / 2 - 0.008), c='chrome', s='metal', b=0.006)
        m.box(gw, gh, 0.012, at=(gx, gy, d / 2 + 0.004), c='ink', s='matte', b=0.003)
        for j in range(rows):
            y = gy + gh * j / rows
            m.box(gw, 0.012, 0.045, at=(gx, y, d / 2 + 0.02), c='g_warm', s='screen', b=0.002)
            for i in range(cols):
                x = gx - gw / 2 + gw * (i + 0.5) / cols
                k = (i * 3 + j * 5 + seed) % len(SNACK)
                m.pad(gw / cols * 0.66, gh / rows * 0.62, 0.035, at=(x, y + 0.014, d / 2 + 0.02), c=SNACK[k], s='gloss', b=0.012, n=1)
        px = w * 0.36
        m.box(w * 0.16, h * 0.2, 0.014, at=(px, h * 0.6, d / 2), c='ink', b=0.004)
        for i in range(2):
            for j in range(3):
                m.box(w * 0.045, h * 0.035, 0.012, at=(px + (i - 0.5) * w * 0.065, h * 0.63 + j * h * 0.052, d / 2 + 0.01), c='chalk', b=0.003)
        m.box(w * 0.1, h * 0.07, 0.016, at=(px, h * 0.46, d / 2), c='brass', s='metal', b=0.004)
        m.box(0.008, h * 0.04, 0.006, at=(px, h * 0.475, d / 2 + 0.014), c='ink', s='matte', b=0.001)
        m.box(w * 0.62, h * 0.13, 0.02, at=(gx, h * 0.1, d / 2 - 0.004), c='chrome', s='metal', b=0.006)
        m.box(w * 0.56, h * 0.1, 0.02, at=(gx, h * 0.115, d / 2 + 0.002), c='ink', s='matte', b=0.004)


def coffee(m, v):
    col = 'orange'
    if v in '12':
        k = 1 if v == '1' else 1.16
        with part(m, 'body', (0, 0, 0), BOB):
            m.pad(0.56, 0.06, 0.6, at=(0, 0, 0.02), c='ink', b=0.028, n=2)
            m.pad(0.52, 0.56 * k, 0.24, at=(0, 0.04, -0.15), c=col, b=0.06, n=3)
            m.pad(0.54, 0.2, 0.52, at=(0, 0.42 * k, -0.02), c=col, b=0.07, n=3)
            m.box(0.545, 0.035, 0.525, at=(0, 0.47 * k, -0.02), c='chalk', b=0.012)
            m.box(0.548, 0.012, 0.528, at=(0, 0.52 * k, -0.02), c='chalk', b=0.004)
            m.cyl(0.13, 0.03, at=(0, 0.055, 0.1), c='chrome', s='metal', seg=20)
            m.cyl(0.085, 0.05, at=(0, 0.385 * k, 0.1), c='ink', seg=18, top=0.11)
            m.cyl(0.03, 0.02, at=(-0.17, 0.555 * k, 0.235), c='g_red', s='screen', seg=12, r=FWD)
            m.pad(0.36, 0.03, 0.3, at=(0, 0.605 * k, -0.04), c='ink', b=0.014, n=1)
            if v == '2':
                m.cyl(0.13, 0.02, at=(0, 0.635 * k, -0.04), c='chrome', s='metal', seg=20)
        glass_pot(m, (0, 0.085, 0.1), 1.1 if v == '1' else 1.28)
        if v == '2':
            with part(m, 'pot2', (0, 0, 0), BOB):
                glass_pot(m, (0, 0.655 * k, -0.04), 1.15, 1.0, 'tomato', 25)
        else:
            mug(m, (0.32, 0, 0.26), 0.05, 'chalk', 40)
        return
    if v == 'a3':
        with part(m, 'body', (0, 0, 0), BOB):
            m.pad(0.76, 0.05, 0.56, at=(0, 0.02, 0.02), c='chrome', s='metal', b=0.02, n=2)
            m.pad(0.68, 0.36, 0.26, at=(0, 0.06, -0.14), c='chrome', s='metal', b=0.04, n=2)
            m.pad(0.76, 0.22, 0.48, at=(0, 0.36, -0.03), c='chrome', s='metal', b=0.06, n=3)
            for x in (-0.37, 0.37):
                m.pad(0.05, 0.56, 0.54, at=(x, 0.03, -0.01), c=col, b=0.024, n=2)
            m.box(0.5, 0.07, 0.012, at=(0, 0.44, 0.212), c=col, b=0.004)
            m.text('ESPRESSO', 0.062, at=(0, 0.455, 0.226), c='chalk')
            for x in (-0.16, 0.16):
                group_head(m, x, 0.31, 0.09)
            m.box(0.56, 0.012, 0.24, at=(0, 0.07, 0.14), c='ink', s='matte', b=0.004)
            for i in range(4):
                m.box(0.56, 0.01, 0.012, at=(0, 0.082, 0.06 + i * 0.05), c='chrome', s='metal', b=0.003)
            for i, x in enumerate((-0.25, -0.13, 0.0, 0.13, 0.25)):
                mug(m, (x, 0.58, -0.08 + 0.05 * (i % 2)), 0.05, ('chalk', col)[i % 2], i * 50)
        mug(m, (-0.16, 0.09, 0.14), 0.04)
        mug(m, (0.16, 0.09, 0.14), 0.04)
        return
    if v == 'a4':
        m.pad(0.82, 0.4, 0.46, at=(0, 0, 0.1), c='walnut_d', s='wood', b=0.02, n=2)
        for i in range(5):
            m.box(0.14, 0.32, 0.014, at=(-0.32 + i * 0.16, 0.04, 0.332), c=col if i % 2 == 0 else 'chalk', b=0.006)
        m.pad(0.88, 0.045, 0.54, at=(0, 0.4, 0.1), c='brass', s='metal', b=0.02, n=2)
        with part(m, 'boiler', (0, 0.44, 0), BOB):
            m.lathe([(0, 0.44), (0.17, 0.44), (0.2, 0.47), (0.2, 0.74), (0.17, 0.82), (0.08, 0.88), (0.03, 0.89), (0.03, 0.93), (0, 0.93)], at=(-0.12, 0, 0.0), c='brass', s='metal', seg=26)
            for y in (0.5, 0.72):
                m.ring(0.203, 0.013, at=(-0.12, y, 0), c=col, seg=26, tseg=6)
            for sx in (-1, 1):
                m.slab([(0, 0), (sx * 0.12, 0.05), (sx * 0.17, 0.14), (sx * 0.08, 0.1), (sx * 0.02, 0.11)], 0.02, at=(-0.12, 0.93, 0.01), c=GOLD, s='metal', r=(-90, 0, 0), b=0.004)
                m.tube([(-0.12 + sx * 0.09, 0.56, 0.17), (-0.12 + sx * 0.09, 0.64, 0.24), (-0.12 + sx * 0.09, 0.78, 0.27)], 0.013, 'chrome', 'metal', seg=7, smooth=3)
                m.cyl(0.02, 0.09, at=(-0.12 + sx * 0.09, 0.76, 0.265), c='walnut', s='wood', seg=10, r=(12, 0, 0))
        for i in range(3):
            mug(m, (0.2 + (i % 2) * 0.12, 0.445, -0.02 + i * 0.12), 0.05, ('chalk', col, 'chalk')[i], i * 60)
        for x in (-0.4, 0.4):
            m.cyl(0.018, 1.16, at=(x, 0, -0.16), c='brass', s='metal', seg=10)
        awning(m, 0.9, 0.52, (0, 1.17, 0.02), col, 7)
        return
    if v == 'a5':
        for x in (-0.27, 0.2):
            m.box(0.06, 0.34, 0.34, at=(x, 0, -0.08), c='soot', b=0.014, taper=(1, 0.6))
        with part(m, 'drum', (-0.03, 0.62, -0.08), SPINX):
            m.cyl(0.29, 0.52, at=(-0.29, 0.62, -0.08), c=col, seg=30, r=SIDE)
            for i in range(6):
                m.box(0.5, 0.02, 0.03, at=(-0.03, 0.61 + 0.288 * Si(i * 60), -0.08 + 0.288 * C(i * 60)), c='chalk', b=0.006, r=(-i * 60, 0, 0))
        for x in (-0.32, 0.23):
            m.cyl(0.32, 0.04, at=(x, 0.62, -0.08), c=GOLD, s='metal', seg=30, r=SIDE)
        m.cyl(0.13, 0.03, at=(0.27, 0.62, -0.08), c='g_amber', s='screen', seg=22, r=SIDE)
        m.ring(0.13, 0.02, at=(0.29, 0.62, -0.08), c=GOLD, s='metal', seg=22, tseg=6, r=SIDE)
        m.tube([(-0.2, 0.86, -0.2), (-0.2, 1.2, -0.24), (-0.2, 1.46, -0.24)], 0.06, 'steel', 'metal', seg=14)
        m.lathe([(0.12, 0), (0.0, 0.08)], at=(-0.2, 1.48, -0.24), c='steel', s='metal', seg=16)
        m.lathe([(0.06, 0), (0.17, 0.2), (0.175, 0.21), (0.15, 0.2), (0, 0.17)], at=(0.06, 0.9, -0.08), c='brass', s='metal', seg=20)
        for i in range(12):
            m.ball(0.032, 0.02, 0.022, at=(0.06 + 0.1 * C(i * 77) * (0.3 + 0.7 * (i % 3) / 2), 1.09 + 0.012 * (i % 3), -0.08 + 0.1 * Si(i * 77) * (0.3 + 0.7 * (i % 3) / 2)), c='coffee', seg=7, rings=5, r=(0, i * 47, 0))
        # what comes out, still smoking
        m.cyl(0.19, 0.1, at=(-0.03, 0.14, 0.27), c='chrome', s='metal', seg=24)
        m.cyl(0.17, 0.01, at=(-0.03, 0.232, 0.27), c='coffee', s='matte', seg=22)
        with part(m, 'rake', (-0.03, 0.25, 0.27), SPINY):
            m.box(0.3, 0.02, 0.03, at=(-0.03, 0.24, 0.27), c='brass', s='metal', b=0.006)
            m.cyl(0.03, 0.05, at=(-0.03, 0.235, 0.27), c=GOLD, s='metal', seg=12)
        for x, z, k in ((0.33, 0.24, 1), (-0.36, 0.3, 0.86)):
            with m.at(x, 0, z, r=(0, x * 60, 0), s=k):
                m.pad(0.22, 0.27, 0.2, c='cork', s='fabric', b=0.07, n=3, puff=0.02)
                m.ring(0.075, 0.026, at=(0, 0.265, 0), c='cork', s='fabric', seg=16, tseg=6)
                m.ball(0.07, 0.03, 0.07, at=(0, 0.27, 0), c='coffee', s='matte', seg=10, rings=6)
        return
    if v == 'b3':
        vending(m, 0.6, 0.98, 0.5, 2, 3, col)
        with m.at(0, 0.98, 0):
            m.pad(0.5, 0.12, 0.3, at=(0, -0.01, 0), c='chalk', b=0.03, n=2)
            m.text('COFFEE', 0.09, at=(0, 0.018, 0.155), c='orange')
        mug(m, (-0.07, 0.115, 0.27), 0.035)
        return
    if v == 'b4':
        vending(m, 0.76, 1.14, 0.54, 4, 4, 'tomato')
        m.pad(0.78, 0.13, 0.4, at=(0, 1.12, 0), c='mustard', b=0.03, n=2)
        m.text('SNACKS', 0.1, at=(0, 1.155, 0.205), c='chalk')
        return
    # b5: a whole wall of it
    vending(m, 0.31, 1.12, 0.4, 2, 5, 'tomato', (-0.3, 0, -0.04), 1)
    vending(m, 0.31, 1.12, 0.4, 2, 5, 'petrol', (0.3, 0, -0.04), 4)
    vending(m, 0.31, 1.22, 0.46, 2, 5, 'orange', (0, 0, 0.0), 2)
    m.pad(0.94, 0.22, 0.3, at=(0, 1.2, 0), c='chalk', b=0.03, n=2)
    m.text('CANTEEN', 0.15, at=(0, 1.255, 0.156), c='tomato')
    for i in range(9):
        m.ball(0.02, at=(-0.42 + i * 0.105, 1.445, 0.1), c='g_warm', s='screen', seg=8, rings=6)
    for i in range(3):
        mug(m, (-0.28 + i * 0.28, 0, 0.35), 0.04, SNACK[i], i * 40)


# ------------------------------------------------------------------ Stapler
def stapler_arm(m, L, W, H, c='tomato', open_=11):
    """A stapler lying on its foot, mouth forward. z runs from -L/2 (hinge) to L/2 (mouth)."""
    m.pad(W * 0.94, 0.035, L, c='soot', b=0.016, n=2)
    m.pad(W * 0.5, 0.02, L * 0.24, at=(0, 0.032, L * 0.33), c='chrome', s='metal', b=0.008, n=1)
    m.pad(W * 0.8, H * 0.62, L * 0.2, at=(0, 0.03, -L * 0.39), c='soot', b=0.03, n=2)
    with m.at(0, H * 0.42, -L * 0.42, r=(-open_, 0, 0)):
        m.pad(W * 0.56, H * 0.3, L * 0.9, at=(0, -H * 0.06, L * 0.46), c='chrome', s='metal', b=0.014, n=2)
        m.pad(W, H * 0.62, L * 0.97, at=(0, H * 0.18, L * 0.455), c=c, b=min(W, H * 0.6) * 0.42, n=4)
        m.pad(W * 0.5, 0.014, L * 0.34, at=(0, H * 0.785, L * 0.62), c=mix(c, 'chalk', 0.35), b=0.006, n=1)
        m.box(W * 0.6, H * 0.24, 0.02, at=(0, -H * 0.06, L * 0.915), c='steel', s='metal', b=0.004)
    m.cyl(0.024, W * 1.02, at=(-W * 0.51, H * 0.5, -L * 0.42), c='chrome', s='metal', seg=12, r=SIDE)


def turntable(m, r=0.2, h=0.05):
    m.cyl(r, h, c='soot', seg=24)
    m.ring(r - 0.03, 0.008, at=(0, h, 0), c='brass', s='metal', seg=24, tseg=5)


def stapler(m, v):
    red = 'tomato'
    if v == '1':
        turntable(m)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            with m.at(0, 0.05, 0.02, r=(-6, 0, 0)):
                stapler_arm(m, 0.82, 0.24, 0.3, red)
        m.pad(0.13, 0.05, 0.08, at=(0.31, 0, 0.3), c='chalk', s='paper', b=0.006, n=1, r=(0, 24, 0))
        m.box(0.134, 0.02, 0.05, at=(0.31, 0.02, 0.3), c='petrol', s='paper', b=0.003, r=(0, 24, 0))
    elif v == '2':
        turntable(m, 0.24)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            with m.at(0, 0.07, 0.03, r=(-8, 0, 0)):
                stapler_arm(m, 1.04, 0.23, 0.33, red, 9)
            for x in (-0.09, 0.09):
                m.box(0.03, 0.13, 0.12, at=(x, 0.03, -0.3), c='chrome', s='metal', b=0.008)
    elif v == 'a3':
        turntable(m, 0.26)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            m.pad(0.46, 0.1, 0.72, at=(0, 0.05, 0), c='soot', b=0.04, n=2)
            m.pad(0.44, 0.34, 0.6, at=(0, 0.2, -0.05), c=red, b=0.11, n=4)
            m.pad(0.45, 0.04, 0.61, at=(0, 0.27, -0.05), c='chalk', b=0.018, n=2)
            m.pad(0.3, 0.12, 0.2, at=(0, 0.21, 0.27), c='chrome', s='metal', b=0.03, n=2)
            m.box(0.2, 0.03, 0.02, at=(0, 0.25, 0.368), c='ink', s='matte', b=0.004)
            m.cyl(0.035, 0.02, at=(-0.12, 0.535, 0.02), c='g_red', s='screen', seg=14)
            m.cyl(0.05, 0.03, at=(0.08, 0.53, 0.02), c='chrome', s='metal', seg=16)
        cord(m, [(0, 0.12, -0.3), (0.05, 0.05, -0.4), (0.24, 0.014, -0.36), (0.36, 0.014, -0.2), (0.36, 0.014, 0.1)])
    elif v == 'a4':
        turntable(m, 0.3)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            for x in (-0.2, 0.2):
                with m.at(x, 0.09, 0.02, r=(-7, 0, 0)):
                    stapler_arm(m, 0.82, 0.24, 0.28, red)
            m.cyl(0.13, 0.52, at=(-0.26, 0.5, -0.2), c='steel', s='metal', seg=22, r=SIDE)
            for x in (-0.27, 0.21):
                m.cyl(0.14, 0.05, at=(x, 0.5, -0.2), c='mustard', seg=22, r=SIDE)
            for i in range(5):
                m.cyl(0.137, 0.014, at=(-0.14 + i * 0.066, 0.5, -0.2), c='chrome', s='metal', seg=22, r=SIDE)
            m.pad(0.18, 0.07, 0.12, at=(0, 0.6, -0.2), c='ink', b=0.02, n=2)
            m.cyl(0.025, 0.02, at=(0, 0.67, -0.2), c='g_red', s='screen', seg=12)
    elif v == 'a5':
        turntable(m, 0.36)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            m.pad(0.94, 0.1, 0.6, at=(0, 0.06, 0.04), c='soot', b=0.03, n=2)
            for x in (-0.42, 0.42):
                m.pad(0.1, 0.72, 0.26, at=(x, 0.1, -0.12), c=red, b=0.04, n=3)
            m.pad(0.94, 0.16, 0.24, at=(0, 0.74, -0.12), c=red, b=0.06, n=3)
            m.box(0.95, 0.03, 0.25, at=(0, 0.8, -0.12), c=GOLD, s='metal', b=0.01)
            m.text('THE BINDERY', 0.075, at=(0, 0.84, 0.002), c='chalk')
            m.cyl(0.03, 0.76, at=(-0.38, 0.56, -0.12), c='chrome', s='metal', seg=12, r=SIDE)
            for i in range(4):
                x = -0.285 + i * 0.19
                m.pad(0.15, 0.4, 0.2, at=(x, 0.34, -0.04), c='chalk' if i % 2 else 'mustard', b=0.03, n=2)
                m.pad(0.1, 0.16, 0.16, at=(x, 0.22, 0.02), c='chrome', s='metal', b=0.014, n=1)
                m.box(0.07, 0.03, 0.04, at=(x, 0.24, 0.11), c='ink', s='matte', b=0.004)
            m.pad(0.8, 0.06, 0.3, at=(0, 0.16, 0.17), c='chalk', s='paper', b=0.01, n=1)
            m.box(0.8, 0.02, 0.302, at=(0, 0.18, 0.17), c='petrol', s='paper', b=0.002)
        with part(m, 'fly', (0.5, 0.62, -0.12), A_SPINX):
            m.ring(0.17, 0.028, at=(0.5, 0.62, -0.12), c=GOLD, s='metal', seg=26, tseg=8, r=SIDE)
            m.box(0.02, 0.33, 0.035, at=(0.5, 0.455, -0.12), c=GOLD, s='metal', b=0.006)
            m.box(0.02, 0.035, 0.33, at=(0.5, 0.602, -0.12), c=GOLD, s='metal', b=0.006)
            m.cyl(0.045, 0.06, at=(0.47, 0.62, -0.12), c='soot', seg=14, r=SIDE)
    elif v == 'b3':
        turntable(m, 0.25)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            m.pad(0.32, 0.06, 0.82, at=(0, 0.05, 0.02), c='soot', b=0.025, n=2)
            m.pad(0.2, 0.42, 0.24, at=(0, 0.09, -0.26), c='slate', b=0.05, n=3)
            m.pad(0.18, 0.14, 0.66, at=(0, 0.3, 0.02), c='chrome', s='metal', b=0.03, n=2)
            m.pad(0.24, 0.17, 0.62, at=(0, 0.38, 0.0), c=red, b=0.06, n=3)
            m.pad(0.16, 0.26, 0.1, at=(0, 0.16, 0.31), c='steel', s='metal', b=0.02, n=2)
            m.tube([(0, 0.46, -0.26), (0, 0.7, 0.0), (0, 0.86, 0.28)], [0.04, 0.035, 0.035], 'steel', 'metal', seg=10)
            m.tube([(0, 0.83, 0.23), (0, 0.93, 0.39)], 0.052, 'ink', 'gloss', seg=12)
    elif v == 'b4':
        turntable(m, 0.28)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            m.pad(0.46, 0.08, 0.84, at=(0, 0.05, 0.02), c='soot', b=0.03, n=2)
            m.pad(0.36, 0.9, 0.28, at=(0, 0.1, -0.24), c=red, b=0.07, n=3)
            m.pad(0.37, 0.05, 0.29, at=(0, 0.74, -0.24), c='chalk', b=0.02, n=2)
            m.pad(0.3, 0.26, 0.56, at=(0, 0.6, 0.08), c=red, b=0.08, n=3)
            m.pad(0.2, 0.2, 0.16, at=(0, 0.4, 0.24), c='chrome', s='metal', b=0.02, n=2)
            for i in range(5):
                m.ring(0.075, 0.016, at=(0, 0.36 - i * 0.035, 0.24), c='steel', s='metal', seg=18, tseg=6)
            m.pad(0.34, 0.1, 0.36, at=(0, 0.13, 0.2), c='chalk', s='paper', b=0.008, n=1)
            m.box(0.345, 0.012, 0.365, at=(0, 0.17, 0.2), c='petrol', s='paper', b=0.002)
            m.cyl(0.07, 0.04, at=(0, 1.0, -0.24), c='mustard', seg=18)
    else:  # b5
        turntable(m, 0.36)
        with part(m, 'gun', (0, 0.05, 0), KICK):
            m.pad(0.74, 0.1, 0.9, at=(0, 0.05, 0), c='soot', b=0.035, n=2)
            # the report itself, all of it
            for i in range(6):
                m.pad(0.5, 0.07, 0.46, at=(0.008 * (i % 2), 0.15 + i * 0.068, 0.17), c='chalk' if i % 2 else 'putty', s='paper', b=0.008, n=1)
            m.box(0.52, 0.02, 0.48, at=(0, 0.555, 0.17), c='petrol', s='paper', b=0.004)
            m.text('REPORT', 0.1, at=(0, 0.3, 0.405), c='petrol')
            for x in (-0.32, 0.32):
                m.cyl(0.05, 1.0, at=(x, 0.12, -0.02), c=GOLD, s='metal', seg=16)
            m.pad(0.84, 0.2, 0.32, at=(0, 1.06, -0.02), c=red, b=0.08, n=3)
            m.box(0.85, 0.03, 0.33, at=(0, 1.13, -0.02), c=GOLD, s='metal', b=0.01)
            m.pad(0.36, 0.34, 0.62, at=(0, 0.72, 0.08), c=red, b=0.1, n=4)
            m.pad(0.26, 0.12, 0.44, at=(0, 0.62, 0.16), c='chrome', s='metal', b=0.03, n=2)
            m.cyl(0.075, 0.2, at=(0, 1.2, -0.02), c='chrome', s='metal', seg=18)
        with part(m, 'top', (0, 1.42, -0.02), A_SPINY):
            m.ring(0.24, 0.028, at=(0, 1.42, -0.02), c=GOLD, s='metal', seg=28, tseg=8)
            for i in range(4):
                m.tube([(0, 1.42, -0.02), (0.24 * C(i * 90), 1.42, -0.02 + 0.24 * Si(i * 90))], 0.02, GOLD, 'metal', seg=7)


# ------------------------------------------------------------------ Computer
def fanfold(m, w, at, n, step=0.05, h=0.02, c='chalk'):
    """Computer paper, folded back and forth into a pile."""
    x, y, z = at
    for i in range(n):
        m.box(w, h * 0.8, 0.26, at=(x + 0.006 * (i % 2), y + i * h, z + 0.012 * ((i * 7) % 3 - 1)), c=c if i % 3 else 'mint', s='paper', b=0.003)


def paper_run(m, w, pts, c='chalk'):
    """A strip of paper through a row of points (y, z)."""
    for (y0, z0), (y1, z1) in zip(pts, pts[1:]):
        m.quad((-w / 2, y1, z1), (w / 2, y1, z1), (w / 2, y0, z0), (-w / 2, y0, z0), c, 'paper', two=True)


def computer(m, v):
    if v in '12':
        big = v == '2'
        turntable(m, 0.22, 0.04)
        with part(m, 'set', (0, 0.04, 0), AIM):
            m.pad(0.6, 0.12, 0.42, at=(0, 0.04, -0.1), c='putty', b=0.04, n=2)
            m.box(0.24, 0.016, 0.01, at=(0.13, 0.095, 0.112), c='ink', s='matte', b=0.003)
            m.cyl(0.016, 0.01, at=(-0.22, 0.1, 0.108), c='g_red', s='screen', seg=10, r=FWD)
            keyboard(m, 8, 3, 0.5, 0.16, (0, 0.045, 0.24), (10, 0, 0))
        with part(m, 'tube', (0, 0.16, -0.08), KICK):
            if not big:
                crt(m, 0.5, 0.42, 0.4, (0, 0.17, -0.1), 'putty', 'g_screen')
                for i in range(3):
                    m.box(0.2 - 0.05 * (i % 2), 0.018, 0.004, at=(-0.03 - 0.025 * (i % 2), 0.42 - i * 0.05, 0.126), c='petrol', s='screen', b=0.001)
            else:
                crt(m, 0.7, 0.56, 0.44, (0, 0.17, -0.1), 'putty', 'g_blue')
                for i, c in enumerate(('tomato', 'orange', 'mustard', 'green', 'cobalt')):
                    m.box(0.08, 0.27, 0.006, at=(-0.16 + i * 0.08, 0.32, 0.146), c=c, s='screen', b=0.002)
                m.box(0.71, 0.03, 0.29, at=(0, 0.215, -0.05), c='petrol', b=0.01)
        return
    if v == 'a3':
        turntable(m, 0.24, 0.04)
        with part(m, 'set', (0, 0.04, 0), KICK):
            crt(m, 0.46, 0.44, 0.4, (-0.19, 0.06, -0.06), 'putty', 'g_screen')
            with m.at(-0.19, 0.27, 0.165):
                m.box(0.17, 0.11, 0.004, at=(0, -0.055, 0), c='chalk', s='paper', b=0.001)
                m.tube([(-0.08, 0.05, 0.005), (0, -0.01, 0.007), (0.08, 0.05, 0.005)], 0.006, 'tomato', 'matte', seg=4, caps=False)
            # trays of mail, all of it for you
            for j in range(4):
                y = 0.05 + j * 0.17
                m.pad(0.34, 0.02, 0.46, at=(0.25, y, 0.0), c='petrol', b=0.008, n=1)
                for x in (0.09, 0.41):
                    m.box(0.014, 0.15, 0.4, at=(x, y + 0.015, -0.02), c='petrol', b=0.005)
                for i in range(3 + j % 2):
                    m.box(0.27, 0.018, 0.36, at=(0.25 + 0.008 * ((i * 5 + j) % 3 - 1), y + 0.022 + i * 0.021, 0.03 + 0.012 * ((i + j) % 3)), c=('chalk', 'bone', 'pink', 'chalk')[(i + j) % 4], s='paper', b=0.003)
            m.pad(0.38, 0.03, 0.48, at=(0.25, 0.73, 0), c='petrol', b=0.012, n=1)
            keyboard(m, 6, 3, 0.36, 0.13, (-0.19, 0.04, 0.27), (10, 0, 0))
        return
    if v in ('a4', 'a5'):
        def cabinet(x, z, h, w, c, k):
            m.pad(w, h, 0.44, at=(x, 0.03, z), c=c, b=0.035, n=2)
            m.box(w - 0.05, h * 0.52, 0.02, at=(x, h * 0.44, z + 0.213), c='soot', b=0.008)
            r = min(w * 0.2, h * 0.17)
            for i, xx in enumerate((-w * 0.22, w * 0.22)):
                reel(m, f'r{k}{i}', r, (x + xx, h * 0.72, z + 0.232), 'chrome', SPINZ)
            m.box(w * 0.3, 0.05, 0.03, at=(x, h * 0.47, z + 0.225), c='chrome', s='metal', b=0.008)
            for i in range(8):
                on = (i * 5 + k * 3) % 4
                m.box(w * 0.065, 0.024, 0.014, at=(x - w * 0.35 + i * w * 0.1, h * 0.34, z + 0.215), c=('g_red', 'g_amber', 'g_screen', 'slate')[on], s='screen' if on < 3 else 'matte', b=0.004)
            for i in range(4):
                m.box(w * 0.7, 0.014, 0.01, at=(x, 0.1 + i * 0.035, z + 0.218), c='putty_d', s='matte', b=0.003)
        if v == 'a4':
            with part(m, 'hum', (0, 0, 0), BOB):
                cabinet(0, -0.1, 1.02, 0.76, 'putty', 0)
                m.pad(0.78, 0.06, 0.46, at=(0, 1.02, -0.1), c='petrol', b=0.025, n=2)
            keyboard(m, 9, 3, 0.56, 0.16, (0, 0.05, 0.27), (12, 0, 0))
            m.pad(0.64, 0.05, 0.24, at=(0, 0, 0.27), c='putty', b=0.02, n=2)
            return
        with part(m, 'hum', (0, 0, 0), BOB):
            cabinet(-0.29, -0.17, 1.2, 0.36, 'putty', 0)
            cabinet(0.29, -0.17, 1.2, 0.36, 'putty', 1)
            m.pad(0.3, 1.34, 0.46, at=(0, 0.03, -0.16), c='petrol', b=0.035, n=2)
            m.pad(0.97, 0.05, 0.47, at=(0, 1.36, -0.16), c=GOLD, s='metal', b=0.02, n=2)
            m.pad(0.24, 0.24, 0.03, at=(0, 0.98, 0.075), c='g_screen', s='screen', b=0.02, n=3, puff=0.01)
            m.text('REPLY', 0.062, at=(0, 1.1, 0.108), c='ink')
            m.text('ALL', 0.085, at=(0, 1.01, 0.108), c='ink')
            for j in range(6):
                for i in range(3):
                    on = (i * 5 + j * 3) % 4
                    m.box(0.05, 0.05, 0.016, at=(-0.07 + i * 0.07, 0.5 + j * 0.072, 0.065), c=('g_red', 'g_amber', 'g_screen', 'g_blue')[on], s='screen', b=0.008)
        m.pad(0.7, 0.2, 0.24, at=(0, 0, 0.27), c='putty', b=0.03, n=2)
        keyboard(m, 10, 3, 0.56, 0.15, (0, 0.195, 0.28), (14, 0, 0))
        for x in (-0.39, 0.39):
            m.cyl(0.05, 0.07, at=(x, 1.4, -0.16), c='tomato', s='screen', seg=14, top=0.035)
        return
    if v == 'b3':
        turntable(m, 0.24, 0.04)
        with part(m, 'set', (0, 0.04, 0), KICK):
            m.pad(0.66, 0.12, 0.44, at=(0, 0.04, -0.1), c='putty', b=0.04, n=2)
            crt(m, 0.58, 0.42, 0.4, (0, 0.15, -0.1), 'putty', 'g_amber')
            m.text('READ?', 0.12, at=(0, 0.33, 0.128), c='ink')
            keyboard(m, 8, 3, 0.5, 0.15, (0, 0.045, 0.24), (10, 0, 0))
            m.pad(0.38, 0.17, 0.26, at=(0, 0.56, -0.08), c='petrol', b=0.05, n=3)
            m.box(0.28, 0.02, 0.03, at=(0, 0.72, -0.08), c='ink', s='matte', b=0.004)
            paper_run(m, 0.24, [(0.73, -0.08), (0.9, -0.1), (1.05, -0.06), (1.12, 0.05), (1.06, 0.16), (0.9, 0.19)])
            for i in range(4):
                m.box(0.16, 0.012, 0.004, at=(0, 0.79 + i * 0.05, -0.088 + 0.004 * i), c='slate', s='matte', b=0.001)
        return
    if v == 'b4':
        m.pad(0.7, 0.1, 0.5, at=(0, 0, -0.06), c='soot', b=0.03, n=2)
        with part(m, 'set', (0, 0.1, 0), KICK):
            m.pad(0.82, 0.3, 0.5, at=(0, 0.1, -0.06), c='putty', b=0.07, n=3)
            m.box(0.83, 0.03, 0.51, at=(0, 0.17, -0.06), c='petrol', b=0.01)
            m.pad(0.62, 0.07, 0.2, at=(0, 0.38, -0.06), c='glass', s='glass', b=0.02, n=2)
            m.cyl(0.05, 0.66, at=(-0.33, 0.42, -0.08), c='ink', seg=16, r=SIDE)
            paper_run(m, 0.5, [(0.42, -0.12), (0.6, -0.2), (0.86, -0.22), (0.98, -0.16), (1.0, -0.04), (0.92, 0.06), (0.72, 0.16), (0.5, 0.26), (0.3, 0.32), (0.12, 0.36)])
            for i in range(5):
                m.box(0.36 - 0.1 * (i % 2), 0.014, 0.004, at=(-0.05 * (i % 2), 0.56 + i * 0.065, -0.17 - 0.008 * i), c='slate', s='matte', b=0.001, r=(-6, 0, 0))
            for x in (-0.23, 0.23):
                m.box(0.014, 0.5, 0.005, at=(x, 0.44, 0.22), c='mint', s='paper', b=0.001, r=(-36, 0, 0))
            knob(m, 0.06, (0.41, 0.25, -0.06), 'ink', 0.05, SIDE, None)
            for i, c in enumerate(('g_screen', 'g_amber', 'g_red')):
                m.cyl(0.02, 0.012, at=(-0.32 + i * 0.07, 0.28, 0.185), c=c, s='screen', seg=10, r=FWD)
        fanfold(m, 0.5, (0, 0, 0.3), 5)
        return
    # b5: nobody has ever read all of it
    fanfold(m, 0.66, (0, 0, -0.02), 28, h=0.031)
    m.pad(0.8, 0.04, 0.5, at=(0, 0.87, -0.04), c=GOLD, s='metal', b=0.016, n=2)
    paper_run(m, 0.56, [(0.93, 0.12), (0.88, 0.24), (0.66, 0.29), (0.42, 0.3), (0.2, 0.33), (0.06, 0.38), (0.02, 0.46)])
    for i in range(9):
        m.box(0.44 if i % 4 != 3 else 0.24, 0.016, 0.004, at=(0 if i % 4 != 3 else -0.1, 0.24 + i * 0.062, 0.31 - 0.002 * i), c='slate', s='matte', b=0.001)
    with part(m, 'set', (0, 0.9, 0), KICK):
        m.pad(0.68, 0.12, 0.46, at=(0, 0.9, -0.06), c='petrol', b=0.04, n=2)
        crt(m, 0.62, 0.46, 0.42, (0, 1.0, -0.08), 'putty', 'g_amber')
        m.text('I AGREE', 0.1, at=(0, 1.24, 0.13), c='ink')
        m.pad(0.3, 0.07, 0.01, at=(0, 1.12, 0.128), c='tomato', s='screen', b=0.004, n=1)


# ------------------------------------------------------------------ Headphones
def headphones_on(m, r, at, c, pad='walnut_d', band=0.028, cup=0.6, tilt=0, metal='chrome'):
    """A pair, seen from the front: the band goes over the top, the cups hang left and right."""
    with m.at(*at, r=(tilt, 0, 0)):
        pts = [(r * C(a), r * Si(a), 0) for a in range(0, 181, 15)]
        m.tube(pts, band, c, 'gloss', seg=10)
        m.tube([(p[0] * 0.9, p[1] * 0.9, 0) for p in pts[3:-3]], band * 0.95, pad, 'fabric', seg=8)
        for sx in (-1, 1):
            m.box(0.02, r * 0.5, 0.05, at=(sx * r, -r * 0.42, 0), c=metal, s='metal', b=0.006)
            m.cyl(r * cup, r * 0.24, at=(sx * r * 1.0, -r * 0.36, 0), c=c, seg=22, r=(0, 0, -90 * sx), b=r * 0.09)
            m.cyl(r * cup * 0.55, 0.014, at=(sx * r * 1.235, -r * 0.36, 0), c=metal, s='metal', seg=18, r=(0, 0, -90 * sx), b=0.004)
            m.ring(r * cup * 0.68, r * 0.13, at=(sx * r * 0.92, -r * 0.36, 0), c=pad, s='fabric', seg=20, tseg=8, r=(0, 0, 90))


def stand(m, h, at=(0, 0, 0), c='walnut', w=0.09):
    x, y, z = at
    m.lathe([(0, 0), (0.19, 0), (0.19, 0.02), (0.15, 0.04), (0.05, 0.06), (0, 0.06)], at=at, c=c, s='wood', seg=26)
    m.cyl(0.026, h - 0.05, at=(x, y + 0.05, z), c='brass', s='metal', seg=12)
    m.pad(w * 2, 0.05, 0.13, at=(x, y + h - 0.03, z), c=c, s='wood', b=0.024, n=3)


def speaker(m, w, h, d, at, c='walnut', big=None, ring='chrome', name=None):
    x, y, z = at
    m.pad(w, h, d, at=at, c=c, s='wood' if 'walnut' in c else 'gloss', b=0.025, n=2)
    m.box(w * 0.9, h * 0.92, 0.012, at=(x, y + h * 0.04, z + d / 2 - 0.003), c='soot', s='fabric', b=0.004)
    r = min(w * 0.4, h * 0.3)
    with part(m, name or f'c{x:.2f}{y:.2f}', (x, y, z), 27):
        cone(m, r, (x, y + h * 0.36, z + d / 2 - 0.05), 'ink', ring)
        cone(m, r * 0.45, (x, y + h * 0.8, z + d / 2 - 0.05), 'ink', ring)


def headphones(m, v):
    c = 'mustard'
    if v == '1':
        stand(m, 0.62)
        with part(m, 'on', (0, 0.4, 0), BOB):
            headphones_on(m, 0.235, (0, 0.42, 0), c, cup=0.62)
        cord(m, [(0.24, 0.2, 0), (0.28, 0.06, 0.1), (0.2, 0.012, 0.26), (0, 0.012, 0.32), (-0.2, 0.012, 0.28)], 'ink', 0.01)
    elif v == '2':
        stand(m, 0.72)
        with part(m, 'on', (0, 0.4, 0), BOB):
            headphones_on(m, 0.27, (0, 0.46, 0), c, 'walnut_d', 0.045, 0.82)
        m.pad(0.22, 0.05, 0.14, at=(0, 0, 0.3), c='ink', b=0.02, n=2)
        knob(m, 0.035, (0, 0.05, 0.3), 'brass', 0.03, None, None)
    elif v == 'a3':
        with part(m, 'amp', (0, 0, 0), BOB):
            feet(m, 0.32, 0.18)
            m.pad(0.84, 0.32, 0.5, at=(0, 0.02, -0.04), c='walnut', s='wood', b=0.03, n=2)
            m.box(0.77, 0.25, 0.02, at=(0, 0.055, 0.21), c='chrome', s='metal', b=0.006)
            for x in (-0.26, -0.06):
                m.pad(0.17, 0.11, 0.02, at=(x, 0.165, 0.222), c='g_warm', s='screen', b=0.01, n=2)
                m.box(0.005, 0.08, 0.004, at=(x + 0.01, 0.175, 0.244), c='tomato', s='matte', b=0.001, r=(0, 0, -24 if x < -0.1 else 14))
            knob(m, 0.075, (0.2, 0.19, 0.228), 'soot', 0.05, FWD, 'chalk')
            for i in range(5):
                knob(m, 0.024, (-0.32 + i * 0.085, 0.1, 0.228), 'chrome', 0.03)
            m.cyl(0.02, 0.014, at=(0.33, 0.1, 0.228), c='g_red', s='screen', seg=10, r=FWD)
            for i in range(6):
                m.box(0.5, 0.01, 0.018, at=(0, 0.335, -0.2 + i * 0.05), c='ink', s='matte', b=0.003)
        with part(m, 'on', (0, 0.34, 0), BOB):
            headphones_on(m, 0.25, (0, 0.52, -0.04), c, 'walnut_d', 0.036, 0.72)
    elif v == 'a4':
        with part(m, 'deck', (0, 0, 0), BOB):
            feet(m, 0.3, 0.26)
            m.pad(0.84, 0.17, 0.72, at=(0, 0.02, 0), c='walnut', s='wood', b=0.03, n=2)
            m.pad(0.8, 0.02, 0.68, at=(0, 0.185, 0), c='bone', b=0.008, n=1)
        with part(m, 'disc', (-0.09, 0.2, 0), SPINY):
            m.cyl(0.3, 0.02, at=(-0.09, 0.2, 0.0), c='chrome', s='metal', seg=32)
            m.cyl(0.285, 0.014, at=(-0.09, 0.219, 0.0), c='ink', s='gloss', seg=32, b=0.004)
            for r in (0.24, 0.19, 0.145):
                m.ring(r, 0.003, at=(-0.09, 0.233, 0.0), c='slate', s='gloss', seg=30, tseg=4)
            m.cyl(0.1, 0.006, at=(-0.09, 0.232, 0.0), c=c, s='paper', seg=22, b=0.001)
            m.box(0.12, 0.004, 0.03, at=(-0.09, 0.237, 0.0), c='tomato', s='paper', b=0.001)
            m.cyl(0.012, 0.04, at=(-0.09, 0.232, 0.0), c='chrome', s='metal', seg=8)
        m.cyl(0.055, 0.05, at=(0.31, 0.2, -0.22), c='chrome', s='metal', seg=16)
        m.tube([(0.31, 0.27, -0.24), (0.31, 0.27, 0.0), (0.19, 0.255, 0.18)], 0.014, 'chrome', 'metal', seg=8, smooth=2)
        m.box(0.05, 0.03, 0.09, at=(0.175, 0.235, 0.2), c='ink', b=0.008, r=(0, -34, 0))
        knob(m, 0.035, (0.31, 0.205, 0.25), 'brass', 0.03, None, None)
        with part(m, 'on', (0, 0.4, 0), BOB):
            m.cyl(0.02, 0.42, at=(-0.09, 0.24, -0.3), c='brass', s='metal', seg=10)
            headphones_on(m, 0.24, (-0.09, 0.62, -0.29), c, 'walnut_d', 0.034, 0.72)
    elif v == 'a5':
        for i, (x, w) in enumerate(((-0.24, 0.45), (0.24, 0.45))):
            speaker(m, w, 0.64, 0.42, (x, 0, -0.08), 'walnut', ring=GOLD)
            speaker(m, w, 0.52, 0.38, (x, 0.65, -0.1), 'walnut', ring=GOLD)
        m.pad(0.96, 0.05, 0.42, at=(0, 1.17, -0.09), c=GOLD, s='metal', b=0.02, n=2)
        with part(m, 'on', (0, 1.2, 0), BOB):
            headphones_on(m, 0.3, (0, 1.38, -0.08), c, 'walnut_d', 0.05, 0.72, metal=GOLD)
        m.pad(0.4, 0.13, 0.16, at=(0, 0, 0.29), c='bone', b=0.03, n=2)
        for i in range(4):
            knob(m, 0.028, (-0.13 + i * 0.087, 0.07, 0.37), 'tomato' if i == 0 else 'soot', 0.024, FWD, 'chalk')
    elif v == 'b3':
        # somebody made of plaster, who hears nothing at all
        m.cyl(0.17, 0.05, c='soot', seg=24)
        m.lathe([(0, 0.05), (0.15, 0.05), (0.12, 0.1), (0.075, 0.16), (0.075, 0.24), (0.12, 0.28), (0, 0.3)], c='chalk', s='matte', seg=22)
        m.ball(0.17, 0.215, 0.19, at=(0, 0.45, 0.0), c='chalk', s='matte', seg=22, rings=16)
        m.ball(0.022, 0.05, 0.05, at=(0, 0.43, 0.18), c='chalk', s='matte', seg=10, rings=8)
        for x in (-0.065, 0.065):
            m.tube([(x - 0.035, 0.482, 0.178), (x, 0.47, 0.187), (x + 0.035, 0.482, 0.178)], 0.006, 'slate', 'matte', seg=5, smooth=2)
        m.tube([(-0.035, 0.36, 0.16), (0.0, 0.352, 0.167), (0.035, 0.36, 0.16)], 0.006, 'slate', 'matte', seg=5, smooth=2)
        with part(m, 'on', (0, 0.4, 0), BOB):
            headphones_on(m, 0.235, (0, 0.5, 0), 'sky_d', 'ink', 0.048, 0.78)
    elif v == 'b4':
        # half a shell on a leg, with felt on the inside
        m.lathe([(0, 0), (0.28, 0), (0.28, 0.025), (0.06, 0.05), (0, 0.05)], c='chrome', s='metal', seg=28)
        m.cyl(0.04, 0.3, at=(0, 0.04, -0.1), c='chrome', s='metal', seg=14)
        with m.at(0, 0.68, -0.06):
            m.lathe([(0.06, -0.42), (0.25, -0.36), (0.37, -0.18), (0.41, 0.04), (0.37, 0.24), (0.24, 0.38), (0, 0.44)], c='sky_d', seg=28, arc=(160, 380))
            m.lathe([(0, 0.4), (0.22, 0.345), (0.335, 0.22), (0.375, 0.04), (0.335, -0.165), (0.22, -0.33), (0.05, -0.38)], c='walnut_d', s='fabric', seg=28, arc=(160, 380))
            for a in (160, 380):
                m.tube([(r * C(a), y, r * Si(a)) for r, y in ((0.055, -0.4), (0.235, -0.345), (0.355, -0.17), (0.392, 0.04), (0.355, 0.23), (0.23, 0.362), (0, 0.42))], 0.024, 'chrome', 'metal', seg=8, smooth=2)
            m.cyl(0.05, 0.06, at=(0, 0.28, -0.04), c='g_warm', s='screen', seg=14)
        with part(m, 'on', (0, 0.6, 0), BOB):
            headphones_on(m, 0.19, (0, 0.68, 0.06), c, 'ink', 0.036, 0.72)
        m.pad(0.4, 0.06, 0.24, at=(0, 0.3, 0.0), c=c, s='fabric', b=0.028, n=3)
    else:  # b5
        m.lathe([(0, 0), (0.32, 0), (0.32, 0.03), (0.08, 0.07), (0, 0.07)], c=GOLD, s='metal', seg=30)
        m.cyl(0.05, 0.16, at=(0, 0.05, 0), c=GOLD, s='metal', seg=14)
        with m.at(0, 0.72, 0, r=(-14, 0, 0)):
            R_ = 0.54
            # a ball with a window in front: turned around z, open towards +z
            with m.at(0, 0, 0, r=FWD):
                prof = [(R_ * Si(a), -R_ * C(a)) for a in range(0, 131, 10)]
                m.lathe([(r, y) for r, y in prof], c='chalk', seg=34)
                inner = [((R_ - 0.05) * Si(a), -(R_ - 0.05) * C(a)) for a in range(130, -1, -10)]
                m.lathe(inner, c='rose', s='fabric', seg=34)
            m.ring(R_ * Si(131) - 0.01, 0.035, at=(0, 0, -R_ * C(131) - 0.01), c=GOLD, s='metal', seg=36, tseg=8, r=FWD)
            m.pad(0.62, 0.16, 0.44, at=(0, -0.42, -0.02), c='tomato', s='fabric', b=0.07, n=3, puff=0.03)
            m.pad(0.56, 0.36, 0.14, at=(0, -0.26, -0.3), c='tomato', s='fabric', b=0.06, n=3, puff=0.03, r=(-14, 0, 0))
        with part(m, 'on', (0, 0.7, 0), BOB):
            headphones_on(m, 0.215, (0, 0.71, 0.06), 'sky_d', 'ink', 0.044, 0.76, metal=GOLD)


# ------------------------------------------------------------------ Rubber Stamp
def hand_stamp(m, k, wood='walnut', block='soot', collar='brass', w=0.3, d=0.2, pad_='tomato'):
    """Standing on its rubber. Height about 0.6 times k."""
    with m.at(0, 0, 0, s=k):
        m.box(w, 0.035, d, c=pad_, s='matte', b=0.008)
        m.pad(w + 0.03, 0.09, d + 0.03, at=(0, 0.032, 0), c=block, s='wood' if 'walnut' in block else 'gloss', b=0.02, n=2)
        m.lathe([(0, 0.12), (0.06, 0.12), (0.065, 0.14), (0.045, 0.165), (0.04, 0.165), (0.036, 0.22), (0.05, 0.3), (0.082, 0.38), (0.092, 0.44), (0.075, 0.5), (0.035, 0.53), (0, 0.535)], c=wood, s='wood' if 'walnut' in wood else 'metal' if wood in ('brass', GOLD) else 'gloss', seg=22)
        m.ring(0.05, 0.014, at=(0, 0.165, 0), c=collar, s='metal', seg=20, tseg=6)


def imprint(m, txt, size, at, w, h, r=None, c='tomato'):
    """A form with a red stamp across it."""
    with m.at(*at, r=r):
        m.box(w, h, 0.012, c='chalk', s='paper', b=0.003)
        for i in range(4):
            m.box(w * 0.74, h * 0.025, 0.004, at=(0, h * (0.14 + 0.2 * i), 0.006), c='putty_d', s='matte', b=0.0005)
        with m.at(0, h * 0.5, 0.01, r=(0, 0, 11)):
            tw = size * 0.62 * len(txt) + size * 0.5
            for y in (-size * 0.66, size * 0.6):
                m.box(tw, size * 0.09, 0.004, at=(0, y, 0), c=c, s='matte', b=0.0005)
            for x in (-tw / 2, tw / 2):
                m.box(size * 0.09, size * 1.35, 0.004, at=(x, -size * 0.66, 0), c=c, s='matte', b=0.0005)
            m.text(txt, size, at=(0, -size * 0.34, 0.002), c=c)


def ink_tin(m, at, r=None, k=1.0, c='tomato'):
    with m.at(*at, r=r, s=k):
        m.pad(0.26, 0.05, 0.18, c='chrome', s='metal', b=0.012, n=1)
        m.box(0.23, 0.012, 0.15, at=(0, 0.045, 0), c=c, s='fabric', b=0.004)
        m.pad(0.26, 0.02, 0.18, at=(0, 0.045, -0.1), c='chrome', s='metal', b=0.008, n=1, r=(-105, 0, 0))


def stamp(m, v):
    if v == '1':
        imprint(m, 'NO', 0.13, (-0.2, 0, -0.3), 0.34, 0.44, (-14, 14, 0))
        ink_tin(m, (0.25, 0, -0.2), (0, -20, 0), 1.0)
        with part(m, 'slam', (0, 0.42, 0), SLAM):
            with m.at(0.04, 0, 0.12):
                hand_stamp(m, 1.05)
    elif v == '2':
        imprint(m, 'NO', 0.17, (-0.17, 0, -0.33), 0.42, 0.54, (-14, 12, 0))
        ink_tin(m, (0.27, 0, -0.18), (0, -16, 0), 1.25)
        with part(m, 'slam', (0, 0.45, 0), SLAM):
            with m.at(0.03, 0, 0.12):
                hand_stamp(m, 1.3, 'tomato_d', 'walnut_d')
    elif v == 'a3':
        imprint(m, 'DENIED', 0.09, (0, 0, -0.34), 0.62, 0.62, (-10, 0, 0))
        with part(m, 'slam', (0, 0.5, 0), SLAM):
            with m.at(0, 0, 0.08):
                hand_stamp(m, 1.42, 'brass', 'brass', 'tomato', 0.36, 0.24)
                m.box(0.2, 0.07, 0.01, at=(0, 0.08, 0.19), c='tomato', b=0.003)
                m.text('NO', 0.06, at=(0, 0.092, 0.198), c='chalk')
    elif v == 'a4':
        imprint(m, 'FINAL', 0.12, (0, 0.0, -0.36), 0.74, 0.86, (-8, 0, 0))
        with part(m, 'slam', (0, 0.55, 0), SLAM):
            with m.at(0, 0, 0.08):
                m.box(0.62, 0.05, 0.42, c='tomato', s='matte', b=0.01)
                m.pad(0.68, 0.2, 0.48, at=(0, 0.045, 0), c='soot', b=0.04, n=3)
                for i in range(5):
                    m.box(0.07, 0.13, 0.006, at=(-0.26 + i * 0.13, 0.08, 0.238), c=SIGNAL, b=0.001, r=(0, 0, -24))
                m.lathe([(0, 0.24), (0.13, 0.24), (0.14, 0.27), (0.09, 0.31), (0.07, 0.4), (0.09, 0.52), (0.15, 0.64), (0.165, 0.73), (0.13, 0.83), (0.06, 0.87), (0, 0.875)], c='tomato', seg=26)
                m.ring(0.105, 0.022, at=(0, 0.3, 0), c='brass', s='metal', seg=24, tseg=7)
    elif v == 'a5':
        with part(m, 'slam', (0, 0.6, 0), SLAM):
            m.box(0.8, 0.06, 0.74, c='tomato_d', s='matte', b=0.012)
            m.pad(0.88, 0.42, 0.8, at=(0, 0.05, 0), c='tomato', b=0.07, n=3)
            m.box(0.89, 0.035, 0.81, at=(0, 0.1, 0), c=GOLD, s='metal', b=0.012)
            m.text('NO', 0.32, at=(0, 0.17, 0.402), c='chalk', depth=0.012)
            m.lathe([(0, 0.46), (0.21, 0.46), (0.23, 0.5), (0.13, 0.56), (0.1, 0.7), (0.13, 0.88), (0.21, 1.02), (0.24, 1.14), (0.19, 1.28), (0.09, 1.35), (0, 1.36)], c='walnut', s='wood', seg=30)
            m.ring(0.15, 0.034, at=(0, 0.55, 0), c=GOLD, s='metal', seg=28, tseg=8)
            m.ring(0.235, 0.016, at=(0, 1.12, 0), c=GOLD, s='metal', seg=30, tseg=6)
            m.ball(0.075, at=(0, 1.4, 0), c=GOLD, s='metal', seg=16, rings=12)
    elif v in ('b3', 'b4'):
        def selfinker(x, z, k, c, name, txt):
            with part(m, name, (0, 0.34, 0), SLAM):
                with m.at(x, 0, z, s=k):
                    for sx in (-0.17, 0.17):
                        m.pad(0.05, 0.34, 0.24, at=(sx, 0, 0), c='ink', b=0.02, n=2)
                    m.pad(0.39, 0.05, 0.26, c='ink', b=0.02, n=2)
                    m.pad(0.39, 0.09, 0.26, at=(0, 0.28, 0), c='ink', b=0.03, n=2)
                    m.box(0.29, 0.09, 0.14, at=(0, 0.06, 0), c='tomato', s='fabric', b=0.01)
                    m.pad(0.33, 0.34, 0.2, at=(0, 0.36, 0), c=c, b=0.06, n=3)
                    m.pad(0.24, 0.13, 0.02, at=(0, 0.45, 0.095), c='chalk', s='paper', b=0.006, n=1)
                    m.text(txt, 0.075, at=(0, 0.485, 0.118), c='tomato')
                    m.pad(0.26, 0.05, 0.14, at=(0, 0.69, 0), c='ink', b=0.02, n=2)
        if v == 'b3':
            sheet(m, 0.4, 0.5, (0.12, 0, 0.06), (0, 12, 0), lines=5)
            sheet(m, 0.4, 0.5, (0.02, 0.007, 0.08), (0, -4, 0), 'pink', lines=5)
            selfinker(0, 0.02, 1.15, 'pine', 's1', 'NO')
        else:
            sheet(m, 0.34, 0.44, (-0.21, 0, 0.14), (0, 6, 0), lines=5)
            sheet(m, 0.34, 0.44, (0.21, 0, 0.14), (0, -5, 0), 'pink', lines=5)
            selfinker(-0.215, 0.02, 1.02, 'pine', 's1', '12')
            selfinker(0.215, 0.02, 1.02, 'petrol', 's2', 'DEC')
            m.pad(0.84, 0.06, 0.16, at=(0, 1.0, -0.26), c='chrome', s='metal', b=0.025, n=2)
            for x in (-0.38, 0.38):
                m.cyl(0.025, 1.0, at=(x, 0, -0.26), c='chrome', s='metal', seg=12)
            for i in range(6):
                m.cyl(0.05, 0.1, at=(-0.33 + i * 0.11, 1.09, -0.26), c='chalk' if i % 2 else 'pine', seg=16, r=SIDE)
    else:  # b5
        # pigeonholes full of forms, and four stamps that never stop
        m.pad(0.94, 1.18, 0.26, at=(0, 0, -0.3), c='walnut', s='wood', b=0.02, n=2)
        for i in range(4):
            for j in range(4):
                x, y = -0.33 + i * 0.22, 0.34 + j * 0.2
                m.box(0.19, 0.17, 0.02, at=(x, y, -0.175), c='walnut_d', s='matte', b=0.003)
                for k in range(2 + (i + j) % 3):
                    m.box(0.16, 0.024, 0.05, at=(x, y + 0.006 + k * 0.028, -0.155), c=('chalk', 'pink', 'mint')[(i + j + k) % 3], s='paper', b=0.003)
        m.pad(0.98, 0.06, 0.32, at=(0, 1.17, -0.3), c=GOLD, s='metal', b=0.02, n=2)
        for i in range(4):
            x = -0.345 + i * 0.23
            m.box(0.2, 0.04 + 0.016 * i, 0.28, at=(x, 0, 0.14), c=('chalk', 'pink', 'mint', 'bone')[i], s='paper', b=0.004)
            with part(m, f's{i}', (0, 0.24 + 0.07 * (i % 3), 0), SLAM):
                with m.at(x, 0.045 + 0.016 * i, 0.12):
                    hand_stamp(m, 0.86, ('pine', 'petrol', 'mustard', 'tomato')[i], 'soot', GOLD, 0.2, 0.2)


# ------------------------------------------------------------------ Sticky Notes
def note_pad(m, w, h, at, r=None, c=NOTE, txt=None, size=0.07, ink='ink'):
    """A block of notes with the top one curling up."""
    with m.at(*at, r=r):
        m.box(w, h, w, c=mix(c, 'chalk', 0.12), s='paper', b=0.004)
        for i in range(max(1, int(h / 0.035))):
            m.box(w + 0.002, 0.003, w + 0.002, at=(0, 0.02 + i * 0.035, 0), c=mix(c, 'ink', 0.25), s='paper', b=0.001)
        y = h
        m.quad((-w / 2, y + 0.003, w * 0.2), (w / 2, y + 0.003, w * 0.2), (w / 2, y + 0.003, -w / 2), (-w / 2, y + 0.003, -w / 2), c, 'paper', two=True)
        m.quad((-w / 2, y + 0.05, w * 0.5), (w / 2, y + 0.075, w * 0.48), (w / 2, y + 0.003, w * 0.2), (-w / 2, y + 0.003, w * 0.2), c, 'paper', two=True)
        if txt:
            with m.at(0, y + 0.004, -w * 0.02, r=(-90, 0, 0)):
                m.text(txt, size, at=(0, 0, 0), c=ink)


def stuck(m, w, at, r=None, c=NOTE, txt=None, size=0.06, ink='ink'):
    """One note on something that stands up."""
    with m.at(*at, r=r):
        m.box(w, w, 0.006, at=(0, -w / 2, 0), c=c, s='paper', b=0.001)
        if txt:
            m.text(txt, size, at=(0, -size * 0.35, 0.0065), c=ink)
        else:
            for i in range(2):
                m.box(w * 0.62, w * 0.07, 0.003, at=(0, w * (0.1 - i * 0.24), 0.005), c=mix(c, 'ink', 0.55), s='matte', b=0.0005)


NEON = (NOTE, '#f08aa8', '#9fd06a', '#f2934a', '#86c5dc')


def shoe(m, at, r=None, k=1.0, c='walnut_d', notes=2):
    with m.at(*at, r=r, s=k):
        m.pad(0.2, 0.05, 0.5, c='ink', s='matte', b=0.022, n=2)
        m.pad(0.19, 0.14, 0.26, at=(0, 0.045, 0.1), c=c, b=0.066, n=4)
        m.pad(0.185, 0.24, 0.24, at=(0, 0.045, -0.12), c=c, b=0.05, n=3)
        m.pad(0.13, 0.02, 0.17, at=(0, 0.275, -0.12), c='ink', s='matte', b=0.008, n=1)
        for i in range(3):
            m.tube([(-0.05, 0.185 + i * 0.03, 0.05 - i * 0.045), (0.05, 0.185 + i * 0.03, 0.05 - i * 0.045)], 0.009, 'chalk', 'matte', seg=5)
        for i in range(notes):
            stuck(m, 0.13, (0.1, 0.13 + 0.02 * (i % 2), -0.14 + i * 0.16), (0, 90, 8 - 14 * i), NEON[i % 5])


def notes(m, v):
    if v in '12':
        m.pad(0.66, 0.07, 0.62, at=(0, 0, -0.02), c='walnut_d', s='wood', b=0.03, n=2)
        if v == '1':
            with part(m, 'pads', (0, 0.1, 0), KICK):
                note_pad(m, 0.5, 0.2, (-0.02, 0.1, 0.0), (24, 0, 0), NOTE, 'NOT NOW', 0.1)
                m.pad(0.54, 0.2, 0.1, at=(0, 0.06, -0.24), c='tomato', b=0.03, n=2)
        else:
            with part(m, 'pads', (0, 0.1, 0), KICK):
                note_pad(m, 0.36, 0.3, (-0.2, 0.08, 0.02), (20, 8, 0), NEON[1], 'NO', 0.15)
                note_pad(m, 0.36, 0.42, (0.2, 0.08, -0.06), (20, -8, 0), NEON[2], 'NOT NOW', 0.066)
                note_pad(m, 0.3, 0.14, (0.0, 0.06, 0.24), (16, 0, 0), NOTE, 'LATER', 0.082)
        m.cyl(0.026, 0.34, at=(0.35, 0.02, 0.28), c='mustard' if v == '1' else 'tomato', seg=6, r=(0, 0, 60))
        m.cyl(0.026, 0.06, at=(0.35 - 0.34 * Si(60), 0.02 + 0.34 * C(60), 0.28), c='cork', s='wood', seg=6, r=(0, 0, 60), top=0.004)
    elif v == 'a3':
        # the spike everything urgent ends up on
        m.lathe([(0, 0), (0.26, 0), (0.26, 0.03), (0.2, 0.06), (0.04, 0.08), (0, 0.08)], c='soot', seg=28)
        m.cyl(0.014, 0.98, at=(0, 0.06, 0), c='chrome', s='metal', seg=8, top=0.004)
        with part(m, 'pads', (0, 0.1, 0), A_BOB):
            for i in range(9):
                a = (i * 37) % 50 - 25
                with m.at(0, 0.1 + i * 0.068, 0, r=((i * 5) % 9 - 4, a, (i * 7) % 11 - 5)):
                    m.box(0.42, 0.012, 0.42, c='tomato' if i % 3 else '#f08a72', s='paper', b=0.002)
            with m.at(0, 0.76, 0.02, r=(58, 0, 0)):
                m.box(0.44, 0.012, 0.4, at=(0, 0, 0), c='tomato', s='paper', b=0.002)
                with m.at(0, 0.014, 0.05, r=(-90, 0, 0)):
                    m.text('URGENT', 0.1, at=(0, 0, 0), c='chalk')
    elif v == 'a4':
        # somebody's jacket. They have no idea.
        m.lathe([(0, 0), (0.2, 0), (0.2, 0.03), (0.05, 0.05), (0, 0.05)], c='brass', s='metal', seg=26)
        m.cyl(0.022, 1.12, at=(0, 0.04, -0.02), c='brass', s='metal', seg=10)
        with part(m, 'coat', (0, 0.9, 0), A_BOB):
            m.pad(0.56, 0.68, 0.26, at=(0, 0.24, 0), c='navy', s='fabric', b=0.1, n=4)
            m.pad(0.66, 0.16, 0.24, at=(0, 0.8, 0), c='navy', s='fabric', b=0.075, n=3)
            for sx in (-1, 1):
                m.tube([(sx * 0.29, 0.84, 0), (sx * 0.38, 0.62, 0.02), (sx * 0.37, 0.34, 0.06)], [0.085, 0.08, 0.075], 'navy', 'fabric', seg=12, smooth=3)
                m.cyl(0.062, 0.06, at=(sx * 0.37, 0.28, 0.066), c='chalk', s='fabric', seg=12)
            m.ring(0.1, 0.03, at=(0, 0.95, 0), c='chalk', s='fabric', seg=18, tseg=7)
            m.box(0.012, 0.6, 0.008, at=(0, 0.26, 0.13), c='ink', s='matte', b=0.002)
            stuck(m, 0.34, (0, 0.66, 0.142), (0, 0, 7), NOTE, 'KICK', 0.13, 'tomato_d')
            stuck(m, 0.16, (-0.16, 0.38, 0.14), (0, 0, -10), NEON[1])
            stuck(m, 0.15, (0.17, 0.4, 0.14), (0, 0, 14), NEON[2])
        m.tube([(-0.18, 1.0, -0.02), (0, 1.1, -0.02), (0.18, 1.0, -0.02)], 0.02, 'walnut', 'wood', seg=8, smooth=2)
        m.tube([(0, 1.1, -0.02), (0, 1.2, -0.02), (0.05, 1.24, -0.02), (0.08, 1.19, -0.02)], 0.012, 'chrome', 'metal', seg=6, smooth=3)
    elif v == 'a5':
        for x in (-0.38, 0.38):
            m.tube([(x, 0, 0.24), (x, 0.5, -0.08), (x, 1.3, -0.16)], 0.025, 'walnut_d', 'wood', seg=8)
            m.tube([(x, 0, -0.38), (x, 0.5, -0.1)], 0.022, 'walnut_d', 'wood', seg=8)
        with part(m, 'wall', (0, 0.8, -0.1), BOB):
            with m.at(0, 0.24, -0.02, r=(-8, 0, 0)):
                m.pad(1.0, 1.12, 0.05, c=GOLD, s='metal', b=0.02, n=2)
                m.box(0.92, 1.04, 0.02, at=(0, 0.04, 0.02), c='chalk', b=0.005)
                m.text('TO DO', 0.13, at=(0, 0.94, 0.034), c='petrol')
                for i in range(1, 4):
                    m.box(0.006, 0.86, 0.004, at=(-0.46 + i * 0.23, 0.05, 0.031), c='slate', s='matte', b=0.001)
                for i in range(4):
                    for j in range(5):
                        if (i * 3 + j) % 7 == 6:
                            continue
                        stuck(m, 0.15, (-0.345 + i * 0.23 + 0.012 * ((i + j) % 3 - 1), 0.83 - j * 0.168, 0.036), (0, 0, ((i * 5 + j * 7) % 9 - 4) * 2), NEON[(i * 2 + j * 3) % 5])
    elif v == 'b3':
        with part(m, 'pads', (0, 0, 0), A_BOB):
            shoe(m, (0.02, 0.02, 0.0), (0, 38, 0), 1.45, 'walnut_d', 2)
            with m.at(0.02, 0.0, 0.0, r=(0, 38, 0)):
                m.box(0.42, 0.014, 0.42, at=(0.02, 0.002, 0.3), c=NOTE, s='paper', b=0.002, r=(0, 8, 0))
        with m.at(-0.29, 0, -0.24):
            m.cyl(0.085, 0.3, c='chalk', seg=18)
            m.cyl(0.087, 0.14, at=(0, 0.06, 0), c='petrol', s='paper', seg=18, b=0.002)
            m.cyl(0.055, 0.08, at=(0, 0.3, 0), c='tomato', seg=14, top=0.02)
            m.text('GLUE', 0.05, at=(0, 0.11, 0.09), c='chalk')
    elif v == 'b4':
        with part(m, 'pads', (0, 0, 0), A_BOB):
            shoe(m, (-0.2, 0.0, 0.02), (0, 14, 0), 1.5, 'walnut_d', 0)
            shoe(m, (0.2, 0.0, 0.02), (0, -14, 0), 1.5, 'walnut_d', 0)
            for sx in (-1, 1):
                with m.at(sx * 0.2, 0, 0.02, r=(0, -14 * sx, 0), s=1.5):
                    for i in range(4):
                        stuck(m, 0.12, (sx * 0.1, 0.12 + 0.06 * (i % 2), -0.18 + i * 0.12), (0, 90 * sx, (i * 13) % 20 - 10), NEON[(i + (sx > 0)) % 5])
                    stuck(m, 0.13, (0, 0.2, 0.17), (-62, 0, 9 * sx), NEON[2 if sx > 0 else 1])
                    stuck(m, 0.13, (0.01, 0.24, 0.008), (0, 0, -7 * sx), NOTE, 'NO' if sx < 0 else None, 0.06)
    else:  # b5
        # there is a person under here, or there was
        m.cyl(0.3, 0.05, c=GOLD, s='metal', seg=28)
        with part(m, 'pads', (0, 0.1, 0), A_BOB):
            for sx in (-1, 1):
                m.tube([(sx * 0.11, 0.05, 0), (sx * 0.1, 0.5, 0)], [0.09, 0.1], NEON[0], 'paper', seg=12)
                m.pad(0.15, 0.08, 0.26, at=(sx * 0.11, 0.05, 0.05), c='walnut_d', b=0.035, n=2)
                m.tube([(sx * 0.24, 0.92, 0), (sx * 0.4, 0.84, 0.06), (sx * 0.46, 1.08, 0.12)], [0.08, 0.07, 0.06], NEON[0], 'paper', seg=10, smooth=2)
            m.pad(0.46, 0.56, 0.3, at=(0, 0.46, 0), c=NEON[0], s='paper', b=0.12, n=4)
            m.ball(0.19, 0.21, 0.19, at=(0, 1.2, 0), c=NEON[0], s='paper', seg=18, rings=12)
            k = 0
            for y in (0.16, 0.3, 0.44, 0.58, 0.72, 0.86):
                n = 6 if y < 0.45 else 8
                for i in range(n):
                    a = i * 360 / n + (k * 23) % 40
                    rx, rz = (0.21, 0.12) if y < 0.45 else (0.245, 0.165)
                    stuck(m, 0.17, (rx * Si(a), y + 0.02 * (k % 3), rz * C(a)), ((k * 7) % 15 - 4, a, (k * 11) % 30 - 15), NEON[(k * 2 + i) % 5])
                    k += 1
            for i in range(12):
                a = i * 360 / 6 + (i // 6) * 30
                y = 1.14 if i < 6 else 1.28
                stuck(m, 0.15, (0.185 * Si(a), y, 0.185 * C(a)), (-8 if i > 5 else 6, a, (i * 11) % 24 - 12), NEON[(i * 3 + 1) % 5])
            stuck(m, 0.2, (0, 1.2, 0.205), (0, 0, 6), NOTE, 'HELP', 0.075, 'tomato_d')


# ------------------------------------------------------------------ Wet Floor Sign
def slipping(m, k, at, r=None, c='ink'):
    """The little man who goes down."""
    with m.at(*at, r=r, s=k):
        m.cyl(0.045, 0.008, at=(-0.13, 0.36, 0), c=c, s='matte', seg=12, r=FWD, b=0.001)
        m.tube([(-0.09, 0.29, 0.004), (0.02, 0.16, 0.004)], 0.034, c, 'matte', seg=6, flat=0.25)
        m.tube([(0.02, 0.16, 0.004), (0.12, 0.24, 0.004), (0.2, 0.2, 0.004)], 0.024, c, 'matte', seg=6, flat=0.3)
        m.tube([(0.02, 0.16, 0.004), (0.1, 0.1, 0.004), (0.2, 0.08, 0.004)], 0.024, c, 'matte', seg=6, flat=0.3)
        m.tube([(-0.07, 0.27, 0.004), (0.02, 0.33, 0.004)], 0.018, c, 'matte', seg=6, flat=0.3)
        m.tube([(-0.08, 0.27, 0.004), (-0.17, 0.2, 0.004)], 0.018, c, 'matte', seg=6, flat=0.3)
        m.box(0.42, 0.018, 0.008, at=(0, 0.03, 0), c=c, s='matte', b=0.002)


def a_sign(m, w, h, at=(0, 0, 0), r=None, c=SIGNAL, txt='CAUTION'):
    with m.at(*at, r=r):
        for s_ in (1, -1):
            with m.at(0, 0, s_ * 0.17, r=(-s_ * 14, 0, 0)):
                m.pad(w, h, 0.03, at=(0, 0, 0), c=c, b=0.014, n=2)
                if s_ > 0:
                    m.box(w * 0.84, h * 0.17, 0.006, at=(0, h * 0.75, 0.014), c='ink', s='matte', b=0.001)
                    m.text(txt, h * 0.115, at=(0, h * 0.79, 0.021), c=c)
                    slipping(m, h * 1.35, (0, h * 0.16, 0.016))
        m.pad(w * 0.6, 0.05, 0.07, at=(0, h * 0.95, 0), c='ink', b=0.02, n=2)


def puddle(m, r, at, sq=(1, 0.8), c='sky'):
    m.lathe([(r, 0), (r * 0.97, 0.01), (r * 0.8, 0.014), (0, 0.014)], at=at, c=mix(c, 'chalk', 0.25), s='gloss', seg=24, sq=sq)


def bucket(m, r, h, at, c='petrol', water='sky'):
    with m.at(*at):
        m.lathe([(0, 0), (r * 0.78, 0), (r, h), (r, h), (r * 1.06, h), (r * 1.06, h - 0.02), (r * 0.93, h), (r * 0.9, h * 0.8), (0, h * 0.8)], c=c, seg=24)
        m.cyl(r * 0.9, 0.006, at=(0, h * 0.8, 0), c=water, seg=22, b=0.001)
        m.tube([(-r * 1.04, h - 0.01, 0), (-r * 0.8, h + r * 0.62, 0.02), (0, h + r * 0.95, 0.03), (r * 0.8, h + r * 0.62, 0.02), (r * 1.04, h - 0.01, 0)], 0.012, 'chrome', 'metal', seg=6, smooth=3)


def mop(m, at, r, h=0.9, c='walnut'):
    with m.at(*at, r=r):
        m.cyl(0.02, h, at=(0, 0.08, 0), c=c, s='wood', seg=8)
        m.pad(0.17, 0.05, 0.08, at=(0, 0.06, 0), c='tomato', b=0.02, n=2)
        for i in range(9):
            a = i * 40
            m.tube([(0.05 * C(a), 0.08, 0.03 * Si(a)), (0.11 * C(a), 0.03, 0.09 * Si(a)), (0.15 * C(a), 0.0, 0.13 * Si(a))], 0.022, 'chalk' if i % 3 else 'bone', 'fabric', seg=6, smooth=1)


def plug(m, at, r=None, k=1.0, c='ink'):
    with m.at(*at, r=r, s=k):
        m.cyl(0.055, 0.08, c=c, seg=14, top=0.075)
        m.tube([(-0.028, 0.08, 0), (-0.028, 0.15, 0)], 0.012, 'chrome', 'metal', seg=7)
        m.tube([(0.028, 0.08, 0), (0.028, 0.15, 0)], 0.012, 'chrome', 'metal', seg=7)


def bolt(m, k, at, r=None, c=SIGNAL, d=0.02):
    with m.at(*at, r=r, s=(k, k, 1)):
        m.slab([(-0.02, 0.5), (0.24, 0.5), (0.08, 0.12), (0.26, 0.12), (-0.12, -0.5), (-0.02, -0.06), (-0.2, -0.06)], d, c=c, s='gloss', r=(90, 0, 0), b=0.004)


def wetfloor(m, v):
    if v == '1':
        puddle(m, 0.36, (0.06, 0, 0.12))
        with part(m, 'sign', (0, 0, 0), SWAY):
            a_sign(m, 0.52, 0.76, (0, 0, -0.04))
    elif v == '2':
        puddle(m, 0.36, (0.08, 0, 0.14))
        with part(m, 'sign', (0, 0, 0), SWAY):
            a_sign(m, 0.44, 0.66, (-0.18, 0, -0.1), (0, 12, 0))
        bucket(m, 0.18, 0.27, (0.21, 0.01, 0.06))
        with part(m, 'mop', (0.2, 0.2, 0.04), SWAY):
            mop(m, (0.24, 0.14, 0.02), (-8, 30, -13), 0.9)
    elif v == 'a3':
        puddle(m, 0.4, (0.0, 0, 0.12), (1, 0.75), 'lime')
        with part(m, 'can', (0, 0, 0), SWAY):
            with m.at(0.06, 0, -0.08, r=(0, -12, 0)):
                m.pad(0.56, 0.66, 0.34, c='#4f9d4c', b=0.07, n=3)
                m.pad(0.44, 0.36, 0.02, at=(0, 0.13, 0.165), c='chalk', s='paper', b=0.008, n=1)
                m.text('SOAP', 0.14, at=(0, 0.35, 0.19), c='pine')
                slipping(m, 0.5, (0.01, 0.15, 0.188), None, 'pine')
                m.cyl(0.075, 0.08, at=(-0.16, 0.65, 0), c='tomato', seg=18)
                m.tube([(0.02, 0.64, 0), (0.04, 0.76, 0), (0.2, 0.76, 0), (0.23, 0.63, 0)], 0.032, '#4f9d4c', 'gloss', seg=9, smooth=3)
        for i, (x, y, z, r) in enumerate(((-0.32, 0.05, 0.22, 0.055), (-0.24, 0.04, 0.32, 0.04), (-0.36, 0.13, 0.26, 0.03), (0.34, 0.04, 0.3, 0.045), (0.27, 0.03, 0.36, 0.03))):
            m.ball(r, at=(x, y, z), c='glass', s='glass', seg=10, rings=8)
        with m.at(-0.31, 0, -0.18, r=(0, 20, 0), s=0.56):
            a_sign(m, 0.42, 0.66)
    elif v == 'a4':
        puddle(m, 0.4, (0, 0, 0.1), (1, 0.85))
        with part(m, 'disc', (0, 0.05, 0.08), SPINY):
            m.cyl(0.33, 0.05, at=(0, 0.012, 0.08), c='tomato', s='fabric', seg=30)
            for i in range(12):
                m.box(0.03, 0.04, 0.05, at=(0.32 * C(i * 30), 0.01, 0.08 + 0.32 * Si(i * 30)), c='chalk', s='fabric', b=0.01, r=(0, -i * 30, 0))
        with part(m, 'body', (0, 0.1, 0), SWAY):
            m.lathe([(0, 0.06), (0.3, 0.06), (0.31, 0.1), (0.28, 0.16), (0.2, 0.19), (0, 0.19)], at=(0, 0, 0.08), c='chrome', s='metal', seg=30)
            m.pad(0.34, 0.26, 0.34, at=(0, 0.17, 0.06), c=SIGNAL, b=0.09, n=4)
            m.cyl(0.1, 0.08, at=(0, 0.42, 0.06), c='soot', seg=20)
            m.text('WAX', 0.1, at=(0, 0.26, 0.232), c='ink')
            m.tube([(0, 0.26, -0.1), (0, 0.6, -0.26), (0, 0.98, -0.38)], 0.026, 'chrome', 'metal', seg=10)
            m.tube([(-0.2, 1.0, -0.36), (0, 0.98, -0.385), (0.2, 1.0, -0.36)], 0.026, 'chrome', 'metal', seg=8, smooth=2)
            for sx in (-1, 1):
                m.tube([(sx * 0.12, 0.992, -0.372), (sx * 0.24, 1.004, -0.35)], 0.038, 'ink', 'matte', seg=10)
            cord(m, [(0.02, 0.9, -0.36), (0.2, 0.6, -0.34), (0.26, 0.2, -0.3), (0.34, 0.014, -0.1), (0.38, 0.014, 0.2)], 'ink', 0.013)
    elif v == 'a5':
        for i, (x, z) in enumerate(((-0.24, 0.24), (0.24, 0.24))):
            with part(m, f'd{i}', (x, 0.05, z), SPINY):
                m.cyl(0.22, 0.05, at=(x, 0.01, z), c='tomato', s='fabric', seg=26)
                for j in range(9):
                    m.box(0.03, 0.04, 0.05, at=(x + 0.21 * C(j * 40), 0.008, z + 0.21 * Si(j * 40)), c='chalk', s='fabric', b=0.01, r=(0, -j * 40, 0))
            m.cyl(0.2, 0.06, at=(x, 0.055, z), c=GOLD, s='metal', seg=26)
        with part(m, 'ride', (0, 0.1, 0), BOB):
            m.pad(0.76, 0.24, 0.8, at=(0, 0.11, -0.02), c=SIGNAL, b=0.09, n=4)
            m.box(0.77, 0.03, 0.81, at=(0, 0.17, -0.02), c='ink', b=0.01)
            m.pad(0.5, 0.3, 0.2, at=(0, 0.3, 0.24), c=SIGNAL, b=0.07, n=3)
            m.cyl(0.055, 0.04, at=(-0.14, 0.42, 0.33), c='g_warm', s='screen', seg=16, r=FWD)
            m.cyl(0.055, 0.04, at=(0.14, 0.42, 0.33), c='g_warm', s='screen', seg=16, r=FWD)
            m.pad(0.42, 0.12, 0.36, at=(0, 0.33, -0.2), c='walnut_d', s='fabric', b=0.05, n=3, puff=0.015)
            m.pad(0.42, 0.4, 0.12, at=(0, 0.4, -0.36), c='walnut_d', s='fabric', b=0.05, n=3, puff=0.015, r=(-8, 0, 0))
            m.tube([(0, 0.54, 0.22), (0, 0.72, 0.08)], 0.022, 'chrome', 'metal', seg=8)
            m.ring(0.15, 0.024, at=(0, 0.73, 0.07), c='ink', seg=24, tseg=8, r=(38, 0, 0))
            m.cyl(0.04, 0.03, at=(0, 0.715, 0.075), c=GOLD, s='metal', seg=14, r=(38, 0, 0))
            for x in (-0.34, 0.34):
                wheel(m, 0.12, 0.09, (x, 0.12, -0.3), 'rubber', GOLD)
            m.cyl(0.02, 0.62, at=(-0.3, 0.34, -0.36), c='chrome', s='metal', seg=8)
        with part(m, 'lamp', (-0.3, 1.0, -0.36), SPINY):
            m.cyl(0.065, 0.1, at=(-0.3, 0.95, -0.36), c='orange', s='screen', seg=16, top=0.05)
            m.box(0.05, 0.07, 0.02, at=(-0.3, 0.965, -0.3), c='chalk', s='screen', b=0.006)
        with m.at(0.32, 0.6, -0.4, r=(0, 0, 0), s=0.6):
            m.pad(0.44, 0.5, 0.03, at=(0, 0.1, 0), c=SIGNAL, b=0.014, n=2)
            slipping(m, 0.9, (0, 0.17, 0.018))
            m.cyl(0.02, 0.5, at=(0, -0.38, 0), c='chrome', s='metal', seg=8)
    elif v == 'b3':
        puddle(m, 0.4, (0, 0, 0.14))
        with part(m, 'reel', (0, 0.36, -0.1), SPINX):
            for x in (-0.18, 0.14):
                m.cyl(0.29, 0.04, at=(x, 0.36, -0.1), c='orange', seg=30, r=SIDE)
            for i in range(5):
                m.cyl(0.2 + 0.012 * (i % 2), 0.055, at=(-0.14 + i * 0.056, 0.36, -0.1), c='ink', seg=26, r=SIDE, b=0.026)
        for x in (-0.23, 0.23):
            m.tube([(x, 0.012, 0.12), (x, 0.36, -0.1), (x, 0.012, -0.32)], 0.022, 'chrome', 'metal', seg=8)
        m.cyl(0.03, 0.5, at=(-0.25, 0.36, -0.1), c='chrome', s='metal', seg=12, r=SIDE)
        m.tube([(-0.22, 0.4, -0.1), (-0.2, 0.72, -0.12), (0.2, 0.72, -0.12), (0.22, 0.4, -0.1)], 0.026, 'orange', 'gloss', seg=9, smooth=2)
        cord(m, [(0.05, 0.16, 0.0), (0.16, 0.05, 0.14), (0.28, 0.016, 0.3), (0.1, 0.016, 0.37), (-0.08, 0.02, 0.3)], 'ink', 0.017)
        plug(m, (-0.1, 0.05, 0.3), (0, 0, 78), 1.1, 'orange')
    elif v == 'b4':
        puddle(m, 0.4, (0, 0, 0.12))
        with part(m, 'tower', (0, 0, 0), SWAY):
            m.pad(0.36, 0.05, 0.36, c='soot', b=0.02, n=2)
            m.pad(0.28, 0.94, 0.28, at=(0, 0.04, 0), c='chalk', b=0.045, n=3)
            for j in range(5):
                for a in (0, 90, 180, 270):
                    with m.at(0, 0.15 + j * 0.165, 0, r=(0, a, 0)):
                        m.cyl(0.058, 0.012, at=(0, 0, 0.134), c='putty', seg=16, r=FWD, b=0.004)
                        if (j * 3 + a // 90) % 3:
                            m.pad(0.09, 0.09, 0.1, at=(0, -0.045, 0.19), c=('ink', 'orange', 'tomato', 'petrol')[(j + a // 90) % 4], b=0.03, n=2)
            m.cyl(0.07, 0.05, at=(0, 0.98, 0), c='g_red', s='screen', seg=16)
        for i in range(7):
            a = 20 + i * 47
            y = 0.15 + ((i * 2) % 5) * 0.165
            c = ('ink', 'orange', 'tomato', 'petrol')[i % 4]
            cord(m, [(0.24 * C(a), y, 0.24 * Si(a)), (0.36 * C(a + 8), y * 0.7, 0.36 * Si(a + 8)), (0.34 * C(a + 24), 0.05, 0.34 * Si(a + 24)), (0.37 * C(a + 60), 0.016, 0.37 * Si(a + 60)), (0.3 * C(a + 100), 0.016, 0.3 * Si(a + 100))], c, 0.014, 3)
    else:  # b5
        puddle(m, 0.44, (0, 0, 0.14))
        with part(m, 'box', (0, 0, 0), SWAY):
            m.pad(0.8, 0.9, 0.36, at=(0, 0.03, -0.16), c='slate', b=0.04, n=2)
            m.pad(0.84, 0.05, 0.4, at=(0, 0.92, -0.16), c=GOLD, s='metal', b=0.02, n=2)
            m.pad(0.42, 0.46, 0.03, at=(-0.13, 0.38, 0.03), c=SIGNAL, b=0.012, n=2)
            bolt(m, 0.4, (-0.13, 0.61, 0.046), None, 'ink', 0.012)
            for i in range(3):
                m.box(0.05, 0.24, 0.02, at=(0.16 + i * 0.09, 0.52, 0.02), c='ink', s='matte', b=0.004)
                m.pad(0.05, 0.1, 0.07, at=(0.16 + i * 0.09, 0.64 if i % 2 else 0.53, 0.05), c='tomato', b=0.016, n=2)
            for i in range(6):
                m.box(0.7, 0.02, 0.014, at=(0, 0.1 + i * 0.035, 0.022), c='ink', s='matte', b=0.003)
            for x in (-0.24, 0.24):
                for i in range(5):
                    m.cyl(0.085 - 0.006 * i, 0.045, at=(x, 0.97 + i * 0.048, -0.16), c='#8c4a32' if i % 2 else 'chalk', seg=18, b=0.014)
                m.ball(0.075, at=(x, 1.26, -0.16), c=GOLD, s='metal', seg=16, rings=12)
        with part(m, 'arc', (0, 1.3, -0.16), POP):
            m.tube([(-0.24, 1.3, -0.16), (-0.15, 1.42, -0.13), (-0.08, 1.33, -0.17), (0.02, 1.47, -0.15), (0.08, 1.34, -0.16), (0.17, 1.43, -0.18), (0.24, 1.3, -0.16)], 0.016, 'g_blue', 'screen', seg=6)
        cord(m, [(0.3, 0.2, 0.02), (0.4, 0.06, 0.12), (0.3, 0.018, 0.3), (0.05, 0.018, 0.36), (-0.14, 0.02, 0.3)], 'ink', 0.02)
        plug(m, (-0.17, 0.06, 0.3), (0, 0, 78), 1.3, 'tomato')


# ------------------------------------------------------------------ Paper Bin
def wire_bin(m, r, h, at=(0, 0, 0), c='pine', rim='chrome', top=1.25, bars=22):
    with m.at(*at):
        m.cyl(r * 0.98, 0.03, c=c, seg=24)
        m.lathe([(r * 0.92, 0.02), (r * top * 0.94, h * 0.98), (r * top * 0.94, h * 0.98), (r * top * 0.9, h * 0.98), (r * 0.88, 0.05)], c=mix(c, 'ink', 0.45), s='matte', seg=24)
        for i in range(bars):
            a = i * 360 / bars
            m.tube([(r * C(a), 0.02, r * Si(a)), (r * top * C(a + 10), h, r * top * Si(a + 10))], 0.0095, c, 'gloss', seg=5)
        for y, rr in ((0.33, 0), (0.66, 0)):
            m.ring(r * (1 + (top - 1) * y) + 0.004, 0.0095, at=(0, h * y, 0), c=c, seg=26, tseg=5)
        m.ring(r * top, 0.02, at=(0, h, 0), c=rim, s='metal', seg=28, tseg=7)


def heap(m, r, at, n, size=0.09, c=('chalk', 'bone', 'chalk', 'mint', 'pink'), dome=0.6):
    """Crumpled paper in a pile with a round top."""
    x, y, z = at
    for i in range(n):
        t = (i + 0.5) / n
        rr = r * math.sqrt(t)
        a = i * 137.5
        paper_ball(m, size * (0.85 + 0.3 * ((i * 7) % 5) / 4), (x + rr * C(a), y + r * dome * (1 - t), z + rr * Si(a)), c[(i * 3) % len(c)], i * 31)


def phone_book(m, at, r=None, c=SIGNAL, k=1.0):
    with m.at(*at, r=r, s=k):
        m.pad(0.44, 0.11, 0.36, c=c, s='paper', b=0.018, n=2)
        m.box(0.43, 0.08, 0.345, at=(0.012, 0.015, 0.012), c='chalk', s='paper', b=0.004)
        m.box(0.26, 0.004, 0.06, at=(0, 0.109, 0.02), c='ink', s='matte', b=0.001)


def typewriter(m, at, r=None, k=1.0, c='petrol'):
    with m.at(*at, r=r, s=k):
        m.pad(0.58, 0.14, 0.52, c=c, b=0.05, n=3)
        m.pad(0.54, 0.16, 0.28, at=(0, 0.1, -0.1), c=c, b=0.06, n=3)
        m.cyl(0.055, 0.66, at=(-0.33, 0.28, -0.14), c='ink', seg=16, r=SIDE)
        for x in (-0.37, 0.33):
            m.cyl(0.04, 0.04, at=(x, 0.28, -0.14), c='chrome', s='metal', seg=14, r=SIDE)
        m.box(0.4, 0.3, 0.008, at=(0, 0.28, -0.17), c='chalk', s='paper', b=0.002, r=(-12, 0, 0))
        for i in range(3):
            m.box(0.28, 0.012, 0.004, at=(0, 0.42 + i * 0.045, -0.194 - 0.01 * i), c='slate', s='matte', b=0.001, r=(-12, 0, 0))
        for j in range(3):
            for i in range(7):
                m.cyl(0.026, 0.026, at=(-0.2 + i * 0.066 + 0.014 * (j - 1), 0.125 - j * 0.012, 0.07 + j * 0.07), c='chalk', seg=10, b=0.006)


def bin_(m, v):
    if v == '1':
        wire_bin(m, 0.26, 0.5)
        with part(m, 'heap', (0, 0.4, 0), POP):
            heap(m, 0.25, (0, 0.42, 0), 14, 0.085, dome=0.55)
        paper_ball(m, 0.07, (0.34, 0.065, 0.3), 'chalk', 20)
        paper_ball(m, 0.055, (-0.34, 0.05, 0.32), 'bone', 50)
    elif v == '2':
        wire_bin(m, 0.3, 0.58)
        with part(m, 'heap', (0, 0.5, 0), POP):
            heap(m, 0.33, (0, 0.5, 0), 26, 0.095, dome=1.0)
        for i, (x, z) in enumerate(((0.36, 0.3), (-0.36, 0.32), (0.38, -0.3), (-0.3, -0.36))):
            paper_ball(m, 0.07 - 0.008 * (i % 2), (x, 0.06, z), ('chalk', 'bone')[i % 2], i * 40)
    elif v == 'a3':
        # a spring under a shelf: the next one comes up by itself
        m.pad(0.62, 0.3, 0.54, c='pine', b=0.03, n=2)
        m.box(0.63, 0.03, 0.55, at=(0, 0.2, 0), c='chrome', s='metal', b=0.01)
        m.text('A - Z', 0.1, at=(0, 0.08, 0.274), c='chalk')
        with part(m, 'heap', (0, 0.3, 0), POP):
            for i in range(4):
                phone_book(m, (0.01 * (i % 2), 0.3 + i * 0.112, 0.0), (0, (i * 13) % 17 - 8, 0), (SIGNAL, 'chalk', SIGNAL, 'pink')[i])
            phone_book(m, (0, 0.78, 0.02), (-20, 10, 0), SIGNAL)
    elif v == 'a4':
        m.pad(0.74, 0.12, 0.7, c='soot', b=0.03, n=2)
        for x in (-0.3, 0.3):
            for i in range(5):
                m.ring(0.07, 0.015, at=(x, 0.14 + i * 0.045, -0.16), c='steel', s='metal', seg=16, tseg=6)
        m.box(0.76, 0.04, 0.08, at=(0, 0.1, 0.3), c='chrome', s='metal', b=0.012)
        with part(m, 'heap', (0, 0.3, 0.3), POP):
            m.pad(0.78, 0.05, 0.7, at=(0, 0.24, -0.02), c='pine', b=0.02, n=2, r=(14, 0, 0))
            typewriter(m, (0, 0.29, -0.02), (14, 0, 0), 1.15, 'petrol')
    elif v == 'a5':
        for x in (-0.36, 0.36):
            m.pad(0.1, 0.4, 0.66, at=(x, 0, 0), c='soot', b=0.03, n=2, r=None)
        m.cyl(0.05, 0.86, at=(-0.43, 0.36, 0), c=GOLD, s='metal', seg=16, r=SIDE)
        with part(m, 'heap', (0, 0.4, 0), POP):
            with m.at(0, 0.32, 0, r=(-7, 0, 0)):
                m.pad(0.78, 0.86, 0.66, c='pine', b=0.05, n=3)
                for y in (0.07, 0.75):
                    m.box(0.79, 0.04, 0.67, at=(0, y, 0), c=GOLD, s='metal', b=0.012)
                m.pad(0.6, 0.56, 0.04, at=(0, 0.15, 0.32), c='slate', s='metal', b=0.02, n=2)
                m.pad(0.54, 0.5, 0.04, at=(0, 0.18, 0.34), c='pine', b=0.02, n=2)
                m.cyl(0.13, 0.05, at=(0.05, 0.45, 0.37), c='chrome', s='metal', seg=28, r=FWD)
                for i in range(12):
                    m.box(0.007, 0.028, 0.005, at=(0.05 + 0.1 * Si(i * 30), 0.436 + 0.1 * C(i * 30), 0.421), c='ink', s='matte', b=0.001)
                m.cyl(0.05, 0.05, at=(0.05, 0.45, 0.415), c=GOLD, s='metal', seg=18, r=FWD)
                for i in range(3):
                    m.tube([(-0.16, 0.45, 0.4), (-0.16 + 0.085 * C(i * 120 + 90), 0.45 + 0.085 * Si(i * 120 + 90), 0.41)], 0.013, GOLD, 'metal', seg=6)
                m.cyl(0.028, 0.03, at=(-0.16, 0.45, 0.39), c=GOLD, s='metal', seg=12, r=FWD)
    elif v == 'b3':
        for i, (x, z, c) in enumerate(((-0.2, 0.16, 'pine'), (0.2, 0.16, 'petrol'), (0, -0.2, 'tomato'))):
            wire_bin(m, 0.155, 0.42 + 0.12 * (i == 2), (x, 0, z), c, bars=14)
            with part(m, f'h{i}', (0, 0.4, 0), POP):
                heap(m, 0.16, (x, 0.38 + 0.12 * (i == 2), z), 9, 0.075, dome=0.75)
    elif v == 'b4':
        wire_bin(m, 0.34, 0.6, bars=26)
        with part(m, 'heap', (0, 0.5, 0), POP):
            heap(m, 0.4, (0, 0.56, 0), 44, 0.1, dome=1.35)
            for i in range(4):
                a = 30 + i * 90
                sheet(m, 0.24, 0.3, (0.3 * C(a), 0.74 + 0.1 * (i % 2), 0.3 * Si(a)), (30 * Si(a), a, -30 * C(a)), lines=4)
        for i in range(8):
            a = i * 45 + 12
            paper_ball(m, 0.065, (0.4 * C(a), 0.055, 0.4 * Si(a)), ('chalk', 'bone', 'mint')[i % 3], i * 40)
    else:  # b5
        for x in (-0.3, 0.3):
            for z in (-0.28, 0.28):
                wheel(m, 0.07, 0.06, (x, 0.07, z), 'rubber', GOLD)
        m.pad(0.84, 0.05, 0.78, at=(0, 0.12, 0), c='soot', b=0.02, n=2)
        with m.at(0, 0.16, 0):
            m.box(0.8, 0.5, 0.74, c='pine', s='fabric', b=0.03, taper=(1.14, 1.14))
            for y in (0.02, 0.24):
                m.box(0.82 + y * 0.22, 0.035, 0.76 + y * 0.22, at=(0, y, 0), c='chalk', s='fabric', b=0.012)
            m.box(0.94, 0.05, 0.87, at=(0, 0.47, 0), c=GOLD, s='metal', b=0.02)
            m.box(0.86, 0.02, 0.79, at=(0, 0.51, 0), c='ink', s='matte', b=0.004)
        with part(m, 'heap', (0, 0.6, 0), POP):
            heap(m, 0.42, (0, 0.68, 0), 60, 0.115, dome=1.55)
            for i in range(6):
                a = i * 60 + 10
                sheet(m, 0.26, 0.34, (0.33 * C(a), 0.94 + 0.14 * (i % 3), 0.33 * Si(a)), (40 * Si(a), a, -40 * C(a)), ('chalk', 'pink', 'mint')[i % 3], lines=4)
        for i in range(6):
            a = i * 60 + 30
            paper_ball(m, 0.07, (0.44 * C(a), 0.06, 0.44 * Si(a)), 'chalk', i * 40)


FIRST = {
    'coffee': (coffee, 'h'), 'stapler': (stapler, 'p'), 'computer': (computer, 'd'), 'headphones': (headphones, 'd'),
    'stamp': (stamp, 'p'), 'notes': (notes, 'p'), 'wetfloor': (wetfloor, 'p'), 'bin': (bin_, 'p'),
}
MODELS = ('1', '2', 'a3', 'a4', 'a5', 'b3', 'b4', 'b5')


def catalogue():
    from towers2 import SECOND
    out = {}
    for k, (fn, cls) in {**FIRST, **SECOND}.items():
        for v in MODELS:
            def make(k=k, v=v, fn=fn, cls=cls):
                m = start(k, v, cls, stay=k == 'chair')
                fn(m, v)
                return m
            out[f'{k}.{v}'] = make
    return out
