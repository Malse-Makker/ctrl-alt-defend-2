"""Things that fly, lie on the floor or get in the way: what towers send out and leave behind.
Their front (the way they fly) is +z."""
import math
from kit import Model, mix
from parts import envelope, C, Si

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
    m.tube([(0, 0.12, 0.0), (0, 0.13, -0.035), (0, 0, -0.06), (0, -0.13, -0.035), (0, -0.12, 0.0)], [0.03, 0.026, 0.022, 0.026, 0.03], 'petrol', 'gloss', seg=9, smooth=3)
    for y in (0.12, -0.12):
        m.cyl(0.043, 0.035, at=(0, y, -0.005), c='petrol', seg=14, r=(90, 0, 0))
        m.cyl(0.032, 0.006, at=(0, y, 0.028), c='ink', s='matte', seg=12, r=(90, 0, 0))
    m.tube([(0.018 * C(i * 70), -0.15 - i * 0.011, -0.04 + 0.018 * Si(i * 70)) for i in range(22)], 0.006, 'ink', 'matte', seg=5)
    return m


@item
def nail():
    """What comes out of a heavy-duty stapler."""
    m = model('nail')
    for x in (-0.075, 0.075):
        m.box(0.03, 0.03, 0.24, at=(x, -0.015, 0.06), c='steel', s='metal', b=0.006)
    m.box(0.18, 0.03, 0.034, at=(0, -0.015, -0.06), c='chrome', s='metal', b=0.006)
    return m


def sticky(name, c, txt, curl=14):
    """A note with a curled corner. Flies, and hangs on people afterwards. Middle at the origin."""
    def build():
        m = model(name)
        with m.part('t', (0, 0, 0), SPINZ):
            m.box(0.25, 0.17, 0.01, at=(0, -0.045, 0), c=c, s='paper', b=0.002)
            m.box(0.25, 0.09, 0.01, at=(0, -0.13, 0.012), c=c, s='paper', b=0.002, r=(-curl, 0, 0))
            m.text(txt, 0.085 if len(txt) < 4 else 0.06, at=(0, -0.005, 0.0055), c='ink')
            for i in range(2):
                m.box(0.15 - i * 0.05, 0.012, 0.003, at=(-0.01, -0.035 - i * 0.035, 0.006), c=mix(c, 'ink', 0.6), s='matte', b=0.0005)
        return m
    ITEMS[name] = build


sticky('sticky', '#f4d455', 'NO')
sticky('sticky_pink', '#ef7fa6', 'LATER')
sticky('sticky_red', '#e2492f', 'URGENT')


@item
def ball():
    """Somebody's best idea."""
    m = model('ball')
    with m.part('t', (0, 0, 0), SPINX):
        m.ball(0.16, 0.15, 0.155, c='chalk', s='paper', seg=8, rings=6, r=(0, 20, 14))
        m.ball(0.12, 0.11, 0.12, at=(0.06, 0.05, 0.03), c='bone', s='paper', seg=6, rings=5, r=(30, 50, 0))
        m.ball(0.11, 0.1, 0.11, at=(-0.07, -0.04, 0.04), c='chalk', s='paper', seg=6, rings=5, r=(70, 10, 0))
    return m


@item
def book():
    m = model('book')
    with m.part('t', (0, 0, 0), SPINX):
        m.pad(0.34, 0.14, 0.44, at=(0, -0.07, 0), c='#f0b92c', b=0.02, n=2)
        m.box(0.32, 0.11, 0.43, at=(0.018, -0.055, 0.012), c='chalk', s='paper', b=0.004)
        m.box(0.2, 0.004, 0.09, at=(0, 0.07, -0.04), c='ink', s='matte', b=0.001)
    return m


@item
def typewriter():
    m = model('typewriter')
    with m.part('t', (0, 0, 0), SPINX):
        with m.at(0, -0.16, 0):
            m.pad(0.5, 0.17, 0.46, c='petrol', b=0.05, n=3)
            m.pad(0.44, 0.15, 0.2, at=(0, 0.13, -0.1), c='petrol', b=0.05, n=3)
            m.cyl(0.055, 0.6, at=(-0.3, 0.3, -0.12), c='ink', seg=14, r=(0, 0, -90))
            m.box(0.32, 0.2, 0.01, at=(0, 0.3, -0.15), c='chalk', s='paper', b=0.002, r=(-12, 0, 0))
            for j in range(3):
                for i in range(7):
                    m.cyl(0.022, 0.02, at=(-0.17 + i * 0.056, 0.165, 0.05 + j * 0.055), c='chalk', seg=9, b=0.005)
    return m


