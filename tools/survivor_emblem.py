"""survivor_emblem.py - draws the game's emblem and writes it out as code (stories/survivor/emblem.js).

The emblem is Tom's (2026-12-02): a wide oval with a sunset over the islands, the name SURVIVE on a pill under it, and
the slogan GATHER . BUILD . ENDURE round the top. Everything is laid out by rule, on a middle column:
  - the scene keeps one flat horizon; the sun sits on it between the hills; its light runs straight down the water
  - every slogan letter is upright, 5 by 7 dots, its centre 8 dots out from the oval's rim
  - one pitch from each centre to the next along that curve (the smallest at which no two letters come within 2 dots)
  - the left half is the exact mirror of the right; the I of BUILD is on the middle column
Only the game's 16 colours are used; they are read from src/palette.js, the one place they are defined.
Run:  python3 tools/survivor_emblem.py          (writes stories/survivor/emblem.js)
      python3 tools/survivor_emblem.py --check  (says whether emblem.js is up to date)"""
import sys, os, re, math, random
from PIL import Image, ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'..')
PAL=re.findall(r"'(#[0-9a-fA-F]{6})'", open(os.path.join(ROOT,'src','palette.js')).read())[:16]
NAME='SURVIVE'; SLOGAN='GATHER.BUILD.ENDURE'

# ---------------- 1. the badge: the oval, its scene, and the name on a pill ----------------
P=PAL
CR,LV,PW,IN,RO,SK,MT,BT,PE,RB,AM,EM,SA,AY,TL,WN=P
rgb=lambda c: tuple(int(c[k:k+2],16) for k in (1,3,5))+(255,)
F={'A':["01110","10001","10001","11111","10001","10001","10001"],'E':["11111","10000","11110","10000","10000","10000","11111"],'G':["01111","10000","10000","10111","10001","10001","01111"],'I':["11111","00100","00100","00100","00100","00100","11111"],'L':["10000","10000","10000","10000","10000","10000","11111"],'O':["01110","10001","10001","10001","10001","10001","01110"],'R':["11110","10001","10001","11110","10010","10001","10001"],'S':["01111","10000","01110","00001","00001","00001","11110"],'T':["11111","00100","00100","00100","00100","00100","00100"],'U':["10001","10001","10001","10001","10001","10001","01110"],'V':["10001","10001","10001","10001","10001","01010","00100"],' ':["00000"]*7}
name=NAME
W,H=161,124; HZ=52                                  # an odd width, so there is a true middle column (x = 80) for everything to mirror on                                   # the horizon
im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
box=lambda i:[4+i,4+i,W-5-i,92-i]
d.ellipse(box(0),fill=IN); d.ellipse(box(2),fill=AM); d.ellipse(box(4),fill=BT); d.ellipse(box(5),fill=IN)
pic=Image.new('RGBA',(W,H),(0,0,0,0)); q=ImageDraw.Draw(pic); px=pic.putpixel
# SKY: flat clean bands, cool at the top, warm at the horizon. No speckle.
for y0,y1,c in [(0,15,PW),(15,27,RO),(27,39,PE),(39,HZ,BT)]: q.rectangle([0,y0,W,y1],fill=c)
cx=W//2
# THE SUN sits just on the horizon, in the gap between the hills. The sea is drawn after it, so the horizon cuts it flat.
sy=HZ-5
q.ellipse([cx-13,sy-13,cx+13,sy+13],fill=AM); q.ellipse([cx-10,sy-10,cx+10,sy+10],fill=BT); q.ellipse([cx-7,sy-7,cx+7,sy+7],fill=CR)
# clouds: three long flat ones, lit pink from below
for x,y,w in [(26,10,26),(96,19,32),(60,31,16)]:
    q.rectangle([x,y,x+w,y+2],fill=CR); q.rectangle([x+4,y-2,x+w-6,y],fill=CR); q.line([x+2,y+3,x+w-2,y+3],fill=RO)
for x,y in [(118,9),(125,12)]: q.line([x-2,y-1,x,y],fill=IN); q.line([x,y,x+2,y-1],fill=IN)
# FAR HILLS stand ON the horizon, either side of the sun, hazy. Their feet are one straight line.
q.polygon([(98,HZ),(106,46),(114,40),(120,43),(128,35),(136,40),(146,47),(156,HZ)],fill=TL)
q.line([(114,40),(120,43),(128,35),(122,44),(118,HZ)],fill=EM)                    # the ridge's lit edge, facing the sun
q.polygon([(2,HZ),(10,47),(20,44),(30,47),(40,HZ)],fill=PW)                       # a farther one still, behind the near island
# THE SEA: one flat horizon from edge to edge
q.rectangle([0,HZ,W,H],fill=SA); q.line([0,HZ,W,HZ],fill=TL)
# THE SUN'S ROAD: straight down from the sun, as wide as the sun at the horizon, a little wider toward us, in clean dashes
offs=[0,-2,2,-1,1,-3,3,0,2,-2]
for i,y in enumerate(range(HZ+2,90,3)):
    half=7+i*0.9; o=offs[i%len(offs)]
    q.line([cx-half+o,y,cx+half+o,y],fill=CR if i<2 else BT if i%2==0 else AM)
