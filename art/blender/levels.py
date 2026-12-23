"""Rooms: walls with windows and doors, the furniture, and the light baked into both.

Two bakes with Cycles, in white: one with only the sky (soft light and corners), one with only the
lamps. The game mixes them by the time of the day and adds the sun itself.
"""
import math
import numpy as np
from kit import SURF, Model, T, R
from props import PROPS

H = 2.3
TH = 0.2


def side_frame(side, w, h):
    """Local x runs along the wall, the inside faces +z. Returns matrix, length, tile -> local x."""
    if side == 'n':
        return np.eye(4), w, lambda a: a
    if side == 's':
        return T(w, 0, h) @ R('y', 180), w, lambda a: w - a
    if side == 'w':
        return T(0, 0, h) @ R('y', 90), h, lambda a: h - a
    return T(w, 0, 0) @ R('y', -90), h, lambda a: a


def wall(m, L, look, holes, height):
    a, b, trim = look['a'], look['b'], look['trim']
    dado = 0.62

    def block(x0, x1, y0, y1):
        if x1 - x0 < 0.01 or y1 - y0 < 0.01:
            return
        for lo, hi, c, s, dz in ((0, dado, b, 'wood', 0.02), (dado, height, a, 'matte', 0)):
            p, q = max(lo, y0), min(hi, y1)
            if q - p > 0.01:
                m.box(x1 - x0, q - p, TH + dz, at=((x0 + x1) / 2, p, -TH / 2 + dz / 2), c=c, s=s, b=0.0, sub=0.45)

    cuts = sorted(holes, key=lambda o: o['x0'])
    x = 0.0
    for o in cuts:
        block(x, o['x0'], 0, height)
        block(o['x0'], o['x1'], 0, o['lo'])
        block(o['x0'], o['x1'], o['hi'], height)
        x = o['x1']
    block(x, L, 0, height)
    m.box(L + TH * 2, 0.06, TH + 0.06, at=(L / 2, height, -TH / 2), c=trim, s='wood', b=0.015)
    # skirting and dado rail, interrupted by doors
    x = 0.0
    for o in [c for c in cuts if c['lo'] < 0.05] + [dict(x0=L, x1=L)]:
        if o['x0'] - x > 0.05:
            m.box(o['x0'] - x, 0.09, 0.05, at=((x + o['x0']) / 2, 0, 0.02), c=trim, s='wood', b=0.01)
        x = o['x1']
    x = 0.0
    for o in [c for c in cuts if c['lo'] < dado] + [dict(x0=L, x1=L)]:
        if o['x0'] - x > 0.05:
            m.box(o['x0'] - x, 0.045, 0.06, at=((x + o['x0']) / 2, dado - 0.02, 0.02), c=trim, s='wood', b=0.012)
        x = o['x1']
    for o in cuts:
        w = o['x1'] - o['x0']
        cx = (o['x0'] + o['x1']) / 2
        if o['kind'] == 'window':
            n = o['n']
            m.box(w + 0.12, 0.07, TH + 0.14, at=(cx, o['lo'] - 0.05, -TH / 2 + 0.05), c=trim, s='wood', b=0.015)
            m.box(w + 0.08, 0.07, TH + 0.04, at=(cx, o['hi'] - 0.02, -TH / 2 + 0.02), c=trim, s='wood', b=0.012)
            for i in range(n + 1):
                m.box(0.07, o['hi'] - o['lo'], 0.1, at=(o['x0'] + w * i / n, o['lo'], -0.09), c=trim, s='wood', b=0.012)
            m.box(w, 0.04, 0.06, at=(cx, o['lo'] + (o['hi'] - o['lo']) * 0.68, -0.09), c=trim, s='wood', b=0.008)
            z = -0.12
            m.quad((o['x0'], o['lo'], z), (o['x1'], o['lo'], z), (o['x1'], o['hi'], z), (o['x0'], o['hi'], z), 'sky', 'pane')
            if o['lo'] > 0.45:
                k = int(w / 0.13)
                for i in range(k):
                    m.box(0.085, o['lo'] - 0.2, 0.09, at=(o['x0'] + 0.1 + (w - 0.2) * (i + 0.5) / k, 0.08, 0.09), c='chalk', s='gloss', b=0.02)
                m.box(w - 0.2, 0.03, 0.1, at=(cx, o['lo'] - 0.12, 0.09), c='chalk', b=0.008)
        else:
            hh = o['hi']
            for sx in (o['x0'], o['x1']):
                m.box(0.1, hh, TH + 0.1, at=(sx, 0, -TH / 2), c=trim, s='wood', b=0.015)
            m.box(w + 0.2, 0.1, TH + 0.1, at=(cx, hh, -TH / 2), c=trim, s='wood', b=0.015)
            if o['kind'] == 'revolving':
                m.lathe([(w / 2 - 0.02, 1.98), (w / 2 + 0.06, 1.98), (w / 2 + 0.06, 1.98), (w / 2 + 0.06, 2.16), (w / 2, 2.2), (0, 2.2)], at=(cx, 0, -0.35), c='brass', s='metal', seg=28)
                for a0 in (-38, 142):
                    m.lathe([(w / 2, 0.05), (w / 2, 1.98)], at=(cx, 0, -0.35), c='glass', s='glass', seg=10, arc=(a0, a0 + 76))
                    m.lathe([(w / 2 + 0.03, 0), (w / 2 + 0.03, 0.08), (w / 2 - 0.03, 0.08), (w / 2 - 0.03, 0)], at=(cx, 0, -0.35), c='brass', s='metal', seg=10, arc=(a0, a0 + 76))
            elif o['kind'] == 'boss':
                m.box(0.5, 0.17, 0.06, at=(cx, hh + 0.13, 0.03), c='g_red', s='glow', b=0.015)
                m.text('EXIT' if not o.get('text') else o['text'], 0.13, at=(cx, hh + 0.17, 0.062), c='chalk', depth=0.004)
            elif o['kind'] == 'lift':
                m.box(0.3, 0.12, 0.05, at=(cx, hh + 0.14, 0.03), c='ink', b=0.015)
                m.box(0.1, 0.07, 0.052, at=(cx, hh + 0.165, 0.034), c='g_amber', s='glow', b=0.01)


