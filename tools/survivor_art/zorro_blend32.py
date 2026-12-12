# Zorro in the blend style (stein.world / Heartwood feel), 32 colours, four heights, four directions.
# Geometry and counts come from zorro_mask: crown 6, head 6 same columns, brim 3 each side, neck 4 bare.
from zorro_mask import build, PLAN, VIEWS
from PIL import Image, ImageDraw, ImageFont

# --- the 32 ------------------------------------------------------------------
CLOTH = ['#07060c','#0d0d16','#141522','#1d1f33','#282b47','#373c62']        # 6: deep -> light, a cool shift, still black
HAT   = ['#050509','#0b0b12','#13141f','#1e2032']                            # 4: a hair cooler than the coat
GREY  = ['#4b4e66','#6d7290','#9aa0b8']                                      # 3: hat band
SKIN  = ['#5e3324','#8d5440','#b87a57','#dda279','#f1c9a0']                  # 5
EYEW  = ['#c9d4d6','#f4f8f3']                                                # 2
LEATH = ['#2a1a12','#4b3020','#7a5234']                                      # 3: belt, boots
GOLD  = ['#6b4a22','#b89446','#efd98a']                                      # 3: buckle, hilt
STEEL = ['#5f6e80','#93a4b2','#dde8ec']                                      # 3
RED   = ['#42121e','#7a1f2a','#ab3a36']                                      # 3: cape lining
P32 = CLOTH + HAT + GREY + SKIN + EYEW + LEATH + GOLD + STEEL + RED
assert len(P32) == 32 and len(set(P32)) == 32, (len(P32), len(set(P32)))

def paint(c):
    """one dot at a time: pick the tone from where the dot sits inside its part"""
    g, H = build(c); (F0,FE), MO, NK, (T0,T1), (L0,L1) = PLAN[H]; BT = H-1
    v = c.get('view','front'); flip = (v == 'right')
    out = {}
    xs_of = lambda p,y: sorted(x for (x,yy),q in g.items() if yy==y and q==p)
    for (x,y), p in g.items():
        X = 15-x if flip else x                     # read the lighting on the unflipped drawing
        if p == 'hat':
            out[(x,y)] = HAT[3] if (y == 0 and X < 8) else HAT[2] if X < 9 else HAT[1]
        elif p == 'band':
            out[(x,y)] = GREY[2] if X < 7 else GREY[1] if X < 9 else GREY[0]
        elif p == 'brim':
            e = (X <= 2 or X >= 13)
            out[(x,y)] = HAT[1] if e else HAT[3] if X < 7 else HAT[2]
        elif p == 'mask':
            out[(x,y)] = HAT[1] if X < 8 else HAT[0]      # darkest band on the face
        elif p == 'eyew':
            out[(x,y)] = EYEW[1] if X < 8 else EYEW[0]
        elif p in ('skin','skinsh'):
            lo = min(xs_of(p,y) or [5]); hi = max(xs_of(p,y) or [10])
            t = 4 if (X == (lo if not flip else hi) and y <= F0+1) else 3 if X < 9 else 2
            if y == FE: t -= 1
            out[(x,y)] = SKIN[max(1,t)]
        elif p == 'neck':   out[(x,y)] = SKIN[2] if X < 8 else SKIN[1]
        elif p == 'mouth':  out[(x,y)] = SKIN[1]
        elif p == 'hairb':  out[(x,y)] = HAT[1] if X < 8 else HAT[0]
        elif p == 'shirt':
            t = 4 if X <= 5 else 3 if X <= 8 else 2
            if y == T0: t = min(5, t+1)                       # shoulder catches the light
            if y >= T1-1: t -= 1                              # cloth falls into shadow at the belt
            if X == 8 and T0 < y < T1-1: t -= 1               # a fold down the coat
            out[(x,y)] = CLOTH[max(1,min(5,t))]
        elif p == 'sleeve': out[(x,y)] = CLOTH[3] if (X < 8 and y == T0) else CLOTH[2] if X < 8 else CLOTH[1]
        elif p == 'cape':   out[(x,y)] = CLOTH[1] if X < 8 else CLOTH[0]
        elif p == 'legs':
            out[(x,y)] = CLOTH[0] if X == 8 else CLOTH[4] if X <= 4 else CLOTH[3] if X < 7 else CLOTH[2] if X < 11 else CLOTH[1]
        elif p == 'boot':   out[(x,y)] = LEATH[0] if X == 8 else LEATH[2] if X <= 5 else LEATH[1] if X < 11 else LEATH[0]
        elif p == 'belt':   out[(x,y)] = LEATH[2] if X < 7 else LEATH[1] if X < 10 else LEATH[0]
        elif p == 'gold':   out[(x,y)] = GOLD[2] if X < 8 else GOLD[1]
        elif p == 'hilt':   out[(x,y)] = GOLD[1]
        elif p == 'blade':  out[(x,y)] = STEEL[2] if y % 3 == 1 else STEEL[1]
        elif p == 'hand':   out[(x,y)] = SKIN[2] if X < 8 else SKIN[1]
        else:               out[(x,y)] = CLOTH[2]
    # outline: a darker shade of the dot's own colour, darkest on the shadow side
    FAM = {id(r): r for r in (CLOTH,HAT,GREY,SKIN,EYEW,LEATH,GOLD,STEEL,RED)}
    def darker(col, steps):
        for r in FAM.values():
            if col in r: return r[max(0, r.index(col)-steps)]
        return col
    edged = dict(out)
    for (x,y), col in out.items():
        p = g[(x,y)]
        if p in ('eyew','gold','hilt','blade','mouth'): continue
        nb = [(1,0),(0,1),(-1,0),(0,-1)]
        open_sides = [d for d in nb if (x+d[0], y+d[1]) not in g]
        if not open_sides: continue
        shadow = (1,0) in open_sides or (0,1) in open_sides
        edged[(x,y)] = darker(col, 2 if shadow else 1)
    im = Image.new('RGBA', (16,24), (0,0,0,0)); off = 24-H
    for (x,y), col in edged.items():
        im.putpixel((x, y+off), tuple(int(col[i:i+2],16) for i in (1,3,5)) + (255,))
    return im.crop((0, off, 16, 24))

