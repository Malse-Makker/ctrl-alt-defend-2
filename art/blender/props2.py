"""Furniture for the kitchen, the presentation room, the canteen and the boardroom."""
import math
import random
from kit import mix
from towers import screen, keys, cup
from props import PROPS, prop, rnd, leaf, pot, monitor, chair, desk_top, papers, books


# ------------------------------------------------------------------ kitchen
def bottle(m, at, c='petrol', h=0.24, r=0.035, s='gloss'):
    m.lathe([(0, 0), (r, 0), (r, h * 0.55), (r * 0.4, h * 0.74), (r * 0.4, h), (0, h)], at=at, c=c, s=s, seg=9)


def plate(m, at, r=0.09, c='chalk', food=None):
    m.lathe([(0, 0), (r * 0.6, 0), (r, 0.018), (r * 0.9, 0.02), (r * 0.55, 0.008), (0, 0.008)], at=at, c=c, seg=14)
    if food:
        m.ball(r * 0.45, r * 0.3, r * 0.4, at=(at[0], at[1] + 0.015, at[2]), c=food, s='matte', seg=8, rings=5)


def fruit(m, at, r=0.15, seed=1):
    m.lathe([(0, 0), (r * 0.5, 0), (r * 0.55, 0.02), (r, 0.09), (r * 0.94, 0.095), (0, 0.05)], at=at, c='chalk', seg=18)
    q = random.Random(seed)
    for i in range(9):
        a = i * 2.4
        d = r * 0.62 * math.sqrt(i / 9)
        m.ball(0.045, 0.043, 0.045, at=(at[0] + math.cos(a) * d, at[1] + 0.1 + (0.035 if i < 3 else 0), at[2] + math.sin(a) * d), c=q.choice(['orange', 'tomato', 'lime', 'mustard', 'leaf_l']), s='gloss', seg=8, rings=6)


def steam_cup(m, at, c='chalk'):
    cup(m, at, 0.045, c)


def on_counter(m, kind, x, y, seed):
    """Something on a worktop, the middle of its front at x."""
    r = random.Random(seed)
    if kind == 'sink':
        m.box(0.62, 0.012, 0.42, at=(x, y - 0.002, 0), c='chrome', s='metal', b=0.004)
        m.box(0.5, 0.01, 0.32, at=(x, y + 0.008, 0.01), c='steel', s='metal', b=0.003)
        m.tube([(x, y, -0.2), (x, y + 0.24, -0.2), (x, y + 0.3, -0.12), (x, y + 0.22, -0.03)], 0.02, 'chrome', 'metal', seg=8, smooth=3)
        for sx in (-0.1, 0.1):
            m.cyl(0.03, 0.06, at=(x + sx, y, -0.2), c=('tomato' if sx < 0 else 'sky_d'), seg=8)
        for i in range(4):
            plate(m, (x + 0.24, y + 0.01 + i * 0.014, 0.02), 0.085)
    elif kind == 'espresso':
        m.pad(0.95, 0.42, 0.46, at=(x, y + 0.06, -0.08), c='tomato', b=0.07, n=2)
        m.box(0.97, 0.05, 0.48, at=(x, y + 0.44, -0.08), c='chrome', s='metal', b=0.02)
        m.box(0.9, 0.05, 0.5, at=(x, y, 0), c='chrome', s='metal', b=0.015)
        m.box(0.8, 0.12, 0.03, at=(x, y + 0.31, 0.15), c='chrome', s='metal', b=0.01)
        m.cyl(0.06, 0.02, at=(x, y + 0.37, 0.15), c='chalk', seg=16, r=(90, 0, 0))
        m.box(0.008, 0.04, 0.006, at=(x, y + 0.37, 0.175), c='tomato', b=0.001, r=(0, 0, 30))
        for sx in (-0.26, 0.0, 0.26):
            m.cyl(0.055, 0.05, at=(x + sx, y + 0.25, 0.19), c='chrome', s='metal', seg=12)
            m.tube([(x + sx, y + 0.27, 0.22), (x + sx, y + 0.25, 0.38)], 0.018, 'ink', seg=6)
            steam_cup(m, (x + sx, y + 0.055, 0.17), r.choice(['chalk', 'mustard', 'petrol']))
        for i in range(5):
            cup(m, (x - 0.32 + i * 0.16, y + 0.49, -0.1), 0.05, r.choice(['chalk', 'chalk', 'mustard', 'sky']))
        m.tube([(x + 0.46, y + 0.38, 0.1), (x + 0.53, y + 0.3, 0.18), (x + 0.5, y + 0.12, 0.2)], 0.012, 'chrome', 'metal', seg=6, smooth=3)
    elif kind == 'hob':
        m.box(0.78, 0.02, 0.5, at=(x, y, 0), c='ink', b=0.008)
        for sx in (-0.2, 0.2):
            for sz in (-0.12, 0.13):
                m.ring(0.085, 0.01, at=(x + sx, y + 0.026, sz), c='soot', s='metal', seg=18, tseg=5)
        m.cyl(0.13, 0.14, at=(x - 0.2, y + 0.03, -0.12), c='petrol', seg=18)
        m.cyl(0.135, 0.018, at=(x - 0.2, y + 0.17, -0.12), c='petrol_d', seg=18)
        m.ball(0.022, at=(x - 0.2, y + 0.2, -0.12), c='brass', s='metal', seg=8, rings=5)
        m.lathe([(0, 0), (0.11, 0), (0.13, 0.05), (0.12, 0.05), (0.1, 0.01), (0, 0.01)], at=(x + 0.2, y + 0.03, 0.13), c='ink', s='metal', seg=16)
        m.tube([(x + 0.3, y + 0.07, 0.18), (x + 0.46, y + 0.1, 0.3)], 0.016, 'walnut', 'wood', seg=6)
        m.ball(0.05, 0.015, 0.045, at=(x + 0.19, y + 0.045, 0.13), c='chalk', seg=10, rings=5)
        m.ball(0.02, 0.016, 0.02, at=(x + 0.19, y + 0.058, 0.13), c='mustard', seg=8, rings=5)
    elif kind == 'micro':
        m.pad(0.58, 0.34, 0.4, at=(x, y, -0.06), c='bone', b=0.03, n=2)
        m.box(0.36, 0.24, 0.012, at=(x - 0.07, y + 0.05, 0.145), c='g_amber', s='glow', b=0.004)
        m.box(0.38, 0.26, 0.01, at=(x - 0.07, y + 0.04, 0.142), c='ink', b=0.004)
        for j in range(4):
            m.box(0.07, 0.03, 0.012, at=(x + 0.21, y + 0.08 + j * 0.05, 0.146), c='tomato' if j == 0 else 'putty_d', b=0.003)
        m.box(0.3, 0.09, 0.012, at=(x, y + 0.36, 0.05), c='mustard', s='paper', b=0.002, r=(-12, 0, 3))
        m.text('NO FISH', 0.06, at=(x, y + 0.385, 0.062), c='ink', r=(-12, 0, 3))
    elif kind == 'fruit':
        fruit(m, (x, y, 0.02), 0.17, seed)
    elif kind == 'bread':
        m.box(0.5, 0.025, 0.28, at=(x, y, 0.02), c='oak', s='wood', b=0.008)
        m.pad(0.3, 0.13, 0.13, at=(x - 0.06, y + 0.025, 0.0), c='oak', s='matte', b=0.05, n=2)
        for i in range(3):
            m.pad(0.02, 0.12, 0.12, at=(x + 0.12 + i * 0.035, y + 0.025, 0.0), c='putty', s='matte', b=0.01, n=1, r=(0, 0, -14 - i * 12))
        m.box(0.2, 0.004, 0.03, at=(x, y + 0.028, 0.12), c='chrome', s='metal', b=0.001)
    elif kind == 'toaster':
        m.pad(0.34, 0.21, 0.2, at=(x, y, 0), c='mint', b=0.05, n=2)
        for sz in (-0.04, 0.04):
            m.box(0.24, 0.012, 0.03, at=(x, y + 0.205, sz), c='ink', b=0.002)
            m.pad(0.17, 0.1, 0.02, at=(x, y + 0.17, sz), c='oak', s='matte', b=0.008, n=1)
        bottle(m, (x + 0.27, y, 0.02), 'tomato', 0.2)
        bottle(m, (x + 0.35, y, -0.03), 'mustard', 0.18)
    elif kind == 'jars':
        for i, c in enumerate(('petrol', 'mustard', 'tomato')):
            h = 0.24 - i * 0.045
            m.cyl(0.075 - i * 0.008, h, at=(x - 0.2 + i * 0.18, y, -0.08), c=c, seg=14)
            m.cyl(0.078 - i * 0.008, 0.03, at=(x - 0.2 + i * 0.18, y + h, -0.08), c='oak', s='wood', seg=14)
        for i in range(3):
            cup(m, (x - 0.16 + i * 0.14, y, 0.14), 0.045, r.choice(['chalk', 'sky', 'pink']))
    elif kind == 'plant':
        pot(m, 0.09, 0.13, at=(x, y, -0.04), c='tomato')
        for i in range(8):
            leaf(m, (x, y + 0.12, -0.04), i * 47, 0.26, 0.05, 0.8, 'leaf_l' if i % 2 else 'leaf', 0.8)


