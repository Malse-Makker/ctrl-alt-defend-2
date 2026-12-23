"""Colleagues. One parametric figure (`person`) plus what makes each of them recognisable from the
other side of the room: one loud colour, one silhouette, one thing they carry.

Parts and how they move (see render/shaders/puppet): body bobs, head nods, arms and legs swing.
"""
import math

from kit import Model, mix

BODY, HEAD, ARML, ARMR, LEGL, LEGR, CARRY, BOX = 1, 2, 3, 4, 5, 6, 7, 8
HIP, NECK, SHO = 0.40, 0.80, 0.735


def shoe(m, x, c):
    if c == 'skates':
        # boots on eight wheels
        m.ball(0.062, 0.05, 0.105, at=(x, 0.1, 0.035), c='chalk', s='gloss', seg=10, rings=6)
        m.cyl(0.056, 0.08, at=(x, 0.1, 0.0), c='chalk', s='gloss', seg=10)
        m.box(0.09, 0.02, 0.22, at=(x, 0.055, 0.03), c='chrome', s='metal', b=0.005)
        for sx in (-0.042, 0.042):
            for z in (-0.05, 0.11):
                m.cyl(0.034, 0.03, at=(x + sx - 0.015, 0.034, z), c='mustard', seg=10, r=(0, 0, -90))
        return
    if c == 'slippers':
        m.ball(0.082, 0.055, 0.125, at=(x, 0.05, 0.045), c='pink', s='fabric', seg=12, rings=7)
        for sx in (-1, 1):
            m.ball(0.018, 0.05, 0.014, at=(x + sx * 0.028, 0.115, 0.03), c='pink', s='fabric', seg=7, rings=6, r=(-34, 0, sx * -10))
            m.ball(0.009, at=(x + sx * 0.026, 0.085, 0.145), c='ink', seg=6, rings=5)
        m.ball(0.014, at=(x, 0.066, 0.168), c='tomato', seg=7, rings=5)
        return
    if c == 'boots':
        m.ball(0.07, 0.058, 0.115, at=(x, 0.052, 0.035), c='leather', s='matte', seg=10, rings=6)
        m.ball(0.068, 0.054, 0.06, at=(x, 0.052, 0.098), c='steel', s='metal', seg=10, rings=6)
        m.cyl(0.062, 0.1, at=(x, 0.04, 0.0), c='leather', s='matte', seg=10)
        m.box(0.13, 0.03, 0.22, at=(x, 0, 0.035), c='ink', s='matte', b=0.01)
        return
    m.ball(0.062, 0.05, 0.105, at=(x, 0.045, 0.035), c=c, s='gloss', seg=10, rings=6)
    m.box(0.115, 0.025, 0.2, at=(x, 0, 0.035), c='ink', s='matte', b=0.01)


def person(name, *, skin='skin1', hair='h_brown', hairdo='short', top='mustard', shirt='chalk', tie=None, legs='slate',
           shoes='leather', jacket=True, wide=1.0, tall=1.0, skirt=None, glasses=None, beard=None, tache=None, lapel=None,
           arms='swing', sleeve=None, belly=0.0, collar=True, brow=None, flare=1.0, extra=None, headscale=1.0):
    """arms: 'swing' (walk), 'carry' (both hands in front), 'left'/'right' (that one is held up in front),
    'up' (both hands over the head). shoes: a colour, or 'skates', 'slippers' or 'boots'."""
    m = Model(name)
    w = wide
    sl = sleeve or top
    brow = brow or hair
    # legs, flared trousers
    for side, part, anim in ((-1, 'legL', LEGL), (1, 'legR', LEGR)):
        x = side * 0.082 * w
        with m.part(part, (x, HIP * tall, 0), anim):
            h = HIP * tall
            if skirt:
                m.cyl(0.042, h - 0.1, at=(x, 0.08, 0), c=legs, s='skin', seg=8)
            else:
                m.lathe([(0, 0.05), (0.085 * flare, 0.05), (0.085 * flare, 0.05), (0.09 * flare, 0.062), (0.064, h * 0.52), (0.078, h + 0.02), (0, h + 0.05)],
                        at=(x, 0, 0), c=legs, s='fabric', seg=12, sq=(1, 1.05))
            shoe(m, x, shoes)
    with m.part('body', (0, HIP * tall, 0), BODY):
        y0 = HIP * tall
        if skirt:
            m.lathe([(0, y0 - 0.16), (0.2 * w, y0 - 0.17), (0.2 * w, y0 - 0.17), (0.17 * w, y0), (0.135 * w, y0 + 0.14)], c=skirt, s='fabric', seg=18, sq=(1, 0.8))
        hem = y0 - (0.07 if jacket else 0.0)
        bw = belly
        m.lathe([(0, hem + 0.012), (0.158 * w, hem), (0.158 * w, hem), (0.166 * w + bw * 0.5, hem + 0.03), (0.146 * w + bw, y0 + 0.13), (0.168 * w + bw * 0.4, y0 + 0.27),
                 (0.17 * w, y0 + 0.325), (0.135 * w, y0 + 0.375), (0.062, y0 + 0.405), (0, y0 + 0.41)],
                c=top, s='fabric', seg=20, sq=(1, 0.74))
        front = 0.74 * 0.166 * w + bw * 0.74
        if jacket and lapel is not False:
            lc = lapel or mix(top, 'ink', 0.22)
            # shirt front with wide seventies lapels
            m.slab([(-0.055, 0), (0, -0.2), (0.055, 0)], 0.02, at=(0, y0 + 0.365, front - 0.052), c=shirt, s='paper', r=(100, 0, 0), b=0.004)
            for sx in (-1, 1):
                m.slab([(0, 0), (sx * 0.075, 0.03), (sx * 0.1, -0.055), (sx * 0.005, -0.21)], 0.018, at=(sx * 0.028, y0 + 0.36, front - 0.043), c=lc, s='fabric', r=(98, 0, 0), b=0.004)
            m.ball(0.012, at=(0, y0 + 0.1, front + 0.006 + bw * 0.2), c='brass', s='metal', seg=8, rings=4)
        if tie:
            with m.at(0, y0 + 0.355, front - 0.022, r=(8, 0, 0)):
                m.slab([(-0.02, 0), (0.02, 0), (0.042, -0.17), (0, -0.215), (-0.042, -0.17)], 0.014, c=tie, s='fabric', r=(90, 0, 0), b=0.003)
                m.box(0.045, 0.036, 0.03, at=(0, -0.012, 0.004), c=tie, s='fabric', b=0.01)
        if collar:
            for sx in (-1, 1):
                m.slab([(0, 0), (sx * 0.085, 0.012), (sx * 0.062, -0.062)], 0.014, at=(sx * 0.004, y0 + 0.4, 0.052), c=shirt, s='paper', r=(60, 0, 0), b=0.003)
    # arms
    hy = y0 + 0.335
    for side, part, anim in ((-1, 'armL', ARML), (1, 'armR', ARMR)):
        up = arms in ('carry', 'up') or (arms == 'left' and side < 0) or (arms == 'right' and side > 0)
        x = side * 0.186 * w
        with m.part(part, (x, hy, 0), CARRY if up else anim):
            if arms == 'up':
                pts = [(x, hy, 0), (x + side * 0.1, hy + 0.13, 0.02), (x + side * 0.1, hy + 0.42, 0.04)]
            elif up:
                pts = [(x, hy, 0), (x + side * 0.045, hy - 0.13, 0.03), (x - side * 0.02, hy - 0.17, 0.2)]
            else:
                pts = [(x, hy, 0), (x + side * 0.03, hy - 0.14, 0.0), (x + side * 0.035, hy - 0.275, 0.035)]
            m.tube(pts, [0.058, 0.05, 0.047], sl, 'fabric', seg=10, smooth=3)
            e = pts[-1]
            m.ball(0.043, 0.047, 0.043, at=(e[0], e[1] - (0 if up else 0.035), e[2] + (0.035 if up else 0.004)), c=skin, s='skin', seg=10, rings=6)
    # head
    hc = y0 + 0.6
    with m.part('head', (0, y0 + 0.4, 0), HEAD):
        with m.at(0, hc, 0.005, s=headscale):
            m.cyl(0.058, 0.12, at=(0, -0.24, -0.005), c=skin, s='skin', seg=10)
            m.lathe([(0, -0.2), (0.09, -0.185), (0.15, -0.12), (0.182, 0.0), (0.178, 0.09), (0.13, 0.175), (0.06, 0.208), (0, 0.214)], c=skin, s='skin', seg=20, sq=(1, 0.98))
            for sx in (-1, 1):
                m.ball(0.03, 0.045, 0.022, at=(sx * 0.183, -0.015, -0.005), c=skin, s='skin', seg=8, rings=6)
                m.ball(0.0225, 0.033, 0.014, at=(sx * 0.068, 0.005, 0.17), c='ink', s='gloss', seg=8, rings=6)
                m.box(0.075, 0.018, 0.02, at=(sx * 0.07, 0.06, 0.163), c=brow, s='matte', b=0.006, r=(0, sx * 14, -sx * 5))
            m.ball(0.032, 0.036, 0.042, at=(0, -0.045, 0.185), c=mix(skin, 'tomato', 0.12), s='skin', seg=10, rings=6)
            hairstyle(m, hairdo, hair)
            if tache:
                m.tube([(-0.075, -0.1, 0.155), (-0.035, -0.078, 0.188), (0, -0.084, 0.194), (0.035, -0.078, 0.188), (0.075, -0.1, 0.155)], [0.008, 0.022, 0.02, 0.022, 0.008], tache, 'matte', seg=6, smooth=2)
            if beard:
                m.ball(0.186, 0.2, 0.184, at=(0, -0.012, 0.006), c=beard, s='matte', seg=18, rings=5, cut=(118, 180), r=(-22, 0, 0))
                m.box(0.05, 0.014, 0.02, at=(0, -0.118, 0.165), c=mix(skin, 'tomato_d', 0.6), s='matte', b=0.006)
            elif not tache:
                m.box(0.055, 0.012, 0.014, at=(0, -0.112, 0.158), c=mix(skin, 'tomato_d', 0.65), s='matte', b=0.005)
            if glasses:
                for sx in (-1, 1):
                    m.ring(0.056, 0.011, at=(sx * 0.072, 0.004, 0.183), c=glasses, s='gloss', seg=16, tseg=6, r=(90, 0, 0), sq=(1.08, 0.95))
                    m.tube([(sx * 0.128, 0.01, 0.17), (sx * 0.186, 0.01, 0.02)], 0.009, glasses, 'gloss', seg=5, caps=False)
                m.tube([(-0.018, 0.01, 0.187), (0.018, 0.01, 0.187)], 0.009, glasses, 'gloss', seg=5, caps=False)
    if extra:
        extra(m, dict(y0=y0, hy=hy, hc=hc, front=front, skin=skin))
    return m