def build_room(L):
    look = L['look']
    w, h = L['w'], L['h']
    height = look['wall'].get('height', H)
    out = {}
    for side in '' if look.get('open') else 'nwes':
        M, ln, pos = side_frame(side, w, h)
        holes = []
        for v in look['windows']:
            if v['side'] == side:
                p, q = sorted((pos(v['a']), pos(v['b'])))
                holes.append(dict(kind='window', x0=p, x1=q, lo=v['lo'], hi=v['hi'], n=v['n']))
        for d in look['doors']:
            if d['side'] == side:
                c = pos(d['at'])
                holes.append(dict(kind=d['kind'], x0=c - d['w'] / 2, x1=c + d['w'] / 2, lo=0, hi=1.98, text=d.get('text')))
        m = Model('wall_' + side)
        m.push(M)
        wall(m, ln, look['wall'], holes, height)
        m.pop()
        out['wall_' + side] = m
        k = Model('kerb_' + side)
        k.push(M)
        x = 0.0
        for o in sorted([o for o in holes if o['kind'] != 'window'], key=lambda o: o['x0']) + [dict(x0=ln, x1=ln)]:
            if o['x0'] - x > 0.02:
                k.box(o['x0'] - x + (0.0 if x else TH) + (TH if o['x1'] == ln else 0), 0.09, TH, at=((x + o['x0']) / 2 + ((TH if o['x1'] == ln else 0) - (0 if x else TH)) / 2, 0, -TH / 2), c=look['wall']['trim'], s='wood', b=0.02)
            x = o['x1']
        k.pop()
        out['kerb_' + side] = k
    m = Model('room')
    for i, d in enumerate(L['decor']):
        f = PROPS.get(d['p'])
        if f is None:
            raise KeyError(f"level {L['id']}: no prop called {d['p']}")
        t = d.get('t', 0)
        o = dict(d.get('o', {}), _seed=L['id'] * 100 + i)
        pw, ph = (d['h'], d['w']) if t % 2 else (d['w'], d['h'])
        if d['p'] in ('glass_wall',):
            pw, ph = d['w'], d['h']
        with m.at(d['x'] + d['w'] / 2, float(o.get('up', 0)), d['y'] + d['h'] / 2, r=(0, -90 * t, 0)):
            f(m, pw, ph, o)
    out['room'] = m
    # the plinth the room stands on, like an architect's model, with its brass plate
    b = Model('base')
    e = 0.42
    if look.get('open'):
        PROPS['desk_edge'](b, w, h, {})
        out['base'] = b
        return out
    b.box(w + e * 2, 0.34, h + e * 2, at=(w / 2, -0.36, h / 2), c='walnut_d', s='wood', b=0.04, sub=0.8)
    b.box(w + e * 2 - 0.24, 0.02, h + e * 2 - 0.24, at=(w / 2, -0.03, h / 2), c='walnut', s='wood', b=0.008, sub=0.8)
    pw = 0.28 * len(L['name']) + 1.2
    b.box(pw, 0.24, 0.02, at=(w / 2, -0.32, h + e), c='brass', s='metal', b=0.006)
    b.text(f"{L['id']}   {L['name'].upper()}", 0.19, at=(w / 2, -0.27, h + e + 0.011), c='walnut_d', depth=0.004)
    out['base'] = b
    return out


