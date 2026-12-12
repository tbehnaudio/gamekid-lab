# Zorro with the shape study and the colour study applied.
# Every part is painted as a SOLID, not a flat panel: cylinder, dome, disc, sphere.
# Light from the top left. Each solid gets light face -> mid -> terminator -> core shadow -> bounce light.
# Ramps are hue shifted: shadows drift to indigo/purple, lights warm and desaturate.
# Counts unchanged: crown 6, head 6 in the same columns, brim 3 past each side, neck 4 bare.
from zorro_mask import build, PLAN, VIEWS
from PIL import Image, ImageDraw, ImageFont

CLOTH = ['#0a0714','#10101f','#1a1c33','#262a46','#363c5c','#4b5375']   # 6  black coat, indigo shadows
HAT   = ['#06050e','#0c0c18','#141628','#1f233a']                        # 4  hat, a touch cooler
GREY  = ['#4a4f6b','#6e7593','#9ba3bd']                                  # 3  hat band
SKIN  = ['#4e2a2a','#7e4a3c','#ab6f52','#d49a72','#f2c79c']              # 5  purple-red shadow -> warm light
EYEW  = ['#b9c6cc','#f6faf4']                                            # 2
LEATH = ['#2b1a14','#513520','#855c35']                                  # 3  belt and boots
GOLD  = ['#6d4b21','#bb9647','#f2dd92']                                  # 3
STEEL = ['#5c6b7e','#94a6b4','#e2ecef']                                  # 3
RED   = ['#3e1220','#78202c','#ab3a38']                                  # 3  cape lining
P32 = CLOTH + HAT + GREY + SKIN + EYEW + LEATH + GOLD + STEEL + RED
assert len(P32) == 32 and len(set(P32)) == 32

# profiles across a solid, left (lit) to right: light face, mid, terminator, core, bounce
CYL   = [3,5,4,3,1,2]          # a cylinder: brightest just in from the lit edge, bounce at the far edge
DOME  = [2,4,4,3,1,1]          # the top of a dome, falling off at both corners
DISC  = [1,3,3,2,2,1,1,0]      # a flat disc seen almost edge on: tips darkest
SPH   = [2,4,5,3,1,2]          # a sphere: a tighter highlight than a cylinder
THIN  = [4,2]                  # a 1 or 2 dot cylinder, such as an arm
LEATHP= [1,2,2,1,0,1]
GREYP = [1,2,2,1,0,1]
STEELP= [2,2,1]

def runs_of(g, part, y):
    xs = sorted(x for (x, yy), p in g.items() if yy == y and p == part)
    out, run = [], []
    for x in xs:
        if run and x != run[-1] + 1: out.append((run[0], run[-1])); run = []
        run.append(x)
    if run: out.append((run[0], run[-1]))
    return out

