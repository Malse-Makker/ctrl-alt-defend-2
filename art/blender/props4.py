"""Furniture for the last floors: the glass room, the merger, HR, the server room and release night."""
import math
import random
from kit import Model, mix
from towers import screen, keys, cup
from props import PROPS, prop, rnd, leaf, pot, monitor, chair, desk_top, papers, books
from props2 import bottle, plate, shell_chair, laptop, trophy
from props3 import wall_low


# ------------------------------------------------------------------ glass
def _run(w, h):
    return (w, 0) if w >= h else (h, 90)


@prop
def glass_room(m, w, h, o):
    """One side of the glass meeting room, with a box for the blinds along the top."""
    L, r = _run(w, h)
    H = 1.6
    with m.at(0, 0, 0, r=(0, r, 0)):
        # l, r: this end stops at a corner; e: both ends reach into the corners
        ext = 0.5 if o.get('e') else 0
        x0, x1 = -L / 2 + (0.45 if o.get('l') else -ext), L / 2 - (0.45 if o.get('r') else -ext)
        W, c = x1 - x0, (x0 + x1) / 2
        m.box(W, 0.07, 0.12, at=(c, 0, 0), c='ink', s='metal', b=0.01)
        m.pad(W + 0.04, 0.15, 0.2, at=(c, H, 0), c='ink', s='metal', b=0.03, n=2)
        m.box(W + 0.05, 0.03, 0.21, at=(c, H + 0.03, 0), c='brass', s='metal', b=0.008)
        n = max(1, round(W))
        for i in range(n + 1):
            m.box(0.045, H, 0.07, at=(x0 + W * i / n, 0, 0), c='ink', s='metal', b=0.01)
        for i in range(n):
            m.box(W / n - 0.05, H - 0.08, 0.016, at=(x0 + W * (i + 0.5) / n, 0.07, 0), c='glass', s='glass', b=0.003)


@prop
def mirror_glass(m, w, h, o):
    """From the west a window, from the east a mirror. Local +z is the mirror side."""
    L, r = _run(w, h)
    with m.at(0, 0, 0, r=(0, r, 0)):
        m.box(L, 0.5, 0.2, c='bone', s='matte', b=0.0, sub=0.8)
        m.box(L, 0.5, 0.02, at=(0, 0, 0.105), c='petrol', s='matte', b=0.0)
        m.box(L, 0.5, 0.02, at=(0, 0, -0.105), c='petrol', s='matte', b=0.0)
        m.box(L, 0.05, 0.28, at=(0, 0.5, 0), c='chrome', s='metal', b=0.012)
        m.box(L, 0.06, 0.24, at=(0, 1.42, 0), c='chrome', s='metal', b=0.012)
        n = max(1, round(L / 1.75))
        for i in range(n + 1):
            m.box(0.06, 0.92, 0.16, at=(-L / 2 + L * i / n * 0.996 + 0.01, 0.52, 0), c='chrome', s='metal', b=0.012)
        for i in range(n):
            m.box(L / n - 0.06, 0.86, 0.03, at=(-L / 2 + L * (i + 0.5) / n, 0.55, 0), c='sky', s='metal', b=0.004)


