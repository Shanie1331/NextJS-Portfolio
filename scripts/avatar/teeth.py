# Whitens the teeth in an RGB24 raw image. Only bright, low-saturation pixels inside the mouth box change,
# so lips, gums and beard are left alone. Usage: teeth.py in.rgb out.rgb W H x0 y0 x1 y1
import sys
src, dst, W, H, x0, y0, x1, y1 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:9])
px = bytearray(open(src, 'rb').read())
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(min(1.0, max(0.0, (x-a)/(b-a))))
feather = 10
changed = 0
for y in range(y0, y1):
    for x in range(x0, x1):
        i = (y*W + x)*3
        r, g, b = px[i], px[i+1], px[i+2]
        lum = .299*r + .587*g + .114*b
        w = ss(120, 175, lum) * (1 - ss(38, 70, r - b))
        w *= ss(0, feather, min(x-x0, x1-1-x)) * ss(0, feather, min(y-y0, y1-1-y))
        if w < 0.02: continue
        # more contrast between teeth and the gaps, then a neutral ivory instead of pink
        l2 = min(255.0, max(0.0, (lum - 160) * 1.35 + 178))
        t = (l2 * 1.0, l2 * 0.985, l2 * 0.945)
        k = w * 0.9
        px[i]   = int(r + (min(255, t[0]) - r) * k)
        px[i+1] = int(g + (min(255, t[1]) - g) * k)
        px[i+2] = int(b + (min(255, t[2]) - b) * k)
        changed += 1
open(dst, 'wb').write(px)
print('pixels changed', changed)
