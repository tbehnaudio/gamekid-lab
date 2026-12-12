import json, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
G = json.load(open('/home/claude/gamekid-lab/stories/survivor/set_game.json')); WALK = G['walk_tiles_s']
ZK = {'camp': 'camp', 'marooning': 'beach', 'twist': 'beach', 'arena': 'arena', 'jury': 'jury'}
COL = {'#': (86, 130, 74), 'w': (214, 232, 214), 'L': (112, 208, 198), 'R': (112, 208, 198), 'K': (112, 208, 198), 'G': (58, 128, 172), 'W': (24, 52, 110)}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
table = []
for k in ['mana', 'tavua', 'monuriki', 'monu', 'yanuya', 'yadua']:
    now = json.load(open('out/now_%s.json' % k)); x0, y0, x1, y1 = now['box']; st = now['step']; A = np.array([list(r) for r in now['rows']]); h, w = A.shape
    real = np.load('out/real_%s.npz' % k); cls = real['cls']; rx0, ry0, rx1, ry1 = real['box']; fr = G['islands'][k]['frame']; S = fr['size']; bc = fr['base_centre']; gc = fr['game_centre']
    gy, gx = np.mgrid[0:h, 0:w]; X = x0 + (gx + 0.5) * st; Y = y0 + (gy + 0.5) * st
    bx = (X - gc[0]) / S + bc[0]; by = (Y - gc[1]) / S + bc[1]; ci = ((bx - rx0) / 4).astype(int); cj = ((by - ry0) / 4).astype(int)
    ok = (ci >= 0) & (cj >= 0) & (ci < cls.shape[1]) & (cj < cls.shape[0]); rc = np.zeros((h, w), np.uint8); rc[ok] = cls[cj[ok], ci[ok]]
    land = A == '#'; B = np.full((h, w), 'W'); B[(rc == 1) | (rc == 3)] = 'L'; B[rc == 2] = 'G'; B[A == 'w'] = 'w'; B[land] = '#'
    # the game's own first band stays: nothing nearer the shore than today's lagoon turns deep
    B[(A != 'W') & (B == 'W')] = 'L'
    def deepdist(M, deep): return ndi.distance_transform_edt(~np.isin(M, deep)) * st
    dn = deepdist(A, ['W']); dp = deepdist(B, ['W']); dpl = deepdist(B, ['W', 'G'])
    shore = ~land & ndi.binary_dilation(land)
    for z in G['zones']:
        if z['island'] != k or z['kind'] not in ZK: continue
        if z['id'] in ('mana_pad_a', 'mana_pad_b', 'mana_pad_c', 'mana_field', 'mana_mountain', 'sandbank', 'mana_reef'): continue
        bxz = z['box']; m = 12; sel = shore & (X >= bxz[0] - m) & (X <= bxz[2] + m) & (Y >= bxz[1] - m) & (Y <= bxz[3] + m)
        if sel.sum() < 3: continue
        a, b, c = float(np.median(dn[sel])), float(np.median(dp[sel])), float(np.median(dpl[sel]))
        table.append(dict(island=k, zone=z['name'], kind=z['kind'], now_tiles=round(a), new_tiles=round(b), new_tiles_lagoon=round(c), now_m=round(a / S), new_m=round(b / S), new_swim_s=round(b / WALK), cx=(bxz[0] + bxz[2]) / 2, cy=(bxz[1] + bxz[3]) / 2))
    # crop to what matters: land and proposed reef, with a margin
    use = (B != 'W') | (A != 'W'); ys, xs = np.where(use); pad = 12; c0, c1, r0, r1 = max(0, xs.min() - pad), min(w, xs.max() + pad), max(0, ys.min() - pad), min(h, ys.max() + pad)
    def paint(M, title, sub):
        im = np.zeros((h, w, 3), np.uint8)
        for ch, col in COL.items(): im[M == ch] = col
        im = Image.fromarray(im[r0:r1, c0:c1]); sc = 780 / im.width; im = im.resize((780, int(im.height * sc)), Image.NEAREST); d = ImageDraw.Draw(im)
        for t in table:
            if t['island'] != k: continue
            px = ((t['cx'] - x0) / st - c0) * sc; py = ((t['cy'] - y0) / st - r0) * sc; d.ellipse([px - 7, py - 7, px + 7, py + 7], fill=(255, 210, 60) if t['kind'] == 'camp' else (255, 255, 255), outline=(0, 0, 0), width=2)
        d.rectangle([0, 0, 780, 34], fill=(20, 20, 24)); d.text((10, 5), title, font=font, fill=(255, 255, 255)); d.text((770 - d.textlength(sub, font=small), 8), sub, font=small, fill=(200, 200, 210)); return im
    a_area = lambda M, chs: np.isin(M, chs).sum()
    p1 = paint(A, k.upper() + ': NOW', 'shallow water %d%% of the land' % round(100 * a_area(A, ['w', 'L', 'R', 'K']) / land.sum()))
    p2 = paint(B, k.upper() + ': REAL REEF', 'shallow water %d%% of the land' % round(100 * a_area(B, ['w', 'L', 'G']) / land.sum()))
    leg = Image.new('RGB', (780, 44), (20, 20, 24)); d = ImageDraw.Draw(leg); xx = 10
    for name, ch in [('land', '#'), ('reef flat', 'L'), ('lagoon', 'G'), ('deep', 'W')]:
        d.rectangle([xx, 12, xx + 20, 32], fill=COL[ch], outline=(255, 255, 255)); d.text((xx + 26, 11), name, font=small, fill=(230, 230, 235)); xx += 46 + d.textlength(name, font=small)
    d.ellipse([xx, 14, xx + 16, 30], fill=(255, 210, 60), outline=(0, 0, 0)); d.text((xx + 22, 11), 'camp', font=small, fill=(230, 230, 235)); xx += 80; d.ellipse([xx, 14, xx + 16, 30], fill=(255, 255, 255), outline=(0, 0, 0)); d.text((xx + 22, 11), 'beach', font=small, fill=(230, 230, 235))
    sheet = Image.new('RGB', (780, p1.height + p2.height + 44 + 8), (20, 20, 24)); sheet.paste(p1, (0, 0)); sheet.paste(p2, (0, p1.height + 8)); sheet.paste(leg, (0, p1.height + p2.height + 8)); sheet.save('out/coast_%s.png' % k)
    print(k, sheet.size, 'shallow now %d%% of land, real %d%%' % (round(100 * a_area(A, ['w', 'L', 'R', 'K']) / land.sum()), round(100 * a_area(B, ['w', 'L', 'G']) / land.sum())))
json.dump(table, open('out/table.json', 'w'), indent=1)
print('%-9s %-44s %5s %5s %6s %6s %5s' % ('island', 'place', 'now t', 'new t', 'now m', 'real m', 'swim s'))
for t in table: print('%-9s %-44s %5d %5d %6d %6d %5d   (lagoon counts as deep: %d)' % (t['island'], t['zone'][:44], t['now_tiles'], t['new_tiles'], t['now_m'], t['new_m'], t['new_swim_s'], t['new_tiles_lagoon']))
