# SURVIVE: 100 little Zorros. Every one keeps Tom's pixel rule (2026-12-11):
#   crown 6 wide, head 6 wide in the same columns, brim 3 past each side, neck row 1 dark + 4 + 1 dark.
# A Zorro is built from parts (data), shaded by one rule (light from the top left), edged by one rule, then held to 32 colours.
from PIL import Image, ImageDraw, ImageFont
import json
P32 = ['#120e12','#1d1518','#17171f','#222034','#2a2a36','#41424f','#61636e','#94969a','#1a2148','#273f78','#3a68a5','#2a1538','#4e2358',
       '#2b1a14','#4a2e20','#70492b','#9a6b3d','#8a4a36','#b87250','#dc9c74','#f3c49c','#3a1420','#6e1f2a','#a8332f','#d05a3e',
       '#7a5326','#d0a651','#ecd083','#717d93','#a5b1bd','#e4ece8','#fffaf0']
assert len(set(P32)) == 32
DB32 = '#000000 #222034 #45283c #663931 #8f563b #df7126 #d9a066 #eec39a #fbf236 #99e550 #6abe30 #37946e #4b692f #524b24 #323c39 #3f3f74 #306082 #5b6ee1 #639bff #5fcde4 #cbdbfc #ffffff #9badb7 #847e87 #696a6a #595652 #76428a #ac3232 #d95763 #d77bba #8f974a #8a6f30'.split()
GB = ['#0f380f','#306230','#8bac0f','#9bbc0f']
INK = '#120e12'
RAMP = {  # deep, shade, mid, light, highlight
 'neutral': ['#120e12','#17171f','#2a2a36','#41424f','#61636e'],
 'shift':   ['#2a1538','#222034','#2a2a36','#41424f','#717d93'],   # hue shift: purple deep, navy shade, steel light
 'blue':    ['#120e12','#1a2148','#273f78','#3a68a5','#a5b1bd'],
 'purple':  ['#120e12','#2a1538','#4e2358','#61636e','#94969a'],
 'warm':    ['#120e12','#2b1a14','#4a2e20','#70492b','#9a6b3d'],
 'hard':    ['#120e12','#17171f','#41424f','#94969a','#e4ece8'],   # high contrast
 'flatblk': ['#17171f']*5,
 'grey':    ['#2a2a36','#41424f','#61636e','#94969a','#e4ece8'],
 'red':     ['#3a1420','#6e1f2a','#a8332f','#d05a3e','#d05a3e'],
 'gold':    ['#7a5326','#7a5326','#d0a651','#ecd083','#ecd083'],
 'steel':   ['#717d93','#717d93','#a5b1bd','#e4ece8','#e4ece8'],
 'skin':    ['#8a4a36','#b87250','#dc9c74','#f3c49c','#f3c49c'],
 'white':   ['#717d93','#a5b1bd','#e4ece8','#fffaf0','#fffaf0'],
 'brown':   ['#2b1a14','#4a2e20','#70492b','#9a6b3d','#9a6b3d'],
 'hairb':   ['#120e12','#2b1a14','#2b1a14','#4a2e20','#4a2e20'],
}
BASE = dict(tall=False, face='smile', band='grey', hatfx=None, cape='sliver', lining=False, collar='black', shirt='charcoal',
            belt='grey', hands='skin', boots='brown', sword='hip_r', ramp='neutral', tones='3', outline='shadow', post=None, fx=())
