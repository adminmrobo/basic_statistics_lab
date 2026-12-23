"""검사: 숫자 검산, 금지 표현, 화면(콘솔 오류·가로 넘침·퀴즈·벌칙·미션).  사용: python3 build/check.py [그림 저장 폴더]"""
import re, sys, os, glob, json, math
from fractions import Fraction as F
from itertools import product, permutations
from playwright.sync_api import sync_playwright
kinds = set(); FFS = set()
def play(pg, q, er):
    """게임 하나를 사람처럼 푼다: 일부러 지고 벌칙 장면을 끝낸 다음, 다시 도전해 이긴다."""
    g = q.locator(".game"); k = g.get_attribute("data-g"); al = pg.evaluate("JSON.parse(document.getElementById('pen-data').textContent)"); pen = al["all"][int(q.locator(".pen").get_attribute("data-ch")) - 1] if "all" in al else al; G = pen[k]["g"]
    won = lambda: q.locator(".vict .stamp").count() == 1
    def punished():
        sc = q.locator(".ffs")
        if sc.count() != 1 or won(): er.append(f"벌칙 장면 없음 {k}"); return
        FFS.add(sc.locator(".scn").evaluate("e=>e.firstChild.textContent.trim()"))
        for _ in range(3): q.locator(".cheer").click()
        q.locator(".re").wait_for()
        if q.locator(".stamp.no").count() != 1 or q.locator(".game").is_visible(): er.append("벌칙 끝")
        q.locator(".re").click()
    if k == "x1":
        m = round(pen["x1"]["p"] * 20); far = 20 if m < 10 else 0
        for t in range(30):
            aim = far if t == 0 else m; v = int(g.locator("output").inner_text())
            for _ in range(abs(v - aim)): g.locator("[data-m='%d']" % (1 if aim > v else -1)).click()
            g.locator(".go").click(); g.locator(".one").click(); g.locator(".all").click(); q.locator(".ffs, .vict").first.wait_for()
            hit = g.locator(".sq i.h").count()
            if g.locator(".sq i").count() != 20: er.append("X1 횟수")
            if won() != (abs(hit - aim) <= 2): er.append("X1 판정")
            if won(): break
            punished()
    elif k == "x2":
        an = G[2]; idx = list(range(an)) if isinstance(an, int) else an; b = g.locator("[data-i]")
        b.nth(idx[0]).click(); g.locator(".chk").click(); punished()
        for x in idx: b.nth(x).click()
        g.locator(".chk").click()
    else:
        for i in (2, 1, 3): g.locator(f".chips [data-i='{i}']").click()
        punished()
        for i in (1, 2, 3): g.locator(f".chips [data-i='{i}']").click()
    if not won() or q.locator(".ffs").count(): er.append(f"승리 장면 안 나옴 {k}")
    if not q.locator(".pen.ev").count(): er.append("이벤트 화면 아님")
    q.locator(".evx2").click()
    if pg.locator(".pen.ev").count() or pg.evaluate("document.documentElement.style.overflow"): er.append("이벤트 화면 닫기")
    return k
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = sys.argv[1] if len(sys.argv) > 1 else None
D = range(1, 7); P2 = list(product(D, D)); C = math.comb; ok = []
def t(name, a, b, tol=0): 
    good = abs(float(a) - float(b)) <= tol; ok.append(good); 
    if not good: print("틀림:", name, float(a), b)
