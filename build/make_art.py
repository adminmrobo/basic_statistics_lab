"""표정 그림을 만든다. --old-covers 를 붙일 때만 예전 임시 표지를 만든다(지금 표지를 덮어쓰니 주의). 캐릭터 그림은 저자의 캐릭터 저장소 두 곳에서 읽는다.
사용: python3 build/make_art.py <ahnboat_lab_explainer 경로> <fruitfly-lab-expressions 경로>
"""
import sys, os, glob, random
from collections import deque
from PIL import Image, ImageDraw
PACK, EXP = sys.argv[1], sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "chars")
IMG = os.path.join(ROOT, "assets", "img")

def cut(im, tol=26):
    """가장자리에서 이어진 배경색을 투명하게 만든다."""
    im = im.convert("RGBA"); px = im.load(); w, h = im.size
    if px[2, 2][3] == 0: return im
    r0, g0, b0 = px[2, 2][:3]
    seen = bytearray(w * h); q = deque()
    for x in range(w): q.append((x, 0))
    for y in range(h): q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft(); i = y * w + x
        if seen[i]: continue
        seen[i] = 1; r, g, b, a = px[x, y]
        if a and max(abs(r - r0), abs(g - g0), abs(b - b0)) > tol: continue
        px[x, y] = (r, g, b, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx]: q.append((nx, ny))
    return im

os.makedirs(OUT, exist_ok=True); os.makedirs(IMG, exist_ok=True)
for who in ("robo", "fly", "sia", "moa", "asst", "doc", "x1", "x2", "x3"):
    for f in glob.glob(f"{PACK}/packs/character/character_pack/webp/192/{who}/*.webp"):
        Image.open(f).convert("RGBA").save(f"{OUT}/{os.path.basename(f)}", quality=88, method=6)
for f in glob.glob(f"{EXP}/images/teacher/E*.png"):
    a = cut(Image.open(f)); a = a.resize((192, 192), Image.LANCZOS)
    a.save(f"{OUT}/art_e{os.path.basename(f)[1:3]}.webp", quality=88, method=6)

DIRS = dict(robo="jupanbot", fly="fruitfly", sia="sia", moa="moa", asst="haru", doc="doctor", art="teacher", x1="x1", x2="x2", x3="x3")
def big(who, n):
    f = glob.glob(f"{EXP}/images/{DIRS[who]}/E{n:02d}_*.png")[0]
    a = cut(Image.open(f)); return a.crop(a.getbbox())

