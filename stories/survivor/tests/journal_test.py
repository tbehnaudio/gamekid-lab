"""The journal as a book (2026-12-13, built 18:51), and before it the journal (Tom, 2026-12-11: "Yes, simple journal would be good"; "the journal is open to the host and the crew ... also viewable to
anyone who looks in your backpack"; "the journal would not be something that could be stolen"). In the backpack, after the things; pages to
write on; the key's two sheets at the back, with what pays and what things cost and nothing else."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/"; fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(2600)
spot = ev("""() => { const P = G.player, t = G.map.t, ok = (x, y) => t[y] && 'sgp'.includes(t[y][x]);
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = P.tx + dx, y = P.ty + dy; if (ok(x, y) && ok(x, y - 1) && ok(x, y + 1)) { const w = G.ISLAND.where(G.mapId, x, y); return [w.x, w.y]; } } return null; }""")
ev("([x, y]) => { G.ISLAND.go({ x, y }, 'TEST'); }", spot); pg.wait_for_timeout(700)
stored = lambda: ev("() => JSON.parse(localStorage.getItem('survivor-crew-v1'))")
items = lambda: ev("() => G.listUI ? (G.listUI.items || G.listUI.list || []).map(t => String(t.label || t)) : null")
J = "G.survivorJournal"
_press = pg.keyboard.press
def press(k): _press(k); pg.wait_for_timeout(240)
pg.keyboard.press = press

F = lambda js: ev("() => { const f = G.S.flags; " + js + " }")
# pages from before come in once
F("f.diary = ['Old page.', '', '', '']; f.notes = ['A note kept.']; delete f.book;")
ev("() => G.survivorJournal.written()")
pages = ev("() => G.survivorBookPages()")
check("pages from before come into the book", [p["text"] for p in pages][:2] == ["Old page.", "A note kept."] and F("return f.diary === undefined && f.notes === undefined"), pages)
ev("() => G.survivorJournal.add({ text: 'Vote Lee tonight.' })")
last = ev("() => G.survivorBookPages().slice(-1)[0]")
import re
check("a page is stamped with who and the island day and time", re.match(r"^DAY \d+, \d{1,2}:\d\d (AM|PM)$", last["when"]) is not None and last["by"] != "", last)
# open the book
ev("() => G.runScript(() => G.survivorJournal.open())"); pg.wait_for_timeout(500)
v = ev("() => { const b = G.survivorBook(); return b && { i: b.i, kind: b.l.kind, text: b.l.text, cue: b.cue }; }")
check("it opens on the newest page", v and v["kind"] == "page" and v["text"] == "Vote Lee tonight." and "TEAR OUT" in v["cue"], v)
pg.screenshot(path=o + "journal_book.png")
press("ArrowLeft"); pg.wait_for_timeout(200)
check("left turns back a page", ev("() => G.survivorBook().i") == v["i"] - 1)
press("ArrowRight"); press("ArrowRight"); pg.wait_for_timeout(200)
check("right turns on: the blank page", ev("() => G.survivorBook().l.kind") == "blank")
press("ArrowLeft"); pg.wait_for_timeout(200)
n0 = len(ev("() => G.survivorBookPages()"))
pg.keyboard.down("q"); pg.wait_for_timeout(600); pg.keyboard.up("q"); pg.wait_for_timeout(400)
check("hold A2 tears the page out, into the hand", ev("() => !G.survivorBook()") and F("return f.hand") == "note" and len(ev("() => G.survivorBookPages()")) == n0 - 1, F("return [f.hand, f.handNote]"))
# set down, read, take back
_press("q"); pg.wait_for_timeout(900)
lying = F("return !f.hand")
check("a tap of A2 sets the note down", lying)
_press("z"); pg.wait_for_timeout(700)
r = ev("() => { const b = G.survivorBook(); return b && b.l.one && b.l.text; }")
check("A on a note lying there reads it, full screen", r == "Vote Lee tonight.", r)
pg.screenshot(path=o + "journal_read.png")
_press("x"); pg.wait_for_timeout(500)
_press("q"); pg.wait_for_timeout(700)
check("A2 takes your own note back", F("return f.hand") == "note")
pg.keyboard.down("q"); pg.wait_for_timeout(700); pg.keyboard.up("q"); pg.wait_for_timeout(500)
check("hold A2 files the note back into the book", F("return !f.hand") and len(ev("() => G.survivorBookPages()")) == n0, F("return f.hand"))
check("no errors", not errs, errs)
print("RESULT", "PASS" if not fails else "FAIL " + ", ".join(fails))