@prop
def counter(m, w, h, o):
    """A run of kitchen units. o: c fronts, top worktop, on 'sink,espresso,jars'."""
    c, y = o.get('c', 'petrol'), 0.56
    W = w - (0.0 if o.get('run') else 0.06)
    d = 0.8
    m.box(W - 0.06, 0.08, d - 0.14, at=(0, 0, -0.1), c='ink', s='matte', b=0.005)
    m.box(W, y - 0.13, d, at=(0, 0.08, -0.08), c=c, b=0.012)
    n = max(1, round(W * 1.4))
    cw = W / n
    for i in range(n):
        x = -W / 2 + cw * (i + 0.5)
        if i % 3 == 1:
            for j in range(3):
                m.box(cw - 0.05, 0.12, 0.02, at=(x, 0.1 + j * 0.133, d / 2 - 0.08), c=mix(c, 'chalk', 0.09), b=0.007)
                m.box(cw * 0.4, 0.018, 0.03, at=(x, 0.165 + j * 0.133, d / 2 - 0.062), c='brass', s='metal', b=0.006)
        else:
            m.box(cw - 0.05, 0.39, 0.02, at=(x, 0.1, d / 2 - 0.08), c=mix(c, 'chalk', 0.09), b=0.007)
            m.box(0.02, 0.14, 0.03, at=(x + (cw / 2 - 0.09) * (1 if i % 2 else -1), 0.29, d / 2 - 0.062), c='brass', s='metal', b=0.006)
    m.box(W + 0.02, 0.05, d + 0.05, at=(0, y - 0.05, -0.07), c=o.get('top', 'chalk'), s=o.get('ts', 'gloss'), b=0.014)
    items = [i for i in str(o.get('on', '')).split(',') if i]
    for i, k in enumerate(items):
        on_counter(m, k, -W / 2 + W * (i + 0.5) / len(items), y, o.get('_seed', 0) + i)


@prop
def shelf_wall(m, w, h, o):
    """Open shelves with crockery, on the wall above a counter."""
    r = rnd(o, 'sh')
    for j in range(2):
        y = 1.22 + j * 0.34
        m.box(w - 0.2, 0.035, 0.24, at=(0, y, -0.38), c='oak', s='wood', b=0.008)
        for sx in (-1, 1):
            m.box(0.025, 0.1, 0.2, at=(sx * (w / 2 - 0.25), y - 0.1, -0.4), c='brass', s='metal', b=0.006)
        x = -w / 2 + 0.24
        while x < w / 2 - 0.2:
            k = r.random()
            if k < 0.35:
                cup(m, (x, y + 0.035, -0.36), 0.045, r.choice(['chalk', 'tomato', 'mustard', 'petrol', 'pink']))
            elif k < 0.55:
                for i in range(5):
                    plate(m, (x, y + 0.036 + i * 0.013, -0.38), 0.08)
            elif k < 0.75:
                bottle(m, (x, y + 0.035, -0.38), r.choice(['pine', 'walnut_d', 'petrol']), 0.24)
            elif k < 0.88:
                m.cyl(0.055, 0.15, at=(x, y + 0.035, -0.38), c=r.choice(['tomato', 'mustard', 'sky']), seg=12)
            x += r.uniform(0.15, 0.24)


@prop
def fridge(m, w, h, o):
    c = o.get('c', 'tomato')
    m.pad(0.84, 1.66, 0.76, at=(0, 0.05, -0.08), c=c, b=0.12, n=3)
    m.box(0.7, 0.06, 0.6, c='ink', s='matte', b=0.01)
    m.box(0.846, 0.014, 0.72, at=(0, 1.16, -0.05), c=mix(c, 'ink', 0.5), b=0.004)
    for y, l in ((0.75, 0.32), (1.24, 0.2)):
        m.tube([(-0.3, y, 0.3), (-0.3, y, 0.36), (-0.3, y + l, 0.36), (-0.3, y + l, 0.3)], 0.02, 'chrome', 'metal', seg=8)
    m.text('FRISKO', 0.12, at=(0.1, 1.48, 0.302), c='chrome', s='metal', depth=0.02)
    r = rnd(o, 'fr')
    for i in range(6):
        m.box(0.12, 0.1, 0.006, at=(r.uniform(-0.12, 0.28), r.uniform(0.5, 1.02), 0.302), c=r.choice(['mustard', 'pink', 'chalk', 'sky']), s='paper', b=0.002, r=(0, 0, r.uniform(-12, 12)))


@prop
def kitchen_tall(m, w, h, o):
    c = o.get('c', 'petrol')
    n = max(1, round(w * 1.2))
    W = w - 0.04
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        m.box(W / n - 0.015, 1.7, 0.78, at=(x, 0.05, -0.08), c=c, b=0.015)
        m.box(W / n - 0.07, 0.95, 0.02, at=(x, 0.72, 0.31), c=mix(c, 'chalk', 0.09), b=0.008)
        m.box(W / n - 0.07, 0.55, 0.02, at=(x, 0.12, 0.31), c=mix(c, 'chalk', 0.09), b=0.008)
        m.box(0.02, 0.2, 0.03, at=(x + W / n / 2 - 0.09, 0.9, 0.33), c='brass', s='metal', b=0.006)
    if o.get('oven', 1):
        m.box(0.6, 0.4, 0.03, at=(0, 0.72, 0.325), c='ink', b=0.02)
        m.box(0.48, 0.2, 0.034, at=(0, 0.77, 0.326), c='g_amber', s='glow', b=0.01)
        m.tube([(-0.24, 1.05, 0.36), (0.24, 1.05, 0.36)], 0.015, 'chrome', 'metal', seg=6)


