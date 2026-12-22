"""Colleagues. One parametric figure (`person`) plus what makes each of them recognisable from the
other side of the room: one loud colour, one silhouette, one thing they carry.

Parts and how they move (see render/shaders/puppet): body bobs, head nods, arms and legs swing.
"""
import math

from kit import Model, mix

BODY, HEAD, ARML, ARMR, LEGL, LEGR, CARRY, BOX = 1, 2, 3, 4, 5, 6, 7, 8
HIP, NECK, SHO = 0.40, 0.80, 0.735


def shoe(m, x, c):
    m.ball(0.062, 0.05, 0.105, at=(x, 0.045, 0.035), c=c, s='gloss', seg=10, rings=6)
    m.box(0.115, 0.025, 0.2, at=(x, 0, 0.035), c='ink', s='matte', b=0.01)


def person(name, *, skin='skin1', hair='h_brown', hairdo='short', top='mustard', shirt='chalk', tie=None, legs='slate',
           shoes='leather', jacket=True, wide=1.0, tall=1.0, skirt=None, glasses=None, beard=None, tache=None, lapel=None,
           arms='swing', sleeve=None, belly=0.0, collar=True, brow=None, flare=1.0, extra=None, headscale=1.0):
    """arms: 'swing' (walk), 'carry' (both hands in front), 'left'/'right' (that one is held up in front)."""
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
        up = arms == 'carry' or (arms == 'left' and side < 0) or (arms == 'right' and side > 0)
        x = side * 0.186 * w
        with m.part(part, (x, hy, 0), CARRY if up else anim):
            if up:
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


def newhire():
    def ex(m, k):
        hy = k['hy']
        with m.part('box', (0, hy, 0), CARRY):
            # the box with everything from the old job
            m.box(0.42, 0.25, 0.27, at=(0, hy - 0.26, 0.31), c='cork', s='paper', b=0.012)
            m.box(0.1, 0.035, 0.006, at=(0, hy - 0.12, 0.447), c='walnut_d', s='matte', b=0.003)
            m.box(0.445, 0.02, 0.05, at=(0, hy - 0.02, 0.455), c='cork', s='paper', b=0.006, r=(35, 0, 0))
            m.cyl(0.05, 0.08, at=(-0.11, hy - 0.05, 0.3), c='clay', s='matte', seg=10, top=0.06)
            for a in range(0, 360, 60):
                m.ball(0.022, 0.085, 0.012, at=(-0.11 + 0.035 * math.cos(math.radians(a)), hy + 0.09, 0.3 + 0.035 * math.sin(math.radians(a))), c='leaf_l', s='leaf', seg=6, rings=6, r=(0, -a, -22))
            m.box(0.13, 0.16, 0.02, at=(0.09, hy - 0.05, 0.34), c='walnut', s='wood', b=0.006, r=(-12, 10, 0))
            m.box(0.1, 0.12, 0.006, at=(0.09, hy - 0.03, 0.354), c='sky', s='paper', b=0.002, r=(-12, 10, 0))
            m.tube([(0.16, hy - 0.05, 0.24), (0.165, hy + 0.12, 0.23)], 0.014, 'tomato', 'gloss', seg=6)
    return person('newhire', skin='skin3', hair='h_black', hairdo='short', top='petrol', tie='mustard', legs='petrol_d', shoes='ink', arms='carry', wide=1.08, extra=ex)


def chaser():
    def ex(m, k):
        y0, hy = k['y0'], k['hy']
        with m.part('body', (0, HIP, 0), BODY):
            # the tie has not caught up yet
            m.tube([(0.02, y0 + 0.35, 0.1), (0.07, y0 + 0.4, 0.06), (0.1, y0 + 0.4, -0.1), (0.13, y0 + 0.44, -0.26), (0.12, y0 + 0.39, -0.36)], [0.018, 0.028, 0.034, 0.04, 0.02], 'ink', 'fabric', seg=6, smooth=3, flat=0.35)
        with m.part('armR', (0.186 * 0.86, hy, 0), CARRY):
            m.box(0.15, 0.15, 0.01, at=(0.13, hy - 0.16, 0.27), c='mustard', s='paper', b=0.003, r=(-20, 8, 6))
            m.box(0.15, 0.15, 0.01, at=(0.15, hy - 0.14, 0.255), c='chalk', s='paper', b=0.003, r=(-20, -4, -10))
    return person('chaser', skin='skin2', hair='h_red', hairdo='swept', top='rose', legs='plum', shoes='chalk', arms='right', wide=0.86, tall=1.06, extra=ex, flare=1.15)