def hairstyle(m, kind, c):
    s = 'matte'
    if kind == 'short':
        m.ball(0.202, 0.244, 0.196, at=(0, 0.012, -0.006), c=c, s=s, seg=20, rings=8, cut=(0, 84), r=(-30, 0, 0))
        m.pad(0.25, 0.075, 0.1, at=(0.02, 0.15, 0.09), c=c, s=s, b=0.035, r=(18, 0, -10), n=2)
        for sx in (-1, 1):
            m.box(0.018, 0.1, 0.05, at=(sx * 0.181, -0.06, 0.055), c=c, s=s, b=0.006)
    elif kind == 'mop':
        m.ball(0.211, 0.251, 0.205, at=(0, 0.015, -0.006), c=c, s=s, seg=20, rings=8, cut=(0, 92), r=(-24, 0, 0))
        for i, (x, y, z, k) in enumerate([(-0.1, 0.15, 0.12, 0.07), (0, 0.17, 0.145, 0.075), (0.1, 0.14, 0.12, 0.07), (-0.05, 0.22, 0.03, 0.08), (0.07, 0.225, -0.02, 0.08), (0.155, 0.09, 0.07, 0.055), (-0.155, 0.09, 0.07, 0.055)]):
            m.ball(k, k * 0.8, k, at=(x, y, z), c=c, s=s, seg=8, rings=6)
    elif kind == 'swept':
        m.ball(0.202, 0.241, 0.2, at=(0, 0.014, -0.012), c=c, s=s, seg=20, rings=8, cut=(0, 86), r=(-34, 0, 0))
        for x in (-0.09, -0.03, 0.03, 0.09):
            m.tube([(x, 0.15, 0.12), (x * 1.1, 0.23, 0.0), (x * 1.2, 0.2, -0.17), (x * 1.3, 0.16, -0.27)], [0.03, 0.045, 0.04, 0.008], c, s, seg=6, smooth=2)
    elif kind == 'cap':
        # what sticks out from under a hat
        for sx in (-1, 1):
            m.ball(0.04, 0.09, 0.1, at=(sx * 0.168, 0.0, -0.05), c=c, s=s, seg=10, rings=6)
        m.ball(0.165, 0.11, 0.07, at=(0, -0.03, -0.145), c=c, s=s, seg=12, rings=6)
    elif kind == 'bald':
        for sx in (-1, 1):
            m.ball(0.05, 0.085, 0.12, at=(sx * 0.158, 0.0, -0.05), c=c, s=s, seg=10, rings=6)
        m.ball(0.15, 0.08, 0.06, at=(0, -0.02, -0.15), c=c, s=s, seg=12, rings=6)
    elif kind == 'big':
        m.ball(0.275, 0.265, 0.22, at=(0, 0.06, -0.09), c=c, s=s, seg=18, rings=12)
        for a in range(0, 360, 40):
            x, z = math.cos(math.radians(a)) * 0.21, math.sin(math.radians(a)) * 0.17 - 0.07
            if z < 0.05:
                m.ball(0.105, at=(x, 0.02 + 0.08 * math.sin(a * 3), z), c=c, s=s, seg=8, rings=6)
        m.ball(0.18, 0.08, 0.08, at=(0, 0.19, 0.075), c=c, s=s, seg=12, rings=6)
    elif kind == 'bob':
        m.ball(0.216, 0.251, 0.21, at=(0, 0.012, -0.01), c=c, s=s, seg=20, rings=8, cut=(0, 90), r=(-20, 0, 0))
        m.lathe([(0.205, 0.03), (0.222, -0.06), (0.215, -0.16), (0.19, -0.175)], c=c, s=s, seg=20, arc=(150, 390), sq=(1, 0.98))
        m.lathe([(0.17, -0.17), (0.2, -0.1), (0.195, 0.03)], c=c, s=s, seg=20, arc=(150, 390), sq=(1, 0.98))
        m.pad(0.3, 0.075, 0.08, at=(0, 0.1, 0.13), c=c, s=s, b=0.03, r=(12, 0, 0), n=2)
    elif kind == 'bun':
        m.ball(0.206, 0.244, 0.198, at=(0, 0.012, -0.008), c=c, s=s, seg=20, rings=8, cut=(0, 88), r=(-32, 0, 0))
        m.ball(0.095, 0.085, 0.095, at=(0, 0.25, -0.05), c=c, s=s, seg=12, rings=8)
    elif kind == 'slick':
        m.ball(0.203, 0.242, 0.2, at=(0, 0.012, -0.012), c=c, s='gloss', seg=20, rings=8, cut=(0, 86), r=(-33, 0, 0))
        for sx in (-1, 1):
            m.ball(0.03, 0.075, 0.075, at=(sx * 0.178, -0.02, -0.035), c=c, s='gloss', seg=8, rings=6)
    elif kind == 'pomp':
        m.ball(0.203, 0.242, 0.2, at=(0, 0.012, -0.012), c=c, s='gloss', seg=20, rings=8, cut=(0, 86), r=(-33, 0, 0))
        m.pad(0.27, 0.15, 0.24, at=(0, 0.13, 0.045), c=c, s='gloss', b=0.07, r=(-14, 0, 0), n=3)
    elif kind == 'none':
        pass


# ------------------------------------------------------------------ the everyday ones
def intern():
    def ex(m, k):
        y0, f = k['y0'], k['front']
        with m.part('body', (0, HIP, 0), BODY):
            # lanyard with a visitor badge that is far too large
            for sx in (-1, 1):
                m.tube([(sx * 0.07, y0 + 0.39, 0.03), (sx * 0.05, y0 + 0.28, f + 0.012), (0, y0 + 0.17, f + 0.022)], 0.008, 'tomato', 'fabric', seg=5, caps=False)
            m.box(0.12, 0.15, 0.014, at=(0, y0 + 0.03, f + 0.02), c='chalk', s='gloss', b=0.006, r=(-4, 0, 3))
            m.box(0.122, 0.045, 0.016, at=(-0.006, y0 + 0.135, f + 0.012), c='tomato', s='gloss', b=0.005, r=(-4, 0, 3))
            # backpack
            m.pad(0.25, 0.3, 0.13, at=(0, y0 + 0.05, -f - 0.05), c='petrol', s='fabric', b=0.05, n=2)
            m.pad(0.18, 0.12, 0.05, at=(0, y0 + 0.08, -f - 0.12), c='petrol_d', s='fabric', b=0.02, n=2)
    return person('intern', skin='skin1', hair='h_brown', hairdo='mop', top='mustard', legs='walnut', shoes='chalk', jacket=False, wide=0.92, extra=ex, collar=True)


# hands: carried things hang on a part called 'box' that moves with both arms
def held(m, k, x=0.0, show=''):
    return m.part('box' + show, (x, k['hy'], 0), CARRY, show)


def on_body(m):
    return m.part('body', (0, HIP, 0), BODY)


def on_head(m, k):
    return m.part('head', (0, k['y0'] + 0.4, 0), HEAD)


def band(m, k, y, h, c, r=0.176, s='fabric'):
    """A strip round the chest."""
    y0 = k['y0']
    m.lathe([(r * 0.9, y0 + y), (r, y0 + y), (r, y0 + y + h), (r * 0.9, y0 + y + h)], c=c, s=s, seg=20, sq=(1, 0.78))


def newhire():
    def ex(m, k):
        y0, hy, f = k['y0'], k['hy'], k['front']
        with on_body(m):
            # HELLO, and room for a name
            m.box(0.11, 0.08, 0.012, at=(-0.085, y0 + 0.19, f - 0.012), c='tomato', s='paper', b=0.004, r=(-8, 0, 5))
            m.box(0.095, 0.042, 0.014, at=(-0.087, y0 + 0.2, f - 0.01), c='chalk', s='paper', b=0.003, r=(-8, 0, 5))
        with m.part('armL', (-0.19, hy, 0), ARML):
            # the price is still on the sleeve
            m.tube([(-0.25, hy - 0.16, 0.03), (-0.29, hy - 0.2, 0.05)], 0.004, 'ink', 'fabric', seg=4)
            m.box(0.05, 0.075, 0.008, at=(-0.3, hy - 0.28, 0.055), c='chalk', s='paper', b=0.002, r=(0, -20, 10))
        with m.part('armR', (0.19, hy, 0), CARRY):
            # a balloon from the whole team
            m.tube([(0.17, hy - 0.16, 0.24), (0.2, hy + 0.12, 0.2), (0.27, hy + 0.42, 0.1)], 0.005, 'chalk', 'fabric', seg=4, smooth=3)
            m.ball(0.13, 0.155, 0.13, at=(0.27, hy + 0.58, 0.1), c='mustard', s='gloss', seg=18, rings=12)
            m.cyl(0.02, 0.025, at=(0.27, hy + 0.408, 0.1), c='mustard', s='gloss', seg=8, top=0.008)
            m.text('HI', 0.13, at=(0.27, hy + 0.54, 0.231), c='tomato', depth=0.006)
    return person('newhire', skin='skin3', hair='h_black', hairdo='short', top='petrol', lapel='petrol_d', tie='mustard', legs='petrol_d', shoes='ink', arms='right', wide=1.06, extra=ex)


def courier():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_head(m, k):
            m.ball(0.215, 0.21, 0.225, at=(0, hc + 0.045, -0.012), c='chalk', s='gloss', seg=20, rings=9, cut=(0, 92), r=(-10, 0, 0))
            for x in (-0.09, 0, 0.09):
                m.box(0.022, 0.02, 0.27, at=(x, hc + 0.225 - abs(x) * 0.42, -0.02), c='tomato', b=0.006, r=(4, 0, -x * 220))
            m.tube([(-0.185, hc + 0.0, 0.02), (-0.13, hc - 0.15, 0.09), (0, hc - 0.195, 0.11), (0.13, hc - 0.15, 0.09), (0.185, hc + 0.0, 0.02)], 0.011, 'ink', 'fabric', seg=5, smooth=3)
        with on_body(m):
            band(m, k, 0.15, 0.06, 'chalk')
            m.tube([(-0.13, y0 + 0.37, 0.04), (0.02, y0 + 0.22, f + 0.006), (0.17, y0 + 0.02, 0.07)], 0.018, 'ink', 'fabric', seg=6, smooth=3, flat=0.5)
            # the bag, and it is not empty
            m.pad(0.34, 0.27, 0.17, at=(0.02, y0 + 0.04, -f - 0.075), c='petrol', s='fabric', b=0.045, n=2, r=(0, 0, 8))
            m.pad(0.35, 0.13, 0.05, at=(0.0, y0 + 0.17, -f - 0.155), c='petrol_d', s='fabric', b=0.02, n=2, r=(0, 0, 8))
            m.tube([(-0.09, y0 + 0.24, -f - 0.07), (-0.13, y0 + 0.42, -f - 0.1)], 0.035, 'cork', 'paper', seg=9)
        for sx, part, anim in ((-1, 'legL', LEGL), (1, 'legR', LEGR)):
            with m.part(part, (sx * 0.075, HIP, 0), anim):
                m.ball(0.052, 0.055, 0.04, at=(sx * 0.075, 0.25, 0.05), c='mustard', s='gloss', seg=10, rings=6)
        with m.part('armR', (0.17, hy, 0), CARRY):
            m.box(0.2, 0.13, 0.15, at=(0.15, hy - 0.2, 0.31), c='oak', s='paper', b=0.008, r=(0, -12, 0))
            m.box(0.05, 0.133, 0.153, at=(0.15, hy - 0.2015, 0.31), c='cork', s='gloss', b=0.003, r=(0, -12, 0))
    return person('courier', skin='skin4', hair='h_black', hairdo='cap', top='tomato', legs='skin4', shoes='skates', jacket=False, arms='right', wide=0.9, tall=1.04, skirt=None, extra=ex, flare=0.72)


def longcoat():
    T = 1.72

    def ex(m, k):
        y0, hc, hy = k['y0'], k['hc'], k['hy']
        with m.part('body', (0, 0.4, 0), BODY):
            # one coat, two people
            m.lathe([(0.12, 0.13), (0.25, 0.1), (0.262, 0.1), (0.262, 0.115), (0.225, 0.42), (0.232, 0.6), (0.205, y0 + 0.02), (0.196, y0 + 0.2), (0.19, y0 + 0.33), (0.13, y0 + 0.4), (0.07, y0 + 0.42)], c='cork', s='fabric', seg=24, sq=(1, 0.82))
            m.box(0.05, 0.86, 0.02, at=(0.028, 0.14, 0.196), c=mix('cork', 'walnut_d', 0.25), s='fabric', b=0.006, r=(-2, 0, 0))
            for y in (0.2, 0.35, 0.86, 0.98):
                m.cyl(0.02, 0.012, at=(-0.03, y, 0.195), c='walnut_d', seg=10, r=(90, 0, 0))
            # somebody is looking out between the buttons
            m.ball(0.1, 0.075, 0.03, at=(0, 0.6, 0.182), c='ink', s='matte', seg=18, rings=8)
            for sx in (-1, 1):
                m.ball(0.031, 0.036, 0.016, at=(sx * 0.038, 0.61, 0.2), c='chalk', s='gloss', seg=12, rings=8)
                m.ball(0.015, 0.019, 0.01, at=(sx * 0.038 + 0.006, 0.608, 0.214), c='ink', s='gloss', seg=8, rings=6)
                # and holding it shut
                m.ball(0.045, 0.036, 0.034, at=(sx * 0.055, 0.51, 0.205), c='skin1', s='skin', seg=9, rings=6, r=(0, 0, sx * 24))
                # the collar is up
                m.slab([(0, 0), (sx * 0.15, -0.02), (sx * 0.13, 0.12), (sx * 0.03, 0.08)], 0.02, at=(sx * 0.03, y0 + 0.34, 0.12), c='cork', s='fabric', r=(-76, sx * 26, 0), b=0.006)
            m.ring(0.222, 0.02, at=(0, 0.44, 0), c='walnut', s='fabric', seg=24, tseg=6, sq=(1, 0.82))
            m.box(0.07, 0.06, 0.02, at=(0.02, 0.41, 0.19), c='brass', s='metal', b=0.006)
        with on_head(m, k):
            m.lathe([(0, 0.1), (0.25, 0.095), (0.268, 0.11), (0.25, 0.12), (0.2, 0.13), (0.195, 0.24), (0.17, 0.29), (0.09, 0.275), (0, 0.27)], at=(0, hc + 0.0, -0.04), c='walnut_d', s='fabric', seg=22, r=(-10, 0, 0))
            m.ring(0.2, 0.017, at=(0, hc + 0.142, -0.066), c='tomato', s='fabric', seg=22, tseg=6, r=(-10, 0, 0))
            # stuck on, and not quite straight
            m.tube([(-0.115, hc - 0.115, 0.15), (-0.05, hc - 0.08, 0.19), (0, hc - 0.09, 0.197), (0.05, hc - 0.075, 0.19), (0.115, hc - 0.09, 0.15)], [0.01, 0.034, 0.024, 0.034, 0.01], 'ink', 'matte', seg=6, smooth=2)
    return person('longcoat', skin='skin2', hair='h_brown', hairdo='cap', top='cork', legs='walnut', shoes='chalk', wide=0.95, tall=T, sleeve='cork', collar=False, jacket=False, extra=ex)


