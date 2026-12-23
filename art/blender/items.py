"""Things that fly, lie on the floor or get in the way: what towers send out and leave behind.
Their front (the way they fly) is +z."""
import math
from kit import Model, mix
from towers import envelope, C, Si
from towers3 import ammo
from towers4 import cakes

SPINX, SPINY, SPINZ = 23, 18, 19
ITEMS = {}


def item(f):
    ITEMS[f.__name__] = f
    return f


def model(n):
    return Model(n)


@item
def mail():
    m = model('mail')
    with m.part('mail', (0, 0, 0), SPINZ):
        envelope(m, 0.26, 0.17, 'chalk', at=(0, -0.085, 0), r=(0, 0, 0))
        m.box(0.045, 0.045, 0.018, at=(0.085, 0.02, 0), c='tomato', s='paper', b=0.003)
    return m


@item
def mail_red():
    m = model('mail_red')
    with m.part('mail', (0, 0, 0), SPINZ):
        envelope(m, 0.3, 0.2, 'tomato', at=(0, -0.1, 0))
        m.box(0.03, 0.08, 0.02, at=(0, -0.03, 0.004), c='chalk', s='paper', b=0.004)
        m.box(0.03, 0.026, 0.02, at=(0, -0.07, 0.004), c='chalk', s='paper', b=0.004)
    return m


@item
def staple():
    m = model('staple')
    for x in (-0.055, 0.055):
        m.box(0.018, 0.018, 0.15, at=(x, -0.009, 0.05), c='chrome', s='metal', b=0.004)
    m.box(0.128, 0.018, 0.02, at=(0, -0.009, -0.025), c='chrome', s='metal', b=0.004)
    return m


@item
def nail():
    m = model('nail')
    m.cyl(0.018, 0.3, at=(0, 0, -0.1), c='steel', s='metal', seg=8, r=(90, 0, 0), top=0.004)
    m.cyl(0.045, 0.018, at=(0, 0, -0.115), c='chrome', s='metal', seg=12, r=(90, 0, 0))
    return m


@item
def ticket():
    m = model('ticket')
    with m.part('t', (0, 0, 0), SPINY):
        m.box(0.14, 0.012, 0.09, at=(0, 0, 0), c='mustard', s='paper', b=0.003)
        m.box(0.07, 0.006, 0.045, at=(0, 0.01, 0), c='ink', s='matte', b=0.002)
    return m


def tack(m, x, z, c, tip=(0, 0), y=0.0):
    with m.at(x, y, z, r=(tip[0], 0, tip[1])):
        m.cyl(0.03, 0.012, c=c, seg=9)
        m.cyl(0.019, 0.022, at=(0, 0.012, 0), c=c, seg=8)
        m.cyl(0.026, 0.008, at=(0, 0.034, 0), c=c, seg=9)
        m.cyl(0.005, 0.05, at=(0, 0.04, 0), c='chrome', s='metal', seg=5, top=0.0005)


@item
def tacks():
    m = model('tacks')
    cs = ('tomato', 'mustard', 'petrol', 'chalk', 'tomato')
    for i in range(9):
        a, r = i * 2.4, 0.05 + 0.028 * i
        tack(m, math.cos(a) * r, math.sin(a) * r * 0.9, cs[i % 5], ((i * 37) % 50 - 25 if i % 3 else 96, (i * 53) % 40 - 20))
    return m


@item
def plug():
    """Upturned plug: pins up, waiting for a sock."""
    m = model('plug')
    m.lathe([(0, 0), (0.09, 0), (0.09, 0), (0.095, 0.03), (0.07, 0.07), (0, 0.075)], c='chalk', seg=14)
    for x in (-0.035, 0.035):
        m.cyl(0.012, 0.09, at=(x, 0.07, 0), c='brass', s='metal', seg=7)
    m.tube([(0.08, 0.03, 0), (0.17, 0.015, 0.05), (0.2, 0.015, 0.15), (0.12, 0.015, 0.2)], 0.013, 'chalk', 'gloss', seg=6, smooth=3)
    tack(m, -0.17, 0.06, 'tomato')
    tack(m, -0.05, -0.17, 'mustard', (90, 10))
    tack(m, 0.12, -0.13, 'petrol')
    return m


