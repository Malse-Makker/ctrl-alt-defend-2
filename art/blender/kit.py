"""Modelling kit. Every model in the game is code built from these primitives.

Coordinates are the game's: x right, y up, z towards the camera (south). One unit is one tile.
A primitive's `at` is the middle of its underside, so things stack without arithmetic.

A Model collects vertices with a colour, a surface class (how the shader lights it) and a part
(which piece of a puppet it belongs to). No modifiers and no hidden Blender state: the same call
always gives the same triangles.
"""
import math
import numpy as np

# ------------------------------------------------------------------ surfaces (see render/shaders)
SURF = {
    'matte': 0, 'gloss': 1, 'metal': 2, 'wood': 3, 'fabric': 4, 'glow': 5, 'skin': 6, 'leaf': 7,
    'paper': 8, 'screen': 9, 'lamp': 10, 'glass': 11, 'pane': 12,
}

# ------------------------------------------------------------------ palette (sRGB)
PAL = {
    # housings and paper
    'putty': '#d8cdb4', 'putty_d': '#b3a68a', 'bone': '#ece4d2', 'paper': '#f6f0e1', 'chalk': '#fbf8f0',
    # ink and darks (all lean green-black, never neutral)
    'ink': '#1d2421', 'soot': '#2b3330', 'slate': '#48534f', 'rubber': '#232927',
    # the loud ones
    'tomato': '#d8402a', 'tomato_d': '#a82c1b', 'mustard': '#dc9626', 'mustard_d': '#ab6f14',
    'petrol': '#0f5b5c', 'petrol_d': '#0a4243', 'pine': '#1f5a41', 'sky': '#7fb7c9', 'sky_d': '#4f8ca3',
    'pink': '#e9a3a0', 'rose': '#c9606b', 'plum': '#6b3550', 'olive': '#7c7a34', 'lime': '#a9b63c',
    'navy': '#26385a', 'cobalt': '#2f5fa8', 'orange': '#e2702a', 'lilac': '#a493c4', 'mint': '#a9cdb4',
    # materials
    'walnut': '#7a4a2b', 'walnut_d': '#54301b', 'oak': '#c08a52', 'cork': '#c79763', 'leather': '#8a4a2a',
    'chrome': '#c9cfcd', 'steel': '#8f9a98', 'brass': '#c8985a', 'concrete': '#a7a69c',
    'leaf': '#3f7a3c', 'leaf_d': '#2a5a30', 'leaf_l': '#7fa646', 'soil': '#3f2a1e', 'clay': '#bf6238',
    'coffee': '#3b2015', 'glass': '#bfe0dc',
    'red': '#d8402a', 'green': '#4f9a52', 'white': '#fbf8f0', 'black': '#1d2421',
    # skin
    'skin1': '#f0c39a', 'skin2': '#dba06f', 'skin3': '#b67747', 'skin4': '#8a5432', 'skin5': '#5f3822',
    # hair
    'h_black': '#241d1c', 'h_brown': '#5b3620', 'h_red': '#b4552a', 'h_blond': '#dcb061', 'h_grey': '#a9a49a', 'h_white': '#e6e1d4',
    # light
    'g_warm': '#ffdca0', 'g_screen': '#9fe8c0', 'g_amber': '#ffb43c', 'g_red': '#ff5a3c', 'g_blue': '#8fd0ff', 'g_white': '#fff6e0',
}


TINT = {'@trim:': 1, '@hull:': 2}


def rgb(c):
    """'@trim:brass' and '@hull:putty' are repainted by the game in the colour of the leading path."""
    if isinstance(c, (tuple, list)):
        return tuple(c)
    if c[0] == '@':
        c = c[6:]
    h = PAL.get(c, c)
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


# ------------------------------------------------------------------ transforms
def T(x=0, y=0, z=0):
    m = np.eye(4)
    m[:3, 3] = (x, y, z)
    return m


def S(x=1, y=None, z=None):
    y = x if y is None else y
    z = x if z is None else z
    return np.diag([x, y, z, 1.0])


def R(axis, deg):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    m = np.eye(4)
    if axis == 'x':
        m[1:3, 1:3] = [[c, -s], [s, c]]
    elif axis == 'y':
        m[0, 0], m[0, 2], m[2, 0], m[2, 2] = c, s, -s, c
    else:
        m[:2, :2] = [[c, -s], [s, c]]
    return m


