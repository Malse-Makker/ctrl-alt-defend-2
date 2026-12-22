"""What the machine by the lift sells for Recognition. They stand on y=0 and look at +z."""
import math
from kit import Model
from towers import envelope

GOODS = {}


def good(f):
    GOODS['perk_' + f.__name__] = lambda: f(Model('perk_' + f.__name__))
    return f


@good
def budget(m):
    """A petty cash tin that does not close any more."""
    m.box(0.56, 0.2, 0.36, at=(0, 0, 0), c='petrol', b=0.03)
    m.box(0.5, 0.02, 0.3, at=(0, 0.195, 0), c='petrol_d', s='matte', b=0.004)
    m.box(0.56, 0.07, 0.36, at=(0, 0.22, -0.2), c='petrol', b=0.03, r=(-62, 0, 0))
    m.tube([(-0.09, 0.253, -0.262), (-0.09, 0.281, -0.315), (0.09, 0.281, -0.315), (0.09, 0.253, -0.262)], 0.014, 'chrome', 'metal', seg=7, smooth=3)
    m.box(0.09, 0.09, 0.02, at=(0, 0.06, 0.18), c='chrome', s='metal', b=0.012)
    m.box(0.016, 0.04, 0.02, at=(0, 0.085, 0.186), c='ink', s='matte', b=0.004)
    for i, (x, z, n) in enumerate(((-0.17, 0.05, 5), (-0.05, 0.08, 3), (-0.12, -0.06, 6), (0.03, -0.03, 4))):
        for k in range(n):
            m.cyl(0.052, 0.02, at=(x + 0.004 * ((i + k) % 3), 0.19 + k * 0.021, z), c='brass', s='metal', seg=14, b=0.004)
    for i in range(3):
        m.box(0.2, 0.012, 0.11, at=(0.15, 0.2 + i * 0.03, 0.02 - i * 0.02), c=('mint', 'chalk', 'pink')[i], s='paper', b=0.002, r=(0, 8 - i * 9, 12))
    return m


@good
def caffeine(m):
    """A thermos with a cup on top, big enough for a whole department."""
    m.lathe([(0, 0), (0.13, 0), (0.13, 0), (0.135, 0.02), (0.135, 0.36), (0.12, 0.41), (0.09, 0.44), (0, 0.44)], c='tomato', seg=22)
    m.cyl(0.137, 0.05, at=(0, 0.05, 0), c='chalk', seg=22, b=0.004)
    m.cyl(0.137, 0.018, at=(0, 0.115, 0), c='mustard', seg=22, b=0.004)
    m.cyl(0.095, 0.03, at=(0, 0.43, 0), c='chrome', s='metal', seg=20)
    m.lathe([(0, 0.46), (0.085, 0.46), (0.085, 0.46), (0.1, 0.56), (0.1, 0.56), (0.075, 0.585), (0, 0.59)], c='chalk', seg=20)
    m.tube([(0.13, 0.33, 0), (0.22, 0.32, 0), (0.23, 0.2, 0), (0.22, 0.12, 0), (0.13, 0.11, 0)], 0.02, 'ink', 'matte', seg=7, smooth=3)
    m.lathe([(0, 0), (0.075, 0), (0.075, 0), (0.095, 0.12), (0.095, 0.12), (0.082, 0.12), (0.078, 0.095), (0, 0.095)], at=(-0.25, 0, 0.1), c='chalk', seg=16)
    m.cyl(0.078, 0.004, at=(-0.25, 0.092, 0.1), c='coffee', s='gloss', seg=16)
    m.ring(0.036, 0.011, at=(-0.355, 0.062, 0.1), c='chalk', seg=12, tseg=6, r=(90, 0, 0))
    return m


