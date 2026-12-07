"""Render the torch art big, on grass and sand, for looking at. usage: torch_sheet.py out.png"""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 900, "height": 520}); pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(3000)
    pg.evaluate("""() => { const S = 10, keys = ['torch', 'torch_l', 'torch_x', 'ttorch', 'ttorch_l', 'torchstand'], c = document.createElement('canvas'); c.width = keys.length * 17 * S; c.height = 2 * 17 * S + 9 * S; c.id = 'sheet';
      c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;image-rendering:pixelated;background:#fff'; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      keys.forEach((k, i) => { ['g', 's'].forEach((gr, j) => { x.drawImage(G.tiles[gr], i * 17 * S, j * 17 * S, 16 * S, 16 * S); const m = G.makeCanvas(16, 16); G.ISLAND_ART[k](m.p); x.drawImage(m.c, i * 17 * S, j * 17 * S, 16 * S, 16 * S); });
        const it = G.items[k]; if (it && it.icon) { const m = G.makeCanvas(8, 8); it.icon(m.p); x.fillStyle = '#e6dcf5'; x.fillRect(i * 17 * S, 34 * S, 8 * S, 8 * S); x.drawImage(m.c, i * 17 * S, 34 * S, 8 * S, 8 * S); } });
      document.body.appendChild(c); }""")
    pg.locator("#sheet").screenshot(path=sys.argv[1]); b.close()
