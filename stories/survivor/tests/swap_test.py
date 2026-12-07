"""A player swaps two buttons on the pad (2026-12-02)."""
from playwright.sync_api import sync_playwright
import base64
fails=[]
def ok(name, good, d=""):
    print(("PASS  " if good else "FAIL  ") + name + ("  " + str(d)[:200] if d != "" else ""))
    if not good: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    cx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = cx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto("http://localhost:8811/survivor.html"); pg.wait_for_timeout(2500); ev = pg.evaluate
    ev("() => localStorage.removeItem('gamekid-lab-swap-survivor.html')"); pg.reload(); pg.wait_for_timeout(2500)
    for i in range(60):
        if ev("() => !G.busy && !G.dlg && G.state.scene === 'world' && G.map && !!G.map.world"): break
        ev("() => { G.input.press('t:x', 'a'); G.input.release('t:x'); }"); pg.wait_for_timeout(200)
    ok("no swaps to begin with: {A} is A", ev("() => JSON.stringify(G.input.swaps())") == "{}" and ev("() => G.sanitize('{A} {A2}')") == "A A2", ev("() => G.sanitize('{A} {A2}')"))
    ev("() => G.pad.arrange(true)"); pg.wait_for_timeout(300)   # SURVIVE's gear is the game's own settings now; arranging is opened from there
    ev("() => document.querySelector('#gk-bar [data-do=swap]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))"); pg.wait_for_timeout(200)
    ok("SWAP asks for a button", ev("() => document.querySelector('#gk-bar [data-do=swap]').textContent") == "TAP A BUTTON")
    tap = lambda k: (ev("(k) => document.querySelector('#gk-pad [data-k=' + k + ']').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))", k), pg.wait_for_timeout(200))
    tap("a"); ok("then the other", ev("() => document.querySelector('#gk-bar [data-do=swap]').textContent") == "NOW THE OTHER")
    tap("a2"); ok("A and A2 swapped", ev("() => JSON.stringify(G.input.swaps())") == '{"a":"a2","a2":"a"}', ev("() => JSON.stringify(G.input.swaps())"))
    ok("the caps show their new jobs", ev("() => [...document.querySelectorAll('#gk-pad sub')].map(s => s.textContent).join()") in ("= A2,= A", "= A,= A2"), ev("() => [...document.querySelectorAll('#gk-pad sub')].map(s => s.textContent).join()"))
    pg.screenshot(path="/home/claude/shots/swap_pad.png")
    ev("() => document.querySelector('#gk-bar [data-do=done]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))"); pg.wait_for_timeout(300)
    ok("text names follow: {A} now names the A2 cap", ev("() => G.sanitize('{A} {A2}')") == "A2 A", ev("() => G.sanitize('{A} {A2}')"))
    ev("() => { G.input.press('t:a', 'a'); }"); held = ev("() => [G.input.held('a2'), G.input.held('a')]"); ev("() => G.input.release('t:a')")
    ok("the A cap now sends A2", held == [True, False], held)
    pg.reload(); pg.wait_for_timeout(2500)
    ok("kept after a reload", ev("() => JSON.stringify(G.input.swaps())") == '{"a":"a2","a2":"a"}')
    ev("() => G.pad.arrange(true)"); pg.wait_for_timeout(300)
    ev("() => document.querySelector('#gk-bar [data-do=reset]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))"); pg.wait_for_timeout(200)
    ok("RESET puts them back", ev("() => JSON.stringify(G.input.swaps())") == "{}" and ev("() => document.querySelectorAll('#gk-pad sub').length") == 0)
    ok("no page errors", not errs, errs); b.close()
print("FAILS:", fails)
