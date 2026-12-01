"""Pictures of the game world, for checking by eye. Writes into a folder you name (default ./game_pictures):
  before_after.png   the whole set at true size and at game size, same ruler
  game_<island>.png  each island at game scale: hills, zones, trails (real and ours), placed things
Run in this folder:  python3 game_view.py [folder]"""
import json, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
import build_game as BG
out = sys.argv[1] if len(sys.argv) > 1 else 'game_pictures'; os.makedirs(out, exist_ok=True)
game, R = BG.build(say=lambda *a: None); world = BG.load('set_world.json')
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
COL = dict(camp=(255, 120, 40), crew=(120, 120, 130), landing=(255, 255, 255), tribal=(200, 60, 255), arena=(255, 220, 40), twist=(255, 90, 160), marooning=(60, 230, 240), base=(70, 130, 255), local=(150, 110, 70), wild=(20, 90, 40), reward=(255, 150, 210), guard=(0, 0, 0), closed=None)
SEA, SAND, GRASS = (24, 60, 120), (238, 214, 150), (60, 140, 70)

# ---- before and after, one ruler ----
D = 14                                                                # tiles to a dot
def whole(w, title, sub):
    im = Image.new('RGB', (12520 // D, 12608 // D + 70), SEA); d = ImageDraw.Draw(im); T = lambda p: [(x / D, y / D + 70) for x, y in p]
    for r in w['no_boat_line']:
        for n in range(0, len(r), 2): x, y = r[n]; d.rectangle((x / D - 1, y / D + 69, x / D + 1, y / D + 71), fill=(200, 220, 255))
    for k, v in w['islands'].items(): d.polygon(T(v['shape']), fill=SAND, outline=SAND, width=3); d.polygon(T(v['shape']), fill=GRASS)
    for z in sorted(w['zones'], key=lambda z: -(z['size'][0] * z['size'][1])):
        if COL[z['kind']]: d.polygon(T(z['shape']), fill=COL[z['kind']], outline=(0, 0, 0))
    for k, v in w['islands'].items(): d.text(((v['box'][0] + v['box'][2]) / 2 / D, v['box'][3] / D + 78), '%s %d:%02d' % (k.upper(), v['walk_across_s'] // 60, v['walk_across_s'] % 60), font=F(17), fill=(255, 255, 255), anchor='mt', stroke_width=3, stroke_fill=(0, 0, 0))
    d.rectangle((0, 0, im.size[0], 66), fill=(0, 0, 0)); d.text((12, 6), title, font=F(26), fill=(255, 255, 255)); d.text((12, 40), sub, font=F(16), fill=(200, 200, 200))
    d.rectangle((0, 70, w['size'][0] / D, w['size'][1] / D + 70), outline=(255, 255, 255))
    d.line([(20, im.size[1] - 24), (20 + 1000 / D, im.size[1] - 24)], fill=(255, 255, 255), width=4); d.text((28 + 1000 / D, im.size[1] - 34), '1,000 tiles = 2:43 walk', font=F(15), fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    return im
a = whole(world, 'BEFORE: true size', 'One tile is one metre. World %s x %s tiles. Time is the walk across.' % tuple(f'{v:,}' for v in world['size']))
b = whole(game, 'AFTER: game size', 'World %s x %s tiles (white box). Same ruler as the left picture.' % tuple(f'{v:,}' for v in game['size']))
both = Image.new('RGB', (a.size[0] * 2 + 10, a.size[1]), (255, 255, 255)); both.paste(a, (0, 0)); both.paste(b, (a.size[0] + 10, 0)); both.save(os.path.join(out, 'before_after.png'))

# ---- each island ----
for k, r in R.items():
    P = max(1, round(1500 / max(r['W'], r['H']))); land, h = r['land'], r['h']
    gy, gx = np.gradient(h); shade = np.clip(1 + (gx + gy) * 0.9, 0.55, 1.35)                       # light from the top left
    rgb = np.zeros(land.shape + (3,), float); rgb[:] = SEA; rgb[(~land) & (r['dout'] < 10)] = (60, 130, 170)
    hi = np.clip(h / max(h.max(), 1), 0, 1)[..., None]
    rgb[land] = ((np.array(GRASS) * (1 - hi) + np.array((170, 160, 110)) * hi) * shade[..., None])[land]; rgb[land & (r['din'] < 4)] = SAND
    im = Image.fromarray(rgb.clip(0, 255).astype('uint8')).resize((r['W'] * P, r['H'] * P), 0).convert('RGBA'); ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    T = lambda p: [((x - r['ox']) * P, (y - r['oy']) * P) for x, y in p]
    zs = [z for z in game['zones'] if z['island'] == k]
    for z in sorted(zs, key=lambda z: -z['tiles']):
        c = COL[z['kind']]
        if c: d.polygon(T(z['shape']), fill=c + (95,), outline=c + (255,), width=2)
        else: d.line(T(z['shape']) + T(z['shape'][:1]), fill=(255, 40, 40, 255), width=2)
    im = Image.alpha_composite(im, ov); d = ImageDraw.Draw(im)
    for t in game['trails']:
        if t['island'] != k: continue
        pts = T(t['points'])
        if t['real']: d.line(pts, fill=(0, 0, 0), width=4); d.line(pts, fill=(255, 255, 255), width=2)
        else: d.line(pts, fill=(0, 0, 0), width=5); d.line(pts, fill=(255, 0, 220), width=3)
    for t in game['things']:
        if t['island'] != k: continue
        x, y = T([t['at']])[0]; d.rectangle((x - 5, y - 5, x + 5, y + 5), fill=(255, 0, 220), outline=(0, 0, 0))
    px, py = T([game['islands'][k]['peak']['tile']])[0]; d.polygon([(px, py - 9), (px - 8, py + 6), (px + 8, py + 6)], fill=(255, 255, 255), outline=(0, 0, 0))
    for n, z in enumerate(sorted(zs, key=lambda z: z['box'][1])):
        x, y = T([((z['box'][0] + z['box'][2]) / 2, (z['box'][1] + z['box'][3]) / 2)])[0]
        d.text((x, y), z['id'].replace(k + '_', '').replace('_', ' '), font=F(13), fill=(255, 255, 255), anchor='mm', stroke_width=3, stroke_fill=(0, 0, 0))
    v = game['islands'][k]; top = Image.new('RGBA', (max(im.size[0], 900), im.size[1] + 84), (0, 0, 0, 255)); top.paste(im, (0, 84)); d = ImageDraw.Draw(top)
    d.text((10, 6), '%s at game scale: size %.2f, hills %.2f' % (k.upper(), v['size_setting'], v['hills_setting']), font=F(24), fill=(255, 255, 255))
    d.text((10, 38), '%d x %d tiles. Walk across %d:%02d (real %d:%02d). Top %.0f tiles = %d steps (real %d m).' % (*v['size'], v['walk_across_s'] // 60, v['walk_across_s'] % 60, v['real_walk_across_s'] // 60, v['real_walk_across_s'] % 60, v['peak']['h'], v['peak']['h'] * 2, v['peak_real_m']), font=F(15), fill=(220, 220, 220))
    d.text((10, 60), 'White line: real trail.  Pink line: our trail.  Pink square: a thing we placed.  White triangle: the top.  Red line: fence.', font=F(13), fill=(255, 160, 240))
    d.line([(14, top.size[1] - 16), (14 + 100 * P, top.size[1] - 16)], fill=(255, 255, 255), width=4); d.text((22 + 100 * P, top.size[1] - 26), '100 tiles = 16 s walk', font=F(14), fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    top.convert('RGB').save(os.path.join(out, 'game_%s.png' % k)); print(k, top.size)
print('pictures in', out)
