"""The office catalogue, second half: shredder to water cooler (see desk.py)."""
from kit import mix
from desk import *  # noqa: F403


# ------------------------------------------------------------------ Paper Shredder
def strips(m, w, h, at, n, d=0.12, colors=('chalk', 'bone', 'chalk', 'mint'), seed=0):
    """What is left of it."""
    x, y, z = at
    for i in range(n):
        xx = x - w / 2 + w * (i + 0.5) / n
        hh = h * (0.6 + 0.4 * (((i + seed) * 7) % 5) / 4)
        zz = z + d * ((((i + seed) * 3) % 5) / 4 - 0.5)
        m.tube([(xx, y + hh, zz), (xx + 0.012, y + hh * 0.5, zz + 0.02), (xx - 0.01, y, zz - 0.01)], 0.011, colors[(i + seed) % len(colors)], 'paper', seg=4, smooth=1, flat=0.4)


def confetti(m, r, at, n, size=0.03, dome=0.35):
    x, y, z = at
    for i in range(n):
        rr = r * math.sqrt((i + 0.5) / n)
        a = i * 137.5
        m.box(size, 0.006, size * 0.8, at=(x + rr * C(a), y + r * dome * (1 - (i + 0.5) / n), z + rr * Si(a)), c=('tomato', 'mustard', 'petrol', 'pink', 'chalk', 'lime')[i % 6], s='paper', b=0.001, r=((i * 31) % 50 - 25, i * 40, (i * 17) % 50 - 25))


def teeth(m, name, x0, x1, r, y, z, n, spin=SPINX, c='chrome'):
    """A roller with knives on it."""
    with part(m, name, (0, y, z), spin):
        m.cyl(r * 0.7, x1 - x0, at=(x0, y, z), c='steel', s='metal', seg=14, r=SIDE)
        step = (x1 - x0) / n
        for i in range(n):
            x = x0 + step * (i + 0.5)
            m.cyl(r, step * 0.5, at=(x - step * 0.25, y, z), c=c, s='metal', seg=8, r=SIDE, b=0.004)


def shred_head(m, w, h, d, at, c, slot=0.7, trim='chalk'):
    x, y, z = at
    m.pad(w, h, d, at=at, c=c, b=min(h, d) * 0.3, n=3)
    m.box(w * 1.004, h * 0.12, d * 1.004, at=(x, y + h * 0.12, z), c=trim, b=0.006)
    m.pad(w * slot + 0.05, 0.02, 0.1, at=(x, y + h - 0.012, z), c='chrome', s='metal', b=0.008, n=1)
    m.box(w * slot, 0.012, 0.045, at=(x, y + h, z), c='ink', s='matte', b=0.003)
    m.cyl(0.022, 0.014, at=(x + w * 0.4, y + h * 0.55, z + d / 2 - 0.004), c='g_screen', s='screen', seg=12, r=FWD)


def feed(m, name, w, h, at, c='chalk', lean=-6):
    """A sheet on its way in."""
    x, y, z = at
    with part(m, name, (x, y, z), SWAY):
        with m.at(x, y - 0.02, z, r=(lean, 0, 0)):
            m.box(w, h, 0.01, c=c, s='paper', b=0.002)
            for i in range(4):
                m.box(w * (0.72 if i % 3 != 2 else 0.4), h * 0.035, 0.004, at=(0, h * (0.28 + 0.16 * i), 0.005), c='slate', s='matte', b=0.0005)


def window(m, w, h, at, glow=None):
    x, y, z = at
    m.pad(w + 0.05, h + 0.05, 0.02, at=(x, y - 0.025, z), c='chrome', s='metal', b=0.008, n=2)
    m.box(w, h, 0.014, at=(x, y, z + 0.008), c=glow or 'ink', s='screen' if glow else 'matte', b=0.004)


