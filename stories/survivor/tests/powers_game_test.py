"""The prompt on a player's screen (2026-12-14, 16:00): play it or not, on whom; a play goes to the host; spent, it leaves the backpack."""
import sys; sys.path.insert(0, "/home/claude/tools")
from lab import Lab
fails = []
def check(name, ok, d=""):
    print(("PASS  " if ok else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not ok: fails.append(name)
L = Lab("survivor.html", phone=True); pg = L.pg; ev = L.ev; errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
ev("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2500)
for i in range(60):
    if ev("() => G.state.scene === 'world' && !G.busy && !G.dlg && !G.listUI && G.map && !!G.map.world"): break
    pg.keyboard.press("z"); pg.wait_for_timeout(220)
pg.wait_for_timeout(1000)
ev("() => { G.S.flags.finds = [{ item: 'advantage', name: 'Steal a vote', text: '', pw: { eff: 'steal', when: 'before', until: 'f5' } }]; window._got = []; const c = new BroadcastChannel('survivor-island'); c.onmessage = e => { if (e.data && e.data.t === 'power') window._got.push(e.data); }; window._c = c; }")
ev("() => window._c.postMessage({ t: 'host', cmd: 'power', by: 'YOU', win: 'before', list: [{ name: 'STEAL A VOTE', eff: 'steal', target: true }], names: ['LEE', 'MAYA'] })")
pg.wait_for_timeout(800)
for k in ["z", "z"]: pg.keyboard.press(k); pg.wait_for_timeout(400)
L.shot("/home/claude/shots/powers_prompt.png")
pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200); pg.keyboard.press("z"); pg.wait_for_timeout(500)
got = ev("() => window._got")
check("the prompt: PLAY IT, then on whom: the host hears it", got and got[0].get("name") == "STEAL A VOTE" and got[0].get("on") == "MAYA", got)
ev("() => { window._c.postMessage({ t: 'host', cmd: 'spend', name: 'STEAL A VOTE', by: 'YOU' }); window._c.postMessage({ t: 'host', cmd: 'free' }); }"); pg.wait_for_timeout(600)
check("spent: it has left the backpack", ev("() => (G.S.flags.finds || []).length") == 0)
check("no page errors", not errs, errs)
print("RESULT", "PASS" if not fails else "FAIL")
