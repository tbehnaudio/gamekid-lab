from PIL import Image
import numpy as np
im=Image.open('tom_sheet_true.png').convert('RGBA'); a=np.asarray(im)
cells=[(0,0),(32,0),(64,0),(96,0),(128,0),(16,16),(48,16),(80,16),(112,16),(144,16),(176,16),(64,32),(16,48),(48,48),(80,48),(112,48),(176,48)]
PAL={'#':(0,0,0),'8':(30,30,30),'5':(51,51,51),'3':(85,85,85),'/':(148,148,148),'o':(183,139,85),'O':(218,166,101)}
M={v:k for k,v in PAL.items()}
P=6; W=16+2*P                      # working grid: 6 px of margin each side
def grab(k):
    cx,cy=cells[k-1]
    return [''.join(M[tuple(a[cy+y,x,:3])] if (0<=x<a.shape[1] and a[cy+y,x,3]) else '.'
                    for x in range(cx-P,cx+16+P)) for y in range(16)]
def mir(g): return [r[::-1] for r in g]
def put(g,edits):                  # edits: {(row,col): char}, col in sprite space 0..15
    g=[list(r) for r in g]
    for (y,c),ch in edits.items(): g[y][c+P]=ch
    return [''.join(r) for r in g]
def noblade(g):
    return [r.replace('/','.') for r in g]

S={}                                             # S[(dir,arms,sword)]
for k,key in [(1,('front','down','none')),(2,('front','down','hip')),(9,('front','out','hip')),
              (3,('front','down','hand')),(17,('front','out','hand')),
              (12,('back','down','none')),(4,('back','down','hip')),(10,('back','out','hip')),
              (5,('back','down','hand')),(11,('back','out','hand')),
              (6,('left','down','none')),(13,('left','out','none')),(14,('left','down','hip')),
              (15,('left','out','hip')),(7,('left','down','hand')),
              (16,('right','out','hip')),(8,('right','down','hand'))]:
    S[key]=grab(k)

# --- the 7 new frames, each derived from frames Tom already drew -------------
# front, arms out, no sword:  #9 minus the blade, body restored under it
S[('front','out','none')]=put(noblade(S[('front','out','hip')]),{(11,10):'#',(12,11):'#',(13,11):'#'})
# back, arms out, no sword:   #10 minus the blade (nothing of the body sat under it)
S[('back','out','none')]=noblade(S[('back','out','hip')])
# left, arms out, sword in hand: #7 + the arm-out delta (#6 -> #13), and the
# blade slides one step up its own diagonal the way #3->#17 and #5->#11 do.
# near arm passes IN FRONT of the far-hand blade, so it takes (10,1).
S[('left','out','hand')]=put(S[('left','down','hand')],
    {(13,3):'.',(6,-3):'/',(10,1):'5',(10,2):'#',(10,3):'#',(12,4):'3',(12,5):'3'})
# right side: mirror of left, then the sword put back by Tom's rule
S[('right','down','none')]=mir(S[('left','down','none')])
S[('right','out','none')]=mir(S[('left','out','none')])
S[('right','down','hip')]=put(mir(S[('left','down','none')]),{(15,7):'/'})   # far hip: tip only
# right, arms out, sword in hand: mirror, hilt widened one column inward as #8
# widens #7, and here the blade is the NEAR hand so it crosses in front at (10,14)
S[('right','out','hand')]=put(mir(S[('left','out','hand')]),
    {(11,12):'/',(12,11):'/',(10,14):'/'})

NEW=[('front','out','none'),('back','out','none'),('left','out','hand'),
     ('right','down','none'),('right','out','none'),('right','down','hip'),('right','out','hand')]
assert len(S)==24, len(S)
for g in S.values():
    for r in g: assert set(r)<=set('.#853/oO')

DIRS=['front','back','left','right']
COLS=[('none','down'),('none','out'),('hip','down'),('hip','out'),('hand','down'),('hand','out')]
def render(g,scale=1):
    img=Image.new('RGBA',(W,16),(0,0,0,0))
    for y in range(16):
        for x in range(W):
            if g[y][x]!='.': img.putpixel((x,y),PAL[g[y][x]]+(255,))
    return img.resize((W*scale,16*scale),Image.NEAREST) if scale>1 else img

# ---- clean 24-frame sheet, 6 x 4, 24 px pitch so every blade clears --------
sheet=Image.new('RGBA',(6*24,4*16),(0,0,0,0))
for r,dr in enumerate(DIRS):
    for c,(sw,ar) in enumerate(COLS):
        sheet.paste(render(S[(dr,ar,sw)]),(c*24+4-P,r*16),render(S[(dr,ar,sw)]))
sheet.save('zorro_turnaround_24.png')
sheet.resize((6*24*8,4*16*8),Image.NEAREST).save('zorro_turnaround_24_x8.png')

# ---- the 7 new ones on their own, 24 px pitch ------------------------------
strip=Image.new('RGBA',(7*24,16),(0,0,0,0))
for i,key in enumerate(NEW):
    g=S[key]; strip.paste(render(g),(i*24+4-P,0),render(g))
strip.save('zorro_new7.png')
print('built', sheet.size, strip.size)
