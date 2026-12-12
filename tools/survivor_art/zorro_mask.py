# Zorro: toy-figure proportions, mask with white eyes, hat sitting low, a real neck with nothing beside it.
# Counts kept: crown 6, head 6 in the same columns, brim 3 past each side. Neck is now 4 wide, bare (Tom, 12 Dec).
import zorros as Zr
from PIL import Image, ImageDraw, ImageFont

# height -> (face rows, mouth row, neck row, torso rows, legs rows)
PLAN = {16: ((4,7), 6, 8, (9,12), (13,14)),
        18: ((4,7), 6, 8, (9,13), (14,16)),
        20: ((4,7), 6, 8, (9,15), (16,18)),
        24: ((4,7), 6, 8, (9,16), (17,22))}
def build(c):
    H = c['h']; v = c.get('view','front'); (F0,FE), MO, NK, (T0,T1), (L0,L1) = PLAN[H]; BT = H-1
    g = {}
    def put(x,y,p):
        if 0 <= x < 16 and 0 <= y < H: g[(x,y)] = p
    def box(x0,x1,y0,y1,p):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): put(x,y,p)
    if v == 'front':
        box(3,3,L0,BT-1,'cape'); box(12,12,L0,BT-1,'cape')
        box(4,7,L0,BT-1,'legs'); box(8,11,L0,BT-1,'legs'); box(4,11,BT,BT,'boot')
        box(4,11,T0,T1-1,'shirt'); box(4,11,T1,T1,'belt'); put(7,T1,'gold'); put(8,T1,'gold')
        box(3,3,T0,T1-1,'sleeve'); box(12,12,T0,T1-1,'sleeve'); put(3,T1,'hand'); put(12,T1,'hand')
        put(13,T1,'hilt'); box(13,13,T1+1,BT,'blade')
        box(5,10,F0,FE,'skin'); box(5,10,F0,F0,'mask'); put(6,F0,'eyew'); put(9,F0,'eyew')
        put(7,MO,'mouth'); put(8,MO,'mouth')
    elif v == 'back':
        box(4,7,L0,BT-1,'legs'); box(8,11,L0,BT-1,'legs'); box(4,11,BT,BT,'boot')
        box(3,3,T0,T1-1,'sleeve'); box(12,12,T0,T1-1,'sleeve'); put(3,T1,'hand'); put(12,T1,'hand')
        box(4,11,T0,BT-2,'cape'); box(3,12,T0+2,BT-2,'cape')
        box(5,10,F0,FE,'hairb'); box(5,10,F0,F0,'mask')
    else:                                                     # facing left
        box(11,11,T0,BT-2,'cape'); box(12,12,T0+2,BT-2,'cape')
        box(5,10,L0,BT-1,'legs'); box(4,10,BT,BT,'boot')
        box(5,10,T0,T1-1,'shirt'); box(5,10,T1,T1,'belt')
        box(7,8,T0+1,T1-1,'sleeve'); box(7,8,T1,T1,'hand')
        put(6,T1,'hilt'); [put(5-i,T1+1+i,'blade') for i in range(3)]
        box(5,10,F0,FE,'skin'); box(9,10,F0+1,FE,'hairb'); box(5,10,F0,F0,'mask'); put(6,F0,'eyew')
        put(5,MO,'mouth'); put(6,MO,'mouth')
    box(6,9,NK,NK,'neck')                                      # a real neck, nothing beside it
    box(5,10,0,1,'hat'); box(5,10,2,2,'band'); box(2,13,3,3,'brim')
    if v == 'right': g = {(15-x,y): p for (x,y),p in g.items()}
    return g, H
_col = Zr.colours
def colours(c):
    d = _col(c); d['hairb'] = d['mask']
    for k in ('skin','skinsh'): d[k] = (Zr.RAMP['skin'], 0); d['neck'] = (Zr.RAMP['skin'], -1); return d