def sleepyhead():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_body(m):
            for i in range(-2, 3):
                m.box(0.012, 0.34, 0.012, at=(i * 0.055, y0 - 0.03, f - 0.004 - abs(i) * 0.013), c='chalk', s='fabric', b=0.003, r=(-3, 0, 0))
            for i in range(3):
                m.ball(0.014, at=(0.0, y0 + 0.05 + i * 0.09, f + 0.006), c='mustard', seg=8, rings=5)
            m.slab([(-0.02, 0), (0.02, 0), (0.036, 0.13), (0, 0.17), (-0.036, 0.13)], 0.012, at=(0.03, y0 + 0.32, f + 0.004), c='tomato', s='fabric', r=(88, 0, -14), b=0.003)
        with on_head(m, k):
            # straight off the night train
            m.tube([(-0.1, hc - 0.21, 0.15), (-0.19, hc - 0.2, 0.05), (-0.17, hc - 0.19, -0.1), (0, hc - 0.18, -0.17), (0.17, hc - 0.19, -0.1), (0.19, hc - 0.2, 0.05), (0.1, hc - 0.21, 0.15)], 0.062, 'plum', 'fabric', seg=10, smooth=3)
        with m.part('asleep', (0, y0 + 0.4, 0), HEAD, 'a==0'):
            m.pad(0.33, 0.12, 0.05, at=(0, hc - 0.045, 0.158), c='navy', s='fabric', b=0.04, n=3)
            for sx in (-1, 1):
                m.tube([(sx * 0.115, hc + 0.02, 0.195), (sx * 0.075, hc - 0.008, 0.212), (sx * 0.035, hc + 0.02, 0.208)], 0.007, 'chalk', 'matte', seg=5, smooth=3)
                m.tube([(sx * 0.165, hc + 0.015, 0.12), (sx * 0.2, hc + 0.02, -0.02), (sx * 0.12, hc + 0.03, -0.17)], 0.012, 'navy', 'fabric', seg=5, smooth=3)
        with m.part('awake', (0, y0 + 0.4, 0), HEAD, 'a>=1'):
            m.pad(0.3, 0.1, 0.05, at=(0, hc + 0.12, 0.155), c='navy', s='fabric', b=0.035, n=3, r=(-30, 0, 9))
            for sx in (-1, 1):
                m.ball(0.052, 0.06, 0.026, at=(sx * 0.07, hc + 0.005, 0.168), c='chalk', s='gloss', seg=12, rings=8)
                m.ball(0.018, 0.022, 0.012, at=(sx * 0.066, hc + 0.004, 0.19), c='ink', s='gloss', seg=8, rings=6)
            m.ball(0.045, 0.05, 0.03, at=(0, hc - 0.115, 0.152), c='tomato_d', s='gloss', seg=12, rings=8)
            for i, x in enumerate((-0.12, -0.05, 0.03, 0.11)):
                m.tube([(x, hc + 0.18, -0.02), (x * 1.6, hc + 0.36 + 0.03 * (i % 2), -0.05)], [0.05, 0.004], 'h_brown', 'matte', seg=6)
        with m.part('armL', (-0.186, hy, 0), CARRY):
            # the alarm went off an hour ago
            with m.at(-0.17, hy - 0.2, 0.3):
                m.cyl(0.095, 0.06, at=(0, 0, -0.03), c='tomato', s='gloss', seg=20, r=(90, 0, 0))
                m.cyl(0.08, 0.006, at=(0, 0, 0.03), c='chalk', s='paper', seg=18, r=(90, 0, 0))
                m.box(0.01, 0.055, 0.004, at=(0, 0.0, 0.037), c='ink', s='matte', b=0.001)
                m.box(0.04, 0.01, 0.004, at=(0.018, -0.005, 0.037), c='ink', s='matte', b=0.001)
                for sx in (-1, 1):
                    m.ball(0.042, 0.036, 0.036, at=(sx * 0.058, 0.098, 0), c='brass', s='metal', seg=10, rings=6, r=(0, 0, sx * -30))
                    m.tube([(sx * 0.055, -0.075, 0), (sx * 0.08, -0.125, 0)], 0.01, 'brass', 'metal', seg=6)
                m.tube([(-0.04, 0.13, 0), (0, 0.16, 0), (0.04, 0.13, 0)], 0.009, 'brass', 'metal', seg=6, smooth=3)
    return person('sleepyhead', skin='skin1', hair='h_brown', hairdo='short', top='sky', legs='sky', shoes='slippers', jacket=False, arms='left', wide=1.02, extra=ex, flare=1.1)


def safety():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_body(m):
            for y in (0.02, 0.14):
                band(m, k, y, 0.045, 'chalk', 0.215 - y * 0.05, 'metal')
            for sx in (-1, 1):
                m.tube([(sx * 0.1, y0 + 0.2, f + 0.004), (sx * 0.115, y0 + 0.36, 0.055), (sx * 0.1, y0 + 0.2, -f - 0.004)], 0.026, 'chalk', 'metal', seg=6, smooth=3, flat=0.4)
            m.tube([(-0.05, y0 + 0.38, 0.09), (0, y0 + 0.27, f + 0.016), (0.05, y0 + 0.38, 0.09)], 0.007, 'ink', 'fabric', seg=5, smooth=3)
            m.ball(0.03, 0.022, 0.022, at=(0, y0 + 0.255, f + 0.022), c='tomato', seg=10, rings=6)
        with on_head(m, k):
            m.ball(0.218, 0.2, 0.226, at=(0, hc + 0.055, -0.005), c='mustard', s='gloss', seg=22, rings=9, cut=(0, 90))
            m.lathe([(0.0, 0.0), (0.24, -0.004), (0.262, 0.004), (0.24, 0.018), (0, 0.02)], at=(0, hc + 0.05, 0.02), c='mustard', s='gloss', seg=24, sq=(0.93, 1.05))
            for sx in (-1, 0, 1):
                m.tube([(sx * 0.055, hc + 0.2, 0.12), (sx * 0.055, hc + 0.252 - abs(sx) * 0.012, 0.0), (sx * 0.055, hc + 0.2, -0.13)], 0.015, 'mustard', 'gloss', seg=6, smooth=3)
            m.box(0.075, 0.06, 0.01, at=(0, hc + 0.1, 0.205), c='chalk', s='paper', b=0.003, r=(-20, 0, 0))
            for sx in (-1, 1):
                m.cyl(0.055, 0.045, at=(sx * 0.185, hc + 0.0, 0), c='tomato', seg=14, r=(0, 0, -sx * 90))
        with m.part('armL', (-0.2, hy, 0), CARRY):
            m.box(0.23, 0.3, 0.018, at=(-0.16, hy - 0.22, 0.28), c='walnut', s='wood', b=0.006, r=(-16, 10, 0))
            m.box(0.19, 0.24, 0.008, at=(-0.157, hy - 0.195, 0.288), c='chalk', s='paper', b=0.002, r=(-16, 10, 0))
            for i in range(4):
                m.box(0.024, 0.024, 0.008, at=(-0.22, hy - 0.02 - i * 0.05, 0.248 + i * 0.0145), c='tomato', s='matte', b=0.002, r=(-16, 10, 0))
                m.box(0.09, 0.01, 0.006, at=(-0.145, hy - 0.013 - i * 0.05, 0.26 + i * 0.0145), c='ink', s='matte', b=0.001, r=(-16, 10, 0))
        with m.part('armR', (0.2, hy, 0), CARRY):
            m.tube([(0.14, hy - 0.2, 0.25), (0.08, hy - 0.05, 0.31)], [0.016, 0.012], 'petrol', 'gloss', seg=6)
    return person('safety', skin='skin2', hair='h_red', hairdo='cap', top='orange', sleeve='cobalt', legs='cobalt', shoes='boots', tache='h_red', jacket=False, arms='carry', wide=1.22, belly=0.035, extra=ex)


def ficus():
    def plant(m, x, y, z, k=1.0):
        with m.at(x, y, z, s=k):
            m.lathe([(0, 0), (0.1, 0), (0.135, 0.19), (0.155, 0.19), (0.155, 0.235), (0.13, 0.235), (0.12, 0.21), (0, 0.21)], c='clay', s='matte', seg=20)
            m.cyl(0.125, 0.01, at=(0, 0.205, 0), c='soil', s='matte', seg=16)
            m.tube([(0, 0.2, 0), (0.02, 0.38, 0.0), (-0.01, 0.56, 0), (0.0, 0.74, 0)], [0.022, 0.018, 0.016, 0.01], 'walnut_d', 'wood', seg=7, smooth=2)
            m.tube([(0.02, 0.2, 0.02), (-0.03, 0.36, 0.01), (0.03, 0.52, 0.0)], 0.013, 'walnut_d', 'wood', seg=6, smooth=2)
            for i in range(46):
                a = math.radians(i * 137.5)
                t = (i + 0.5) / 46
                h = 0.36 + 0.62 * t
                r = 0.27 * math.sin(math.pi * (0.16 + 0.8 * t)) + 0.02
                x_, z_ = r * math.cos(a), r * math.sin(a)
                # a gap to look through
                if 0.6 < h < 0.72 and z_ > 0.06 and abs(x_) < 0.17:
                    continue
                m.ball(0.068, 0.012, 0.1, at=(x_, h, z_), c=('leaf', 'leaf_l', 'leaf_d', 'leaf')[i % 4], s='leaf', seg=8, rings=5, r=(28 + (i * 17) % 30, 90 - i * 137.5, 0))

    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with held(m, k, show='a>=1'):
            # there is nobody here
            plant(m, 0, hy - 0.36, 0.3, 1.12)
        with held(m, k, show='a==0'):
            # oh. Hello.
            plant(m, 0.02, hy - 0.42, 0.33, 0.66)
        with on_body(m):
            m.ring(0.085, 0.036, at=(0, y0 + 0.385, 0.005), c='leaf_d', s='fabric', seg=16, tseg=7)
        with on_head(m, k):
            for i, (x, z, a) in enumerate(((-0.08, 0.1, 30), (0.1, 0.02, -50), (0.0, -0.08, 100))):
                m.ball(0.04, 0.008, 0.07, at=(x, hc + 0.215 - 0.02 * i, z), c=('leaf_l', 'leaf')[i % 2], s='leaf', seg=8, rings=5, r=(-16, a, 0))
    return person('ficus', skin='skin3', hair='h_brown', hairdo='slick', top='leaf_d', legs='pine', shoes='ink', glasses='ink', jacket=False, arms='carry', wide=0.96, collar=False, extra=ex)


