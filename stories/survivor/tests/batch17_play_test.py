"""Batch 17 on the player's own screen (Tom, 2026-12-15): at the booth, YOUR VOTE HAS BEEN BLOCKED, then PLAY EXTRA VOTE and one vote; the
one-take confessional (the recorder stood in for); the necklace prompt (KEEP IT / GIVE IT, then only the others); SHOW YOUR SHOT IN THE DARK."""
import base64
from playwright.sync_api import sync_playwright
fails = []
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:300] if d != "" else ""), flush=True)
    if not good: fails.append(name)
SH = "/home/claude/shots/"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True).new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor_crew.html"); pg.wait_for_timeout(2200); pg.evaluate("() => localStorage.clear()"); pg.reload(); pg.wait_for_timeout(2800)
    ev = pg.evaluate
    gf = lambda: [f for f in pg.frames if f.url.split('?')[0].endswith('/survivor.html') and 'host=1' not in f.url][0]
    def gshot(name):
        url = gf().evaluate("() => G.cv.toDataURL()"); open(SH + name, "wb").write(base64.b64decode(url.split(",")[1]))
    def key(k, n=1):
        for i in range(n): gf().evaluate("(k) => { G.input.press('t:' + k, k); setTimeout(() => G.input.release('t:' + k), 90); }", k); pg.wait_for_timeout(280)
    def said(): return gf().evaluate("() => { const d = G.dlg || null; return (d ? JSON.stringify(d.lines || d).slice(0, 300) : '') + (G.listUI ? ' LIST ' + JSON.stringify(G.listUI.items) : ''); }")
    def close(word):                                   # a line on screen: A until it has gone
        for i in range(8):
            if word not in said(): return
            key('a')
    def wait_said(word, n=30):
        for i in range(n):
            if word in said(): return True
            pg.wait_for_timeout(150)
        return False
    pg.click("#tools [data-tool=gear]"); pg.wait_for_timeout(500); ev("() => { CREWVIEW.fillAll(); const b = document.querySelector('#begin'); b.scrollIntoView(); b.click(); }"); pg.wait_for_timeout(600)
    cid = ev("() => CREWVIEW.crew.season.cast[0].id")
    ev("(id) => { const m = document.querySelector('#me'); m.value = id; m.dispatchEvent(new Event('change')); }", cid); pg.wait_for_timeout(600)
    ev("() => document.querySelector('#bar [data-show=game], #show [data-show=game]').click()"); pg.wait_for_timeout(800)
    ev("() => { CREWVIEW.crew.season.cast.forEach(c => { delete c.unplaced; }); CREWVIEW.skipOpening(true); }"); pg.wait_for_timeout(1500)
    for i in range(60):
        if gf().evaluate("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world && !G.inQueue()"): break
        key('a')
    pg.wait_for_timeout(1200)
    me = ev("() => CREWVIEW.people.find(p => p.real).who"); others = ev("(m) => CREWVIEW.people.filter(p => p.cast && p.who !== m).slice(0, 3).map(p => p.who)", me)
    gf().evaluate("() => { G.survivorRecord = async () => new Blob(['one take'], { type: 'audio/webm' }); }")
    ev("() => { window.__got = []; window.__bc = new BroadcastChannel('survivor-island'); __bc.onmessage = e => { const d = e.data || {}; if (d.t === 'voted' || d.t === 'clip' || d.t === 'power') __got.push({ t: d.t, by: d.by, for: d.for, none: d.none, played: d.played, name: d.name, on: d.on, pass: d.pass, secs: d.secs, clip: !!d.clip }); }; }")
    host = lambda d: ev("(d) => __bc.postMessage(Object.assign({ t: 'host' }, d))", d)
    # 1. blocked, with an Extra vote
    host({"cmd": "booth", "by": me, "names": others, "none": True, "blocked": True, "powers": [{"name": "EXTRA VOTE", "eff": "extra"}], "clip": 5})
    ok("at the booth: YOUR VOTE HAS BEEN BLOCKED", wait_said("BLOCKED"), said()); gshot("b17_p1_blocked.png")
    close("BLOCKED"); ok("then: PLAY EXTRA VOTE?", wait_said("PLAY EXTRA VOTE"), said()); gshot("b17_p2_extra.png")
    key('a'); pg.wait_for_timeout(500); key('a')          # play it; the parchment, done
    ok("their one vote: the names", wait_said(others[0]), said()); key('a')
    ok("then the confessional: CONFESSIONAL or DONE", wait_said("CONFESSIONAL"), said()); gshot("b17_p3_conf.png"); key('a'); pg.wait_for_timeout(1500)
    got = ev("() => __got")
    v = [g for g in got if g["t"] == "voted"]; c = [g for g in got if g["t"] == "clip"]
    ok("one clip sent, 5 seconds", len(c) == 1 and c[0]["secs"] == 5 and c[0]["clip"], got)
    ok("the vote: one name, the Extra vote played", len(v) == 1 and v[0]["for"] == others[0] and v[0]["played"] == ["EXTRA VOTE"], got)
    talk = ev("(m) => (CREWVIEW.crew.season.talk || []).filter(e => e.kind === 'conf' && e.from === m && e.clip).length", me)
    ok("the host has it with their confessionals", talk == 1, talk)
    host({"cmd": "free"}); pg.wait_for_timeout(600); ev("() => { __got.length = 0; }")
    # 2. the necklace
    host({"cmd": "power", "by": me, "win": "before", "list": [{"name": "IMMUNITY NECKLACE", "eff": "neck", "target": True}], "names": [me] + others, "others": others})
    ok("the necklace: its name, then KEEP IT or GIVE IT", wait_said("IMMUNITY NECKLACE"), said()); close("NECKLACE")
    ok("KEEP IT / GIVE IT", wait_said("GIVE IT"), said()); gshot("b17_p4_neck.png"); key('down'); key('a')
    ok("GIVE IT: only the others to pick from", wait_said(others[0]) and me not in said().split('LIST')[-1], said()); key('a'); pg.wait_for_timeout(500)
    got = ev("() => __got"); ok("given to the first of the others", any(g["t"] == "power" and g["name"] == "IMMUNITY NECKLACE" and g["on"] == others[0] for g in got), got)
    host({"cmd": "free"}); pg.wait_for_timeout(600); ev("() => { __got.length = 0; }")
    # 3. the Shot in the Dark, at the idol call
    host({"cmd": "power", "by": me, "win": "after", "list": [{"name": "SHOT IN THE DARK", "eff": "sitd"}], "names": others})
    ok("SHOW YOUR SHOT IN THE DARK", wait_said("SHOW YOUR SHOT"), said()); close("SHOW YOUR"); ok("SHOW IT", wait_said("SHOW IT"), said()); gshot("b17_p5_sitd.png"); key('a'); pg.wait_for_timeout(500)
    got = ev("() => __got"); ok("shown", any(g["t"] == "power" and g["name"] == "SHOT IN THE DARK" for g in got), got)
    host({"cmd": "free"}); pg.wait_for_timeout(600); ev("() => { __got.length = 0; }")
    # 4. voted out: last words (07:15)
    host({"cmd": "lastwords", "by": me, "clip": 5})
    ok("LAST WORDS, then the confessional", wait_said("LAST WORDS"), said()); close("LAST WORDS"); ok("CONFESSIONAL or DONE", wait_said("CONFESSIONAL"), said()); key('a'); pg.wait_for_timeout(1200)
    ok("the clip is sent as last words", any(g["t"] == "clip" for g in ev("() => __got")) and ev("(m) => (CREWVIEW.crew.season.talk || []).some(e => e.from === m && /Last words/.test(e.text))", me))
    host({"cmd": "free"}); pg.wait_for_timeout(500)
    # 5. handed over, a power keeps its settings: two halves given join (10:32)
    for i in range(2): ev("() => __bc.postMessage({ t: 'give', item: 'idol', name: 'Half an idol', find: { item: 'idol', name: 'Half an idol', text: '', pw: { eff: 'half', when: 'after', until: 'f5' } } })"); pg.wait_for_timeout(500)
    fs = gf().evaluate("() => (G.S.flags.finds || []).map(f => [f.name, f.pw ? f.pw.eff : null])")
    ok("given, a power keeps its settings: two halves join into an idol", ["HIDDEN IMMUNITY IDOL", "idol"] in fs and not any(f[1] == "half" for f in fs), fs)
    ok("no page errors", not errs, errs)
    b.close()
print("\nALL PASS" if not fails else "\nFAILED: %d" % len(fails))