@good
def discount(m):
    """A price gun and its stickers."""
    with m.at(0, 0, 0, r=(0, 62, 0)):
        m.box(0.12, 0.17, 0.36, at=(0, 0.29, 0), c='mustard', b=0.035)
        m.box(0.085, 0.3, 0.1, at=(0, 0.02, -0.1), c='ink', s='matte', b=0.03, r=(-14, 0, 0))
        m.tube([(0, 0.29, 0.03), (0, 0.19, 0.04), (0, 0.13, -0.05)], 0.018, 'chrome', 'metal', seg=7, smooth=3)
        m.cyl(0.085, 0.05, at=(0.025, 0.5, -0.04), c='chalk', s='paper', seg=20, r=(0, 0, 90))
        m.cyl(0.03, 0.06, at=(0.03, 0.5, -0.04), c='petrol', seg=12, r=(0, 0, 90))
        m.box(0.13, 0.07, 0.008, at=(0, 0.22, 0.2), c='chalk', s='paper', b=0.002, r=(20, 0, 0))
        m.box(0.11, 0.05, 0.01, at=(-0.001, 0.35, 0.18), c='petrol_d', s='matte', b=0.004)
    for i, (x, z, r) in enumerate(((-0.2, 0.12, 18), (0.2, 0.16, -24), (0.24, -0.02, 8), (-0.24, -0.06, -30))):
        m.box(0.13, 0.008, 0.08, at=(x, 0, z), c=('tomato', 'chalk', 'mustard', 'chalk')[i], s='paper', b=0.002, r=(0, r, 0))
        m.box(0.07, 0.004, 0.014, at=(x, 0.008, z), c='ink', s='matte', b=0.001, r=(0, r, 0))
    return m


@good
def reboot(m):
    """One very well used Del key."""
    m.box(0.5, 0.1, 0.44, at=(0, 0, 0), c='soot', b=0.03)
    m.box(0.12, 0.1, 0.12, at=(0, 0.09, 0), c='ink', s='matte', b=0.01)
    m.box(0.42, 0.22, 0.38, at=(0, 0.17, 0), c='tomato', b=0.045, taper=(0.76, 0.76))
    m.text('Del', 0.15, at=(0, 0.394, 0.045), c='chalk', r=(-90, 0, 0), depth=0.006)
    m.text('Del', 0.1, at=(0, 0.23, 0.182), c='chalk', r=(-14, 0, 0), depth=0.006)
    m.tube([(0.2, 0.04, -0.2), (0.3, 0.03, -0.2), (0.33, 0.02, -0.02), (0.3, 0.02, 0.16)], 0.016, 'ink', 'matte', seg=6, smooth=3)
    return m


@good
def early(m):
    """An alarm clock with two bells, set for much too early."""
    for x in (-0.1, 0.1):
        m.cyl(0.018, 0.09, at=(x, 0, 0.02), c='brass', s='metal', seg=8, r=(0, 0, 18 if x < 0 else -18))
    m.cyl(0.2, 0.15, at=(0, 0.25, -0.075), c='mint', seg=28, r=(90, 0, 0), b=0.03)
    m.cyl(0.165, 0.012, at=(0, 0.25, 0.072), c='chalk', s='paper', seg=28, r=(90, 0, 0), b=0.002)
    m.ring(0.178, 0.016, at=(0, 0.25, 0.076), c='brass', s='metal', seg=28, tseg=8, r=(90, 0, 0))
    for i in range(12):
        a = math.radians(i * 30)
        m.box(0.014, 0.034 if i % 3 == 0 else 0.018, 0.006, at=(math.sin(a) * 0.135, 0.25 + math.cos(a) * 0.135 - 0.012, 0.086), c='ink', s='matte', b=0.001)
    m.box(0.02, 0.1, 0.008, at=(-0.022, 0.25, 0.09), c='ink', s='matte', b=0.003, r=(0, 0, 38))
    m.box(0.014, 0.125, 0.008, at=(0.0, 0.245, 0.096), c='tomato', s='matte', b=0.003, r=(0, 0, -6))
    for x in (-0.1, 0.1):
        m.ball(0.082, 0.06, 0.075, at=(x, 0.455, 0), c='brass', s='metal', seg=16, rings=8, cut=(0, 96), r=(0, 0, 26 if x < 0 else -26))
        m.cyl(0.012, 0.05, at=(x * 0.86, 0.42, 0), c='brass', s='metal', seg=8)
    m.tube([(-0.05, 0.49, 0), (-0.03, 0.57, 0), (0.03, 0.57, 0), (0.05, 0.49, 0)], 0.012, 'chrome', 'metal', seg=7, smooth=3)
    m.cyl(0.026, 0.035, at=(0, 0.46, 0), c='chrome', s='metal', seg=10)
    return m