if __name__ == '__main__':
    HS = [16,18,20,24]
    real = {(h,v): paint({'h':h,'view':v}) for h in HS for v in VIEWS}
    used = {px[:3] for im in real.values() for px in im.getdata() if px[3]}
    assert len(used) <= 32, len(used)
    print('colours used:', len(used))
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    ft = ImageFont.truetype(F,26); fs = ImageFont.truetype(F,18); fn = ImageFont.truetype(F,15)
    S = 20; pad = 34; W = pad + 4*(16*S+pad)
    out = Image.new('RGB',(W,1800),'#e9dcc0'); d = ImageDraw.Draw(out); y = 14
    d.text((pad,y),'THE BLEND, 32 COLOURS', fill='#231f45', font=ft); y += 56
    for i,h in enumerate(HS):
        ox = pad + i*(16*S+pad); d.text((ox,y-26), {16:'16  short',18:'18',20:'20',24:'24  tall'}[h], fill='#6b5d55', font=fs)
        b = real[(h,'front')].resize((16*S,h*S), Image.NEAREST); out.paste(b,(ox,y),b)
        def ruler(x0,x1,yy,label,col):
            d.line([(ox+x0*S,yy),(ox+(x1+1)*S,yy)], fill=col, width=3)
            for x in range(x0,x1+2): d.line([(ox+x*S,yy-5),(ox+x*S,yy+5)], fill=col, width=3)
            d.text((ox+(x0+x1+1)*S/2-5,yy-24), label, fill=col, font=fn)
        ruler(5,10,y-8,'6','#b8242c'); ruler(2,4,y+3*S-9,'3','#1c6fb0'); ruler(11,13,y+3*S-9,'3','#1c6fb0')
    y += 24*S + 46
    d.text((pad,y),'ALL FOUR DIRECTIONS', fill='#231f45', font=ft); y += 40
    S2 = 8; gw = 4*(16*S2+10) + 60
    for i,h in enumerate(HS):
        ox = pad + (i%2)*gw; oy = y + (i//2)*(24*S2+54)
        d.text((ox,oy), str(h)+' tall', fill='#6b5d55', font=fs)
        for j,v in enumerate(VIEWS):
            b = real[(h,v)].resize((16*S2,h*S2), Image.NEAREST); out.paste(b,(ox+j*(16*S2+10), oy+26+(24-h)*S2), b)
    y += 2*(24*S2+54) + 14
    d.text((pad,y),'REAL SIZE x4, next to a tribe member', fill='#231f45', font=ft); y += 36
    a = Image.open('../atlas.png').convert('RGBA')
    for bg in ['#e8d5a0','#6a9440','#3a68a5']:
        st = Image.new('RGBA',(300,26),bg)
        for i,h in enumerate(HS):
            for k,v in enumerate(VIEWS): st.alpha_composite(real[(h,v)], (4+i*70+k*17, 25-h))
        st.alpha_composite(a.crop((0,0,16,16)), (276,9))
        out.paste(st.resize((1200,104), Image.NEAREST), (pad,y)); y += 110
    y += 10; d.text((pad,y),'THE 32', fill='#231f45', font=ft); y += 36
    for i,col in enumerate(P32):
        x = pad + (i%16)*44; yy = y + (i//16)*46
        d.rectangle([x,yy,x+38,yy+38], fill=col, outline='#cdbf9f')
    out.crop((0,0,W,y+104)).save('Zorro blend 32.png')
    sheet = Image.new('RGBA',(64,96),(0,0,0,0))
    for r,h in enumerate(HS):
        for k,v in enumerate(VIEWS): sheet.alpha_composite(real[(h,v)], (k*16, r*24 + (24-h)))
    sheet.save('zorro_blend32_sheet.png')