def rot(r):
    """(rx, ry, rz) in degrees, applied x, then y, then z."""
    if r is None:
        return np.eye(4)
    return R('z', r[2]) @ R('y', r[1]) @ R('x', r[0])


# ------------------------------------------------------------------ the model
class Model:
    detail = 1.0  # scales how round round things are
    lite = False  # for phones: two steps in a soft edge instead of three, one in a small edge

    def _seg(self, n, lo=5):
        return max(min(lo, n), int(round(n * Model.detail)))

    def __init__(self, name):
        self.name = name
        self.P, self.N, self.C, self.F, self.Q, self.I, self.W = [], [], [], [], [], [], []
        self.count = 0
        self.stack = [np.eye(4)]
        self.parts = [dict(name='root', pivot=(0, 0, 0), anim=0, show='')]
        self.cur = 0
        self.lights = []
        self.glass = None  # a second Model for see-through pieces

    # -- structure
    def push(self, m):
        self.stack.append(self.stack[-1] @ m)
        return self

    def pop(self):
        self.stack.pop()
        return self

    def at(self, x=0, y=0, z=0, r=None, s=None):
        """with m.at(...): everything inside is placed relative to that spot."""
        mat = T(x, y, z) @ rot(r)
        if s is not None:
            mat = mat @ (S(*s) if isinstance(s, (tuple, list)) else S(s))
        return _Scope(self, mat)

    def part(self, name, pivot=(0, 0, 0), anim=0, show=''):
        """with m.part(...): the piece moves around `pivot` (model space) as `anim`.
        show: when it is there, in upgrade tiers of the three paths ('a>=1', 'b==3', 'max<3')."""
        return _Part(self, name, pivot, anim, show)

    # -- raw
    def add(self, P, N, I, c, s='matte', M=None):
        P = np.asarray(P, float).reshape(-1, 3)
        N = np.asarray(N, float).reshape(-1, 3)
        I = np.asarray(I, int).reshape(-1, 3)
        tgt = self
        if s == 'glass':
            if self.glass is None:
                self.glass = Model(self.name + '.glass')
            tgt = self.glass
            tgt.parts = self.parts
        W = self.stack[-1] if M is None else self.stack[-1] @ M
        P = P @ W[:3, :3].T + W[:3, 3]
        lin = W[:3, :3]
        N = N @ np.linalg.inv(lin)
        N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        if np.linalg.det(lin) < 0:
            I = I[:, ::-1]
        n = len(P)
        col = np.asarray(c, float) if isinstance(c, np.ndarray) else np.tile(rgb(c), (n, 1))
        tgt.P.append(P)
        tgt.N.append(N)
        tgt.C.append(col)
        tgt.F.append(np.full(n, SURF[s]))
        tgt.Q.append(np.full(n, self.cur))
        tgt.W.append(np.full(n, TINT.get(c[:6], 0) if isinstance(c, str) else 0))
        tgt.I.append(I + tgt.count)
        tgt.count += n
        return self

    # -- primitives
    def box(self, w, h, d, at=(0, 0, 0), c='putty', s='gloss', b=0.02, r=None, taper=None, sub=0):
        """Chamfered box. The chamfer carries face normals, so it catches light like a rounded edge.
        taper=(tx, tz): size of the top compared with the bottom. sub: split faces to at most this size."""
        b = min(b, w * 0.49, h * 0.49, d * 0.49)
        hx, hy, hz = w / 2, h / 2, d / 2
        M = T(at[0], at[1], at[2]) @ rot(r) @ T(0, hy, 0)
        P, N, I = [], [], []
        ix = {}
        H = (hx, hy, hz)
        for ax in range(3):
            for sg in (-1, 1):
                u, v = (ax + 1) % 3, (ax + 2) % 3
                for su in (-1, 1):
                    for sv in (-1, 1):
                        p = [0, 0, 0]
                        p[ax] = sg * H[ax]
                        p[u] = su * (H[u] - b)
                        p[v] = sv * (H[v] - b)
                        n = [0, 0, 0]
                        n[ax] = sg
                        key = [0, 0, 0]
                        key[ax], key[u], key[v] = sg, su, sv
                        ix[(ax, tuple(key))] = len(P)
                        P.append(p)
                        N.append(n)

        def quad(a, b_, c_, d_, out):
            pa, pb, pc = (np.array(P[i]) for i in (a, b_, c_))
            if np.dot(np.cross(pb - pa, pc - pa), out) < 0:
                a, b_, c_, d_ = a, d_, c_, b_
            I.append((a, b_, c_))
            I.append((a, c_, d_))

        for ax in range(3):
            u, v = (ax + 1) % 3, (ax + 2) % 3
            for sg in (-1, 1):
                def k(su, sv):
                    key = [0, 0, 0]
                    key[ax], key[u], key[v] = sg, su, sv
                    return ix[(ax, tuple(key))]
                out = [0, 0, 0]
                out[ax] = sg
                if sub and min(H[u], H[v]) * 2 > 0.05 and max(H[u], H[v]) * 2 > sub:
                    nu = max(1, int(math.ceil(H[u] * 2 / sub)))
                    nv = max(1, int(math.ceil(H[v] * 2 / sub)))
                    base = len(P)
                    for i in range(nu + 1):
                        for j in range(nv + 1):
                            p = [0, 0, 0]
                            p[ax] = sg * H[ax]
                            p[u] = (H[u] - b) * (2 * i / nu - 1)
                            p[v] = (H[v] - b) * (2 * j / nv - 1)
                            P.append(p)
                            N.append(out)
                    for i in range(nu):
                        for j in range(nv):
                            a = base + i * (nv + 1) + j
                            quad(a, a + nv + 1, a + nv + 2, a + 1, out)
                else:
                    quad(k(-1, -1), k(1, -1), k(1, 1), k(-1, 1), out)
        if b > 1e-5:
            for ax in range(3):  # edges running along ax
                u, v = (ax + 1) % 3, (ax + 2) % 3
                for su in (-1, 1):
                    for sv in (-1, 1):
                        def k2(face, sa):
                            key = [0, 0, 0]
                            key[ax], key[u], key[v] = sa, su, sv
                            return ix[(face, tuple(key))]
                        out = [0, 0, 0]
                        out[u], out[v] = su, sv
                        quad(k2(u, -1), k2(u, 1), k2(v, 1), k2(v, -1), out)
            for sx in (-1, 1):
                for sy in (-1, 1):
                    for sz in (-1, 1):
                        key = (sx, sy, sz)
                        a, b2, c2 = ix[(0, key)], ix[(1, key)], ix[(2, key)]
                        pa, pb, pc = (np.array(P[i]) for i in (a, b2, c2))
                        if np.dot(np.cross(pb - pa, pc - pa), key) < 0:
                            b2, c2 = c2, b2
                        I.append((a, b2, c2))
        P = np.array(P, float)
        N = np.array(N, float)
        if taper is not None:
            t = (P[:, 1] + hy) / h
            P[:, 0] *= 1 + (taper[0] - 1) * t
            P[:, 2] *= 1 + (taper[1] - 1) * t
        return self.add(P, N, I, c, s, M)

    def pad(self, w, h, d, at=(0, 0, 0), c='putty', s='gloss', b=0.08, r=None, n=3, puff=0.0):
        """Softly rounded box (cushions, housings, keycaps): n segments per rounded edge."""
        hx, hy, hz = w / 2, h / 2, d / 2
        b = min(b, hx, hy, hz)
        if Model.lite:
            n = min(n, 1 if b < 0.035 else 2)

        def axis(hh):
            lo = [-hh + b - b * math.tan((1 - i / n) * math.pi / 4) for i in range(n)]
            c0 = -hh + b
            out = lo + [c0] + ([-c0] if hh - b > 1e-6 else []) + [-x for x in reversed(lo)]
            return out
        H = (hx, hy, hz)
        axs = [axis(x) for x in H]
        P, N, I = [], [], []
        for ax in range(3):
            u, v = (ax + 1) % 3, (ax + 2) % 3
            gu, gv = axs[u], axs[v]
            for sg in (-1, 1):
                base = len(P)
                for a in gu:
                    for b_ in gv:
                        q = np.zeros(3)
                        q[ax], q[u], q[v] = sg * H[ax], a, b_
                        inner = np.array([max(-(H[i] - b), min(H[i] - b, q[i])) for i in range(3)])
                        dv = q - inner
                        nn = dv / (np.linalg.norm(dv) or 1)
                        p = inner + nn * b
                        if puff:
                            e = 1.0
                            for i in range(3):
                                if i != ax:
                                    e *= 1 - (p[i] / H[i]) ** 2
                            p = p + nn * puff * max(0, e)
                        P.append(p)
                        N.append(nn)
                m_ = len(gv)
                for i in range(len(gu) - 1):
                    for j in range(m_ - 1):
                        a = base + i * m_ + j
                        q = (a, a + m_, a + m_ + 1, a + 1)
                        if sg < 0:
                            q = q[::-1]
                        I.append((q[0], q[1], q[2]))
                        I.append((q[0], q[2], q[3]))
        M = T(*at) @ rot(r) @ T(0, hy, 0)
        return self.add(P, N, I, c, s, M)

    def lathe(self, prof, at=(0, 0, 0), c='putty', s='gloss', seg=20, r=None, sq=(1, 1), arc=None):
        """Turn a profile [(radius, y), ...] (bottom to top) around y. Repeat a point for a hard edge.
        sq=(sx, sz) squashes the circle. arc=(from, to) in degrees leaves the rest open."""
        prof = [(float(a), float(b)) for a, b in prof]
        seg = seg if arc else self._seg(seg, 8)
        segs = []
        cur = [prof[0]]
        for p in prof[1:]:
            if abs(p[0] - cur[-1][0]) < 1e-7 and abs(p[1] - cur[-1][1]) < 1e-7:
                segs.append(cur)
                cur = [p]
            else:
                cur.append(p)
        segs.append(cur)
        a0, a1 = (0, 360) if arc is None else arc
        cnt = seg + 1
        P, N, I = [], [], []
        for run in segs:
            if len(run) < 2:
                continue
            nr = []
            for i in range(len(run)):
                acc = np.zeros(2)
                for j in (i - 1, i):
                    if 0 <= j < len(run) - 1:
                        dx, dy = run[j + 1][0] - run[j][0], run[j + 1][1] - run[j][1]
                        acc += np.array([dy, -dx])
                nr.append(acc / (np.linalg.norm(acc) or 1))
            base = len(P)
            for (rad, y), (nx, ny) in zip(run, nr):
                for k in range(cnt):
                    a = math.radians(a0 + (a1 - a0) * k / seg)
                    ca, sa = math.cos(a), math.sin(a)
                    P.append((rad * ca * sq[0], y, rad * sa * sq[1]))
                    N.append((nx * ca / sq[0], ny, nx * sa / sq[1]))
            for i in range(len(run) - 1):
                for k in range(seg):
                    a = base + i * cnt + k
                    b_, c_, d_ = a + 1, a + cnt + 1, a + cnt
                    I.append((a, d_, c_))
                    if run[i][0] > 1e-6:
                        I.append((a, c_, b_))
        M = T(*at) @ rot(r)
        return self.add(P, N, I, c, s, M)

    def cyl(self, rad, h, at=(0, 0, 0), c='putty', s='gloss', seg=16, b=0.015, r=None, top=None, sq=(1, 1)):
        """Cylinder or cone with a soft edge. top: radius at the top."""
        seg = self._seg(seg, 6)
        t = rad if top is None else top
        b = min(b, h * 0.45, max(rad, t) * 0.6)
        bt = min(b, t * 0.9)
        bb = min(b, rad * 0.9)
        prof = [(0, 0), (rad - bb, 0), (rad, bb), (t, h - bt), (max(t - bt, 0), h), (0, h)]
        # hand-set normals: flat caps, straight wall, the bevel blends between them
        cnt = seg + 1
        P, N, I = [], [], []
        slope = (rad - t) / max(h, 1e-6)
        ln = math.hypot(1, slope)
        nr = [(0, -1), (0, -1), (1 / ln, slope / ln), (1 / ln, slope / ln), (0, 1), (0, 1)]
        for (rr, y), (nx, ny) in zip(prof, nr):
            for k in range(cnt):
                a = 2 * math.pi * k / seg
                ca, sa = math.cos(a), math.sin(a)
                P.append((rr * ca * sq[0], y, rr * sa * sq[1]))
                N.append((nx * ca / sq[0], ny, nx * sa / sq[1]))
        for i in range(5):
            for k in range(seg):
                a = i * cnt + k
                if prof[i + 1][0] > 1e-6:
                    I.append((a, a + cnt, a + cnt + 1))
                elif prof[i][0] > 1e-6:
                    I.append((a, a + cnt, a + 1))
                    continue
                if prof[i][0] > 1e-6:
                    I.append((a, a + cnt + 1, a + 1))
        M = T(*at) @ rot(r)
        return self.add(P, N, I, c, s, M)

    def ball(self, rx, ry=None, rz=None, at=(0, 0, 0), c='putty', s='gloss', seg=16, rings=10, r=None, cut=None):
        """Ellipsoid around `at` (its centre). cut=(lo, hi): keep only that band, in degrees from the top."""
        ry = rx if ry is None else ry
        rz = rx if rz is None else rz
        seg, rings = self._seg(seg, 6), self._seg(rings, 4)
        lo, hi = (0, 180) if cut is None else cut
        P, N, I = [], [], []
        cnt = seg + 1
        for i in range(rings + 1):
            th = math.radians(lo + (hi - lo) * i / rings)
            for k in range(cnt):
                ph = 2 * math.pi * k / seg
                n = (math.sin(th) * math.cos(ph), math.cos(th), math.sin(th) * math.sin(ph))
                P.append((n[0] * rx, n[1] * ry, n[2] * rz))
                N.append((n[0] / rx, n[1] / ry, n[2] / rz))
        for i in range(rings):
            for k in range(seg):
                a = i * cnt + k
                top0 = lo == 0 and i == 0
                bot0 = hi == 180 and i == rings - 1
                if not top0:
                    I.append((a, a + 1, a + cnt + 1))
                if not bot0:
                    I.append((a, a + cnt + 1, a + cnt))
        M = T(*at) @ rot(r)
        return self.add(P, N, I, c, s, M)

    def tube(self, pts, rad, c='ink', s='gloss', seg=8, caps=True, smooth=0, closed=False, flat=1.0):
        """Sweep a circle along points. smooth: extra points per span (Catmull-Rom). rad may be a list."""
        pts = [np.array(p, float) for p in pts]
        seg = self._seg(seg, 5)
        if smooth:
            out = []
            n = len(pts)
            rng = range(n) if closed else range(n - 1)
            for i in rng:
                p0 = pts[(i - 1) % n] if closed or i > 0 else pts[0]
                p1, p2 = pts[i], pts[(i + 1) % n]
                p3 = pts[(i + 2) % n] if closed or i < n - 2 else pts[-1]
                for j in range(smooth):
                    t = j / smooth
                    out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
            if not closed:
                out.append(pts[-1])
            pts = out
        n = len(pts)
        rads = [rad] * n if not isinstance(rad, (list, tuple)) else [np.interp(i / (n - 1), np.linspace(0, 1, len(rad)), rad) for i in range(n)]
        P, N, I = [], [], []
        up = None
        rows = n + 1 if closed else n
        for i in range(rows):
            k = i % n
            if closed:
                t = pts[(k + 1) % n] - pts[(k - 1) % n]
            else:
                t = pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)]
            t = t / (np.linalg.norm(t) or 1)
            if up is None:
                a = np.array([0, 1, 0]) if abs(t[1]) < 0.9 else np.array([1, 0, 0])
                up = np.cross(np.cross(t, a), t)
            up = up - t * np.dot(up, t)
            up /= np.linalg.norm(up) or 1
            side = np.cross(t, up)
            for j in range(seg + 1):
                a = 2 * math.pi * j / seg
                nn = up * math.cos(a) * flat + side * math.sin(a)
                P.append(pts[k] + nn * rads[k])
                N.append(up * math.cos(a) / flat + side * math.sin(a))
        for i in range(rows - 1):
            for j in range(seg):
                a = i * (seg + 1) + j
                I.append((a, a + 1, a + seg + 2))
                I.append((a, a + seg + 2, a + seg + 1))
        self.add(P, N, I, c, s)
        if caps and not closed:
            for e, sg in ((0, -1), (n - 1, 1)):
                t = pts[1] - pts[0] if e == 0 else pts[-1] - pts[-2]
                t = sg * t / (np.linalg.norm(t) or 1)
                row = np.array(P[e * (seg + 1):(e + 1) * (seg + 1)])
                rn = np.array(N[e * (seg + 1):(e + 1) * (seg + 1)])
                mid = pts[e] + (row - pts[e]) * 0.72 + t * rads[e] * 0.5
                tip = pts[e] + t * rads[e] * 0.8
                Q_ = np.concatenate([row, mid, [tip]])
                M_ = np.concatenate([rn, rn * 0.7 + t * 0.7, [t]])
                k = seg + 1
                J = []
                for j in range(seg):
                    J += [(j, j + 1, k + j + 1), (j, k + j + 1, k + j), (k + j, k + j + 1, 2 * k)]
                if e == 0:
                    J = [x[::-1] for x in J]
                self.add(Q_, M_, J, c, s)
        return self

    def ring(self, R_, rad, at=(0, 0, 0), c='ink', s='gloss', seg=24, tseg=8, r=None, sq=(1, 1)):
        """Torus lying flat (around y)."""
        with self.at(*at, r=r):
            seg = self._seg(seg, 10)
            pts = [(math.cos(2 * math.pi * i / seg) * R_ * sq[0], 0, math.sin(2 * math.pi * i / seg) * R_ * sq[1]) for i in range(seg)]
            self.tube(pts, rad, c, s, seg=tseg, closed=True)
        return self

    def slab(self, outline, h, at=(0, 0, 0), c='putty', s='gloss', r=None, b=0.0, smooth=40):
        """Extrude a 2D outline [(x, z), ...] upwards. Counter-clockwise seen from above or not: both work."""
        from mathutils.geometry import tessellate_polygon
        pts = [np.array(p, float) for p in outline]
        area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))
        if area > 0:
            pts = pts[::-1]
        n = len(pts)
        en = []
        for i in range(n):
            d = pts[(i + 1) % n] - pts[i]
            e = np.array([-d[1], d[0]])
            en.append(e / (np.linalg.norm(e) or 1))
        inset = []
        for i in range(n):
            m_ = en[i - 1] + en[i]
            m_ = m_ / (np.linalg.norm(m_) or 1)
            k = 1 / max(0.35, float(np.dot(m_, en[i])))
            inset.append(pts[i] - m_ * b * k)
        P, N, I = [], [], []
        tri = tessellate_polygon([[(float(p[0]), float(p[1]), 0.0) for p in inset]])
        for y, ny in ((0, -1), (h, 1)):
            base = len(P)
            for p in inset:
                P.append((p[0], y, p[1]))
                N.append((0, ny, 0))
            for t in tri:
                a, b_, c_ = (np.array(P[base + i]) for i in t)
                if np.dot(np.cross(b_ - a, c_ - a), (0, ny, 0)) < 0:
                    t = (t[0], t[2], t[1])
                I.append(tuple(base + i for i in t))
        cs = math.cos(math.radians(smooth))
        for i in range(n):
            j = (i + 1) % n
            n0 = en[i] + en[i - 1] if np.dot(en[i], en[i - 1]) > cs else en[i]
            n1 = en[i] + en[j] if np.dot(en[i], en[j]) > cs else en[i]
            rows = [(inset, 0, None), (pts, b, 1), (pts, h - b, 1), (inset, h, None)] if b else [(pts, 0, 1), (pts, h, 1)]
            base = len(P)
            for q, y, side in rows:
                for p, nn in ((q[i], n0), (q[j], n1)):
                    P.append((p[0], y, p[1]))
                    N.append((nn[0], 0, nn[1]) if side else (0, -1 if y == 0 else 1, 0))
            for k in range(len(rows) - 1):
                a = base + 2 * k
                t = [(a, a + 1, a + 3), (a, a + 3, a + 2)]
                pa, pb, pc = (np.array(P[x]) for x in t[0])
                if np.dot(np.cross(pb - pa, pc - pa), (en[i][0], 0, en[i][1])) < 0:
                    t = [x[::-1] for x in t]
                I.extend(t)
        return self.add(P, N, I, c, s, T(*at) @ rot(r))

    def quad(self, a, b, c_, d, c='paper', s='paper', two=False):
        """Flat quad through four points, counter-clockwise seen from the front."""
        a, b, c_, d = (np.array(p, float) for p in (a, b, c_, d))
        n = np.cross(b - a, c_ - a)
        n = n / (np.linalg.norm(n) or 1)
        self.add([a, b, c_, d], [n] * 4, [(0, 1, 2), (0, 2, 3)], c, s)
        if two:
            self.add([a, b, c_, d], [-n] * 4, [(0, 2, 1), (0, 3, 2)], c, s)
        return self

    def text(self, txt, size, at=(0, 0, 0), c='ink', s='matte', depth=0.004, r=None, align='CENTER', font=None):
        """Letters standing upright, facing +z, `at` in the middle of the baseline."""
        P, N, I = text_mesh(txt, size, depth, align, font)
        return self.add(P, N, I, c, s, T(*at) @ rot(r))

    def light(self, at, energy, color='g_warm', size=0.12, kind='POINT', aim=None):
        p = self.stack[-1] @ np.array([*at, 1.0])
        self.lights.append(dict(at=p[:3].tolist(), energy=energy, color=rgb(color), size=size, kind=kind, aim=aim))
        return self

    # -- results
    def arrays(self):
        if not self.P:
            return None
        return (np.concatenate(self.P), np.concatenate(self.N), np.concatenate(self.C), np.concatenate(self.F), np.concatenate(self.Q), np.concatenate(self.I))

    def tris(self):
        return sum(len(i) for i in self.I) + (self.glass.tris() if self.glass else 0)