# ------------------------------------------------------------------ the bake
def bpy_mesh(name, model, exclude_surf=()):
    import bpy
    P, N, C, F, Q, I = model.arrays()
    me = bpy.data.meshes.new(name)
    V = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
    me.from_pydata(V.tolist(), [], I.tolist())
    a = me.attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    lin = np.where(C <= 0.04045, C / 12.92, ((C + 0.055) / 1.055) ** 2.4)
    a.data.foreach_set('color', np.concatenate([lin, np.ones((len(C), 1))], 1).astype(np.float32).ravel())
    for k in ('sky', 'lamp'):
        me.color_attributes.new(k, 'FLOAT_COLOR', 'POINT')
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def material(image=None, color_attr=True):
    import bpy
    mt = bpy.data.materials.new('m')
    mt.use_nodes = True
    nt = mt.node_tree
    nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    d = nt.nodes.new('ShaderNodeBsdfDiffuse')
    nt.links.new(d.outputs[0], o.inputs[0])
    a = nt.nodes.new('ShaderNodeAttribute')
    a.attribute_name = 'Col'
    nt.links.new(a.outputs['Color'], d.inputs['Color'])
    if image:
        im = nt.nodes.new('ShaderNodeTexImage')
        im.image = image
        nt.nodes.active = im
        im.select = True
    return mt


def path_tiles(L):
    out = set()
    for path in list(L['paths']) + ([L['sideDoor']] if L.get('sideDoor') else []):
        for (x0, y0, *ride), (x1, y1, *_) in zip(path, path[1:]):
            if ride and ride[0]:
                continue  # in the lift
            n = int(max(abs(x1 - x0), abs(y1 - y0)) * 4) + 1
            for i in range(n + 1):
                out.add((math.floor(x0 + (x1 - x0) * i / n), math.floor(y0 + (y1 - y0) * i / n)))
    return {(x, y) for x, y in out if 0 <= x < L['w'] and 0 <= y < L['h']}


