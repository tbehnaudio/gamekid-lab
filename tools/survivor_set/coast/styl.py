"""A STYLIZED coast (Tom, 2026-12-11, 21:44: "reduce it to about what it was before, but respecting the shape. Using creative liberty").
The band stays about as narrow as today's, but its width follows the real reef: MIN tiles where the real reef is a thin fringe, MAX where it is
widest. Where the real shore has a lagoon inside the reef (Mana's South Beach) the band is reef, lagoon, reef. Close views, one tile at a time."""
import json, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from playwright.sync_api import sync_playwright
G = json.load(open('/home/claude/gamekid-lab/stories/survivor/set_game.json'))
MIN, MAX, FULL = 4, 7, 500           # tiles at the thinnest, tiles at the widest, and the real width (m) that earns the widest  (C)
WIN = 130
VIEWS = [('tavua', 'tavua_se_camp', 'TAVUA SOUTH-EAST CAMP'), ('tavua', 'tavua_ne_camp', 'TAVUA NORTH-EAST CAMP'), ('tavua', 'tavua_s_camp', 'TAVUA SOUTH CAMP'), ('monuriki', 'monuriki_camp', 'MONURIKI CAMP'),
         ('monu', 'monu_sw_camp', 'MONU SOUTH-WEST CAMP'), ('mana', 'mana_beach', 'MANA CHALLENGE BEACH'), ('mana', 'mana_north', 'MANA NORTH POINT'), ('yadua', 'yadua_spit', 'YADUA SAND TRIANGLE')]
