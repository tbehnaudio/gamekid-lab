"""Open a lab page in a phone-size or desktop browser, files served from the repo through Playwright routing."""
import pathlib, mimetypes
from playwright.sync_api import sync_playwright
import os
ROOT = pathlib.Path(os.environ.get("LAB_ROOT", "/home/claude/gamekid-lab")).resolve()
def serve(route):
    path = (ROOT / route.request.url.split("http://lab.test/", 1)[1].split("?")[0].split("#")[0]).resolve()
    if ROOT in path.parents and path.is_file(): route.fulfill(status=200, body=path.read_bytes(), content_type=mimetypes.guess_type(str(path))[0] or "text/plain")
    else: route.fulfill(status=404, body="")
class Lab:
    def __init__(s, page, phone=True, w=390, h=844, land=False):
        s.pw = sync_playwright().start()
        s.b = s.pw.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
        if phone:
            vp = {"width": h, "height": w} if land else {"width": w, "height": h}
            s.cx = s.b.new_context(viewport=vp, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1")
        else: s.cx = s.b.new_context(viewport={"width": w, "height": h})
        s.cx.route("http://lab.test/**", serve)
        s.pg = s.cx.new_page(); s.errs = []
        s.pg.on("pageerror", lambda e: s.errs.append("pageerror: " + str(e)[:300]))
        s.pg.on("console", lambda m: s.errs.append("console: " + m.text[:200]) if m.type == "error" else None)
        s.pg.goto("http://lab.test/" + page); s.pg.wait_for_timeout(2500)
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def game(s): return s.pg.frames[1]
    def shot(s, path): s.pg.screenshot(path=str(path))
    def close(s): s.b.close(); s.pw.stop()
