"""The journal (Tom, 2026-12-11: "Yes, simple journal would be good"; "the journal is open to the host and the crew ... also viewable to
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
# in the backpack
ev("() => { const f = G.S.flags; f.coconut = 2; }"); pg.keyboard.press("Escape"); pg.wait_for_timeout(700)
sl = ev("() => { const q = G.survivorPackView && G.survivorPackView(); return null; }")
slots = ev("() => G.survivorPackSlots().map(q => q.name)")
check("the journal is in the backpack, after the things", slots[-1] == "JOURNAL" and slots[:2] == ["COCONUT", "COCONUT"], slots)
ev("() => { const f = G.S.flags; f.coconut = 9; }"); pg.wait_for_timeout(300)
check("it takes none of the nine squares: nine things and the journal", ev("() => G.survivorPackSlots().length") == 10 and ev("() => G.survivorPackRoom()") == 0)
ev("() => { const f = G.S.flags; f.coconut = 2; }"); pg.wait_for_timeout(300)
pg.keyboard.press("ArrowRight"); pg.keyboard.press("ArrowRight"); pg.wait_for_timeout(300); L.shot(o + "journal_1_pack.png")
pg.keyboard.press("z"); pg.wait_for_timeout(600)
it = items(); check("A opens it: four pages, then the two sheets", bool(it) and len(it) == 7 and it[4:] == ["WHAT PAYS", "WHAT THINGS COST", "BACK"], it); L.shot(o + "journal_2_list.png")
# write a page
pg.keyboard.press("z"); pg.wait_for_timeout(600)
check("a page opens a box to type in", ev("() => !!document.getElementById('jtext')")); 
pg.fill("#jtext", "Sam and Lee are tight.\nIdol clue: the big rock."); pg.wait_for_timeout(200); L.shot(o + "journal_3_write.png")
moved = ev("() => { const P = G.player; return [P.tx, P.ty]; }"); pg.focus("#jtext"); pg.keyboard.press("ArrowLeft"); pg.keyboard.press("z"); pg.wait_for_timeout(300)
check("typing does not press the game's buttons", ev("() => document.getElementById('jtext').value.includes('z') && !G.listUI && !G.panelUI && !G.input.pop()") and ev("() => { const P = G.player; return [P.tx, P.ty]; }") == moved)
pg.fill("#jtext", "Sam and Lee are tight.\nIdol clue: the big rock."); pg.click("#jdone"); pg.wait_for_timeout(600)
check("DONE keeps it", ev("() => G.S.flags.diary[0]") == "Sam and Lee are tight.\nIdol clue: the big rock." and not ev("() => !!document.getElementById('jwrite')"), ev("() => G.S.flags.diary"))
it = items(); check("the page's row shows how it starts", bool(it) and it[0].startswith("1 SAM AND LEE"), it)
long = "a" * 400; pg.keyboard.press("ArrowDown"); pg.keyboard.press("z"); pg.wait_for_timeout(500); ev("(t) => { document.getElementById('jtext').value = t; }", long); pg.click("#jdone"); pg.wait_for_timeout(500)
check("a page holds 240 letters, no more", len(ev("() => G.S.flags.diary[1]")) == 240)
ev("() => { G.S.flags.diary[1] = ''; }")
# the sheets
for k in range(3): pg.keyboard.press("ArrowDown")
pg.wait_for_timeout(200); pg.keyboard.press("z"); pg.wait_for_timeout(600)
ui = ev("() => G.panelUI ? { title: G.panelUI.title, lines: G.panelUI.lines } : null"); L.shot(o + "journal_4_pays.png")
pays = ev("() => %s.pays()" % J); T = ev("() => window.SURVIVOR_CATALOG.TUNE")
check("WHAT PAYS opens", bool(ui) and ui["title"] == "WHAT PAYS", ui)
check("its numbers are the catalogue's (fish %s, roof %s, bench %s)" % (T["doer"]["fish"], T["sleep"]["roof"], T["sleep"]["pair"]), ("Fish: %g" % T["doer"]["fish"]) in pays and ("Asleep, roof: %g" % T["sleep"]["roof"]) in pays and ("Bench, two: %g" % T["sleep"]["pair"]) in pays, pays)
ev("() => { window.SURVIVOR_CATALOG.TUNE.doer.fish = 7; }"); p7 = ev("() => %s.pays()" % J); check("change a dial and the sheet follows, and the line moves to its new place", "Fish: 7" in p7 and p7.index("Fish: 7") < p7.index("Snail:"));
hr = pays.split("POINTS EACH")[0]; check("WHAT PAYS: biggest first (Tom, 19:48)", hr.index("Belly green") < hr.index("Belly full") < hr.index("Belly low") < hr.index("Asleep, roof") < hr.index("Asleep, mat") < hr.index("Woven pillow"), hr); ev("(v) => { window.SURVIVOR_CATALOG.TUNE.doer.fish = v; }", T["doer"]["fish"])
pg.keyboard.press("x"); pg.wait_for_timeout(400); pg.keyboard.press("ArrowDown"); pg.keyboard.press("z"); pg.wait_for_timeout(600); L.shot(o + "journal_5_costs.png")
costs = ev("() => %s.costs()" % J); B = ev("() => window.SURVIVOR_CATALOG.BUILDS")
check("WHAT THINGS COST: cheapest first (Tom, 19:48)", costs.index("Trail torch") < costs.index("Chair") < costs.index("Bench") < costs.index("Table") < costs.index("Raft") < costs.index("Shelter roof"), costs[:200])
check("WHAT THINGS COST lists every build with its price", all((b["name"].capitalize() in costs) for b in B.values()) and "60 bamboo" in costs and "Sleeping mat" in costs, costs[:300])
both = (pays + costs).lower()
bad = [w for w in ["look", "steal", "stolen", "take a", "inside", "room", "dive", "under the water", "set down", "idol"] if w in both]
check("the key says what pays and what things cost, and nothing else (no word of %s)" % "looking in, taking, the room, the water", not bad, bad)
check("the guide no longer says a backpack can be looked into", "look inside" not in ev("() => G.JOURNAL.map(j => j.text).join(' ')").lower())
for k in range(4):
    if ev("() => !!G.panelUI || !!G.dlg || !!G.listUI"): pg.keyboard.press("x"); pg.wait_for_timeout(350)
pg.keyboard.press("x"); pg.wait_for_timeout(400)
# it cannot leave the backpack
check("there is no way to take it out: it is not a thing to hold or lay", ev("() => { const s = G.survivorPackSlots().find(q => q.journal); return !s.take && !s.eat; }") and not ev("() => (G.S.flags.journal || 0) > 0"))
# the host and crew read it
pg.wait_for_timeout(1200); pres = ev("() => JSON.parse(localStorage.getItem('survivor-presence') || '{}')")
check("the host's page is sent the pages", (pres.get("diary") or [""])[0].startswith("Sam and Lee"), pres.get("diary"))
# anyone who looks in the backpack reads it
ev("() => { const f = G.S.flags; f.packAt = G.ISLAND.where(G.mapId, G.player.tx, G.player.ty + 1); G.syncIsland(); G.player.dir = 'down'; }"); pg.wait_for_timeout(1500)
mine = (stored().get("packs") or {}); me = list(mine.keys())
check("set down: what is in it, as others see it, has the journal's words", len(me) == 1 and "JOURNAL" in mine[me[0]]["inside"] and "Idol clue: the big rock." in mine[me[0]]["inside"], mine)
ev("() => { const f = G.S.flags; f.packAt = null; G.syncIsland(); }"); pg.wait_for_timeout(600)
ev("([x, y]) => { const c = JSON.parse(localStorage.getItem('survivor-crew-v1') || '{\"things\":[]}'); c.packs = { SAM: { map: 'world', x, y: y - 1, inside: 'Coconuts: 2\\n\\nJOURNAL\\nPage 1\\nVote Lee tonight.' } }; localStorage.setItem('survivor-crew-v1', JSON.stringify(c)); new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }", spot); pg.wait_for_timeout(900)
ev("() => { G.player.dir = 'up'; }"); pg.wait_for_timeout(300); pg.keyboard.press("z"); pg.wait_for_timeout(700)
ui = ev("() => G.panelUI ? { title: G.panelUI.title, lines: G.panelUI.lines } : null"); L.shot(o + "journal_6_theirs.png")
check("SAM's backpack, looked into: the journal is read with the rest", bool(ui) and ui["title"] == "SAM'S BACKPACK" and any("Vote Lee tonight." in l for l in ui["lines"]), ui)
check("no page errors", not errs, errs)
print("\nthe journal: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