# calm water: a few long light lines, kept clear of the sun's road
for y,x0,x1 in [(HZ+6,10,40),(HZ+6,116,148),(HZ+14,24,54),(HZ+14,104,136),(HZ+23,40,62),(HZ+23,98,122)]: q.line([x0,y,x1,y],fill=SK)
# THE NEAR ISLAND is closer, so its shore sits BELOW the horizon, and it is darker: the light is behind it
base=HZ+5
q.polygon([(6,base),(14,base-3),(54,base-3),(64,base)],fill=BT); q.line([6,base,64,base],fill=PE)
hill=[(10,base-3),(16,43),(24,37),(32,33),(40,36),(48,42),(56,base-3)]
q.polygon(hill,fill=EM)
q.polygon([(10,base-3),(16,43),(24,37),(32,33),(28,42),(24,base-3)],fill=TL)       # the side turned from the sun, in shade
for x,y in [(38,38),(44,43),(40,47),(48,48),(34,44)]: q.rectangle([x,y,x+2,y+1],fill=MT)   # leaves catching the light on the sun's side
def palm(x,y,h,lean):
    for k in range(h): px((x+int(lean*k/h),y-k),rgb(IN))
    tx,ty=x+lean,y-h
    for dx,dy in [(-6,2),(-5,0),(-3,-2),(0,-3),(3,-2),(5,0),(6,2),(-2,1),(2,1)]: q.line([tx,ty,tx+dx,ty+dy],fill=EM)
    px((tx,ty),rgb(IN))
palm(26,37,13,2); palm(36,37,10,-2); palm(48,44,9,3)
# the boat, off to one side of the sun's road, dark against the light
bx,by=104,HZ+9
q.line([bx-5,by,bx+5,by],fill=IN); q.line([bx-4,by+1,bx+4,by+1],fill=WN); q.polygon([(bx,by-1),(bx,by-9),(bx+5,by-1)],fill=CR); q.line([bx,by,bx,by-9],fill=IN)
mask=Image.new('L',(W,H),0); ImageDraw.Draw(mask).ellipse(box(6),fill=255)
im.paste(pic,(0,0),mask)
# the name on a pill
S=2; wd=len(name)*13-2; x=(W-wd)//2; y0=101; padx=10; pady=5
pb=[x-padx,y0-pady,x+wd-1+padx,y0+13+pady]
d.rounded_rectangle([pb[0]-2,pb[1]-2,pb[2]+2,pb[3]+2],radius=14,fill=IN); d.rounded_rectangle(pb,radius=12,fill=AM); d.rounded_rectangle([pb[0]+2,pb[1]+2,pb[2]-2,pb[3]-2],radius=10,fill=IN)
def put(px_,py_,col):
    for u in range(S):
        for v in range(S):
            if 0<=px_+u<W and 0<=py_+v<H: im.putpixel((px_+u,py_+v),rgb(col))
xx=x
for ch in name:
    for j,row in enumerate(F.get(ch,F[' '])):
        for i,bb in enumerate(row):
            if bb=='1': put(xx+i*S,y0+j*S,CR); put(xx+i*S+1,y0+j*S,CR)
    xx+=13
badge=im

# ---------------- 2. the slogan round the top ----------------
P={'CR':PAL[0],'IN':PAL[3],'AM':PAL[10]}
F={'A':["01110","10001","10001","11111","10001","10001","10001"],'B':["11110","10001","11110","10001","10001","10001","11110"],'D':["11110","10001","10001","10001","10001","10001","11110"],'E':["11111","10000","11110","10000","10000","10000","11111"],'G':["01111","10000","10000","10111","10001","10001","01111"],'H':["10001","10001","11111","10001","10001","10001","10001"],'I':["11111","00100","00100","00100","00100","00100","11111"],'L':["10000","10000","10000","10000","10000","10000","11111"],'N':["10001","11001","10101","10011","10001","10001","10001"],'R':["11110","10001","10001","11110","10010","10001","10001"],'T':["11111","00100","00100","00100","00100","00100","00100"],'U':["10001","10001","10001","10001","10001","10001","01110"],'.':["00000","00000","01110","01110","01110","00000","00000"]}
src=badge
DIST=8.0; PADX,TOP=26,24
im=Image.new('RGBA',(src.width+2*PADX,src.height+TOP),(0,0,0,0)); im.paste(src,(PADX,TOP),src)
AX=PADX+80; OY=TOP+48; A,B=76.5,44.5                              # the middle column, and the oval's outer rim (153 by 89 dots)
def rim(t): return A*math.sin(t), -B*math.cos(t)                  # t = 0 at the top, growing to the right
def off(t,d):
    x,y=rim(t); nx,ny=x/(A*A),y/(B*B); n=math.hypot(nx,ny); return x+nx/n*d, y+ny/n*d
