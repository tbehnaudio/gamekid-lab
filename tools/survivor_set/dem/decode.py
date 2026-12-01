"""Read the height grids out of the pictures taken in the browser (one grey level = one metre; a cell is 4 screen dots)."""
import numpy as np, json
from PIL import Image
GRID = {'mana': (7776, 10104, 10464, 11592), 'tavua': (6648, 3264, 8544, 5304), 'yanuya': (3024, 696, 5136, 2760), 'monuriki': (984, 3168, 2208, 3864), 'monu': (1656, 1368, 2832, 2760), 'yadua': (11136, 5208, 11592, 5808)}
C = 12; S = 800 / 1024; P = 4; out = {}
for k, (x0, y0, x1, y1) in GRID.items():
    im = np.asarray(Image.open('shot_%s.png' % k).convert('RGB')).astype(int)
    assert (im[..., 0] == im[..., 1]).all() and (im[..., 0] == im[..., 2]).all(), 'colour shifted'
    w, h = (x1 - x0) // C, (y1 - y0) // C; g = np.zeros((h, w), int)
    for j in range(h):
        for i in range(w): g[j, i] = im[int((j * P + P / 2) * S), int((i * P + P / 2) * S), 0]
    out[k] = dict(x0=x0, y0=y0, cell=C, w=w, h=h, grid=g.tolist())
    j, i = np.unravel_index(g.argmax(), g.shape); tx, ty = x0 + i * C + 6, y0 + j * C + 6
    print(f"{k:9s} {w:3d} x {h:3d} cells  max {g.max():3d} m at tile ({tx},{ty}) = {177.02 + tx / 106100:.5f} E {17.578 + ty / 110600:.5f} S")
json.dump(out, open('dem_raw.json', 'w'))
