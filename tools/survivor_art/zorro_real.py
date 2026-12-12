# Zorro, drawn fresh, dot by dot, for realism: brow under the brim, cheekbone, nose, mouth, jaw,
# a neck in shadow, a standing collar, folds in the cloak, a knee, boot cuffs, sword at the hip.
# Counts kept: crown 6, head 6 in the same columns, brim 3 past each side, neck 4 bare.
from PIL import Image, ImageDraw, ImageFont
RAMPS = dict(
 cloth={'a':'#0a0714','b':'#10101f','c':'#1a1c33','d':'#262a46','e':'#363c5c','f':'#4b5375'},
 hat  ={'g':'#06050e','h':'#0c0c18','i':'#141628','j':'#1f233a'},
 grey ={'k':'#4a4f6b','l':'#6e7593','m':'#9ba3bd'},
 skin ={'n':'#4e2a2a','o':'#7e4a3c','p':'#ab6f52','q':'#d49a72','r':'#f2c79c'},
 eye  ={'s':'#b9c6cc','t':'#f6faf4'},
 leath={'u':'#2b1a14','v':'#513520','w':'#855c35'},
 gold ={'x':'#6d4b21','y':'#bb9647','z':'#f2dd92'},
 steel={'A':'#5c6b7e','B':'#94a6b4','C':'#e2ecef'},
 red  ={'D':'#3e1220','E':'#78202c','F':'#ab3a38'})
K = {'.': None}
for r in RAMPS.values(): K.update(r)
assert len({v for v in K.values() if v}) == 32

FRONT = [
 "......ijih......",   # 0  crown, domed top
 ".....hjjigh.....",   # 1  crown
 ".....kmmlkl.....",   # 2  band, lit from the left
 "..ghjjiihhgggg..",   # 3  brim: 3 past each side, tips darkest
 ".....gtggsg.....",   # 4  mask, eye holes
 ".....qrqqpo.....",   # 5  cheekbones
 ".....qqrppo.....",   # 6  nose: highlight, then its shadow
 ".....pqoopo.....",   # 7  mouth
 ".....opqpon.....",   # 8  jaw, chin lit
 "......oonn......",   # 9  neck, bare, in the jaw's shadow
 "....deccbbcb....",   # 10 shoulders and standing collar
 "...cefeddcbcb...",   # 11 chest, arms outside it
 "...cefeddcbcb...",   # 12 *
 "...cefeddcbcb...",   # 13 *
 "...cefeddcbcb...",   # 14
 "...bwwvzyvuvby..",   # 15 belt, buckle, gloves, hilt
 "....dfdaacbb.B..",   # 16 hips
 "....dfdaacbb.B..",   # 17 *
 "....dcdaacba.B..",   # 18 * knee
 ".....wwuuvu.....",   # 19 boots
]
BACK = [
 "......ijih......",
 ".....hjjigh.....",
 ".....kmmlkl.....",
 "..ghjjiihhgggg..",
 ".....hiihgg.....",
 ".....hiihgg.....",
 ".....hiihgg.....",
 ".....hiihgg.....",
 ".....ghhggg.....",
 "......oonn......",
 "....deccbbcb....",
 "...bcdccbbaaa...",
 "...bcdccbbaaa...",
 "...bcdccbbaaa...",
 "...bcdccbbaaa...",
 "...bcdccbbaaa...",
 "...bcdccbbaaa...",
 "...bcdccbbaaa...",
 "....dfdaacbb....",
 ".....wwuuvu.....",
]
LEFT = [
 "......ijih......",
 ".....hjjigh.....",
 ".....kmmlkl.....",
 "..ghjjiihhgggg..",
 ".....gtgggg.....",
 ".....qrqphg.....",
 ".....rqqphg.....",
 ".....oqqpgg.....",
 ".....pqpogg.....",
 "......oonn......",
 ".....deccbbb....",
 ".....efddcbba...",
 ".....efddcbba...",
 ".....efddcbba...",
 ".....efddcbba...",
 ".....wqpvuuba...",
 ".....dfdcbba....",
 ".....dfdcbba....",
 ".....dcdcbba....",
 "....wwvuuvu.....",
]
TALL = [
 "......ijih......",   # 0
 ".....hjjigh.....",   # 1
 ".....hjjigh.....",   # 2  a taller crown, as a real hat has
 ".....kmmlkl.....",   # 3  band
 "..ghjjiihhgggg..",   # 4  brim
 ".....gtggsg.....",   # 5  mask, eye holes
 ".....gggggg.....",   # 6  the mask's lower edge
 ".....qrqqpo.....",   # 7  cheekbones
 ".....qqrppo.....",   # 8  nose
 ".....pqoopo.....",   # 9  mouth
 ".....opqpon.....",   # 10 chin
 "......oonn......",   # 11 neck
 "....deccbbcb....",   # 12 shoulders, collar
 "...cefeddcbcb...",   # 13 chest
 "...cefeddcbcb...",   # 14
 "...cefeddcbcb...",   # 15
 "...cefeddcbcb...",   # 16
 "...cefeddcbcb...",   # 17
 "...cefeddcbcb...",   # 18
 "...cefeddcbcb...",   # 19
 "...cefeddcbcb...",   # 20 waist
 "...bwwvzyvuvby..",   # 21 belt
 "....dfdaacbb.B..",   # 22
 "....dfdaacbb.B..",   # 23
 "....dfdaacbb.B..",   # 24 thigh
 "....dcdaacba.B..",   # 25 knee
 "....dfdaacbb....",   # 26 shin
 ".....wwuuvu.....",   # 27 boots
]
DROP = {'front': [12, 17, 13, 18], 'back': [12, 16, 13, 17], 'left': [12, 17, 13, 18]}
GRIDS = {'front': FRONT, 'back': BACK, 'left': LEFT, 'right': LEFT}
def grid(view, h):
    base = GRIDS[view]; n = 20 - h
    cut = sorted(DROP['left' if view == 'right' else view][:n], reverse=True)
    g = list(base)
    for i in cut: g.pop(i)
    assert len(g) == h and all(len(r) == 16 for r in g)
    return g