pr = lambda f: F(sum(map(f, P2)), 36)
t("1장 7번 이상", sum(C(10, k) for k in range(7, 11)) / 1024, .172, .001); t("1장 5번", C(10, 5) / 1024, .246, .0005); t("252", C(10, 5), 252)
t("2장 합7", pr(lambda x: sum(x) == 7), F(1, 6)); t("합4", pr(lambda x: sum(x) == 4), F(1, 12)); t("합10", pr(lambda x: sum(x) == 10), F(1, 12)); t("합6", pr(lambda x: sum(x) == 6), F(5, 36))
S = list(permutations("시모하")); t("가운데", F(sum(s[1] == "시" for s in S), 6), F(1, 3)); t("하루 맨앞 아님", F(sum(s[0] != "하" for s in S), 6), F(2, 3))
t("3장 짝수 또는 3이상", F(sum(d % 2 == 0 or d >= 3 for d in D), 6), F(5, 6)); t("6 적어도 한 번", pr(lambda x: 6 in x), F(11, 36)); t("쿠폰5", 1 - .9**5, .41, .001); t("열번 꽝", .9**10, .349, .0005); t("20장 꽝", .9**20, .12, .003)
t("4장 첫눈3 합8", F(sum(a == 3 and a + b == 8 for a, b in P2), 6), F(1, 6)); t("합8", pr(lambda x: sum(x) == 8), F(5, 36)); t("광고", 40 / 800, 10 / 200)
t("5장 빨강둘", F(4, 10) * F(3, 9), F(2, 15)); t("부품10", .99**10, .904, .0005); t("부품100", .99**100, .366, .0005); t("길 합", F(12 + 24 + 24 + 30, 90), 1); t("1296", F(1, 6)**4, F(1, 1296))
t("6장", .6 * .02 + .4 * .05, .032, 1e-12); t("반", .7 * .8 + .3 * .6, .74, 1e-12); t("주머니", .5 * .4 + .5 * .8, .6, 1e-12); t("세 공장", .005 + .006 + .012, .023, 1e-12); t("비중 변화", .3 * 2 + .7 * 5, 4.1, 1e-9); t("20개 무결", .968**20, .52, .005); t("90:10", .9 * 2 + .1 * 5, 2.3, 1e-9)
t("7장", 20 / 32, .625); t("감별기", 90 / 585, .154, .0005); t("두 번", 81 / 105.75, .766, .0005); t("세 번", 72.9 / (72.9 + 495 * .0025), .983, .0005); t("10% 가게", F(900, 1350), F(2, 3)); t("침입", 0.99 / (0.99 + 99.99), .01, .0005)
t("8장", 10000 * .01 + 1000 * .1, 200, 1e-9); t("야외", .6 * 100 - .4 * 50, 40, 1e-9); t("갈림", 70 / 150, .467, .0005); t("뽑기", 2000 * .2 - 500, -100, 1e-9)
t("1장 176가지", sum(C(10, k) for k in range(7, 11)), 176); t("7장 판정", (90 + 9405) / 10000, .95, .001)
print(f"검산 {sum(ok)}/{len(ok)}")
pages = [f for f in sorted(glob.glob(ROOT + "/*.html")) if not f.endswith("404.html")] + [ROOT + "/practice/index.html"]
bad = ["사다리", "관통", "수포자", "통포자", "supoja", "포기한", "쉽죠", "당연히 아시", "기초인데", "Claude", "claude", "Anthropic"]
for p in pages:
    s = open(p, encoding="utf-8").read(); txt = re.sub(r"<style.*?</style>", "", s, flags=re.S)
    for b in bad:
        if b in txt: print("금지어", os.path.basename(p), b)
    for m in re.finditer(r".{6}칸.{6}", txt): print("칸?", os.path.basename(p), m.group())
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for w in (1280, 390):
        for p in pages:
            pg = br.new_page(viewport=dict(width=w, height=900), reduced_motion="reduce"); er = []
            pg.on("pageerror", lambda e: er.append(str(e))); pg.on("requestfailed", lambda r: er.append(r.url) if "file:" in r.url else None)
            pg.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
            pg.goto("file://" + p, wait_until="load"); pg.wait_for_timeout(150)
            nm = ("practice" if "practice" in p else os.path.basename(p)[:-5])
            over = pg.evaluate("document.documentElement.scrollWidth-innerWidth")
            if over > 0: er.append(f"가로 넘침 {over}: " + str(pg.evaluate("[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1&&!x.closest('.links,.tblwrap,[style*=overflow]')).slice(0,4).map(x=>x.tagName+'.'+x.className)")))
            pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); pg.wait_for_timeout(250)
            cut = pg.evaluate("[...document.querySelectorAll('figure.pic,.cover,.pcard')].filter(f=>{const i=f.querySelector('img');if(!i.offsetWidth)return false;const r=i.naturalHeight/i.naturalWidth*i.offsetWidth,h=i.offsetHeight;return Math.abs(r-h)>2||(f.className.includes('pic')&&Math.abs(f.clientHeight-h)>3)}).map(f=>f.querySelector('img').src.split('/').pop())")
            if cut: er.append("그림 잘림 " + str(cut))
            for i in range(pg.locator(".anim").count()):
                A = pg.locator(".anim").nth(i); k = A.evaluate("a=>a._n"); caps = set()
                for j in range(k - 1): caps.add(A.locator(".acap").inner_text()); A.locator(".anext").click()
                caps.add(A.locator(".acap").inner_text())
                if len(caps) != k or not A.locator(".anext").is_disabled(): er.append("애니메이션 장면")
            n = pg.locator(".show[data-who]").count()
            if n and w == 1280:
                for i in range(n):
                    q = pg.locator(".show[data-who]").nth(i)
                    if q.locator("button[data-ok='1']").count() != 1: er.append("정답 수")
                    q.locator(f"button[data-ok='{i % 2}']").first.click(); 
                    for _ in range(4):
                        q.locator(".spin").click(); pg.wait_for_timeout(90)
                        kinds.add((pg.url[-9:], play(pg, q, er)))
                        if "undefined" in q.inner_text() or "NaN" in q.inner_text(): er.append("벌칙 문구 " + q.inner_text()[-200:])
                q = pg.locator(".show[data-who]").first; q.locator(".again").click(); q.locator("button[data-ok='1']").click()
                if not q.locator(".r-ok").is_visible(): er.append("다시 풀기")
                rp = pg.locator(".robo-pen")
                if rp.count():
                    import re as _r
                    sm = lambda: int(_r.search(r"모두 (\d+)번", rp.inner_text()).group(1))
                    rp.locator(".spin").click(); pg.wait_for_timeout(120); play(pg, rp, er); a = sm(); rp.locator(".spin").click(); pg.wait_for_timeout(120)
                    if sm() != a + 1 or "주판봇의" not in rp.inner_text() or "undefined" in rp.inner_text(): er.append("주판봇 벌칙")
                    else: print("주판봇 벌칙 한 번에 한 번만 확인")
                pg.keyboard.press("Escape")
                pg.locator("#nomath").click()
                if pg.locator(".mathbox").first.is_visible(): er.append("수식 접기")
                pg.locator("#nomath").click()
                pg.locator(".bet").first.click(); pg.locator(".aisec .bt").click()
                for i in range(pg.locator(".wg .bt").count()):
                    pg.locator(".wg .bt").nth(i).click()
                if re.search("NaN|undefined|Infinity", pg.inner_text("main")): er.append("NaN")
            if "practice" in p:
                def st(sc, **k):
                    pg.evaluate("([sc,k])=>{location.hash='';document.querySelector(`.ptab [data-t=${sc}]`).click();const w=document.querySelector('#'+sc+' .wg');Object.assign(w._s,k,{touched:1});w._go()}", [sc, k])
                    return pg.locator(f"#{sc} .mis li.done").count()
                r = [st("shop", p1=2, v1=10000, p2=10, v2=1000), st("shop", p1=0, p2=20, v2=1500)]
                pg.locator("#shop [data-val='1000']").click(); pg.locator("#shop [data-val='1000']").click(); r.append(pg.locator("#shop .mis li.done").count())
                r += [st("factory", w0=75), st("factory", w0=80, v=1), st("factory", w0=90, r0=5, r1=5)]
                r += [st("bank", fa=1), st("bank", hit=99, fa=5), st("bank", hit=90, fa=5, k=3)]
                r += [st("market", p=45), st("market", p=50), st("market", p=70)]
                if r != [1, 2, 3] * 4 or not pg.locator("#final").is_visible(): er.append(f"미션 {r}")
                else: print("미션 12/12 판정 확인", w)
            br_img = pg.evaluate("[...document.images].filter(i=>i.loading!=='lazy'&&!i.naturalWidth).map(i=>i.src)")
            miss = [u for u in re.findall(r'src="([^"]+\.webp)"', open(p, encoding="utf-8").read()) if "'" not in u and not os.path.exists(os.path.join(os.path.dirname(p), u))]
            if br_img or miss: er.append(f"그림 없음 {br_img}{miss}")
            if OUT: pg.screenshot(path=f"{OUT}/{nm}_{w}.png", full_page=True)
            print(nm, w, "OK" if not er else er); pg.close()
    br.close()