@item
def note():
    """A tune you cannot get rid of."""
    m = model('note')
    with m.part('t', (0, 0, 0), SPINY):
        m.ball(0.07, 0.05, 0.05, at=(-0.04, -0.08, 0), c='mustard', s='gloss', seg=12, rings=8, r=(0, 0, 20))
        m.box(0.022, 0.22, 0.022, at=(0.02, -0.07, 0), c='mustard', b=0.005)
        m.slab([(0, 0), (0.1, -0.09), (0.09, -0.02), (0, 0.06)], 0.02, at=(0.02, 0.09, 0), c='mustard', r=(90, 0, 0), b=0.004)
    return m


@item
def mug():
    """Coffee to go, held out in front."""
    m = model('mug')
    m.lathe([(0, 0), (0.055, 0), (0.075, 0.16), (0.07, 0.16), (0, 0.13)], c='chalk', s='paper', seg=16)
    m.lathe([(0.062, 0.05), (0.071, 0.05), (0.077, 0.115), (0.069, 0.115)], c='tomato', s='paper', seg=16)
    m.lathe([(0, 0.158), (0.079, 0.158), (0.079, 0.175), (0.06, 0.19), (0, 0.19)], c='walnut_d', s='gloss', seg=16)
    return m


@item
def mail_clip():
    """With an attachment."""
    m = model('mail_clip')
    with m.part('mail', (0, 0, 0), SPINZ):
        envelope(m, 0.28, 0.185, 'chalk', at=(0, -0.09, 0))
        m.box(0.045, 0.045, 0.018, at=(0.09, 0.02, 0), c='petrol', s='paper', b=0.003)
        m.tube([(-0.075, 0.0, 0.016), (-0.075, 0.13, 0.016), (-0.05, 0.155, 0.016), (-0.025, 0.13, 0.016), (-0.025, -0.02, 0.016), (-0.04, -0.035, 0.016), (-0.057, -0.02, 0.016), (-0.057, 0.09, 0.016)], 0.009, 'tomato', 'gloss', seg=6, smooth=4)
    return m


@item
def receiver():
    """It is for you. Held upright against the ear, the mouthpiece towards the front."""
    m = model('receiver')
    m.tube([(0, 0.12, 0.0), (0, 0.13, -0.035), (0, 0, -0.06), (0, -0.13, -0.035), (0, -0.12, 0.0)], [0.03, 0.026, 0.022, 0.026, 0.03], 'leaf_l', 'gloss', seg=9, smooth=3)
    for y in (0.12, -0.12):
        m.cyl(0.043, 0.035, at=(0, y, -0.005), c='leaf_l', seg=14, r=(90, 0, 0))
        m.cyl(0.032, 0.006, at=(0, y, 0.028), c='ink', s='matte', seg=12, r=(90, 0, 0))
    m.tube([(0.018 * C(i * 70), -0.15 - i * 0.011, -0.04 + 0.018 * Si(i * 70)) for i in range(22)], 0.006, 'ink', 'matte', seg=5)
    return m


@item
def plate():
    """A slice on a paper plate."""
    m = model('plate')
    m.lathe([(0, 0), (0.08, 0), (0.115, 0.018), (0.115, 0.024), (0.08, 0.008), (0, 0.008)], c='chalk', s='paper', seg=20)
    wedge = [(0, -0.075), (0.055, 0.06), (0.0, 0.075), (-0.055, 0.06)]
    for y, h, c in ((0.008, 0.035, 'oak'), (0.043, 0.012, 'tomato_d'), (0.055, 0.03, 'oak'), (0.085, 0.016, 'pink')):
        m.slab(wedge, h, at=(0, y, 0), c=c, s='matte' if c == 'oak' else 'gloss', b=0.002)
    m.ball(0.018, at=(0, 0.112, 0.03), c='tomato', s='gloss', seg=10, rings=7)
    return m