class _Scope:
    def __init__(self, m, mat):
        self.m, self.mat = m, mat

    def __enter__(self):
        self.m.push(self.mat)
        return self.m

    def __exit__(self, *a):
        self.m.pop()


class _Part:
    def __init__(self, m, name, pivot, anim, show):
        self.m = m
        found = [i for i, p in enumerate(m.parts) if p['name'] == name]
        if found:
            self.id = found[0]
        else:
            self.id = len(m.parts)
            m.parts.append(dict(name=name, pivot=tuple(float(v) for v in pivot), anim=anim, show=show))

    def __enter__(self):
        self.prev = self.m.cur
        self.m.cur = self.id
        return self.m

    def __exit__(self, *a):
        self.m.cur = self.prev


# ------------------------------------------------------------------ text through Blender's font curves
_fonts = {}
FONT_PATH = None


def _outline(sp, steps=3):
    """The corners of one closed curve of a letter."""
    steps = 1 if Model.lite else steps
    from mathutils.geometry import interpolate_bezier
    if sp.type != 'BEZIER':
        return [(p.co.x, p.co.y) for p in sp.points]
    out, b = [], sp.bezier_points
    for a, z in zip(b, list(b[1:]) + [b[0]]):
        straight = a.handle_right_type == 'VECTOR' and z.handle_left_type == 'VECTOR'
        pts = [a.co, z.co] if straight else interpolate_bezier(a.co, a.handle_right, z.handle_left, z.co, steps + 1)
        out += [(q.x, q.y) for q in pts[:-1]]
    return [q for k, q in enumerate(out) if math.dist(q, out[k - 1]) > 1e-5]


