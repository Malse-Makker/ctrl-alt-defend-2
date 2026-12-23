"""Squeezes model files that were written before pack.py did: blender -b --python art/blender/repack.py -- a.bin b.bin"""
import json
import os
import struct
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pack import squeeze  # noqa: E402

for path in sys.argv[sys.argv.index('--') + 1:]:
    raw = bytearray(open(path, 'rb').read())
    n = struct.unpack('<I', raw[:4])[0]
    head = json.loads(raw[4:4 + n])
    if head.get('squeezed'):
        continue
    data = raw[4 + n:]
    for m in head['meshes']:
        size = m['v'] * m['stride']
        v = np.frombuffer(bytes(data[m['vo']:m['vo'] + size]), np.uint8).reshape(m['v'], -1)
        kind = np.uint32 if m['u32'] else np.uint16
        end = m['io'] + m['i'] * kind().itemsize
        vb, ib = squeeze(v, np.frombuffer(bytes(data[m['io']:end]), kind))
        data[m['vo']:m['vo'] + size], data[m['io']:end] = vb, ib
    text = json.dumps(dict(squeezed=1, **head), separators=(',', ':')).encode()
    text += b' ' * ((-len(text) - 4) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<I', len(text)) + text + data)
    print('squeezed', os.path.basename(path))
