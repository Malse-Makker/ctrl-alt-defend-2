"""Things that fly, lie on the floor or get in the way: what towers send out and leave behind.
Their front (the way they fly) is +z."""
import math
from kit import Model, mix
from towers import envelope, keys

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
def slip():
    """A telex slip with two words on it."""
    m = model('slip')
    with m.part('p', (0, 0, 0), SPINX):
        m.box(0.13, 0.006, 0.19, at=(0, -0.003, 0), c='chalk', s='paper', b=0.002)
        for i, w in enumerate((0.08, 0.05)):
            m.box(w, 0.004, 0.014, at=(-0.02 + 0.01 * i, 0.003, -0.03 + i * 0.04), c='petrol', s='matte', b=0.001)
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


@item
def sheets():
    """Reply All: a whole stack, coming apart."""
    m = model('sheets')
    with m.part('t', (0, 0, 0), SPINY):
        for i, (x, y, z, r) in enumerate([(0, 0, 0, 0), (0.05, 0.03, -0.05, 24), (-0.06, 0.055, 0.03, -18), (0.02, 0.085, 0.05, 50)]):
            m.box(0.19, 0.005, 0.25, at=(x, y, z), c=('chalk', 'pink', 'chalk', 'sky')[i], s='paper', b=0.002, r=(4 * i, r, 3))
    return m


@item
def folder():
    m = model('folder')
    with m.part('t', (0, 0, 0), SPINY):
        m.box(0.27, 0.014, 0.2, at=(0, 0, 0), c='mustard', s='paper', b=0.004)
        m.box(0.24, 0.014, 0.18, at=(0, 0.013, 0.006), c='chalk', s='paper', b=0.003)
        m.box(0.27, 0.012, 0.19, at=(0, 0.026, 0.012), c='mustard', s='paper', b=0.004, r=(3, 0, 0))
        m.box(0.09, 0.012, 0.03, at=(-0.07, 0.01, -0.11), c='mustard_d', s='paper', b=0.004)
    return m


@item
def tomato():
    m = model('tomato')
    with m.part('t', (0, 0, 0), SPINX):
        m.lathe([(0, -0.13), (0.09, -0.125), (0.155, -0.05), (0.16, 0.03), (0.11, 0.11), (0.03, 0.115), (0, 0.095)], c='tomato', s='gloss', seg=18)
        for a in range(5):
            m.slab([(0, 0), (0.028, 0.045), (0, 0.12), (-0.028, 0.045)], 0.008, at=(0, 0.108, 0), c='leaf', s='leaf', r=(-8, a * 72, 0), b=0.002)
        m.cyl(0.012, 0.05, at=(0, 0.11, 0), c='leaf_d', s='leaf', seg=6)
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
def keyboard():
    """What Keyboard Smash leaves across the walkway. Lies along x."""
    m = model('keyboard')
    m.box(1.02, 0.1, 0.4, c='putty', b=0.03, taper=(0.98, 0.9))
    keys(m, 13, 4, 0.94, 0.32, (0, 0.096, 0.0), (0, 0, 0), ['bone', 'bone', 'putty_d', 'bone', 'bone', 'tomato', 'bone'], h=0.05)
    m.tube([(0.2, 0.05, -0.2), (0.25, 0.03, -0.32), (0.1, 0.02, -0.42), (0.18, 0.02, -0.55)], 0.016, 'ink', 'matte', seg=6, smooth=3)
    return m


@item
def rack():
    """Server Rack: the barrier nobody kicks away quickly. Lies along x."""
    m = model('rack')
    m.box(1.04, 0.46, 0.36, c='soot', b=0.03)
    for i in range(4):
        m.box(0.94, 0.075, 0.02, at=(0, 0.05 + i * 0.1, 0.178), c='slate', s='metal', b=0.008)
        for k in range(5):
            m.box(0.024, 0.024, 0.02, at=(-0.4 + k * 0.05, 0.075 + i * 0.1, 0.186), c=('g_screen', 'g_amber', 'g_screen', 'g_red', 'g_screen')[(i + k) % 5], s='glow', b=0.004)
        m.box(0.36, 0.03, 0.014, at=(0.22, 0.07 + i * 0.1, 0.186), c='ink', s='matte', b=0.004)
    return m


@item
def coin():
    """A cup of Coffee, paid out."""
    m = model('coin')
    with m.part('t', (0, 0, 0), SPINY):
        m.lathe([(0, -0.07), (0.06, -0.07), (0.06, -0.07), (0.085, 0.06), (0.085, 0.06), (0.074, 0.06), (0.07, 0.04), (0, 0.04)], c='chalk', seg=14)
        m.cyl(0.07, 0.004, at=(0, 0.036, 0), c='coffee', s='gloss', seg=14)
        m.ring(0.034, 0.011, at=(0.1, -0.005, 0), c='chalk', seg=10, tseg=5, r=(90, 0, 0))
        m.ring(0.079, 0.006, at=(0, 0.005, 0), c='tomato', seg=14, tseg=4)
    return m


from goods import GOODS  # noqa: E402

ITEMS.update(GOODS)