@good
def refs(m):
    """A letter that says you were a pleasure to work with."""
    with m.at(0, 0.03, -0.02, r=(-10, 0, 0)):
        m.box(0.4, 0.5, 0.012, at=(-0.03, 0.04, -0.02), c='chalk', s='paper', b=0.003, r=(0, 0, 4))
        for i in range(6):
            m.box((0.28, 0.24, 0.3, 0.26, 0.29, 0.14)[i], 0.014, 0.006, at=(-0.04 - (0.3 - (0.28, 0.24, 0.3, 0.26, 0.29, 0.14)[i]) / 2, 0.47 - i * 0.045, -0.008), c='slate', s='matte', b=0.001, r=(0, 0, 4))
        envelope(m, 0.46, 0.29, 'paper', at=(0, 0, 0.02), r=(0, 0, 0))
        m.cyl(0.055, 0.022, at=(0, 0.13, 0.034), c='tomato', seg=18, r=(90, 0, 0), b=0.008)
        m.cyl(0.032, 0.008, at=(0, 0.13, 0.055), c='tomato_d', seg=14, r=(90, 0, 0))
    m.box(0.44, 0.04, 0.16, at=(0, 0, 0), c='walnut', s='wood', b=0.012)
    return m


@good
def union(m):
    """A membership card on a lanyard."""
    m.tube([(-0.08, 0.43, 0), (-0.17, 0.52, -0.05), (-0.2, 0.4, -0.12), (0, 0.03, -0.16), (0.2, 0.4, -0.12), (0.17, 0.52, -0.05), (0.08, 0.43, 0)], 0.02, 'petrol', 'fabric', seg=6, smooth=4, flat=0.4)
    with m.at(0, 0.02, 0, r=(-8, 0, 0)):
        m.box(0.36, 0.42, 0.03, at=(0, 0, 0), c='chalk', b=0.02)
        m.box(0.36, 0.12, 0.034, at=(0, 0.3, 0), c='tomato', b=0.018)
        m.box(0.09, 0.022, 0.04, at=(0, 0.375, 0), c='ink', s='matte', b=0.008)
        m.ball(0.052, 0.06, 0.02, at=(-0.085, 0.21, 0.018), c='pink', s='matte', seg=12, rings=8)
        m.box(0.13, 0.075, 0.02, at=(-0.085, 0.075, 0.012), c='petrol', s='matte', b=0.02)
        for i, w in enumerate((0.13, 0.1, 0.12)):
            m.box(w, 0.02, 0.006, at=(0.085 - (0.13 - w) / 2, 0.21 - i * 0.05, 0.03), c='slate', s='matte', b=0.001)
        m.text('II', 0.1, at=(0, 0.318, 0.034), c='chalk', depth=0.005)
    m.box(0.3, 0.035, 0.14, at=(0, 0, 0), c='soot', b=0.012)
    return m


@good
def smoke(m):
    """A lighter and a book of matches: five minutes outside."""
    m.box(0.19, 0.3, 0.09, at=(-0.09, 0, 0), c='chrome', s='metal', b=0.022)
    m.box(0.19, 0.12, 0.09, at=(-0.2, 0.394, 0), c='chrome', s='metal', b=0.022, r=(0, 0, 100))
    m.box(0.12, 0.07, 0.06, at=(-0.07, 0.3, 0), c='steel', s='metal', b=0.008)
    m.cyl(0.03, 0.03, at=(-0.125, 0.35, -0.015), c='steel', s='metal', seg=12, r=(90, 0, 0))
    m.ball(0.034, 0.075, 0.034, at=(-0.055, 0.44, 0), c='g_amber', s='glow', seg=12, rings=8)
    m.ball(0.018, 0.045, 0.02, at=(-0.055, 0.425, 0.022), c='g_white', s='glow', seg=8, rings=6)
    m.box(0.12, 0.1, 0.008, at=(-0.09, 0.1, 0.046), c='tomato', s='gloss', b=0.012)
    with m.at(0.17, 0, 0.04, r=(-12, -16, 0)):
        m.box(0.2, 0.17, 0.03, at=(0, 0, 0), c='petrol', s='paper', b=0.004)
        m.box(0.2, 0.03, 0.036, at=(0, 0.02, 0), c='soot', s='matte', b=0.003)
        for i in range(7):
            m.box(0.015, 0.1, 0.01, at=(-0.078 + i * 0.026, 0.15, 0), c='oak', s='paper', b=0.002)
            m.ball(0.012, 0.017, 0.011, at=(-0.078 + i * 0.026, 0.262, 0), c='tomato', s='matte', seg=7, rings=5)
    return m