# ------------------------------------------------------------------ the merger
@prop
def pingpong(m, w, h, o):
    W, D, y = w - 0.4, h - 0.5, 0.45
    m.box(W, 0.05, D, at=(0, y - 0.05, 0), c='petrol', s='matte', b=0.01)
    m.box(W + 0.005, 0.02, D + 0.005, at=(0, y - 0.035, 0), c='chalk', b=0.004)
    m.box(W - 0.02, 0.003, 0.03, at=(0, y, 0), c='chalk', s='paper', b=0.001)
    for sz in (-1, 1):
        m.box(W, 0.003, 0.03, at=(0, y, sz * (D / 2 - 0.02)), c='chalk', s='paper', b=0.001)
    m.box(0.012, 0.14, D + 0.12, at=(0, y, 0), c='chalk', s='fabric', b=0.002)
    m.box(0.02, 0.02, D + 0.14, at=(0, y + 0.13, 0), c='tomato', b=0.004)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.tube([(sx * W * 0.32, y - 0.05, sz * D * 0.3), (sx * W * 0.38, 0, sz * D * 0.36)], 0.022, 'ink', 'metal', seg=6)
        m.cyl(0.09, 0.02, at=(sx * W * 0.34, y, sx * 0.2), c='tomato', seg=16)
        m.box(0.03, 0.02, 0.12, at=(sx * W * 0.34, y, sx * 0.2 + 0.13), c='oak', s='wood', b=0.006)
    m.ball(0.028, at=(W * 0.12, y + 0.17, 0.12), c='orange', seg=10, rings=7)


@prop
def arcade(m, w, h, o):
    c = o.get('c', 'plum')
    m.box(0.78, 0.72, 0.66, at=(0, 0, -0.05), c=c, b=0.02)
    m.box(0.78, 0.98, 0.42, at=(0, 0.72, -0.17), c=c, b=0.02)
    m.box(0.74, 0.07, 0.34, at=(0, 0.74, 0.2), c='ink', b=0.015, r=(12, 0, 0))
    screen(m, 0.52, 0.4, (0, 0.94, 0.05), r=(-14, 0, 0), c='g_blue')
    m.box(0.74, 0.2, 0.12, at=(0, 1.46, 0.06), c='g_amber', s='glow', b=0.012)
    m.text(o.get('text', 'PIVOT'), 0.16, at=(0, 1.5, 0.125), c='tomato')
    m.cyl(0.012, 0.1, at=(-0.18, 0.8, 0.22), c='chrome', s='metal', seg=6)
    m.ball(0.035, at=(-0.18, 0.91, 0.22), c='tomato', seg=10, rings=7)
    for i in range(3):
        m.cyl(0.028, 0.03, at=(0.05 + i * 0.09, 0.8 - i * 0.003, 0.22), c=('mustard', 'sky', 'chalk')[i], seg=10, r=(12, 0, 0))
    m.box(0.3, 0.3, 0.02, at=(0, 0.2, 0.285), c='ink', b=0.01)


@prop
def neon(m, w, h, o):
    """A sign for people who like signs."""
    m.box(w - 0.6, 0.72, 0.03, at=(0, 1.12, -0.48), c='ink', b=0.02)
    m.text(o.get('text', 'HUSTLE'), float(o.get('size', 0.46)), at=(0, 1.32, -0.45), c=o.get('c', 'g_red'), s='glow', depth=0.03)
    m.light((0, 1.45, 0.05), 12, o.get('c', 'g_red'), 0.3)


@prop
def moving_dolly(m, w, h, o):
    m.box(0.8, 0.05, 0.62, at=(0, 0.13, 0), c='oak', s='wood', b=0.012)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.cyl(0.065, 0.05, at=(sx * 0.3, 0.065, sz * 0.22), c='ink', seg=12, r=(0, 0, 90))
    m.tube([(-0.36, 0.15, -0.26), (-0.4, 0.95, -0.28), (-0.4, 0.95, 0.28), (-0.36, 0.15, 0.26)], 0.02, 'tomato', seg=7, smooth=2)
    monitor(m, (0.08, 0.18, -0.08), 24, s=0.9)
    pot(m, 0.1, 0.13, at=(0.26, 0.18, 0.18), c='tomato')
    for i in range(6):
        leaf(m, (0.26, 0.3, 0.18), i * 60, 0.24, 0.05, 0.8, 'leaf_l', 0.8)


