"""받은 그림(1536x1024 PNG)을 페이지용으로 바꾼다: 위아래 흰 띠 자르기, 본문과 어긋난 두 장 고치기, WebP와 공유 그림 만들기.
사용: python3 build/import_art.py <out 폴더>"""
import sys, os, glob, json
import numpy as np
from PIL import Image
SRC = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); IMG = ROOT + "/assets/img"
def fix_table(im):
    """2장 표: 초록 자리를 같은 눈 대각선에서 합 7 대각선으로 옮긴다."""
    a = np.asarray(im).copy(); X = [565, 652, 738, 826, 914, 1001, 1088]; Y = [264, 346, 429, 514, 599, 684, 770]; W, H = 82, 78
    cell = lambda s, r, c: s[Y[r] + 3:Y[r] + 3 + H, X[c] + 2:X[c] + 2 + W]
    o = a.copy(); green = cell(o, 2, 2).copy(); white = cell(o, 2, 4).copy()
    for r in range(6):
        if r: cell(a, r, r)[:] = white
        cell(a, r, 5 - r)[:] = green
    p = a[Y[0] + 1:Y[0] + 84, X[0] - 1:X[0] + 88]; R, G, Bl = (p[..., i].astype(int) for i in range(3))
    m = (G >= R - 1) & (G - Bl > 14) & (G > 90); w = np.array(white.reshape(-1, 3).mean(0), dtype=np.uint8); p[m] = w
    keep = np.zeros(a.shape[:2], bool)
    for r in range(6): keep[Y[r]:Y[r] + 84, X[5 - r]:X[5 - r] + 86] = True
    for r in range(6):                                   # 옛 자리 테두리에 남은 초록 지우기
        sl = (slice(Y[r] - 4, Y[r] + 90), slice(X[r] - 4, X[r] + 91)); q = a[sl]; d = q.astype(int); gr = (d[..., 1] > d[..., 0] + 6) & (d[..., 1] > d[..., 2] + 6) & ~keep[sl]
        dark = d.sum(-1) < 330; q[gr & dark] = (62, 46, 52); q[gr & ~dark] = w
    return Image.fromarray(a)
def fix_box(im):
    """1장 표지: 꺼낸 공까지 모두 열 개가 되도록 상자 속 노란 공 하나를 비운다."""
    a = np.asarray(im).copy(); cx, cy, r = 647.7, 706, 27.5; nb = [(598.7, 706), (696, 706), (647.7, 757.3), (598.7, 757.3), (696, 757.3)]
    top = a[672:677, 622:640].reshape(-1, 3).mean(0); low = top + np.array([14, 12, 8])
    for y in range(675, 738):
        for x in range(615, 680):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r * r and all((x - u) ** 2 + (y - v) ** 2 > 24.6 ** 2 for u, v in nb):
                a[y, x] = np.clip(top + (low - top) * (y - 675) / 60, 0, 255)
    return Image.fromarray(a)
FIX = {"s2_2_table": fix_table, "cover_ch01": fix_box}; BAND = {"s8_3_decide": (150, 944), "s6_1_total": (90, 942)}
for f in sorted(glob.glob(SRC + "/*.png")):
    k = os.path.basename(f)[:-4]; im = Image.open(f).convert("RGB")
    if k.startswith("ref_"):
        os.makedirs(ROOT + "/assets/refs", exist_ok=True); im.resize((1200, 800), Image.LANCZOS).save(f"{ROOT}/assets/refs/{k}.webp", quality=90, method=6); continue
    if k in FIX: im = FIX[k](im)
    g = np.asarray(im.convert("L")).astype(float); ys = np.where((g < 244).mean(1) > .12)[0]
    y0, y1 = BAND.get(k, (ys[0] + 2, ys[-1] - 1)); im = im.crop((0, y0, im.width, y1))
    if k.startswith("cover_"):
        w, h = im.size; t = 16 / 9
        if w / h > t: d = round((w - h * t) / 2); im = im.crop((d, 0, w - d, h))
        else: d = round((h - w / t) / 2); im = im.crop((0, d, w, h - d))
        im = im.resize((1600, 900), Image.LANCZOS); lim = 260_000
        im.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(f"{IMG}/og_{k[6:]}.jpg", quality=84)
    else: im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS); lim = 180_000
    for q in (90, 86, 82, 78, 72, 66):
        im.save(f"{IMG}/{k}.webp", quality=q, method=6)
        if os.path.getsize(f"{IMG}/{k}.webp") <= lim: break
print("ok")
