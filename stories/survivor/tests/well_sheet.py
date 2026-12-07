"""Draw each camp's ground, its bounds and its well trail. usage: well_sheet.py out.png"""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1300, "height": 900}); pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(3500)
    info = pg.evaluate("""() => { const S = 2, set = G.SURVIVOR_SET || G.islandSet && G.islandSet(), camps = ['TAVUA NE CAMP', 'TAVUA SE CAMP', 'TAVUA SOUTH CAMP', 'MONURIKI CAMP', 'MONU SW CAMP'].filter(n => G.islandBeach(n));
      const names = camps.length ? camps : []; const out = []; const c = document.createElement('canvas'); c.id = 'sheet'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#fff'; const R = 150; c.width = names.length * (R * 2 * S + 8); c.height = R * 2 * S; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      names.forEach((n, i) => { const bch = G.islandBeach(n), w = G.islandWell(n), mx = w ? Math.round((bch.x + w.x) / 2) : bch.x, my = w ? Math.round((bch.y + w.y) / 2) : bch.y;
        for (let dy = -R; dy < R; dy++) for (let dx = -R; dx < R; dx++) { const t = G.islandGround(mx + dx, my + dy), img = G.tiles[t] || G.tiles[String(t)[0]]; if (img) x.drawImage(img, i * (R * 2 * S + 8) + (dx + R) * S, (dy + R) * S, S, S);
          if (G.survivorCampOf && !G.survivorCampOf(mx + dx, my + dy)) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(i * (R * 2 * S + 8) + (dx + R) * S, (dy + R) * S, S, S); } }
        const px = (X, Y, col) => { x.fillStyle = col; x.fillRect(i * (R * 2 * S + 8) + (X - mx + R) * S - 3, (Y - my + R) * S - 3, S + 6, S + 6); };
        px(bch.x, bch.y, '#d6453d'); if (w) px(w.x, w.y, '#2866a8'); out.push([n, bch, w, w ? Math.round(Math.hypot(w.x - bch.x, w.y - bch.y)) : null]); });
      document.body.appendChild(c); return out; }""")
    print(info); pg.locator("#sheet").screenshot(path=sys.argv[1]); b.close()
