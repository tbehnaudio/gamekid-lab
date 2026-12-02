import json
from PIL import Image, ImageDraw, ImageFont
from zones import Z, BOX, KX, KY
COL = dict(camp=(255,150,40), crew=(150,150,160), landing=(255,255,255), tribal=(235,40,40), arena=(255,225,40), twist=(190,90,255), marooning=(40,220,235), base=(70,130,255), local=(170,120,70), closed=(255,255,255), wild=(40,160,70), reward=(255,120,200), guard=(0,0,0))
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
S = 3
def panel(isl, crop=None):
    lo0, la0, lo1, la1 = BOX[isl]
    im = Image.open(isl + '.jpg').convert('RGB').crop((95, 50, 705, 550))
    cx0, cy0, cx1, cy1 = crop or (0, 0, 610, 500)
    im = im.crop((cx0, cy0, cx1, cy1)).resize(((cx1 - cx0) * S, (cy1 - cy0) * S), Image.LANCZOS).convert('RGBA')
    px = lambda x, y: (((x / KX - lo0) / (lo1 - lo0) * 610 - cx0) * S, ((la1 - y / KY) / (la1 - la0) * 500 - cy0) * S)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov); labels = []
    zs = [z for z in Z if z['island'] == isl]
    for z in sorted(zs, key=lambda z: -z['_g'].area):
        pts = [px(x, y) for x, y in z['_g'].exterior.coords]; c = COL[z['kind']]
        if z['kind'] == 'closed': d.line(pts, fill=c + (255,), width=3)
        else: d.polygon(pts, fill=c + (95,)); d.line(pts, fill=c + (255,), width=3)
    im = Image.alpha_composite(im, ov); d = ImageDraw.Draw(im)
    for n, z in enumerate(zs, 1):
        p = z['_g'].representative_point() if z['kind'] != 'closed' else None
        x, y = px(p.x, p.y) if p else (im.size[0] - 60, 60)
        x = min(max(x, 20), im.size[0] - 20); y = min(max(y, 20), im.size[1] - 20)
        d.ellipse((x - 15, y - 15, x + 15, y + 15), fill=(0, 0, 0), outline=COL[z['kind']], width=3)
        d.text((x, y), str(n), font=F(17), fill=(255, 255, 255), anchor='mm'); labels.append((n, z))
    # legend under the picture
    lh = 34; L = Image.new('RGB', (im.size[0], 60 + lh * len(labels)), (18, 22, 30)); d = ImageDraw.Draw(L)
    d.text((14, 12), isl.upper(), font=F(30), fill=(255, 255, 255))
    for i, (n, z) in enumerate(labels):
        y = 58 + i * lh; d.rectangle((14, y + 4, 40, y + 26), fill=COL[z['kind']], outline=(255, 255, 255))
        d.text((27, y + 15), str(n), font=F(15), fill=(0, 0, 0) if z['kind'] != 'guard' else (255, 255, 255), anchor='mm')
        d.text((52, y + 3), z['name'], font=F(21), fill=(255, 255, 255))
        d.text((im.size[0] - 14, y + 5), z['trust'], font=F(18), fill=(160, 200, 255), anchor='ra')
    out = Image.new('RGB', (im.size[0], im.size[1] + L.size[1])); out.paste(im.convert('RGB'), (0, 0)); out.paste(L, (0, im.size[1]))
    return out
import sys
panel('mana', (70, 110, 590, 420)).save('zones_mana.jpg', quality=88)
panel('tavua', (120, 40, 520, 440)).save('zones_tavua.jpg', quality=88)
panel('monuriki', (90, 100, 560, 340)).save('zones_monuriki.jpg', quality=88)
panel('monu', (150, 60, 520, 440)).save('zones_monu.jpg', quality=88)
panel('yadua', (240, 70, 480, 320)).save('zones_yadua.jpg', quality=88)
panel('yanuya', (0, 0, 330, 300)).save('zones_yanuya.jpg', quality=88)