@item
def safe():
    m = model('safe')
    with m.part('t', (0, 0, 0), SPINX):
        with m.at(0, -0.3, 0):
            m.pad(0.62, 0.6, 0.56, c='pine', b=0.06, n=3)
            m.box(0.63, 0.03, 0.57, at=(0, 0.06, 0), c='brass', s='metal', b=0.006)
            m.box(0.63, 0.03, 0.57, at=(0, 0.52, 0), c='brass', s='metal', b=0.006)
            m.pad(0.44, 0.36, 0.03, at=(0, 0.125, 0.272), c='pine', b=0.012, n=2)
            m.cyl(0.095, 0.03, at=(0.05, 0.31, 0.29), c='chrome', s='metal', seg=20, r=(90, 0, 0))
            m.cyl(0.04, 0.05, at=(0.05, 0.31, 0.29), c='brass', s='metal', seg=14, r=(90, 0, 0))
    return m


# ------------------------------------------------------------------ on the walkway
def pool(m, r, c, seed=0, h=0.014):
    """Something wet, not quite round."""
    pts = []
    for i in range(28):
        a = i * 360 / 28
        k = r * (1 + 0.09 * math.sin(math.radians(a * 3 + seed)) + 0.06 * math.sin(math.radians(a * 5 + seed * 2)))
        pts.append((k * C(a), k * 0.92 * Si(a)))
    m.slab(pts, h, c=c, s='glass' if c == 'glass' else 'gloss', b=0.006)
    for i, (x, z, q) in enumerate(((r * 1.15, 0.05, 0.16), (-r * 0.85, r * 0.8, 0.12), (r * 0.5, -r * 1.02, 0.1))):
        m.cyl(r * q, h * 0.8, at=(x, 0, z), c=c, s='gloss', seg=12, b=0.004)


@item
def puddle():
    m = model('puddle')
    pool(m, 0.36, '#7fc4e0')
    pool_(m, 0.2, '#a9dcee')
    return m


def pool_(m, r, c):
    m.ring(r, 0.006, at=(-0.03, 0.013, 0.02), c=c, s='gloss', seg=26, tseg=4)
    m.ring(r * 0.55, 0.005, at=(-0.03, 0.013, 0.02), c=c, s='gloss', seg=20, tseg=4)


@item
def puddle_soap():
    m = model('puddle_soap')
    pool(m, 0.38, '#9fcf4a', 40)
    for i in range(13):
        a, r = i * 137.5, 0.085 * math.sqrt(i)
        q = 0.028 + 0.022 * ((i * 7) % 5) / 4
        m.ball(q, at=(r * C(a), 0.014 + q * 0.6, r * Si(a) * 0.9), c='#e4f4c4', s='gloss', seg=10, rings=7)
    return m


@item
def puddle_wax():
    """You can see yourself in it, briefly."""
    m = model('puddle_wax')
    pool(m, 0.42, '#f0c04a', 80)
    pool_(m, 0.26, '#fff0b8')
    for a, k in ((35, 1.0), (35, 0.6)):
        with m.at(-0.12, 0.016, -0.12, r=(0, a, 0)):
            m.box(0.22 * k, 0.004, 0.03 * k, c='chalk', s='gloss', b=0.001)
            m.box(0.03 * k, 0.004, 0.22 * k, c='chalk', s='gloss', b=0.001)
    return m


@item
def puddle_plug():
    m = model('puddle_plug')
    pool(m, 0.38, '#7fc4e0', 20)
    m.pad(0.34, 0.055, 0.13, at=(0.02, 0.01, 0), c='chalk', b=0.022, n=2, r=(0, 24, 0))
    for i in range(3):
        with m.at(0.02, 0, 0, r=(0, 24, 0)):
            m.cyl(0.042, 0.008, at=(-0.11 + i * 0.11, 0.062, 0), c='bone', seg=14, b=0.002)
            for dx in (-0.014, 0.014):
                m.cyl(0.007, 0.004, at=(-0.11 + i * 0.11 + dx, 0.069, 0), c='ink', s='matte', seg=6, b=0.0005)
    m.tube([(-0.13, 0.03, 0.07), (-0.26, 0.018, 0.16), (-0.16, 0.018, 0.29), (0.05, 0.018, 0.26), (0.2, 0.018, 0.33)], 0.014, 'orange', 'gloss', seg=6, smooth=4)
    return m