# hands: carried things hang on a part called 'box' that moves with both arms
def held(m, k, x=0.0, show=''):
    return m.part('box' + show, (x, k['hy'], 0), CARRY, show)


def requester():
    def ex(m, k):
        y0, hy = k['y0'], k['hy']
        with m.part('armL', (-0.186, hy, 0), CARRY):
            # one small change, on a list that reaches the floor
            m.box(0.2, 0.27, 0.016, at=(-0.13, hy - 0.2, 0.27), c='walnut', s='wood', b=0.006, r=(-16, 10, 0))
            m.box(0.08, 0.03, 0.02, at=(-0.137, hy + 0.045, 0.21), c='brass', s='metal', b=0.006, r=(-16, 10, 0))
            pts = [(hy + 0.04, 0.226), (hy - 0.19, 0.294), (hy - 0.33, 0.29), (hy - 0.46, 0.25), (hy - 0.56, 0.27)]
            for (ya, za), (yb, zb) in zip(pts, pts[1:]):
                m.quad((-0.215, yb, zb - 0.006), (-0.055, yb, zb + 0.012), (-0.055, ya, za + 0.012), (-0.215, ya, za - 0.006), c='chalk', two=True)
            for i in range(8):
                m.box(0.1, 0.012, 0.004, at=(-0.137, hy - 0.02 - i * 0.034, 0.257 + i * 0.0095), c='ink' if i != 5 else 'tomato', s='matte', b=0.001, r=(-16, 10, 0))
        with m.part('armR', (0.186, hy, 0), CARRY):
            m.tube([(0.14, hy - 0.2, 0.25), (0.1, hy - 0.06, 0.29)], [0.014, 0.012], 'tomato', 'gloss', seg=6)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.tube([(0.15, k['hc'] + 0.1, 0.09), (0.21, k['hc'] + 0.14, -0.08)], [0.012, 0.012], 'mustard', 'gloss', seg=6)
    return person('requester', skin='skin2', hair='h_black', hairdo='bob', top='orange', lapel='mustard', legs='walnut_d', shoes='ink', skirt='plum', glasses='ink', arms='carry', wide=0.96, extra=ex)


def chatterbox():
    def ex(m, k):
        hy, y0, f = k['hy'], k['y0'], k['front']
        with m.part('armR', (0.19, hy, 0), CARRY):
            m.cyl(0.05, 0.1, at=(0.17, hy - 0.17, 0.27), c='chalk', s='gloss', seg=12, top=0.055)
            m.ring(0.03, 0.009, at=(0.232, hy - 0.115, 0.27), c='chalk', seg=10, tseg=5, r=(90, 0, 0))
            m.cyl(0.046, 0.006, at=(0.17, hy - 0.075, 0.27), c='coffee', s='gloss', seg=12)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            # the mouth never closes
            m.ball(0.05, 0.036, 0.03, at=(0, k['hc'] - 0.118, 0.152), c='tomato_d', s='gloss', seg=12, rings=8)
            m.box(0.06, 0.014, 0.02, at=(0, k['hc'] - 0.103, 0.172), c='chalk', s='gloss', b=0.005)
        with m.part('body', (0, HIP, 0), BODY):
            m.tube([(-0.05, y0 + 0.37, 0.09), (0, y0 + 0.27, f + 0.004), (0.05, y0 + 0.37, 0.09)], 0.008, 'brass', 'metal', seg=6, smooth=3)
            m.cyl(0.026, 0.01, at=(0, y0 + 0.24, f + 0.012), c='brass', s='metal', seg=12, r=(90, 0, 0))
    return person('chatterbox', skin='skin4', hair='h_black', hairdo='big', top='lime', lapel='olive', legs='chalk', shoes='walnut', tache='h_black', arms='right', wide=1.12, belly=0.012, extra=ex, flare=1.25)