def _winding(x, y, loops):
    """How often the curves go round a point: not zero is ink."""
    n = 0
    for o in loops:
        for (x0, y0), (x1, y1) in zip(o, o[1:] + o[:1]):
            if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
                n += 1 if y1 > y0 else -1
    return n


def text_mesh(txt, size, depth, align, font=None):
    """Letters as triangles, front and sides. Strokes of one letter may cross (the bar of an A) and
    Blender would cut a hole there, so the ink is worked out here: everything the curves go round."""
    import bpy
    import mathutils
    from mathutils.geometry import delaunay_2d_cdt
    path = font or FONT_PATH
    if path and path not in _fonts:
        _fonts[path] = bpy.data.fonts.load(path)
    cu = bpy.data.curves.new('t', 'FONT')
    if path:
        cu.font = _fonts[path]
    cu.body = txt
    cu.size = size
    cu.align_x = align
    ob = bpy.data.objects.new('t', cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    flat = ob.evaluated_get(dg).to_curve(dg, apply_modifiers=False)
    lines = [o for o in (_outline(sp) for sp in flat.splines) if len(o) > 2]
    ob.to_curve_clear()
    bpy.data.objects.remove(ob)
    bpy.data.curves.remove(cu)
    P, N, I = [], [], []
    if not lines:
        return P, N, I
    pts, edges = [], []
    for o in lines:
        k = len(pts)
        pts += o
        edges += [(k + q, k + (q + 1) % len(o)) for q in range(len(o))]
    V, _, F, *_ = delaunay_2d_cdt([mathutils.Vector(q) for q in pts], edges, [], 0, 1e-5)
    ink = [f for f in F if _winding(sum(V[v].x for v in f) / 3, sum(V[v].y for v in f) / 3, lines)]
    z = depth / 2

    def tri(a, b, c, n):
        base = len(P)
        P.extend((a, b, c))
        N.extend((n,) * 3)
        I.append((base, base + 1, base + 2))

    # Every side of a triangle that has no neighbour is an edge of the letter.
    sides = {(f[q], f[(q + 1) % 3]) for f in ink for q in range(3)}
    for f in ink:
        tri(*((V[v].x, V[v].y, z) for v in f), (0.0, 0.0, 1.0))
    for a, b in sides:
        if (b, a) in sides:
            continue
        a, b = V[a], V[b]
        d = (b - a).length or 1
        n = ((b.y - a.y) / d, -(b.x - a.x) / d, 0.0)
        tri((a.x, a.y, -z), (b.x, b.y, -z), (b.x, b.y, z), n)
        tri((a.x, a.y, -z), (b.x, b.y, z), (a.x, a.y, z), n)
    return P, N, I


# ------------------------------------------------------------------ self-shadowing, by casting rays
def _dirs(n):
    out = []
    for i in range(n):
        z = 1 - (i + 0.5) / n
        rr = math.sqrt(max(0, 1 - z * z))
        a = i * 2.399963
        out.append((rr * math.cos(a), rr * math.sin(a), math.sqrt(1 - rr * rr)))
    return np.array(out)


def ambient(model, rays=40, reach=0.6, floor=True):
    """How much open sky every vertex sees (0..1). Pieces that are never there together do not
    shade each other: a piece only meets the always-present ones and those with the same `show`."""
    P, _, _, _, Q, I = model.arrays()
    shows = [p['show'] for p in model.parts]
    kinds = sorted(set(shows[q] for q in np.unique(Q)))
    out = np.ones(len(P))
    qs = np.array([kinds.index(shows[q]) if shows[q] in kinds else -1 for q in range(len(shows))])[Q]
    for k, name in enumerate(kinds):
        always = kinds.index('') if '' in kinds else -1
        keep = np.isin(qs[I[:, 0]], [k] if name == '' else [k, always])
        out[qs == k] = _ambient(model, I[keep], np.where(qs == k)[0], rays, reach, floor)
    return out


def _ambient(model, tris, ids, rays, reach, floor):
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    P, N = model.arrays()[:2]
    verts = [tuple(p) for p in P]
    faces = [tuple(int(x) for x in t) for t in tris]
    if floor:
        b = len(verts)
        verts += [(-9, 0, -9), (-9, 0, 9), (9, 0, 9), (9, 0, -9)]
        faces += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    tree = BVHTree.FromPolygons(verts, faces)
    D = _dirs(rays)
    out = np.ones(len(ids))
    key = {}
    for o_i, i in enumerate(ids):
        k = (round(P[i][0], 3), round(P[i][1], 3), round(P[i][2], 3), round(N[i][0], 1), round(N[i][1], 1), round(N[i][2], 1))
        if k in key:
            out[o_i] = key[k]
            continue
        n = N[i]
        a = np.array([0, 1, 0]) if abs(n[1]) < 0.9 else np.array([1, 0, 0])
        t = np.cross(a, n)
        t /= np.linalg.norm(t)
        b_ = np.cross(n, t)
        W = D[:, 0:1] * t + D[:, 1:2] * b_ + D[:, 2:3] * n
        o = Vector(P[i] + n * 0.004)
        occ = 0.0
        for w in W:
            hit = tree.ray_cast(o, Vector(w), reach)
            if hit[0] is not None:
                occ += 1 - (hit[3] / reach) ** 1.5 * 0.7
        out[o_i] = 1 - occ / rays
        key[k] = out[o_i]
    return out
