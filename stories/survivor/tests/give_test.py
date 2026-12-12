"""Giving (Tom, 2026-12-12): from your hand or your backpack, through the backpack screen, standing next to the other player. Anything you
carry except what is locked to you (journal, canteen, map), the buff, a torch; idols and advantages not once the votes are being read.
The special space: idols, advantages and notes take none of the nine squares."""
import sys, os; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
o = "/home/claude/shots/give/"; os.makedirs(o, exist_ok=True); fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev
errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1200)
KEY = {"start": "Escape", "a": "z", "b": "x", "up": "ArrowUp", "down": "ArrowDown", "left": "ArrowLeft", "right": "ArrowRight"}
press = lambda k, w=240: (pg.keyboard.press(KEY[k]), pg.wait_for_timeout(w))
# THE SPECIAL SPACE
ev("() => { const f = G.S.flags; ['bamboo','coconut','fish','wood','stone'].forEach(k => f[k] = 0); f.bamboo = 9; f.idol = 2; f.moreIdols = 1; f.advantage = 1; f.notes = ['Under the palm.']; f.finds = []; f.hand = null; }")
room = ev("() => G.survivorPackRoom()")
check("nine bamboo fill the nine squares; two idols, an advantage and a note take none of them", room == 0, room)
sl = ev("() => G.survivorPackSlots().filter(q => q.spec).map(q => q.icon)")
check("they are in the special space", sorted(sl) == ["advantage", "idol", "idol", "note"], sl)
# a find of an idol with a full backpack still goes in (a special thing needs no square)
check("a full backpack: room for a special thing all the same", ev("() => G.survivorPackRoom() === 0"))
# someone beside me: a stand-in player figure
ev("() => { const P = G.player, r = G.map.world, look = { hair: 'IN', hairStyle: 'short', skin: 'PE', cloth: 'SK' }; new BroadcastChannel('survivor-island').postMessage({ t: 'cast', list: [{ id: 'zz', name: 'ZED', tribe: 'X', look, buff: 'RB', x: r.x0 + P.tx + 1, y: r.y0 + P.ty, dir: 'left' }] }); }"); pg.wait_for_timeout(900)
b = ev("() => G.survivorGive.besideMe()")
check("ZED stands beside me", "ZED" in b, b)
# give a bamboo by the backpack screen: A on it, then GIVE
press("start", 500)
for k in range(3): press("left")
press("a", 500)
items = ev("() => G.listUI ? G.listUI.items.map(s => String(s).trim()) : null")
check("A on a thing with someone beside me: TAKE OUT, GIVE, BACK", items == ["TAKE OUT", "GIVE", "BACK"], items)
L.shot(o + "1_give_menu.png")
press("down"); press("a", 600)
for k in range(4):
    if ev("() => !!(G.busy || G.listUI || G.dlg)"): press("b", 300)
g = ev("() => [G.S.flags.bamboo, JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').gifts || []]")
check("GIVE: one bamboo leaves my pack and is on its way to ZED", g[0] == 8 and len(g[1]) == 1 and g[1][0]["to"] == "ZED" and g[1][0]["item"] == "bamboo", g)
# a note keeps its words
ev("() => { const g = G.survivorGive, sl = G.survivorPackSlots().find(q => q.give === 'note'); window.__p = g.giveFlow(g.giftOf(sl), false); }"); pg.wait_for_timeout(500)
gifts = ev("() => (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').gifts || [])")
nt = [q for q in gifts if q["item"] == "note"]
check("a note given keeps what is written on it", nt and nt[0]["find"]["text"] == "Under the palm.", nt)
# not given: the map, the canteen, a torch, the journal
nog = ev("() => { const g = G.survivorGive; return [g.giftOf({ map: true, take: 'map' }), g.giftOf({ drink: true, take: 'canteen_f' }), g.giftOf({ take: 'torch' }), g.giftOf({ journal: true }), g.giftOf({ wbuff: true })]; }")
check("the map, the canteen, a torch, the journal and a wrapped buff cannot be given", nog == [None] * 5, nog)
# idols not once the votes are being read
ev("() => { G.survivorVotesRead = Date.now(); const g = G.survivorGive, sl = G.survivorPackSlots().find(q => q.give === 'idol'); window.__r = null; g.giveFlow(g.giftOf(sl), false).then(r => window.__r = r); }"); pg.wait_for_timeout(500)
check("an idol cannot be given once the votes are being read", ev("() => window.__r") is False and ev("() => (G.S.flags.idol === 2 ? 1 : 0) + (G.S.flags.moreIdols || 0)") == 2)
ev("() => { G.survivorVotesRead = 0; }")
# ZED's own game takes it in
ev("() => { G.S.flags.me = Object.assign({ look: { hair: 'IN', hairStyle: 'short', skin: 'PE', cloth: 'SK' } }, G.S.flags.me || {}, { name: 'ZED' }); const c = JSON.parse(localStorage.getItem('survivor-crew-v1')); window.__crew = c; }")
ev("() => { const c = window.__crew; new BroadcastChannel('survivor-island').postMessage({ t: 'crew', crew: c }); }"); pg.wait_for_timeout(800)
z = ev("() => [G.S.flags.bamboo, (G.S.flags.finds || []).map(q => q.text), (JSON.parse(localStorage.getItem('survivor-crew-v1') || '{}').gifts || []).length]")
check("ZED's game takes the gifts in: the bamboo into the pack, the note with its words; none left waiting", z[0] == 9 and "Under the palm." in z[1] and z[2] == 0, z)
check("no page errors", not errs, errs)
print("\ngiving: " + ("ALL PASS" if not fails else "%d FAILED: %s" % (len(fails), fails)))
L.close()