def carton(m, k, c='cork', w=0.46, h=0.3, d=0.3, y=-0.3, z=0.33):
    hy = k['hy']
    m.box(w, h, d, at=(0, hy + y, z), c=c, s='paper', b=0.012)
    m.box(w + 0.03, 0.055, d + 0.03, at=(0, hy + y + h - 0.03, z), c=mix(c, 'chalk', 0.2), s='paper', b=0.01)
    m.box(0.13, 0.04, 0.006, at=(0, hy + y + h * 0.42, z + d / 2 + 0.003), c='ink', s='matte', b=0.004)


def oldguard():
    def ex(m, k):
        hy, y0 = k['hy'], k['y0']
        with held(m, k, show='a>=1'):
            carton(m, k)
            m.box(0.2, 0.09, 0.005, at=(0, hy - 0.27, 0.483), c='chalk', s='paper', b=0.002)
            m.text('1998', 0.085, at=(0, hy - 0.252, 0.487), c='tomato_d')
            for i, c in enumerate(('petrol', 'tomato', 'mustard', 'petrol', 'slate')):
                m.box(0.066, 0.2, 0.22, at=(-0.15 + i * 0.075, hy - 0.06, 0.32), c=c, s='paper', b=0.006, r=(0, 0, (i - 2) * 2))
                m.box(0.04, 0.05, 0.004, at=(-0.15 + i * 0.075, hy + 0.04, 0.432), c='paper', s='paper', b=0.001)
        with m.part('body', (0, HIP, 0), BODY):
            for i in range(3):
                m.ball(0.013, at=(0, y0 + 0.04 + i * 0.08, k['front'] + 0.012), c='walnut_d', seg=8, rings=5)
            m.box(0.09, 0.075, 0.02, at=(0.09, y0 + 0.0, k['front'] - 0.01), c='leather', s='fabric', b=0.008)
    return person('oldguard', skin='skin1', hair='h_white', hairdo='bald', top='olive', lapel=False, shirt='bone', tie='tomato_d', legs='walnut', shoes='walnut_d', tache='h_white', brow='h_white', glasses='brass', arms='carry', wide=1.16, belly=0.03, extra=ex, flare=0.95)


def boardmember():
    def ex(m, k):
        hy, y0 = k['hy'], k['y0']
        with held(m, k, show='a>=1'):
            # a portable terminal the size of a suitcase; he is still in the call
            m.pad(0.46, 0.06, 0.28, at=(0, hy - 0.22, 0.3), c='putty', b=0.02, n=2)
            m.pad(0.46, 0.34, 0.06, at=(0, hy - 0.17, 0.46), c='putty', b=0.025, n=2, r=(-8, 0, 0))
            m.pad(0.36, 0.23, 0.02, at=(0, hy - 0.11, 0.425), c='g_blue', s='screen', b=0.01, n=2, r=(-8, 0, 0))
            m.pad(0.2, 0.05, 0.02, at=(0, hy + 0.02, 0.476), c='tomato', b=0.01, n=2, r=(-8, 0, 0))
            m.ball(0.018, at=(0.17, hy + 0.105, 0.452), c='g_red', s='glow', seg=8, rings=6)
            for i in range(4):
                m.box(0.34, 0.012, 0.03, at=(0, hy - 0.162, 0.21 + i * 0.044), c='soot', b=0.004)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.tube([(-0.2, k['hc'], 0.0), (-0.12, k['hc'] + 0.2, 0.01), (0, k['hc'] + 0.245, 0.01), (0.12, k['hc'] + 0.2, 0.01), (0.2, k['hc'], 0.0)], 0.013, 'ink', 'gloss', seg=6, smooth=3)
            for sx in (-1, 1):
                m.cyl(0.048, 0.03, at=(sx * 0.19, k['hc'] - 0.01, 0), c='ink', seg=12, r=(0, 0, -sx * 90))
            m.tube([(0.2, k['hc'] - 0.03, 0.02), (0.18, k['hc'] - 0.12, 0.14), (0.06, k['hc'] - 0.13, 0.2)], 0.008, 'ink', 'gloss', seg=5, smooth=3)
        with m.part('body', (0, HIP, 0), BODY):
            m.box(0.06, 0.05, 0.012, at=(-0.1, y0 + 0.23, k['front'] - 0.004), c='tomato', s='paper', b=0.004, r=(-8, 0, 8))
    return person('boardmember', skin='skin1', hair='h_grey', hairdo='slick', top='navy', lapel=mix('navy', 'sky', 0.25), tie='tomato', legs='navy', shoes='ink', arms='carry', wide=1.08, tall=1.04, extra=ex)


