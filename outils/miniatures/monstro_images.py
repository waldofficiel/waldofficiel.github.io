import sys, math, random
sys.path.insert(0, '/home/claude/waldofficiel.github.io/outils/miniatures')
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance
import jeux2 as J
from jeux import W, H, F, text, pill
C = '/tmp/cut/'
def cut(path, h):
    ch = Image.open(path).convert('RGBA'); a = ch.split()[3].point(lambda v: 0 if v < 24 else v); ch.putalpha(a); ch = ch.crop(ch.getbbox())
    return ch.resize((max(1, int(ch.width * h / ch.height)), h), Image.LANCZOS)
def eyes(path, pts, col, r=22):
    ch = Image.open(path).convert('RGBA'); e = Image.new('RGBA', ch.size); d = ImageDraw.Draw(e)
    for x, y in pts: d.ellipse((x - r, y - r * .7, x + r, y + r * .9), fill=col + (230,))
    ch.alpha_composite(e.filter(ImageFilter.GaussianBlur(r * .6))); e2 = Image.new('RGBA', ch.size); d2 = ImageDraw.Draw(e2)
    for x, y in pts: d2.ellipse((x - 6, y - 5, x + 6, y + 5), fill=(255, 255, 255, 255))
    ch.alpha_composite(e2.filter(ImageFilter.GaussianBlur(2))); return ch
MAEYE = [(409, 276), (449, 273)]; MIEYE = [(287, 258), (323, 258)]
def legpair(h1, h2):
    mi = eyes(C + 'w_59.png', MIEYE, (90, 180, 255), 16); ma = eyes(C + 'b_58.png', MAEYE, (255, 30, 30), 18)
    for im_, p in ((mi, '/tmp/w59.png'), (ma, '/tmp/b58.png')): im_.save(p)
    return J.glowc(J.pad(Image.open('/tmp/w59.png').convert('RGBA'), 150).resize((1, 1)) if False else None, (0, 0, 0)) if False else None
def ysplit():  # fond coupé en S (repris de jeux2)
    rnd = random.Random(7); L = Image.new('RGB', (W, H)); D = Image.new('RGB', (W, H)); ld = ImageDraw.Draw(L); dd = ImageDraw.Draw(D)
    for y in range(H):
        t = y / H; ld.line((0, y, W, y), fill=(int(196 - 50 * t), int(170 - 70 * t), int(236 - 40 * t))); dd.line((0, y, W, y), fill=(int(26 + 34 * t), int(6 + 4 * t), int(30 + 20 * t)))
    m = Image.new('L', (W, H), 0); md = ImageDraw.Draw(m); pts = [(J.sline(y, H, W, 150), y) for y in range(0, H + 1, 4)]
    md.polygon([(W, 0)] + pts + [(W, H)], fill=255); m = m.filter(ImageFilter.GaussianBlur(18)); im = Image.composite(D, L, m).convert('RGBA')
    gl = Image.new('RGBA', (W, H)); gd = ImageDraw.Draw(gl); gd.ellipse((-150, 60, 640, 780), fill=(255, 250, 255, 120)); gd.ellipse((W - 640, 60, W + 150, 780), fill=(220, 20, 60, 120)); im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(110)))
    ln = Image.new('RGBA', (W, H)); ImageDraw.Draw(ln).line(pts, fill=(255, 210, 120, 255), width=5); im.alpha_composite(ln.filter(ImageFilter.GaussianBlur(10))); im.alpha_composite(ln.filter(ImageFilter.GaussianBlur(2)))
    pp = Image.new('RGBA', (W, H)); pd = ImageDraw.Draw(pp)
    for _ in range(160):
        y = rnd.randint(0, H); x = rnd.randint(0, W); r = rnd.choice([1, 2, 2, 3, 4]); left = x < J.sline(y, H, W, 150)
        pd.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, rnd.randint(120, 255)) if left else (255, rnd.randint(60, 140), 40, rnd.randint(120, 255)))
    im.alpha_composite(pp.filter(ImageFilter.GaussianBlur(.8))); return im
