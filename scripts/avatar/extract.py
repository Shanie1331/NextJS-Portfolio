import sys, json, struct, os
path, out = sys.argv[1], sys.argv[2]
f = open(path,'rb'); f.read(12)
clen,_ = struct.unpack('<I4s', f.read(8)); j = json.loads(f.read(clen))
blen,_ = struct.unpack('<I4s', f.read(8)); b = f.read(blen)
for mi, m in enumerate(j['materials']):
    pbr = m.get('pbrMetallicRoughness', {})
    print(m['name'], 'base', pbr.get('baseColorTexture'), 'mr', pbr.get('metallicRoughnessTexture'), 'factors', pbr.get('baseColorFactor'), pbr.get('metallicFactor'), pbr.get('roughnessFactor'), 'normal', m.get('normalTexture'))
for i, im in enumerate(j['images']):
    bv = j['bufferViews'][im['bufferView']]
    data = b[bv.get('byteOffset',0): bv.get('byteOffset',0)+bv['byteLength']]
    ext = 'png' if im['mimeType']=='image/png' else 'jpg'
    open(os.path.join(out, f'img{i}.{ext}'),'wb').write(data)
print('textures', [(i,t['source']) for i,t in enumerate(j['textures'])])