def impersonator():
    def ex(m, k):
        y0, hc, hy = k['y0'], k['hc'], k['hy']
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            # a hat, and the kind of glasses that come with a nose
            m.lathe([(0, 0.1), (0.245, 0.095), (0.262, 0.11), (0.245, 0.12), (0.2, 0.13), (0.195, 0.24), (0.17, 0.29), (0.09, 0.275), (0, 0.27)], at=(0, hc + 0.0, -0.045), c='walnut_d', s='fabric', seg=22, sq=(1, 1.02), r=(-13, 0, 0))
            m.ring(0.2, 0.017, at=(0, hc + 0.142, -0.075), c='tomato', s='fabric', seg=22, tseg=6, r=(-13, 0, 0))
            m.ball(0.056, 0.062, 0.075, at=(0, hc - 0.045, 0.215), c='pink', s='gloss', seg=12, rings=8)
            m.tube([(-0.12, hc - 0.1, 0.16), (-0.05, hc - 0.085, 0.205), (0, hc - 0.1, 0.21), (0.05, hc - 0.085, 0.205), (0.12, hc - 0.1, 0.16)], [0.015, 0.034, 0.026, 0.034, 0.015], 'ink', 'matte', seg=6, smooth=2)
        with m.part('body', (0, HIP, 0), BODY):
            m.lathe([(0.2, y0 + 0.36), (0.225, y0 + 0.5), (0.215, y0 + 0.51), (0.15, y0 + 0.4)], c='cork', s='fabric', seg=20, arc=(120, 420), sq=(1, 0.95))
            m.lathe([(0.17, y0 - 0.16), (0.225, y0 - 0.17), (0.225, y0 - 0.17), (0.18, y0), (0.155, y0 + 0.12)], c='cork', s='fabric', seg=20, sq=(1, 0.8))
            m.ring(0.163, 0.022, at=(0, y0 + 0.11, 0), c='leather', s='fabric', seg=20, tseg=6, sq=(1, 0.76))
            m.box(0.07, 0.06, 0.02, at=(0, y0 + 0.08, k['front'] + 0.005), c='brass', s='metal', b=0.006)
        with m.part('armR', (0.18, hy, 0), CARRY):
            for i, c in enumerate(('tomato', 'mustard', 'petrol')):
                m.box(0.1, 0.14, 0.006, at=(0.12 + i * 0.045, hy - 0.16, 0.27), c=c, s='gloss', b=0.003, r=(-14, 0, 14 - i * 16))
    return person('impersonator', skin='skin2', hair='h_brown', hairdo='slick', top='cork', lapel='walnut', shirt='ink', legs='ink', shoes='ink', glasses='ink', arms='right', wide=0.98, extra=ex, collar=False)