Zr.build, Zr.colours = build, colours
_THIN = set(Zr.THIN); Zr.THIN = _THIN | {'skin','skinsh','neck','mouth','eyew','mask','hairb'}
def check(c):
    g, H = build(c); (F0,FE), MO, NK, _, _ = PLAN[H]
    span = lambda y: (min(x for (x,yy) in g if yy==y), max(x for (x,yy) in g if yy==y))
    for y in list(range(0,3)) + list(range(F0,FE+1)): assert span(y) == (5,10), (c['h'], c.get('view'), y, span(y))
    assert span(3) == (2,13), c['h']
    assert span(NK) == (6,9) and all(g[(x,NK)] == 'neck' for x in range(6,10)), 'neck must be bare'
    assert g[(6,F0)] == 'eyew' and g[(9,F0)] == 'eyew' or c.get('view') != 'front'
VIEWS = ['front','back','left','right']
def Zc(h, view): return dict(Zr.Z(shirt='black', boots='black', outline='shadow', ramp='neutral', tones='2'), h=h, view=view)
if __name__ == "__main__":
    HS = [16,18,20,24]; F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    ft = ImageFont.truetype(F,26); fs = ImageFont.truetype(F,18); fn = ImageFont.truetype(F,16)
    S = 20; pad = 34; W = pad + 4*(16*S + pad)
    real = {}
    for h in HS:
        for v in VIEWS:
            c = Zc(h,v); check(c); im,_,_ = Zr.render(c); real[(h,v)] = im.crop((0,24-h,16,24))
    out = Image.new("RGB",(W,1700),"#e9dcc0"); d = ImageDraw.Draw(out); y = 14
    d.text((pad,y),"FOUR HEIGHTS, FRONT", fill="#231f45", font=ft); y += 56
    for i,h in enumerate(HS):
        ox = pad + i*(16*S+pad); lab = {16:"16  short",18:"18  in between",20:"20  in between",24:"24  tall"}[h]
        d.text((ox,y-26), lab, fill="#6b5d55", font=fs)
        for k in range(17): d.line([(ox+k*S,y),(ox+k*S,y+h*S)], fill="#d6c8a6")
        for k in range(h+1): d.line([(ox,y+k*S),(ox+16*S,y+k*S)], fill="#d6c8a6")
        b = real[(h,"front")].resize((16*S,h*S), Image.NEAREST); out.paste(b,(ox,y),b)
        def ruler(x0,x1,yy,label,col):
            d.line([(ox+x0*S,yy),(ox+(x1+1)*S,yy)], fill=col, width=3)
            for x in range(x0,x1+2): d.line([(ox+x*S,yy-5),(ox+x*S,yy+5)], fill=col, width=3)
            d.text((ox+(x0+x1+1)*S/2-5,yy-25), label, fill=col, font=fn)
        ruler(5,10,y-8,"6","#b8242c"); ruler(2,4,y+3*S-9,"3","#1c6fb0"); ruler(11,13,y+3*S-9,"3","#1c6fb0")
        _,_,NK,_,_ = PLAN[h]; ruler(6,9,y+(NK+1)*S+9,"4","#1c6fb0")
    y += 24*S + 50
    d.text((pad,y),"ALL FOUR DIRECTIONS", fill="#231f45", font=ft); y += 40
    S2 = 8; gw = 4*(16*S2+10) + 60
    for i,h in enumerate(HS):
        ox = pad + (i%2)*gw; oy = y + (i//2)*(24*S2+54)
        d.text((ox,oy), str(h)+" tall", fill="#6b5d55", font=fs)
        for j,v in enumerate(VIEWS):
            b = real[(h,v)].resize((16*S2,h*S2), Image.NEAREST); out.paste(b,(ox+j*(16*S2+10), oy+26+(24-h)*S2), b)
    y += 2*(24*S2+54) + 16
    d.text((pad,y),"REAL SIZE x4, next to a tribe member", fill="#231f45", font=ft); y += 38
    a = Image.open("../atlas.png").convert("RGBA")
    for j,bg in enumerate(["#e8d5a0","#6a9440"]):
        st = Image.new("RGBA",(300,26),bg)
        for i,h in enumerate(HS):
            for k,v in enumerate(VIEWS): st.alpha_composite(real[(h,v)], (4+i*70+k*17, 25-h))
        st.alpha_composite(a.crop((0,0,16,16)), (276,9))
        out.paste(st.resize((300*4,104), Image.NEAREST), (pad, y)); y += 112
    out.crop((0,0,W,y+16)).save("Zorro masked.png")