N=6000; ts=[k*(math.pi/2)/N for k in range(N+1)]; pts=[off(t,DIST) for t in ts]
cum=[0]
for k in range(1,N+1): cum.append(cum[-1]+math.dist(pts[k],pts[k-1]))
def at(s):
    lo,hi=0,N
    while lo<hi:
        m=(lo+hi)//2
        if cum[m]<s: lo=m+1
        else: hi=m
    return pts[lo]
box=lambda p: (round(p[0])-2, round(p[1])-3, round(p[0])+2, round(p[1])+3)     # a letter is 5 by 7 dots, upright, centred on its point
clear=lambda a,b,g: (b[0]-a[2]-1>=g) or (a[0]-b[2]-1>=g) or (b[1]-a[3]-1>=g) or (a[1]-b[3]-1>=g)
pitch=7.0
while True:                                                      # the smallest single pitch at which no two letters come within 2 dots
    bs=[box(at(k*pitch)) for k in range(len(SLOGAN)//2+2)]
    if all(clear(bs[k],bs[k+1],2) for k in range(len(bs)-1)): break
    pitch+=0.25
seq=list(SLOGAN); mid=len(seq)//2                     # 19 marks; the 10th, I, sits on the middle column
cells=[]
for i,c in enumerate(seq):
    k=i-mid; p=at(abs(k)*pitch); cx_,cy_=round(p[0]),round(p[1]); cells.append((c,AX+(cx_ if k>=0 else -cx_),OY+cy_,k,p))
def draw(img):
    for sh in (1,0):
        for c,cx_,cy_,k,p in cells:
            for j,row in enumerate(F[c]):
                for i,b in enumerate(row):
                    if b=='1':
                        x,y=cx_-2+i+sh,cy_-3+j+sh
                        if 0<=x<img.width and 0<=y<img.height: img.putpixel((x,y),rgb(P['IN'] if sh else (P['AM'] if c=='.' else P['CR'])))
draw(im); full=im

# ---------------- 3. out as code: each row is runs of (colour letter, how many); '.' is see-through ----------------
KEY='abcdefghijklmnop'
def rows(img):
    idx={tuple(int(c[k:k+2],16) for k in (1,3,5)):KEY[i] for i,c in enumerate(PAL)}; out=[]
    px=img.load()
    for y in range(img.height):
        line=''.join('.' if px[x,y][3]==0 else idx[px[x,y][:3]] for x in range(img.width))
        out.append(re.sub(r'(.)\1*', lambda m: m.group(1)+str(len(m.group(0))), line))
    return out
js = """/* emblem.js - STORY (Survivor). The game's emblem, as code. MADE BY tools/survivor_emblem.py: change that, not this.
   Two pictures: full (with the slogan round the top) and badge (the oval and the name). Each row is runs of a colour
   letter and a count; the letter is the colour's place in the palette (a is the first, p the sixteenth), '.' is see-through.
   It stands alone (no engine needed), so the loading cover can show it before anything else has loaded. */
window.SURVIVOR_EMBLEM = {
  name: %s, slogan: %s, pal: %s,
  full: { w: %d, h: %d, rows: %s },
  badge: { w: %d, h: %d, rows: %s },
  /* paint one of them onto a canvas of its own, one dot a pixel, and hand the canvas back */
  canvas(which) {
    const p = this[which || 'full'], c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const x = c.getContext('2d');
    p.rows.forEach((row, y) => { let i = 0; row.replace(/(.)(\\d+)/g, (m, k, n) => { n = +n; if (k !== '.') { x.fillStyle = this.pal[k.charCodeAt(0) - 97]; x.fillRect(i, y, n, 1); } i += n; return ''; }); });
    return c;
  }
};
""" % (repr(NAME), repr(' . '.join(SLOGAN.split('.'))), repr(PAL), full.width, full.height, repr(rows(full)), badge.width, badge.height, repr(rows(badge)))
js=js.replace("\'","'") if False else js
dst=os.path.join(ROOT,'stories','survivor','emblem.js')
if '--check' in sys.argv:
    ok=os.path.exists(dst) and open(dst).read()==js; print('OK: emblem.js is up to date.' if ok else 'emblem.js is OUT OF DATE: run python3 tools/survivor_emblem.py'); sys.exit(0 if ok else 1)
open(dst,'w').write(js); print('wrote emblem.js: full %dx%d, badge %dx%d, pitch %.2f, %d KB' % (full.width, full.height, badge.width, badge.height, pitch, len(js)//1024))