def coldcaller():
    def ex(m, k):
        y0, hc, hy = k['y0'], k['hc'], k['hy']
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.tube([(-0.2, hc, 0.0), (-0.12, hc + 0.21, 0.02), (0, hc + 0.258, 0.02), (0.12, hc + 0.21, 0.02), (0.2, hc, 0.0)], 0.015, 'tomato', 'gloss', seg=6, smooth=3)
            for sx in (-1, 1):
                m.cyl(0.058, 0.035, at=(sx * 0.187, hc - 0.01, 0), c='tomato', seg=14, r=(0, 0, -sx * 90))
            m.tube([(-0.21, hc - 0.03, 0.02), (-0.19, hc - 0.13, 0.15), (-0.06, hc - 0.135, 0.215)], 0.009, 'ink', 'gloss', seg=5, smooth=3)
            m.ball(0.024, at=(-0.05, hc - 0.135, 0.218), c='ink', seg=8, rings=6)
            # number withheld
            m.box(0.33, 0.078, 0.026, at=(0, hc - 0.03, 0.172), c='ink', s='matte', b=0.008)
        with m.part('box', (0.19, hy, 0), CARRY):
            # the phone comes along, cord and all
            m.pad(0.2, 0.09, 0.2, at=(0.15, hy - 0.2, 0.3), c='tomato', b=0.03, n=2)
            m.cyl(0.062, 0.02, at=(0.15, hy - 0.115, 0.32), c='chalk', seg=14)
            m.cyl(0.026, 0.026, at=(0.15, hy - 0.115, 0.32), c='tomato_d', seg=10)
            pts = [(0.24 + 0.022 * math.cos(i * 1.5), hy - 0.2 - i * 0.011 + 0.0, 0.2 - i * 0.017 + 0.022 * math.sin(i * 1.5)) for i in range(26)]
            m.tube(pts, 0.008, 'ink', 'gloss', seg=5)
    return person('coldcaller', skin='skin1', hair='h_blond', hairdo='bun', top='cobalt', lapel='navy', legs='skin1', shoes='tomato', skirt='cobalt', arms='right', wide=0.96, extra=ex)


def phonecaller():
    def ex(m, k):
        y0, hc, hy = k['y0'], k['hc'], k['hy']
        with m.part('armR', (0.19, hy, 0), CARRY):
            # held in front of the mouth like a slice of pizza
            m.tube([(0.02, hy - 0.05, 0.36), (0.07, hy - 0.015, 0.36), (0.2, hy - 0.05, 0.3), (0.24, hy - 0.1, 0.28)], [0.036, 0.026, 0.026, 0.038], 'mustard', 'gloss', seg=8, smooth=3)
            m.ball(0.05, 0.034, 0.05, at=(0.015, hy - 0.062, 0.365), c='mustard', seg=12, rings=6)
            m.ball(0.05, 0.034, 0.05, at=(0.245, hy - 0.115, 0.275), c='mustard', seg=12, rings=6)
        with m.part('armL', (-0.19, hy, 0), CARRY):
            m.pad(0.24, 0.12, 0.22, at=(-0.17, hy - 0.22, 0.28), c='mustard', b=0.04, n=2)
            m.cyl(0.075, 0.018, at=(-0.17, hy - 0.105, 0.3), c='chalk', seg=16)
            m.cyl(0.03, 0.026, at=(-0.17, hy - 0.105, 0.3), c='mustard_d', seg=10)
            pts = [(-0.1 + i * 0.016, hy - 0.2 + 0.016 * math.cos(i * 1.7) - 0.05 * math.sin(i / 14 * math.pi), 0.38 + 0.016 * math.sin(i * 1.7)) for i in range(15)]
            m.tube(pts, 0.007, 'ink', 'gloss', seg=5)
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            for sx in (-1, 1):
                m.pad(0.115, 0.082, 0.02, at=(sx * 0.07, hc - 0.036, 0.182), c='ink', s='gloss', b=0.025, n=2)
            m.box(0.05, 0.014, 0.014, at=(0, hc + 0.015, 0.186), c='brass', s='metal', b=0.004)
    return person('phonecaller', skin='skin3', hair='h_black', hairdo='pomp', top='pine', lapel='leaf_l', shirt='mustard', legs='pine', shoes='chalk', arms='carry', wide=1.05, tall=1.03, extra=ex, flare=1.2)


