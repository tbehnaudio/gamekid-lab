# Zorro in blocky toy-figure proportions: head about as tall as it is wide under the hat, a short square torso wider than the head,
# arms hanging outside it, short square legs. Tom's pixel rule still holds: crown 6, head 6 in the same columns, brim 3 each side, neck 1 dark + 4 + 1 dark.
import zorros as Zr
from PIL import Image, ImageDraw, ImageFont
def build(c):
    tall = c['tall']; H = 24 if tall else 16; v = c.get('view', 'front')
    F1 = 7 if tall else 6; N = F1 + 1; T0 = N + 1; T1 = 15 if tall else 11; L0 = T1 + 1; FT = H - 1
    g = {}
    def put(x, y, p):
        if 0 <= x < 16 and 0 <= y < H: g[(x, y)] = p
    def box(x0, x1, y0, y1, p):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): put(x, y, p)
    if v == 'front':
        box(3, 3, L0, FT - 1, 'cape'); box(12, 12, L0, FT - 1, 'cape')          # the cape peeks out below the hands
        box(4, 7, L0, FT - 1, 'legs'); box(8, 11, L0, FT - 1, 'legs2'); box(4, 7, FT, FT, 'boot'); box(8, 11, FT, FT, 'boot2')
        box(4, 11, T0, T1 - 1, 'shirt'); box(4, 11, T1, T1, 'belt'); put(7, T1, 'gold'); put(8, T1, 'gold')
        box(3, 3, T0, T1 - 1, 'sleeve'); box(12, 12, T0, T1 - 1, 'sleeve2'); put(3, T1, 'hand'); put(12, T1, 'hand')
        put(13, T1, 'hilt'); box(13, 13, T1 + 1, FT, 'blade')
        box(5, 10, 4, F1, 'skin'); put(6, 5, 'eye'); put(9, 5, 'eye'); put(7, 6, 'mouth'); put(8, 6, 'mouth')
    elif v == 'back':
        box(4, 7, L0, FT - 1, 'legs'); box(8, 11, L0, FT - 1, 'legs2'); box(4, 7, FT, FT, 'boot'); box(8, 11, FT, FT, 'boot2')
        box(3, 3, T0, T1 - 1, 'sleeve'); box(12, 12, T0, T1 - 1, 'sleeve2'); put(3, T1, 'hand'); put(12, T1, 'hand')
        box(4, 11, T0, FT - 2, 'cape'); box(3, 12, T0 + 2, FT - 2, 'cape')
        box(5, 10, 4, F1, 'hairb')
    else:                                                                       # facing left
        box(11, 11, T0, FT - 2, 'cape'); box(12, 12, T0 + 2, FT - 2, 'cape')
        box(5, 10, L0, FT - 1, 'legs'); box(4, 10, FT, FT, 'boot')
        box(5, 10, T0, T1 - 1, 'shirt'); box(5, 10, T1, T1, 'belt')
        box(7, 8, T0 + 1, T1 - 1, 'sleeve'); box(7, 8, T1, T1, 'hand')
        put(6, T1, 'hilt'); [put(5 - i, T1 + 1 + i, 'blade') for i in range(3)]
        box(5, 10, 4, F1, 'skin'); box(9, 10, 4, F1, 'hairb'); put(6, 5, 'eye'); put(6, 6, 'mouth')
    put(5, N, 'collar'); put(10, N, 'collar'); box(6, 9, N, N, 'neck' if v != 'back' else 'neck')
    box(5, 10, 0, 1, 'hat'); box(5, 10, 2, 2, 'band'); box(2, 13, 3, 3, 'brim')
    if v == 'right': g = {(15 - x, y): p for (x, y), p in g.items()}
    return g, H
_col = Zr.colours
def colours(c):
    d = _col(c); d['legs2'] = d['legs']; d['boot2'] = d['boot']; d['sleeve2'] = d['sleeve']; d['hairb'] = d['mask']; return d
Zr.build, Zr.colours = build, colours
def check(c):
    g, H = build(c); N = 8 if c['tall'] else 7
    span = lambda y: (min(x for (x, yy) in g if yy == y), max(x for (x, yy) in g if yy == y))
    for y in list(range(0, 3)) + list(range(4, N + 1)): assert span(y) == (5, 10), (c.get('view'), y, span(y))
    assert span(3) == (2, 13) and g[(5, N)] == 'collar' and g[(10, N)] == 'collar' and all(g[(x, N)] == 'neck' for x in range(6, 10))
VIEWS = ['front', 'back', 'left', 'right']
def Zc(tall, view): return Zr.Z(tall=tall, view=view, shirt='black', boots='black', outline='shadow', ramp='neutral', tones='2')
if __name__ == '__main__':
    S = 22; pad = 30; W = pad + 4 * (16 * S + pad); F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; ft = ImageFont.truetype(F, 24); fs = ImageFont.truetype(F, 17)
    out = Image.new('RGB', (W, 1300), '#e9dcc0'); d = ImageDraw.Draw(out); y = 14; a = Image.open('../atlas.png').convert('RGBA'); real = {}
    for tall, title in ((False, 'A  16 TALL (fits the game tile)'), (True, 'B  24 TALL (truer to the toy proportions)')):
        H = 24 if tall else 16; d.text((pad, y), title, fill='#231f45', font=ft); y += 62
        for i, v in enumerate(VIEWS):
            c = Zc(tall, v); check(c); im, g, _ = Zr.render(c); sp = im.crop((0, 24 - H, 16, 24)); real[(tall, v)] = sp
            ox = pad + i * (16 * S + pad)
            for k in range(17): d.line([(ox + k * S, y), (ox + k * S, y + H * S)], fill='#d6c8a6')
            for k in range(H + 1): d.line([(ox, y + k * S), (ox + 16 * S, y + k * S)], fill='#d6c8a6')
            b = sp.resize((16 * S, H * S), Image.NEAREST); out.paste(b, (ox, y), b)
            def ruler(x0, x1, yy, label, col):
                d.line([(ox + x0 * S, yy), (ox + (x1 + 1) * S, yy)], fill=col, width=3)
                for x in range(x0, x1 + 2): d.line([(ox + x * S, yy - 5), (ox + x * S, yy + 5)], fill=col, width=3)
                d.text((ox + (x0 + x1 + 1) * S / 2 - 5, yy - 25), label, fill=col, font=fs)
            ruler(5, 10, y - 8, '6', '#b8242c'); ruler(2, 4, y + 3 * S - 9, '3', '#1c6fb0'); ruler(11, 13, y + 3 * S - 9, '3', '#1c6fb0')
        y += H * S + 34
    d.text((pad, y), 'REAL SIZE x4', fill='#231f45', font=ft); y += 40
    for j, bg in enumerate(['#e8d5a0', '#6a9440']):
        st = Image.new('RGBA', (16 * 11, 26), bg)
        for i, v in enumerate(VIEWS):
            st.alpha_composite(real[(False, v)], (2 + i * 18, 9)); st.alpha_composite(real[(True, v)], (80 + i * 18, 1))
        st.alpha_composite(a.crop((0, 0, 16, 16)), (156, 9))
        out.paste(st.resize((16 * 11 * 4, 104), Image.NEAREST), (pad + j * (16 * 11 * 4 + 12), y))
    out.crop((0, 0, W, y + 124)).save('Zorro block figure.png')
    sh = Image.new('RGBA', (64, 40), (0, 0, 0, 0))
    for i, v in enumerate(VIEWS): sh.alpha_composite(real[(False, v)], (i * 16, 0)); sh.alpha_composite(real[(True, v)], (i * 16, 16))
    sh.save('zorro_block_sheet.png')