def paint(c):
    g, H = build(c); (F0, FE), MO, NK, (T0, T1), (L0, L1) = PLAN[H]; BT = H - 1
    flip = (c.get('view') == 'right')
    px = {}
    def pick(ramp, prof, u, bump=0):
        i = prof[min(len(prof) - 1, int(u * len(prof)))] + bump
        return ramp[max(0, min(len(ramp) - 1, i))]
    for (x, y), p in g.items():
        X = 15 - x if flip else x
        src = {(15 - xx if flip else xx, yy): q for (xx, yy), q in g.items()} if flip else g
        rs = runs_of(src, p, y)
        lo, hi = next(((a, b) for a, b in rs if a <= X <= b), (X, X))
        u = (X - lo) / (hi - lo + 1)
        if   p == 'hat':    px[(x, y)] = pick(HAT, DOME if y == 0 else CYL, u, -1)
        elif p == 'band':   px[(x, y)] = pick(GREY, GREYP, u)
        elif p == 'brim':   px[(x, y)] = pick(HAT, DISC, u)
        elif p == 'mask':   px[(x, y)] = pick(HAT, [1, 1, 0, 0, 1], u)
        elif p == 'eyew':   px[(x, y)] = EYEW[1] if X < 8 else EYEW[0]
        elif p in ('skin', 'skinsh'):
            t = 3 if u < 0.68 else 2                               # a clean face: lit plane, shadow plane
            if y == F0 + 1 and u < 0.34: t = 4                       # one highlight, on the cheekbone
            px[(x, y)] = SKIN[t]
        elif p == 'neck':   px[(x, y)] = pick(SKIN, CYL, u, -2)          # the head casts a shadow on it
        elif p == 'mouth':  px[(x, y)] = SKIN[1]
        elif p == 'hairb':  px[(x, y)] = pick(HAT, CYL, u, -1)
        elif p == 'shirt':
            bump = 1 if y == T0 else -1 if y >= T1 - 1 else 0
            px[(x, y)] = pick(CLOTH, CYL, u, bump)
        elif p == 'sleeve': px[(x, y)] = pick(CLOTH, THIN, u, 1 if y == T0 else 0)
        elif p == 'cape':   px[(x, y)] = pick(CLOTH, CYL, u, -2)
        elif p == 'legs':   px[(x, y)] = pick(CLOTH, CYL, u, -1 if y == BT - 1 else 0)
        elif p == 'boot':   px[(x, y)] = pick(LEATH, LEATHP, u)
        elif p == 'belt':   px[(x, y)] = pick(LEATH, LEATHP, u)
        elif p == 'gold':   px[(x, y)] = pick(GOLD, [2, 1], u)
        elif p == 'hilt':   px[(x, y)] = GOLD[1]
        elif p == 'blade':  px[(x, y)] = STEEL[2] if y % 4 == 1 else STEEL[1]
        elif p == 'hand':   px[(x, y)] = pick(SKIN, THIN, u)
        else:               px[(x, y)] = CLOTH[2]
    FAMS = (CLOTH, HAT, GREY, SKIN, EYEW, LEATH, GOLD, STEEL, RED)
    def darker(col, n):
        for r in FAMS:
            if col in r: return r[max(0, r.index(col) - n)]
        return col
    edged = dict(px)
    for (x, y), col in px.items():
        if g[(x, y)] in ('eyew', 'gold', 'hilt', 'blade', 'mouth'): continue
        open_sides = [d for d in ((1,0),(0,1),(-1,0),(0,-1)) if (x + d[0], y + d[1]) not in g]
        if not open_sides: continue
        shadow = (1, 0) in open_sides or (0, 1) in open_sides
        if flip: shadow = (-1, 0) in open_sides or (0, 1) in open_sides
        edged[(x, y)] = darker(col, 2 if shadow else 1)
    im = Image.new('RGBA', (16, 24), (0, 0, 0, 0)); off = 24 - H
    for (x, y), col in edged.items():
        im.putpixel((x, y + off), tuple(int(col[i:i+2], 16) for i in (1, 3, 5)) + (255,))
    return im.crop((0, off, 16, 24))

def study():
    """the solids this sprite is built from, in the coat's own ramp"""
    sh = Image.new('RGBA', (16 * 5 + 4, 16), (0, 0, 0, 0))
    def put(im, ox, cells):
        for (x, y), col in cells.items(): im.putpixel((ox + x, y), tuple(int(col[i:i+2], 16) for i in (1, 3, 5)) + (255,))
    def solid(prof, w, h, dome=False, ramp=CLOTH):
        d = {}
        for y in range(h):
            for x in range(w):
                u = x / w; pr = (DOME if (dome and y == 0) else prof)
                i = pr[min(len(pr) - 1, int(u * len(pr)))] + (1 if y == 0 and not dome else -1 if y == h - 1 else 0)
                d[(x + 1, y + 2)] = ramp[max(0, min(len(ramp) - 1, i))]
        return d
    put(sh, 0, solid(CYL, 10, 12))                      # cylinder
    put(sh, 16, solid(CYL, 10, 12, dome=True))          # dome-topped cylinder: the crown
    put(sh, 32, solid(DISC, 12, 3))                     # disc: the brim
    put(sh, 48, solid(SPH, 8, 8))                       # sphere: the head
    put(sh, 64, solid([4,4,3,3,2,1], 10, 10))           # box
    return sh

