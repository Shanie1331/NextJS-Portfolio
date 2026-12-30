#!/bin/sh
# Prepares an Avaturn export for the site.
#   sh scripts/avatar.sh ~/Downloads/model.glb
# 1. Textures down to 1024px.
# 2. The skin texture (image 1 in an Avaturn export) up to 2048px and sharpened, with the teeth whitened.
#    The mouth box passed to teeth.py is where the teeth sit in THIS avatar's texture: check it for a new export.
# 3. Textures re-encoded as WebP, geometry meshopt-compressed.
set -e
IN="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"; OUT="$HERE/../public/head/avatar.glb"
TMP="$(mktemp -d)"; mkdir "$TMP/tex"
gt() { npx --yes @gltf-transform/cli@4 "$@"; }
gt resize "$IN" "$TMP/a.glb" --width 1024 --height 1024
python3 -I "$HERE/avatar/extract.py" "$TMP/a.glb" "$TMP/tex" > /dev/null
SKIN="$(ls "$TMP"/tex/img1.*)"
ffmpeg -loglevel error -y -i "$SKIN" -vf "scale=2048:2048:flags=lanczos,unsharp=5:5:0.6:5:5:0.0" -f rawvideo -pix_fmt rgb24 "$TMP/face.rgb"
python3 -I "$HERE/avatar/teeth.py" "$TMP/face.rgb" "$TMP/face2.rgb" 2048 2048 236 1270 312 1474
ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 2048x2048 -i "$TMP/face2.rgb" "$TMP/face.png"
python3 -I "$HERE/avatar/inject.py" "$TMP/a.glb" "$TMP/b.glb" 1 "$TMP/face.png"
gt webp "$TMP/b.glb" "$TMP/c.glb" --quality 88
gt meshopt "$TMP/c.glb" "$OUT"
ls -la "$OUT"
