"""움직임을 켠 휴대폰 화면에서 벌칙 게임이 눈앞에 나타나는지 확인한다."""
import os, sys
sys.argv = [sys.argv[0]]
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SHOT = os.environ.get("SHOT"); bad = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    cx = b.new_context(viewport=dict(width=390, height=800), has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = cx.new_page(); pg.on("pageerror", lambda e: bad.append(str(e))); pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
    def seen(l, what):
        r = l.bounding_box()
        if r["y"] < 50 or r["y"] + r["height"] > 800: bad.append(f"{what} 화면 밖 {r}")
    pg.goto(f"file://{ROOT}/ch01.html"); q = pg.locator(".show[data-who]").first; q.locator("button[data-ok='0']").first.tap(); pg.wait_for_timeout(2300)
    seen(q.locator(".spin"), "돌림판 단추"); seen(q.locator(".wheel"), "돌림판")
    if SHOT: pg.screenshot(path=f"{SHOT}/w.png")
    got = set()
    for i in range(40):
        q.locator(".spin").tap(); pg.wait_for_timeout(2900); k = q.locator(".game").get_attribute("data-g")
        ang = q.locator(".wheel .w").evaluate("e=>{const m=new DOMMatrix(getComputedStyle(e).transform);return Math.round((Math.atan2(m.b,m.a)*180/Math.PI+360)%360)}")
        if {300: "x1", 180: "x2", 60: "x3"}.get(ang) != k: bad.append(f"바늘 {ang} {k}")
        seen(q.locator(".gt"), "게임 제목")
        if SHOT and k not in got: pg.screenshot(path=f"{SHOT}/{k}.png")
        got.add(k)
        if len(got) == 3 and i >= 5: break
    if len(got) < 3: bad.append(f"나온 담당 {got}")
    b.close()
print("휴대폰 벌칙 게임", "이상 없음" if not bad else bad); sys.exit(bool(bad))
