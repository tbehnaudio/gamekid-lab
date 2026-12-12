# Zorro in the ORIGINAL TRIBE MEMBER style: 16x16, head 10 wide, their palette and their near-black outline.
# The Zorro lessons carried in: hat crown the same width as the head, brim 3 past each side, mask with white
# eyes, hat sitting low, a bare 4-wide neck, rounded corners, solids shaded as cylinders and spheres,
# hue-shifted ramps, sword at the hip.
from PIL import Image, ImageDraw, ImageFont
K = {'.': None,
 'K':'#1d1518',                                            # the cast's outline
 'a':'#11101a','b':'#1b1a28','c':'#272539','d':'#353349','e':'#4a4860',   # black, indigo shadows
 'f':'#5a5c74','g':'#868aa0',                              # hat band
 'h':'#b87250','i':'#dc9c74','j':'#f3c49c',                # their skin, unchanged
 'k':'#c8d0d4','l':'#e4ece8',                              # eye
 'm':'#4a2e20','n':'#70492b',                              # their leather
 'o':'#c0a050','p':'#ecd083',                              # buckle
 'q':'#32221d',                                            # their boot
 'r':'#94a6b4','s':'#dde8ec'}                              # steel
assert len({v for v in K.values() if v}) == 20
FRONT = [
 "....cddccbbK....",   # 0  crown, domed
 "...cdedccbbbK...",   # 1  crown, 10 wide
 "...fgggfffffK...",   # 2  band
 "KbcddcccbbbaaaaK",   # 3  brim: 3 past each side
 "...balaaaakaK...",   # 4  mask, eyes at 5 and 10
 "...baaaaaaaaK...",   # 5  the mask's lower band
 "...biiihhiihK...",   # 6  mouth, centred
 "....hiiiiihh....",   # 7  jaw, corners off
 ".....iiihhh.....",   # 8  neck, 6 wide
 "....deddccbK....",   # 9  shoulders, sloped
 "...caeddccabK...",   # 10 arm | seam | chest | seam | arm
 "...bfffggffbo...",   # 11 black gloves, silver belt, gold hilt
 "....cddaacbKr...",   # 12 two legs, dark gap between
 "....cddaacbKr...",   # 13
 "....ccdaacbKr...",   # 14
 "....nnmqqmmK....",   # 15 boots, one per leg
]
BACK = [
 "....cddccbbK....",
 "...cdedccbbbK...",
 "...fgggfffffK...",
 "KbcddcccbbbaaaaK",
 "...bccbbbaaaK...",
 "...bccbbbaaaK...",
 "...bccbbbaaaK...",
 "....ccbbbaaa....",
 ".....iiihhh.....",
 "....deddccbK....",
 "...caeddccabK...",
 "...baddccbabK...",
 "....cddaacbK....",
 "....cddaacbK....",
 "....ccdaacbK....",
 "....nnmqqmmK....",
]
LEFT = [
 "....cddccbbK....",
 "...cdedccbbbK...",
 "...fgggfffffK...",
 "KbcddcccbbbaaaaK",
 "...balaaaaaaK...",
 "...baaaaaaaaK...",
 "...ijiibbbaaK...",
 "....hiihbaaa....",
 ".....iiihhh.....",
 "....deddccbK....",
 "...caeddccbbK...",
 "...bbfggffbbK...",
 "....cddaccbK....",
 "....cddaccbK....",
 "....ccdaccbK....",
 "...nnmqqmmmK....",
]
GRIDS = {'front': FRONT, 'back': BACK, 'left': LEFT, 'right': LEFT}
VIEWS = ['front', 'back', 'left', 'right']
def draw(v):
    rows = GRIDS[v]
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        assert len(row) == 16, (v, y, row)
        for x, ch in enumerate(row):
            if K[ch]: im.putpixel((x, y), tuple(int(K[ch][i:i+2], 16) for i in (1, 3, 5)) + (255,))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if v == 'right' else im
