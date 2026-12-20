"""Miniatures dans le thème de chaque jeu (Mode Histoire, Sauve-les !, Monstro). Réutilise les outils de jeux.py.
Rendus nécessaires dans /tmp : sk_vik2.png (héros viking, jeu/_t_skin.html?id=viking), m<id>.png (monstros, mm/site/t_mon.html)."""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont
sys.path.insert(0, '/home/claude/waldofficiel.github.io/outils/miniatures')
from jeux import W, H, R, F, cover, zoomblur, outline, text, pill, emoji

IMG = R + 'wald-royal/img/'

def card(im, path, x, y, w, rot, col, label=None):
    c = cover(Image.open(path).convert('RGB'), w, int(w * .62)); c = ImageEnhance.Color(c).enhance(1.3)
    b = Image.new('RGBA', (c.width + 16, c.height + 16), (255, 255, 255, 255)); b.paste(c, (8, 8))
    if label:
        d = ImageDraw.Draw(b); f = ImageFont.truetype(F + 'RussoOne-Regular.ttf', 22); bb = f.getbbox(label)
        d.rectangle((8, b.height - 44, 8 + bb[2] + 24, b.height - 8), fill=col + (235,)); d.text((20, b.height - 40), label, font=f, fill=(255, 255, 255))
    sh = Image.new('RGBA', (b.width + 60, b.height + 60), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle((30, 36, 30 + b.width, 36 + b.height), fill=(0, 0, 0, 170)); sh = sh.filter(ImageFilter.GaussianBlur(10))
    g = Image.new('RGBA', sh.size, (0, 0, 0, 0)); g.alpha_composite(sh); g.alpha_composite(b, (30, 30)); g = g.rotate(rot, resample=Image.BICUBIC, expand=True)
    im.alpha_composite(g, (int(x), int(y)))

def glowc(ch, col, r=40, k=2.0):
    a = ch.split()[3]; halo = a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(r))
    g = Image.new('RGBA', ch.size, col + (255,)); g.putalpha(halo.point(lambda v: min(255, int(v * k)))); o = Image.new('RGBA', ch.size, (0, 0, 0, 0)); o.alpha_composite(g); o.alpha_composite(ch); return o

def pad(ch, p=160):
    a = ch.split()[3].point(lambda v: 0 if v < 24 else v); ch.putalpha(a); ch = ch.crop(ch.getbbox()); o = Image.new('RGBA', (ch.width + 2 * p, ch.height + 2 * p), (0, 0, 0, 0)); o.alpha_composite(ch, (p, p)); return o

def fit(ch, h):
    return ch.resize((max(1, int(ch.width * h / ch.height)), h), Image.LANCZOS)

def frame(im, col):
    d = ImageDraw.Draw(im); d.rectangle((3, 3, W - 4, H - 4), outline=col + (255,), width=6)

def save(im, k):
    im.convert('RGB').filter(ImageFilter.UnsharpMask(1.2, 50, 2)).save(IMG + 'g_%s.jpg' % k, quality=90); print('ok', k)

# ---------------- MODE HISTOIRE ----------------
def hist():
    rnd = random.Random(3)
    bg = cover(Image.open(IMG + 'crea_horde.jpg').convert('RGB'), W, H); bg = ImageEnhance.Color(bg).enhance(1.35); bg = ImageEnhance.Contrast(bg).enhance(1.15)
    im = bg.convert('RGBA')
    # brume violette + assombrissement à gauche
    fog = Image.new('RGBA', (W, H)); fd = ImageDraw.Draw(fog)
    for x in range(W): t = max(0, 1 - x / (W * .6)); fd.line((x, 0, x, H), fill=(18, 4, 34, int(210 * t ** 1.2)))
    im.alpha_composite(fog)
    br = Image.new('RGBA', (W, H)); bd = ImageDraw.Draw(br)
    for _ in range(40): x, y, r = rnd.randint(0, W), rnd.randint(int(H * .5), H), rnd.randint(60, 200); bd.ellipse((x - r, y - r * .35, x + r, y + r * .35), fill=(150, 60, 220, 26))
    im.alpha_composite(br.filter(ImageFilter.GaussianBlur(30)))
    # le roi violet géant en fond (découpé dans crea_boss)
    boss = Image.open(IMG + 'crea_boss.jpg').convert('RGB').resize((1280, 720)).crop((400, 60, 860, 720))
    m = Image.new('L', boss.size, 0); ImageDraw.Draw(m).ellipse((40, 0, boss.width - 40, boss.height + 200), fill=255); m = m.filter(ImageFilter.GaussianBlur(50))
    bl = Image.new('RGBA', boss.size); bl.paste(ImageEnhance.Brightness(boss).enhance(.9), (0, 0)); bl.putalpha(m.point(lambda v: int(v * .78)))
    bl = bl.resize((int(bl.width * 1.15), int(bl.height * 1.15)))
    im.alpha_composite(bl, (W - bl.width + 40, -60))
    # héros
    ch = fit(pad(Image.open('/tmp/sk_vik2.png').convert('RGBA')), int(H * 1.08)); ch = glowc(outline(ch, 13, (170, 70, 255)), (170, 70, 255), 30, 1.4)
    im.alpha_composite(ch, (W - ch.width + 10, H - ch.height + 90))
    # cartes : les chapitres de l'histoire
    card(im, IMG + 'hist_loup.jpg', 40, 420, 250, 6, (200, 120, 40), 'LES LOUPS')
    card(im, IMG + 'crea_rares.jpg', 270, 440, 250, -4, (60, 170, 90), '32 CRÉATURES')
    card(im, IMG + 'hist_meute.jpg', 495, 425, 230, 5, (120, 60, 200), 'LA MEUTE')
    s1 = text(im, 'MODE', 46, 30, 150, (255, 255, 255), (230, 210, 255), -3)
    text(im, 'HISTOIRE', 46, 30 + s1[1] - 64, 150, (200, 120, 255), (120, 40, 200), -3)
    text(im, 'LA BRUME VIOLETTE', 62, 318, 52, (255, 235, 140), (255, 160, 60), -3, 9, 'RussoOne-Regular.ttf')
    emoji(im, '🌕', 600, 40, 96, 8)
    frame(im, (170, 70, 255)); save(im, 'hi')

