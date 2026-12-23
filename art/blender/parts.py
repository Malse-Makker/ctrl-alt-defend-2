"""Small things that more than one model needs: a cup, a screen, some keys, an envelope."""
import math
from kit import mix

C, Si = lambda a: math.cos(math.radians(a)), lambda a: math.sin(math.radians(a))


def keys(m, cols, rows, w, d, at, r, palette, h=0.03):
    """A small keyboard: rows of keycaps on a slope."""
    kw, kd = w / cols, d / rows
    with m.at(*at, r=r):
        for i in range(cols):
            for j in range(rows):
                c = palette[(i * 3 + j * 5 + i * j) % len(palette)]
                m.box(kw * 0.8, h, kd * 0.8, at=(-w / 2 + kw * (i + 0.5), 0, -d / 2 + kd * (j + 0.5)), c=c, s='gloss', b=0.006, taper=(0.8, 0.8))


def envelope(m, w=0.2, h=0.13, c='chalk', at=(0, 0, 0), r=None):
    with m.at(*at, r=r):
        m.box(w, h, 0.014, c=c, s='paper', b=0.004)
        m.tube([(-w / 2 + 0.01, h - 0.012, 0.009), (0, h * 0.42, 0.012), (w / 2 - 0.01, h - 0.012, 0.009)], 0.0045, mix(c, 'ink', 0.35), 'matte', seg=4, caps=False)


def screen(m, w, h, at, r=None, c='g_screen', bezel='ink'):
    with m.at(*at, r=r):
        m.pad(w + 0.05, h + 0.05, 0.05, at=(0, -0.025, 0), c=bezel, s='gloss', b=0.024, n=2)
        m.pad(w, h, 0.04, at=(0, 0, 0.02), c=c, s='screen', b=0.02, n=3, puff=0.012)


def cup(m, at, r=0.05, c='chalk'):
    x, y, z = at
    m.lathe([(0, 0), (r * 0.6, 0), (r * 0.65, 0.004), (r, r * 1.25), (r, r * 1.25), (r * 0.88, r * 1.25), (r * 0.8, r * 1.1), (0, r * 1.1)], at=at, c=c, s='gloss', seg=12)
    m.tube([(x + r * 0.85, y + r * 1.0, z), (x + r * 1.5, y + r * 0.95, z), (x + r * 1.4, y + r * 0.45, z), (x + r * 0.75, y + r * 0.35, z)], r * 0.13, c, 'gloss', seg=5, smooth=2)