# ------------------------------------------------------------------ human resources
@prop
def cabinets_tall(m, w, h, o):
    n = round(w * 1.5)
    W = w - 0.06
    c0 = o.get('c', 'putty_d')
    r = rnd(o, 'ct')
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        c = c0 if r.random() < 0.75 else mix(c0, 'petrol', 0.35)
        m.box(W / n - 0.015, 1.62, 0.66, at=(x, 0, -0.02), c=c, b=0.016)
        for j in range(5):
            out = 0.16 if r.random() < 0.07 else 0.0
            m.box(W / n - 0.08, 0.285, 0.02 + out, at=(x, 0.05 + j * 0.312, 0.315 + out / 2), c=mix(c, 'chalk', 0.14), b=0.008)
            m.box(0.12, 0.022, 0.03, at=(x, 0.18 + j * 0.312, 0.335 + out), c='chrome', s='metal', b=0.006)
            m.box(0.12, 0.055, 0.008, at=(x, 0.235 + j * 0.312, 0.328 + out), c='chalk', s='paper', b=0.002)
    if r.random() < 0.7:
        papers(m, (W * 0.2, 1.625, 0), 9, r.randint(0, 99))
    m.pad(0.34, 0.26, 0.4, at=(-W * 0.25, 1.62, 0), c='cork', s='paper', b=0.02, n=1)


@prop
def interview_table(m, w, h, o):
    W = w - 0.7
    m.slab([(W / 2 * math.cos(a), 0.4 * math.sin(a)) for a in [i * math.pi / 14 for i in range(28)]], 0.05, at=(0, 0.42, 0), c='oak', s='wood', b=0.015)
    m.lathe([(0, 0), (0.26, 0), (0.24, 0.03), (0.05, 0.07), (0.045, 0.42), (0, 0.42)], c='ink', s='metal', seg=20)
    for sx in (-1, 1):
        with m.at(sx * (W / 2 + 0.16), 0, 0, r=(0, -sx * 90, 0)):
            shell_chair(m, 'mustard' if sx < 0 else 'pink')
    m.box(0.22, 0.09, 0.13, at=(0.05, 0.47, 0.02), c='sky', b=0.015)
    m.ball(0.05, 0.05, 0.03, at=(0.05, 0.57, 0.02), c='chalk', s='paper', seg=8, rings=6)
    papers(m, (-0.28, 0.47, 0.0), 7, 5)
    cup(m, (0.3, 0.47, 0.1), 0.04, 'chalk')


@prop
def poster_wall(m, w, h, o):
    """Framed advice."""
    lines = str(o.get('text', 'BE KIND/ALWAYS')).split('/')
    c = o.get('c', 'mustard')
    W = w - 0.28
    y = float(o.get('y', 0.98))
    m.box(W, 0.92, 0.04, at=(0, y, -0.48), c='ink', b=0.012)
    m.box(W - 0.08, 0.84, 0.03, at=(0, y + 0.04, -0.465), c=c, s='paper', b=0.003)
    size = float(o.get('size', 0.17))
    for i, t in enumerate(lines):
        m.text(t, size, at=(0, y + 0.5 - i * size * 1.25 + (len(lines) - 1) * size * 0.4 - 0.08, -0.448), c=o.get('ink', 'ink'))
    if len(lines) < 3:
        m.ring(0.11, 0.02, at=(0, y + 0.76, -0.445), c=o.get('ink', 'ink'), s='matte', seg=20, tseg=5, r=(90, 0, 0))


@prop
def form_tower(m, w, h, o):
    """In-trays, stacked further than anybody meant."""
    r = rnd(o, 'ft')
    for sx in (-0.2, 0.22):
        y = 0.0
        for i in range(r.randint(7, 11)):
            hh = r.uniform(0.05, 0.12)
            m.box(0.36, hh, 0.46, at=(sx + r.uniform(-0.02, 0.02), y, r.uniform(-0.03, 0.03)), c=r.choice(['chalk', 'paper', 'pink', 'chalk', 'mustard', 'mint']), s='paper', b=0.004, r=(0, r.uniform(-7, 7), 0))
            y += hh