@prop
def vending(m, w, h, o):
    c = o.get('c', 'petrol')
    m.pad(0.9, 1.72, 0.76, at=(0, 0.04, -0.08), c=c, b=0.05, n=2)
    m.box(0.8, 0.05, 0.66, c='ink', s='matte', b=0.01)
    m.box(0.6, 1.02, 0.02, at=(-0.09, 0.5, 0.296), c='ink', b=0.01)
    r = rnd(o, 've')
    for j in range(5):
        m.box(0.55, 0.014, 0.05, at=(-0.09, 0.56 + j * 0.185, 0.315), c='g_warm', s='glow', b=0.003)
        for i in range(5):
            k = r.choice(['tomato', 'mustard', 'sky', 'lime', 'pink', 'orange', 'chalk'])
            m.box(0.075, 0.11, 0.03, at=(-0.3 + i * 0.105, 0.576 + j * 0.185, 0.318), c=k, s='gloss', b=0.012)
    m.box(0.13, 0.5, 0.02, at=(0.32, 0.8, 0.298), c='bone', b=0.01)
    for j in range(4):
        for i in range(2):
            m.box(0.04, 0.04, 0.02, at=(0.3 + i * 0.05, 0.86 + j * 0.06, 0.312), c='ink', b=0.006)
    m.box(0.1, 0.05, 0.02, at=(0.32, 1.17, 0.312), c='g_red', s='glow', b=0.004)
    m.box(0.5, 0.16, 0.04, at=(-0.09, 0.24, 0.3), c='ink', b=0.02)
    m.box(0.82, 0.22, 0.03, at=(0, 1.53, 0.3), c='g_warm', s='glow', b=0.02)
    m.text(o.get('text', 'SNACKS'), 0.17, at=(0, 1.58, 0.318), c='tomato', depth=0.006)


@prop
def dining_table(m, w, h, o):
    """A table with chairs on both long sides, laid for people who will not sit down."""
    W = w - 0.35
    y = 0.44
    m.slab([(W / 2 * math.cos(a) * (1 if abs(math.cos(a)) < 0.7 else 1), 0.42 * math.sin(a)) for a in [i * math.pi / 14 for i in range(28)]] if o.get('round') else [(-W / 2, -0.42), (W / 2, -0.42), (W / 2, 0.42), (-W / 2, 0.42)], 0.045, at=(0, y - 0.045, 0), c=o.get('top', 'oak'), s='wood', b=0.015)
    for sx in (-1, 1):
        m.tube([(sx * (W / 2 - 0.12), 0, 0.3), (sx * (W / 2 - 0.22), y - 0.05, 0), (sx * (W / 2 - 0.12), 0, -0.3)], 0.025, 'ink', 'metal', seg=6)
    r = rnd(o, 'dt')
    n = max(2, round(w * 1.1))
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        for sz in (-1, 1):
            c = r.choice(['tomato', 'mustard', 'petrol', 'bone'])
            with m.at(x, 0, sz * 0.62, r=(0, 0 if sz < 0 else 180, 0)):
                shell_chair(m, c)
            if r.random() < 0.8:
                plate(m, (x, y, sz * 0.24), 0.085, 'chalk', r.choice(['oak', 'leaf_l', 'tomato', None]))
            cup(m, (x + 0.15, y, sz * 0.2), 0.036, r.choice(['chalk', 'sky', 'mustard']))
    fruit(m, (0, y, 0), 0.13, r.randint(0, 99))


def shell_chair(m, c='tomato'):
    m.pad(0.36, 0.05, 0.34, at=(0, 0.27, 0), c=c, b=0.024, n=2)
    m.pad(0.36, 0.3, 0.05, at=(0, 0.33, -0.17), c=c, b=0.024, n=2, r=(-12, 0, 0))
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube([(sx * 0.12, 0.28, sz * 0.11), (sx * 0.17, 0, sz * 0.17)], 0.012, 'chrome', 'metal', seg=5)


@prop
def bar_stool(m, w, h, o):
    m.lathe([(0, 0), (0.17, 0), (0.17, 0.015), (0.03, 0.05), (0, 0.05)], c='chrome', s='metal', seg=18)
    m.cyl(0.024, 0.42, at=(0, 0.03, 0), c='chrome', s='metal', seg=8)
    m.ring(0.11, 0.012, at=(0, 0.18, 0), c='chrome', s='metal', seg=16, tseg=6)
    m.pad(0.36, 0.09, 0.36, at=(0, 0.44, 0), c=o.get('c', 'mustard'), s='fabric', b=0.04, n=2, puff=0.01)


@prop
def high_table(m, w, h, o):
    m.lathe([(0, 0), (0.22, 0), (0.22, 0.02), (0.035, 0.06), (0.03, 0.66), (0.08, 0.7), (0, 0.7)], c='ink', s='metal', seg=20)
    m.cyl(0.36, 0.04, at=(0, 0.7, 0), c=o.get('c', 'chalk'), seg=26)
    m.cyl(0.365, 0.018, at=(0, 0.71, 0), c='brass', s='metal', seg=26)
    cup(m, (0.1, 0.74, 0.08), 0.045, 'tomato')
    cup(m, (-0.12, 0.74, -0.02), 0.045, 'petrol')
    m.box(0.16, 0.01, 0.12, at=(0.0, 0.74, -0.16), c='mustard', s='paper', b=0.002, r=(0, 24, 0))


@prop
def booth(m, w, h, o):
    """Two benches facing each other along x, a table between."""
    c = o.get('c', 'tomato')
    D = h - 0.14
    for sx in (-1, 1):
        x = sx * (w / 2 - 0.42)
        m.box(0.66, 0.16, D, at=(x, 0.02, 0), c='walnut', s='wood', b=0.015)
        n = max(2, round(h * 1.6))
        for i in range(n):
            z = -D / 2 + D * (i + 0.5) / n
            m.pad(0.5, 0.13, D / n - 0.012, at=(x - sx * 0.07, 0.17, z), c=c, s='fabric', b=0.04, n=2, puff=0.01)
            m.pad(0.15, 0.48, D / n - 0.012, at=(x + sx * 0.25, 0.2, z), c=c, s='fabric', b=0.05, n=2, puff=0.01, r=(0, 0, -sx * 6))
        m.box(0.06, 0.05, D, at=(x + sx * 0.31, 0.68, 0), c='brass', s='metal', b=0.015)
    W = w - 1.55
    m.box(W, 0.045, D - 0.2, at=(0, 0.42, 0), c='chalk', b=0.016)
    m.box(W + 0.01, 0.022, D - 0.19, at=(0, 0.43, 0), c='chrome', s='metal', b=0.008)
    m.cyl(0.04, 0.42, c='chrome', s='metal', seg=10)
    m.cyl(0.17, 0.025, c='chrome', s='metal', seg=16)
    r = rnd(o, 'bo')
    for z in (-D * 0.24, D * 0.24):
        plate(m, (-W * 0.24, 0.465, z), 0.09, 'chalk', 'oak')
        plate(m, (W * 0.24, 0.465, z), 0.09, 'chalk', r.choice(['leaf_l', 'tomato']))
        cup(m, (0.02, 0.465, z + 0.08), 0.04, r.choice(['mustard', 'sky', 'petrol']))
    bottle(m, (0.02, 0.465, 0.02), 'tomato', 0.17, 0.028)
    bottle(m, (0.02, 0.465, -0.07), 'mustard', 0.16, 0.028)


