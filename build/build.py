"""주판봇의 확률 장부 — 페이지 조립기.  사용: python3 build/build.py
문구는 build/ch/*.py 에만 적고, 이 파일은 모양만 맡는다."""
import html, importlib.util, json, os, re, glob
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(ROOT, "build")
SITE = "https://adminmrobo.github.io/basic_statistics_lab/"; SERIES = "주판봇의 확률 장부"; DATE = "2026-12-23"
rd = lambda p: open(os.path.join(B, p), encoding="utf-8").read()
CSS = rd("base.css") + rd("extra.css"); JS = rd("page.js").replace("/*@forfeit*/", rd("forfeit.js")) + rd("anim.js"); PXFIX = rd("pxfix.html").strip()
e = lambda s: html.escape(str(s), quote=True)
NAMES = dict(robo="주판봇", fly="초파리 연구원", sia="인턴 시아", moa="인턴 모아", asst="조수 하루", doc="박사", art="작화선생", x1="X1", x2="X2", x3="X3")
SHORT = dict(sia="시아", moa="모아", asst="하루")
MOOD = {m: f"e{i:02d}" for i, m in enumerate("joy sad angry wow fear no explain guide think ok sorry cheer base sheep panic proud sleepy sulk spark sweat cry puff blank shock".split(), 1)}
MOOD["point"] = "e08"   # 초파리가 가리키는 그림
used = set()
def load(p):
    sp = importlib.util.spec_from_file_location("m", p); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
def spr(pre, who, mood):
    k = f"{who}_{MOOD[mood]}.webp"; assert os.path.exists(f"{ROOT}/assets/chars/{k}"), k; used.add(k); return f"{pre}assets/chars/{k}"
def talk(pre, s):
    out = []
    for ln in s.strip().splitlines():
        who, mood, t = ln.strip().split(" ", 2)
        out.append(f'<div class="say" data-who="{who}"><img class="who" src="{spr(pre, who, mood)}" alt="" aria-hidden="true" width="64" height="64" loading="lazy"><div class="bub"><div class="name">{NAMES[who]}</div><p>{t}</p></div></div>')
    return '<div class="talk">' + "".join(out) + "</div>"
def widget(w):
    n, t, sub, o = w
    return f'<div class="wg" data-w="{n}" data-o="{e(json.dumps(o, ensure_ascii=False))}"><div class="wt">🧮 {t} <small>{sub}</small></div><div class="wb"><p>이 자리는 직접 움직여 보는 조작판이에요. 스크립트를 켜면 나타나요.</p></div></div>'
ALT = json.loads(rd("image_alts.json"))
def pic(pre, key, cls="pic"):
    """assets/img 에 그림이 있을 때만 넣는다. 없으면 자리도 만들지 않는다."""
    if not os.path.exists(f"{ROOT}/assets/img/{key}.webp"): return ""
    return f'<figure class="{cls}"><img src="{pre}assets/img/{key}.webp" alt="{e(ALT[key])}" width="{(z := Image.open(f"{ROOT}/assets/img/{key}.webp").size)[0]}" height="{z[1]}" loading="lazy"></figure>'
def anim(a):
    return f'<figure class="anim" data-a="{a[0]}"><figcaption class="wt">🎬 {a[1]} <small>움직이는 그림 · 한 장면씩 넘겨 볼 수 있어요</small></figcaption><svg viewBox="0 0 640 300" role="img" aria-label="{a[1]}. 장면마다 아래에 설명이 나와요."></svg><p class="acap" aria-live="polite"></p><div class="abtn"><button type="button" class="bt aplay">▶ 재생</button><button type="button" class="bt aprev">← 앞 장면</button><button type="button" class="bt anext">다음 장면 →</button><span class="adots"></span></div></figure>'
def head(pre, title, desc, page, og):
    return f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<meta name="ahnboat:skill" content="ai-lab-explainer-plain 1.6">
<meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{SITE}assets/img/og_{og}.jpg"><meta property="og:url" content="{SITE}{page}">
<meta name="citation_title" content="{e(title)}"><meta name="citation_author" content="안상선"><meta name="dc.title" content="{e(title)}"><meta name="dc.date" content="{DATE}"><meta name="dc.language" content="ko"><meta name="dcterms.isPartOf" content="{SERIES}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">
<style>
{CSS}</style>
{PXFIX}
</head><body data-pre="{pre}">
'''
def nav(pre, cur):
    a = lambda h, t, k: f'<a href="{pre}{h}"{" class=on aria-current=page" if cur == k else ""}>{t}</a>'
    return (f'<nav class="top" aria-label="목차"><div class="wrap"><a class="brand" href="{pre}index.html">주판봇의 <b>확률 장부</b></a><div class="links">' + a("index.html", "목차", 0)
            + "".join(a(f'ch{c["n"]:02d}.html', f'{c["n"]}장', c["n"]) for c in CH) + a("practice/index.html", "연습장", 99) + '</div></div><div id="progbar"></div></nav>\n')
def cover(pre, key, alt): return f'<figure class="cover" id="cover" data-img="cover_{key}"><img class="art" src="{pre}assets/img/cover_{key}.webp" alt="{e(alt)}" width="1600" height="900" fetchpriority="high"></figure>'
FOOT = '''<footer><div class="wrap">
<p>글 · 안상선 (<a href="https://adminmrobo.github.io/who_am_i/who_am_i.html">https://adminmrobo.github.io/who_am_i/who_am_i.html</a>) · (주)M-Robo 대표</p>
<p>개념을 놓는 순서는 확률 학습용 카드 그림(인도 12학년 수학 확률 단원)을 참고했고, 설명·문제·숫자·그림은 새로 만들었습니다. 가게·공장·지폐 숫자는 모두 연습용 예시값이에요.</p>
<p>경품과 가격 이야기는 계산을 돕는 장치예요. 주판봇의 대사는 캐릭터 연출이며 투자·경영·구매 권유가 아닙니다. 캐릭터 이름·설정·그림 © 안상선.</p>
</div></footer>
'''
def kg(page, title, num, nodes, edges, src):
    N = [dict(id=i, type=t, label=dict(ko=k, en=en), page=page, anchor=a, level=2, status="known", confidence="high", coverage="explained", domain=["stats", "math"], match=[], definition=dict(ko=d)) for i, t, k, en, a, d in nodes]
    N.append(dict(id="lab:topic/probability-statistics", type="Topic", label=dict(ko="확률·통계", en="Probability and statistics"), page=page, anchor="#kg", level=1, status="known", confidence="high", domain=["stats"]))
    E = [dict(s=a, p=p, o=b, anchor="#kg", confidence="high") for a, p, b in edges]; hv = {x["s"] for x in E if x["p"] == "lab:broader"}
    E += [dict(s=n[0], p="lab:broader", o="lab:topic/probability-statistics", anchor=n[4], confidence="high") for n in nodes if n[0] not in hv]
    meta = dict(title=title, number=num, series=SERIES, date=DATE, version="1.0", creator=[dict(name="안상선", role="author")], contributor=[], about=[n[0] for n in nodes[:5]], basedOn=[], educationalLevel="입문", license="", url=SITE + page, registry="KG_00_registry 0.3", seeAlso="", suggestedCitation=f"안상선 (2026). {title}. {SERIES}.")
    refs = [dict(id="class12-probability-cards", type="graphic", title="Class 12 Mathematics — Chapter 13 Probability (학습 카드)", note="개념 순서만 참고. 만든 이와 게시일은 확인하지 못함", lab=dict(verified=dict(title=True, author=False)))]
    J = lambda o: json.dumps(o, ensure_ascii=False).replace("</", "<\\/")
    return f'''<section class="kgx kgx-sec" id="kg"><div class="kgx-wrap"><h2>지식 색인 — 이 페이지에서 찾아보기</h2><p class="kgx-sub">이 페이지의 개념을 모았어요. 항목을 누르면 뜻과 이웃 개념이 나오고, 설명한 자리로 돌아갈 수 있어요.</p><div id="kg-mount"></div></div></section>
<section class="kgx kgx-sec" id="export"><div class="kgx-wrap"><h2>온톨로지·서지 꾸러미 — 이 페이지의 지식을 가져가기</h2><p class="kgx-sub">지식 색인과 서지 정보를 파일로 내려받아요. 연구 정리나 여러 페이지를 합칠 때 씁니다.</p><div id="export-mount"></div></div></section>
<script type="application/json" id="kg-raw">{J(dict(version="1.0", page=page, nodes=N, edges=E))}</script>
<script type="application/json" id="refs-csl">{J(refs)}</script>
<script type="application/json" id="page-meta">{J(meta)}</script>
'''
def tail(pre, extra=""): return FOOT + extra + f'<script>\n{JS}</script>\n<script src="{pre}kg/kgx.js"></script>\n</body></html>\n'
def route(pre, cur):
    li = "".join(f'<li class="rp{" on" if c["n"] == cur else ""}"><a href="{pre}ch{c["n"]:02d}.html">{c["n"]}장 · {c["t"]}</a><small>“{c["ask"]}”</small></li>' for c in CH)
    return f'<ol class="route-list">{li}<li class="rp{" on" if cur == 99 else ""}"><a href="{pre}practice/index.html">끝 · 실전 연습장</a><small>주판봇을 이겨라</small></li></ol>'
_slot = [0]; _ch = [0]
STEPKEY = {n: [k.split("_", 2)[2] for k in sorted(ALT) if k.startswith(f"s{n}_")] for n in range(1, 9)}
def quiz(pre, q, cid):
    who = q["who"]; nm = SHORT[who]; o = q["o"]; pat = [1, 2, 0]; t = pat[(_slot[0]) % 3]; _slot[0] += 1
    rest = o[1:]; opts = rest[:t] + [o[0]] + rest[t:]      # 원고에서는 첫 보기가 정답
    bs = "".join(f'<button type="button" data-ok="{int(x is o[0])}">{x}</button>' for x in opts)
    ok = talk(pre, f'{who} joy {q["r"]}\nfly {q.get("fm","joy")} {q["f"]}'); no = talk(pre, f'{who} shock {q["w"]}\nrobo no 삐빅! 오답. {nm}, 돌림판!')
    return f'''<section class="show" data-who="{who}" data-ch="{_ch[0]}" data-name="{nm}" style="padding:0" aria-label="{nm}의 퀴즈"><div class="sh"><img src="{spr(pre, who, "think")}" alt="{NAMES[who]}" loading="lazy"><div><b>주판봇의 퀴즈 — {nm} 차례</b><span>여러분이 답을 골라 주세요. 틀리면 🎡 돌림판 게임이 열려요. 이기면 <b class="tz">승리</b>, 지면 {nm}에게 <b class="tz">벌칙</b>이 기다려요.</span></div></div>
<div class="sb"><p class="qt">{q["q"]}</p><div class="opts">{bs}</div><div class="res" aria-live="polite" hidden><div class="r-ok">{ok}</div><div class="r-no" hidden>{no}</div>{penbox()}<div class="exp"><b>풀이</b> {q["ex"]}</div><button type="button" class="bt again">↺ 다시 풀어 보기</button></div></div></section>'''
def penbox(hidden=True, txt="", cls=""):
    return f'<div class="pen {cls}"{" hidden" if hidden else ""}><div class="pt"><div class="wheel" aria-hidden="true"><div class="w"><b style="transform:rotate(60deg) translateY(-44px)">던지기</b><b style="transform:rotate(180deg) translateY(-44px)">그리기</b><b style="transform:rotate(300deg) translateY(-44px)">말하기</b></div></div><div><p class="pw">{txt}</p><button type="button" class="bt primary spin">🎡 돌림판 돌리기</button></div></div><div class="pbody" aria-live="polite"></div></div>'
def step(pre, c, s, i):
    y = s["why"]; m = s["math"]; T = len(c["steps"])
    rd_ = any(b for _, b, _ in m["parts"])
    parts = "".join(f"<tr><td><b>{a}</b></td>" + f"<td>{d}</td></tr>" if not rd_ else f"<tr><td><b>{a}</b></td>" + (f"<td>{b}</td><td>{d}</td></tr>" if b else f"<td colspan=2>{d}</td></tr>") for a, b, d in m["parts"])
    return f'''<article class="card level" id="{s["id"]}"><div class="ch"><h3>{s["h"]}</h3><span class="cmd">{s["tag"]}</span><span class="cnum">단계 {i}/{T}</span></div><div class="cbody">
<div class="rhythm"><div class="box sit"><h4>① 이런 상황</h4><p>{s["sit"]}</p></div><div class="box pri"><h4>② 말로 푼 원리</h4><p>{s["pri"]}</p></div></div>
{pic(pre, f"s{c[chr(110)]}_{i}_" + STEPKEY[c["n"]][i - 1])}{talk(pre, s["talk"])}{anim(s["anim"]) if s.get("anim") else ""}{widget(s["w"])}
<div class="two"><div class="why"><h4>왜 이 방법을 쓰나</h4><ol>{"".join(f"<li>{x}</li>" for x in y[:3])}</ol><p class="easy">쉽게 말하면, {y[3]}</p></div>
<div class="mathbox"><h4>수식을 어려워하는 하루가 대신 물어봅니다</h4>{talk(pre, "asst " + m.get("m", "wow") + " " + m["q"])}<p><b>학교 수학으로 보면:</b> {m["school"]}</p><div class="tblwrap"><table><tr><th>{"기호" if rd_ else "이름"}</th>{"<th>읽기</th>" if rd_ else ""}<th>뜻</th></tr>{parts}</table></div><p><b>숫자로 한 번 해 보기</b></p><div class="calc">{"<br>".join(m["calc"])}</div>{talk(pre, "asst spark " + m["done"])}</div></div>
<div class="meanline"><b>이 숫자의 뜻:</b> {s["mean"]}</div><div class="limit"><b>여기까지로는 부족한 점:</b> {s["lim"]}</div>
{quiz(pre, s["quiz"], s["id"])}</div></article>'''
def pendata(c):
    n = c["n"]
    pen = {k: dict(zip(("t", "d", "b", "p", "w", "e") if k == "x1" else ("t", "d", "h", "e") if k == "x2" else ("t", "d", "s", "o", "a", "e"), v)) for k, v in c["pen"].items()}
    for k in pen:
        pen[k]["g"] = GAMES[n][k]
        if os.path.exists(f"{ROOT}/assets/img/pen_{k}.webp"): pen[k]["img"] = ALT[f"pen_{k}"]
    return pen
def pentag(pen):
    pen = dict(pen, art=sorted(os.path.basename(f)[:-5] for f in glob.glob(f"{ROOT}/assets/img/ev_*.webp")))
    return f'<script type="application/json" id="pen-data">{json.dumps(pen, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>\n'
def chapter(c):
    _slot[0] = _ch[0] = c["n"]; n = c["n"]; pre = ""; page = f"ch{n:02d}.html"; title = f'{n}장 · {c["t"]} — {c["ask"]}'
    d = c["duel"]; a = c["ai"]; o3 = c["one"]; f3 = c["f3"]
    prev = f'<a href="ch{n-1:02d}.html"><small>앞 장</small>← {n-1}장 · {CH[n-2]["t"]}</a>' if n > 1 else '<a href="index.html"><small>처음으로</small>← 목차</a>'
    nxt = f'<a href="ch{n+1:02d}.html"><small>다음 장</small>{n+1}장 · {CH[n]["t"]} →</a>' if n < len(CH) else '<a href="practice/index.html"><small>마지막 장</small>실전 연습장 · 주판봇을 이겨라 →</a>'
    st = [step(pre, c, s, i) for i, s in enumerate(c["steps"], 1)]
    booth = lambda s: f'<div class="booth"><h4>🎙 중계석 — 멀리서 지켜보는 두 사람</h4>{pic(pre, "booth", "pic small") if n in (1, 5) else ""}{talk(pre, s)}</div>'
    body = st[0] + booth(c["booth"]) + "".join(st[1:])
    rob = f'<section class="show robo-pen" style="padding:0;border-color:var(--eye)"><div class="sh"><img src="{spr(pre, "robo", "cry")}" alt="주판봇" loading="lazy"><div><b>반전 — 벌칙을 만든 주판봇이 벌칙을 받는다</b><span>수강생 셋이 한목소리로 외쳤어요. “주판봇, 돌림판!”</span></div></div><div class="sb">{pic(pre, "robo_penalty")}{talk(pre, c["robopen"])}{penbox(False, "<b>주판봇 차례예요.</b> 여러분이 돌려 주세요.")}</div></section>' if c.get("robopen") else ""
    return (head(pre, f"{title} | {SERIES}", c["desc"], page, f"ch{n:02d}") + nav(pre, n) + f'''<header class="hero"><div class="wrap">{cover(pre, f"ch{n:02d}", ALT[f"cover_ch{n:02d}"])}<div class="hero-grid"><div><div class="eyebrow">AHNBOAT LAB · 기초통계 1권 · 확률</div><h1>{n}장 · {c["t"]}<small>주판봇의 질문: “{c["ask"]}”</small></h1><p class="lead">{c["lead"]}</p><div class="btns"><a class="bt primary" href="#{c["steps"][0]["id"]}">▶ 단계 1부터</a><a class="bt" href="#duel">⚔ 대결만 보기</a><a class="bt" href="index.html">목차</a></div></div><div class="log" aria-label="특강실 대화"><div class="lab">[LOG] 확률 특강실 · {n}일째</div>{talk(pre, c["hero"])}</div></div></div></header>
<section id="first"><div class="wrap"><h2>처음 오신 분께 — 이 장을 3줄로</h2><div class="first3"><div class="box"><h3>무엇을</h3><p>{f3[0]}</p></div><div class="box"><h3>왜 중요한가</h3><p>{f3[1]}</p></div><div class="box"><h3>업무에서는</h3><p>{f3[2]}</p></div></div>
<p>수식을 몰라도 괜찮아요. 늘 작은 숫자로 먼저 세어 보고, 이름과 기호는 나중에 붙입니다. 막히면 그 자리에서 멈췄다가 조작판을 만져 보세요.</p>
<div class="readway"><p><b>걸리는 시간</b> 글만 읽으면 12분쯤, 조작판과 퀴즈까지 하면 25~30분쯤(어림값)이에요. 단계 하나씩 나눠 읽어도 좋아요.</p><button type="button" class="bt" id="nomath" aria-pressed="false">수식 상자 접고 읽기</button></div>
<details class="fold"><summary>누가 누구인지 헷갈리면 — 등장인물 보기</summary><div class="in"><div class="cast">{cast_html(pre)}</div></div></details>
<div class="box"><h3 style="margin:0 0 4px;font-size:17px">⏱ 30초 복습</h3><p>{c["rev"]}</p></div></div></section>
<section id="map"><div class="wrap"><h2>큰 그림 — 지금 어디쯤일까요</h2><p class="mapline">{c["map"]}</p>{route(pre, n)}</div></section>
<main id="parts"><div class="wrap">{body}
<section class="duel" id="duel" data-win="{d["win"]}"><h3>⚔ 대결 — {d["h"]}</h3><p>{d["q"]}</p><div class="vs"><div style="--cc:var(--c-fly)"><img class="i-fly" src="{spr(pre, "fly", "guide")}" alt="" loading="lazy"><div><b>초파리 연구원</b>{d["fly"]}</div></div><div style="--cc:var(--c-robo)"><img class="i-robo" src="{spr(pre, "robo", "proud")}" alt="" loading="lazy"><div><b>주판봇</b>{d["robo"]}</div></div></div>
<p><b>먼저 맞혀 보세요.</b> 누구 말이 맞을까요?</p><div class="btns" style="margin-top:0"><button type="button" class="bt bet" data-w="fly" aria-pressed="false">초파리 편</button><button type="button" class="bt bet" data-w="robo" aria-pressed="false">주판봇 편</button></div>
<div class="dres" aria-live="polite" hidden><p><b class="dbet"></b></p><div class="wnums">{"".join(f'<div{" class=hit" if h else ""}><b>{v}</b><span>{t}</span></div>' for v, t, h in d["nums"])}</div>{talk(pre, d["end"])}</div></section>
{rob}
<section class="aisec" id="ai"><h3>🔍 AI가 낸 답, 그대로 믿어도 될까?</h3><p><b>질문</b> {a["q"]}</p><p class="aia"><b>AI의 답</b> {a["a"]}</p><p>어디가 이상한지 먼저 찾아보세요. 바로 안 보여도 괜찮아요.</p><button type="button" class="bt primary">이상한 곳 확인하기</button><div class="find" hidden><div class="meanline">{a["f"]}</div>{talk(pre, a["t"])}<p><b>확인하는 질문</b></p><ol>{"".join(f"<li>{x}</li>" for x in a["c"])}</ol></div></section>
<section class="onep" id="onepage"><h3>✏️ 작화선생의 한 장 정리</h3><div class="o3">{"".join(f"<div><b>{x}</b><span>{y}</span></div>" for x, y in o3)}</div>{talk(pre, c["end"])}<div class="links2">{prev}{nxt}</div></section>
</div></main>
''' + kg(page, title, f"{n:02d}", c["kg"], c["kge"], None) + tail(pre, pentag(pendata(c))))
CAST = [("robo", "base", "주판봇", "강사. 확률을 뭐든 돈과 횟수로 바꿔 말해요. 계산은 빠른데 확신이 조금 앞서요."), ("fly", "ok", "초파리 연구원", "특강이 재미있어서 맴도는 구경꾼. 놀리는 말 속에 진짜 질문이 들어 있어요."), ("sia", "base", "인턴 시아", "수강생. 차분하게 정리하지만 감으로 답할 때가 있어요."), ("moa", "base", "인턴 모아", "수강생. 케이크가 나오는 문제에 유난히 강해요."), ("asst", "base", "조수 하루", "수강생. 수식이 나오면 여러분 대신 손을 들고 물어요."), ("x1", "base", "X1 · 쓴맛 담당", "약초를 달여 아주 쓴 건강 음료를 말없이 내밀어요."), ("x2", "base", "X2 · 이상한 맛 담당", "채소를 이것저것 섞어 정말 맛없는 음료를 연구해요."), ("x3", "base", "X3 · 매운맛 담당", "잠이 확 깨는 매운 음료를 딸랑 소리와 함께 가져와요."), ("doc", "guide", "박사", "멀리 중계석에서 구경하는 해설자. 뜻을 한 문장으로 짚어요."), ("art", "base", "작화선생", "박사 옆자리. 재미있는 표정을 놓치지 않고, 장 끝에 한 장으로 정리해요.")]
def cast_html(pre):
    return "".join(f'<div class="c"><img src="{spr(pre, w, m)}" alt="" width="72" height="72" loading="lazy"><div><b>{nm}</b><span>{d}</span></div></div>' for w, m, nm, d in CAST)
def index():
    t = f"{SERIES} — 처음 만나는 확률"; desc = "돈 계산을 좋아하는 주판봇이 시아·모아·하루에게 확률을 가르칩니다. 틀리면 돌림판 벌칙! 확률의 뜻부터 조건부확률, 베이즈 정리, 기댓값까지 작은 숫자로 배우는 8장과 실전 연습장."
    cast = cast_html("")
    cards = "".join(f'<a class="pcard" href="ch{c["n"]:02d}.html"><img src="assets/img/cover_ch{c["n"]:02d}.webp" alt="" loading="lazy" width="1600" height="900"><div><b>{c["n"]}장 · {c["t"]}</b><span class="qq">“{c["ask"]}”</span><small>{c["card"]}</small></div></a>' for c in CH)
    cards += '<a class="pcard" href="practice/index.html"><img src="assets/img/cover_practice.webp" alt="" loading="lazy" width="1600" height="900"><div><b>끝 · 실전 연습장</b><span class="qq">“주판봇을 이겨라”</span><small>경품 가게, 부품 공장, 지폐 검사소, 야외 장터를 직접 운영하며 미션 12개를 풀어요.</small></div></a>'
    return head("", t, desc, "index.html", "index") + nav("", 0) + f'''<header class="hero"><div class="wrap">{cover("", "index", ALT["cover_index"])}<div class="hero-grid"><div><div class="eyebrow">AHNBOAT LAB · 기초통계 1권</div><h1>주판봇의 확률 장부<small>처음 만나는 확률 — 8장 · 퀴즈 24개 · 벌칙 돌림판</small></h1><p class="lead">“100번 하면 몇 번? 그래서 얼마?” 돈 계산을 좋아하는 주판봇이 확률을 가르칩니다. 분수와 기호보다 <b>횟수</b>로 먼저 세어 봐요. 퀴즈를 틀리면 수강생이 여러분 대신 벌칙을 받습니다.</p><div class="btns"><a class="bt primary" href="ch01.html">▶ 1장부터 시작</a><a class="bt" href="#game">🎡 벌칙 게임</a><a class="bt" href="#map">목차 보기</a><a class="bt" href="practice/index.html">실전 연습장</a></div></div><div class="log"><div class="lab">[LOG] 확률 특강실 · 첫날</div>{talk("", INDEX_HERO)}</div></div></div></header>
<section id="first"><div class="wrap"><h2>처음 오신 분께 — 이 특강을 3줄로</h2><div class="first3"><div class="box"><h3>무엇을</h3><p>어떤 일이 얼마나 자주 일어나는지를 숫자로 세고, 더하고, 곱하고, 거꾸로 묻는 법을 배워요.</p></div><div class="box"><h3>왜 중요한가</h3><p>“당첨률 10%”, “정확도 90%” 같은 말은 매일 나와요. 뜻을 알면 속지 않고 되물을 수 있어요.</p></div><div class="box"><h3>업무에서는</h3><p>경품 예산, 불량률, 검사 결과, 비 예보처럼 확실하지 않은 일을 두고 설명하고 결정할 때 씁니다.</p></div></div></div></section>
<section id="rule"><div class="wrap"><h2>특강 규칙</h2><div class="first3"><div class="box"><h3>1. 주판봇이 묻는다</h3><p>단계마다 퀴즈가 하나씩 있어요. 시아, 모아, 하루가 돌아가며 불려 나갑니다.</p></div><div class="box"><h3>2. 여러분이 고른다</h3><p>맞히면 그 수강생의 승리! 틀리면 돌림판 게임이 열리고, 이기면 벌칙을 면해요.</p></div><div class="box"><h3>3. 돌림판이 정한다</h3><p>던지기, 그리기, 말하기 게임이 1/3씩 나와요. 지면 X1은 쓴 음료, X2는 맛없는 음료, X3는 매운 음료를 들고 옵니다. 연구실 한 바퀴는 셋이 함께 뛰어요.</p></div></div></div></section>
<section id="game"><div class="wrap"><h2>🎡 벌칙 게임 바로 해 보기</h2><p>여덟 스테이지에 도전해 보세요. 돌림판이 게임을 정합니다. 이기면 <b>승리 장면</b>, 지면 <b>벌칙 장면</b>이 나와요. 벌칙은 아주 쓴 음료, 정말 맛없는 음료, 잠 깨는 매운 음료, 연구실 한 바퀴이고, 사람과 스테이지마다 다릅니다.</p><div class="show free-pen" style="padding:14px">{penbox(False, "<b>스테이지 1부터 시작해요.</b> 아래에서 원하는 스테이지를 골라도 됩니다.")}<ol class="stmap"></ol></div></div></section>
<section id="cast"><div class="wrap"><h2>등장인물</h2><div class="cast">{cast}</div></div></section>
<section id="map"><div class="wrap"><h2>목차</h2><p>앞 장에서 모자랐던 점을 다음 장이 채워요. 처음이라면 1장부터 차례로 보시는 걸 권해요.</p><div class="pgrid">{cards}</div></div></section>
<section id="teach"><div class="wrap"><h2>수업에 쓰시는 분께</h2><p>장마다 시간 배분, 여는 질문, 토론 질문, 예상 오답과 되물을 말, 퀴즈 정답을 한곳에 모았어요. 정답이 들어 있으니 배우는 분은 나중에 보세요.</p><div class="btns"><a class="bt" href="teacher.html">강의자용 안내 열기</a></div></div></section>
<section id="next"><div class="wrap"><h2>더 알아보고 싶다면</h2><div class="links2"><a href="https://adminmrobo.github.io/likelihood_vs_probability/"><small>7장 다음에 보기 좋아요</small>확률 vs 가능도 — 초파리의 케이크 상자</a><a href="https://adminmrobo.github.io/probability_distribution_dictionary/"><small>8장 다음에 보기 좋아요</small>확률분포 딕셔너리와 분포표 연구실</a><a href="https://adminmrobo.github.io/math_basic_for_ai_dictionary/06_probability.html"><small>짧게 훑어보기</small>수리 도감 6장 · 확률</a><a href="https://adminmrobo.github.io/what_is_p_value_lab/"><small>통계로 넘어가기</small>매번 헷갈리는 p-value</a></div></div></section>
''' + kg("index.html", t, "00", [("lab:concept/probability", "Concept", "확률", "Probability", "#first", "어떤 일이 일어날 가능성을 0과 1 사이의 숫자로 나타낸 것."), ("lab:term/conditional-probability", "Term", "조건부확률", "Conditional probability", "#map", "어떤 일이 일어났다는 조건 아래에서 다른 일이 일어날 확률."), ("lab:term/bayes-theorem", "Term", "베이즈 정리", "Bayes' theorem", "#map", "결과를 본 뒤 원인의 확률을 거꾸로 계산하는 방법."), ("lab:term/expected-value", "Term", "기댓값", "Expected value", "#map", "값마다 확률을 곱해 모두 더한 것.")], [("lab:term/conditional-probability", "lab:requires", "lab:concept/probability"), ("lab:term/bayes-theorem", "lab:requires", "lab:term/conditional-probability"), ("lab:term/expected-value", "lab:requires", "lab:concept/probability")], None) + tail("", pentag({"all": [pendata(c) for c in CH]}))
def teacher():
    T = load(f"{B}/ch/teacher.py"); t = f"강의자용 안내 | {SERIES}"
    li = lambda a: "<ul>" + "".join(f"<li>{x}</li>" for x in a) + "</ul>"
    def ch(c):
        d = T.CH[c["n"]]
        qs = "".join(f'<tr><td>{i}단계 · {SHORT[s["quiz"]["who"]]}</td><td>{s["quiz"]["q"]}</td><td><b>{s["quiz"]["o"][0]}</b></td></tr>' for i, s in enumerate(c["steps"], 1))
        w = "".join(f"<tr><td>{a}</td><td>{b}</td></tr>" for a, b in d["wrong"])
        tm = "".join(f"<tr><td>{a}</td><td>{b}</td></tr>" for a, b in d["time"])
        return f'''<section class="tch" id="t{c["n"]}"><h2>{c["n"]}장 · {c["t"]}</h2><p class="q3">오늘의 도착점: {d["goal"]}</p><p><b>여는 질문</b> {d["open"]}</p>
<div class="two"><div><h3>시간 배분 (50분)</h3><div class="tblwrap"><table class="mini"><tr><th>분</th><th>하는 일</th></tr>{tm}</table></div></div><div><h3>토론 질문</h3>{li(d["talk"])}<h3>준비물</h3><p>{d["prep"]}</p></div></div>
<h3>예상 오답과 되물을 말</h3><div class="tblwrap"><table class="mini"><tr><th>이렇게 답하면</th><th>이렇게 되물어 보세요</th></tr>{w}</table></div>
<h3>퀴즈 정답</h3><div class="tblwrap"><table class="mini"><tr><th>자리</th><th>문제</th><th>정답</th></tr>{qs}</table></div>
<p class="limit"><b>짧게 할 때(25분):</b> {d["short"]}</p><p><a href="ch{c["n"]:02d}.html">{c["n"]}장 열기 →</a></p></section>'''
    plan = lambda h, r: f'<h3>{h}</h3><div class="tblwrap"><table class="mini"><tr><th>차시</th><th>다루는 장</th><th>집중할 활동</th></tr>' + "".join(f"<tr><td>{a}</td><td>{b}</td><td>{x}</td></tr>" for a, b, x in r) + "</table></div>"
    rub = "".join(f"<tr><td><b>{a}</b></td><td>{b}</td><td>{x}</td><td>{y}</td></tr>" for a, b, x, y in T.RUBRIC)
    return head("", t, T.DESC, "teacher.html", "index") + nav("", 98) + f'''<header class="hero"><div class="wrap">{cover("", "teacher", ALT["cover_teacher"]) if os.path.exists(f"{ROOT}/assets/img/cover_teacher.webp") else ""}<div class="eyebrow">AHNBOAT LAB · 기초통계 1권</div><h1>강의자용 안내<small>주판봇의 확률 장부로 수업하기</small></h1><p class="lead">{T.LEAD}</p>{talk("", T.HERO)}<div class="btns"><button type="button" class="bt primary" onclick="print()">🖨 인쇄하기</button><a class="bt" href="index.html">목차</a></div></div></header>
<main><div class="wrap"><section class="tch" id="plan"><h2>차시 짜기</h2>{plan("기본: 50분 × 9차시", T.PLAN9)}{plan("특강: 3시간 × 2회", T.PLAN2)}</section>
<section class="tch" id="how"><h2>수업에서 이렇게 쓰세요</h2>{li(T.HOW)}</section>{"".join(ch(c) for c in CH)}
<section class="tch" id="tp"><h2>실전 연습장 미션 정답 예시</h2><div class="tblwrap"><table class="mini"><tr><th>장면</th><th>미션 1</th><th>미션 2</th><th>미션 3</th></tr>{"".join("<tr>" + "".join(f"<td>{x}</td>" for x in r) + "</tr>" for r in T.MIS)}</table></div></section>
<section class="tch" id="rub"><h2>확인 과제와 채점 기준 예시</h2><p>{T.TASK}</p><div class="tblwrap"><table class="mini"><tr><th>기준</th><th>충분 (2점)</th><th>조금 더 (1점)</th><th>다시 해 보기 (0점)</th></tr>{rub}</table></div></section></div></main>
''' + FOOT + f"<script>\n{JS}</script>\n</body></html>\n"
def practice():
    P = load(f"{B}/ch/practice.py"); pre = "../"; t = f"실전 연습장 — 주판봇을 이겨라 | {SERIES}"
    tabs = "".join(f'<button type="button" class="bt" data-t="{s["id"]}" aria-pressed="false">{s["tab"]}</button>' for s in P.SCENES)
    sc = "".join(f'''<div class="scene-p" id="{s["id"]}"><h2>{s["h"]}</h2><div class="box sit" style="background:var(--eye-soft);border-color:#f0c6c3"><p>{s["sit"]}</p></div>{pic(pre, "p_" + s["id"])}{talk(pre, s["talk"])}{widget(s["w"])}<h3 class="h4">미션</h3><ol class="mis">{"".join(f"<li>{m}<small>{h}</small></li>" for m, h, _ in s["mis"])}</ol><div data-need="3" hidden>{talk(pre, s["win"])}</div><p class="limit"><b>배운 곳 다시 보기:</b> {s["back"]}</p></div>''' for s in P.SCENES)
    ms = "window.MISSIONS={" + ",".join(f'{s["id"]}:[' + ",".join(f"function(s){{return {j}}}" for _, _, j in s["mis"]) + "]" for s in P.SCENES) + "};"
    return head(pre, t, P.DESC, "practice/index.html", "practice") + nav(pre, 99) + f'''<header class="hero"><div class="wrap">{cover(pre, "practice", ALT["cover_practice"])}<div class="hero-grid"><div><div class="eyebrow">AHNBOAT LAB · 기초통계 1권 · 마지막 장</div><h1>실전 연습장<small>주판봇을 이겨라</small></h1><p class="lead">{P.LEAD}</p></div><div class="log"><div class="lab">[LOG] 확률 특강실 · 마지막 날</div>{talk(pre, P.HERO)}</div></div></div></header>
<main><div class="wrap"><p id="mscore" class="q3" aria-live="polite">통과한 미션 0 / 12</p><div class="ptab" role="group" aria-label="장면 고르기">{tabs}</div>{sc}<div id="final" class="onep" hidden><h3>🎓 수료 — 주판봇의 패배 인정</h3>{pic(pre, "p_final")}{talk(pre, P.FINAL)}</div><section class="onep"><h3>네 장면이 함께 묻는 질문</h3><p>{P.CLOSE}</p>{talk(pre, P.END)}<p class="limit">이 연습장의 숫자는 모두 교육용 예시예요. 실제 경영, 구매, 투자 결정을 권하는 내용이 아닙니다. 기록은 이 화면에서만 보이고 저장되지 않아요.</p></section></div></main>
''' + kg("practice/index.html", "실전 연습장 — 주판봇을 이겨라", "99", P.KG, P.KGE, None) + tail(pre, f"<script>{ms}</script>\n")
INDEX_HERO = """robo joy 삐빅! 확률은 결국 장부야. 100번 하면 몇 번인지 적으면 끝!
moa spark 틀리면 벌칙이 있다면서요? 조금 떨려요.
fly joy 나는 안 배워. 구경만 할 거야. 너희가 벌칙 받는 거.
x3 joy (…딸랑)
doc joy 작화선생님, 이 자리 정말 명당이군요.
art proud 네. 표정이 잘 보입니다."""
GAMES = load(f"{B}/ch/games.py").G
CH = [load(f).C for f in sorted(glob.glob(f"{B}/ch/ch*.py"))]
if __name__ == "__main__":
    w = lambda p, s: open(os.path.join(ROOT, p), "w", encoding="utf-8").write(s)
    for c in CH: w(f'ch{c["n"]:02d}.html', chapter(c))
    w("teacher.html", teacher()); w("index.html", index()); w("practice/index.html", practice())
    # 스크립트가 바꿔 끼우는 표정도 함께 남긴다
    for k in ["robo_e12", "robo_e20", "robo_e24", "robo_e10", "fly_e16", "fly_e13", "x1_e01", "x2_e01", "x3_e01", "x2_e13", "fly_e09"] + [f"{a}_{b}" for a in SHORT for b in ("e01", "e02", "e04", "e06", "e09", "e10", "e12", "e13", "e15", "e17", "e19", "e20", "e21", "e22", "e24")] + ["robo_e02", "robo_e15", "robo_e19", "robo_e21", "robo_e22"]: used.add(k + ".webp")
    json.dump(sorted(used), open(f"{B}/used_chars.json", "w"))
    print(len(CH), "chapters,", len(used), "sprites")