# ------------------------------------------------------------------ the server room
@prop
def rack(m, w, h, o):
    hot = o.get('hot')
    n = round(w * 1.2)
    W = w - 0.04
    r = rnd(o, 'rk')
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        cw = W / n - 0.03
        m.box(cw, 1.78, 0.74, at=(x, 0.03, -0.06), c='ink', s='gloss', b=0.014)
        for j in range(11):
            y = 0.14 + j * 0.145
            k = r.random()
            if k < 0.68:
                m.box(cw - 0.08, 0.12, 0.02, at=(x, y, 0.315), c=r.choice(['soot', 'slate', 'soot', 'petrol_d']), b=0.006)
                m.box(cw * 0.42, 0.07, 0.006, at=(x - cw * 0.16, y + 0.025, 0.328), c=('g_red' if hot and r.random() < 0.55 else r.choice(['g_screen', 'g_blue', 'g_screen', 'g_amber'])), s='screen', b=0.001)
                for q in range(3):
                    m.box(0.022, 0.022, 0.006, at=(x + cw * 0.2 + q * 0.05, y + 0.05, 0.328), c=r.choice(['g_screen', 'g_amber', 'g_red' if hot else 'g_blue']), s='glow', b=0.002)
            elif k < 0.85:
                for q in range(7):
                    m.box(0.02, 0.1, 0.01, at=(x - cw * 0.32 + q * cw * 0.107, y + 0.01, 0.315), c='slate', s='metal', b=0.002)
        if r.random() < 0.45:
            c = r.choice(['tomato', 'mustard', 'sky'])
            y0 = r.uniform(0.9, 1.5)
            m.tube([(x + cw * 0.3, y0, 0.33), (x + cw * 0.36, y0 - 0.25, 0.42), (x + cw * 0.28, y0 - 0.55, 0.33)], 0.014, c, seg=5, smooth=3)
    m.box(W, 0.05, 0.7, at=(0, 1.81, -0.06), c='steel', s='metal', b=0.012)
    m.light((0, 0.9, 0.62), 5 * w, 'g_red' if hot else 'g_blue', 0.4)


@prop
def cooling_unit(m, w, h, o):
    m.pad(w - 0.1, 1.5, 0.8, at=(0, 0.03, -0.05), c='bone', b=0.04, n=2)
    n = max(1, round(w))
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n
        m.cyl(0.33, 0.03, at=(x, 0.98, 0.36), c='ink', seg=26, r=(90, 0, 0))
        m.ring(0.33, 0.025, at=(x, 0.98, 0.38), c='chrome', s='metal', seg=28, tseg=6, r=(90, 0, 0))
        for a in range(0, 360, 60):
            m.box(0.09, 0.26, 0.012, at=(x + math.sin(math.radians(a)) * 0.04, 0.98 + math.cos(math.radians(a)) * 0.04, 0.392), c='steel', s='metal', b=0.004, r=(0, 0, -a))
        for j in range(6):
            m.box(0.7, 0.025, 0.02, at=(x, 0.16 + j * 0.065, 0.355), c='steel', s='metal', b=0.005)
    m.box(0.22, 0.1, 0.02, at=(w / 2 - 0.3, 1.38, 0.36), c='g_blue', s='glow', b=0.006)