def build(c):
    """the parts: {(x,y): part}"""
    H = 24 if c['tall'] else 16
    T0, T1 = 7, (13 if c['tall'] else 10); B = T1 + 1; L0 = B + 1; L1 = H - 2; BT = H - 1
    g = {}
    def put(x, y, p):
        if 0 <= x < 16 and 0 <= y < H: g[(x, y)] = p
    cape, hem = c['cape'], {'short': B}.get(c['cape'], L1 - 1 if not c['tall'] else L1 - 2)
    if cape == 'long': hem = L1
    if cape != 'none':
        for y in range(T0 + 1, hem + 1):
            wl = wr = 1
            if cape in ('flare', 'long', 'short') and y >= T0 + 2: wl = wr = 2
            if cape == 'wind_r': wr = min(4, 1 + (y - T0) // 2)
            if cape == 'wind_l': wl = min(4, 1 + (y - T0) // 2)
            for i in range(wl): put(4 - i, y, 'lining' if (c['lining'] and i == 0 and wl > 1) else 'cape')
            for i in range(wr): put(11 + i, y, 'lining' if (c['lining'] and i == 0 and wr > 1) else 'cape')
            if y >= L0: put(7, y, 'cape'); put(8, y, 'cape')
        put(4, T0, 'cape'); put(11, T0, 'cape')
    for y in range(L0, L1 + 1):
        for x in (5, 6, 9, 10): put(x, y, 'legs')
    nb = (3 if c['tall'] else 2) if c['boots'] == 'tall' else (2 if c['tall'] else 1)
    for y in range(H - nb, H):
        for x in (5, 6, 9, 10): put(x, y, 'boot')
    for y in range(T0, T1 + 1):
        for x in range(6, 10): put(x, y, 'shirt')
        put(5, y, 'sleeve'); put(10, y, 'sleeve')
    if c['shirt'] == 'open': put(7, T0, 'neck'); put(8, T0, 'neck')
    if c['shirt'] == 'vest':
        for y in range(T0, T1 + 1): put(6, y, 'vest'); put(9, y, 'vest')
    put(5, T1, 'hand'); put(10, T1, 'hand')
    if c['belt'] != 'none':
        sash = c['belt'].startswith('sash')
        for x in range(5, 11): put(x, B, 'sash' if sash else 'belt')
        if not sash: put(7, B, 'gold'); put(8, B, 'gold')
        if c['belt'] == 'sashtail': put(5, B + 1, 'sash'); put(5, B + 2, 'sash')
    else:
        for x in range(5, 11): put(x, B, 'shirt' if 5 < x < 10 else 'sleeve')
    put(5, 6, 'collar'); put(10, 6, 'collar')
    for x in range(6, 10): put(x, 6, 'neck')
    for y in (4, 5):
        for x in range(5, 11): put(x, y, 'skin' if y == 5 or 'shadow' not in c['face'] else 'skinsh')
    f = c['face']
    if 'fullmask' in f:
        for x in range(5, 11): put(x, 4, 'mask')
    elif 'mask4' in f:
        for x in range(6, 10): put(x, 4, 'mask')
    put(6, 4, 'eyew' if 'mask' in f else 'eye'); put(9, 4, 'eyew' if 'mask' in f else 'eye')
    if 'smile' in f: put(7, 5, 'mouth'); put(8, 5, 'mouth')
    if 'smirk' in f: put(8, 5, 'mouth')
    if 'wide' in f:
        for x in range(6, 10): put(x, 5, 'hair')
    elif 'stache' in f: put(7, 5, 'hair'); put(8, 5, 'hair')
    for y in range(3):
        for x in range(5, 11): put(x, y, 'hat')
    if c['band']:
        for x in range(5, 11): put(x, 2, 'band')
        if c['band'] == 'studs': put(6, 2, 'gold'); put(9, 2, 'gold')
    for x in range(2, 14): put(x, 3, 'brim')
    s = c['sword']
    if s != 'none':
        d = 1 if s.endswith('_r') else -1; hx = 11 if d == 1 else 4
        if s.startswith('hip'):
            put(hx, T1, 'hilt'); [put(hx, y, 'blade') for y in range(T1 + 1, T1 + 5)]
        elif s.startswith('diag'):
            put(hx, T1, 'hilt'); [put(hx + d * i, T1 + i, 'blade') for i in (1, 2, 3)]
        elif s.startswith('up'):
            put(hx, T0 + 1, 'sleeve'); put(hx + d, T0 + 1, 'sleeve'); put(hx + 2 * d, T0 + 1, 'hand'); put(hx + 3 * d, T0 + 1, 'hilt')
            [put(hx + 3 * d, y, 'blade') for y in range(1, T0 + 1)]
            g.pop((10 if d == 1 else 5, T1), None); put(10 if d == 1 else 5, T1, 'sleeve')
        elif s == 'front':
            put(7, B, 'hilt'); put(8, B, 'hilt'); [put(7, y, 'blade') for y in range(B + 1, H)]
            for y in range(B + 1, H): g.pop((8, y), None)
            put(6, T1, 'hand'); put(9, T1, 'hand'); put(5, T1, 'sleeve'); put(10, T1, 'sleeve')
    return g, H
def colours(c):
    blk = c['ramp']
    def R(name, sh=0): return (RAMP[name], sh)
    shirt = {'black': R(blk), 'charcoal': R(blk, 1), 'white': R('white'), 'vest': R('white'), 'open': R(blk, 1)}[c['shirt']]
    band = {None: R(blk), 'grey': R('grey'), 'red': R('red'), 'gold': R('gold'), 'white': R('white'), 'studs': R(blk, -1)}[c['band']]
    return {'hat': R(blk), 'brim': R(blk), 'band': band, 'cape': R(blk, -1), 'lining': R('red', -1), 'collar': R('red') if c['collar'] == 'red' else R(blk, -1),
            'shirt': shirt, 'sleeve': shirt, 'vest': R(blk), 'legs': R(blk), 'boot': R('brown') if c['boots'] == 'brown' else R(blk, -1),
            'belt': R('grey'), 'sash': R('red'), 'gold': R('gold'), 'hilt': R('gold'), 'blade': R('steel', 1), 'skin': R('skin'), 'skinsh': R('skin', -1),
            'neck': R('skin', -1), 'hand': R('skin') if c['hands'] == 'skin' else R(blk, -1), 'mask': R(blk, -1), 'hair': R('hairb'),
            'eye': R('hairb', -2), 'eyew': R('white', 2), 'mouth': R('skin', -2)}
THIN = {'blade', 'hilt', 'eye', 'eyew', 'mouth', 'gold', 'hair', 'hand'}
def near(hexc, pal):
    r, gg, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return min(pal, key=lambda p: (int(p[1:3], 16) - r) ** 2 + (int(p[3:5], 16) - gg) ** 2 + (int(p[5:7], 16) - b) ** 2)
def lum(hexc): return (0.299 * int(hexc[1:3], 16) + 0.587 * int(hexc[3:5], 16) + 0.114 * int(hexc[5:7], 16)) / 255
def render(c):
    g, H = build(c); col = colours(c); out = {}
    for (x, y), p in g.items():
        same = lambda dx, dy: g.get((x + dx, y + dy)) == p
        lit = (not same(-1, 0)) or (not same(0, -1)); shd = (not same(1, 0)) or (not same(0, 1))
        t = 3 if (lit and not shd) else 1 if (shd and not lit) else 2
        if c['tones'] == 'flat': t = 2
        elif c['tones'] == '2': t = min(t, 2)
        elif c['tones'] == '4' and not same(-1, 0) and not same(0, -1) and same(1, 0): t = 4
        if p in ('neck', 'skinsh'): t = 2
        if p in THIN: t = 2
        if c['hatfx'] == 'dent' and p == 'hat' and y == 0 and x in (7, 8): t = 1
        if c['hatfx'] == 'tophi' and p == 'hat' and y == 0: t = 4 if x < 9 else 3
        if c['hatfx'] == 'under' and p == 'brim' : t = 3 if x < 8 else 2
        if 'dither' in c['fx'] and p in ('cape', 'hat', 'brim', 'legs') and t == 2 and (x + y) % 2: t = 1
        if 'rim' in c['fx'] and g.get((x + 1, y)) is None and p not in THIN: t = 4
        ramp, sh = col[p]; i = max(0, min(4, t + sh)); v = ramp[i]
        edge = [d for d in ((1, 0), (0, 1), (-1, 0), (0, -1)) if g.get((x + d[0], y + d[1])) is None and 0 <= y + d[1] < H or (y + d[1] < 0)]
        if edge and p not in THIN and 'rim' not in c['fx']:
            dark = (1, 0) in edge or (0, 1) in edge; o = c['outline']
            if o == 'black': v = INK
            elif o == 'selout': v = ramp[max(0, i - 2)] if p in ('skin', 'skinsh', 'neck') else ramp[0]
            elif o == 'shadow' and dark: v = INK if p not in ('skin', 'skinsh') else ramp[0]
            elif o == 'blend': v = (INK if p not in ('skin', 'skinsh') else ramp[0]) if dark else ramp[max(0, i - 1)]
        if 'aa' in c['fx'] and p == 'brim' and x in (2, 13): v = '#61636e'
        out[(x, y)] = v
    post = c['post']
    for k, v in out.items():
        if post == '1bit': v = '#fffaf0' if lum(v) > 0.33 else INK
        elif post == 'gb': v = GB[min(3, int(lum(v) ** 0.6 * 4.2))]
        elif post == 'nes': v = near(v, ['#17171f', '#dc9c74', '#a8332f'])
        elif post == 'db32': v = near(v, DB32)
        else: v = near(v, P32)
        out[k] = v
    im = Image.new('RGBA', (16, 24), (0, 0, 0, 0)); off = 24 - H
    for (x, y), v in out.items(): im.putpixel((x, y + off), tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im, g, H
def check(c):
    """Tom's pixel rule, measured"""
    g, H = build(c)
    def span(y, parts=None):
        xs = [x for (x, yy), p in g.items() if yy == y and (parts is None or p in parts)]; return (min(xs), max(xs))
    HEADP = {'hat', 'band', 'gold', 'brim', 'skin', 'skinsh', 'mask', 'eye', 'eyew', 'mouth', 'hair', 'collar', 'neck'}
    for y in (0, 1, 2, 4, 5, 6): assert span(y, HEADP) == (5, 10), (c, y, span(y, HEADP))
    assert span(3, {'brim'}) == (2, 13)
    assert g[(5, 6)] == 'collar' and g[(10, 6)] == 'collar' and all(g[(x, 6)] == 'neck' for x in range(6, 10))
def Z(**k): d = dict(BASE); d.update(k); return d
ROWS = [
 ('Edges', [Z(outline=o, tones=t) for t in ('3', 'flat') for o in ('none', 'black', 'selout', 'shadow', 'blend')]),
 ('Tones and eras', [Z(post='1bit', outline='none', tones='flat', face='fullmask'), Z(post='gb', outline='none'), Z(post='nes', outline='none', tones='flat', lining=True, cape='flare', band='red'),
    Z(tones='flat', outline='none'), Z(tones='2'), Z(tones='3'), Z(tones='4'), Z(tones='4', fx=('dither',)), Z(tones='3', fx=('rim',)), Z(post='db32', tones='4')]),
 ('Blacks', [Z(ramp='neutral'), Z(ramp='shift'), Z(ramp='blue'), Z(ramp='purple'), Z(ramp='warm'), Z(ramp='hard'), Z(ramp='shift', shirt='black'),
    Z(ramp='blue', shirt='white'), Z(ramp='purple', lining=True, cape='flare'), Z(ramp='hard', shirt='black', boots='black')]),
 ('Faces', [Z(face=f) for f in ('smile', 'eyes', 'smirk', 'stache', 'widestache', 'mask4', 'mask4stache', 'fullmask', 'fullmaskstache', 'shadowstache')]),
 ('Hats', [Z(band=None), Z(band='grey'), Z(band='red'), Z(band='gold'), Z(band='white'), Z(band='studs'), Z(band=None, hatfx='dent'), Z(band='grey', hatfx='tophi'),
    Z(band='red', hatfx='under'), Z(band='grey', fx=('aa',))]),
 ('Capes', [Z(cape='none'), Z(cape='sliver'), Z(cape='flare'), Z(cape='flare', lining=True), Z(cape='wind_r'), Z(cape='wind_l', sword='hip_r'), Z(cape='wind_r', lining=True, sword='hip_l'),
    Z(cape='long'), Z(cape='short', lining=True), Z(cape='flare', lining=True, collar='red')]),
 ('Clothes', [Z(shirt='black'), Z(shirt='charcoal'), Z(shirt='white'), Z(shirt='vest'), Z(shirt='open'), Z(belt='sash'), Z(belt='sashtail', shirt='black'),
    Z(hands='glove'), Z(boots='tall'), Z(boots='black', belt='none', shirt='black')]),
 ('Sword', [Z(sword='none'), Z(sword='hip_r'), Z(sword='hip_l'), Z(sword='diag_r'), Z(sword='diag_l'), Z(sword='up_r'), Z(sword='up_l'),
    Z(sword='up_r', cape='wind_l'), Z(sword='front', cape='flare'), Z(sword='diag_r', cape='flare', lining=True)]),
 ('Tall, 16 by 24', [Z(tall=True), Z(tall=True, face='stache', cape='flare', lining=True), Z(tall=True, face='mask4stache', band='red', belt='sash'),
    Z(tall=True, face='fullmask', cape='long', boots='tall'), Z(tall=True, shirt='white', cape='wind_r', sword='hip_l'), Z(tall=True, ramp='shift', face='stache', boots='tall', hands='glove'),
    Z(tall=True, sword='up_r', cape='wind_l', face='mask4'), Z(tall=True, ramp='blue', cape='flare', face='eyes'), Z(tall=True, outline='selout', face='stache', boots='tall', belt='sash'),
    Z(tall=True, ramp='shift', tones='4', face='mask4stache', cape='flare', lining=True, band='red', boots='tall', hands='glove', sword='diag_r')]),
 ('Blends', [Z(face='stache', ramp='shift', hands='glove'), Z(face='mask4stache', ramp='shift', band='red', belt='sash'), Z(face='stache', cape='flare', lining=True, boots='tall'),
    Z(face='mask4', cape='wind_r', sword='hip_l', ramp='shift'), Z(face='smile', cape='flare', ramp='shift', tones='4', band='studs'), Z(face='stache', shirt='white', cape='flare', lining=True, belt='sash'),
    Z(face='fullmaskstache', ramp='shift', cape='flare', hands='glove', boots='tall', band='red'), Z(face='eyes', ramp='hard', cape='sliver', outline='selout', boots='black'),
    Z(face='stache', ramp='shift', tones='4', cape='wind_r', lining=True, sword='up_l', hands='glove', boots='tall'),
    Z(face='mask4stache', ramp='shift', tones='4', cape='flare', lining=True, band='grey', belt='sash', hands='glove', boots='tall', sword='diag_r')]),
]
if __name__ == '__main__':
    allz = [c for _, r in ROWS for c in r]; assert len(allz) == 100
    for c in allz: check(c)
    atlas = Image.new('RGBA', (160, 240), (0, 0, 0, 0)); cols = set()
    for i, c in enumerate(allz):
        im, g, H = render(c); atlas.alpha_composite(im, ((i % 10) * 16, (i // 10) * 24))
        if c['post'] is None: cols |= {p for p in im.getdata() if p[3]}
    assert len(cols) <= 32, len(cols)
    atlas.save('atlas.png'); print('100 pass the pixel rule; colours used outside the era studies:', len(cols))
    json.dump({'rows': [n for n, _ in ROWS], 'recipes': allz}, open('recipes.json', 'w'), default=list)
    # the contact sheet
    S = 6; cw, ch = 16 * S + 14, 24 * S + 30; W = 60 + 10 * cw; Hh = 70 + 10 * (ch + 34)
    sheet = Image.new('RGB', (W, Hh), '#231f45'); d = ImageDraw.Draw(sheet)
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; ft = ImageFont.truetype(F, 26); fs = ImageFont.truetype(F, 18); fn = ImageFont.truetype(F, 15)
    d.text((30, 18), '100 LITTLE ZORROS', fill='#f8e3a1', font=ft)
    for r, (name, _) in enumerate(ROWS):
        y = 70 + r * (ch + 34); d.text((30, y), name.upper(), fill='#fff4e0', font=fs)
        for k in range(10):
            i = r * 10 + k; x = 30 + k * cw
            d.rectangle([x, y + 28, x + cw - 6, y + 28 + ch - 4], fill='#e8d5a0' if k % 2 == 0 or True else '#6a9440')
            d.rectangle([x, y + 28 + ch - 30, x + cw - 6, y + 28 + ch - 4], fill='#6a9440')
            sp = atlas.crop((k * 16, r * 24, k * 16 + 16, r * 24 + 24)); big = sp.resize((16 * S, 24 * S), Image.NEAREST)
            sheet.paste(big, (x + 4, y + 28 + 2), big)
            sheet.paste(sp, (x + cw - 26, y + 30), sp)
            d.text((x + 3, y + 30), str(i + 1), fill='#231f45', font=fn)
    sheet.save('100 little Zorros.png')
