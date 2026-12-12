# Zorro, rounded pass: the same solids, with every hard corner knocked off the silhouette.
# Heights carried forward: 16, 18, 20. The tallest is dropped.
import zorro_mask as ZM, zorro_forms as ZF
from zorro_mask import PLAN, VIEWS
from PIL import Image, ImageDraw, ImageFont
_raw = ZM.build

def build(c):
    g, H = _raw(c); v = c.get('view','front'); (F0,FE), MO, NK, (T0,T1), (L0,L1) = PLAN[H]; BT = H-1
    cut = []
    if v == 'right': v = 'left'                       # the mirror happens inside _raw, so round on its own columns
    if v in ('front','back'):
        cut += [(5,0),(10,0)]                          # dome the crown
        cut += [(5,FE),(10,FE)]                        # round the jaw
        cut += [(4,T0),(11,T0),(3,T0),(12,T0)]         # slope the shoulders, drop the arms a row
        cut += [(4,BT),(11,BT)]                        # round the boots
        cut += [(3,BT-1),(12,BT-1)]                    # round the cape hem
        if v == 'back': cut += [(3,T0+2),(12,T0+2),(3,BT-2),(12,BT-2)]
    else:
        cut += [(5,0),(10,0)]
        cut += [(5,FE),(10,FE)]
        cut += [(5,T0),(10,T0),(11,T0)]
        cut += [(4,BT),(10,BT)]
        cut += [(11,BT-2),(12,T0+2)]
    for k in cut: g.pop(k, None)
    if c.get('view') == 'right': g = {(15-x,y): p for (x,y),p in g.items()}
    return g, H
ZF.build = build

def check(c):
    g, H = build(c); (F0,FE), MO, NK, _, _ = PLAN[H]
    w = lambda y: (lambda xs: (min(xs), max(xs), max(xs)-min(xs)+1))([x for (x,yy) in g if yy == y])
    crown = max((w(y) for y in (0,1,2)), key=lambda t: t[2])
    head  = max((w(y) for y in range(F0, FE+1)), key=lambda t: t[2])
    assert crown[:2] == (5,10) and head[:2] == (5,10), (c, crown, head)
    assert w(3)[:2] == (2,13), ('brim', c, w(3))
    assert w(NK)[:2] == (6,9) and all(g[(x,NK)] == 'neck' for x in range(6,10)), ('neck', c)

if __name__ == '__main__':
    HS = [16,18,20]
    real = {}
    for h in HS:
        for v in VIEWS:
            c = {'h':h,'view':v}; check(c); real[(h,v)] = ZF.paint(c)
    used = {p[:3] for im in real.values() for p in list(im.getdata()) if p[3]}
    print('colours used:', len(used)); assert len(used) <= 32
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    ft = ImageFont.truetype(F,26); fs = ImageFont.truetype(F,18); fn = ImageFont.truetype(F,15)
    S = 24; pad = 40; W = pad + 3*(16*S+pad)
    out = Image.new('RGB',(W,2300),'#e9dcc0'); d = ImageDraw.Draw(out); y = 14
    d.text((pad,y),'ROUNDED OFF  ·  16, 18, 20', fill='#231f45', font=ft); y += 54
    for i,h in enumerate(HS):
        ox = pad + i*(16*S+pad); d.text((ox,y-26), str(h)+' tall', fill='#6b5d55', font=fs)
        for k in range(17): d.line([(ox+k*S,y),(ox+k*S,y+h*S)], fill='#dccfae')
        for k in range(h+1): d.line([(ox,y+k*S),(ox+16*S,y+k*S)], fill='#dccfae')
        b = real[(h,'front')].resize((16*S,h*S), Image.NEAREST); out.paste(b,(ox,y),b)
        def ruler(x0,x1,yy,label,col):
            d.line([(ox+x0*S,yy),(ox+(x1+1)*S,yy)], fill=col, width=3)
            for x in range(x0,x1+2): d.line([(ox+x*S,yy-5),(ox+x*S,yy+5)], fill=col, width=3)
            d.text((ox+(x0+x1+1)*S/2-5,yy-24), label, fill=col, font=fn)
        ruler(5,10,y-8,'6','#b8242c'); ruler(2,4,y+3*S-9,'3','#1c6fb0'); ruler(11,13,y+3*S-9,'3','#1c6fb0')
    y += 20*S + 50
    d.text((pad,y),'ALL FOUR DIRECTIONS', fill='#231f45', font=ft); y += 40
    S2 = 10
    for i,h in enumerate(HS):
        oy = y + i*(20*S2 + 46); d.text((pad,oy), str(h)+' tall', fill='#6b5d55', font=fs)
        for j,v in enumerate(VIEWS):
            b = real[(h,v)].resize((16*S2,h*S2), Image.NEAREST); out.paste(b,(pad+70+j*(16*S2+24), oy+(20-h)*S2), b)
    y += 3*(20*S2 + 46) + 10
    d.text((pad,y),'REAL SIZE x4, next to a tribe member', fill='#231f45', font=ft); y += 36
    a = Image.open('../atlas.png').convert('RGBA')
    for bg in ['#e8d5a0','#6a9440','#3a68a5']:
        strip = Image.new('RGBA',(246,22),bg)
        for i,h in enumerate(HS):
            for k,v in enumerate(VIEWS): strip.alpha_composite(real[(h,v)], (4+i*72+k*17, 21-h))
        strip.alpha_composite(a.crop((0,0,16,16)), (224,5))
        out.paste(strip.resize((246*5,110), Image.NEAREST), (pad,y)); y += 118
    out.crop((0,0,W,y+16)).save('Zorro rounded.png')
    sheet = Image.new('RGBA',(64,60),(0,0,0,0))
    for r,h in enumerate(HS):
        for k,v in enumerate(VIEWS): sheet.alpha_composite(real[(h,v)], (k*16, r*20 + (20-h)))
    sheet.save('zorro_rounded_sheet.png')