def bake(L, parts, res, samples):
    """Returns {name: (sky, lamp)} per vertex and the floor's two images as arrays (h, w, 3)."""
    import bpy
    sc = bpy.context.scene
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob)
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = False
    sc.cycles.diffuse_bounces = 3
    sc.cycles.max_bounces = 4
    sc.cycles.sample_clamp_indirect = 3
    sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True
    bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (1, 1, 1, 1)
    mat = material()
    # lampshades let their own light through
    see = bpy.data.materials.new('see')
    see.use_nodes = True
    see.node_tree.nodes.clear()
    so = see.node_tree.nodes.new('ShaderNodeOutputMaterial')
    st = see.node_tree.nodes.new('ShaderNodeBsdfTransparent')
    see.node_tree.links.new(st.outputs[0], so.inputs[0])
    obs = {}
    for k, m in parts.items():
        if m.arrays() is None:
            continue
        obs[k] = bpy_mesh(k, m)
        obs[k].data.materials.append(mat)
        obs[k].data.materials.append(see)
        F, I = m.arrays()[3], m.arrays()[5]
        obs[k].data.polygons.foreach_set('material_index', (F[I[:, 0]] == SURF['lamp']).astype(np.int32))
        if k in ('wall_s', 'kerb_s', 'kerb_n', 'kerb_w', 'kerb_e'):
            obs[k].hide_render = True
    # floor: one quad per tile so the walkway bounces its own colour
    w, h = L['w'], L['h']
    img = bpy.data.images.new('floor', w * res, h * res, float_buffer=True)
    pt = path_tiles(L)
    fm = Model('floor')
    for x in range(w):
        for y in range(h):
            c = L['look']['path']['a'] if (x, y) in pt else L['look']['floor']['a']
            fm.quad((x, 0, y + 1), (x + 1, 0, y + 1), (x + 1, 0, y), (x, 0, y), c, 'matte')
    fo = bpy_mesh('floor', fm)
    uv = fo.data.uv_layers.new(name='uv')
    co = np.array([fo.data.vertices[l.vertex_index].co[:] for l in fo.data.loops])
    uv.data.foreach_set('uv', np.stack([co[:, 0] / w, 1 + co[:, 1] / h], 1).astype(np.float32).ravel())
    fo.data.materials.append(material(img))
    lights = []
    for m in parts.values():
        for l in m.lights:
            ld = bpy.data.lights.new('l', 'POINT')
            ld.energy = l['energy']
            c = np.array(l['color'])
            ld.color = tuple(np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4))
            ld.shadow_soft_size = l['size'] + 0.02
            lo = bpy.data.objects.new('l', ld)
            lo.location = (l['at'][0], -l['at'][2], l['at'][1])
            sc.collection.objects.link(lo)
            lights.append(lo)
    sc.render.bake.use_pass_direct = True
    sc.render.bake.use_pass_indirect = True
    sc.render.bake.use_pass_color = False
    sc.render.bake.margin = 0
    res_v = {k: {} for k in obs}
    floor_im = {}
    for pas in ('sky', 'lamp'):
        bg.inputs[1].default_value = 1.0 if pas == 'sky' else 0.0
        for l in lights:
            l.hide_render = pas == 'sky'
        if pas == 'lamp' and not lights:
            for k, ob in obs.items():
                res_v[k][pas] = np.zeros((len(ob.data.vertices), 3))
            floor_im[pas] = np.zeros((h * res, w * res, 3))
            continue
        sc.render.bake.target = 'IMAGE_TEXTURES'
        bpy.ops.object.select_all(action='DESELECT')
        fo.select_set(True)
        bpy.context.view_layer.objects.active = fo
        bpy.ops.object.bake(type='DIFFUSE')
        a = np.empty(w * res * h * res * 4, np.float32)
        img.pixels.foreach_get(a)
        floor_im[pas] = a.reshape(h * res, w * res, 4)[::-1, :, :3].copy()
        sc.render.bake.target = 'VERTEX_COLORS'
        for k, ob in obs.items():
            hid = ob.hide_render
            ob.hide_render = False
            bpy.ops.object.select_all(action='DESELECT')
            ob.select_set(True)
            bpy.context.view_layer.objects.active = ob
            ob.data.color_attributes.active_color = ob.data.color_attributes[pas]
            bpy.ops.object.bake(type='DIFFUSE')
            ob.hide_render = hid
            v = np.empty(len(ob.data.vertices) * 4, np.float32)
            ob.data.color_attributes[pas].data.foreach_get('color', v)
            res_v[k][pas] = v.reshape(-1, 4)[:, :3].copy()
    return res_v, floor_im


def blur(a, k):
    for ax in (0, 1):
        pad = [(0, 0)] * a.ndim
        pad[ax] = (k, k)
        b = np.pad(a, pad, mode='edge')
        c = np.cumsum(b, axis=ax)
        z = np.zeros_like(np.take(c, [0], axis=ax))
        c = np.concatenate([z, c], axis=ax)
        n = a.shape[ax]
        a = (np.take(c, range(2 * k + 1, 2 * k + 1 + n), axis=ax) - np.take(c, range(0, n), axis=ax)) / (2 * k + 1)
    return a