def heap(name, n, hi):
    """Paper on the floor, a tile and a bit across. Scale it to the circle it covers."""
    def build():
        m = model(name)
        for i in range(n):
            a, r = i * 137.5, 0.93 * math.sqrt((i + 0.4) / n)
            q = 0.085 + 0.05 * ((i * 5) % 7) / 6
            m.ball(q, q * 0.92, q * 0.95, at=(r * C(a), q * 0.7 + hi * (1 - r) ** 1.2, r * Si(a)), c=('chalk', 'bone', 'chalk', 'pink', 'chalk', 'mint')[i % 6], s='paper', seg=7, rings=5, r=(i * 40, i * 71, 20))
        for i in range(n // 4):
            a, r = i * 98.0 + 40, 0.3 + 0.6 * ((i * 0.618) % 1)
            m.box(0.2, 0.006, 0.26, at=(r * C(a), 0.03 + 0.02 * (i % 3), r * Si(a)), c='chalk', s='paper', b=0.001, r=((i * 17) % 24 - 12, i * 53, (i * 29) % 20 - 10))
        return m
    ITEMS[name] = build


heap('litter', 40, 0.12)
heap('drift', 72, 0.42)


# ------------------------------------------------------------------ over people, and over towers
def bubble(name, c, ink, txt=None):
    """What somebody is saying. Middle at the origin, looks to the front."""
    def build():
        m = model(name)
        m.pad(0.34, 0.22, 0.05, at=(0, -0.11, 0), c=c, b=0.024, n=3)
        m.slab([(-0.09, 0), (0.01, 0), (-0.1, 0.1)], 0.045, at=(0, -0.09, -0.022), c=c, r=(90, 0, 0), b=0.002)
        if txt:
            m.text(txt, 0.13, at=(0, -0.045, 0.026), c=ink)
        else:
            for i in range(3):
                m.cyl(0.024, 0.01, at=(-0.085 + i * 0.085, 0, 0.022), c=ink, s='matte', seg=10, r=(90, 0, 0), b=0.002)
        return m
    ITEMS[name] = build


bubble('chat', 'chalk', 'ink')
bubble('chat_red', 'tomato', 'chalk', '?!')


@item
def date():
    """Another time, then."""
    m = model('date')
    m.box(0.3, 0.3, 0.016, at=(0, -0.15, 0), c='chalk', s='paper', b=0.003)
    m.box(0.3, 0.085, 0.022, at=(0, 0.066, 0), c='rose', s='paper', b=0.003)
    for x in (-0.08, 0.08):
        m.ring(0.024, 0.006, at=(x, 0.152, 0), c='chrome', s='metal', seg=10, tseg=5, r=(0, 0, 90))
    m.text('+7', 0.15, at=(0, -0.105, 0.009), c='ink')
    return m


@item
def star():
    """Employee of the Month."""
    m = model('star')
    with m.part('t', (0, 0, 0), SPINY):
        pts = []
        for i in range(10):
            a, r = 90 + i * 36, 0.17 if i % 2 == 0 else 0.078
            pts.append((r * C(a), -r * Si(a)))
        m.slab(pts, 0.05, at=(0, 0, -0.025), c='#e8b04a', s='metal', r=(90, 0, 0), b=0.012)
    return m


def stamper(name, block, knob, w, txt):
    """Comes down out of nowhere. Stands on y = 0, a tile across."""
    def build():
        m = model(name)
        m.pad(w, w * 0.32, w * 0.72, at=(0, 0.03, 0), c=block, b=w * 0.06, n=3)
        m.box(w * 0.92, 0.035, w * 0.64, c='tomato_d', s='matte', b=0.006)
        m.lathe([(0, 0), (0.17, 0), (0.17, 0.02), (0.08, 0.08), (0.06, 0.24), (0.09, 0.34), (0.15, 0.42), (0.16, 0.5), (0.1, 0.59), (0, 0.61)], at=(0, w * 0.34, 0), c=knob, s='wood' if knob.startswith('walnut') else 'gloss', seg=24)
        m.ring(0.155, 0.016, at=(0, w * 0.35, 0), c='brass', s='metal', seg=24, tseg=6)
        if txt:
            m.text(txt, w * 0.24, at=(0, w * 0.09, w * 0.362), c='chalk')
        return m
    ITEMS[name] = build


stamper('stamper', 'soot', 'walnut', 0.82, 'NO')
stamper('stamper_auto', 'pine', 'soot', 0.7, 'NO')
stamper('stamper_big', 'tomato', 'walnut', 0.95, 'NO')


@item
def denied():
    """What a stamp leaves behind. Flat on the floor, a tile across."""
    m = model('denied')
    # White paint with red letters: it has to read on a red walkway and on a grey one.
    w, h = 0.98, 0.4
    with m.at(0, 0, 0, r=(0, 12, 0)):
        m.box(w + 0.06, 0.004, h + 0.06, at=(0, 0, 0), c='chalk', s='matte', b=0.001)
        for z in (-h / 2, h / 2):
            m.box(w - 0.02, 0.006, 0.04, at=(0, 0.001, z), c='tomato', s='matte', b=0.001)
        for x in (-w / 2, w / 2):
            m.box(0.04, 0.006, h + 0.02, at=(x, 0.001, 0), c='tomato', s='matte', b=0.001)
        m.text('DENIED', 0.235, at=(0, 0.004, 0.085), c='tomato', r=(-90, 0, 0), depth=0.004)
    return m


from goods import GOODS  # noqa: E402

ITEMS.update(GOODS)


# ------------------------------------------------------------------ the cat on your desk
FUR, FUR_D, BIB = '#d98a3f', '#a85a22', 'chalk'


def _ears(m, x, y, z, lean=14):
    for sg in (-1, 1):
        m.cyl(0.042, 0.082, at=(sg * x, y, z), c=FUR, s='skin', seg=8, b=0.004, top=0.006, r=(-6, 0, -sg * lean), sq=(1, 0.6))
        m.cyl(0.026, 0.056, at=(sg * x, y + 0.006, z + 0.016), c='pink', s='skin', seg=8, b=0.003, top=0.004, r=(-2, 0, -sg * lean), sq=(1, 0.5))


def _face(m, y, z, asleep=False):
    m.ball(0.05, 0.034, 0.034, at=(0, y - 0.03, z + 0.083), c=BIB, s='skin', seg=12, rings=8)
    m.ball(0.013, 0.01, 0.01, at=(0, y - 0.012, z + 0.115), c='rose', s='gloss', seg=8, rings=6)
    for sg in (-1, 1):
        if asleep:
            m.tube([(sg * 0.026, y + 0.012, z + 0.092), (sg * 0.043, y + 0.002, z + 0.09), (sg * 0.06, y + 0.012, z + 0.08)], 0.005, 'ink', 'matte', seg=5, smooth=3)
        else:
            m.ball(0.021, 0.026, 0.012, at=(sg * 0.043, y + 0.014, z + 0.082), c='ink', s='gloss', seg=12, rings=8)
            m.ball(0.007, 0.008, 0.005, at=(sg * 0.043 + 0.007, y + 0.024, z + 0.093), c='white', s='glow', seg=6, rings=5)
        for k in (-1, 1):
            m.tube([(sg * 0.04, y - 0.026 + k * 0.004, z + 0.1), (sg * 0.125, y - 0.022 + k * 0.016, z + 0.085)], 0.0028, 'white', 'matte', seg=4)
    # Three stripes on her forehead.
    for x in (-0.028, 0, 0.028):
        m.tube([(x * 0.8, y + 0.062, z + 0.072), (x, y + 0.088, z + 0.036), (x, y + 0.096, z - 0.004)], 0.0085, FUR_D, 'skin', seg=5, smooth=2)


@item
def cat():
    """Sits up straight and looks at whoever comes in. The head turns with `aim`."""
    m = model('cat')
    with m.part('body', (0, 0, 0), 0):
        m.ball(0.125, 0.105, 0.145, at=(0, 0.1, -0.05), c=FUR, s='skin', seg=18, rings=12)
        m.lathe([(0.1, 0.06), (0.108, 0.12), (0.094, 0.2), (0.07, 0.27), (0.055, 0.31)], at=(0, 0, 0), c=FUR, s='skin', seg=18)
        m.ball(0.066, 0.1, 0.05, at=(0, 0.185, 0.055), c=BIB, s='skin', seg=14, rings=10)
        for sg in (-1, 1):
            m.cyl(0.03, 0.17, at=(sg * 0.046, 0.01, 0.085), c=FUR, s='skin', seg=10, b=0.01, top=0.034)
            m.ball(0.036, 0.024, 0.045, at=(sg * 0.046, 0.022, 0.1), c=BIB, s='skin', seg=10, rings=7)
            m.ball(0.045, 0.026, 0.06, at=(sg * 0.1, 0.024, 0.03), c=BIB, s='skin', seg=10, rings=7)
            for y, z in ((0.1, -0.06), (0.14, -0.05), (0.175, -0.03)):
                m.tube([(sg * 0.075, y + 0.05, z - 0.045), (sg * 0.116, y, z + 0.01), (sg * 0.112, y - 0.03, z + 0.05)], 0.009, FUR_D, 'skin', seg=5, smooth=2)
        m.ring(0.062, 0.014, at=(0, 0.288, 0.008), c='petrol', s='gloss', seg=18, tseg=7)
        m.ball(0.02, at=(0, 0.268, 0.07), c='brass', s='metal', seg=10, rings=8)
    with m.part('tail', (0.02, 0.05, -0.16), 22):
        m.tube([(0.0, 0.05, -0.16), (0.12, 0.034, -0.2), (0.22, 0.05, -0.12), (0.235, 0.12, -0.04), (0.2, 0.17, -0.03)], [0.036, 0.034, 0.032, 0.03, 0.022], FUR, 'skin', seg=9, smooth=4)
        m.ball(0.03, 0.034, 0.03, at=(0.196, 0.18, -0.03), c=BIB, s='skin', seg=9, rings=7)
    with m.part('head', (0, 0.3, 0), 16):
        m.ball(0.112, 0.096, 0.1, at=(0, 0.375, 0.01), c=FUR, s='skin', seg=20, rings=14)
        _ears(m, 0.062, 0.435, 0.0)
        _face(m, 0.375, 0.02)
    return m


@item
def cat_nap():
    """Curled up, tail over her nose."""
    m = model('cat_nap')
    with m.part('body', (0, 0, 0), 26):
        m.ball(0.2, 0.1, 0.155, at=(-0.02, 0.085, -0.02), c=FUR, s='skin', seg=20, rings=12)
        for x in (-0.13, -0.075, -0.02):
            f = math.sqrt(1 - ((x + 0.02) / 0.2) ** 2)
            m.tube([(x, 0.085 + 0.1 * f * C(a), -0.02 + 0.155 * f * Si(a)) for a in range(-55, 56, 22)], 0.0085, FUR_D, 'skin', seg=5, smooth=2)
        with m.at(0.13, 0.095, 0.05, r=(0, 24, -14)):
            m.ball(0.106, 0.088, 0.096, at=(0, 0, 0), c=FUR, s='skin', seg=18, rings=12)
            _ears(m, 0.06, 0.055, -0.01)
            _face(m, 0.0, 0.01, asleep=True)
        m.tube([(-0.2, 0.05, -0.04), (-0.2, 0.045, 0.1), (-0.08, 0.045, 0.17), (0.04, 0.045, 0.165)], [0.034, 0.036, 0.033, 0.024], FUR, 'skin', seg=9, smooth=4)
        m.ball(0.032, 0.028, 0.028, at=(0.06, 0.045, 0.162), c=BIB, s='skin', seg=9, rings=7)
    return m


@item
def cup_left():
    """A mug somebody forgot. Still warm, so it is yours."""
    m = model('cup_left')
    m.lathe([(0, 0), (0.1, 0), (0.17, 0.018), (0.176, 0.03), (0.16, 0.026), (0, 0.02)], c='chalk', s='gloss', seg=22)
    m.lathe([(0, 0.02), (0.07, 0.02), (0.088, 0.04), (0.105, 0.2), (0.105, 0.2), (0.094, 0.2), (0.086, 0.15), (0, 0.15)], c='tomato', s='gloss', seg=20)
    m.cyl(0.092, 0.02, at=(0, 0.158, 0), c='coffee', s='gloss', seg=20, b=0.002)
    m.tube([(0.095, 0.165, 0), (0.17, 0.16, 0), (0.165, 0.08, 0), (0.086, 0.065, 0)], 0.017, 'tomato', 'gloss', seg=7, smooth=4)
    return m