@prop
def bins(m, w, h, o):
    n = max(2, round(w * 2.4))
    W = w - 0.14
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        c = ('petrol', 'mustard', 'tomato', 'leaf')[i % 4]
        m.lathe([(0, 0), (W / n * 0.38, 0), (W / n * 0.45, 0.5), (0, 0.5)], at=(x, 0, -0.05), c='bone', seg=16)
        m.lathe([(W / n * 0.47, 0), (W / n * 0.47, 0.06), (W / n * 0.2, 0.14), (0, 0.145)], at=(x, 0.49, -0.05), c=c, seg=16)
        m.box(W / n * 0.42, 0.12, 0.012, at=(x, 0.24, W / n * 0.42 - 0.05), c=c, s='paper', b=0.003, r=(-4, 0, 0))


@prop
def wet_sign(m, w, h, o):
    m.lathe([(0.42, 0.002), (0.4, 0.012), (0, 0.013)], at=(0.04, 0, 0.06), c='sky', s='gloss', seg=20, sq=(1, 0.7))
    m.ball(0.12, 0.008, 0.08, at=(-0.36, 0.004, 0.25), c='sky', seg=10, rings=4)
    for sg in (1, -1):
        m.box(0.3, 0.52, 0.02, at=(0, 0, sg * 0.13), c='mustard', b=0.01, r=(-sg * 14, 0, 0), taper=(0.75, 1))
    m.text('!', 0.26, at=(0, 0.17, 0.115), c='ink', r=(-14, 0, 0))


@prop
def menu_board(m, w, h, o):
    """A chalkboard on the wall."""
    W = w - 0.3
    y = float(o.get('y', 1.1))
    m.box(W, 0.92, 0.04, at=(0, y, -0.48), c='oak', s='wood', b=0.012)
    m.box(W - 0.09, 0.83, 0.02, at=(0, y + 0.045, -0.462), c='soot', s='matte', b=0.004)
    m.text(o.get('title', 'TODAY'), 0.2, at=(0, y + 0.64, -0.45), c='chalk')
    lines = str(o.get('lines', 'COFFEE,COFFEE,MEETING')).split(',')
    for i, t in enumerate(lines[:4]):
        m.text(t, 0.13, at=(0, y + 0.44 - i * 0.145, -0.45), c=('mustard', 'sky', 'pink', 'chalk')[i % 4])


# ------------------------------------------------------------------ presentation room
def laptop(m, at, ry=0, c='bone', scr='g_blue'):
    with m.at(*at, r=(0, ry, 0)):
        m.box(0.27, 0.018, 0.19, c=c, b=0.006)
        m.box(0.23, 0.004, 0.09, at=(0, 0.018, -0.02), c='ink', b=0.001)
        m.box(0.27, 0.18, 0.014, at=(0, 0.018, -0.1), c=c, b=0.006, r=(-16, 0, 0))
        m.box(0.24, 0.15, 0.004, at=(0, 0.034, -0.096), c=scr, s='screen', b=0.001, r=(-16, 0, 0))


@prop
def screen_wall(m, w, h, o):
    """The big screen on the wall, with your slides on it."""
    W, y = w - 0.3, 0.62
    H = 1.42
    m.box(W + 0.1, H + 0.1, 0.05, at=(0, y - 0.05, -0.475), c='ink', b=0.02)
    m.box(W, H, 0.02, at=(0, y, -0.455), c='chalk', s='lamp', b=0.004)
    z = -0.44
    m.box(W, 0.26, 0.006, at=(0, y + H - 0.26, z), c='tomato', s='matte', b=0.001)
    m.text(o.get('text', 'ANY QUESTIONS?'), 0.2, at=(0, y + H - 0.2, z + 0.006), c='chalk')
    n = 6
    for i in range(n):
        v = (0.3, 0.42, 0.36, 0.55, 0.62, 0.86)[i]
        m.box(W * 0.052, v * 0.8, 0.01, at=(-W * 0.44 + i * W * 0.073, y + 0.14, z), c=('petrol', 'petrol', 'mustard', 'petrol', 'mustard', 'tomato')[i], s='matte', b=0.002)
    m.box(W * 0.46, 0.012, 0.012, at=(-W * 0.255, y + 0.13, z), c='ink', b=0.001)
    for i in range(4):
        m.box(0.05, 0.05, 0.01, at=(W * 0.07, y + 0.86 - i * 0.19, z), c='tomato', s='matte', b=0.01)
        m.box(W * (0.34, 0.28, 0.37, 0.2)[i], 0.05, 0.008, at=(W * 0.1 + W * (0.34, 0.28, 0.37, 0.2)[i] / 2, y + 0.86 - i * 0.19, z), c='slate', s='matte', b=0.01)
    m.light((-W * 0.25, 1.25, 0.25), 24, 'g_white', 0.5)
    m.light((W * 0.25, 1.25, 0.25), 24, 'g_white', 0.5)


@prop
def class_table(m, w, h, o):
    """A long table, chairs behind it, everybody's laptop open. The screens face you."""
    W, y = w - 0.12, 0.45
    z0 = -0.3 if h > 1 else -0.12
    m.box(W, 0.045, 0.62, at=(0, y - 0.045, z0), c=o.get('top', 'oak'), s='wood', b=0.014)
    m.box(W - 0.2, 0.26, 0.025, at=(0, 0.13, z0 - 0.26), c=o.get('c', 'petrol'), b=0.008)
    for i in range(max(2, round(w / 2)) + 1):
        x = -W / 2 + 0.1 + (W - 0.2) * i / max(2, round(w / 2))
        m.box(0.05, y - 0.05, 0.46, at=(x, 0, z0), c='ink', s='metal', b=0.01)
    r = rnd(o, 'ct')
    n = round(w * 1.25)
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        if r.random() < 0.82:
            laptop(m, (x, y, z0 + 0.02), r.uniform(-9, 9), r.choice(['bone', 'putty', 'ink', 'tomato', 'sky']), r.choice(['g_blue', 'g_screen', 'g_amber']))
        else:
            papers(m, (x, y, z0 + 0.05), 4, r.randint(0, 99))
        if r.random() < 0.55:
            cup(m, (x + 0.22, y, z0 + 0.12), 0.036, r.choice(['chalk', 'tomato', 'mustard', 'petrol']))
        if h > 1:
            with m.at(x, 0, z0 + 0.62 + r.uniform(-0.02, 0.1), r=(0, 180 + r.uniform(-16, 16), 0)):
                shell_chair(m, o.get('seat', 'mustard'))


@prop
def lectern(m, w, h, o):
    m.box(0.62, 0.62, 0.42, at=(0, 0.04, 0), c='walnut', s='wood', b=0.02, taper=(0.86, 0.86))
    m.box(0.7, 0.05, 0.5, c='walnut_d', s='wood', b=0.015)
    m.box(0.62, 0.035, 0.42, at=(0, 0.68, 0.02), c='walnut', s='wood', b=0.012, r=(14, 0, 0))
    m.box(0.24, 0.01, 0.3, at=(0.02, 0.715, 0.02), c='chalk', s='paper', b=0.002, r=(14, 0, 0))
    m.tube([(-0.2, 0.7, -0.08), (-0.2, 0.95, -0.05), (-0.13, 1.02, 0.06)], 0.012, 'ink', seg=6, smooth=3)
    m.ball(0.035, at=(-0.12, 1.02, 0.08), c='ink', seg=10, rings=6)
    m.cyl(0.13, 0.02, at=(0, 0.36, 0.2), c='brass', s='metal', seg=20, r=(84, 0, 0))