def logo(im, y=10, big=160):
    tmp = Image.new('RGBA', (W, 300)); sz = text(tmp, 'MONSTRO', 0, 0, big, (255, 236, 160), (255, 150, 40), 0, 16); im.alpha_composite(tmp, (int((W - sz[0]) / 2), y))
    def word(s, c1, sk):
        t = Image.new('RGBA', (700, 160)); f = ImageFont.truetype(F + 'LuckiestGuy-Regular.ttf', int(big * .46)); bb = f.getbbox(s, stroke_width=10)
        ImageDraw.Draw(t).text((20 - bb[0], 20 - bb[1]), s, font=f, fill=c1, stroke_width=10, stroke_fill=sk); return t.crop(t.getbbox())
    a1 = word('MISTRO', (255, 255, 255), (20, 10, 30)); a2 = word('&', (255, 210, 120), (20, 10, 30)); a3 = word('MASTRO', (12, 6, 16), (255, 255, 255))
    tw = a1.width + a2.width + a3.width + 40; x0 = (W - tw) // 2; y0 = y + int(big * 1.12)
    for a, x in ((a1, x0), (a2, x0 + a1.width + 20), (a3, x0 + a1.width + a2.width + 40)):
        sh = Image.new('RGBA', a.size, (0, 0, 0, 160)); sh.putalpha(a.split()[3].filter(ImageFilter.GaussianBlur(5))); im.alpha_composite(sh, (x + 5, y0 + 7)); im.alpha_composite(a, (x, y0 + (a1.height - a.height) // 2))
def legs(im, hmi, hma, dy=130):
    mi = J.glowc(J.pad(eyes(C + 'w_59.png', MIEYE, (90, 180, 255), 16), 150), (90, 50, 160), 50, 1.7); ma = J.glowc(J.pad(eyes(C + 'b_58.png', MAEYE, (255, 30, 30), 18), 150), (255, 30, 60), 50, 1.7)
    mi = J.fit(mi, hmi); ma = J.fit(ma, hma); im.alpha_composite(mi, (-90, H - mi.height + dy)); im.alpha_composite(ma, (W - ma.width + 90, H - ma.height + dy + 10))
def gc(path, h, col, r=30, k=1.4):
    return J.glowc(J.pad(cut(path, h), r * 3), col, r, k)
def shadow(im, ch, x, y, pad=0):
    bb = ch.split()[3].point(lambda v: 255 if v > 200 else 0).getbbox(); y = y + (ch.height - bb[3]) if bb else y
    sh = Image.new('RGBA', (ch.width, 40)); ImageDraw.Draw(sh).ellipse((ch.width * .15, 4, ch.width * .85, 34), fill=(10, 0, 20, 120)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)), (int(x - ch.width / 2), int(y - 20)))
    im.alpha_composite(ch, (int(x - ch.width / 2), int(y - ch.height)))
def save(im, p): im.convert('RGB').filter(ImageFilter.UnsharpMask(1.2, 50, 2)).save(p, quality=90); print('ok', p)
# 1) miniature du launcher (g_mm)
im = ysplit(); legs(im, 720, 700); logo(im); pill(im, '93 MONSTROS + 10 CONTAMINÉS', W // 2 - 230, H - 96, (110, 60, 230)); J.frame(im, (255, 200, 90)); save(im, '/tmp/out/g_mm.jpg')
# 2) monstro.jpg (diapo du launcher + site) : légendaires + starters de base
im = ysplit(); legs(im, 640, 620, 60); logo(im, 6, 130)
for i, x, h in ((1, 470, 230), (4, 640, 250), (7, 810, 230)): shadow(im, gc(C + '%d.png' % i, h, (255, 255, 255), 18, 1.2), x, H - 28)
save(im, '/tmp/out/monstro.jpg')
# 3) écran de chargement du jeu (boot)
im = ysplit(); logo(im, 4, 110)
for i, x, h, col in ((56, 150, 250, (255, 220, 80)), (57, 1130, 240, (120, 200, 255)), (103, 330, 240, (140, 255, 60)), (93, 950, 250, (80, 255, 200))):
    shadow(im, gc(C + '%d.png' % i, h, col, 24, 1.3), x, H - 30)
shadow(im, gc(C + '59.png', 330, (210, 160, 255), 34, 1.5), 530, H - 6); shadow(im, gc(C + '58.png', 350, (255, 40, 60), 34, 1.5), 760, H - 6)
shadow(im, gc(C + '60.png', 130, (255, 230, 120), 30, 1.8), 645, 345)
save(im, '/tmp/out/monstro_boot.jpg')
# 4) affiche du Monstrodex : les 93
im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
for y in range(H): t = y / H; d.line((0, y, W, y), fill=(int(70 - 50 * t), int(20 - 12 * t), int(100 - 60 * t), 255))
gl = Image.new('RGBA', (W, H)); ImageDraw.Draw(gl).ellipse((W / 2 - 500, 80, W / 2 + 500, 600), fill=(255, 120, 220, 110)); im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(120)))
logo(im, 0, 92)
for i, x, h in ((57, 150, 220), (56, 1130, 220), (59, 400, 240), (58, 880, 250)): shadow(im, gc(C + '%d.png' % i, h, (255, 200, 255), 20, 1), x, 425)
others = [i for i in range(1, 94) if i not in (56, 57, 58, 59, 60)]; rnd = random.Random(5); rnd.shuffle(others)
rows = [(488, 50, 26), (590, 62, 30), (712, 74, 32)]; k = 0
for y, h, n in rows:
    for j in range(n):
        if k >= len(others): break
        x = 26 + j * (W - 52) / (n - 1); shadow(im, cut(C + 's_%d.png' % others[k], h), x + (20 if y == 575 else 0), y); k += 1
shadow(im, gc(C + '60.png', 130, (255, 230, 120), 30, 1.8), 640, 410)
save(im, '/tmp/out/monstro_dex.jpg')