@prop
def server_wall(m, w, h, o):
    """A wall of the closed room: panels, a window strip, warning stripes at the doorway."""
    L, r = _run(w, h)
    H = 1.35
    with m.at(0, 0, 0, r=(0, r, 0)):
        m.box(L, H, 0.22, c='bone', s='gloss', b=0.0, sub=0.6)
        for sz in (-1, 1):
            m.box(L, 0.1, 0.02, at=(0, 0, sz * 0.115), c='ink', s='matte', b=0.0)
            m.box(L, 0.05, 0.02, at=(0, 0.62, sz * 0.115), c='sky_d', b=0.0)
            for i in range(1, round(L)):
                m.box(0.014, H - 0.12, 0.012, at=(-L / 2 + i, 0.1, sz * 0.112), c='putty_d', s='matte', b=0.0)
        m.box(L, 0.05, 0.28, at=(0, H, 0), c='steel', s='metal', b=0.012)
        for side, x in (('dl', -L / 2), ('dr', L / 2)):
            if o.get(side):
                for j in range(6):
                    m.box(0.1, H / 6, 0.3, at=(x, H * j / 6, 0), c='mustard' if j % 2 else 'ink', b=0.004)


@prop
def noc_wall(m, w, h, o):
    """Screens nobody is allowed to look away from."""
    W = w - 0.2
    n = max(2, round(w * 0.9))
    for i in range(n):
        for j in range(2):
            x = -W / 2 + W * (i + 0.5) / n
            y = 0.62 + j * 0.68
            m.box(W / n - 0.05, 0.62, 0.06, at=(x, y, -0.46), c='ink', b=0.014)
            m.box(W / n - 0.12, 0.54, 0.01, at=(x, y + 0.04, -0.425), c=('g_blue', 'g_screen', 'g_amber', 'g_screen', 'g_red')[(i * 2 + j) % 5], s='screen', b=0.002)
    m.light((0, 1.2, 0.1), 14, 'g_blue', 0.4)


@prop
def cable_tray(m, w, h, o):
    """Overhead cables from rack to rack, along the wall."""
    for z in (-0.34, -0.12):
        m.box(w, 0.05, 0.02, at=(0, 2.0, z), c='steel', s='metal', b=0.004)
    for i in range(int(w * 1.5)):
        m.box(0.02, 0.02, 0.22, at=(-w / 2 + (i + 0.5) / 1.5, 2.0, -0.23), c='steel', s='metal', b=0.003)
    for i, c in enumerate(('tomato', 'mustard', 'sky', 'chalk', 'petrol')):
        m.tube([(-w / 2, 2.05, -0.3 + i * 0.035), (-w * 0.2, 2.06, -0.3 + i * 0.036), (w * 0.2, 2.05, -0.3 + i * 0.034), (w / 2, 2.06, -0.3 + i * 0.035)], 0.018, c, seg=5, smooth=2)


@prop
def ups(m, w, h, o):
    m.pad(0.7, 0.72, 0.6, at=(0, 0.04, 0), c='mustard', b=0.03, n=2)
    m.box(0.56, 0.24, 0.02, at=(0, 0.42, 0.3), c='ink', b=0.01)
    for i in range(5):
        m.box(0.06, 0.1, 0.012, at=(-0.2 + i * 0.1, 0.49, 0.312), c='g_screen' if i < 3 else 'g_amber', s='glow', b=0.003)
    m.text('!', 0.24, at=(0, 0.14, 0.303), c='ink')


# ------------------------------------------------------------------ release night
@prop
def night_desk(m, w, h, o):
    """Two desks back to back with their lamps still on."""
    PROPS['desk_island'](m, w, h, o)
    for sx, sz in ((0.5, 0.35), (-0.5, -0.35)):
        x = sx * (w / 2 - 0.2) * 1.4
        m.lathe([(0, 0), (0.08, 0), (0.08, 0.02), (0, 0.03)], at=(x, 0.5, sz), c='ink', seg=14)
        m.tube([(x, 0.52, sz), (x + 0.04, 0.84, sz), (x - 0.12, 1.02, sz)], 0.014, 'brass', 'metal', seg=6, smooth=2)
        m.lathe([(0.15, 0), (0.07, 0.12), (0, 0.13)], at=(x - 0.14, 0.93, sz), c=o.get('l', 'mustard'), seg=18)
        m.ball(0.055, at=(x - 0.14, 0.94, sz), c='g_warm', s='lamp', seg=10, rings=7)
    m.light((0, 1.5, 0), 62, 'g_warm', 0.25)
    m.light((0.7, 0.9, 0.6), 12, 'g_warm', 0.1)
    m.light((-0.7, 0.9, -0.6), 12, 'g_warm', 0.1)