@prop
def flipchart(m, w, h, o):
    for sx in (-1, 1):
        m.tube([(sx * 0.32, 0, 0.18), (sx * 0.24, 1.45, -0.1)], 0.016, 'oak', 'wood', seg=6)
    m.tube([(0, 0, -0.38), (0, 1.35, -0.12)], 0.016, 'oak', 'wood', seg=6)
    m.box(0.72, 0.9, 0.03, at=(0, 0.55, 0.02), c='chalk', s='paper', b=0.006, r=(-10, 0, 0))
    m.box(0.74, 0.06, 0.05, at=(0, 1.42, -0.14), c='tomato', b=0.014, r=(-10, 0, 0))
    pts = [(-0.26, 0.75), (-0.12, 0.9), (0.02, 0.84), (0.24, 1.18)]
    for a, b in zip(pts, pts[1:]):
        za = lambda y: 0.052 - (y - 0.55) * 0.176
        m.tube([(a[0], a[1], za(a[1])), (b[0], b[1], za(b[1]))], 0.012, 'tomato', 'matte', seg=5)
    m.text('GROWTH', 0.12, at=(0, 1.27, -0.07), c='petrol', r=(-10, 0, 0))


@prop
def projector_cart(m, w, h, o):
    for y in (0.1, 0.44):
        m.box(0.62, 0.03, 0.52, at=(0, y, 0), c='bone', b=0.01)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.016, 0.46, at=(sx * 0.28, 0.04, sz * 0.23), c='chrome', s='metal', seg=6)
            m.ball(0.035, at=(sx * 0.28, 0.035, sz * 0.23), c='ink', seg=8, rings=5)
    m.pad(0.46, 0.18, 0.4, at=(0, 0.47, 0), c='petrol', b=0.05, n=2)
    m.cyl(0.075, 0.09, at=(0.1, 0.57, -0.19), c='ink', seg=16, r=(-90, 0, 0))
    m.cyl(0.055, 0.01, at=(0.1, 0.57, -0.28), c='g_white', s='glow', seg=16, r=(-90, 0, 0))
    m.ring(0.13, 0.03, at=(-0.09, 0.67, 0.0), c='ink', seg=20, tseg=6)
    m.box(0.2, 0.1, 0.2, at=(0.12, 0.13, 0.02), c='tomato', b=0.02)
    m.tube([(0.2, 0.5, 0.2), (0.3, 0.2, 0.3), (0.38, 0.02, 0.2), (0.42, 0.015, -0.2)], 0.012, 'ink', seg=5, smooth=3)


@prop
def stage_curtain(m, w, h, o):
    c = o.get('c', 'tomato_d')
    n = round(w * 6)
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        m.cyl(w / n * 0.62, 1.9, at=(x, 0.02, -0.28 + (0.045 if i % 2 else -0.045)), c=c if i % 2 else mix(c, 'ink', 0.22), s='fabric', seg=9)
    m.tube([(-w / 2, 1.96, -0.28), (w / 2, 1.96, -0.28)], 0.03, 'brass', 'metal', seg=8)
    m.pad(w * 0.9, 0.09, 0.32, at=(0, 0.72, -0.28), c='mustard', s='fabric', b=0.03, n=2)


@prop
def speaker(m, w, h, o):
    m.pad(0.52, 1.1, 0.46, at=(0, 0.02, -0.1), c='soot', s='matte', b=0.03, n=2)
    for y, r in ((0.32, 0.19), (0.78, 0.14)):
        m.cyl(r, 0.02, at=(0, y, 0.13), c='ink', seg=22, r=(90, 0, 0))
        m.ring(r, 0.018, at=(0, y, 0.15), c='chrome', s='metal', seg=24, tseg=6, r=(90, 0, 0))
        m.ball(r * 0.42, r * 0.42, 0.04, at=(0, y, 0.15), c='mustard', seg=12, rings=6)


# ------------------------------------------------------------------ canteen
def tray(m, at, ry, seed):
    r = random.Random(seed)
    with m.at(*at, r=(0, ry, 0)):
        m.box(0.34, 0.018, 0.24, c=r.choice(['tomato', 'petrol', 'mustard']), b=0.007)
        plate(m, (-0.05, 0.018, 0.0), 0.085, 'chalk', r.choice(['oak', 'leaf_l', 'orange', 'tomato']))
        cup(m, (0.11, 0.018, -0.05), 0.032, r.choice(['chalk', 'sky']))
        m.box(0.012, 0.006, 0.14, at=(0.07, 0.018, 0.04), c='chrome', s='metal', b=0.002)


@prop
def canteen_table(m, w, h, o):
    W, y = w - 0.16, 0.44
    m.box(W, 0.05, 0.68, at=(0, y - 0.05, 0), c=o.get('top', 'chalk'), b=0.018)
    m.box(W + 0.012, 0.024, 0.692, at=(0, y - 0.038, 0), c=o.get('c', 'tomato'), b=0.01)
    for x in ([-W / 2 + 0.35, W / 2 - 0.35] if w > 2 else [0]):
        m.box(0.06, y - 0.05, 0.4, at=(x, 0, 0), c='ink', s='metal', b=0.01)
        m.box(0.07, 0.03, 1.5 if h > 1 else 0.8, at=(x, 0.0, 0), c='ink', s='metal', b=0.01)
        if h > 1:
            for sz in (-1, 1):
                m.tube([(x, 0.05, sz * 0.2), (x, 0.24, sz * 0.62)], 0.025, 'ink', 'metal', seg=6)
    if h > 1:
        for sz in (-1, 1):
            m.box(W, 0.055, 0.3, at=(0, 0.24, sz * 0.68), c=o.get('seat', 'oak'), s='wood', b=0.02)
    r = rnd(o, 'cn')
    n = round(w * 1.3)
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        for sz in (-1, 1):
            if r.random() < 0.72:
                tray(m, (x, y, sz * 0.19), (0 if sz > 0 else 180) + r.uniform(-8, 8), r.randint(0, 999))
    bottle(m, (0.02, y, 0.0), 'tomato', 0.17, 0.028)
    bottle(m, (-0.07, y, 0.01), 'mustard', 0.16, 0.028)


