# Replaces one image inside a .glb with a file on disk. Usage: inject.py in.glb out.glb IMAGE_INDEX image.png
# The old bytes are left behind as an unreferenced view; gltf-transform drops them on its next write.
import sys, json, struct
src, dst, index, image = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
f = open(src, 'rb'); f.read(12)
clen, _ = struct.unpack('<I4s', f.read(8)); j = json.loads(f.read(clen))
blen, _ = struct.unpack('<I4s', f.read(8)); b = bytearray(f.read(blen))
data = open(image, 'rb').read()
while len(b) % 4: b.append(0)
j['bufferViews'].append({'buffer': 0, 'byteOffset': len(b), 'byteLength': len(data)})
b += data
while len(b) % 4: b.append(0)
j['images'][index] = {'bufferView': len(j['bufferViews']) - 1, 'mimeType': 'image/png' if image.endswith('.png') else 'image/jpeg'}
j['buffers'][0]['byteLength'] = len(b)
js = json.dumps(j, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
out = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(b)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(b), b'BIN\x00') + bytes(b)
open(dst, 'wb').write(out)