def baker():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_body(m):
            m.slab([(-0.1, 0), (0.1, 0), (0.16, 0.42), (-0.16, 0.42)], 0.014, at=(0, y0 + 0.27, f - 0.018), c='chalk', s='fabric', r=(95, 0, 0), b=0.004)
            for sx in (-1, 1):
                m.tube([(sx * 0.085, y0 + 0.27, f - 0.012), (sx * 0.075, y0 + 0.39, 0.03)], 0.011, 'chalk', 'fabric', seg=5)
                m.ball(0.03, 0.028, 0.008, at=(sx * 0.02, y0 + 0.16, f + 0.008), c='tomato', s='fabric', seg=8, rings=6)
            m.slab([(-0.046, 0), (0.046, 0), (0, -0.05)], 0.008, at=(0, y0 + 0.152, f + 0.014), c='tomato', s='fabric', r=(-90, 0, 0), b=0.001)
            m.pad(0.17, 0.08, 0.02, at=(0, y0 - 0.06, f + 0.032), c='chalk', s='fabric', b=0.01, n=2)
        with on_head(m, k):
            m.ball(0.216, 0.238, 0.212, at=(0, hc + 0.024, -0.014), c='tomato', s='fabric', seg=20, rings=8, cut=(0, 80), r=(-28, 0, 0))
            for i in range(9):
                a, h = i * 137.5, 0.1 + 0.012 * i
                r = math.sqrt(max(0, 0.23 ** 2 - (h + 0.02) ** 2))
                m.ball(0.017, at=(r * math.cos(math.radians(a)), hc + h, r * math.sin(math.radians(a)) - 0.035), c='chalk', s='fabric', seg=6, rings=5)
            for sx in (-1, 1):
                m.ball(0.036, 0.024, 0.012, at=(sx * 0.115, hc - 0.06, 0.148), c=mix('skin1', 'tomato', 0.4), s='skin', seg=9, rings=5)
        with held(m, k):
            for sx in (-1, 1):
                m.ball(0.068, 0.05, 0.075, at=(sx * 0.21, hy - 0.165, 0.27), c='mustard', s='fabric', seg=10, rings=7)
            m.box(0.42, 0.016, 0.28, at=(0, hy - 0.13, 0.35), c='steel', s='metal', b=0.004)
            for sx in (-1, 1):
                m.box(0.016, 0.034, 0.28, at=(sx * 0.206, hy - 0.13, 0.35), c='steel', s='metal', b=0.004)
            for sz in (-1, 1):
                m.box(0.42, 0.034, 0.016, at=(0, hy - 0.13, 0.35 + sz * 0.134), c='steel', s='metal', b=0.004)
            for i in range(4):
                for j in range(2):
                    x, z = -0.145 + i * 0.097, 0.29 + j * 0.115
                    y = hy - 0.108
                    m.cyl(0.044, 0.022, at=(x, y, z), c='oak', s='matte', seg=12, b=0.008)
                    for q in range(3):
                        m.ball(0.009, at=(x + 0.02 * math.cos(q * 2.1 + i), y + 0.024, z + 0.02 * math.sin(q * 2.1 + i)), c='coffee', seg=5, rings=4)
    return person('baker', skin='skin1', hair='h_white', hairdo='bun', top='pink', lapel=False, shirt='chalk', legs='skin1', shoes='tomato', skirt='pink', glasses='tomato', arms='carry', wide=1.14, belly=0.02, extra=ex)


def carton(m, x, y, z, w, h, d, c='cork', r=0, label='chalk'):
    with m.at(x, y, z, r=(0, r, 0)):
        m.box(w, h, d, c=c, s='paper', b=0.01)
        m.box(w + 0.024, 0.05, d + 0.024, at=(0, h - 0.035, 0), c=mix(c, 'chalk', 0.22), s='paper', b=0.008)
        m.box(0.13, 0.036, 0.006, at=(0, h * 0.62, d / 2 + 0.003), c='ink', s='matte', b=0.004)
        m.box(0.17, 0.075, 0.005, at=(0, h * 0.18, d / 2 + 0.002), c=label, s='paper', b=0.002)


def archivist():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with held(m, k, show='a>=1'):
            # 1974 to 1981, and something that ticks
            carton(m, 0, hy - 0.36, 0.34, 0.5, 0.3, 0.33)
            m.text('1974', 0.075, at=(0, hy - 0.296, 0.512), c='tomato_d')
            carton(m, 0.02, hy - 0.055, 0.33, 0.42, 0.2, 0.28, 'oak', 7, 'mustard')
        with held(m, k, show='a==0'):
            for i, c in enumerate(('mustard', 'pink')):
                m.box(0.24, 0.3, 0.014, at=(-0.05 + i * 0.05, hy - 0.25, 0.27 + i * 0.016), c=c, s='paper', b=0.003, r=(-12, 0, 8 - i * 14))
        with on_body(m):
            # a grey dust coat with pens
            m.lathe([(0.17, y0 - 0.18), (0.215, y0 - 0.19), (0.215, y0 - 0.19), (0.18, y0), (0.165, y0 + 0.1)], c='steel', s='fabric', seg=20, sq=(1, 0.8))
            m.box(0.075, 0.075, 0.014, at=(0.09, y0 + 0.17, f - 0.016), c=mix('steel', 'ink', 0.16), s='fabric', b=0.004, r=(-8, 0, 0))
            for i, c in enumerate(('tomato', 'petrol', 'mustard')):
                m.cyl(0.008, 0.06, at=(0.068 + i * 0.022, y0 + 0.215, f - 0.018), c=c, seg=6)
        with on_head(m, k):
            # the green shade that bookkeepers used to wear
            m.ring(0.196, 0.018, at=(0, hc + 0.085, -0.005), c='leaf_d', s='fabric', seg=22, tseg=6, r=(-6, 0, 0))
            m.lathe([(0.17, 0), (0.262, 0.0), (0.266, 0.006), (0.17, 0.01)], at=(0, hc + 0.092, 0.0), c='leaf_l', s='gloss', seg=16, arc=(28, 152), r=(-8, 0, 0))
    return person('archivist', skin='skin4', hair='h_grey', hairdo='bald', top='steel', lapel=mix('steel', 'ink', 0.2), shirt='bone', tie='walnut_d', legs='slate', shoes='walnut_d', brow='h_grey', glasses='ink', arms='carry', wide=1.12, extra=ex, flare=0.95)


def oldhand():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_body(m):
            for i in range(3):
                m.ball(0.015, at=(0, y0 + 0.02 + i * 0.085, f + 0.016), c='walnut_d', seg=8, rings=5)
            for sx in (-1, 1):
                m.box(0.09, 0.08, 0.02, at=(sx * 0.1, y0 - 0.02, f - 0.006), c='mustard_d', s='fabric', b=0.008)
        for sx, part in ((-1, 'armL'), (1, 'armR')):
            with m.part(part, (sx * 0.19, hy, 0), CARRY):
                m.ball(0.04, 0.05, 0.03, at=(sx * 0.255, hy - 0.155, 0.0), c='leather', s='fabric', seg=9, rings=6)
        with held(m, k):
            # yesterday's, but he has not finished it yet
            for sx in (-1, 1):
                a = (sx * 0.005, hy - 0.33, 0.4)
                b = (sx * 0.3, hy - 0.33, 0.33)
                c = (sx * 0.3, hy + 0.02, 0.27)
                d = (sx * 0.005, hy + 0.02, 0.34)
                q = (a, b, c, d) if sx > 0 else (b, a, d, c)
                m.quad(*q, c='paper', s='paper', two=True)
                for i in range(6):
                    t = 0.14 + i * 0.12
                    y = hy + 0.02 - 0.35 * t
                    z = 0.27 + 0.03 + 0.06 * t + 0.01
                    m.box(0.2 if i else 0.24, 0.026 if i == 0 else 0.01, 0.004, at=(sx * 0.155, y - 0.01, z + 0.002), c='ink', s='matte', b=0.001, r=(10, sx * 13, 0))
            m.box(0.11, 0.09, 0.004, at=(-0.17, hy - 0.26, 0.372), c='putty_d', s='paper', b=0.001, r=(10, -13, 0))
        with on_head(m, k):
            m.tube([(0.05, hc - 0.115, 0.16), (0.07, hc - 0.14, 0.24), (0.075, hc - 0.13, 0.27)], [0.012, 0.012, 0.014], 'walnut_d', 'wood', seg=7, smooth=2)
            m.lathe([(0, 0), (0.024, 0.004), (0.034, 0.03), (0.032, 0.065), (0.024, 0.065), (0, 0.05)], at=(0.077, hc - 0.145, 0.285), c='walnut', s='wood', seg=12)
            m.cyl(0.023, 0.004, at=(0.077, hc - 0.09, 0.285), c='g_red', s='glow', seg=10)
            for i, (x, y, z, r) in enumerate(((0.09, 0.0, 0.29, 0.025), (0.12, 0.07, 0.27, 0.036), (0.09, 0.15, 0.25, 0.046))):
                m.ball(r, r * 0.85, r, at=(x, hc + y - 0.03, z), c='chalk', s='matte', seg=8, rings=6)
    return person('oldhand', skin='skin1', hair='h_white', hairdo='bald', top='mustard', lapel='mustard_d', shirt='bone', tie='pine', legs='walnut', shoes='walnut_d', tache='h_white', brow='h_white', glasses='brass', arms='carry', wide=1.12, belly=0.03, extra=ex, flare=0.95)


def speakerphone():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('armR', (0.19, hy, 0), CARRY):
            # held flat in front of the mouth, like a slice of pizza
            with m.at(0.1, hy + 0.0, 0.36, r=(64, 0, 8)):
                m.pad(0.13, 0.3, 0.07, at=(0, -0.16, 0), c='ink', b=0.022, n=2)
                m.box(0.09, 0.055, 0.008, at=(0, 0.02, 0.034), c='g_screen', s='screen', b=0.003)
                for i in range(3):
                    for j in range(4):
                        m.box(0.022, 0.018, 0.01, at=(-0.03 + i * 0.03, -0.13 + j * 0.034, 0.034), c='chalk', b=0.003)
                m.cyl(0.014, 0.2, at=(0.04, 0.13, 0.0), c='rubber', s='matte', seg=8)
        with on_head(m, k):
            m.ball(0.062, 0.058, 0.03, at=(0, hc - 0.12, 0.15), c='tomato_d', s='gloss', seg=14, rings=8)
            m.box(0.08, 0.018, 0.02, at=(0, hc - 0.09, 0.172), c='chalk', s='gloss', b=0.006)
            m.ball(0.034, 0.018, 0.014, at=(0, hc - 0.15, 0.17), c='pink', s='gloss', seg=8, rings=5)
            # can you hear me now
            for i, r in enumerate((0.09, 0.14, 0.19)):
                pts = [(0.22 + r * math.cos(math.radians(a)), hc - 0.02 + r * math.sin(math.radians(a)), 0.2) for a in (-46, -22, 0, 22, 46)]
                m.tube(pts, 0.013, 'mustard', 'glow', seg=5, smooth=2)
        with on_body(m):
            m.tube([(-0.05, y0 + 0.37, 0.09), (0, y0 + 0.25, f + 0.004), (0.05, y0 + 0.37, 0.09)], 0.009, 'brass', 'metal', seg=6, smooth=3)
            m.pad(0.08, 0.06, 0.012, at=(0.1, y0 + 0.21, f - 0.01), c='orange', s='fabric', b=0.014, n=2, r=(-6, 0, 10))
    return person('speakerphone', skin='skin4', hair='h_black', hairdo='pomp', top='lime', lapel='olive', shirt='orange', legs='olive', shoes='chalk', arms='right', wide=1.12, tall=1.02, belly=0.012, extra=ex, flare=1.25)