def check(v):
    rows = GRIDS[v]
    w = lambda y: (lambda xs: (min(xs), max(xs)))([x for x, c in enumerate(rows[y]) if c != '.'])
    crown = max((w(y) for y in (0, 1, 2)), key=lambda t: t[1] - t[0])
    head = max((w(y) for y in (4, 5, 6, 7)), key=lambda t: t[1] - t[0])
    assert crown == (3, 12), (v, 'crown', crown)          # 10 wide, the tribe's head width
    assert all(w(y) == (3, 12) for y in (4, 5, 6)), (v, 'face', [w(y) for y in (4,5,6)])
    assert w(7) == (4, 11), (v, 'jaw', w(7))              # corners off: 10 -> 8 -> 6
    assert w(9) == (4, 11), (v, 'shoulders', w(9))        # sloped in one each side
    assert w(3) == (0, 15), (v, 'brim', w(3))             # 3 past each side
    assert w(8) == (5, 10), (v, 'neck', w(8))             # 6 wide, bare
def symmetric(view, rows_to_test):
    rows = GRIDS[view]
    for y in rows_to_test:
        fill = [c != '.' for c in rows[y]]
        assert fill == fill[::-1], (view, 'row', y, 'not symmetric', rows[y])
if __name__ == '__main__':
    for v in VIEWS: check('left' if v == 'right' else v)
    symmetric('front', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15])   # rows 11-14 carry the sword, which hangs on one hip
    me = {v: draw(v) for v in VIEWS}
    a = Image.open('/home/claude/zw/atlas.png').convert('RGBA')
    tribe = [a.crop((i * 16, 0, i * 16 + 16, 16)) for i in range(4)]        # an original tribe member
    tribe2 = [a.crop((325 + i * 16, 0, 325 + i * 16 + 16, 16)) for i in range(4)]
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    ft = ImageFont.truetype(F, 26); fs = ImageFont.truetype(F, 18); fn = ImageFont.truetype(F, 15)
    S = 28; pad = 36; W = pad + 4 * (16 * S + pad)
    out = Image.new('RGB', (W, 1500), '#e9dcc0'); d = ImageDraw.Draw(out); y = 14
    d.text((pad, y), 'ZORRO, IN THE TRIBE STYLE', fill='#231f45', font=ft); y += 54
    for i, v in enumerate(VIEWS):
        ox = pad + i * (16 * S + pad); d.text((ox, y - 26), v, fill='#6b5d55', font=fs)
        for k in range(17):
            d.line([(ox + k * S, y), (ox + k * S, y + 16 * S)], fill='#dccfae')
            d.line([(ox, y + k * S), (ox + 16 * S, y + k * S)], fill='#dccfae')
        b = me[v].resize((16 * S, 16 * S), Image.NEAREST); out.paste(b, (ox, y), b)
        if i == 0:
            def ruler(x0, x1, yy, label, col):
                d.line([(ox + x0 * S, yy), (ox + (x1 + 1) * S, yy)], fill=col, width=3)
                for x in range(x0, x1 + 2): d.line([(ox + x * S, yy - 5), (ox + x * S, yy + 5)], fill=col, width=3)
                d.text((ox + (x0 + x1 + 1) * S / 2 - 5, yy - 24), label, fill=col, font=fn)
            ruler(3, 12, y - 8, '10', '#b8242c'); ruler(0, 2, y + 3 * S - 9, '3', '#1c6fb0')
            ruler(13, 15, y + 3 * S - 9, '3', '#1c6fb0'); ruler(5, 10, y + 9 * S + 9, '6', '#1c6fb0')
    y += 16 * S + 54
    d.text((pad, y), 'STANDING WITH THE CAST, REAL SIZE x6', fill='#231f45', font=ft); y += 40
    for bg in ['#e8d5a0', '#6a9440']:
        strip = Image.new('RGBA', (16 * 13, 16), bg)
        for i, v in enumerate(VIEWS): strip.alpha_composite(me[v], (i * 17, 0))
        for i in range(4): strip.alpha_composite(tribe[i], (72 + i * 17, 0))
        for i in range(4): strip.alpha_composite(tribe2[i], (142 + i * 17, 0))
        out.paste(strip.resize((16 * 13 * 6, 96), Image.NEAREST), (pad, y)); y += 106
    y += 8
    d.text((pad, y), 'THE 20 COLOURS', fill='#231f45', font=ft); y += 36
    for i, col in enumerate([v for v in K.values() if v]):
        d.rectangle([pad + i * 42, y, pad + i * 42 + 36, y + 36], fill=col, outline='#cdbf9f')
    out.crop((0, 0, W, y + 70)).save('Zorro tribe style.png')
    sheet = Image.new('RGBA', (64, 16), (0, 0, 0, 0))
    for i, v in enumerate(VIEWS): sheet.alpha_composite(me[v], (i * 16, 0))
    sheet.save('zorro_tribe_sheet.png')