# ---- 배경: 작은 점으로 그린 특강실 (400x225를 4배로) ----
P = dict(k=(43, 47, 69), w=(255, 255, 255), g=(19, 115, 58), G=(140, 205, 165), r=(201, 48, 44), R=(243, 168, 160), b=(30, 85, 200), B=(158, 190, 246), y=(240, 182, 50), Y=(253, 226, 150), n=(139, 90, 43), N=(205, 160, 110), m=(150, 160, 175), M=(214, 221, 230), t=(46, 160, 160), T=(170, 224, 222), p=(155, 63, 181), q=(228, 200, 240))
class Pix:
    def __init__(s): s.im = Image.new("RGB", (400, 225), (250, 252, 255)); s.d = ImageDraw.Draw(s.im)
    def r(s, x, y, w, h, c, o=None): s.d.rectangle([x, y, x + w - 1, y + h - 1], fill=P[c] if isinstance(c, str) else c, outline=P[o] if o else None)
    def ball(s, x, y, rad, c, hi="w"):
        for dy in range(-rad, rad + 1):
            for dx in range(-rad, rad + 1):
                d = dx * dx + dy * dy
                if d <= rad * rad + rad * .6: s.im.putpixel((x + dx, y + dy), P["k"] if d > (rad - 1) ** 2 + rad * .5 else P[c])
        s.r(x - rad // 2, y - rad // 2, max(1, rad // 3), max(1, rad // 3), hi)
    def die(s, x, y, n, c="w", z=22):
        s.r(x, y, z, z, c, "k"); s.r(x + 1, y + z - 3, z - 2, 2, "M"); u = z // 4; pc = "r" if n == 1 else "k"
        pos = {1: [(2, 2)], 2: [(1, 1), (3, 3)], 3: [(1, 1), (2, 2), (3, 3)], 4: [(1, 1), (3, 1), (1, 3), (3, 3)], 5: [(1, 1), (3, 1), (2, 2), (1, 3), (3, 3)], 6: [(1, 1), (1, 2), (1, 3), (3, 1), (3, 2), (3, 3)]}[n]
        for a, b in pos: s.r(x + a * u - 1, y + b * u - 1, 3, 3, pc)
    def coin(s, x, y, rad=9, c="y"): s.ball(x, y, rad, c, "Y"); s.r(x - 1, y - rad // 2, 2, rad, "n")
    def line(s, x1, y1, x2, y2, c="k"): s.d.line([x1, y1, x2, y2], fill=P[c], width=2)
    def box(s, x, y, w, h, c, lid): s.r(x, y, w, h, c, "k"); s.r(x - 2, y - 5, w + 4, 6, lid, "k"); s.r(x + w // 2 - 2, y - 4, 4, h + 3, "r")

def room(p):
    p.r(0, 0, 400, 158, (250, 252, 255))
    for x in range(0, 400, 16): p.r(x, 0, 1, 158, (241, 245, 250))
    p.r(0, 154, 400, 4, "M"); p.r(0, 158, 400, 67, (236, 226, 208))
    for y in range(166, 225, 12): p.r(0, y, 400, 1, (222, 209, 186))
    for y in range(158, 225, 12):
        for x in range((y // 12 % 2) * 22, 400, 44): p.r(x, y, 1, 12, (222, 209, 186))
    p.r(86, 10, 196, 84, "n", "k"); p.r(90, 14, 188, 76, (24, 74, 58)); p.r(90, 14, 188, 1, (60, 120, 96)); p.r(120, 93, 60, 3, "N", "k")
    p.r(10, 12, 58, 60, "N", "k"); p.r(14, 16, 50, 52, (190, 226, 250)); p.r(38, 16, 2, 52, "N"); p.r(14, 41, 50, 2, "N"); p.r(18, 22, 14, 5, "w"); p.r(44, 28, 16, 5, "w")
    # 중계석
    p.r(296, 18, 98, 66, (222, 232, 246), "k"); p.r(299, 21, 92, 60, (240, 246, 255))

def props(p, k):
    x0, y0 = 90, 14
    if k == 1:
        for i in range(10): p.ball(x0 + 26 + i * 15, y0 + 26, 6, "y" if i < 3 else "M")
        for i in range(20): p.r(x0 + 20 + i * 7, y0 + 56, 5, 9, "y" if i < 6 else (70, 120, 100))
    elif k == 2:
        for i, (a, b) in enumerate([(1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1)]): p.die(x0 + 12 + i * 28, y0 + 10, a, "w", 20); p.die(x0 + 12 + i * 28, y0 + 40, b, "Y", 20)
    elif k == 3:
        for yy in range(5):
            for xx in range(16):
                c = "B" if xx < 6 else "g" if xx < 9 else "Y" if xx < 12 else (70, 120, 100); p.r(x0 + 16 + xx * 10, y0 + 14 + yy * 10, 7, 7, c)
    elif k == 4:
        for yy in range(2):
            for xx in range(5): p.r(x0 + 20 + xx * 20, y0 + 12 + yy * 26, 15, 18, "Y" if (yy == 0 and xx < 3) else "B" if yy == 0 else (70, 120, 100), "k")
        p.d.rectangle([x0 + 14, y0 + 6, x0 + 124, y0 + 34], outline=P["y"], width=2); p.ball(x0 + 150, y0 + 36, 14, "T"); p.line(x0 + 160, y0 + 46, x0 + 172, y0 + 60, "N")
    elif k == 5:
        for i in range(5): p.coin(x0 + 24 + i * 26, y0 + 28, 10)
        p.ball(x0 + 160, y0 + 28, 10, "M"); p.line(x0 + 20, y0 + 54, x0 + 150, y0 + 54, "G"); p.line(x0 + 144, y0 + 49, x0 + 150, y0 + 54, "G"); p.line(x0 + 144, y0 + 59, x0 + 150, y0 + 54, "G")
    elif k == 6:
        for j, c in enumerate(("B", "R")):
            y = y0 + 8 + j * 34; p.r(x0 + 12, y + 8, 34, 18, c, "k"); p.r(x0 + 16, y, 6, 9, c, "k"); p.r(x0 + 28, y + 2, 6, 7, c, "k"); p.line(x0 + 50, y + 16, x0 + 108, y0 + 38, "G")
        p.box(x0 + 116, y0 + 26, 40, 28, "N", "n"); p.r(x0 + 122, y0 + 36, 6, 6, "r"); p.r(x0 + 134, y0 + 42, 6, 6, "r")
    elif k == 7:
        p.box(x0 + 116, y0 + 26, 40, 28, "N", "n"); p.r(x0 + 122, y0 + 36, 6, 6, "r")
        for j, c in enumerate(("B", "R")):
            y = y0 + 8 + j * 34; p.r(x0 + 12, y + 8, 34, 18, c, "k"); p.r(x0 + 16, y, 6, 9, c, "k"); p.r(x0 + 28, y + 2, 6, 7, c, "k"); p.line(x0 + 108, y0 + 38, x0 + 52, y + 16, "y")
    elif k == 8:
        for i, h in enumerate((1, 2, 3, 4, 5)):
            for j in range(h): p.r(x0 + 16 + i * 30, y0 + 60 - j * 9, 22, 7, "y", "n")
        p.line(x0 + 10, y0 + 40, x0 + 176, y0 + 40, "r")
    elif k == 9:
        p.box(x0 + 14, y0 + 30, 34, 28, "R", "r"); p.die(x0 + 66, y0 + 30, 5, "w", 26); p.coin(x0 + 112, y0 + 42, 12); p.r(x0 + 138, y0 + 26, 34, 30, "B", "k"); p.r(x0 + 142, y0 + 16, 7, 11, "B", "k")
    else:
        p.die(x0 + 14, y0 + 24, 6, "w", 28); p.coin(x0 + 66, y0 + 38, 13); p.box(x0 + 92, y0 + 28, 34, 26, "N", "n"); p.ball(x0 + 148, y0 + 30, 9, "r"); p.ball(x0 + 166, y0 + 46, 9, "b")

def put(cv, im, h, cx, bottom, flip=False):
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    cv.paste(im, (round(cx - im.width / 2), bottom - h), im)

#        robo fly asst sia moa doc art  돌림판을 든 선배
SCENES = {0: (12, 1, 19, 1, 19, 1, 1), 1: (16, 8, 9, 15, 4, 9, 7), 2: (7, 7, 7, 4, 9, 13, 9), 3: (9, 15, 15, 9, 20, 11, 1), 4: (10, 11, 4, 7, 19, 9, 10),
          5: (12, 1, 9, 24, 12, 4, 19), 6: (7, 10, 12, 9, 1, 13, 16), 7: (24, 16, 19, 10, 15, 1, 19), 8: (19, 13, 1, 16, 19, 10, 16), 9: (3, 12, 12, 12, 12, 12, 12)}
if '--old-covers' not in sys.argv: sys.exit('표정 그림만 만들었습니다')
for k, (ro, fl, ha, si, mo, dc, at) in SCENES.items():
    p = Pix(); room(p); props(p, k); cv = p.im.resize((1600, 900), Image.NEAREST).convert("RGBA")
    d = ImageDraw.Draw(cv)
    put(cv, big("doc", dc), 210, 1290, 336); put(cv, big("art", at), 230, 1475, 336)
    d.rectangle([1176, 300, 1584, 352], fill=P["N"], outline=P["k"], width=4); d.rectangle([1230, 276, 1246, 306], fill=P["k"]); d.ellipse([1222, 246, 1254, 280], fill=P["m"], outline=P["k"], width=4)
    for i, x in enumerate(("x1", "x2", "x3")): put(cv, big(x, (1, 13, 9)[(k + i) % 3]), 138, 58 + i * 98, 640)
    d.rectangle([0, 628, 330, 660], fill=P["N"], outline=P["k"], width=4)
    put(cv, big("robo", ro), 380, 512, 800); put(cv, big("fly", fl), 170, 690, 500)
    for i, (c, n) in enumerate((("sia", si), ("moa", mo), ("asst", ha))): put(cv, big(c, n), 330, 830 + i * 280, 780)
    for i in range(3):
        x = 700 + i * 280; d.rectangle([x, 764, x + 264, 790], fill=P["N"], outline=P["k"], width=4); d.rectangle([x + 14, 790, x + 250, 868], fill=(226, 190, 145), outline=P["k"], width=4)
        d.rectangle([x + 86, 744, x + 176, 766], fill="white", outline=P["k"], width=4)
    im = cv.convert("RGB"); name = "cover_index" if k == 0 else "cover_practice" if k == 9 else f"cover_ch{k:02d}"
    for q in (88, 82, 76, 70, 62):
        im.save(f"{IMG}/{name}.webp", quality=q, method=6)
        if os.path.getsize(f"{IMG}/{name}.webp") < 220_000: break
    im.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(f"{IMG}/og_{name[6:]}.jpg", quality=84)
print("ok")