def itguy():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_body(m):
            # off and on again
            with m.at(0, y0 + 0.19, f - 0.002, r=(84, 0, 0)):
                pts = [(0.06 * math.sin(math.radians(a)), 0, -0.06 * math.cos(math.radians(a))) for a in range(38, 323, 26)]
                m.tube(pts, 0.011, 'g_screen', 'glow', seg=6)
                m.tube([(0, 0, -0.07), (0, 0, -0.012)], 0.011, 'g_screen', 'glow', seg=6)
            # a coil of cable over one shoulder
            for i in range(3):
                m.tube([(-0.15 - i * 0.012, y0 + 0.37, 0.03), (0.0, y0 + 0.2 + i * 0.012, f + 0.02 + i * 0.012), (0.17 + i * 0.01, y0 - 0.02 + i * 0.02, 0.05), (0.02, y0 + 0.12, -f - 0.02 - i * 0.012), (-0.15 - i * 0.012, y0 + 0.37, -0.03)], 0.016, 'mustard', 'matte', seg=6, smooth=3)
            m.ring(0.158, 0.019, at=(0, y0 - 0.01, 0), c='leather', s='fabric', seg=20, tseg=6, sq=(1.06, 0.8))
            for i, (a, c) in enumerate(((40, 'tomato'), (70, 'chrome'), (112, 'sky'))):
                m.cyl(0.013, 0.1, at=(0.17 * math.cos(math.radians(a)), y0 - 0.08, 0.135 * math.sin(math.radians(a))), c=c, seg=7)
        with m.part('armR', (0.186, hy, 0), CARRY):
            # he has pulled it out already
            m.pad(0.09, 0.075, 0.08, at=(0.15, hy - 0.14, 0.28), c='chalk', b=0.02, n=2)
            for x in (0.128, 0.172):
                m.cyl(0.01, 0.06, at=(x, hy - 0.07, 0.28), c='brass', s='metal', seg=7)
            m.tube([(0.15, hy - 0.14, 0.28), (0.17, hy - 0.3, 0.3), (0.24, hy - 0.52, 0.2), (0.2, 0.04, 0.05), (0.05, 0.03, -0.3), (0.12, 0.02, -0.46)], 0.012, 'chalk', 'matte', seg=6, smooth=4)
        with m.part('armL', (-0.186, hy, 0), ARML):
            m.box(0.05, 0.16, 0.44, at=(-0.265, hy - 0.31, 0.04), c='putty', b=0.012, r=(8, 0, -8))
            for j in range(3):
                m.box(0.02, 0.026, 0.38, at=(-0.292, hy - 0.285 + j * 0.042, 0.04), c='bone', b=0.004, r=(8, 0, -8))
    return person('itguy', skin='skin2', hair='h_red', hairdo='mop', top='ink', legs='cobalt', shoes='chalk', beard='h_red', glasses='chalk', jacket=False, arms='right', wide=1.08, belly=0.03, collar=False, extra=ex)


def guide():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('armR', (0.186, hy, 0), CARRY):
            # follow the flag
            m.tube([(0.15, hy - 0.26, 0.22), (0.2, hy + 0.82, 0.12)], 0.013, 'chalk', 'gloss', seg=7)
            m.ball(0.022, at=(0.2, hy + 0.83, 0.12), c='brass', s='metal', seg=8, rings=6)
            top, bot = hy + 0.8, hy + 0.5
            m.quad((0.198, bot, 0.125), (0.5, (top + bot) / 2 - 0.03, 0.04), (0.5, (top + bot) / 2 + 0.03, 0.04), (0.2, top, 0.12), c='tomato', s='fabric', two=True)
            m.quad((0.199, bot + 0.1, 0.128), (0.4, bot + 0.135, 0.072), (0.4, bot + 0.165, 0.072), (0.199, bot + 0.2, 0.127), c='chalk', s='fabric', two=True)
        with m.part('armL', (-0.186, hy, 0), CARRY):
            for i, c in enumerate(('sky', 'mint', 'sky')):
                m.box(0.085, 0.2, 0.006, at=(-0.23 + i * 0.08, hy - 0.2, 0.28 + (i % 2) * 0.018), c=c, s='paper', b=0.002, r=(-20, (-26, 26, -26)[i], 0))
        with on_head(m, k):
            m.ball(0.212, 0.2, 0.208, at=(0, hc + 0.05, -0.006), c='chalk', s='fabric', seg=20, rings=8, cut=(0, 86))
            m.lathe([(0.0, 0.0), (0.2, 0.0), (0.29, -0.045), (0.295, -0.035), (0.2, 0.02), (0, 0.02)], at=(0, hc + 0.055, 0), c='chalk', s='fabric', seg=22)
            m.ring(0.21, 0.014, at=(0, hc + 0.08, -0.004), c='tomato', s='fabric', seg=22, tseg=6)
            m.tube([(0.19, hc - 0.03, 0.02), (0.17, hc - 0.13, 0.14), (0.05, hc - 0.135, 0.2)], 0.008, 'ink', 'gloss', seg=5, smooth=3)
            m.ball(0.02, at=(0.045, hc - 0.135, 0.203), c='ink', s='fabric', seg=8, rings=6)
        with on_body(m):
            m.ring(0.075, 0.03, at=(0, y0 + 0.385, 0.01), c='mustard', s='fabric', seg=16, tseg=7)
            m.slab([(-0.03, 0), (0.03, 0), (0.05, -0.11), (0.0, -0.09)], 0.014, at=(0.04, y0 + 0.37, 0.115), c='mustard', s='fabric', r=(-96, 0, 0), b=0.003)
            m.cyl(0.04, 0.012, at=(-0.09, y0 + 0.21, f - 0.006), c='tomato', s='gloss', seg=14, r=(82, 0, 0))
            # room for everybody's jacket
            m.pad(0.28, 0.32, 0.15, at=(0, y0 + 0.04, -f - 0.06), c='walnut', s='fabric', b=0.05, n=2)
            m.cyl(0.055, 0.32, at=(-0.16, y0 + 0.41, -f - 0.06), c='tomato', s='fabric', seg=12, r=(0, 0, -90))
    return person('guide', skin='skin3', hair='h_black', hairdo='cap', top='cobalt', lapel='navy', legs='bone', shoes='leather', arms='carry', wide=0.98, tall=1.06, extra=ex)


# ------------------------------------------------------------------ bosses (drawn a third larger)
def headofcomms():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('armR', (0.2, hy, 0), CARRY):
            with m.at(0.1, hy + 0.02, 0.3, r=(82, 0, 0)):
                m.lathe([(0.05, -0.06), (0.055, 0.02), (0.075, 0.12), (0.19, 0.34), (0.215, 0.36), (0.205, 0.365), (0.07, 0.16), (0, 0.14)], c='mustard', s='gloss', seg=22)
                m.ring(0.213, 0.014, at=(0, 0.36, 0), c='chalk', seg=22, tseg=6)
                m.cyl(0.055, 0.05, at=(0, -0.1, 0), c='ink', seg=14)
            m.tube([(0.12, hy - 0.01, 0.34), (0.15, hy - 0.12, 0.31), (0.16, hy - 0.19, 0.27)], 0.02, 'ink', 'gloss', seg=7, smooth=2)
        with m.part('armL', (-0.2, hy, 0), CARRY):
            for i in range(5):
                m.box(0.24, 0.012, 0.18, at=(-0.18 + i * 0.004, hy - 0.2 + i * 0.013, 0.28), c=('chalk', 'pink', 'chalk', 'sky', 'chalk')[i], s='paper', b=0.002, r=(0, i * 7 - 12, 0))
        with m.part('body', (0, HIP, 0), BODY):
            m.cyl(0.085, 0.075, at=(0, y0 + 0.36, 0.0), c='ink', s='fabric', seg=14, top=0.075)
            m.cyl(0.04, 0.012, at=(-0.09, y0 + 0.24, f - 0.002), c='mustard', s='gloss', seg=14, r=(82, 0, 0))
            m.pad(0.075, 0.05, 0.012, at=(0.1, y0 + 0.2, f - 0.008), c='mustard', s='fabric', b=0.012, n=2, r=(-6, 0, 10))
    return person('headofcomms', skin='skin1', hair='h_grey', hairdo='pomp', top='tomato', lapel='tomato_d', shirt='ink', legs='ink', shoes='chalk', glasses='mustard', arms='carry', wide=1.18, tall=1.05, belly=0.02, extra=ex, collar=False)


def repairguy():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with held(m, k):
            m.box(0.52, 0.24, 0.28, at=(0, hy - 0.42, 0.34), c='tomato', s='metal', b=0.015)
            m.box(0.54, 0.05, 0.3, at=(0, hy - 0.2, 0.34), c='tomato_d', s='metal', b=0.012)
            m.tube([(-0.12, hy - 0.15, 0.34), (-0.11, hy - 0.07, 0.34), (0.11, hy - 0.07, 0.34), (0.12, hy - 0.15, 0.34)], 0.018, 'chrome', 'metal', seg=7, smooth=2)
            for sx in (-1, 1):
                m.box(0.06, 0.07, 0.02, at=(sx * 0.17, hy - 0.25, 0.487), c='chrome', s='metal', b=0.006)
        with held(m, k):
            m.tube([(0.2, hy - 0.24, 0.24), (0.16, hy + 0.12, 0.32)], [0.028, 0.024], 'chrome', 'metal', seg=8)
            for sx in (-1, 1):
                m.tube([(0.16, hy + 0.11, 0.32), (0.16 + sx * 0.062, hy + 0.17, 0.33), (0.16 + sx * 0.035, hy + 0.24, 0.34)], [0.026, 0.028, 0.018], 'chrome', 'metal', seg=7, smooth=2)
        with m.part('body', (0, HIP, 0), BODY):
            # dungarees over a striped shirt
            m.box(0.22, 0.2, 0.022, at=(0, y0 + 0.08, f + 0.002), c='cobalt', s='fabric', b=0.01, r=(-3, 0, 0))
            for sx in (-1, 1):
                m.tube([(sx * 0.08, y0 + 0.27, f), (sx * 0.1, y0 + 0.375, 0.03), (sx * 0.08, y0 + 0.28, -f - 0.004)], 0.022, 'cobalt', 'fabric', seg=6, smooth=3, flat=0.6)
                m.cyl(0.018, 0.012, at=(sx * 0.08, y0 + 0.255, f + 0.012), c='brass', s='metal', seg=8, r=(90, 0, 0))
            m.tube([(-0.21, y0 + 0.02, 0.06), (-0.16, y0 + 0.0, 0.13), (0, y0 - 0.01, f + 0.02), (0.16, y0 + 0.0, 0.13), (0.21, y0 + 0.02, 0.06)], 0.024, 'leather', 'fabric', seg=6, smooth=2)
            m.tube([(0.2, y0 - 0.02, 0.05), (0.22, y0 - 0.18, 0.05)], [0.02, 0.014], 'mustard', 'gloss', seg=6)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.ball(0.212, 0.225, 0.208, at=(0, hc + 0.03, -0.004), c='cobalt', s='fabric', seg=20, rings=8, cut=(0, 82), r=(-8, 0, 0))
            m.lathe([(0, 0), (0.17, 0), (0.18, 0.012), (0, 0.02)], at=(0, hc + 0.075, 0.13), c='navy', s='fabric', seg=20, sq=(1, 0.95), r=(8, 0, 0))
            m.cyl(0.035, 0.01, at=(0, hc + 0.14, 0.187), c='mustard', s='paper', seg=14, r=(70, 0, 0))
    return person('repairguy', skin='skin3', hair='h_black', hairdo='cap', top='chalk', lapel=False, sleeve='chalk', legs='cobalt', shoes='leather', tache='h_black', jacket=False, arms='carry', wide=1.24, tall=1.02, belly=0.045, extra=ex, flare=1.1)


def presenter():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with held(m, k, show='a>=1'):
            # still loading
            m.box(0.72, 0.52, 0.03, at=(0, hy - 0.24, 0.36), c='ink', s='gloss', b=0.012)
            m.box(0.66, 0.46, 0.012, at=(0, hy - 0.21, 0.375), c='g_white', s='screen', b=0.006)
            for a in range(0, 360, 45):
                m.ball(0.022, 0.022, 0.006, at=(0.095 * math.cos(math.radians(a)), hy + 0.06 + 0.095 * math.sin(math.radians(a)), 0.391), c=mix('g_blue', 'petrol', a / 360), s='glow', seg=8, rings=5)
            m.box(0.42, 0.036, 0.006, at=(0, hy - 0.15, 0.39), c='putty_d', s='matte', b=0.003)
            m.box(0.26, 0.036, 0.008, at=(-0.08, hy - 0.15, 0.391), c='petrol', s='glow', b=0.003)
        with held(m, k, show='a==0'):
            m.tube([(0.19, hy - 0.2, 0.22), (0.26, hy + 0.36, 0.52)], [0.014, 0.008], 'walnut', 'wood', seg=6)
            m.ball(0.02, at=(0.262, hy + 0.37, 0.525), c='tomato', seg=8, rings=6)
            m.cyl(0.11, 0.05, at=(-0.17, hy - 0.2, 0.28), c='ink', seg=18)
            for a in range(0, 360, 24):
                m.box(0.006, 0.055, 0.05, at=(-0.17 + 0.082 * math.sin(math.radians(a)), hy - 0.155, 0.28 + 0.082 * math.cos(math.radians(a))), c='chalk', s='paper', b=0.001, r=(0, a, 0))
        with m.part('body', (0, HIP, 0), BODY):
            m.pad(0.075, 0.05, 0.02, at=(-0.045, y0 + 0.325, f - 0.03), c='petrol', s='fabric', b=0.014, n=2, r=(0, 0, 14))
            m.pad(0.075, 0.05, 0.02, at=(0.045, y0 + 0.325, f - 0.03), c='petrol', s='fabric', b=0.014, n=2, r=(0, 0, -14))
            m.ball(0.02, at=(0, y0 + 0.35, f - 0.018), c='petrol_d', s='fabric', seg=8, rings=6)
    return person('presenter', skin='skin4', hair='h_black', hairdo='slick', top='chalk', lapel='bone', shirt='sky', legs='chalk', shoes='petrol', glasses='petrol', arms='carry', wide=1.12, tall=1.1, extra=ex, flare=1.3)