def shredder(m, v):
    c = 'sky_d'
    if v in '12':
        k = 1.0 if v == '1' else 1.16
        m.pad(0.56 * k, 0.42 * k, 0.42 * k, at=(0, 0.01, 0), c='bone', b=0.05, n=3)
        window(m, 0.32 * k, 0.2 * k, (0, 0.1, 0.21 * k))
        with m.at(0, 0, 0.0):
            strips(m, 0.3 * k, 0.17 * k, (0, 0.105, 0.21 * k + 0.028), 13, 0.012)
        with part(m, 'head', (0, 0.4, 0), BOB):
            shred_head(m, 0.66 * k, 0.17 * k, 0.5 * k, (0, 0.4 * k, 0), c)
            if v == '2':
                m.box(0.52, 0.09, 0.02, at=(0, 0.485, 0.285), c='ink', s='matte', b=0.004)
        if v == '2':
            teeth(m, 'roll', -0.25, 0.25, 0.042, 0.53, 0.3, 11)
        feed(m, 'in', 0.36 * k, 0.4, (0, 0.57 * k, 0))
    elif v == 'a3':
        m.pad(0.62, 0.5, 0.48, at=(0, 0.01, 0), c='bone', b=0.05, n=3)
        window(m, 0.42, 0.3, (0, 0.1, 0.24))
        for i in range(34):
            m.box(0.034, 0.028, 0.008, at=(-0.18 + (i % 9) * 0.045, 0.108 + (i // 9) * 0.05 + 0.012 * (i % 2), 0.264), c=('tomato', 'mustard', 'petrol', 'pink', 'chalk')[(i * 3 + i // 9) % 5], s='paper', b=0.002, r=(0, 0, (i * 37) % 70))
        with part(m, 'head', (0, 0.5, 0), BOB):
            shred_head(m, 0.72, 0.2, 0.56, (0, 0.49, 0), c)
        feed(m, 'in', 0.36, 0.36, (-0.1, 0.69, 0), 'chalk')
        feed(m, 'in2', 0.3, 0.3, (0.12, 0.69, 0), 'pink', 5)
        confetti(m, 0.09, (0.34, 0.006, 0.34), 12, 0.03)
        confetti(m, 0.08, (-0.35, 0.006, 0.33), 9, 0.03)
    elif v == 'a4':
        for i in range(8):
            a = i * 45
            m.lathe([(0, 0.01), (0.3, 0.01), (0.33, 0.05), (0.33, 0.62), (0.29, 0.66), (0, 0.66)], c=('tomato', 'chalk', 'mustard', 'chalk', 'petrol', 'chalk', 'pink', 'chalk')[i], seg=6, arc=(a, a + 45))
        with part(m, 'head', (0, 0.66, 0), BOB):
            m.cyl(0.36, 0.14, at=(0, 0.65, 0), c=c, seg=32, b=0.05)
            m.cyl(0.2, 0.015, at=(0, 0.79, 0), c='ink', s='matte', seg=24)
            confetti(m, 0.24, (0, 0.8, 0), 40, 0.045, 0.7)
            m.lathe([(0.2, 0), (0.0, 0.46)], at=(-0.22, 0.74, -0.12), c='tomato', s='paper', seg=20, r=(-6, 0, 14))
            with m.at(-0.22, 0.74, -0.12, r=(-6, 0, 14)):
                for y, r in ((0.08, 0.168), (0.2, 0.116), (0.31, 0.068)):
                    m.ring(r, 0.012, at=(0, y, 0), c='mustard', seg=18, tseg=5)
                m.ball(0.05, at=(0, 0.47, 0), c='mustard', s='fabric', seg=10, rings=8)
        with part(m, 'horn', (0.24, 0.8, 0.1), SWAY):
            m.lathe([(0.012, 0), (0.02, 0.16), (0.075, 0.34), (0.06, 0.335), (0, 0.2)], at=(0.2, 0.78, 0.08), c=GOLD, s='metal', seg=16, r=(20, 0, -34))
        for i, (x, z) in enumerate(((0.36, 0.33), (-0.36, 0.34), (0.05, 0.4))):
            confetti(m, 0.08, (x, 0.006, z), 10, 0.034)
    elif v == 'a5':
        for x in (-0.3, 0.3):
            m.pad(0.1, 0.42, 0.42, at=(x, 0, -0.08), c='soot', b=0.03, n=2)
            m.cyl(0.13, 0.05, at=(x - 0.025, 0.4, -0.08), c=GOLD, s='metal', seg=22, r=SIDE)
        with part(m, 'gun', (0, 0.4, -0.08), KICK):
            with m.at(0, 0.42, -0.12, r=(27, 0, 0)):
                for i in range(6):
                    m.lathe([(0.23, -0.34), (0.25, -0.3), (0.25, 0.4)], c=('tomato', 'chalk')[i % 2], seg=6, arc=(i * 60, i * 60 + 60))
                m.cyl(0.24, 0.06, at=(0, -0.38, 0), c=GOLD, s='metal', seg=28, b=0.025)
                m.lathe([(0.25, 0.4), (0.3, 0.46), (0.36, 0.7), (0.36, 0.7), (0.385, 0.7), (0.385, 0.67)], c=GOLD, s='metal', seg=32)
                m.cyl(0.33, 0.01, at=(0, 0.6, 0), c='ink', s='matte', seg=28)
                confetti(m, 0.31, (0, 0.61, 0), 70, 0.055, 0.7)
                for i in range(5):
                    a = i * 72 + 15
                    pts = []
                    for j in range(16):
                        t = j / 15
                        pts.append((0.24 * C(a) * (1 + t * 0.7) + 0.05 * C(j * 80), 0.66 + t * 0.34, 0.24 * Si(a) * (1 + t * 0.7) + 0.05 * Si(j * 80)))
                    m.tube(pts, 0.016, ('tomato', 'mustard', 'petrol', 'pink', 'lime')[i], 'paper', seg=4, flat=0.5)
        m.pad(0.44, 0.2, 0.24, at=(0, 0, -0.3), c=c, b=0.05, n=3)
        teeth(m, 'roll', -0.17, 0.17, 0.045, 0.2, -0.3, 8)
        for x, z in ((0.32, 0.32), (-0.32, 0.32), (0.0, 0.38)):
            confetti(m, 0.1, (x, 0.006, z), 14, 0.036)
    elif v == 'b3':
        m.pad(0.84, 0.46, 0.44, at=(0, 0.01, 0), c='bone', b=0.05, n=3)
        for x in (-0.2, 0.2):
            window(m, 0.3, 0.22, (x, 0.11, 0.22))
            strips(m, 0.28, 0.19, (x, 0.115, 0.248), 12, 0.012, seed=int(x * 20))
        with part(m, 'head', (0, 0.46, 0), BOB):
            shred_head(m, 0.94, 0.2, 0.54, (0, 0.45, 0), c, 0.84)
        feed(m, 'in', 0.34, 0.42, (-0.21, 0.65, 0))
        feed(m, 'in2', 0.34, 0.36, (0.21, 0.65, 0), 'mint', 5)
    elif v == 'b4':
        m.pad(0.8, 0.6, 0.6, at=(0, 0.01, 0), c='slate', b=0.05, n=3)
        m.box(0.81, 0.04, 0.61, at=(0, 0.47, 0), c=c, b=0.01)
        window(m, 0.56, 0.26, (0, 0.13, 0.3))
        strips(m, 0.52, 0.23, (0, 0.135, 0.328), 20, 0.012)
        with part(m, 'head', (0, 0.6, 0), BOB):
            m.box(0.62, 0.26, 0.44, at=(0, 0.6, 0), c=c, b=0.02, taper=(1.42, 1.42))
            m.box(0.8, 0.02, 0.54, at=(0, 0.845, 0), c='ink', s='matte', b=0.004)
        teeth(m, 'r1', -0.34, 0.34, 0.075, 0.85, 0.09, 10)
        teeth(m, 'r2', -0.34, 0.34, 0.075, 0.85, -0.09, 10, 34)
        for i, (x, c2, a) in enumerate(((-0.22, 'tomato', 14), (0.0, 'petrol', -9), (0.21, 'mustard', 11))):
            with part(m, f'b{i}', (x, 0.86, 0), SWAY):
                with m.at(x, 0.86, 0, r=(0, 0, a)):
                    m.pad(0.12, 0.4, 0.34, c=c2, b=0.02, n=2)
                    m.box(0.09, 0.37, 0.02, at=(0, 0.015, 0.166), c='chalk', s='paper', b=0.003)
                    m.pad(0.075, 0.12, 0.01, at=(0, 0.2, 0.174), c='chalk', s='paper', b=0.003, n=1)
    else:  # b5
        m.pad(0.94, 0.52, 0.78, at=(0, 0.0, -0.02), c='slate', b=0.05, n=3)
        for i in range(9):
            m.box(0.075, 0.09, 0.008, at=(-0.4 + i * 0.1, 0.06, 0.372), c=SIGNAL if i % 2 else 'ink', b=0.001, r=(0, 0, -20))
        window(m, 0.66, 0.2, (0, 0.23, 0.37))
        strips(m, 0.62, 0.18, (0, 0.235, 0.398), 24, 0.012)
        m.box(0.96, 0.05, 0.8, at=(0, 0.47, -0.02), c=GOLD, s='metal', b=0.018)
        m.box(0.7, 0.4, 0.56, at=(0, 0.5, -0.02), c=c, b=0.03, taper=(1.4, 1.4))
        m.box(1.0, 0.05, 0.8, at=(0, 0.87, -0.02), c=GOLD, s='metal', b=0.018)
        m.box(0.88, 0.02, 0.7, at=(0, 0.905, -0.02), c='ink', s='matte', b=0.004)
        teeth(m, 'r1', -0.42, 0.42, 0.13, 0.93, 0.15, 9, c='chrome')
        teeth(m, 'r2', -0.42, 0.42, 0.13, 0.93, -0.19, 9, 34, c='chrome')
        # a whole filing cabinet, on its way
        with part(m, 'cab', (0, 1.0, 0), SWAY):
            with m.at(0.02, 1.0, -0.02, r=(6, 24, -17)):
                m.pad(0.36, 0.5, 0.36, c='pine', b=0.02, n=2)
                for j in range(2):
                    m.pad(0.31, 0.2, 0.02, at=(0, 0.04 + j * 0.23, 0.178), c=mix('pine', 'chalk', 0.12), b=0.01, n=1)
                    m.box(0.1, 0.022, 0.025, at=(0, 0.14 + j * 0.23, 0.195), c='chrome', s='metal', b=0.006)
        for x in (-0.42, 0.42):
            m.cyl(0.05, 0.09, at=(x, 0.92, -0.36), c='orange', s='screen', seg=14, top=0.04)


# ------------------------------------------------------------------ Telephone
def handset(m, L, at, r=None, c='petrol', k=1.0):
    """A receiver lying across, ear on the left, mouth on the right."""
    with m.at(*at, r=r, s=k):
        m.tube([(-L / 2, 0.0, 0), (-L * 0.42, 0.055, 0), (-L * 0.2, 0.085, 0), (0, 0.092, 0), (L * 0.2, 0.085, 0), (L * 0.42, 0.055, 0), (L / 2, 0.0, 0)], [0.05, 0.05, 0.042, 0.04, 0.042, 0.05, 0.05], c, 'gloss', seg=14, smooth=2)
        for sx in (-1, 1):
            m.lathe([(0, -0.06), (0.078, -0.06), (0.092, -0.045), (0.092, -0.015), (0.07, 0.03), (0, 0.045)], at=(sx * L * 0.47, 0, 0), c=c, seg=20)
            m.cyl(0.07, 0.008, at=(sx * L * 0.47, -0.064, 0), c='ink', s='matte', seg=16, b=0.002)


def phone_body(m, w, h, d, c, slope=24):
    """The old shape: wide and low at the front, with shoulders for the cradle at the back. Returns
    where the sloping front is."""
    # a side view, pulled out along x, a little narrower towards the top
    prof = [(-d / 2, 0), (d / 2, 0), (d / 2, h * 0.2), (d * 0.42, h * 0.3), (-d * 0.12, h * 0.86), (-d * 0.2, h), (-d * 0.42, h), (-d / 2, h * 0.88)]
    lay = [(1.0, 1.0), (0.93, 1.0)]
    m.pad(w, h * 0.22, d, c=c, b=h * 0.1, n=3)
    n = len(prof)
    cz = sum(p[0] for p in prof) / n
    cy = sum(p[1] for p in prof) / n
    hw = w / 2

    def ring_(x, k):
        return [(x, cy + (p[1] - cy) * k, cz + (p[0] - cz) * k) for p in prof]

    # simple and solid: three slabs of it, the outer two a touch smaller, so the edges look round
    for x0, x1, k in ((-hw * 0.92, hw * 0.92, 0.955), (-hw * 0.88, hw * 0.88, 0.985), (-hw * 0.82, hw * 0.82, 1.0)):
        a, b = ring_(x0, k), ring_(x1, k)
        P, N, I = [], [], []
        for i in range(n):
            j = (i + 1) % n
            q = [a[i], a[j], b[j], b[i]]
            u = [q[1][t] - q[0][t] for t in range(3)]
            w_ = [q[3][t] - q[0][t] for t in range(3)]
            nn = (u[1] * w_[2] - u[2] * w_[1], u[2] * w_[0] - u[0] * w_[2], u[0] * w_[1] - u[1] * w_[0])
            mid = [sum(p[t] for p in q) / 4 for t in range(3)]
            out = (0, mid[1] - cy, mid[2] - cz)
            if sum(nn[t] * out[t] for t in range(3)) < 0:
                q = [q[0], q[3], q[2], q[1]]
                nn = tuple(-t for t in nn)
            o = len(P)
            P += q
            N += [nn] * 4
            I += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        for side, pts in ((-1, a), (1, b)):
            o = len(P)
            P += [(pts[0][0], cy, cz)] + pts
            N += [(side, 0, 0)] * (n + 1)
            for i in range(n):
                j = (i + 1) % n
                t = (o, o + 1 + i, o + 1 + j)
                y0, z0, y1, z1 = pts[i][1] - cy, pts[i][2] - cz, pts[j][1] - cy, pts[j][2] - cz
                up = (y0 * z1 - z0 * y1) * side
                I.append(t if up > 0 else (t[0], t[2], t[1]))
        m.add(P, N, I, c, 'gloss')
    return prof


def dial(m, r, at, slope, rim='chrome', face='chalk', wheel_='chrome', mid=None):
    """The thing you put your finger in: ten holes with a number in each."""
    with m.at(*at, r=(90 - slope, 0, 0)):
        m.cyl(r * 1.14, 0.02, c='ink', seg=30, b=0.008)
        m.cyl(r, 0.02, at=(0, 0.014, 0), c=face, s='paper', seg=30, b=0.002)
        # wheel with ten holes: what is between them
        m.ring(r * 0.95, r * 0.075, at=(0, 0.042, 0), c=wheel_, s='metal', seg=32, tseg=6)
        m.ring(r * 0.46, r * 0.06, at=(0, 0.042, 0), c=wheel_, s='metal', seg=26, tseg=6)
        for i in range(10):
            a = 125 + i * 27
            m.box(r * 0.5, 0.012, r * 0.085, at=(r * 0.705 * C(a + 13.5), 0.036, r * 0.705 * Si(a + 13.5)), c=wheel_, s='metal', b=0.004, r=(0, -(a + 13.5), 0))
            m.cyl(r * 0.075, 0.003, at=(r * 0.705 * C(a), 0.034, r * 0.705 * Si(a)), c='ink', s='matte', seg=8, b=0.0005)
        m.box(r * 0.5, 0.012, r * 0.085, at=(r * 0.705 * C(125 - 13.5), 0.036, r * 0.705 * Si(125 - 13.5)), c=wheel_, s='metal', b=0.004, r=(0, -(125 - 13.5), 0))
        m.cyl(r * 0.42, 0.016, at=(0, 0.036, 0), c=mid or 'chalk', s='paper' if mid is None else 'gloss', seg=22, b=0.004)
        # the hook your finger stops at
        m.box(r * 0.42, 0.014, r * 0.1, at=(r * 0.92 * C(62), 0.05, r * 0.92 * Si(62)), c='chrome', s='metal', b=0.004, r=(0, -62, 0))


def rotary(m, k, at, c='petrol', turn=0, off=False, plain=None, face='chalk', cable=True, cradle='chrome', name='', hand=None):
    """A proper telephone. `off`: the receiver is not on it. `plain`: no dial but this."""
    w, h, d = 0.62, 0.3, 0.56
    with m.at(*at, r=(0, turn, 0), s=k):
        m.pad(w * 0.98, 0.03, d * 0.98, c='ink', s='matte', b=0.014, n=1)
        with m.at(0, 0.02, 0):
            phone_body(m, w, h, d, c)
            slope = math.degrees(math.atan2(h * 0.56, d * 0.54))
            mid = (0, h * 0.58 + 0.006, d * 0.15)
            if plain is None:
                dial(m, 0.158, mid, 90 - slope, face=face)
            else:
                with m.at(*mid, r=(slope, 0, 0)):
                    plain(m)
            # shoulders and hooks
            for sx in (-1, 1):
                m.pad(0.13, 0.07, 0.17, at=(sx * w * 0.32, h * 0.97, -d * 0.31), c=c, b=0.03, n=3)
                for z in (-0.075, 0.075):
                    m.box(0.09, 0.06, 0.022, at=(sx * w * 0.32, h * 1.17, -d * 0.31 + z), c=c, b=0.009)
                m.cyl(0.018, 0.03, at=(sx * w * 0.32, h * 1.18, -d * 0.31), c=cradle, s='metal', seg=10)
            if not off:
                with part(m, 'hand' + name, (0, h * 1.2, -d * 0.31), SWAY):
                    handset(m, 0.7, (0, h * 1.2 + 0.075, -d * 0.31), None, hand or c)
            if cable:
                curl(m, (-0.32, h * 1.1, -d * 0.31), (-0.3, 0.05, 0.1), 9, 0.026, 0.0085, c='ink', sag=0.05)


def push_keys(m):
    """Twelve buttons on the slope, and a row of quick ones."""
    m.pad(0.36, 0.02, 0.3, at=(0, 0, 0), c='ink', b=0.008, n=1)
    for j in range(4):
        for i in range(3):
            m.pad(0.062, 0.028, 0.052, at=(-0.12 + i * 0.077, 0.016, -0.108 + j * 0.068), c='chalk', b=0.01, n=1)
    for j in range(4):
        m.pad(0.062, 0.028, 0.052, at=(0.13, 0.016, -0.108 + j * 0.068), c=('tomato', 'mustard', 'green', 'sky')[j], b=0.01, n=1)


def one_button(c='tomato', r=0.13):
    def f(m):
        m.cyl(r * 1.25, 0.024, c='chrome', s='metal', seg=28, b=0.008)
        m.lathe([(0, 0.02), (r, 0.02), (r, 0.05), (r * 0.85, 0.072), (0, 0.08)], c=c, seg=26)
    return f


def phone(m, v):
    c = 'petrol'
    if v == '1':
        rotary(m, 1.24, (0, 0, 0.0), c)
    elif v == '2':
        rotary(m, 1.32, (0, 0, 0.0), c, plain=push_keys)
        for i in range(3):
            m.cyl(0.02, 0.014, at=(0.16 + i * 0.06, 0.085, 0.365), c=('g_red', 'g_amber', 'g_screen')[i], s='screen', seg=10, r=FWD)
    elif v == 'a3':
        # they are holding. They will be holding for a while.
        rotary(m, 1.1, (0.1, 0, -0.12), c, off=True, cable=False, plain=one_button('g_red', 0.1))
        with part(m, 'hand', (-0.1, 0.1, 0.3), SWAY):
            handset(m, 0.72, (-0.02, 0.085, 0.31), (0, 8, 0), c, 1.05)
        curl(m, (0.37, 0.14, 0.0), (0.33, 0.07, 0.24), 5, 0.028, 0.009, 'ink', 0.0)
        # sand
        with m.at(-0.3, 0, -0.24):
            for y in (0, 0.5):
                m.cyl(0.13, 0.035, at=(0, y, 0), c='walnut_d', s='wood', seg=20)
            for a in (30, 150, 270):
                m.cyl(0.012, 0.47, at=(0.1 * C(a), 0.034, 0.1 * Si(a)), c='brass', s='metal', seg=8)
            m.lathe([(0.075, 0), (0.09, 0.06), (0.075, 0.15), (0.014, 0.23), (0.075, 0.31), (0.09, 0.4), (0.075, 0.465)], at=(0, 0.035, 0), c='glass', s='glass', seg=18)
            m.lathe([(0, 0), (0.07, 0), (0.08, 0.05), (0.03, 0.12), (0, 0.13)], at=(0, 0.04, 0), c=SIGNAL, s='matte', seg=16)
            m.lathe([(0, 0.24), (0.05, 0.3), (0.06, 0.33), (0, 0.33)], at=(0, 0.035, 0), c=SIGNAL, s='matte', seg=16)
    elif v == 'a4':
        rotary(m, 1.12, (0.02, 0, 0.1), c)
        with part(m, 'horn', (-0.2, 0.3, -0.25), SWAY):
            m.pad(0.36, 0.14, 0.24, at=(0.05, 0, -0.3), c='walnut', s='wood', b=0.03, n=2)
            m.tube([(0.05, 0.13, -0.3), (0.05, 0.5, -0.33), (0.05, 0.74, -0.27)], [0.03, 0.04, 0.05], GOLD, 'metal', seg=12, smooth=3)
            with m.at(0.05, 0.74, -0.27, r=(52, 0, 0)):
                m.lathe([(0.05, 0), (0.07, 0.07), (0.13, 0.17), (0.26, 0.28), (0.34, 0.32), (0.34, 0.32), (0.33, 0.33), (0.25, 0.295), (0.11, 0.18), (0.03, 0.05), (0, 0.04)], c=GOLD, s='metal', seg=32)
                m.ring(0.338, 0.016, at=(0, 0.324, 0), c='tomato', seg=32, tseg=6)
    elif v == 'a5':
        # every line in the building, and somebody on each of them
        with part(m, 'board', (0, 0, 0), BOB):
            m.pad(0.92, 1.12, 0.26, at=(0, 0.04, -0.24), c='walnut', s='wood', b=0.03, n=2)
            m.pad(0.96, 0.06, 0.32, at=(0, 1.15, -0.24), c=GOLD, s='metal', b=0.02, n=2)
            m.box(0.82, 0.72, 0.02, at=(0, 0.4, -0.112), c='ink', s='matte', b=0.006)
            for j in range(5):
                for i in range(8):
                    x, y = -0.345 + i * 0.0985, 0.47 + j * 0.13
                    m.ring(0.024, 0.008, at=(x, y, -0.1), c='brass', s='metal', seg=12, tseg=5, r=FWD)
                    if (i * 3 + j * 5) % 4 == 0:
                        m.cyl(0.018, 0.012, at=(x, y + 0.05, -0.102), c=('g_red', 'g_amber', 'g_screen')[(i + j) % 3], s='screen', seg=8, r=FWD)
            m.pad(0.92, 0.09, 0.46, at=(0, 0.24, 0.1), c='walnut', s='wood', b=0.03, n=2)
            m.pad(0.86, 0.24, 0.34, at=(0, 0, 0.04), c='walnut_d', s='wood', b=0.02, n=2)
            ends = [(-0.345 + i * 0.0985, 0.47 + j * 0.13) for i, j in ((0, 3), (2, 1), (3, 4), (5, 2), (6, 4), (7, 0))]
            for n, (x, y) in enumerate(ends):
                x0 = -0.3 + n * 0.12
                cc = ('tomato', 'mustard', 'petrol', 'pink', 'lime', 'sky')[n]
                m.cyl(0.02, 0.07, at=(x, y, -0.1), c=cc, seg=10, r=FWD)
                cord(m, [(x, y, -0.03), (x * 0.9 + x0 * 0.1, y - 0.08, 0.03), ((x + x0) / 2, 0.38, 0.12), (x0, 0.33, 0.08)], cc, 0.012, 4)
                m.cyl(0.022, 0.04, at=(x0, 0.325, 0.08), c='brass', s='metal', seg=10)
            for i in range(6):
                m.pad(0.04, 0.03, 0.05, at=(-0.3 + i * 0.12, 0.325, 0.2), c='chalk' if i % 2 else 'tomato', b=0.01, n=1)
        with part(m, 'hand', (0, 0.4, 0.3), SWAY):
            handset(m, 0.5, (0.0, 0.385, 0.29), None, c, 0.95)
        dial(m, 0.09, (0.36, 0.33, 0.2), 90, mid='tomato')
    elif v == 'b3':
        rotary(m, 1.28, (0, 0, 0), 'bone', plain=one_button('tomato', 0.125), cradle='brass', hand='bone')
    elif v == 'b4':
        rotary(m, 1.02, (0.1, 0, 0.16), 'bone', plain=one_button('tomato', 0.12), hand='bone', cable=False)
        m.cyl(0.12, 0.05, at=(-0.2, 0, -0.24), c='soot', seg=20)
        m.tube([(-0.2, 0.04, -0.24), (-0.2, 0.7, -0.24)], 0.03, 'chrome', 'metal', seg=10)
        with part(m, 'dish', (-0.2, 0.72, -0.24), SPINY):
            with m.at(-0.2, 0.78, -0.24, r=(48, 0, 0)):
                m.lathe([(0, 0), (0.15, 0.025), (0.28, 0.09), (0.36, 0.17), (0.36, 0.17), (0.345, 0.18), (0.27, 0.11), (0.14, 0.045), (0, 0.025)], c='chalk', seg=30)
                m.ring(0.355, 0.014, at=(0, 0.175, 0), c='tomato', seg=30, tseg=6)
                for a in (90, 210, 330):
                    m.tube([(0.27 * C(a), 0.1, 0.27 * Si(a)), (0, 0.3, 0)], 0.009, 'chrome', 'metal', seg=6)
                m.ball(0.035, at=(0, 0.31, 0), c='tomato', seg=12, rings=8)
        cord(m, [(-0.2, 0.06, -0.14), (-0.3, 0.014, 0.0), (-0.2, 0.014, 0.12)], 'ink', 0.014)
    else:  # b5
        m.lathe([(0, 0), (0.42, 0), (0.42, 0.05), (0.38, 0.09), (0.35, 0.13), (0.35, 0.2), (0.38, 0.24), (0.4, 0.28), (0, 0.28)], c=GOLD, s='metal', seg=36)
        m.cyl(0.36, 0.02, at=(0, 0.275, 0), c='tomato_d', s='fabric', seg=34)
        with part(m, 'all', (0, 0.3, 0), BOB):
            rotary(m, 0.98, (0, 0.3, 0.02), 'tomato', plain=one_button(GOLD, 0.11), cradle=GOLD, cable=False)
        m.lathe([(0.4, 0.28), (0.42, 0.5), (0.4, 0.74), (0.3, 0.94), (0.16, 1.03), (0, 1.05)], c='glass', s='glass', seg=34)
        m.ring(0.405, 0.02, at=(0, 0.295, 0), c=GOLD, s='metal', seg=36, tseg=6)
        with part(m, 'light', (0, 1.1, 0), SPINY):
            m.cyl(0.07, 0.03, at=(0, 1.04, 0), c=GOLD, s='metal', seg=18)
            m.cyl(0.055, 0.1, at=(0, 1.07, 0), c='g_red', s='screen', seg=16, top=0.045)
            m.box(0.04, 0.07, 0.02, at=(0, 1.085, 0.05), c='chalk', s='screen', b=0.006)
            m.ball(0.045, 0.03, 0.045, at=(0, 1.17, 0), c=GOLD, s='metal', seg=14, rings=8)


# ------------------------------------------------------------------ Desk Fan
def fan_head(m, name, r, at, c='mint', blades=4, blade='chalk', cage='chrome', d=0.13, spin=A_SPINZ, wires=16, seg_=34):
    """A cage with blades, looking forward. `at` is the middle."""
    x, y, z = at
    m.pad(r * 0.52, r * 0.52, d + 0.12, at=(x, y - r * 0.26, z - d - 0.02), c=c, b=r * 0.2, n=3)
    with part(m, name, (x, y, z), spin):
        for i in range(blades):
            a = i * 360 / blades
            with m.at(x, y, z, r=(0, 0, a)):
                with m.at(r * 0.48, 0, 0, r=(32, 0, 0)):
                    m.ball(r * 0.4, r * 0.26, 0.012, c=blade, s='gloss', seg=14, rings=8)
        m.cyl(r * 0.17, 0.07, at=(x, y, z - 0.03), c=c, seg=16, r=FWD, b=0.02)
    for zz, rr in ((z - d * 0.5, r), (z + d * 0.5, r)):
        m.ring(rr, 0.013, at=(x, y, zz), c=cage, s='metal', seg=seg_, tseg=6, r=FWD)
    for i in range(wires):
        a = i * 360 / wires
        ca, sa = C(a), Si(a)
        m.tube([(x + r * 0.16 * ca, y + r * 0.16 * sa, z + d * 0.72), (x + r * 0.7 * ca, y + r * 0.7 * sa, z + d * 0.72), (x + r * ca, y + r * sa, z + d * 0.42), (x + r * ca, y + r * sa, z - d * 0.5)], 0.0065, cage, 'metal', seg=4)
    m.cyl(r * 0.19, 0.016, at=(x, y, z + d * 0.7), c=c, seg=16, r=FWD, b=0.005)


def flying(m, name, n, at, w=0.2, h=0.26, spread=(0.5, 0.5, 0.5), cols=('chalk', 'bone', 'pink', 'chalk'), anim=A_BOB):
    x, y, z = at
    for i in range(n):
        with part(m, f'{name}{i}', (x, y, z), anim if i % 2 else A_POP):
            fx, fy, fz = ((i * 0.618) % 1 - 0.5), ((i * 0.41 + 0.2) % 1 - 0.5), ((i * 0.755) % 1 - 0.5)
            sheet(m, w, h, (x + fx * spread[0], y + fy * spread[1], z + fz * spread[2]), ((i * 47) % 100 + 20, (i * 61) % 80 - 40, (i * 29) % 50 - 25), cols[i % len(cols)], lines=3)


def fan(m, v):
    c = 'mint'
    if v in '12':
        big = v == '2'
        r = 0.3 if not big else 0.37
        m.lathe([(0, 0), (0.24, 0), (0.24, 0.03), (0.19, 0.07), (0.07, 0.1), (0, 0.1)], c=c, seg=28)
        m.ring(0.225, 0.01, at=(0, 0.034, 0), c='chrome', s='metal', seg=28, tseg=5)
        n = 1 if not big else 3
        for i in range(n):
            m.pad(0.05, 0.03, 0.05, at=((i - (n - 1) / 2) * 0.075, 0.075, 0.155), c=('tomato', 'mustard', 'chalk')[i], b=0.012, n=2, r=(28, 0, 0))
        with part(m, 'neck', (0, 0, 0), AIM):
            m.tube([(0, 0.08, -0.02), (0, 0.24, -0.06), (0, 0.2 + r * 0.85, -0.12)], [0.045, 0.035, 0.035], c, 'gloss', seg=12, smooth=2)
            fan_head(m, 'blades', r, (0, 0.2 + r, 0.03), c, 4 if not big else 5)
    elif v == 'a3':
        for a in (90, 210, 330):
            m.tube([(0, 0.1, 0), (0.34 * C(a), 0.02, 0.34 * Si(a))], 0.028, 'chrome', 'metal', seg=8)
            m.ball(0.036, at=(0.35 * C(a), 0.03, 0.35 * Si(a)), c='rubber', s='matte', seg=10, rings=8)
        m.cyl(0.03, 0.72, at=(0, 0.06, -0.02), c='chrome', s='metal', seg=12)
        with part(m, 'neck', (0, 0, 0), AIM):
            m.pad(0.13, 0.16, 0.13, at=(0, 0.42, 0.02), c=c, b=0.03, n=2)
            for i in range(3):
                m.cyl(0.02, 0.02, at=(-0.036 + i * 0.036, 0.5, 0.08), c=('tomato', 'mustard', 'chalk')[i], seg=10, r=FWD)
            fan_head(m, 'blades', 0.44, (0, 0.86, 0.06), c, 5, d=0.16, wires=20)
            for i in range(3):
                m.box(0.05, 0.2, 0.006, at=(-0.12 + i * 0.12, 0.62, 0.2), c='tomato', s='fabric', b=0.002, r=(-62, 0, 0))
    elif v == 'a4':
        m.pad(0.7, 0.07, 0.6, c='soot', b=0.03, n=2)
        with part(m, 'neck', (0, 0, 0), AIM):
            for x in (-0.46, 0.46):
                m.pad(0.05, 0.66, 0.16, at=(x, 0.06, -0.02), c=SIGNAL, b=0.02, n=2)
                m.cyl(0.06, 0.05, at=(x - 0.025, 0.62, -0.02), c='chrome', s='metal', seg=16, r=SIDE)
            m.pad(0.96, 0.05, 0.16, at=(0, 0.055, -0.02), c=SIGNAL, b=0.02, n=2)
            # a drum with a propeller in it
            with m.at(0, 0.62, 0):
                m.lathe([(0.43, -0.2), (0.45, -0.18), (0.45, 0.2), (0.43, 0.22)], c=c, seg=38, r=FWD)
                m.lathe([(0.415, 0.22), (0.415, -0.2)], c='slate', s='metal', seg=36, r=FWD)
                for z in (-0.2, 0.22):
                    m.ring(0.43, 0.02, at=(0, 0, z), c='chrome', s='metal', seg=38, tseg=7, r=FWD)
            with part(m, 'blades', (0, 0.62, 0.02), A_SPINZ):
                for i in range(3):
                    with m.at(0, 0.62, 0.02, r=(0, 0, i * 120)):
                        with m.at(0.2, 0, 0, r=(34, 0, 0)):
                            m.pad(0.4, 0.13, 0.024, at=(0, -0.065, 0), c='walnut', s='wood', b=0.011, n=2)
                            m.pad(0.06, 0.132, 0.026, at=(0.17, -0.066, 0), c='tomato', b=0.011, n=2)
                m.ball(0.075, 0.075, 0.11, at=(0, 0.62, 0.03), c='chrome', s='metal', seg=16, rings=12)
            for a in (45, 135, 225, 315):
                m.tube([(0.08 * C(a), 0.62 + 0.08 * Si(a), -0.14), (0.42 * C(a), 0.62 + 0.42 * Si(a), -0.14)], 0.014, 'chrome', 'metal', seg=6)
            m.pad(0.2, 0.2, 0.16, at=(0, 0.52, -0.24), c='soot', b=0.05, n=3)
    elif v == 'a5':
        m.cyl(0.16, 0.05, c=GOLD, s='metal', seg=26)
        m.cyl(0.055, 1.12, at=(0, 0.03, 0), c='chrome', s='metal', seg=16)
        m.pad(0.3, 0.3, 0.3, at=(0, 0.54, 0), c=c, b=0.09, n=4)
        for i, a in enumerate((0, 90, 180, 270)):
            with m.at(0, 0, 0, r=(0, a, 0)):
                x, y, z = 0, 0.69, 0.3
                r = 0.27
                m.cyl(0.07, 0.12, at=(0, y, 0.12), c='chrome', s='metal', seg=14, r=FWD)
                with part(m, f'blades{i}', (x, y, z), SPINX if a in (90, 270) else SPINZ):
                    for j in range(4):
                        with m.at(x, y, z, r=(0, 0, j * 90)):
                            with m.at(r * 0.48, 0, 0, r=(32, 0, 0)):
                                m.ball(r * 0.4, r * 0.27, 0.012, c='chalk', seg=12, rings=7)
                    m.cyl(r * 0.18, 0.06, at=(x, y, z - 0.02), c='tomato', seg=14, r=FWD, b=0.015)
                for zz in (z - 0.06, z + 0.06):
                    m.ring(r, 0.014, at=(x, y, zz), c=GOLD, s='metal', seg=30, tseg=6, r=FWD)
                for j in range(12):
                    b = j * 30
                    m.tube([(r * 0.16 * C(b), y + r * 0.16 * Si(b), z + 0.09), (r * 0.72 * C(b), y + r * 0.72 * Si(b), z + 0.09), (r * C(b), y + r * Si(b), z + 0.055), (r * C(b), y + r * Si(b), z - 0.06)], 0.006, GOLD, 'metal', seg=4)
        with part(m, 'vane', (0, 1.2, 0), SPINY):
            m.cyl(0.012, 0.16, at=(0, 1.13, 0), c=GOLD, s='metal', seg=8)
            m.tube([(-0.24, 1.28, 0), (0.2, 1.28, 0)], 0.014, GOLD, 'metal', seg=7)
            m.cyl(0.05, 0.1, at=(0.2, 1.28, 0), c=GOLD, s='metal', seg=10, r=SIDE, top=0.002)
            m.box(0.12, 0.13, 0.012, at=(-0.22, 1.215, 0), c='tomato', b=0.004)
    elif v == 'b3':
        m.lathe([(0, 0), (0.22, 0), (0.22, 0.03), (0.17, 0.07), (0.07, 0.1), (0, 0.1)], at=(0, 0, -0.14), c=c, seg=26)
        with part(m, 'neck', (0, 0, 0), AIM):
            m.tube([(0, 0.08, -0.16), (0, 0.24, -0.2), (0, 0.48, -0.26)], [0.045, 0.035, 0.035], c, 'gloss', seg=12, smooth=2)
            fan_head(m, 'blades', 0.34, (0, 0.55, -0.12), c, 5)
            for i in range(5):
                m.box(0.34, 0.016, 0.26, at=(0.01 * (i % 2), i * 0.017, 0.25), c='chalk' if i % 2 else 'bone', s='paper', b=0.003)
            flying(m, 'p', 5, (0, 0.42, 0.26), 0.19, 0.25, (0.62, 0.62, 0.2))
    elif v == 'b4':
        m.pad(0.8, 0.12, 0.36, at=(0, 0, -0.2), c='pine', b=0.03, n=2)
        with part(m, 'neck', (0, 0, 0), AIM):
            m.cyl(0.05, 0.3, at=(0, 0.1, -0.22), c='chrome', s='metal', seg=12)
            fan_head(m, 'blades', 0.42, (0, 0.62, -0.12), c, 6, d=0.15, wires=18)
            # three trays that used to be in order
            for i, x in enumerate((-0.28, 0, 0.28)):
                m.pad(0.25, 0.1 + 0.05 * (i % 2), 0.32, at=(x, 0, 0.22), c=('tomato', 'mustard', 'petrol')[i], b=0.02, n=2)
                for j in range(3):
                    m.box(0.2, 0.016, 0.27, at=(x + 0.01 * (j % 2), 0.1 + 0.05 * (i % 2) + j * 0.017, 0.22), c='chalk', s='paper', b=0.003, r=(0, (i * 7 + j * 5) % 11 - 5, 0))
            flying(m, 'p', 7, (0, 0.56, 0.27), 0.2, 0.27, (0.8, 0.8, 0.22), ('chalk', 'mint', 'pink', 'bone'))
            with part(m, 'graph', (0, 0.6, 0.3), A_BOB):
                with m.at(0.1, 0.62, 0.36, r=(-24, 10, 8)):
                    m.box(0.3, 0.24, 0.008, c='chalk', s='paper', b=0.002)
                    m.tube([(-0.11, 0.18, 0.008), (-0.03, 0.13, 0.008), (0.03, 0.16, 0.008), (0.11, 0.05, 0.008)], 0.009, 'tomato', 'matte', seg=5)
    else:  # b5
        m.pad(0.84, 0.06, 0.7, at=(0, 0, -0.04), c='soot', b=0.025, n=2)
        with part(m, 'neck', (0, 0, 0), AIM):
            for x in (-0.3, 0.3):
                m.pad(0.08, 0.4, 0.3, at=(x, 0.05, -0.12), c=GOLD, s='metal', b=0.025, n=2)
            with m.at(0, 0.68, -0.12):
                # an engine, more or less
                m.lathe([(0.2, -0.3), (0.32, -0.2), (0.43, 0.0), (0.46, 0.16), (0.43, 0.23)], c=c, seg=38, r=FWD)
                m.lathe([(0.405, 0.23), (0.38, 0.0), (0.2, -0.24)], c='ink', s='matte', seg=34, r=FWD)
                m.ring(0.425, 0.03, at=(0, 0, 0.22), c=GOLD, s='metal', seg=40, tseg=8, r=FWD)
            with part(m, 'blades', (0, 0.68, 0.0), A_SPINZ):
                for i in range(10):
                    with m.at(0, 0.68, 0.0, r=(0, 0, i * 36)):
                        with m.at(0.21, 0, 0, r=(44, 0, 0)):
                            m.pad(0.38, 0.1, 0.014, at=(0, -0.05, 0), c='chrome', s='metal', b=0.006, n=1)
                m.lathe([(0.1, 0), (0.09, 0.06), (0.05, 0.13), (0, 0.16)], at=(0, 0.68, 0.01), c='tomato', seg=20, r=FWD)
            for i in range(14):
                t = i / 13
                a = i * 62
                rr = 0.24 + 0.2 * t
                with part(m, f'q{i}', (0, 0.7, 0.3), A_BOB if i % 2 else A_POP):
                    sheet(m, 0.17, 0.22, (rr * C(a), 0.68 + rr * Si(a), 0.17 + 0.24 * t), ((i * 47) % 90 + 40, (i * 61) % 80 - 40, a), ('chalk', 'pink', 'mint', 'bone', NOTE)[i % 5], lines=3)


# ------------------------------------------------------------------ Desk Lamp
def shade(m, k=1.0, c='mustard', glow='g_warm', deep=1.0):
    """A lampshade that shines along +y of the place where you are. Neck at the origin."""
    m.cyl(0.05 * k, 0.07 * k, at=(0, -0.03 * k, 0), c='chrome', s='metal', seg=14)
    m.lathe([(0, 0.02 * k), (0.07 * k, 0.03 * k), (0.1 * k, 0.09 * k), (0.21 * k, 0.24 * k * deep), (0.22 * k, 0.27 * k * deep), (0.22 * k, 0.27 * k * deep), (0.205 * k, 0.27 * k * deep), (0.095 * k, 0.1 * k), (0, 0.09 * k)], c=c, seg=28)
    m.ring(0.213 * k, 0.012 * k, at=(0, 0.27 * k * deep, 0), c='chrome', s='metal', seg=28, tseg=5)
    m.ball(0.085 * k, at=(0, 0.2 * k * deep, 0), c=glow, s='screen', seg=16, rings=12)


def arm(m, pts, r=0.018, c='chrome', springs=True):
    """Two rods next to each other, with joints."""
    for dx in (-0.032, 0.032):
        m.tube([(p[0] + dx, p[1], p[2]) for p in pts], r * 0.75, c, 'metal', seg=7)
    for p in pts:
        m.cyl(0.036, 0.09, at=(p[0] - 0.045, p[1], p[2]), c='soot', seg=14, r=SIDE)
    if springs:
        a, b = pts[0], pts[1]
        n = 7
        for i in range(n):
            t = 0.12 + 0.42 * i / n
            m.ring(0.022, 0.006, at=tuple(a[j] + (b[j] - a[j]) * t for j in range(3)), c='steel', s='metal', seg=10, tseg=4)


def lamp(m, v):
    c = 'mustard'
    if v == '1':
        m.lathe([(0, 0), (0.24, 0), (0.24, 0.035), (0.2, 0.07), (0, 0.08)], at=(0, 0, -0.1), c=c, seg=28)
        m.cyl(0.03, 0.02, at=(0.12, 0.066, 0.0), c='tomato', seg=12)
        with part(m, 'head', (0, 0, -0.1), AIM):
            arm(m, [(0, 0.08, -0.12), (0, 0.44, -0.32), (0, 0.76, -0.08)])
            with m.at(0, 0.78, -0.06, r=(118, 0, 0)):
                shade(m, 1.08, c)
    elif v == '2':
        m.lathe([(0, 0), (0.27, 0), (0.27, 0.04), (0.22, 0.09), (0, 0.1)], at=(0, 0, -0.08), c=c, seg=30)
        m.ring(0.25, 0.012, at=(0, 0.045, -0.08), c='chrome', s='metal', seg=30, tseg=5)
        with part(m, 'head', (0, 0, -0.1), AIM):
            arm(m, [(0, 0.1, -0.1), (0, 0.5, -0.34), (0, 0.86, -0.1)], 0.022)
            with m.at(0, 0.9, -0.08, r=(116, 0, 0)):
                shade(m, 1.4, c, 'g_white', 0.8)
                m.ball(0.14, at=(0, 0.3, 0), c='g_white', s='screen', seg=18, rings=14)
                m.cyl(0.07, 0.07, at=(0, 0.13, 0), c='brass', s='metal', seg=16)
    elif v == 'a3':
        # a bare table, one lamp, one chair. You are not in trouble.
        m.pad(0.72, 0.05, 0.5, at=(0, 0.3, -0.06), c='slate', b=0.02, n=2)
        for x in (-0.31, 0.31):
            for z in (-0.26, 0.14):
                m.box(0.04, 0.3, 0.04, at=(x, 0, z), c='soot', b=0.01)
        with part(m, 'head', (0, 0.35, -0.12), AIM):
            m.cyl(0.13, 0.04, at=(0, 0.35, -0.14), c='ink', seg=22)
            m.tube([(0, 0.37, -0.14), (0, 0.72, -0.2), (0, 0.98, -0.12), (0, 0.99, 0.02)], 0.024, 'chrome', 'metal', seg=10, smooth=4)
            with m.at(0, 1.0, 0.0, r=(112, 0, 0)):
                shade(m, 1.5, 'ink', 'g_white', 0.72)
        m.cyl(0.05, 0.02, at=(0.24, 0.35, 0.06), c='chrome', s='metal', seg=14)
        sheet(m, 0.2, 0.26, (-0.2, 0.352, 0.04), (0, 14, 0), lines=5)
    elif v == 'a4':
        for a in (90, 210, 330):
            m.tube([(0, 0.5, -0.04), (0.38 * C(a), 0.015, -0.04 + 0.34 * Si(a))], 0.02, 'ink', 'gloss', seg=8)
        m.cyl(0.03, 0.32, at=(0, 0.42, -0.04), c='chrome', s='metal', seg=12)
        with part(m, 'head', (0, 0, 0), AIM):
            for x in (-0.27, 0.27):
                m.pad(0.03, 0.34, 0.09, at=(x, 0.7, -0.04), c='soot', b=0.012, n=1)
                m.cyl(0.05, 0.05, at=(x - 0.025, 0.95, -0.04), c=c, seg=14, r=SIDE)
            m.pad(0.57, 0.035, 0.09, at=(0, 0.69, -0.04), c='soot', b=0.012, n=1)
            with m.at(0, 0.95, -0.04, r=(100, 0, 0)):
                m.lathe([(0, -0.26), (0.12, -0.25), (0.2, -0.18), (0.22, -0.08), (0.22, 0.2), (0.22, 0.2), (0.2, 0.2), (0, 0.17)], c=c, seg=28)
                for y in (-0.16, -0.1, -0.04):
                    m.ring(0.218, 0.01, at=(0, y, 0), c='ink', s='matte', seg=28, tseg=5)
                m.cyl(0.19, 0.02, at=(0, 0.18, 0), c='g_white', s='screen', seg=26)
                m.ring(0.215, 0.016, at=(0, 0.2, 0), c='chrome', s='metal', seg=28, tseg=6)
                # barn doors
                for a in (0, 90, 180, 270):
                    with m.at(0.225 * C(a), 0.2, 0.225 * Si(a), r=(0, -a, 0)):
                        m.box(0.012, 0.2, 0.32, at=(0.04, 0, 0), c='soot', b=0.004, r=(0, 0, -24))
    elif v == 'a5':
        m.cyl(0.4, 0.07, c='soot', seg=36)
        m.ring(0.37, 0.018, at=(0, 0.07, 0), c=GOLD, s='metal', seg=36, tseg=6)
        with part(m, 'head', (0, 0, 0), AIM):
            m.cyl(0.3, 0.05, at=(0, 0.07, 0), c=GOLD, s='metal', seg=30)
            for x in (-0.44, 0.44):
                m.pad(0.07, 0.72, 0.2, at=(x, 0.09, -0.02), c=c, b=0.03, n=2, r=None)
                m.cyl(0.09, 0.07, at=(x - 0.035, 0.74, -0.02), c=GOLD, s='metal', seg=20, r=SIDE)
            m.pad(0.95, 0.08, 0.2, at=(0, 0.08, -0.02), c=c, b=0.03, n=2)
            with m.at(0, 0.74, -0.02, r=(80, 0, 0)):
                m.lathe([(0, -0.38), (0.2, -0.36), (0.33, -0.26), (0.38, -0.1), (0.39, 0.26), (0.39, 0.26), (0.36, 0.26), (0.34, 0.2), (0, 0.2)], c=c, seg=38)
                m.cyl(0.35, 0.02, at=(0, 0.21, 0), c='g_white', s='screen', seg=36)
                m.ring(0.385, 0.03, at=(0, 0.25, 0), c=GOLD, s='metal', seg=40, tseg=8)
                for i in range(5):
                    m.box(0.014, 0.012, 0.7 - 0.12 * abs(i - 2), at=(-0.24 + i * 0.12, 0.245, 0), c='ink', s='matte', b=0.003)
                for a in range(0, 360, 45):
                    m.box(0.02, 0.2, 0.05, at=(0.36 * C(a), -0.26, 0.36 * Si(a)), c='ink', s='matte', b=0.006, r=(0, -a, 0))
    elif v == 'b3':
        m.lathe([(0, 0), (0.25, 0), (0.25, 0.035), (0.2, 0.08), (0, 0.09)], at=(0, 0, -0.06), c='pine', seg=28)
        m.cyl(0.03, 0.46, at=(0, 0.07, -0.06), c='brass', s='metal', seg=12)
        with part(m, 'head', (0, 0, -0.06), AIM):
            m.ball(0.05, at=(0, 0.54, -0.06), c='brass', s='metal', seg=14, rings=10)
            for sx in (-1, 1):
                m.tube([(0, 0.54, -0.06), (sx * 0.18, 0.72, -0.1), (sx * 0.25, 0.86, -0.04)], 0.02, 'brass', 'metal', seg=9, smooth=3)
                with m.at(sx * 0.25, 0.87, -0.02, r=(118, sx * 12, 0)):
                    shade(m, 1.05, 'pine')
    elif v == 'b4':
        m.lathe([(0, 0), (0.3, 0), (0.3, 0.04), (0.24, 0.09), (0, 0.1)], c='pine', seg=30)
        m.cyl(0.035, 0.94, at=(0, 0.08, 0), c='brass', s='metal', seg=12)
        m.ball(0.06, at=(0, 1.04, 0), c='brass', s='metal', seg=14, rings=10)
        with part(m, 'head', (0, 0, 0), AIM):
            for i, (a, y) in enumerate(((35, 0.86), (145, 0.86), (75, 0.6), (105, 0.98))):
                pass
            for i, (x, y, z, tx) in enumerate(((-0.33, 0.92, 0.06, -14), (0.33, 0.92, 0.06, 14), (-0.2, 0.56, 0.18, -10), (0.2, 0.56, 0.18, 10))):
                m.tube([(0, y - 0.1, 0), (x * 0.6, y + 0.06, z * 0.3), (x, y, z)], 0.02, 'brass', 'metal', seg=8, smooth=3)
                with m.at(x, y, z, r=(120, tx, 0)):
                    shade(m, 0.95, 'pine')
    else:  # b5
        for x in (-0.42, 0.42):
            for z in (-0.4, 0.36):
                m.cyl(0.028, 1.26, at=(x, 0, z), c=GOLD, s='metal', seg=12)
                m.cyl(0.05, 0.03, at=(x, 0, z), c=GOLD, s='metal', seg=14)
        with part(m, 'roof', (0, 1.2, 0), BOB):
            with m.at(0, 1.18, -0.02, r=(20, 0, 0)):
                m.pad(1.02, 0.09, 0.94, c='chalk', b=0.03, n=2)
                for i in range(3):
                    for j in range(3):
                        x, z = -0.32 + i * 0.32, -0.29 + j * 0.29
                        m.box(0.27, 0.01, 0.24, at=(x, 0.088, z), c='chrome', s='metal', b=0.003)
                        for k in (-0.06, 0.06):
                            m.cyl(0.028, 0.24, at=(x - 0.12, 0.108, z + k), c='g_white', s='screen', seg=10, r=SIDE)
                        m.pad(0.26, 0.02, 0.23, at=(x, -0.012, z), c='g_white', s='screen', b=0.008, n=1)
                m.box(1.03, 0.03, 0.03, at=(0, 0.03, 0.47), c=GOLD, s='metal', b=0.01)
        m.pad(0.46, 0.05, 0.3, at=(0, 0.28, 0), c='walnut', s='wood', b=0.02, n=2)
        for x in (-0.19, 0.19):
            m.box(0.04, 0.28, 0.24, at=(x, 0, 0), c='walnut_d', s='wood', b=0.01)
        m.lathe([(0, 0), (0.06, 0), (0.08, 0.1), (0, 0.09)], at=(0.12, 0.33, 0), c='clay', seg=14)
        for i in range(7):
            m.ball(0.05, 0.03, 0.05, at=(0.12 + 0.06 * C(i * 51), 0.44 + 0.03 * (i % 3), 0.06 * Si(i * 51)), c='leaf', s='leaf', seg=8, rings=6)


# ------------------------------------------------------------------ Calendar
def month(m, w, h, at, r=None, head='rose', crossed=0, big=None, cols=7, rows=5, size=None, title=None):
    """One page: a coloured head, and days."""
    with m.at(*at, r=r):
        m.box(w, h, 0.016, c='chalk', s='paper', b=0.003)
        m.box(w, h * 0.22, 0.006, at=(0, h * 0.78, 0.008), c=head, s='paper', b=0.001)
        if title:
            m.text(title, h * 0.15, at=(0, h * 0.828, 0.0145), c='chalk')
        if big:
            m.text(big, size or h * 0.52, at=(0, h * 0.18, 0.009), c='ink')
            return
        cw, ch = w * 0.88 / cols, h * 0.64 / rows
        for j in range(rows):
            for i in range(cols):
                x, y = -w * 0.44 + cw * (i + 0.5), h * 0.7 - ch * (j + 0.5) - h * 0.02
                n = j * cols + i
                m.box(cw * 0.76, ch * 0.7, 0.003, at=(x, y - ch * 0.35, 0.0085), c='bone' if i < 5 else 'pink', s='paper', b=0.0005)
                if n < crossed:
                    for a in (42, -42):
                        m.box(cw * 0.86, ch * 0.13, 0.003, at=(x, y - ch * 0.06, 0.0115), c='tomato', s='matte', b=0.0005, r=(0, 0, a))


def rings_(m, w, at, n=5, r=0.03, c='chrome'):
    x, y, z = at
    for i in range(n):
        m.ring(r, r * 0.22, at=(x - w / 2 + w * (i + 0.5) / n, y, z), c=c, s='metal', seg=14, tseg=5, r=(0, 0, 90))


def calendar(m, v):
    c = 'rose'
    if v in '12':
        w, h = (0.68, 0.6) if v == '1' else (0.8, 0.74)
        # a tent of cardboard with rings on top
        for s_ in (1, -1):
            with m.at(0, 0, s_ * 0.19, r=(-s_ * 17, 0, 0)):
                m.pad(w + 0.06, h + 0.02, 0.022, c='walnut_d', s='matte', b=0.008, n=1)
        with part(m, 'page', (0, h + 0.0, 0.0), FLICK):
            if v == '1':
                month(m, w, h - 0.04, (0, 0.015, 0.212), (-17, 0, 0), c, big='17', size=0.36, title='MONDAY')
            else:
                month(m, w, h - 0.04, (0, 0.015, 0.212), (-17, 0, 0), c, crossed=31, title='FULL')
        month(m, w, h - 0.04, (0, 0.012, 0.196), (-17, 0, 0), c, big='18', size=0.36, title='TUESDAY')
        rings_(m, w * 0.9, (0, h + 0.005, 0.0), 6, 0.036)
        if v == '2':
            with part(m, 'pen', (0.3, 0.1, 0.3), SWAY):
                m.cyl(0.026, 0.34, at=(0.2, 0.03, 0.36), c='tomato', seg=10, r=(0, 0, -68))
                m.cyl(0.02, 0.05, at=(0.2, 0.03, 0.36), c='ink', seg=8, r=(0, 0, 112), top=0.005)
    elif v == 'a3':
        # a block on the wall: tear off a week
        m.pad(0.82, 0.06, 0.36, at=(0, 0, -0.1), c='walnut', s='wood', b=0.025, n=2)
        m.pad(0.76, 1.0, 0.06, at=(0, 0.04, -0.16), c='walnut', s='wood', b=0.025, n=2)
        for i in range(5):
            m.box(0.62, 0.74, 0.02, at=(0, 0.12, -0.12 + i * 0.022), c='chalk' if i % 2 else 'bone', s='paper', b=0.003)
        with part(m, 'page', (0, 0.85, 0.02), FLICK):
            month(m, 0.62, 0.74, (0, 0.12, -0.002), None, c, big='+7', size=0.36, title='NEXT WEEK')
        m.pad(0.66, 0.06, 0.16, at=(0, 0.85, -0.06), c='brass', s='metal', b=0.018, n=2)
        for i in range(4):
            sheet(m, 0.24, 0.3, (-0.24 + i * 0.16, 0.004 + i * 0.004, 0.26 + 0.03 * (i % 2)), (0, (i * 37) % 60 - 30, 0), lines=0, head=c)
    elif v == 'a4':
        # flaps, like at the station
        m.pad(0.94, 0.07, 0.34, at=(0, 0, -0.06), c='soot', b=0.03, n=2)
        m.pad(0.92, 0.84, 0.24, at=(0, 0.06, -0.1), c='soot', b=0.05, n=3)
        m.box(0.93, 0.03, 0.25, at=(0, 0.76, -0.1), c=c, b=0.01)
        for i, t in enumerate(('Q', '4')):
            x = -0.215 + i * 0.43
            m.pad(0.38, 0.52, 0.03, at=(x, 0.17, 0.01), c='ink', b=0.012, n=1)
            m.box(0.34, 0.23, 0.02, at=(x, 0.19, 0.025), c='slate', b=0.006)
            m.box(0.34, 0.23, 0.02, at=(x, 0.44, 0.025), c='slate', b=0.006)
            m.text(t, 0.42, at=(x, 0.285, 0.046), c='chalk')
            m.box(0.35, 0.012, 0.012, at=(x, 0.424, 0.044), c='ink', s='matte', b=0.002)
        for i in range(3):
            m.pad(0.09, 0.04, 0.05, at=(-0.2 + i * 0.2, 0.9, -0.1), c=('chalk', c, 'chalk')[i], b=0.015, n=1)
        for x in (-0.4, 0.4):
            m.cyl(0.03, 0.02, at=(x, 0.12, 0.018), c='g_amber', s='screen', seg=12, r=FWD)
    elif v == 'a5':
        # twelve months on a wheel, and it is never your turn
        for x in (-0.34, 0.34):
            m.tube([(x, 0, 0.24), (x * 0.5, 0.74, -0.04)], 0.035, GOLD, 'metal', seg=10)
            m.tube([(x, 0, -0.34), (x * 0.5, 0.74, -0.06)], 0.035, GOLD, 'metal', seg=10)
        m.cyl(0.05, 0.42, at=(-0.21, 0.74, -0.05), c='soot', seg=14, r=SIDE)
        with part(m, 'wheel', (0, 0.74, 0), SPINZ):
            m.ring(0.36, 0.03, at=(0, 0.74, 0.0), c=GOLD, s='metal', seg=40, tseg=8, r=FWD)
            for i in range(12):
                a = i * 30
                with m.at(0, 0.74, 0.02, r=(0, 0, a)):
                    m.box(0.02, 0.36, 0.016, c='walnut_d', s='wood', b=0.004)
                    month(m, 0.23, 0.26, (0, 0.4, 0.01), None, ('rose', 'petrol', 'mustard', 'pine')[i % 4], cols=4, rows=3, crossed=0)
            m.cyl(0.13, 0.06, at=(0, 0.74, 0.0), c=c, seg=26, r=FWD, b=0.02)
            m.cyl(0.05, 0.03, at=(0, 0.74, 0.055), c=GOLD, s='metal', seg=16, r=FWD)
        m.slab([(-0.06, 0), (0.06, 0), (0, 0.11)], 0.03, at=(0, 1.46, 0.09), c='tomato', r=(90, 0, 0), b=0.004)
        m.tube([(0, 1.44, 0.07), (0, 1.5, -0.04), (0, 1.3, -0.16), (0, 0.76, -0.16)], 0.02, GOLD, 'metal', seg=8, smooth=2)
    elif v == 'b3':
        # a flip chart. Nobody is allowed to sit.
        for x in (-0.3, 0.3):
            m.tube([(x, 0, 0.26), (x * 0.7, 1.16, -0.06)], 0.022, 'walnut', 'wood', seg=8)
        m.tube([(0, 0, -0.38), (0, 1.1, -0.08)], 0.022, 'walnut', 'wood', seg=8)
        m.pad(0.7, 0.06, 0.1, at=(0, 1.08, -0.02), c='chrome', s='metal', b=0.02, n=2)
        with m.at(0, 0.36, 0.17, r=(-15, 0, 0)):
            m.box(0.7, 0.76, 0.02, c='chalk', s='paper', b=0.004)
        with part(m, 'page', (0, 1.1, 0.0), FLICK):
            with m.at(0, 0.36, 0.19, r=(-15, 0, 0)):
                m.box(0.7, 0.76, 0.012, c='chalk', s='paper', b=0.003)
                m.text('5 MIN', 0.17, at=(0, 0.5, 0.008), c=c)
                for i in range(3):
                    m.box(0.42 - 0.08 * i, 0.03, 0.004, at=(0.04, 0.36 - i * 0.11, 0.007), c='petrol', s='matte', b=0.001)
                    m.cyl(0.02, 0.004, at=(-0.24, 0.375 - i * 0.11, 0.006), c='tomato', s='matte', seg=10, r=FWD, b=0.001)
        m.pad(0.56, 0.03, 0.08, at=(0, 0.32, 0.22), c='walnut', s='wood', b=0.01, n=1)
        for i in range(3):
            m.cyl(0.016, 0.12, at=(-0.2 + i * 0.16, 0.365, 0.22), c=('tomato', 'petrol', 'pine')[i], seg=8, r=SIDE)
    elif v == 'b4':
        m.lathe([(0, 0.26), (0.36, 0.26), (0.38, 0.275), (0.38, 0.295), (0.36, 0.31), (0, 0.31)], at=(0, 0, 0.04), c='walnut', s='wood', seg=32, sq=(1, 0.78))
        m.cyl(0.05, 0.26, at=(0, 0, 0.04), c='chrome', s='metal', seg=14)
        m.cyl(0.18, 0.025, at=(0, 0, 0.04), c='chrome', s='metal', seg=22)
        for i, a in enumerate((20, 90, 160, 215, 325)):
            x, z = 0.42 * C(a), 0.04 + 0.34 * Si(a)
            with m.at(x, 0, z, r=(0, 90 - a + 180, 0)):
                m.cyl(0.02, 0.17, c='chrome', s='metal', seg=8)
                m.pad(0.17, 0.05, 0.17, at=(0, 0.16, 0), c=c if i % 2 else 'petrol', s='fabric', b=0.022, n=2)
                m.pad(0.17, 0.2, 0.045, at=(0, 0.2, -0.075), c=c if i % 2 else 'petrol', s='fabric', b=0.02, n=2)
        for i in range(4):
            a = i * 90 + 45
            sheet(m, 0.12, 0.15, (0.22 * C(a), 0.31, 0.04 + 0.16 * Si(a)), (0, -a + 90, 0), lines=2)
        m.lathe([(0, 0), (0.05, 0), (0.06, 0.08), (0.05, 0.15), (0.03, 0.17), (0, 0.17)], at=(0, 0.31, 0.04), c='chrome', s='metal', seg=16)
        with part(m, 'page', (0, 1.1, -0.34), SWAY):
            for x in (-0.3, 0.3):
                m.cyl(0.018, 1.06, at=(x, 0, -0.36), c='chrome', s='metal', seg=10)
            month(m, 0.72, 0.58, (0, 0.5, -0.35), None, c, cols=5, rows=4, crossed=20, title='WEEKLY')
            m.pad(0.76, 0.03, 0.05, at=(0, 1.08, -0.35), c='chrome', s='metal', b=0.01, n=1)
    else:  # b5
        m.pad(0.9, 0.16, 0.4, at=(0, 0, -0.24), c='walnut', s='wood', b=0.03, n=2)
        with part(m, 'page', (0, 0.9, -0.3), BOB):
            m.pad(0.96, 0.86, 0.06, at=(0, 0.46, -0.38), c=GOLD, s='metal', b=0.025, n=2)
            m.pad(0.88, 0.78, 0.03, at=(0, 0.5, -0.352), c='g_blue', s='screen', b=0.012, n=2)
            m.text('ALL HANDS', 0.145, at=(0, 1.08, -0.334), c='ink')
            for i, hh in enumerate((0.34, 0.27, 0.3, 0.2, 0.12)):
                m.box(0.1, hh, 0.006, at=(-0.28 + i * 0.14, 0.62, -0.336), c='tomato' if i == 4 else 'petrol', s='screen', b=0.001)
        # somewhere to stand and talk, for hours
        m.pad(0.24, 0.32, 0.18, at=(0.26, 0.15, -0.2), c='walnut_d', s='wood', b=0.02, n=2)
        m.pad(0.3, 0.035, 0.22, at=(0.26, 0.46, -0.18), c=GOLD, s='metal', b=0.012, n=1, r=(14, 0, 0))
        m.tube([(0.26, 0.48, -0.2), (0.24, 0.6, -0.18), (0.22, 0.62, -0.11)], 0.009, 'chrome', 'metal', seg=6, smooth=2)
        m.ball(0.026, at=(0.22, 0.62, -0.1), c='ink', s='matte', seg=10, rings=8)
        for j in range(2):
            for i in range(5):
                with m.at(-0.34 + i * 0.17, 0, 0.12 + j * 0.2):
                    m.pad(0.12, 0.05, 0.11, at=(0, 0.11, 0), c=c if (i + j) % 2 else 'petrol', s='fabric', b=0.02, n=2)
                    m.pad(0.12, 0.15, 0.035, at=(0, 0.13, 0.05), c=c if (i + j) % 2 else 'petrol', s='fabric', b=0.015, n=2)
                    m.cyl(0.014, 0.12, c='chrome', s='metal', seg=7)


# ------------------------------------------------------------------ Copier
def copier_box(m, w, h, d, c='putty', band='petrol', at=(0, 0, 0), lid=True, tray=True, light='g_screen'):
    with m.at(*at):
        m.pad(w, h * 0.62, d, c=c, b=0.05, n=3)
        for i in range(2):
            m.pad(w * 0.82, h * 0.2, 0.024, at=(0, h * (0.07 + 0.24 * i), d / 2 - 0.004), c=mix(c, 'ink', 0.12), b=0.01, n=1)
            m.box(w * 0.26, 0.018, 0.02, at=(0, h * (0.17 + 0.24 * i), d / 2 + 0.018), c='chrome', s='metal', b=0.005)
        m.pad(w * 1.04, h * 0.26, d * 1.03, at=(0, h * 0.66, 0), c=c, b=0.05, n=3)
        m.box(w * 1.05, h * 0.05, d * 1.04, at=(0, h * 0.6, 0), c=band, b=0.01)
        m.box(w * 0.7, 0.012, d * 0.6, at=(-w * 0.08, h * 0.92 - 0.004, -d * 0.06), c=light, s='screen', b=0.003)
        m.pad(w * 0.2, 0.03, d * 0.66, at=(w * 0.4, h * 0.91, 0), c='ink', b=0.012, n=1, r=(0, 0, -8))
        for i in range(4):
            m.pad(0.036, 0.02, 0.04, at=(w * 0.4, h * 0.91 + 0.024, -0.13 + i * 0.075), c=('chalk', 'chalk', 'mustard', 'tomato')[i], b=0.008, n=1)
        if tray:
            m.pad(0.22, 0.025, d * 0.62, at=(-w * 0.6, h * 0.5, 0), c=mix(c, 'ink', 0.2), b=0.01, n=1, r=(0, 0, -14))
            for i in range(4):
                m.box(0.2, 0.012, d * 0.5, at=(-w * 0.6, h * 0.53 + i * 0.013, 0.006 * (i % 2)), c='chalk' if i % 2 else 'bone', s='paper', b=0.002, r=(0, 0, -14))
    if lid:
        x, y, z = at
        with part(m, 'lid', (x, y + h * 0.93, z - d * 0.4), FLICK):
            # hinged at the back: FLICK swings it up when something goes through
            with m.at(x, y, z):
                m.pad(w * 0.76, 0.045, d * 0.72, at=(-w * 0.08, h * 0.925, -d * 0.06), c=c, b=0.02, n=2)
                m.box(w * 0.2, 0.014, 0.02, at=(-w * 0.08, h * 0.925 + 0.012, d * 0.3), c='chrome', s='metal', b=0.004)


def copier(m, v):
    if v == '1':
        with part(m, 'body', (0, 0, 0), AIM):
            copier_box(m, 0.7, 0.66, 0.6, 'bone', 'pine')
    elif v == '2':
        with part(m, 'body', (0, 0, 0), AIM):
            copier_box(m, 0.72, 0.74, 0.62, 'bone', 'pine')
            with m.at(0.02, 0.72, -0.14):
                m.cyl(0.085, 0.3, at=(-0.2, 0.06, -0.02), c='ink', seg=20)
                m.cyl(0.087, 0.15, at=(-0.2, 0.12, -0.02), c='mustard', s='paper', seg=20, b=0.002)
                m.cyl(0.05, 0.06, at=(-0.2, 0.35, -0.02), c='tomato', seg=14)
                m.text('TONER', 0.045, at=(-0.2, 0.18, 0.068), c='ink')
    elif v == 'a3':
        with part(m, 'body', (0, 0, 0), AIM):
            copier_box(m, 0.74, 0.8, 0.62, 'bone', 'ink')
            for i, cc in enumerate(('#2aa5c9', '#d6417f', SIGNAL, 'ink')):
                m.box(0.781, 0.03, 0.651, at=(0, 0.3 + i * 0.036, 0), c=cc, b=0.006)
                m.cyl(0.062, 0.2, at=(-0.24 + i * 0.125, 0.76, -0.22), c=cc, seg=18)
                m.cyl(0.04, 0.03, at=(-0.24 + i * 0.125, 0.955, -0.22), c='chalk', seg=14)
            for i, cc in enumerate(('#2aa5c9', '#d6417f', SIGNAL)):
                m.box(0.2, 0.008, 0.09, at=(-0.45, 0.46, -0.1 + i * 0.1), c=cc, s='paper', b=0.001, r=(0, 0, -14))
    elif v == 'a4':
        # from the darkroom: makes it a size bigger
        with part(m, 'body', (0, 0, 0), AIM):
            copier_box(m, 0.76, 0.5, 0.66, 'bone', 'pine', lid=False)
            m.cyl(0.035, 0.94, at=(0, 0.44, -0.28), c='chrome', s='metal', seg=12)
            m.pad(0.12, 0.12, 0.16, at=(0, 1.0, -0.24), c='soot', b=0.03, n=2)
            m.lathe([(0, 0.86), (0.2, 0.86), (0.2, 0.86), (0.23, 0.9), (0.23, 1.1), (0.15, 1.24), (0.06, 1.28), (0, 1.28)], at=(0, 0.0, 0.0), c='pine', seg=28)
            m.ring(0.232, 0.014, at=(0, 0.98, 0), c='brass', s='metal', seg=28, tseg=6)
            for i in range(5):
                r = 0.17 - i * 0.016
                m.box(r * 2, 0.036, r * 2, at=(0, 0.83 - i * 0.042, 0), c='ink' if i % 2 else 'soot', s='matte', b=0.012)
            m.cyl(0.07, 0.07, at=(0, 0.6, 0), c='brass', s='metal', seg=20)
            m.cyl(0.055, 0.01, at=(0, 0.596, 0), c='g_warm', s='screen', seg=18)
        with part(m, 'pic', (0, 0.47, 0), A_BOB):
            m.box(0.5, 0.01, 0.42, at=(-0.05, 0.47, 0.02), c='chalk', s='paper', b=0.002)
            m.box(0.24, 0.006, 0.2, at=(-0.05, 0.478, 0.02), c='g_warm', s='screen', b=0.001)
    elif v == 'a5':
        with part(m, 'body', (0, 0, 0), AIM):
            copier_box(m, 0.8, 0.84, 0.68, GOLD, 'chalk', lid=True, light='g_white')
            m.pad(0.5, 0.2, 0.03, at=(0, 0.13, 0.345), c='chalk', b=0.012, n=1)
            m.text('No. 1', 0.13, at=(0, 0.18, 0.364), c='tomato')
            # a wreath and a ribbon
            for i in range(14):
                a = -60 + i * 300 / 13 + 0
                b = a - 90 + 180 + 0
                x, y = 0.25 * C(b - 90 + 90), 1.2 + 0.25 * Si(b - 90 + 90)
                m.ball(0.06, 0.028, 0.02, at=(x, y, -0.2), c='leaf', s='leaf', seg=9, rings=6, r=(0, 0, b + 60))
            m.cyl(0.15, 0.04, at=(0, 1.2, -0.22), c='tomato', seg=26, r=FWD, b=0.012)
            m.cyl(0.115, 0.012, at=(0, 1.2, -0.185), c='chalk', s='paper', seg=24, r=FWD, b=0.002)
            m.text('1', 0.15, at=(0, 1.15, -0.172), c='tomato')
            for sx in (-1, 1):
                m.box(0.08, 0.22, 0.014, at=(sx * 0.07, 0.87, -0.215), c='tomato', s='fabric', b=0.003, r=(0, 0, sx * 14))
    elif v == 'b3':
        with part(m, 'body', (0, 0, 0), AIM):
            copier_box(m, 0.6, 0.66, 0.6, 'bone', 'mustard', (-0.12, 0, 0), tray=False)
            for i in range(7):
                m.pad(0.22, 0.075, 0.3, at=(0.33 + 0.01 * (i % 2), i * 0.077, 0.1), c=('tomato', 'petrol', 'mustard', 'pine')[i % 4], s='paper', b=0.01, n=1, r=(0, (i * 11) % 13 - 6, 0))
                m.box(0.2, 0.055, 0.29, at=(0.34 + 0.01 * (i % 2), i * 0.077 + 0.01, 0.112), c='chalk', s='paper', b=0.002, r=(0, (i * 11) % 13 - 6, 0))
        with part(m, 'book', (0.33, 0.6, 0.1), A_BOB):
            for sx in (-1, 1):
                m.box(0.17, 0.018, 0.25, at=(0.33 + sx * 0.082, 0.565, 0.1), c='chalk', s='paper', b=0.004, r=(0, 0, sx * 14))
                for i in range(4):
                    m.box(0.11, 0.003, 0.012, at=(0.33 + sx * 0.085, 0.588, 0.02 + i * 0.045), c='slate', s='matte', b=0.0005, r=(0, 0, sx * 14))
    elif v == 'b4':
        # a real press
        with part(m, 'body', (0, 0, 0), AIM):
            for x in (-0.38, 0.38):
                m.pad(0.08, 0.86, 0.62, at=(x, 0, -0.04), c='pine', b=0.03, n=2)
                m.cyl(0.13, 0.03, at=(x + (0.035 if x > 0 else -0.065), 0.62, -0.1), c='brass', s='metal', seg=24, r=SIDE)
                m.cyl(0.1, 0.03, at=(x + (0.035 if x > 0 else -0.065), 0.36, 0.02), c='brass', s='metal', seg=20, r=SIDE)
            m.pad(0.7, 0.12, 0.6, at=(0, 0, -0.04), c='soot', b=0.03, n=2)
            m.pad(0.7, 0.04, 0.34, at=(0, 0.24, 0.24), c='chrome', s='metal', b=0.012, n=1, r=(10, 0, 0))
            for i in range(6):
                m.box(0.5, 0.012, 0.3, at=(0.006 * (i % 2), 0.29 + i * 0.013, 0.24), c='chalk' if i % 2 else 'bone', s='paper', b=0.002, r=(10, 0, 0))
            m.text('NEWS', 0.12, at=(0, 0.372, 0.3), c='ink', r=(-80, 0, 0))
        with part(m, 'roll', (0, 0.62, -0.1), A_SPINX):
            m.cyl(0.2, 0.68, at=(-0.34, 0.62, -0.1), c='chrome', s='metal', seg=28, r=SIDE)
            m.cyl(0.204, 0.4, at=(-0.2, 0.62, -0.1), c='chalk', s='paper', seg=28, r=SIDE, b=0.002)
            for i in range(5):
                m.box(0.32, 0.03, 0.012, at=(0, 0.605 + 0.203 * Si(i * 72), -0.1 + 0.203 * C(i * 72)), c='ink', s='matte', b=0.002, r=(-i * 72, 0, 0))
        with part(m, 'roll2', (0, 0.36, 0.02), A_SPINX):
            m.cyl(0.11, 0.68, at=(-0.34, 0.36, 0.02), c='ink', seg=22, r=SIDE)
            m.box(0.6, 0.02, 0.02, at=(0, 0.46, 0.02), c='slate', b=0.004)
    else:  # b5: the engineer has moved in
        with part(m, 'body', (0, 0, 0), AIM):
            m.pad(0.66, 0.74, 0.56, at=(-0.1, 0, -0.12), c='bone', b=0.05, n=3)
            m.box(0.67, 0.05, 0.57, at=(-0.1, 0.62, -0.12), c=GOLD, s='metal', b=0.015)
            # the front is off, and stays off
            m.box(0.54, 0.46, 0.02, at=(-0.1, 0.1, 0.155), c='ink', s='matte', b=0.006)
            for i, (x, y, r) in enumerate(((-0.24, 0.42, 0.085), (-0.06, 0.34, 0.11), (0.08, 0.46, 0.06), (-0.22, 0.22, 0.07))):
                m.cyl(r, 0.03, at=(x, y, 0.165), c=('brass', GOLD, 'chrome', 'tomato')[i], s='metal' if i < 3 else 'gloss', seg=20, r=FWD, b=0.008)
                m.cyl(r * 0.3, 0.045, at=(x, y, 0.165), c='soot', seg=12, r=FWD)
            for i, cc in enumerate(('tomato', 'mustard', 'petrol', 'chalk')):
                cord(m, [(0.05 + i * 0.03, 0.2, 0.16), (0.08 + i * 0.03, 0.12, 0.24), (0.02 + i * 0.05, 0.04, 0.27 + 0.02 * i)], cc, 0.009, 3)
        with m.at(0.32, 0, 0.26, r=(0, -24, 0)):
            m.pad(0.34, 0.16, 0.2, c='tomato', b=0.025, n=2)
            m.pad(0.35, 0.03, 0.21, at=(0, 0.15, 0), c='tomato_d', b=0.012, n=1)
            m.tube([(-0.09, 0.17, 0), (-0.09, 0.25, 0), (0.09, 0.25, 0), (0.09, 0.17, 0)], 0.014, 'chrome', 'metal', seg=7, smooth=2)
        # overalls over the top, a cap, and a mug with his name on it
        with part(m, 'cap', (-0.1, 0.8, -0.1), BOB):
            m.ball(0.17, 0.13, 0.18, at=(-0.16, 0.76, -0.1), c='petrol', s='fabric', seg=20, rings=12, cut=(0, 92))
            m.pad(0.24, 0.02, 0.16, at=(-0.16, 0.755, 0.09), c='petrol', s='fabric', b=0.009, n=1)
            m.cyl(0.035, 0.01, at=(-0.16, 0.81, 0.066), c=GOLD, s='metal', seg=12, r=FWD)
        m.lathe([(0, 0), (0.05, 0), (0.05, 0.1), (0.043, 0.1), (0, 0.08)], at=(0.12, 0.74, 0.06), c='chalk', seg=14)
        # a step ladder: this will take a while
        for z, a in ((0.02, 7), (-0.3, -9)):
            for x in (0.24, 0.46):
                m.tube([(x, 0, z), (x * 0.86 + 0.05, 1.1, -0.14)], 0.017, SIGNAL, 'gloss', seg=7)
        for i in range(5):
            t = (i + 0.6) / 5.4
            m.box(0.23 - 0.04 * t, 0.022, 0.07, at=(0.35, 1.1 * t, 0.02 - 0.16 * t), c='chrome', s='metal', b=0.006)
        m.pad(0.24, 0.03, 0.18, at=(0.35, 1.09, -0.14), c=GOLD, s='metal', b=0.012, n=1)
        with part(m, 'wrench', (0.35, 1.2, -0.14), SWAY):
            m.tube([(0.28, 1.13, -0.14), (0.42, 1.36, -0.14)], 0.02, 'chrome', 'metal', seg=8)
            m.ring(0.045, 0.02, at=(0.44, 1.4, -0.14), c='chrome', s='metal', seg=14, tseg=6, r=FWD)


# ------------------------------------------------------------------ Office Chair
def star_foot(m, r=0.27, c='chrome', hub='soot', wr=0.045, lift=0.0, wheels='rubber'):
    for i in range(5):
        a = i * 72 + 90
        m.tube([(0, 0.13 + lift, 0), (r * C(a), 0.095 + lift * 0.6, r * Si(a))], [0.032, 0.024], c, 'metal', seg=8)
        with m.at(r * C(a), wr, r * Si(a), r=(0, 20 + a, 0)):
            wheel(m, wr, 0.03, (-0.02, 0, 0), wheels)
            wheel(m, wr, 0.03, (0.02, 0, 0), wheels)
    m.cyl(0.045, 0.24, at=(0, 0.09 + lift, 0), c=hub, seg=14)


def chair(m, v):
    with part(m, 'all', (0, 0, 0), AIM):
        if v in '12':
            c = 'plum'
            big = v == '2'
            star_foot(m, 0.27 if not big else 0.31, 'soot' if not big else 'chrome', 'chrome', 0.045 if not big else 0.075, 0.0 if not big else 0.05, 'rubber' if not big else 'tomato')
            y = 0.31 if not big else 0.36
            m.pad(0.5, 0.11, 0.48, at=(0, y, 0.0), c=c, s='fabric', b=0.05, n=3, puff=0.015)
            m.tube([(0, y + 0.02, -0.2), (0, y + 0.1, -0.29), (0, y + 0.36, -0.27)], 0.026, 'chrome', 'metal', seg=9, smooth=3)
            m.pad(0.46, 0.38 if not big else 0.44, 0.1, at=(0, y + 0.2, -0.22), c=c, s='fabric', b=0.048, n=3, puff=0.02, r=(-6, 0, 0))
            if big:
                for sx in (-1, 1):
                    m.tube([(sx * 0.24, y + 0.04, -0.04), (sx * 0.31, y + 0.1, -0.04), (sx * 0.31, y + 0.22, -0.02)], 0.018, 'chrome', 'metal', seg=8)
                    m.pad(0.07, 0.035, 0.28, at=(sx * 0.31, y + 0.22, 0.0), c='ink', b=0.015, n=2)
        elif v == 'a3':
            c = 'walnut_d'
            star_foot(m, 0.32, 'chrome', 'soot', 0.055)
            m.pad(0.6, 0.15, 0.56, at=(0, 0.32, 0.02), c=c, s='gloss', b=0.065, n=3, puff=0.02)
            m.pad(0.58, 0.7, 0.14, at=(0, 0.43, -0.22), c=c, s='gloss', b=0.065, n=3, puff=0.02, r=(-7, 0, 0))
            for y in (0.6, 0.78, 0.96):
                m.box(0.5, 0.01, 0.01, at=(0, y, -0.165 - (y - 0.43) * 0.11), c='ink', s='matte', b=0.003)
            for sx in (-1, 1):
                m.pad(0.1, 0.09, 0.42, at=(sx * 0.33, 0.55, 0.02), c=c, b=0.04, n=3)
                m.tube([(sx * 0.33, 0.56, 0.16), (sx * 0.3, 0.42, 0.14)], 0.022, 'chrome', 'metal', seg=8)
        elif v == 'a4':
            c = 'leather'
            m.cyl(0.26, 0.04, at=(0, 0.02, 0), c='soot', seg=28)
            for i in range(4):
                wheel(m, 0.04, 0.05, (0.2 * C(i * 90 + 45), 0.04, 0.2 * Si(i * 90 + 45)), 'rubber')
            m.cyl(0.05, 0.2, at=(0, 0.05, 0), c='chrome', s='metal', seg=14)
            m.pad(0.66, 0.2, 0.56, at=(0, 0.24, -0.02), c=c, b=0.09, n=4, puff=0.025)
            m.pad(0.62, 0.42, 0.2, at=(0, 0.4, -0.26), c=c, b=0.09, n=4, puff=0.03, r=(-16, 0, 0))
            m.pad(0.56, 0.28, 0.18, at=(0, 0.78, -0.36), c=c, b=0.085, n=4, puff=0.03, r=(-14, 0, 0))
            for sx in (-1, 1):
                m.pad(0.16, 0.26, 0.6, at=(sx * 0.36, 0.3, -0.02), c=c, b=0.075, n=4, puff=0.01)
            m.pad(0.5, 0.12, 0.3, at=(0, 0.27, 0.38), c=c, b=0.055, n=3, puff=0.02, r=(12, 0, 0))
            for i in range(3):
                for j in range(2):
                    m.ball(0.016, at=(-0.16 + i * 0.16, 0.56 + j * 0.13, -0.17 - j * 0.035), c='brass', s='metal', seg=8, rings=6)
        elif v == 'a5':
            c = 'tomato_d'
            for sx in (-1, 1):
                for z in (-0.3, 0.28):
                    m.lathe([(0, 0), (0.05, 0), (0.07, 0.05), (0.04, 0.12), (0.06, 0.2), (0, 0.2)], at=(sx * 0.34, 0.06, z), c=GOLD, s='metal', seg=16)
                    wheel(m, 0.05, 0.05, (sx * 0.34, 0.05, z), 'rubber', GOLD)
            m.pad(0.84, 0.12, 0.76, at=(0, 0.24, -0.01), c=GOLD, s='metal', b=0.045, n=3)
            m.pad(0.66, 0.16, 0.6, at=(0, 0.33, 0.04), c=c, s='fabric', b=0.075, n=4, puff=0.03)
            m.pad(0.82, 1.0, 0.13, at=(0, 0.32, -0.34), c=GOLD, s='metal', b=0.055, n=3)
            m.pad(0.64, 0.8, 0.12, at=(0, 0.42, -0.28), c=c, s='fabric', b=0.055, n=4, puff=0.04)
            for i in range(3):
                for j in range(3):
                    m.ball(0.018, at=(-0.18 + i * 0.18, 0.62 + j * 0.19, -0.185), c=GOLD, s='metal', seg=8, rings=6)
            for sx in (-1, 1):
                m.pad(0.13, 0.12, 0.56, at=(sx * 0.4, 0.58, -0.04), c=c, s='fabric', b=0.055, n=3)
                m.pad(0.1, 0.32, 0.1, at=(sx * 0.4, 0.3, 0.2), c=GOLD, s='metal', b=0.04, n=2)
                m.ball(0.065, at=(sx * 0.4, 0.66, 0.25), c=GOLD, s='metal', seg=14, rings=10)
                m.ball(0.06, at=(sx * 0.38, 1.35, -0.34), c=GOLD, s='metal', seg=14, rings=10)
            m.lathe([(0.17, 0), (0.2, 0.06), (0.21, 0.09), (0.195, 0.09), (0.16, 0.02)], at=(0, 1.32, -0.34), c=GOLD, s='metal', seg=24)
            for i in range(6):
                a = i * 60 + 30
                m.cyl(0.045, 0.12, at=(0.195 * C(a), 1.39, -0.34 + 0.195 * Si(a)), c=GOLD, s='metal', seg=8, top=0.004)
                m.ball(0.024, at=(0.195 * C(a), 1.52, -0.34 + 0.195 * Si(a)), c='tomato', seg=8, rings=6)
        elif v == 'b3':
            m.lathe([(0, 0.03), (0.24, 0.03), (0.24, 0.05), (0.08, 0.085), (0.035, 0.14), (0.035, 0.3), (0.09, 0.35), (0, 0.35)], c='chrome', s='metal', seg=28)
            for i in range(4):
                wheel(m, 0.035, 0.05, (0.19 * C(i * 90), 0.035, 0.19 * Si(i * 90)), 'rubber')
            with m.at(0, 0.34, 0):
                m.lathe([(0, 0), (0.2, 0.02), (0.3, 0.1), (0.33, 0.24), (0.33, 0.24), (0.305, 0.24), (0.275, 0.12), (0.18, 0.05), (0, 0.035)], c='orange', seg=32)
                m.lathe([(0.33, 0.24), (0.33, 0.44), (0.3, 0.55), (0.3, 0.55), (0.275, 0.55), (0.3, 0.44), (0.305, 0.24)], c='orange', seg=16, arc=(195, 345))
                m.pad(0.42, 0.08, 0.42, at=(0, 0.06, 0.02), c='chalk', s='fabric', b=0.038, n=3, puff=0.02)
        elif v == 'b4':
            star_foot(m, 0.34, 'chrome', 'soot', 0.075, 0.03, 'chalk')
            m.pad(0.56, 0.13, 0.62, at=(0, 0.33, 0.02), c='orange', b=0.058, n=3, puff=0.015)
            m.pad(0.54, 0.72, 0.13, at=(0, 0.42, -0.24), c='orange', b=0.06, n=3, puff=0.02, r=(-14, 0, 0))
            for x in (-0.07, 0.07):
                m.box(0.07, 0.012, 0.6, at=(x, 0.466, 0.02), c='chalk', b=0.004)
                with m.at(0, 0.42, -0.24, r=(-14, 0, 0)):
                    m.box(0.07, 0.68, 0.012, at=(x, 0.02, 0.078), c='chalk', b=0.004)
            for sx in (-1, 1):
                m.pad(0.1, 0.24, 0.52, at=(sx * 0.31, 0.38, 0.0), c='orange', b=0.045, n=3)
                m.cyl(0.1, 0.012, at=(sx * 0.361 - (0.006 if sx > 0 else 0.006), 0.5, 0.02), c='chalk', seg=22, r=SIDE)
                with m.at(sx * 0.37, 0.45, 0.02, r=(0, 90 * sx, 0)):
                    m.text('7', 0.14, at=(0, 0, 0.002), c='ink')
            m.pad(0.62, 0.035, 0.2, at=(0, 1.13, -0.46), c='tomato', b=0.015, n=2, r=(-10, 0, 0))
            for x in (-0.2, 0.2):
                m.box(0.025, 0.1, 0.09, at=(x, 1.05, -0.45), c='chrome', s='metal', b=0.006)
        else:  # b5
            for sx in (-1, 1):
                wheel(m, 0.17, 0.13, (sx * 0.38, 0.17, -0.27), 'rubber', GOLD)
                wheel(m, 0.13, 0.11, (sx * 0.38, 0.13, 0.35), 'rubber', GOLD)
            m.cyl(0.03, 0.74, at=(-0.37, 0.17, -0.27), c='chrome', s='metal', seg=10, r=SIDE)
            m.cyl(0.025, 0.74, at=(-0.37, 0.13, 0.35), c='chrome', s='metal', seg=10, r=SIDE)
            m.pad(0.5, 0.2, 1.0, at=(0, 0.1, 0.04), c='tomato', b=0.09, n=4)
            m.pad(0.34, 0.14, 0.32, at=(0, 0.12, 0.52), c='tomato', b=0.065, n=4)
            m.pad(0.8, 0.03, 0.16, at=(0, 0.08, 0.62), c=GOLD, s='metal', b=0.012, n=2)
            # the chair is still in there
            m.pad(0.48, 0.13, 0.44, at=(0, 0.28, -0.08), c='ink', s='fabric', b=0.055, n=3, puff=0.015)
            m.pad(0.46, 0.6, 0.13, at=(0, 0.36, -0.27), c='ink', s='fabric', b=0.058, n=3, puff=0.02, r=(-12, 0, 0))
            with m.at(0, 0.36, -0.27, r=(-12, 0, 0)):
                for x in (-0.09, 0.09):
                    m.box(0.06, 0.54, 0.012, at=(x, 0.03, 0.084), c='chalk', b=0.004)
            m.box(0.08, 0.012, 0.36, at=(0, 0.262, 0.42), c='chalk', b=0.004)
            m.tube([(0, 0.3, 0.32), (0, 0.46, 0.2)], 0.02, 'chrome', 'metal', seg=8)
            m.ring(0.11, 0.02, at=(0, 0.48, 0.18), c='ink', seg=22, tseg=7, r=(56, 0, 0))
            for x in (-0.3, 0.3):
                m.box(0.03, 0.44, 0.1, at=(x, 0.26, -0.44), c='chrome', s='metal', b=0.008)
                m.tube([(x * 0.55, 0.26, -0.4), (x * 0.6, 0.26, -0.6)], [0.045, 0.055], 'chrome', 'metal', seg=12)
            m.pad(0.94, 0.045, 0.24, at=(0, 0.69, -0.46), c='tomato', b=0.018, n=2, r=(-8, 0, 0))
            for sx in (-1, 1):
                m.pad(0.03, 0.17, 0.26, at=(sx * 0.47, 0.64, -0.46), c=GOLD, s='metal', b=0.01, n=1)


# ------------------------------------------------------------------ Water Cooler
def bottle(m, name, r, h, at, water='sky', glass='glass', cap='petrol'):
    """Upside down on its machine, with water in it that goes down."""
    x, y, z = at
    with part(m, name, (x, y + 0.02, z), LEVEL):
        m.lathe([(0, 0.0), (r * 0.42, 0.0), (r * 0.9, h * 0.2), (r * 0.93, h * 0.26), (r * 0.93, h * 0.86), (0, h * 0.86)], at=(x, y + 0.02, z), c=water, s='gloss', seg=24)
    m.lathe([(r * 0.44, -0.03), (r * 0.46, 0.02), (r * 0.95, h * 0.2), (r, h * 0.27), (r, h * 0.46), (r, h * 0.46), (r * 0.96, h * 0.48), (r * 0.96, h * 0.5), (r, h * 0.52), (r, h * 0.52), (r, h * 0.9), (r * 0.9, h), (0, h)], at=at, c=glass, s='glass', seg=26)
    m.cyl(r * 0.5, 0.05, at=(x, y - 0.03, z), c=cap, seg=20)


def tap(m, at, c='sky_d'):
    x, y, z = at
    m.pad(0.055, 0.07, 0.07, at=(x, y, z + 0.02), c='chalk', b=0.015, n=2)
    m.pad(0.05, 0.035, 0.08, at=(x, y + 0.06, z + 0.035), c=c, b=0.014, n=2)


def cups(m, at, n=4, c='chalk', r=0.038):
    x, y, z = at
    for i in range(n):
        m.lathe([(0, 0), (r * 0.72, 0), (r, r * 2.3), (r * 0.9, r * 2.3), (0, r * 0.4)], at=(x, y + i * 0.022, z), c=c, s='paper', seg=14)


def cooler_box(m, w, h, d, c='bone', band='petrol', taps=2, at=(0, 0, 0)):
    with m.at(*at):
        m.pad(w, h, d, c=c, b=0.045, n=3)
        m.pad(w * 0.76, h * 0.3, 0.05, at=(0, h * 0.56, d / 2 - 0.03), c='ink', b=0.02, n=2)
        m.box(w * 1.006, h * 0.05, d * 1.006, at=(0, h * 0.44, 0), c=band, b=0.008)
        for i in range(taps):
            tap(m, ((i - (taps - 1) / 2) * w * (0.36 if taps < 3 else 0.26), h * 0.68, d / 2 - 0.01), ('sky_d', 'tomato', 'mustard')[i % 3])
        m.pad(w * 0.7, 0.03, 0.12, at=(0, h * 0.53, d / 2 + 0.02), c='chrome', s='metal', b=0.01, n=1)


def speech(m, name, w, h, at, c, txt=None, r=None, flip=1, ink='chalk', size=None):
    """Something somebody said, cut out of board."""
    x, y, z = at
    with part(m, name, at, SWAY):
        with m.at(*at, r=r):
            m.pad(w, h, 0.045, at=(0, 0, 0), c=c, b=0.02, n=2)
            m.slab([(flip * 0.02, 0), (flip * 0.14, 0), (flip * 0.0, 0.12)], 0.04, at=(flip * -0.1, 0.01, -0.02), c=c, r=(90, 0, 0), b=0.0)
            if txt:
                m.text(txt, size or h * 0.42, at=(0, h * 0.32, 0.024), c=ink)
            else:
                for i in range(3):
                    m.cyl(0.026, 0.008, at=((i - 1) * 0.085, h * 0.5, 0.02), c=ink, seg=12, r=FWD, b=0.002)


def cooler(m, v):
    if v == '1':
        cooler_box(m, 0.44, 0.52, 0.42)
        bottle(m, 'w', 0.2, 0.46, (0, 0.55, 0))
        cups(m, (0.31, 0, 0.26), 4)
    elif v == '2':
        cooler_box(m, 0.52, 0.52, 0.48)
        bottle(m, 'w', 0.26, 0.66, (0, 0.55, 0))
        cups(m, (0.35, 0, 0.27), 6)
        cups(m, (0.35, 0, 0.15), 3)
    elif v == 'a3':
        cooler_box(m, 0.5, 0.52, 0.46, band='rose')
        bottle(m, 'w', 0.23, 0.56, (0, 0.55, 0), cap='rose')
        speech(m, 's1', 0.38, 0.24, (-0.24, 0.98, 0.2), 'tomato', None, (0, 10, 4), 1)
        speech(m, 's2', 0.36, 0.22, (0.26, 0.74, 0.27), 'chalk', '?!', (0, -10, -4), -1, 'tomato', 0.15)
        cups(m, (0.35, 0, 0.24), 5)
        cups(m, (-0.35, 0, 0.28), 1)
    elif v == 'a4':
        cooler_box(m, 0.56, 0.56, 0.48, band='rose')
        bottle(m, 'w', 0.25, 0.58, (0, 0.59, -0.02), cap='rose')
        # and now everybody knows
        with part(m, 'horn', (0.28, 0.9, 0.2), SWAY):
            with m.at(0.29, 0.86, 0.12, r=(62, 34, 0)):
                m.lathe([(0.03, 0), (0.05, 0.1), (0.16, 0.34), (0.19, 0.38), (0.19, 0.38), (0.17, 0.375), (0.13, 0.29), (0, 0.22)], c='tomato', seg=24)
                m.ring(0.185, 0.013, at=(0, 0.38, 0), c='chalk', seg=24, tseg=6)
                m.cyl(0.05, 0.1, at=(0, -0.08, 0), c='chalk', seg=16)
        speech(m, 's1', 0.5, 0.26, (-0.2, 1.06, 0.18), 'tomato', 'NO!', (0, 8, 5), 1, 'chalk', 0.17)
        speech(m, 's2', 0.4, 0.22, (-0.28, 0.68, 0.28), 'chalk', 'really?', (0, 12, -4), 1, 'ink', 0.1)
        cups(m, (0.37, 0, 0.28), 6)
    elif v == 'a5':
        cooler_box(m, 0.62, 0.6, 0.5, c=GOLD, band='tomato', at=(0, 0, -0.1))
        bottle(m, 'w', 0.28, 0.66, (0, 0.64, -0.1), water='rose', cap=GOLD)
        # special edition
        with part(m, 'paper', (0, 0.3, 0.2), SWAY):
            with m.at(0, 0.0, 0.3, r=(-14, 0, 0)):
                m.box(0.82, 0.56, 0.02, c='bone', s='paper', b=0.004)
                m.text('SCANDAL', 0.155, at=(0, 0.38, 0.012), c='tomato')
                m.box(0.74, 0.012, 0.004, at=(0, 0.35, 0.011), c='ink', s='matte', b=0.001)
                m.box(0.32, 0.24, 0.006, at=(-0.2, 0.07, 0.011), c='slate', s='paper', b=0.001)
                m.ball(0.05, 0.06, 0.008, at=(-0.2, 0.225, 0.018), c='bone', s='paper', seg=12, rings=8)
                m.box(0.17, 0.07, 0.006, at=(-0.2, 0.075, 0.016), c='bone', s='paper', b=0.002)
                for i in range(7):
                    m.box(0.32 if i % 3 != 2 else 0.2, 0.014, 0.003, at=(0.2 if i % 3 != 2 else 0.14, 0.295 - i * 0.036, 0.011), c='slate', s='matte', b=0.0005)
        for i, (x, y, z, w, t, cc, ink, a) in enumerate(((-0.36, 1.14, 0.06, 0.44, 'WHAT', 'chalk', 'tomato', 5), (0.36, 1.24, 0.04, 0.42, 'WHO', 'tomato', 'chalk', -6), (0.38, 0.86, 0.16, 0.34, '?!', NOTE, 'ink', -3))):
            speech(m, f's{i}', w, 0.24, (x, y, z), cc, t, (0, 0, a), 1 if x < 0 else -1, ink, 0.14)
        m.ball(0.05, at=(0, 1.36, -0.1), c=GOLD, s='metal', seg=14, rings=10)
    elif v == 'b3':
        cooler_box(m, 0.78, 0.52, 0.46, taps=3)
        for i, x in enumerate((-0.2, 0.2)):
            bottle(m, f'w{i}', 0.185, 0.54, (x, 0.55, 0), cap=('petrol', 'tomato')[i])
        cups(m, (0.33, 0, 0.32), 5)
        cups(m, (0.23, 0, 0.34), 3)
    elif v == 'b4':
        yel = '#f3cf47'
        m.pad(0.84, 0.44, 0.4, at=(0, 0, 0.06), c='chalk', b=0.02, n=2)
        for i in range(5):
            m.box(0.1, 0.4, 0.012, at=(-0.34 + i * 0.17, 0.02, 0.262), c=yel, b=0.004)
        m.pad(0.9, 0.05, 0.48, at=(0, 0.43, 0.06), c='walnut', s='wood', b=0.02, n=2)
        with part(m, 'w', (0, 0.5, 0.0), LEVEL):
            m.cyl(0.17, 0.3, at=(0, 0.5, 0.02), c=yel, s='gloss', seg=24)
        m.lathe([(0.19, 0.48), (0.2, 0.52), (0.2, 0.84), (0.16, 0.86)], at=(0, 0, 0.02), c='glass', s='glass', seg=26)
        m.lathe([(0, 0.86), (0.2, 0.86), (0.2, 0.89), (0.08, 0.92), (0.03, 0.95), (0, 0.96)], at=(0, 0, 0.02), c='chrome', s='metal', seg=26)
        tap(m, (0, 0.5, 0.2))
        for i, (x, z) in enumerate(((-0.33, 0.1), (-0.25, 0.18), (-0.36, 0.2), (-0.3, 0.14))):
            m.ball(0.052, 0.045, 0.045, at=(x, 0.52 + (0.075 if i == 3 else 0), z), c=yel, seg=12, rings=8, r=(0, i * 50, 0))
        cups(m, (0.3, 0.48, 0.16), 5, yel)
        cups(m, (0.36, 0.48, 0.04), 3, 'chalk')
        for x in (-0.4, 0.4):
            m.cyl(0.018, 1.18, at=(x, 0, -0.18), c='walnut', s='wood', seg=8)
        awning(m, 0.92, 0.52, (0, 1.2, 0.0), yel, 7)
    else:  # b5
        m.lathe([(0, 0), (0.36, 0), (0.36, 0.04), (0.16, 0.1), (0.09, 0.22), (0.12, 0.34), (0.2, 0.4), (0, 0.4)], c=GOLD, s='metal', seg=34)
        with part(m, 'w', (0, 0.44, 0), LEVEL):
            m.lathe([(0, 0), (0.2, 0.0), (0.38, 0.14), (0.43, 0.28), (0.43, 0.28), (0, 0.28)], at=(0, 0.44, 0), c='rose', s='gloss', seg=34)
        m.lathe([(0.14, 0.4), (0.24, 0.42), (0.41, 0.56), (0.47, 0.76), (0.48, 0.8)], c='glass', s='glass', seg=36)
        m.ring(0.475, 0.018, at=(0, 0.8, 0), c=GOLD, s='metal', seg=38, tseg=6)
        with part(m, 'fruit', (0, 0.74, 0), BOB):
            for i in range(9):
                a = i * 40 + 10
                rr = 0.3 if i % 2 else 0.17
                m.cyl(0.075, 0.022, at=(rr * C(a), 0.73, rr * Si(a)), c=('orange', NOTE, 'lime')[i % 3], seg=16, r=(8, a, 6))
                m.cyl(0.055, 0.004, at=(rr * C(a), 0.753, rr * Si(a)), c=mix(('orange', NOTE, 'lime')[i % 3], 'chalk', 0.5), seg=14, r=(8, a, 6), b=0.001)
            for i in range(4):
                m.ball(0.035, at=(0.1 * C(i * 90), 0.75, 0.1 * Si(i * 90)), c='tomato', seg=10, rings=8)
            # and up it goes
            m.cyl(0.03, 0.5, at=(0, 0.62, 0), c=GOLD, s='metal', seg=12)
            m.lathe([(0, 1.06), (0.08, 1.08), (0.2, 1.14), (0.24, 1.2), (0.225, 1.2), (0.1, 1.12), (0, 1.11)], c=GOLD, s='metal', seg=28)
            m.ball(0.06, at=(0, 1.2, 0), c='rose', seg=14, rings=10)
            for i in range(8):
                a = i * 45
                m.tube([(0.22 * C(a), 1.18, 0.22 * Si(a)), (0.29 * C(a), 1.13, 0.29 * Si(a)), (0.32 * C(a), 0.95, 0.32 * Si(a)), (0.33 * C(a), 0.76, 0.33 * Si(a))], 0.014, 'rose', 'gloss', seg=6, smooth=2)
        with m.at(0.44, 0.6, 0.12):
            m.tube([(0.0, 0.14, 0.0), (0.07, 0.34, 0.03), (0.1, 0.37, 0.04)], 0.013, GOLD, 'metal', seg=7, smooth=2)
        for i in range(5):
            a = 40 + i * 25
            cups(m, (0.4 * C(a), 0, 0.4 * Si(a)), 1 + i % 2, ('chalk', 'rose', NOTE)[i % 3], 0.042)


SECOND = {
    'shredder': (shredder, 'p'), 'phone': (phone, 'd'), 'fan': (fan, 'p'), 'lamp': (lamp, 'p'),
    'calendar': (calendar, 'h'), 'copier': (copier, 'h'), 'chair': (chair, 'p'), 'cooler': (cooler, 'h'),
}