if __name__ == '__main__':
    HS = [16, 18, 20, 24]
    real = {(h, v): paint({'h': h, 'view': v}) for h in HS for v in VIEWS}
    used = {p[:3] for im in real.values() for p in list(im.getdata()) if p[3]}
    print('colours used:', len(used)); assert len(used) <= 32
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    ft = ImageFont.truetype(F, 26); fs = ImageFont.truetype(F, 18); fn = ImageFont.truetype(F, 15)
    S = 20; pad = 34; W = pad + 4 * (16 * S + pad)
    out = Image.new('RGB', (W, 1900), '#e9dcc0'); d = ImageDraw.Draw(out); y = 14
    d.text((pad, y), 'THE SOLIDS HE IS BUILT FROM', fill='#231f45', font=ft); y += 40
    st = study(); out.paste(st.resize((st.width * 8, st.height * 8), Image.NEAREST), (pad, y), st.resize((st.width * 8, st.height * 8), Image.NEAREST))
    for i, lab in enumerate(['cylinder', 'dome', 'disc', 'sphere', 'box']):
        d.text((pad + i * 128 + 8, y + 132), lab, fill='#6b5d55', font=fn)
    y += 166
    d.text((pad, y), 'FOUR HEIGHTS, FRONT', fill='#231f45', font=ft); y += 54
    for i, h in enumerate(HS):
        ox = pad + i * (16 * S + pad); d.text((ox, y - 26), {16: '16  short', 18: '18', 20: '20', 24: '24  tall'}[h], fill='#6b5d55', font=fs)
        b = real[(h, 'front')].resize((16 * S, h * S), Image.NEAREST); out.paste(b, (ox, y), b)
        def ruler(x0, x1, yy, label, col):
            d.line([(ox + x0 * S, yy), (ox + (x1 + 1) * S, yy)], fill=col, width=3)
            for x in range(x0, x1 + 2): d.line([(ox + x * S, yy - 5), (ox + x * S, yy + 5)], fill=col, width=3)
            d.text((ox + (x0 + x1 + 1) * S / 2 - 5, yy - 24), label, fill=col, font=fn)
        ruler(5, 10, y - 8, '6', '#b8242c'); ruler(2, 4, y + 3 * S - 9, '3', '#1c6fb0'); ruler(11, 13, y + 3 * S - 9, '3', '#1c6fb0')
    y += 24 * S + 46
    d.text((pad, y), 'ALL FOUR DIRECTIONS', fill='#231f45', font=ft); y += 40
    S2 = 8; gw = 4 * (16 * S2 + 10) + 60
    for i, h in enumerate(HS):
        ox = pad + (i % 2) * gw; oy = y + (i // 2) * (24 * S2 + 54)
        d.text((ox, oy), str(h) + ' tall', fill='#6b5d55', font=fs)
        for j, v in enumerate(VIEWS):
            b = real[(h, v)].resize((16 * S2, h * S2), Image.NEAREST); out.paste(b, (ox + j * (16 * S2 + 10), oy + 26 + (24 - h) * S2), b)
    y += 2 * (24 * S2 + 54) + 14
    d.text((pad, y), 'REAL SIZE x4, next to a tribe member', fill='#231f45', font=ft); y += 36
    a = Image.open('../atlas.png').convert('RGBA')
    for bg in ['#e8d5a0', '#6a9440', '#3a68a5']:
        strip = Image.new('RGBA', (300, 26), bg)
        for i, h in enumerate(HS):
            for k, v in enumerate(VIEWS): strip.alpha_composite(real[(h, v)], (4 + i * 70 + k * 17, 25 - h))
        strip.alpha_composite(a.crop((0, 0, 16, 16)), (276, 9))
        out.paste(strip.resize((1200, 104), Image.NEAREST), (pad, y)); y += 110
    y += 12; d.text((pad, y), 'THE 32, IN RAMPS', fill='#231f45', font=ft); y += 36
    x = pad
    for ramp in (CLOTH, HAT, GREY, SKIN, EYEW, LEATH, GOLD, STEEL, RED):
        for col in ramp:
            d.rectangle([x, y, x + 34, y + 34], fill=col, outline='#cdbf9f'); x += 36
        x += 14
        if x > W - 200: x = pad; y += 44
    out.crop((0, 0, W, y + 60)).save('Zorro forms 32.png')
    sheet = Image.new('RGBA', (64, 96), (0, 0, 0, 0))
    for r, h in enumerate(HS):
        for k, v in enumerate(VIEWS): sheet.alpha_composite(real[(h, v)], (k * 16, r * 24 + (24 - h)))
    sheet.save('zorro_forms32_sheet.png')