def cleaner():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('box', (0, hy, 0), CARRY):
            m.tube([(0.24, hy + 0.32, 0.12), (0.02, 0.1, 0.52)], 0.018, 'oak', 'wood', seg=7)
            m.box(0.2, 0.05, 0.07, at=(0.015, 0.07, 0.53), c='tomato', b=0.012)
            for i in range(9):
                m.tube([(-0.075 + i * 0.022, 0.08, 0.54), (-0.1 + i * 0.03, 0.02, 0.58 + (i % 3) * 0.02)], [0.018, 0.026], 'bone', 'fabric', seg=5)
        with m.part('armL', (-0.2, hy, 0), CARRY):
            with m.at(-0.23, hy - 0.46, 0.24):
                m.cyl(0.1, 0.19, c='mustard', s='gloss', seg=16, top=0.13)
                m.cyl(0.118, 0.01, at=(0, 0.165, 0), c='sky', s='gloss', seg=16)
                m.tube([(-0.125, 0.18, 0), (-0.09, 0.27, 0), (0.09, 0.27, 0), (0.125, 0.18, 0)], 0.009, 'chrome', 'metal', seg=5, smooth=2)
                for i in range(5):
                    a = i * 1.3
                    m.ball(0.03, at=(0.06 * math.cos(a), 0.185, 0.06 * math.sin(a)), c='chalk', s='gloss', seg=8, rings=6)
        with m.part('body', (0, HIP, 0), BODY):
            m.slab([(-0.12, 0), (0.12, 0), (0.17, 0.36), (-0.17, 0.36)], 0.014, at=(0, y0 + 0.2, f - 0.012), c='chalk', s='fabric', r=(97, 0, 0), b=0.004)
            m.pad(0.12, 0.09, 0.02, at=(0.03, y0 - 0.03, f + 0.028), c='sky', s='fabric', b=0.008, n=2)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.ball(0.216, 0.24, 0.212, at=(0, hc + 0.026, -0.012), c='tomato', s='fabric', seg=20, rings=8, cut=(0, 84), r=(-24, 0, 0))
            for sx in (-1, 1):
                m.ball(0.075, 0.042, 0.04, at=(sx * 0.07, hc + 0.235, 0.1), c='tomato', s='fabric', seg=10, rings=6, r=(0, 0, sx * 28))
            m.ball(0.032, at=(0, hc + 0.225, 0.115), c='tomato_d', s='fabric', seg=8, rings=6)
            for i in range(7):
                a = math.radians(i * 51)
                m.ball(0.018, 0.018, 0.018, at=(0.17 * math.cos(a), hc + 0.13 + 0.03 * math.sin(i * 2), 0.14 * math.sin(a) - 0.01), c='chalk', s='fabric', seg=6, rings=5)
    return person('cleaner', skin='skin2', hair='h_grey', hairdo='short', top='mint', lapel=False, shirt='chalk', legs='skin2', shoes='chalk', skirt='mint', arms='carry', wide=1.24, belly=0.03, extra=ex)


def _manager(name, top, legs, tie, crown):
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with held(m, k, show='a>=1' if crown else 'a>=9'):
            # the agenda
            for i in range(11):
                m.box(0.4 - (i % 3) * 0.012, 0.035, 0.28, at=((i % 2) * 0.012 - 0.006, hy - 0.24 + i * 0.036, 0.32), c=('chalk', 'paper', 'sky', 'chalk', 'pink')[i % 5], s='paper', b=0.003, r=(0, (i * 37) % 11 - 5, 0))
            m.box(0.07, 0.42, 0.012, at=(0, hy - 0.245, 0.468), c='tomato', s='fabric', b=0.003)
        with held(m, k, show='a==0'):
            m.box(0.24, 0.32, 0.018, at=(-0.06, hy - 0.22, 0.29), c='walnut', s='wood', b=0.006, r=(-14, 8, 0))
            m.box(0.2, 0.26, 0.008, at=(-0.055, hy - 0.19, 0.295), c='chalk', s='paper', b=0.002, r=(-14, 8, 0))
            m.box(0.09, 0.035, 0.022, at=(-0.077, hy + 0.075, 0.224), c='brass', s='metal', b=0.006, r=(-14, 8, 0))
            m.tube([(0.16, hy - 0.18, 0.25), (0.1, hy + 0.0, 0.3)], [0.014, 0.01], 'brass', 'metal', seg=6)
        with m.part('body', (0, HIP, 0), BODY):
            for sx in (-1, 1):
                m.tube([(sx * 0.075, y0 + 0.385, 0.03), (sx * 0.055, y0 + 0.25, f + 0.012), (0, y0 + 0.13, f + 0.022)], 0.008, 'petrol' if not crown else 'mustard', 'fabric', seg=5, caps=False)
            m.box(0.095, 0.065, 0.012, at=(0, y0 + 0.055, f + 0.02 + 0.02), c='chalk', s='gloss', b=0.005)
        if crown:
            # everybody has something to say about you
            with m.part('orbit', (0, 0, 0), 18):
                for i in range(7):
                    a = math.radians(i * 360 / 7)
                    x, z = 0.52 * math.sin(a), 0.52 * math.cos(a)
                    y = 0.62 + 0.13 * math.sin(i * 2.4)
                    m.box(0.17, 0.21, 0.008, at=(x, y, z), c='chalk' if i % 2 else 'mustard', s='paper', b=0.003, r=(0, i * 360 / 7, (i * 47) % 24 - 12))
                    m.ball(0.022, 0.022, 0.008, at=(x * 1.02 + 0.03, y + 0.15, z * 1.02), c='tomato', s='gloss', seg=8, rings=5)
    return person(name, skin='skin1', hair='h_brown' if not crown else 'h_grey', hairdo='short' if not crown else 'slick', top=top, shirt='chalk' if not crown else 'mustard', tie=tie, legs=legs, shoes='leather' if not crown else 'ink', tache='h_brown' if not crown else None, beard='h_grey' if crown else None, glasses='brass', arms='carry', wide=1.2, tall=1.06, belly=0.035, extra=ex)


def linemanager():
    return _manager('linemanager', 'walnut', 'walnut_d', 'mustard', False)


def finalreview():
    return _manager('finalreview', 'soot', 'ink', 'tomato', True)


def baby():
    m = Model('baby')
    sk = 'skin1'
    for side, part, anim in ((-1, 'legL', LEGL), (1, 'legR', LEGR)):
        x = side * 0.14
        with m.part(part, (x, 0.3, 0), anim):
            m.tube([(x, 0.32, 0), (x * 1.15, 0.2, 0.05), (x * 1.1, 0.09, 0.05)], [0.13, 0.115, 0.085], sk, 'skin', seg=12, smooth=3)
            m.ball(0.085, 0.065, 0.125, at=(x * 1.12, 0.062, 0.1), c='sky', s='fabric', seg=12, rings=8)
    with m.part('body', (0, 0.3, 0), BODY):
        m.ball(0.29, 0.31, 0.26, at=(0, 0.55, 0), c='sky', s='fabric', seg=22, rings=14)
        m.ball(0.285, 0.18, 0.265, at=(0, 0.36, -0.005), c='chalk', s='fabric', seg=22, rings=10)
        for sx in (-1, 1):
            m.cyl(0.028, 0.014, at=(sx * 0.16, 0.42, 0.215), c='mustard', s='gloss', seg=10, r=(80, sx * 32, 0))
        m.slab([(-0.12, 0.0), (0.12, 0.0), (0.15, 0.12), (0.09, 0.23), (-0.09, 0.23), (-0.15, 0.12)], 0.018, at=(0, 0.78, 0.17), c='chalk', s='fabric', r=(72, 0, 0), b=0.006)
        m.ball(0.04, 0.04, 0.012, at=(0, 0.68, 0.265), c='tomato', s='fabric', seg=12, rings=6, r=(-14, 0, 0))
    for side, part, anim in ((-1, 'armL', ARML), (1, 'armR', ARMR)):
        x = side * 0.27
        with m.part(part, (x, 0.68, 0), anim):
            m.tube([(x * 0.86, 0.7, 0), (x * 1.25, 0.58, 0.06), (x * 1.35, 0.47, 0.14)], [0.085, 0.082, 0.066], sk, 'skin', seg=10, smooth=3)
            m.ball(0.072, at=(x * 1.37, 0.44, 0.17), c=sk, s='skin', seg=10, rings=8)
            if side > 0:
                m.tube([(x * 1.4, 0.36, 0.19), (x * 1.42, 0.56, 0.2)], 0.017, 'chalk', 'gloss', seg=6)
                m.ball(0.07, at=(x * 1.43, 0.61, 0.205), c='tomato', seg=12, rings=8)
                m.ring(0.071, 0.014, at=(x * 1.43, 0.61, 0.205), c='mustard', seg=14, tseg=5)
    with m.part('head', (0, 0.82, 0), HEAD):
        m.ball(0.3, 0.28, 0.285, at=(0, 1.06, 0.01), c=sk, s='skin', seg=24, rings=16)
        for sx in (-1, 1):
            m.ball(0.05, 0.065, 0.035, at=(sx * 0.295, 1.04, 0), c=sk, s='skin', seg=10, rings=6)
            m.ball(0.035, 0.05, 0.02, at=(sx * 0.11, 1.08, 0.267), c='ink', s='gloss', seg=10, rings=8)
            m.ball(0.065, 0.04, 0.02, at=(sx * 0.18, 0.98, 0.225), c=mix(sk, 'tomato', 0.32), s='skin', seg=10, rings=6)
            m.box(0.09, 0.02, 0.02, at=(sx * 0.115, 1.155, 0.255), c='h_blond', s='matte', b=0.008, r=(-18, sx * 20, sx * 16))
            m.ball(0.024, 0.036, 0.018, at=(sx * 0.16, 1.0, 0.262), c='sky', s='gloss', seg=8, rings=6)
        m.ball(0.035, 0.03, 0.04, at=(0, 1.02, 0.3), c=mix(sk, 'tomato', 0.18), s='skin', seg=10, rings=6)
        m.ball(0.09, 0.06, 0.03, at=(0, 0.945, 0.275), c='tomato', s='gloss', seg=14, rings=8)
        m.ring(0.042, 0.012, at=(0, 0.935, 0.32), c='mustard', seg=14, tseg=6, r=(80, 0, 0))
        m.tube([(0, 1.33, 0.02), (0.02, 1.42, 0.06), (0.08, 1.42, 0.1), (0.07, 1.36, 0.12), (0.03, 1.37, 0.11)], [0.028, 0.026, 0.022, 0.018, 0.01], 'h_blond', 'matte', seg=7, smooth=3)
    return m