@prop
def pizza_boxes(m, w, h, o):
    r = rnd(o, 'pz')
    m.box(0.8, 0.42, 0.7, c='oak', s='wood', b=0.015)
    y = 0.42
    for i in range(r.randint(3, 6)):
        m.box(0.5, 0.055, 0.5, at=(r.uniform(-0.05, 0.05), y, r.uniform(-0.05, 0.05)), c='cork' if i % 2 else 'putty', s='paper', b=0.006, r=(0, r.uniform(-14, 14), 0))
        y += 0.057
    m.text('PIZZA', 0.13, at=(0, y + 0.002, 0.04), c='tomato', r=(-90, 0, 0))
    bottle(m, (0.31, 0.42, 0.26), 'pine', 0.24)


@prop
def deploy_board(m, w, h, o):
    """The big board on the wall: how far the release is."""
    W = w - 0.3
    m.box(W, 1.2, 0.06, at=(0, 0.72, -0.47), c='ink', b=0.02)
    m.text(o.get('text', 'RELEASE 0.9.9'), 0.2, at=(0, 1.62, -0.435), c='g_amber', s='glow')
    for i, (t, v) in enumerate((('BUILD', 1.0), ('TESTS', 0.82), ('HOPE', 0.24))):
        y = 1.32 - i * 0.22
        m.text(t, 0.13, at=(-W * 0.45, y, -0.435), c='chalk', align='LEFT')
        m.box(W * 0.55, 0.1, 0.006, at=(W * 0.14, y - 0.005, -0.436), c='slate', s='matte', b=0.002)
        m.box(W * 0.55 * v, 0.1, 0.012, at=(W * 0.14 - W * 0.55 * (1 - v) / 2, y - 0.005, -0.436), c=('g_screen', 'g_amber', 'g_red')[i], s='glow', b=0.002)
    m.light((0, 1.2, 0.1), 16, 'g_amber', 0.4)


# ------------------------------------------------------------------ movers
def blind():
    """One tile of venetian blind. `open` lets it down."""
    m = Model('blind')
    with m.part('slats', (0, 1.6, 0), 37):
        for i in range(17):
            m.box(0.94, 0.012, 0.1, at=(0, 0.1 + i * 0.09, 0), c='bone' if i % 6 else 'mustard', s='matte', b=0.002, r=(38, 0, 0))
        for x in (-0.3, 0.3):
            m.box(0.012, 1.5, 0.012, at=(x, 0.1, 0.05), c='putty_d', s='fabric', b=0.001)
    return m


def boxes(seed):
    def f():
        m = Model('boxes%d' % seed)
        r = random.Random(seed)
        y = 0.0
        for j, (n, s) in enumerate(((1, 0.86), (2, 0.44), (1, 0.4))):
            hh = 0.0
            for i in range(n):
                w = s * r.uniform(0.9, 1.0)
                h = (0.62, 0.42, 0.34)[j] * r.uniform(0.9, 1.05)
                x = 0 if n == 1 else (-0.22 if i == 0 else 0.22)
                x += r.uniform(-0.03, 0.03) if j else 0
                a = r.uniform(-8, 8) if j else r.uniform(-3, 3)
                with m.at(x, y, r.uniform(-0.05, 0.05), r=(0, a, 0)):
                    m.box(w, h, s * 0.94, c=r.choice(['cork', 'oak', 'cork']), s='paper', b=0.012)
                    m.box(w * 0.16, h + 0.004, s * 0.945, c='putty', s='paper', b=0.003)
                    m.box(w * 0.4, h * 0.3, 0.006, at=(w * 0.2, h * 0.3, s * 0.472), c=r.choice(['chalk', 'tomato', 'petrol']), s='paper', b=0.002)
                hh = max(hh, h)
            y += hh
        return m
    return f