def birthday():
    def ex(m, k):
        y0, hc, hy = k['y0'], k['hc'], k['hy']
        with m.part('head', (0, y0 + 0.4, 0), HEAD):
            m.cyl(0.105, 0.24, at=(0.03, hc + 0.17, -0.01), c='tomato', s='paper', seg=16, top=0.008, b=0.004, r=(-6, 0, -9))
            for i in range(3):
                m.ring(0.088 - i * 0.031, 0.011, at=(0.035 + i * 0.012, hc + 0.2 + i * 0.066, -0.014 - i * 0.006), c=('mustard', 'chalk', 'sky')[i], seg=14, tseg=5, r=(-6, 0, -9))
            m.ball(0.035, at=(0.07, hc + 0.42, -0.035), c='mustard', s='fabric', seg=10, rings=8)
        with held(m, k):
            m.cyl(0.25, 0.022, at=(0, hy - 0.23, 0.34), c='chrome', s='metal', seg=22)
            m.cyl(0.21, 0.12, at=(0, hy - 0.21, 0.34), c='chalk', s='gloss', seg=22)
            m.cyl(0.14, 0.1, at=(0, hy - 0.095, 0.34), c='pink', s='gloss', seg=20)
            for a in range(0, 360, 36):
                ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
                m.ball(0.026, at=(0.2 * ca, hy - 0.085, 0.34 + 0.2 * sa), c='tomato', seg=8, rings=5)
            for a in (0, 72, 144, 216, 288):
                x, z = 0.085 * math.cos(math.radians(a)), 0.34 + 0.085 * math.sin(math.radians(a))
                m.cyl(0.011, 0.075, at=(x, hy + 0.0, z), c='sky', seg=6)
                m.ball(0.015, 0.027, 0.015, at=(x, hy + 0.098, z), c='g_amber', s='glow', seg=6, rings=6)
        with m.part('body', (0, HIP, 0), BODY):
            for i in range(7):
                a = math.radians(-60 + i * 20)
                m.ball(0.02, at=(0.09 * math.sin(a), y0 + 0.355 - 0.05 * math.cos(a), 0.075 + 0.035 * math.cos(a)), c=('mustard', 'chalk')[i % 2], seg=8, rings=5)
    return person('birthday', skin='skin3', hair='h_brown', hairdo='bob', top='rose', lapel=False, shirt='pink', legs='skin3', shoes='chalk', skirt='rose', arms='carry', wide=1.02, extra=ex)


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
        with held(m, k, show='a>=1'):
            m.box(0.52, 0.24, 0.28, at=(0, hy - 0.32, 0.34), c='tomato', s='metal', b=0.015)
            m.box(0.54, 0.05, 0.3, at=(0, hy - 0.1, 0.34), c='tomato_d', s='metal', b=0.012)
            m.tube([(-0.12, hy - 0.05, 0.34), (-0.11, hy + 0.03, 0.34), (0.11, hy + 0.03, 0.34), (0.12, hy - 0.05, 0.34)], 0.018, 'chrome', 'metal', seg=7, smooth=2)
            for sx in (-1, 1):
                m.box(0.06, 0.07, 0.02, at=(sx * 0.17, hy - 0.15, 0.487), c='chrome', s='metal', b=0.006)
        with held(m, k, show='a==0'):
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
    return person('repairguy', skin='skin3', hair='h_black', hairdo='short', top='chalk', lapel=False, sleeve='chalk', legs='cobalt', shoes='leather', tache='h_black', jacket=False, arms='carry', wide=1.24, tall=1.02, belly=0.045, extra=ex, flare=1.1)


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
        with held(m, k, show='a>=1'):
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


PEOPLE = {f.__name__: f for f in (
    intern, newhire, chaser, requester, chatterbox, oldguard, boardmember, impersonator, coldcaller, phonecaller, birthday,
    headofcomms, repairguy, presenter, cleaner, linemanager, baby, smoker, consultant, hrmanager, projectmanager, finalreview)}