def smoker():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('armR', (0.2, hy, 0), CARRY):
            m.tube([(0.16, hy - 0.13, 0.27), (0.2, hy - 0.08, 0.37)], 0.013, 'chalk', 'paper', seg=7)
            m.ball(0.018, at=(0.202, hy - 0.077, 0.376), c='g_red', s='glow', seg=8, rings=6)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            for sx in (-1, 1):
                m.pad(0.12, 0.085, 0.022, at=(sx * 0.072, hc - 0.036, 0.18), c='ink', s='gloss', b=0.03, n=2)
            m.tube([(0.03, hc - 0.105, 0.17), (0.05, hc - 0.1, 0.29)], 0.013, 'chalk', 'paper', seg=7)
            m.ball(0.018, at=(0.052, hc - 0.099, 0.295), c='g_red', s='glow', seg=8, rings=6)
            for i, (x, y, z, r) in enumerate([(0.08, 0.06, 0.32, 0.05), (0.13, 0.16, 0.3, 0.07), (0.07, 0.27, 0.27, 0.09), (0.16, 0.36, 0.2, 0.07)]):
                m.ball(r, r * 0.85, r, at=(x, hc + y - 0.06, z), c=mix('chalk', 'steel', 0.3), s='matte', seg=9, rings=6)
        with m.part('body', (0, HIP, 0), BODY):
            m.lathe([(0.19, y0 - 0.2), (0.25, y0 - 0.21), (0.25, y0 - 0.21), (0.2, y0), (0.175, y0 + 0.14)], c='leather', s='gloss', seg=20, sq=(1, 0.8))
            m.ring(0.12, 0.045, at=(0, y0 + 0.385, 0), c='walnut_d', s='fabric', seg=18, tseg=7, sq=(1.1, 0.85))
            m.box(0.075, 0.1, 0.03, at=(-0.1, y0 + 0.02, f + 0.02), c='chalk', s='paper', b=0.004)
            m.box(0.077, 0.04, 0.032, at=(-0.1, y0 + 0.085, f + 0.02), c='tomato', s='paper', b=0.004)
    return person('smoker', skin='skin2', hair='h_brown', hairdo='mop', top='leather', lapel='walnut_d', shirt='mustard', legs='slate', shoes='walnut_d', beard='h_brown', arms='right', wide=1.16, tall=1.08, extra=ex, collar=False, flare=1.3)


def facilities():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with held(m, k):
            # your desk. You can have it back upstairs.
            y = hc + 0.24
            m.box(0.98, 0.05, 0.52, at=(0, y, 0.02), c='oak', s='wood', b=0.014)
            m.box(0.27, 0.24, 0.44, at=(-0.31, y + 0.05, 0.02), c='walnut', s='wood', b=0.012)
            for i in range(2):
                m.box(0.23, 0.095, 0.016, at=(-0.31, y + 0.065 + i * 0.112, 0.245), c='oak', s='wood', b=0.006)
                m.box(0.07, 0.016, 0.02, at=(-0.31, y + 0.105 + i * 0.112, 0.258), c='brass', s='metal', b=0.005)
            for z in (-0.17, 0.21):
                m.cyl(0.026, 0.3, at=(0.42, y + 0.05, z), c='chrome', s='metal', seg=10)
            m.tube([(0.42, y + 0.27, -0.17), (0.42, y + 0.27, 0.21)], 0.014, 'chrome', 'metal', seg=6)
            m.box(0.15, 0.15, 0.01, at=(0.13, y - 0.055, 0.284), c='mustard', s='paper', b=0.002)
            m.text('4B', 0.1, at=(0.13, y - 0.02, 0.291), c='ink')
        with on_body(m):
            m.box(0.22, 0.2, 0.022, at=(0, y0 + 0.08, f + 0.002), c='petrol', s='fabric', b=0.01, r=(-3, 0, 0))
            for sx in (-1, 1):
                m.tube([(sx * 0.08, y0 + 0.27, f), (sx * 0.1, y0 + 0.375, 0.03), (sx * 0.08, y0 + 0.28, -f - 0.004)], 0.022, 'petrol', 'fabric', seg=6, smooth=3, flat=0.6)
            m.ring(0.185, 0.02, at=(0, y0 - 0.01, 0), c='ink', s='fabric', seg=20, tseg=6, sq=(1.06, 0.84))
            # every key in the building
            m.ring(0.075, 0.009, at=(0.2, y0 - 0.1, 0.1), c='brass', s='metal', seg=18, tseg=5, r=(90, 30, 0))
            for i in range(6):
                a = math.radians(200 + i * 28)
                x, y_ = 0.2 + 0.066 * math.cos(a), y0 - 0.1 + 0.075 * math.sin(a)
                m.box(0.018, 0.075, 0.007, at=(x, y_ - 0.075, 0.105 - (i - 2.5) * 0.012), c=('brass', 'chrome')[i % 2], s='metal', b=0.002, r=(0, 30, (i - 2.5) * -13))
            m.pad(0.1, 0.07, 0.012, at=(0, y0 + 0.17, f + 0.016), c='mustard', s='fabric', b=0.012, n=2)
        with on_head(m, k):
            m.ball(0.21, 0.2, 0.208, at=(0, hc + 0.045, -0.004), c='petrol', s='fabric', seg=20, rings=8, cut=(0, 86), r=(-6, 0, 0))
            m.lathe([(0, 0), (0.16, 0), (0.17, 0.012), (0, 0.02)], at=(0, hc + 0.08, 0.13), c='petrol_d', s='fabric', seg=20, r=(8, 0, 0))
            m.tube([(0.15, hc + 0.03, 0.11), (0.2, hc + 0.05, -0.08)], 0.013, 'mustard', 'gloss', seg=6)
    return person('facilities', skin='skin4', hair='h_black', hairdo='cap', top='orange', lapel=False, legs='petrol', shoes='boots', tache='h_black', jacket=False, arms='up', wide=1.24, tall=1.04, belly=0.04, extra=ex, flare=1.05)


def consultant():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('box', (0, hy, 0), CARRY):
            # he covers for everybody
            top = hc + 0.42
            m.tube([(0.14, hy - 0.16, 0.22), (0.1, top + 0.14, 0.02)], 0.015, 'walnut', 'wood', seg=7)
            n = 10
            for i in range(n):
                a0, a1 = 360 * i / n, 360 * (i + 1) / n
                m.lathe([(0.0, 0.19), (0.2, 0.165), (0.38, 0.1), (0.5, 0.0)], at=(0.1, top - 0.06, 0.02), c=('tomato', 'chalk')[i % 2], s='fabric', seg=2, arc=(a0, a1), r=(-6, 0, 3))
                m.lathe([(0.49, -0.004), (0.37, 0.09), (0.19, 0.155), (0.0, 0.18)], at=(0.1, top - 0.06, 0.02), c=mix(('tomato', 'chalk')[i % 2], 'ink', 0.35), s='fabric', seg=2, arc=(a0, a1), r=(-6, 0, 3))
            m.tube([(0.1, top + 0.12, 0.02), (0.1, top + 0.21, 0.02)], [0.016, 0.006], 'brass', 'metal', seg=7)
        with m.part('armL', (-0.2, hy, 0), CARRY):
            m.box(0.32, 0.23, 0.09, at=(-0.2, hy - 0.38, 0.24), c='leather', s='gloss', b=0.02, r=(0, 14, 0))
            m.tube([(-0.25, hy - 0.155, 0.25), (-0.23, hy - 0.115, 0.245), (-0.17, hy - 0.115, 0.232), (-0.15, hy - 0.155, 0.226)], 0.012, 'walnut_d', 'gloss', seg=6, smooth=2)
            m.box(0.04, 0.035, 0.01, at=(-0.19, hy - 0.2, 0.287), c='brass', s='metal', b=0.003, r=(0, 14, 0))
        with m.part('body', (0, HIP, 0), BODY):
            for sx in (-1, 1):
                for i in range(2):
                    x = sx * (0.09 + i * 0.04)
                    m.tube([(x, y0 - 0.05, f * (0.93 - i * 0.12)), (x * 0.95, y0 + 0.2, f * (0.92 - i * 0.12))], 0.003, 'sky', 'fabric', seg=4, caps=False)
    return person('consultant', skin='skin1', hair='h_blond', hairdo='slick', top='navy', lapel='cobalt', tie='rose', legs='navy', shoes='walnut_d', arms='carry', wide=1.1, tall=1.12, extra=ex, flare=0.95)


def hrmanager():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('armR', (0.2, hy, 0), CARRY):
            m.tube([(0.17, hy - 0.16, 0.24), (0.14, hy + 0.0, 0.32)], [0.02, 0.014], 'walnut', 'wood', seg=7)
            with m.at(0.12, hy + 0.1, 0.36, r=(68, 0, 12)):
                m.ring(0.115, 0.017, c='brass', s='metal', seg=22, tseg=7)
                m.cyl(0.108, 0.012, at=(0, -0.006, 0), c='g_blue', s='screen', seg=20)
        with m.part('armL', (-0.2, hy, 0), CARRY):
            for i, c in enumerate(('mustard', 'petrol', 'tomato')):
                m.box(0.25, 0.32, 0.03, at=(-0.19, hy - 0.26, 0.23 + i * 0.036), c=c, s='paper', b=0.005, r=(-8, 10, i * 3 - 3))
            m.box(0.12, 0.06, 0.004, at=(-0.18, hy - 0.08, 0.323), c='chalk', s='paper', b=0.002, r=(-8, 10, 3))
        with m.part('body', (0, HIP, 0), BODY):
            m.ball(0.045, 0.035, 0.02, at=(-0.1, y0 + 0.25, f - 0.004), c='mustard', s='gloss', seg=10, rings=6)
            for i in range(9):
                a = math.radians(-64 + i * 16)
                m.ball(0.017, at=(0.095 * math.sin(a), y0 + 0.37 - 0.06 * math.cos(a), 0.07 + 0.045 * math.cos(a)), c='chalk', s='gloss', seg=8, rings=5)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.tube([(0.1, hc + 0.27, -0.1), (-0.12, hc + 0.24, 0.0)], 0.01, 'mustard', 'gloss', seg=6)
            for sx in (-1, 1):
                m.tube([(sx * 0.19, hc + 0.0, 0.0), (sx * 0.2, hc - 0.14, 0.02), (sx * 0.12, hc - 0.22, 0.05)], 0.005, 'brass', 'metal', seg=5, smooth=3)
            m.ball(0.036, 0.018, 0.012, at=(0, hc - 0.108, 0.162), c='tomato', s='gloss', seg=10, rings=6)
    return person('hrmanager', skin='skin1', hair='h_red', hairdo='bun', top='plum', lapel='rose', shirt='pink', legs='skin1', shoes='tomato', skirt='plum', glasses='tomato', arms='carry', wide=1.12, tall=1.08, extra=ex)


def projectmanager():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with m.part('body', (0, HIP, 0), BODY):
            # a stopwatch as big as his chest
            m.tube([(-0.09, y0 + 0.38, 0.04), (-0.07, y0 + 0.3, f), (0, y0 + 0.265, f + 0.03), (0.07, y0 + 0.3, f), (0.09, y0 + 0.38, 0.04)], 0.011, 'ink', 'fabric', seg=6, smooth=3)
            with m.at(0, y0 + 0.11, f + 0.012, r=(84, 0, 0)):
                m.cyl(0.15, 0.05, c='brass', s='metal', seg=26)
                m.cyl(0.128, 0.008, at=(0, 0.048, 0), c='chalk', s='paper', seg=26)
                for i in range(12):
                    a = math.radians(i * 30)
                    m.box(0.012, 0.005, 0.026, at=(0.106 * math.sin(a), 0.056, 0.106 * math.cos(a)), c='ink', s='matte', b=0.001, r=(0, i * 30, 0))
                m.box(0.014, 0.006, 0.1, at=(0.02, 0.058, -0.035), c='tomato', s='matte', b=0.002, r=(0, -30, 0))
                m.cyl(0.02, 0.012, at=(0, 0.056, 0), c='ink', seg=10)
                m.cyl(0.024, 0.05, at=(0, 0.025, -0.15), c='brass', s='metal', seg=10, r=(-90, 0, 0))
        with m.part('armL', (-0.2, hy, 0), CARRY):
            m.tube([(-0.32, hy - 0.2, 0.27), (0.0, hy - 0.2, 0.33)], 0.05, 'chalk', 'paper', seg=12)
            m.ring(0.053, 0.009, at=(-0.13, hy - 0.2, 0.305), c='tomato', seg=12, tseg=5, r=(0, 0, 90))
        with m.part('armR', (0.2, hy, 0), CARRY):
            m.tube([(0.16, hy - 0.16, 0.25), (0.19, hy + 0.12, 0.3)], [0.018, 0.018], 'tomato', 'gloss', seg=7)
            m.quad((0.19, hy + 0.0, 0.29), (0.46, hy - 0.02, 0.2), (0.46, hy + 0.12, 0.2), (0.19, hy + 0.13, 0.305), c='mustard', s='fabric', two=True)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.ring(0.196, 0.026, at=(0, hc + 0.1, -0.01), c='tomato', s='fabric', seg=22, tseg=7, sq=(1, 0.98), r=(-8, 0, 0))
    return person('projectmanager', skin='skin3', hair='h_black', hairdo='mop', top='mustard', lapel='mustard_d', shirt='chalk', legs='petrol', shoes='tomato', arms='carry', wide=1.14, tall=1.08, extra=ex, flare=1.15)