COL = {'p': (150, 110, 70), '#': (86, 130, 74), 's': (232, 214, 160), 'w': (214, 232, 214), 'L': (112, 208, 198), 'R': (232, 140, 120), 'K': (240, 248, 250), 'G': (58, 128, 172), 'W': (24, 52, 110)}
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20); small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
rows = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"]); pg = b.new_page(); pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(4000)
    for isl, zid, title in VIEWS:
        z = [q for q in G['zones'] if q['id'] == zid][0]; fr = G['islands'][isl]['frame']; S = fr['size']; bc = fr['base_centre']; gc = fr['game_centre']
        cx = (z['box'][0] + z['box'][2]) / 2; cy = (z['box'][1] + z['box'][3]) / 2
        # slide the window toward the sea: find the nearest deep water from the zone's middle
        best = pg.evaluate("([x,y]) => { for (let r = 2; r < 200; r += 2) for (let a = 0; a < 32; a++) { const px = Math.round(x + Math.cos(a / 32 * 6.283) * r), py = Math.round(y + Math.sin(a / 32 * 6.283) * r); if (G.islandGround(px, py) === 'W') return [px, py]; } return [x, y]; }", [cx, cy])
        shore = pg.evaluate("([x,y,bx,by]) => { const n = Math.hypot(bx - x, by - y) || 1; for (let i = 0; i <= n; i++) { const px = Math.round(x + (bx - x) * i / n), py = Math.round(y + (by - y) * i / n); const t = G.islandGround(px, py); if ('WKLRw'.includes(t) || t[0] === 'v') return [px, py]; } return [bx, by]; }", [cx, cy, best[0], best[1]])
        x0 = int(shore[0] - WIN / 2); y0 = int(shore[1] - WIN / 2)
        got = pg.evaluate("([x0,y0,n]) => { const o = []; for (let y = 0; y < n; y++) { let r = ''; for (let x = 0; x < n; x++) { const t = G.islandGround(x0 + x, y0 + y); r += 'WKLRw'.includes(t) ? t : t[0] === 'v' ? 'w' : (t === 's' || t === 'S') ? 's' : t === 'p' ? 'p' : '#'; } o.push(r); } return o; }", [x0, y0, WIN])
        A = np.array([list(r) for r in got]); pier = A == 'p'; land = np.isin(A, ['#', 's']); water = ~land
        real = np.load('out/real_%s.npz' % isl); cls = real['cls']; rx0, ry0 = real['box'][0], real['box'][1]
        d_deep = ndi.distance_transform_edt(cls != 0) * 4; d_deep_or_lag = ndi.distance_transform_edt((cls != 0) & (cls != 2)) * 4
        d, idx = ndi.distance_transform_edt(water, return_indices=True); ny, nx = idx
        bx = (x0 + nx + 0.5 - gc[0]) / S + bc[0]; by = (y0 + ny + 0.5 - gc[1]) / S + bc[1]; ci = np.clip(((bx - rx0) / 4).astype(int), 0, cls.shape[1] - 1); cj = np.clip(((by - ry0) / 4).astype(int), 0, cls.shape[0] - 1)
        wr = d_deep[cj, ci]; lag = (d_deep_or_lag[cj, ci] < wr - 40)                         # the real width of reef off the nearest shore; and whether a lagoon lies inside it
        w = MIN + (MAX - MIN) * np.minimum(1, wr / FULL) ** 0.7; w = ndi.gaussian_filter(w, 5); lagf = ndi.gaussian_filter(lag.astype(float), 5) > 0.5
        sway = ndi.gaussian_filter(np.random.RandomState(7).rand(WIN, WIN), 4); sway = (sway - sway.mean()) / sway.std() * 0.8     # a little wander, so no edge is ruled
        B = np.full(A.shape, 'W'); reef = water & (d <= w + sway); B[reef] = 'L'
        B[reef & lagf & (d > 2.2) & (d <= w + sway - 1.8)] = 'G'
        B[reef & (d > w + sway - 1.2) & (np.random.RandomState(3).rand(WIN, WIN) > 0.45)] = 'K'   # breakers on the outer edge
        B[(B == 'L') & (d > 2.5) & (ndi.gaussian_filter(np.random.RandomState(5).rand(WIN, WIN), 1.2) > 0.56)] = 'R'   # coral in patches, as now
        B[A == 'w'] = 'w'; B[A == '#'] = '#'; B[A == 's'] = 's'; B[pier] = 'p'
        near = water & ~pier & ndi.binary_dilation(land) & (np.hypot(np.mgrid[0:WIN, 0:WIN][1] - WIN / 2, np.mgrid[0:WIN, 0:WIN][0] - WIN / 2) < 45)
        if near.sum() < 5: near = water & ~pier & ndi.binary_dilation(land)
        def mid(M):
            dd = ndi.distance_transform_edt(~np.isin(M, ['W'])); dl = ndi.distance_transform_edt(~np.isin(M, ['W', 'G'])); return float(np.median(dd[near])), float(np.median(dl[near]))
        A2 = A.copy(); A2[pier] = 'L' if False else A2[pier]
        n1, _ = mid(np.where(pier, 'X', A)); n2, n2l = mid(np.where(pier, 'X', B)); wm = float(np.median(wr[near]))
        rows.append((title, round(wm), round(n1), round(n2), round(n2l)))
        def paint(M, head):
            im = np.zeros((WIN, WIN, 3), np.uint8)
            for ch, col in COL.items(): im[M == ch] = col
            im = Image.fromarray(im).resize((386, 386), Image.NEAREST); dr = ImageDraw.Draw(im); k = 386 / WIN; dr.rectangle([193 - 6.66 * k, 193 - 4.63 * k, 193 + 6.66 * k, 193 + 4.63 * k], outline=(255, 235, 90), width=2)   # what the player's screen shows, standing at the water's edge (213 by 148 dots, 16 to a tile)
            dr.rectangle([0, 0, 386, 26], fill=(20, 20, 24)); dr.text((8, 3), head, font=small, fill=(255, 255, 255)); return im
        sheet = Image.new('RGB', (780, 386 + 34 + 40), (20, 20, 24)); dr = ImageDraw.Draw(sheet); dr.text((10, 6), title, font=font, fill=(255, 255, 255)); sub = 'real reef here: %d m' % round(wm); dr.text((770 - dr.textlength(sub, font=small), 8), sub, font=small, fill=(200, 200, 210))
        sheet.paste(paint(A, 'NOW: deep at %d tiles' % round(n1)), (0, 34)); sheet.paste(paint(B, 'STYLIZED: deep at %d tiles' % round(n2) + (' (lagoon at %d)' % round(n2l) if n2l < n2 - 1 else '')), (394, 34))
        xx = 10; yy = 386 + 34 + 10
        for name, ch in [('sand', 's'), ('reef flat', 'L'), ('coral', 'R'), ('lagoon', 'G'), ('breakers', 'K'), ('deep', 'W')]:
            dr.rectangle([xx, yy, xx + 18, yy + 18], fill=COL[ch], outline=(255, 255, 255)); dr.text((xx + 24, yy - 1), name, font=small, fill=(230, 230, 235)); xx += 36 + dr.textlength(name, font=small)
        dr.rectangle([xx, yy, xx + 24, yy + 18], outline=(255, 235, 90), width=2); dr.text((xx + 30, yy - 1), 'your screen', font=small, fill=(230, 230, 235))
        sheet.save('out/styl_%s.png' % zid); print(title, 'real', round(wm), 'm; now', round(n1), '; stylized', round(n2), '; to lagoon', round(n2l), flush=True)
    b.close()
json.dump(rows, open('out/styl_table.json', 'w'))
ims = [Image.open('out/styl_%s.png' % v[1]) for v in VIEWS]; s = Image.new('RGB', (780, sum(i.height for i in ims) + 8 * len(ims)), (0, 0, 0)); y = 0
for i in ims: s.paste(i, (0, y)); y += i.height + 8
s.save('out/styl_all.png'); print(s.size)
