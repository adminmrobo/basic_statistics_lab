"""움직임을 켠 휴대폰 화면에서 여덟 스테이지를 끝까지 해 본다. 홀수 스테이지는 지고, 짝수는 이긴다."""
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SHOT = os.environ.get("SHOT"); bad = []; names = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_context(viewport=dict(width=390, height=800), has_touch=True, is_mobile=True).new_page(); pg.on("pageerror", lambda e: bad.append(str(e))); pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
    pg.goto(f"file://{ROOT}/index.html"); q = pg.locator(".free-pen"); shot = lambda n: SHOT and pg.screenshot(path=f"{SHOT}/{n}.png")
    P = json.loads(pg.locator("#pen-data").text_content())["all"]
    q.scroll_into_view_if_needed(); 
    if SHOT: q.screenshot(path=f"{SHOT}/map.png")
    cut = q.locator(".evcut")
    def skip(n=None):
        cut.locator(".evh").wait_for(timeout=6000); pg.wait_for_timeout(700)
        if n: shot(n)
        cut.tap(); pg.wait_for_timeout(150)
    q.locator(".spin").tap()
    for s in range(1, 9):
        skip(f"s{s}a" if s < 3 else None); skip(); k = q.locator(".game").get_attribute("data-g"); g = q.locator(".game"); d = P[s - 1][k]; lose = s % 2
        if s == 1: shot("s1g")
        if k == "x1":
            aim = (20 if d["p"] < .5 else 0) if lose else round(d["p"] * 20); v = int(g.locator("output").inner_text())
            for _ in range(abs(v - aim)): g.locator("[data-m='%d']" % (1 if aim > v else -1)).tap()
            g.locator(".go").tap(); g.locator(".all").tap()
        elif k == "x2":
            a = d["g"][2]; ix = list(range(a)) if isinstance(a, int) else a
            for x in ix[:1] if lose else ix: g.locator("[data-i]").nth(x).tap()
            g.locator(".chk").tap()
        else:
            for x in ((2, 1, 3) if lose else (1, 2, 3)): g.locator(f".chips [data-i='{x}']").tap()
        skip(f"s{s}r"); pg.wait_for_timeout(400)
        if q.locator(".ffs").count():
            names.append(q.locator(".scn").inner_text().split("\n")[0]); r = q.locator(".cheer").bounding_box()
            if r["y"] + r["height"] > 800: bad.append(f"응원 단추 화면 밖 {s} {r}")
            shot(f"s{s}f0")
            for i in range(3): q.locator(".cheer").tap(); pg.wait_for_timeout(650); shot(f"s{s}f{i+1}")
            q.locator(".evnext").wait_for(); pg.wait_for_timeout(700); shot(f"s{s}f4")
        else: pg.wait_for_timeout(700); shot(f"s{s}w")
        if s == 8: q.locator(".evnext").tap(); pg.wait_for_timeout(900); shot("fin")
        else: q.locator(".evnext").tap()
    t = q.locator(".vict .stamp").inner_text()
    if "승리" not in t: bad.append("마지막 결과")
    q.locator(".evx2").tap(); pg.wait_for_timeout(500)
    if q.locator(".stmap li").count() != 8 or pg.locator(".pen.ev").count(): bad.append("지도")
    # 벌칙 이름이 24개 자리에서 겹치지 않는지
    js = open(f"{ROOT}/build/forfeit.js", encoding="utf-8").read()
    n = pg.evaluate("(js)=>new Function(js+';return [1,2,3,4,5,6,7,8].flatMap(c=>WHO.map(w=>{const f=pick4(w,c);return f.k+f.n}))')()", js)
    if len(set(n)) != 24: bad.append(f"벌칙 겹침 {len(set(n))}")
    import re
    allq = []
    for c in range(1, 9):
        r = re.findall(r'data-who="(\w+)" data-ch="(\d+)"', open(f"{ROOT}/ch{c:02d}.html", encoding="utf-8").read()); t3 = [pg.evaluate("([js,w,c])=>new Function('w','c',js+';const f=pick4(w,c);return [f.k,f.n]')(w,c)", [js, w, int(x)]) for w, x in r]
        if len(r) != 3 or {x for _, x in r} != {str(c)} or len({k for k, _ in t3}) != 3: bad.append(f"{c}장 벌칙 {r}")
        allq += [m for _, m in t3]; print(f"{c}장", " / ".join(f"{w} {m}" for (w, _), (_, m) in zip(r, t3)))
    if len(set(allq)) != 24: bad.append("퀴즈 벌칙 겹침")
    # 정답이면 승리 장면이 스스로 지나간다
    pg.goto(f"file://{ROOT}/ch02.html"); h = pg.locator(".show[data-who]").first; h.locator("button[data-ok='1']").tap(); h.locator(".evh.win").wait_for(); pg.wait_for_timeout(700); shot("ok"); h.locator(".evcut").wait_for(state="hidden"); pg.wait_for_timeout(300)
    if pg.locator(".pen.ev").count(): bad.append("정답 장면 닫힘")
    b.close()
print("스테이지", t, names, "이상 없음" if not bad else bad); sys.exit(bool(bad))
