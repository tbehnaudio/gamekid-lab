"""Measure what each camp has within a tribe's reach (36 tiles of its beach): palms, firewood trees, bamboo, live grub rocks."""
import sys, json; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
pg.wait_for_timeout(3000)
R = int(sys.argv[1]) if len(sys.argv) > 1 else 36
out = ev("""(R) => { const camps = ['TAVUA NE CAMP', 'TAVUA SE CAMP', 'MONURIKI CAMP', 'TAVUA SOUTH CAMP', 'MONU SW CAMP']; const res = {};
  camps.forEach(n => { const b = G.islandBeach(n); if (!b) { res[n] = null; return; } const c = { palms: 0, trees: 0, bamboo: 0, plain: 0, sea: 0 };
    for (let y = b.y - R; y <= b.y + R; y++) for (let x = b.x - R; x <= b.x + R; x++) { const t = G.islandGround(x, y); if (t === 'P' || t === 'Pg') c.palms++; else if (t === 't' || t === 'D') c.trees++; else if (t === 'm') c.bamboo++; else if (t === 's' || t === 'g' || t === 'p') c.plain++; else if ('wvLW'.includes(t)) c.sea++; }
    const camp = G.survivorCampOf(b.x, b.y); c.camp = camp; c.rocks = camp ? G.survivorLiveRocks(camp).filter(q => { const a = q.split(',').map(Number); return Math.max(Math.abs(a[0] - b.x), Math.abs(a[1] - b.y)) <= R; }).length : 0; c.at = [b.x, b.y]; res[n] = c; });
  return res; }""", R)
for k, v in out.items(): print(k.ljust(18), json.dumps(v))