def pizza():
    m = Model('pizza')
    m.box(0.56, 0.05, 0.56, c='cork', s='paper', b=0.006)
    m.box(0.56, 0.03, 0.56, at=(0, 0.22, -0.4), c='cork', s='paper', b=0.006, r=(68, 0, 0))
    m.cyl(0.24, 0.025, at=(0, 0.05, 0), c='oak', s='matte', seg=26)
    m.cyl(0.21, 0.012, at=(0, 0.072, 0), c='mustard', s='gloss', seg=26)
    for i in range(8):
        a = i * 2.4
        d = 0.16 * math.sqrt((i + 0.6) / 8)
        m.cyl(0.036, 0.012, at=(math.cos(a) * d, 0.08, math.sin(a) * d), c='tomato', seg=10)
    for i in range(3):
        m.box(0.44, 0.004, 0.006, at=(0, 0.086, 0), c='oak', b=0.001, r=(0, i * 60, 0))
    return m


MOVERS = {'blind': blind, 'boxes0': boxes(3), 'boxes1': boxes(8), 'boxes2': boxes(21), 'pizza': pizza}


@prop
def trophy_case(m, w, h, o):
    """Glass cabinet full of prizes for meetings."""
    W = w - 0.1
    m.box(W, 0.3, 0.6, at=(0, 0, -0.14), c='walnut', s='wood', b=0.02)
    m.box(W, 0.06, 0.62, at=(0, 1.34, -0.14), c='walnut', s='wood', b=0.015)
    m.box(W, 1.06, 0.03, at=(0, 0.3, -0.42), c='tomato_d', s='fabric', b=0.004)
    n = max(1, round(w))
    for i in range(n + 1):
        m.box(0.05, 1.06, 0.05, at=(-W / 2 + 0.025 + (W - 0.05) * i / n, 0.3, 0.13), c='brass', s='metal', b=0.008)
    for i in range(n):
        x = -W / 2 + W * (i + 0.5) / n
        m.box(W / n - 0.06, 1.04, 0.01, at=(x, 0.31, 0.13), c='glass', s='glass', b=0.002)
        for y in (0.31, 0.83):
            for dx in (-0.24, 0.0, 0.24):
                trophy(m, (x + dx, y, -0.16), 0.75 + 0.2 * ((i + int(dx * 9)) % 2))
        m.box(W / n - 0.06, 0.02, 0.44, at=(x, 0.81, -0.16), c='glass', s='glass', b=0.003)
    m.light((0, 1.2, 0.0), 8 * n, 'g_warm', 0.2)


@prop
def printer_big(m, w, h, o):
    m.pad(0.86, 0.62, 0.7, at=(0, 0.06, -0.04), c='bone', b=0.04, n=2)
    m.pad(0.88, 0.22, 0.72, at=(0, 0.7, -0.04), c='putty', b=0.05, n=2)
    m.box(0.5, 0.03, 0.06, at=(-0.12, 0.62, 0.3), c='ink', b=0.008)
    screen(m, 0.2, 0.12, (0.26, 0.93, 0.22), r=(-50, 0, 0), c='g_screen')
    for j in range(2):
        m.box(0.7, 0.17, 0.03, at=(0, 0.12 + j * 0.22, 0.32), c='chalk', b=0.01)
        m.box(0.2, 0.025, 0.03, at=(0, 0.22 + j * 0.22, 0.34), c='slate', b=0.006)
    papers(m, (-0.16, 0.92, -0.06), 8, 4)
    for sx in (-1, 1):
        m.cyl(0.04, 0.05, at=(sx * 0.34, 0.04, 0.2), c='ink', seg=8, r=(0, 0, 90))
