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
    shot = lambda n: SHOT and pg.screenshot(path=f"{SHOT}/{n}.png")
    pg.goto(f"file://{ROOT}/ch01.html"); q = pg.locator(".show[data-who]").first; q.locator("button[data-ok='0']").first.tap()
    q.locator(".evcut .evh").wait_for(); pg.wait_for_timeout(1100); seen(q.locator(".evh"), "시작 컷"); shot("w0"); q.locator(".evcut").wait_for(state="hidden"); pg.wait_for_timeout(200)
    seen(q.locator(".spin"), "돌림판 단추"); shot("w1"); got = set()
    for i in range(40):
        q.locator(".spin").tap(); q.locator(".evcut .evh").wait_for(); pg.wait_for_timeout(500)
        k = q.locator(".game").get_attribute("data-g", timeout=1000)
        ang = q.locator(".wheel .w").evaluate("e=>{const m=new DOMMatrix(getComputedStyle(e).transform);return Math.round((Math.atan2(m.b,m.a)*180/Math.PI+360)%360)}")
        if {300: "x1", 180: "x2", 60: "x3"}.get(ang) != k: bad.append(f"바늘 {ang} {k}")
        if k not in got: shot("c_" + k)
        q.locator(".evcut").tap(); pg.wait_for_timeout(200); seen(q.locator(".gt"), "게임 제목"); seen(q.locator(".game button").first, "게임 단추")
        if k not in got: shot("g_" + k)
        got.add(k); q.locator(".evx").tap(); pg.wait_for_timeout(700)
        if pg.locator(".pen.ev").count(): bad.append("닫기")
        if len(got) == 3: break
        q.locator(".pen").evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})"); q.locator(".again").tap(); q.locator("button[data-ok='0']").first.tap(); q.locator(".evcut .evh").wait_for(); pg.wait_for_timeout(300); q.locator(".evcut").tap(); pg.wait_for_timeout(200)
    if len(got) < 3: bad.append(f"나온 담당 {got}")
    b.close()
print("휴대폰 벌칙 게임", "이상 없음" if not bad else bad); sys.exit(bool(bad))