@prop
def buffet(m, w, h, o):
    """The serving counter: steel, steam trays, a glass guard and warm lamps. The front is where you queue."""
    W = w - 0.06
    m.box(W, 0.5, 0.74, at=(0, 0.04, -0.06), c=o.get('c', 'mustard'), b=0.015)
    n = round(w)
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        m.box(W / n - 0.08, 0.34, 0.02, at=(x, 0.11, 0.31), c='chalk', b=0.008)
    m.box(W + 0.02, 0.05, 0.82, at=(0, 0.52, -0.06), c='chrome', s='metal', b=0.015)
    for k in range(3):
        m.tube([(-W / 2, 0.5, 0.38 + k * 0.05), (W / 2, 0.5, 0.38 + k * 0.05)], 0.012, 'chrome', 'metal', seg=6)
    r = rnd(o, 'bf')
    foods = ['orange', 'leaf_l', 'tomato', 'mustard', 'bone', 'oak', 'leaf', 'pink']
    for i in range(n * 2):
        x = -W / 2 + W * (i + 0.5) / (n * 2)
        m.box(W / n / 2 - 0.05, 0.02, 0.4, at=(x, 0.565, -0.1), c='steel', s='metal', b=0.006)
        f = foods[(i * 3 + o.get('_seed', 0)) % len(foods)]
        for k in range(10):
            m.ball(0.05, 0.035, 0.05, at=(x + r.uniform(-0.12, 0.12), 0.59, -0.1 + r.uniform(-0.14, 0.14)), c=mix(f, 'ink', r.uniform(0, 0.15)), s='gloss', seg=7, rings=4)
    for sx in [-W / 2 + 0.05 + (W - 0.1) * i / max(1, n // 2) for i in range(max(1, n // 2) + 1)]:
        m.tube([(sx, 0.57, -0.36), (sx, 1.12, -0.36), (sx, 1.2, -0.05)], 0.018, 'brass', 'metal', seg=6, smooth=2)
    m.box(W, 0.03, 0.36, at=(0, 1.17, -0.18), c='chrome', s='metal', b=0.01, r=(-8, 0, 0))
    m.box(W - 0.05, 0.4, 0.014, at=(0, 0.76, 0.1), c='glass', s='glass', b=0.003, r=(-24, 0, 0))
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        m.lathe([(0.11, 0), (0.05, 0.1), (0, 0.11)], at=(x, 1.05, -0.14), c='tomato', seg=14)
        m.cyl(0.08, 0.01, at=(x, 1.045, -0.14), c='g_warm', s='lamp', seg=12)
    for i in range(0, n, 2):
        m.light((-W / 2 + W * (i + 1) / n, 1.0, -0.05), 9, 'g_warm', 0.1)


@prop
def soup_kettle(m, w, h, o):
    m.box(0.8, 0.5, 0.7, at=(0, 0, 0), c='tomato', b=0.02)
    m.box(0.86, 0.05, 0.76, at=(0, 0.5, 0), c='chrome', s='metal', b=0.015)
    m.lathe([(0, 0), (0.26, 0), (0.31, 0.08), (0.31, 0.3), (0.33, 0.32), (0, 0.32)], at=(0, 0.55, 0), c='ink', s='metal', seg=24)
    m.cyl(0.285, 0.015, at=(0, 0.862, 0), c='orange', s='gloss', seg=24)
    m.tube([(0.1, 0.87, 0.05), (0.24, 1.15, 0.12)], 0.016, 'chrome', 'metal', seg=6)
    for i in range(4):
        m.lathe([(0, 0), (0.05, 0), (0.09, 0.05), (0.08, 0.05), (0, 0.01)], at=(-0.33, 0.55 + i * 0.02, 0.25), c='chalk', seg=12)
    m.box(0.52, 0.24, 0.03, at=(0, 0.14, 0.352), c='chalk', s='paper', b=0.006)
    m.text('SOUP', 0.18, at=(0, 0.2, 0.37), c='tomato')


@prop
def rope(m, w, h, o):
    """Posts and a rope along a queue; lies on the edge of its tiles."""
    n = round(w / 2.0)
    z = float(o.get('z', 0.46))
    xs = [-w / 2 + 0.1 + (w - 0.2) * i / n for i in range(n + 1)]
    for x in xs:
        m.lathe([(0, 0), (0.12, 0), (0.12, 0.015), (0.02, 0.04), (0.018, 0.5), (0.035, 0.52), (0.035, 0.55), (0, 0.57)], at=(x, 0, z), c='brass', s='metal', seg=14)
    for a, b in zip(xs, xs[1:]):
        m.tube([(a, 0.5, z), (a + (b - a) * 0.25, 0.4, z), ((a + b) / 2, 0.36, z), (b - (b - a) * 0.25, 0.4, z), (b, 0.5, z)], 0.02, o.get('c', 'tomato'), 'fabric', seg=6, smooth=2)


@prop
def tray_rack(m, w, h, o):
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.018, 1.2, at=(sx * 0.34, 0.04, sz * 0.26 - 0.05), c='chrome', s='metal', seg=6)
            m.ball(0.035, at=(sx * 0.34, 0.03, sz * 0.26 - 0.05), c='ink', seg=8, rings=5)
    r = rnd(o, 'tr')
    for j in range(8):
        y = 0.12 + j * 0.14
        m.box(0.64, 0.02, 0.5, at=(0, y, -0.05), c=r.choice(['tomato', 'petrol', 'mustard']), b=0.007)
        if r.random() < 0.6:
            plate(m, (r.uniform(-0.15, 0.15), y + 0.02, 0.03), 0.08, 'chalk', r.choice(['oak', 'leaf_l', None]))
    m.box(0.72, 0.03, 0.58, at=(0, 1.23, -0.05), c='chrome', s='metal', b=0.01)


@prop
def pendant_row(m, w, h, o):
    """Lamps on arms from the wall."""
    n = max(1, round(w / 2))
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        m.tube([(x, 1.5, -0.5), (x, 1.95, -0.4), (x, 1.98, -0.05)], 0.016, 'brass', 'metal', seg=6, smooth=3)
        m.lathe([(0.2, 0), (0.17, 0.1), (0.05, 0.17), (0, 0.18)], at=(x, 1.78, 0.0), c=o.get('c', 'tomato'), seg=20)
        m.ball(0.07, at=(x, 1.78, 0.0), c='g_warm', s='lamp', seg=12, rings=8)
        m.light((x, 1.72, 0.05), 11, 'g_warm', 0.1)


# ------------------------------------------------------------------ boardroom
def exec_chair(m, c='leather'):
    for a in range(0, 360, 72):
        x, z = math.sin(math.radians(a)), math.cos(math.radians(a))
        m.tube([(0, 0.07, 0), (x * 0.22, 0.05, z * 0.22)], [0.024, 0.016], 'brass', 'metal', seg=6)
    m.cyl(0.028, 0.22, at=(0, 0.06, 0), c='brass', s='metal', seg=8)
    m.pad(0.46, 0.12, 0.44, at=(0, 0.27, 0), c=c, s='fabric', b=0.05, n=2, puff=0.015)
    m.pad(0.44, 0.52, 0.11, at=(0, 0.37, -0.21), c=c, s='fabric', b=0.05, n=2, puff=0.02, r=(-8, 0, 0))
    for sx in (-1, 1):
        m.pad(0.07, 0.07, 0.34, at=(sx * 0.24, 0.47, -0.02), c='walnut_d', s='wood', b=0.025, n=2)
        m.cyl(0.014, 0.14, at=(sx * 0.24, 0.35, 0.05), c='brass', s='metal', seg=6)


@prop
def boardroom_table(m, w, h, o):
    """A very long table. w x h tiles with the chairs."""
    W, D = w - 1.5, h - 1.5
    y = 0.47

    def oval(kx, kz):
        out = []
        for i in range(40):
            a = 2 * math.pi * i / 40
            ca, sa = math.cos(a), math.sin(a)
            out.append((math.copysign(abs(ca) ** 0.55, ca) * kx, math.copysign(abs(sa) ** 0.55, sa) * kz))
        return out
    m.slab(oval(W / 2, D / 2), 0.07, at=(0, y - 0.07, 0), c='walnut', s='wood', b=0.022)
    m.slab(oval(W / 2 + 0.006, D / 2 + 0.006), 0.022, at=(0, y - 0.048, 0), c='brass', s='metal')
    m.slab(oval(W / 2 - 0.42, D / 2 - 0.4), 0.006, at=(0, y, 0), c=o.get('felt', 'petrol'), s='fabric')
    for x in (-W * 0.3, 0, W * 0.3):
        m.box(0.5, y - 0.07, D * 0.45, at=(x, 0, 0), c='walnut_d', s='wood', b=0.03, taper=(0.7, 0.8))
    r = rnd(o, 'bt')
    n = round(W / 0.95)
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        for sz in (-1, 1):
            with m.at(x, 0, sz * (D / 2 + 0.3), r=(0, (0 if sz < 0 else 180) + r.uniform(-7, 7), 0)):
                exec_chair(m, o.get('seat', 'leather'))
            m.box(0.24, 0.012, 0.32, at=(x, y + 0.004, sz * (D / 2 - 0.26)), c=r.choice(['tomato', 'mustard', 'chalk', 'chalk']), s='paper', b=0.003, r=(0, r.uniform(-6, 6), 0))
            m.lathe([(0, 0), (0.028, 0), (0.034, 0.09), (0.03, 0.09), (0, 0.02)], at=(x + 0.22, y, sz * (D / 2 - 0.22)), c='sky', s='gloss', seg=10)
    for sx in (-1, 1):
        with m.at(sx * (W / 2 + 0.3), 0, 0, r=(0, -sx * 90, 0)):
            exec_chair(m, o.get('seat', 'leather'))
    # the conference phone, a carafe, a plant nobody waters
    m.lathe([(0, 0), (0.14, 0), (0.15, 0.03), (0.06, 0.07), (0, 0.075)], at=(0, y + 0.006, 0), c='ink', seg=3 * 7)
    for i, a in enumerate((90, 210, 330)):
        m.pad(0.1, 0.03, 0.22, at=(0.14 * math.cos(math.radians(a)), y + 0.006, 0.14 * math.sin(math.radians(a))), c='ink', b=0.014, n=2, r=(0, 90 - a, 0))
    m.cyl(0.02, 0.006, at=(0, y + 0.08, 0), c='g_red', s='glow', seg=8)
    for x in (-W * 0.27, W * 0.27):
        m.lathe([(0, 0), (0.07, 0), (0.08, 0.1), (0.035, 0.18), (0.045, 0.22), (0, 0.215)], at=(x, y + 0.006, 0), c='chrome', s='metal', seg=16)
    fruit(m, (W * 0.12, y + 0.006, 0.05), 0.12, 3)


@prop
def portrait(m, w, h, o):
    """A founder in oils."""
    H = 1.0
    y = float(o.get('y', 0.95))
    W = min(w - 0.12, 0.84)
    r = rnd(o, 'po')
    skin = r.choice(['skin1', 'skin2', 'skin3', 'skin4'])
    m.box(W, H, 0.07, at=(0, y, -0.47), c='brass', s='metal', b=0.03)
    m.box(W - 0.15, H - 0.15, 0.03, at=(0, y + 0.075, -0.44), c=r.choice(['walnut_d', 'petrol_d', 'plum']), s='matte', b=0.004)
    z = -0.42
    c = r.choice(['navy', 'ink', 'tomato_d', 'pine'])
    m.pad(0.44, 0.3, 0.05, at=(0, y + 0.085, z), c=c, s='matte', b=0.03, n=2)
    m.box(0.12, 0.16, 0.02, at=(0, y + 0.23, z + 0.022), c='chalk', s='matte', b=0.004)
    m.box(0.04, 0.17, 0.02, at=(0, y + 0.21, z + 0.034), c=r.choice(['tomato', 'mustard']), s='matte', b=0.006)
    m.ball(0.115, 0.14, 0.05, at=(0, y + 0.52, z), c=skin, s='skin', seg=16, rings=10)
    hair = r.choice(['h_grey', 'h_black', 'h_brown', 'h_white'])
    m.ball(0.125, 0.09, 0.05, at=(0, y + 0.6, z - 0.006), c=hair, s='matte', seg=14, rings=8)
    if r.random() < 0.5:
        m.box(0.12, 0.03, 0.02, at=(0, y + 0.45, z + 0.045), c=hair, s='matte', b=0.01)
    for sx in (-1, 1):
        m.ball(0.013, at=(sx * 0.042, y + 0.53, z + 0.046), c='ink', seg=6, rings=4)
    m.box(0.24, 0.06, 0.02, at=(0, y - 0.09, -0.48), c='brass', s='metal', b=0.006)


@prop
def bookcase(m, w, h, o):
    W = w - 0.08
    c = o.get('c', 'walnut')
    m.box(W, 1.85, 0.06, at=(0, 0, -0.44), c=mix(c, 'ink', 0.25), s='wood', b=0.01)
    for x in [-W / 2 + 0.03 + (W - 0.06) * i / max(1, round(w)) for i in range(max(1, round(w)) + 1)]:
        m.box(0.06, 1.85, 0.46, at=(x, 0, -0.22), c=c, s='wood', b=0.012)
    r = rnd(o, 'bk')
    for j in range(5):
        y = 0.08 + j * 0.34
        m.box(W, 0.04, 0.46, at=(0, y, -0.22), c=c, s='wood', b=0.01)
        for i in range(max(1, round(w))):
            cw = W / max(1, round(w)) - 0.1
            x = -W / 2 + W * (i + 0.5) / max(1, round(w))
            if r.random() < 0.8:
                books(m, cw * r.uniform(0.7, 1), 0.26, 0.26, (x, y + 0.04, -0.2), r.randint(0, 9999), ('tomato', 'petrol', 'mustard', 'navy', 'leather', 'pine', 'bone'))
            else:
                m.ball(0.09, at=(x, y + 0.14, -0.18), c='brass', s='metal', seg=14, rings=8)
                m.cyl(0.05, 0.03, at=(x, y + 0.04, -0.18), c='walnut_d', s='wood', seg=12)
    m.box(W + 0.05, 0.07, 0.54, at=(0, 1.84, -0.2), c=c, s='wood', b=0.02)


@prop
def globe_bar(m, w, h, o):
    m.ring(0.3, 0.02, at=(0, 0.42, 0), c='walnut', s='wood', seg=26, tseg=8)
    for a in range(4):
        x, z = math.cos(a * 1.571 + 0.78) * 0.3, math.sin(a * 1.571 + 0.78) * 0.3
        m.tube([(x, 0.44, z), (x * 0.8, 0.0, z * 0.8)], 0.02, 'walnut', 'wood', seg=6)
    m.ball(0.27, at=(0, 0.44, 0), c='sky_d', seg=26, rings=16)
    r = rnd(o, 'gl')
    for i in range(8):
        a, b = r.uniform(0, 6.28), r.uniform(-0.3, 0.9)
        d = math.cos(b)
        m.ball(0.1, 0.09, 0.1, at=(math.cos(a) * d * 0.2, 0.44 + math.sin(b) * 0.2, math.sin(a) * d * 0.2), c=r.choice(['mustard', 'leaf_l', 'oak']), s='gloss', seg=9, rings=6)
    m.ring(0.29, 0.012, at=(0, 0.44, 0), c='brass', s='metal', seg=26, tseg=6, r=(90, 0, 20))


@prop
def credenza(m, w, h, o):
    W = w - 0.1
    m.box(W, 0.44, 0.6, at=(0, 0.12, -0.12), c='walnut', s='wood', b=0.02)
    n = round(w * 1.3)
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        m.box(W / n - 0.05, 0.36, 0.02, at=(x, 0.16, 0.185), c='oak', s='wood', b=0.008)
        m.ball(0.018, at=(x + (W / n / 2 - 0.09) * (1 if i % 2 else -1), 0.34, 0.205), c='brass', s='metal', seg=8, rings=5)
    for sx in (-1, 1):
        for z in (-0.32, 0.1):
            m.cyl(0.02, 0.13, at=(sx * (W / 2 - 0.12), 0, z), c='brass', s='metal', seg=8)
    y = 0.56
    k = o.get('on', 'drinks')
    if k == 'drinks':
        m.box(0.5, 0.02, 0.32, at=(-W * 0.2, y, -0.1), c='brass', s='metal', b=0.008)
        for i, c in enumerate(('walnut_d', 'pine', 'leather', 'petrol')):
            bottle(m, (-W * 0.2 - 0.18 + i * 0.12, y + 0.02, -0.15), c, 0.27, 0.038)
        for i in range(3):
            m.cyl(0.032, 0.07, at=(-W * 0.2 - 0.1 + i * 0.1, y + 0.02, 0.0), c='sky', seg=10)
        m.lathe([(0, 0), (0.09, 0), (0.09, 0.02), (0.015, 0.04), (0.015, 0.24), (0, 0.24)], at=(W * 0.28, y, -0.1), c='brass', s='metal', seg=14)
        m.lathe([(0.16, 0.2), (0.1, 0.4), (0, 0.41)], at=(W * 0.28, y, -0.1), c='g_warm', s='lamp', seg=18)
        m.light((W * 0.28, y + 0.24, 0.02), 14, 'g_warm', 0.1)
    else:
        for i, x in enumerate((-W * 0.3, 0, W * 0.3)):
            trophy(m, (x, y, -0.1), 0.9 + 0.25 * (i == 1))


def trophy(m, at, s=1.0):
    with m.at(*at, s=s):
        m.box(0.14, 0.06, 0.14, c='walnut_d', s='wood', b=0.012)
        m.lathe([(0, 0.06), (0.05, 0.06), (0.015, 0.1), (0.015, 0.14), (0.05, 0.17), (0.085, 0.28), (0.09, 0.32), (0.08, 0.32), (0, 0.2)], c='brass', s='metal', seg=16)
        for sx in (-1, 1):
            m.tube([(sx * 0.08, 0.29, 0), (sx * 0.13, 0.27, 0), (sx * 0.11, 0.21, 0), (sx * 0.065, 0.2, 0)], 0.01, 'brass', 'metal', seg=5, smooth=2)


@prop
def grand_clock(m, w, h, o):
    m.box(0.62, 0.36, 0.5, at=(0, 0, -0.18), c='walnut', s='wood', b=0.02)
    m.box(0.46, 0.95, 0.4, at=(0, 0.36, -0.18), c='walnut', s='wood', b=0.02)
    m.box(0.3, 0.75, 0.02, at=(0, 0.45, 0.02), c='walnut_d', s='wood', b=0.006)
    m.cyl(0.085, 0.02, at=(0.03, 0.62, 0.035), c='brass', s='metal', seg=18, r=(90, 0, 0))
    m.box(0.012, 0.5, 0.01, at=(0.015, 0.64, 0.036), c='brass', s='metal', b=0.002, r=(0, 0, 3))
    m.box(0.62, 0.55, 0.5, at=(0, 1.3, -0.18), c='walnut', s='wood', b=0.03)
    m.cyl(0.21, 0.02, at=(0, 1.57, 0.07), c='chalk', s='paper', seg=26, r=(90, 0, 0))
    m.ring(0.215, 0.018, at=(0, 1.57, 0.085), c='brass', s='metal', seg=26, tseg=6, r=(90, 0, 0))
    m.box(0.016, 0.13, 0.008, at=(0, 1.57, 0.095), c='ink', b=0.002)
    m.box(0.014, 0.16, 0.008, at=(0.0, 1.57, 0.095), c='ink', b=0.002, r=(0, 0, -100))
    m.lathe([(0, 0), (0.05, 0), (0.02, 0.05), (0, 0.12)], at=(0, 1.85, -0.18), c='brass', s='metal', seg=12)


@prop
def flag(m, w, h, o):
    m.lathe([(0, 0), (0.17, 0), (0.17, 0.03), (0.03, 0.07), (0, 0.07)], c='brass', s='metal', seg=18)
    m.cyl(0.02, 1.75, at=(0, 0.05, 0), c='walnut', s='wood', seg=8)
    m.ball(0.045, at=(0, 1.83, 0), c='brass', s='metal', seg=10, rings=7)
    c = o.get('c', 'tomato')
    for i in range(5):
        m.cyl(0.055 - i * 0.004, 0.98 - i * 0.1, at=(0.04 + i * 0.055, 0.68 + i * 0.09, 0.02 * (-1) ** i), c=c if i % 2 == 0 else mix(c, 'mustard', 0.75 if o.get('two', 1) else 0.1), s='fabric', seg=9)


@prop
def rug_rect(m, w, h, o):
    a, b, d = o.get('a', 'tomato'), o.get('b', 'mustard'), o.get('d', 'petrol')
    m.box(w - 0.1, 0.012, h - 0.1, c=a, s='fabric', b=0.004)
    m.box(w - 0.4, 0.015, h - 0.4, c=b, s='fabric', b=0.003)
    m.box(w - 0.52, 0.018, h - 0.52, c=a, s='fabric', b=0.003)
    m.box(w - 1.0, 0.02, h - 1.0, c=d, s='fabric', b=0.003)
    n = max(1, round((w - 1.2) / 0.8))
    for i in range(n):
        x = -(w - 1.2) / 2 + (w - 1.2) * (i + 0.5) / n
        for z in (-(h / 2 - 0.36), h / 2 - 0.36):
            m.box(0.13, 0.021, 0.13, at=(x, 0, z), c=b, s='fabric', b=0.003, r=(0, 45, 0))


@prop
def fireplace(m, w, h, o):
    W = w - 0.1
    m.box(W, 1.0, 0.4, at=(0, 0, -0.28), c='chalk', s='matte', b=0.02)
    m.box(W + 0.12, 0.09, 0.56, at=(0, 1.0, -0.22), c='chalk', s='gloss', b=0.02)
    m.box(W * 0.6, 0.66, 0.03, at=(0, 0.05, -0.085), c='ink', s='matte', b=0.01)
    for i in range(4):
        m.tube([(-W * 0.2 + i * 0.09, 0.1 + 0.05 * (i % 2), -0.1), (W * 0.12 + i * 0.05, 0.12 + 0.06 * ((i + 1) % 2), -0.02)], 0.045, 'walnut_d', 'wood', seg=8)
    for i in range(7):
        x = -W * 0.18 + W * 0.36 * i / 6
        hh = (0.2, 0.32, 0.27, 0.42, 0.3, 0.34, 0.18)[i]
        m.lathe([(0, 0), (0.05, 0.03), (0.04, hh * 0.5), (0, hh)], at=(x, 0.16, -0.05), c=('g_amber', 'g_red', 'g_warm')[i % 3], s='glow', seg=8)
    m.light((0, 0.4, 0.25), 22, 'g_amber', 0.2)
    m.box(W * 0.75, 0.06, 0.34, at=(0, 0, 0.1), c='slate', s='matte', b=0.012)
    for sx in (-1, 1):
        trophy(m, (sx * W * 0.36, 1.09, -0.22), 0.9)


@prop
def spotlights(m, w, h, o):
    """A row of small lamps high on the wall, for after dark."""
    n = max(1, round(w / 3))
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        m.box(0.14, 0.3, 0.05, at=(x, 1.4, -0.47), c='brass', s='metal', b=0.02)
        m.lathe([(0.12, 0), (0.08, 0.2), (0, 0.2)], at=(x, 1.5, -0.36), c='g_warm', s='lamp', seg=16)
        m.light((x, 1.62, -0.24), 13, 'g_warm', 0.12)