def attendant():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_body(m):
            # two rows of buttons, braid across the chest and brushes on the shoulders
            for i in range(4):
                y = y0 + 0.29 - i * 0.085
                m.tube([(-0.085, y, f - 0.004 - (0.03 if i == 0 else 0)), (0.085, y, f - 0.004 - (0.03 if i == 0 else 0))], 0.0085, 'mustard', 'fabric', seg=5)
                for sx in (-1, 1):
                    m.ball(0.022, 0.022, 0.014, at=(sx * 0.09, y, f - 0.002 - (0.03 if i == 0 else 0)), c='brass', s='metal', seg=10, rings=6)
            for sx in (-1, 1):
                m.pad(0.13, 0.03, 0.12, at=(sx * 0.17, y0 + 0.335, 0), c='brass', s='metal', b=0.02, n=2, r=(0, 0, -sx * 18))
                for i in range(5):
                    m.tube([(sx * 0.225, y0 + 0.335, -0.05 + i * 0.025), (sx * 0.24, y0 + 0.27, -0.055 + i * 0.027)], 0.008, 'mustard', 'fabric', seg=5)
            band(m, k, -0.035, 0.05, 'ink', 0.18)
            m.box(0.06, 0.055, 0.014, at=(0, y0 - 0.037, f + 0.006), c='brass', s='metal', b=0.006)
            m.ring(0.085, 0.03, at=(0, y0 + 0.39, 0), c='mustard', s='fabric', seg=16, tseg=6, sq=(1.05, 0.88))
        with on_head(m, k):
            # the little round hat, with a strap that nobody has ever closed
            m.lathe([(0, 0.15), (0.125, 0.15), (0.135, 0.14), (0.142, 0.0), (0.135, -0.005), (0, -0.005)], at=(0.02, hc + 0.165, -0.01), c='tomato', s='fabric', seg=22, r=(-6, 0, -9))
            m.ring(0.141, 0.013, at=(0.02, hc + 0.18, -0.01), c='brass', s='metal', seg=22, tseg=6, r=(-6, 0, -9))
            m.ball(0.022, at=(0.045, hc + 0.325, -0.025), c='brass', s='metal', seg=8, rings=6)
            m.tube([(-0.135, hc + 0.16, 0.02), (-0.175, hc - 0.02, 0.075), (-0.07, hc - 0.19, 0.12), (0.07, hc - 0.19, 0.12), (0.175, hc - 0.02, 0.075), (0.16, hc + 0.13, 0.02)], 0.007, 'ink', 'fabric', seg=5, smooth=3)
        with m.part('armR', (0.2, hy, 0), CARRY):
            # the bell, as big as his head
            m.tube([(0.17, hy - 0.17, 0.235), (0.2, hy - 0.02, 0.29)], [0.024, 0.02], 'walnut', 'wood', seg=8)
            m.ball(0.034, at=(0.165, hy - 0.185, 0.23), c='brass', s='metal', seg=10, rings=6)
            with m.at(0.205, hy + 0.01, 0.3, r=(16, 0, -10)):
                m.lathe([(0, 0), (0.045, 0.0), (0.075, 0.03), (0.092, 0.11), (0.125, 0.185), (0.17, 0.215), (0.172, 0.228), (0.155, 0.226), (0.108, 0.19), (0.07, 0.11), (0, 0.06)], c='brass', s='metal', seg=26)
                m.ring(0.118, 0.008, at=(0, 0.168, 0), c='mustard', s='gloss', seg=24, tseg=5)
                m.ball(0.04, at=(0.03, 0.225, 0.02), c='ink', s='gloss', seg=10, rings=8)
    return person('attendant', skin='skin4', hair='h_black', hairdo='short', top='tomato', lapel=False, legs='petrol', shoes='ink', arms='right', wide=1.16, tall=1.12, collar=False, tache='h_black', extra=ex)


def postmaster():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with held(m, k):
            # this one is for you
            y = hc + 0.25
            m.box(0.66, 0.44, 0.48, at=(0, y, 0.03), c='cork', s='paper', b=0.014)
            m.box(0.1, 0.446, 0.486, at=(0, y - 0.002, 0.03), c='putty', s='paper', b=0.004)
            m.box(0.2, 0.15, 0.008, at=(0.2, y + 0.17, 0.271), c='chalk', s='paper', b=0.002, r=(0, 0, 3))
            for i in range(3):
                m.box((0.14, 0.11, 0.07)[i], 0.013, 0.004, at=(0.19 - i * 0.012, y + 0.275 - i * 0.034, 0.277), c='ink', s='matte', b=0.001, r=(0, 0, 3))
            m.box(0.17, 0.11, 0.008, at=(-0.2, y + 0.05, 0.271), c='tomato', s='paper', b=0.002, r=(0, 0, -5))
            m.box(0.025, 0.05, 0.004, at=(-0.2, y + 0.085, 0.277), c='chalk', s='paper', b=0.001, r=(0, 0, -5))
            m.box(0.025, 0.014, 0.004, at=(-0.203, y + 0.062, 0.277), c='chalk', s='paper', b=0.001, r=(0, 0, -5))
        with on_body(m):
            for i in range(4):
                m.ball(0.018, 0.018, 0.012, at=(0, y0 + 0.24 - i * 0.075, f - 0.006), c='brass', s='metal', seg=8, rings=6)
            for sx in (-1, 1):
                m.pad(0.095, 0.075, 0.016, at=(sx * 0.095, y0 + 0.15, f - 0.014), c='petrol_d', s='fabric', b=0.012, n=2, r=(-4, sx * 16, 0))
            # a bag that has seen every street
            m.tube([(-0.12, y0 + 0.385, 0.03), (0.02, y0 + 0.24, f + 0.012), (0.17, y0 + 0.02, f * 0.72)], 0.022, 'leather', 'gloss', seg=6, smooth=3, flat=0.5)
            m.box(0.12, 0.25, 0.3, at=(0.25, y0 - 0.17, 0.02), c='leather', s='gloss', b=0.03, r=(0, 0, 5))
            m.box(0.125, 0.12, 0.31, at=(0.258, y0 - 0.03, 0.02), c='walnut', s='gloss', b=0.03, r=(0, 0, 5))
            for i, c in enumerate(('chalk', 'pink', 'sky')):
                m.box(0.014, 0.16, 0.2, at=(0.215 + i * 0.03, y0 - 0.01 + i * 0.008, 0.02), c=c, s='paper', b=0.002, r=(i * 9 - 9, 0, 5))
        with on_head(m, k):
            # peaked cap with a post horn on it
            m.lathe([(0.17, 0.0), (0.19, 0.0), (0.19, 0.055), (0.225, 0.115), (0.2, 0.145), (0, 0.16)], at=(0, hc + 0.095, -0.012), c='petrol', s='fabric', seg=22, r=(-7, 0, 0))
            m.ring(0.19, 0.012, at=(0, hc + 0.112, -0.012), c='mustard', s='fabric', seg=22, tseg=5, r=(-7, 0, 0))
            m.lathe([(0, 0), (0.15, 0), (0.158, 0.012), (0, 0.02)], at=(0, hc + 0.088, 0.13), c='ink', s='gloss', seg=20, r=(12, 0, 0))
            m.ring(0.03, 0.0085, at=(0, hc + 0.185, 0.205), c='brass', s='metal', seg=14, tseg=5, r=(80, 0, 0))
            m.tube([(0.02, hc + 0.163, 0.208), (0.06, hc + 0.165, 0.2)], [0.008, 0.02], 'brass', 'metal', seg=7)
    return person('postmaster', skin='skin2', hair='h_white', hairdo='cap', top='petrol', lapel=False, legs='petrol_d', shoes='boots', tache='h_white', arms='up', wide=1.26, tall=1.06, belly=0.045, extra=ex, brow='h_white')


def sysadmin():
    def ex(m, k):
        y0, hc, hy, f = k['y0'], k['hc'], k['hy'], k['front']
        with on_body(m):
            # the backup, always with him
            m.box(0.44, 0.62, 0.2, at=(0, y0 - 0.06, -f - 0.12), c='soot', s='gloss', b=0.02)
            for i in range(5):
                y = y0 - 0.02 + i * 0.112
                for sx in (-1, 1):
                    m.box(0.06, 0.082, 0.16, at=(sx * 0.196, y, -f - 0.115), c='slate', s='metal', b=0.006)
                    m.box(0.012, 0.014, 0.05, at=(sx * 0.229, y + 0.046, -f - 0.09), c=('g_screen', 'g_amber', 'g_screen', 'g_red', 'g_screen')[i], s='glow', b=0.003)
            for sx in (-1, 1):
                m.tube([(sx * 0.17, y0 + 0.53, -f - 0.12), (sx * 0.25, y0 + 0.98, -f - 0.16)], [0.012, 0.007], 'chrome', 'metal', seg=6)
                m.ball(0.026, at=(sx * 0.25, y0 + 0.99, -f - 0.16), c='g_screen' if sx < 0 else 'g_red', s='glow', seg=8, rings=6)
                m.tube([(sx * 0.1, y0 + 0.375, -0.09), (sx * 0.11, y0 + 0.33, f - 0.06), (sx * 0.115, y0 + 0.1, f - 0.012), (sx * 0.14, y0 - 0.02, 0)], 0.024, 'ink', 'fabric', seg=6, smooth=3, flat=0.55)
            # hood, cord, and a prompt that waits
            m.ring(0.13, 0.05, at=(0, y0 + 0.375, -0.03), c='pine', s='fabric', seg=18, tseg=7, sq=(1.1, 0.9), r=(-10, 0, 0))
            m.text('>_', 0.13, at=(0, y0 + 0.12, f + 0.012), c='g_screen', depth=0.01)
        with m.part('box', (0, hy, 0), CARRY):
            # C and V, worn out more than the rest
            for sx, ch in ((-1, 'C'), (1, 'V')):
                with m.at(sx * 0.135, hy - 0.16, 0.3, r=(68, 0, -sx * 7)):
                    m.pad(0.25, 0.1, 0.25, c='bone' if sx < 0 else 'tomato', s='gloss', b=0.03, n=2)
                    m.box(0.19, 0.02, 0.19, at=(0, 0.095, 0), c='chalk' if sx < 0 else 'orange', s='gloss', b=0.012)
                    with m.at(0, 0.12, 0.055, r=(-90, 0, 0)):
                        m.text(ch, 0.15, at=(0, 0, 0), c='ink' if sx < 0 else 'chalk', depth=0.008)
        with on_head(m, k):
            m.tube([(0, hc + 0.06, -0.19), (0.02, hc - 0.05, -0.27), (0.0, hc - 0.22, -0.25)], [0.06, 0.055, 0.015], 'h_red', 'matte', seg=9, smooth=3)
            m.ring(0.05, 0.014, at=(0.003, hc + 0.03, -0.215), c='mustard', s='fabric', seg=12, tseg=5, r=(60, 0, 0))
            m.tube([(-0.08, hc - 0.18, 0.13), (0, hc - 0.31, 0.15), (0.08, hc - 0.18, 0.13)], [0.05, 0.06, 0.05], 'h_red', 'matte', seg=9, smooth=2)
    return person('sysadmin', skin='skin1', hair='h_red', hairdo='slick', top='pine', lapel=False, legs='slate', shoes='slippers', beard='h_red', glasses='ink', jacket=False, arms='carry', wide=1.2, tall=1.08, belly=0.03, extra=ex, collar=False)


PEOPLE = {f.__name__: f for f in (
    intern, newhire, courier, longcoat, sleepyhead, safety, ficus, baker, archivist, oldhand, speakerphone, itguy, guide,
    headofcomms, repairguy, presenter, cleaner, linemanager, baby, smoker, facilities, consultant, hrmanager, projectmanager, finalreview, attendant, postmaster, sysadmin)}