# ---------------- SAUVE-LES ! ----------------
def sauve():
    bg = Image.open(IMG + 'sauveles_grue2.jpg').convert('RGB'); bg = cover(bg.crop((60, 0, 1280, 686)), W, H)
    bg = ImageEnhance.Color(bg).enhance(1.4); bg = ImageEnhance.Contrast(bg).enhance(1.1); bg = zoomblur(bg, .035, 5, .45)
    im = bg.convert('RGBA')
    gr = Image.new('RGBA', (W, H)); gd = ImageDraw.Draw(gr)
    for x in range(W): t = max(0, (x - W * .55) / (W * .45)); gd.line((x, 0, x, H), fill=(60, 10, 30, int(200 * t ** 1.2)))
    im.alpha_composite(gr)
    def bubble(s, x, y, w, rot, col):
        L = Image.new('RGBA', (w + 80, 220), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        d.ellipse((20, 20, w + 60, 150), fill=(255, 255, 255, 255), outline=(15, 8, 25, 255), width=8); d.polygon([(w * .35, 140), (w * .25 + 10, 210), (w * .55, 142)], fill=(255, 255, 255, 255))
        d.line([(w * .35, 146), (w * .25 + 10, 210), (w * .55, 148)], fill=(15, 8, 25, 255), width=8)
        f = ImageFont.truetype(F + 'LuckiestGuy-Regular.ttf', 50); bb = f.getbbox(s); d.text(((w + 80 - bb[2]) / 2, 85 - (bb[3] - bb[1]) / 2 - bb[1]), s, font=f, fill=col)
        L = L.rotate(rot, resample=Image.BICUBIC, expand=True); im.alpha_composite(L, (int(x), int(y)))
    bubble('AU SECOURS !', 640, 40, 300, -6, (220, 30, 50))
    bubble('AAAH !!', 60, 300, 230, 8, (230, 90, 20))
    s1 = text(im, 'SAUVE-', 720, 250, 140, (255, 255, 255), (255, 235, 220), -3)
    text(im, 'LES !', 800, 250 + s1[1] - 60, 150, (255, 220, 70), (255, 110, 30), -3)
    pill(im, 'TON LIVE TIKTOK DÉCIDE', 760, H - 100, (255, 50, 90))
    emoji(im, '🎁', 1120, 60, 110, 12); emoji(im, '😱', 620, 560, 90, -10)
    frame(im, (255, 150, 30)); save(im, 'sl')

# ---------------- MONSTRO ----------------
def sline(y, H0, W0, A):
    t = y / H0; return W0 / 2 + A * math.sin((t - .5) * 2 * math.pi) * (1 - abs(t - .5) * .3)

def monstro():
    rnd = random.Random(7)
    # fond : clair à gauche (Mistro), sombre à droite (Mastro), séparés par une courbe en S qui fait penser au yin-yang
    L = Image.new('RGB', (W, H)); D = Image.new('RGB', (W, H)); ld = ImageDraw.Draw(L); dd = ImageDraw.Draw(D)
    for y in range(H):
        t = y / H; ld.line((0, y, W, y), fill=(int(196 - 50 * t), int(170 - 70 * t), int(236 - 40 * t))); dd.line((0, y, W, y), fill=(int(26 + 34 * t), int(6 + 4 * t), int(30 + 20 * t)))
    m = Image.new('L', (W, H), 0); md = ImageDraw.Draw(m)
    pts = [(sline(y, H, W, 150), y) for y in range(0, H + 1, 4)]
    md.polygon([(W, 0)] + [(x, y) for x, y in pts] + [(W, H)], fill=255); m = m.filter(ImageFilter.GaussianBlur(18))
    im = Image.composite(D, L, m).convert('RGBA')
    # halos : lumière céleste à gauche, braise rouge à droite
    gl = Image.new('RGBA', (W, H)); gd = ImageDraw.Draw(gl)
    gd.ellipse((-150, 60, 640, 780), fill=(255, 250, 255, 120)); gd.ellipse((W - 640, 60, W + 150, 780), fill=(220, 20, 60, 120))
    im.alpha_composite(gl.filter(ImageFilter.GaussianBlur(110)))
    # liseré doré le long de la courbe
    ln = Image.new('RGBA', (W, H)); lnd = ImageDraw.Draw(ln); lnd.line(pts, fill=(255, 210, 120, 255), width=5)
    im.alpha_composite(ln.filter(ImageFilter.GaussianBlur(10))); im.alpha_composite(ln.filter(ImageFilter.GaussianBlur(2)))
    # poussières de lumière à gauche, braises à droite
    pp = Image.new('RGBA', (W, H)); pd2 = ImageDraw.Draw(pp)
    for _ in range(160):
        y = rnd.randint(0, H); x = rnd.randint(0, W); r = rnd.choice([1, 2, 2, 3, 4]); left = x < sline(y, H, W, 150)
        pd2.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, rnd.randint(120, 255)) if left else (255, rnd.randint(60, 140), 40, rnd.randint(120, 255)))
    im.alpha_composite(pp.filter(ImageFilter.GaussianBlur(.8)))
    # les deux légendaires (blanc / noir)
    def leg(path, h, col, eye, ecol):
        ch = Image.open(path).convert('RGBA'); a = ch.split()[3].point(lambda v: 0 if v < 24 else v); ch.putalpha(a)
        if eye:   # yeux qui brillent
            e = Image.new('RGBA', ch.size); ed = ImageDraw.Draw(e); x, y = eye
            for dx in (-34, 34): ed.ellipse((x + dx - 26, y - 14, x + dx + 26, y + 30), fill=ecol + (200,))
            ch.alpha_composite(e.filter(ImageFilter.GaussianBlur(14)))
        bb = ch.getbbox(); ch = ch.crop(bb); p = Image.new('RGBA', (ch.width + 300, ch.height + 300)); p.alpha_composite(ch, (150, 150)); ch = fit(p, h)
        return glowc(ch, col, 50, 1.7)
    mi = leg('/tmp/w59.png', 740, (90, 50, 160), None, None)
    ma = leg('/tmp/b58.png', 780, (255, 30, 60), (371, 377), (255, 40, 40))
    im.alpha_composite(mi, (-70, H - mi.height + 130)); im.alpha_composite(ma, (W - ma.width + 90, H - ma.height + 140))
    # logo : MONSTRO + Mistro (blanc) & Mastro (noir)
    tmp = Image.new('RGBA', (W, 300)); sz = text(tmp, 'MONSTRO', 0, 0, 160, (255, 236, 160), (255, 150, 40), 0, 16)
    im.alpha_composite(tmp, (int((W - sz[0]) / 2), 10))
    def word(s, c1, c2, sk):
        t = Image.new('RGBA', (700, 160)); f = ImageFont.truetype(F + 'LuckiestGuy-Regular.ttf', 74); bb = f.getbbox(s, stroke_width=10)
        d = ImageDraw.Draw(t); d.text((20 - bb[0], 20 - bb[1]), s, font=f, fill=c1, stroke_width=10, stroke_fill=sk); return t.crop(t.getbbox())
    a1 = word('MISTRO', (255, 255, 255), None, (20, 10, 30)); a2 = word('&', (255, 210, 120), None, (20, 10, 30)); a3 = word('MASTRO', (12, 6, 16), None, (255, 255, 255))
    tw = a1.width + a2.width + a3.width + 40; x0 = (W - tw) // 2; y0 = 190
    for a, x in ((a1, x0), (a2, x0 + a1.width + 20), (a3, x0 + a1.width + a2.width + 40)):
        sh = Image.new('RGBA', a.size, (0, 0, 0, 160)); sh.putalpha(a.split()[3].filter(ImageFilter.GaussianBlur(5))); im.alpha_composite(sh, (x + 5, y0 + 7)); im.alpha_composite(a, (x, y0 + (a1.height - a.height) // 2))
    pill(im, '93 MONSTROS · NOUVEAU JEU', W // 2 - 230, H - 96, (110, 60, 230))
    frame(im, (255, 200, 90)); save(im, 'mm')

if __name__ == '__main__':
    for k in sys.argv[1:] or ['hi', 'sl', 'mm']: {'hi': hist, 'sl': sauve, 'mm': monstro}[k]()
