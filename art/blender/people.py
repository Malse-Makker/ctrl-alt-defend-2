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
        m.ball(0.285, 0.265, 0.25, at=(0, 0.055, -0.06), c=c, s=s, seg=18, rings=12)
        for a in range(0, 360, 40):
            x, z = math.cos(math.radians(a)) * 0.21, math.sin(math.radians(a)) * 0.17 - 0.07
            if z < 0.05:
                m.ball(0.105, at=(x, 0.02 + 0.08 * math.sin(a * 3), z), c=c, s=s, seg=8, rings=6)
        m.ball(0.19, 0.1, 0.1, at=(0, 0.17, 0.1), c=c, s=s, seg=12, rings=6)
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


PEOPLE = {'intern': intern, 'newhire': newhire, 'chaser': chaser}