@item
def cake():
    """On the walkway. The same cake as on the trolley, upgrades and all."""
    m = model('cake')
    cakes(m)
    return m


def flying(name, f, half, **k):
    """Something that was on the ruler, turning over in the air around its own middle."""
    def build():
        m = model(name)
        with m.part('t', (0, 0, 0), SPINX):
            with m.at(0, -half, 0):
                ammo(m)[f](**k)
        return m
    ITEMS[name] = build


flying('mug_fly', 'mug', 0.08, full=True)
flying('paperweight', 'weight', 0.06)
flying('thermos', 'flask', 0.15, k=1.1)
flying('urn', 'urn', 0.21, k=1.05)
flying('stress_ball', 'stress', 0.09)
flying('football', 'football', 0.12)
flying('exercise_ball', 'gym', 0.26)


@item
def nails():
    """Out of a sofa, points up."""
    m = model('nails')
    for i in range(10):
        a, r = i * 137.5, 0.075 * math.sqrt(i)
        with m.at(r * C(a), 0, r * Si(a) * 0.9, r=((i * 37) % 36 - 18, 0, (i * 53) % 36 - 18)):
            m.ball(0.04, 0.02, 0.04, at=(0, 0.004, 0), c='brass' if i % 3 else 'tomato', s='metal' if i % 3 else 'gloss', seg=10, rings=5, cut=(0, 90))
            m.cyl(0.012, 0.13, at=(0, 0.015, 0), c='chrome', s='metal', seg=6, top=0.001)
    return m


@item
def spikes():
    """Paper spikes, with what is left of the paper."""
    m = model('spikes')
    for i, (x, z, h) in enumerate(((0, 0, 0.36), (0.2, 0.09, 0.27), (-0.17, 0.12, 0.3), (0.05, -0.2, 0.25), (-0.16, -0.13, 0.22))):
        m.cyl(0.055, 0.02, at=(x, 0, z), c='brass', s='metal', seg=14)
        m.cyl(0.012, h, at=(x, 0.018, z), c='chrome', s='metal', seg=7, top=0.001)
        for k in range(2 if i < 3 else 1):
            m.box(0.13, 0.006, 0.15, at=(x, 0.045 + k * 0.035, z), c=('chalk', 'pink', 'mustard', 'mint')[(i + k) % 4], s='paper', b=0.001, r=((i * 7 + k * 9) % 15 - 7, i * 47 + k * 30, (i * 5) % 11 - 5))
    return m


@item
def bricks():
    """There is always one more."""
    m = model('bricks')
    cs = ('tomato', 'mustard', 'petrol', 'sky', 'leaf_l', 'chalk')
    for i, (x, z, nx, nz, tilt) in enumerate(((0, 0, 4, 2, 0), (0.24, 0.1, 2, 2, 0), (-0.22, 0.13, 2, 2, 90), (0.08, -0.2, 2, 2, 0), (-0.18, -0.13, 2, 1, 0), (0.24, -0.13, 2, 1, 26), (0.03, 0.23, 2, 1, 0))):
        with m.at(x, 0.045 if tilt == 90 else 0, z, r=(tilt, i * 53, 0)):
            u = 0.055
            m.box(nx * u, 0.06, nz * u, c=cs[i % 6], b=0.005)
            for a in range(nx):
                for b in range(nz):
                    m.cyl(0.017, 0.014, at=((a - (nx - 1) / 2) * u, 0.059, (b - (nz - 1) / 2) * u), c=cs[i % 6], seg=9, b=0.003)
    return m


from goods import GOODS  # noqa: E402

ITEMS.update(GOODS)
