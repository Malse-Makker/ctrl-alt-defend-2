"""Our own model file: a JSON header, then raw vertices and indices the GPU can take as they are.

  u32 length of the header | header | padding to 4 | data

Vertex, 16 bytes: position 3 x i16 (inside the mesh's box), part u8, surface u8,
                  normal 3 x i8, tint u8, colour 3 x u8 (sRGB), ambient u8.
Rooms add 8 bytes: baked skylight 3 x u8 + 0, baked lamplight 3 x u8 + 0 (both square-root coded).
"""
import json
import struct
import numpy as np


class Pack:
    def __init__(self):
        self.meshes, self.data, self.size, self.extra = [], [], 0, {}

    def _put(self, raw):
        off = self.size
        pad = (-len(raw)) % 4
        self.data.append(raw + b'\0' * pad)
        self.size += len(raw) + pad
        return off

    def add(self, name, model, ao=None, sky=None, lamp=None, **extra):
        P, N, C, F, Q, I = model.arrays()
        W = np.concatenate(model.W)
        lo, hi = P.min(0), P.max(0)
        span = np.maximum(hi - lo, 1e-6)
        q = np.round((P - lo) / span * 65535 - 32768).astype(np.int16)
        n = np.round(np.clip(N, -1, 1) * 127).astype(np.int8)
        c = np.round(np.clip(C, 0, 1) * 255).astype(np.uint8)
        ao = np.ones(len(P)) if ao is None else ao
        cols = [('p', 'i2', 3), ('part', 'u1'), ('surf', 'u1'), ('n', 'i1', 3), ('tint', 'u1'), ('c', 'u1', 3), ('ao', 'u1')]
        if sky is not None:
            cols += [('sky', 'u1', 4), ('lamp', 'u1', 4)]
        V = np.zeros(len(P), dtype=cols)
        V['p'], V['part'], V['surf'], V['n'], V['tint'], V['c'] = q, Q, F, n, W, c
        V['ao'] = np.round(np.clip(ao, 0, 1) * 255)
        if sky is not None:
            V['sky'][:, :3] = np.round(np.sqrt(np.clip(sky, 0, 1)) * 255)
            V['lamp'][:, :3] = np.round(np.sqrt(np.clip(lamp, 0, 1)) * 255)
        big = len(P) > 65535
        ix = I.astype(np.uint32 if big else np.uint16)
        self.meshes.append(dict(name=name, v=len(P), i=int(I.size), vo=self._put(V.tobytes()), io=self._put(ix.tobytes()),
                                stride=V.dtype.itemsize, u32=big, lo=[round(float(x), 5) for x in lo], span=[round(float(x), 5) for x in span],
                                parts=model.parts, **extra))

    def save(self, path):
        head = json.dumps(dict(meshes=self.meshes, **self.extra), separators=(',', ':')).encode()
        head += b' ' * ((-len(head) - 4) % 4)
        with open(path, 'wb') as f:
            f.write(struct.pack('<I', len(head)) + head + b''.join(self.data))
        print(f'  {path}: {len(self.meshes)} meshes, {sum(m["i"] for m in self.meshes) // 3} triangles, {(self.size + len(head)) // 1024} KB')