def draw(rows, flip=False):
    im = Image.new('RGBA', (16, len(rows)), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if K[ch]: im.putpixel((x, y), tuple(int(K[ch][i:i+2], 16) for i in (1, 3, 5)) + (255,))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
def check(rows, face, neck):
    w = lambda y: (lambda xs: (min(xs), max(xs)))([x for x, c in enumerate(rows[y]) if c != '.'])
    brim = next(y for y in range(6) if w(y) == (2, 13))
    crown = max((w(y) for y in range(brim)), key=lambda t: t[1] - t[0])
    head = max((w(y) for y in face), key=lambda t: t[1] - t[0])
    assert crown == (5, 10), ('crown', crown)
    assert head == (5, 10), ('head', head)
    assert all(w(y) == (6, 9) for y in neck), ('neck', [w(y) for y in neck])
VIEWS = ['front', 'back', 'left', 'right']
if __name__ == '__main__':
    HS = [16, 18, 20]; real = {}
    for h in HS:
        for v in VIEWS:
            rows = grid(v, h); nface = 5 - (1 if h < 20 else 0) * 0
            face = [y for y in range(4, 9) if y < len(rows)]
            check(rows, [4, 5, 6, 7, 8][:5], [9])
            real[(h, v)] = draw(rows, flip=(v == 'right'))
    check(TALL, [5, 6, 7, 8, 9, 10], [11]); tall = draw(TALL)
    used = {p[:3] for im in list(real.values()) + [tall] for p in list(im.getdata()) if p[3]}
    print('colours used:', len(used)); assert len(used) <= 32
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    ft = ImageFont.truetype(F, 26); fs = ImageFont.truetype(F, 18); fn = ImageFont.truetype(F, 15)
    S = 24; pad = 40; W = pad + 4 * (16 * S + pad)
    out = Image.new('RGB', (W, 2200), '#e9dcc0'); d = ImageDraw.Draw(out); y = 14
    d.text((pad, y), 'FRESH DRAW, AS REAL AS IT GETS', fill='#231f45', font=ft); y += 54
    items = [(h, real[(h, 'front')]) for h in HS] + [(28, tall)]
    for i, (h, im) in enumerate(items):
        ox = pad + i * (16 * S + pad)
        d.text((ox, y - 26), (str(h) + ' tall') + (' — what realism needs' if h == 28 else ''), fill='#6b5d55', font=fs)
        for k in range(17): d.line([(ox + k * S, y), (ox + k * S, y + h * S)], fill='#dccfae')
        for k in range(h + 1): d.line([(ox, y + k * S), (ox + 16 * S, y + k * S)], fill='#dccfae')
        b = im.resize((16 * S, h * S), Image.NEAREST); out.paste(b, (ox, y), b)
        def ruler(x0, x1, yy, label, col):
            d.line([(ox + x0 * S, yy), (ox + (x1 + 1) * S, yy)], fill=col, width=3)
            for x in range(x0, x1 + 2): d.line([(ox + x * S, yy - 5), (ox + x * S, yy + 5)], fill=col, width=3)
            d.text((ox + (x0 + x1 + 1) * S / 2 - 5, yy - 24), label, fill=col, font=fn)
        br = 4 if h == 28 else 3
        ruler(5, 10, y - 8, '6', '#b8242c'); ruler(2, 4, y + br * S - 9, '3', '#1c6fb0'); ruler(11, 13, y + br * S - 9, '3', '#1c6fb0')
    y += 28 * S + 50
    d.text((pad, y), 'ALL FOUR DIRECTIONS', fill='#231f45', font=ft); y += 40
    S2 = 10
    for i, h in enumerate(HS):
        oy = y + i * (20 * S2 + 46); d.text((pad, oy), str(h) + ' tall', fill='#6b5d55', font=fs)
        for j, v in enumerate(VIEWS):
            b = real[(h, v)].resize((16 * S2, h * S2), Image.NEAREST); out.paste(b, (pad + 80 + j * (16 * S2 + 24), oy + (20 - h) * S2), b)
    y += 3 * (20 * S2 + 46) + 12
    d.text((pad, y), 'REAL SIZE x4, next to a tribe member', fill='#231f45', font=ft); y += 36
    a = Image.open('/home/claude/zw/atlas.png').convert('RGBA')
    for bg in ['#e8d5a0', '#6a9440', '#3a68a5']:
        strip = Image.new('RGBA', (300, 30), bg)
        for i, h in enumerate(HS):
            for k, v in enumerate(VIEWS): strip.alpha_composite(real[(h, v)], (4 + i * 72 + k * 17, 29 - h))
        strip.alpha_composite(tall, (224, 1)); strip.alpha_composite(a.crop((0, 0, 16, 16)), (250, 13))
        out.paste(strip.resize((300 * 4, 120), Image.NEAREST), (pad, y)); y += 128
    out.crop((0, 0, W, y + 16)).save('Zorro fresh.png')
    sheet = Image.new('RGBA', (64, 60), (0, 0, 0, 0))
    for r, h in enumerate(HS):
        for k, v in enumerate(VIEWS): sheet.alpha_composite(real[(h, v)], (k * 16, r * 20 + (20 - h)))
    sheet.save('zorro_fresh_sheet.png'); tall.save('zorro_fresh_28.png')
