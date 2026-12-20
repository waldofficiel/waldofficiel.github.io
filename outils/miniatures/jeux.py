"""Miniatures des JEUX du launcher Wald Game (1280x720) : fond du jeu saturé + flou de zoom, rayons, perso Wald Off détouré
(rendu par jeu/_t_skin.html), gros titre, étiquette, emojis. Usage : python3 jeux.py [wr hi cr sl mm] -> wald-royal/img/g_<k>.jpg"""
import sys, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
R = '/home/claude/waldofficiel.github.io/'
F = R + 'jeu/fonts/'
EMO = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
W, H = 1280, 720
# clé : (fond, perso, titre, sous-titre, couleur, couleur 2, étiquette, emojis, côté)
G = {
  'wr': ('keyart.jpg', 'sk_wr', 'WALD', 'ROYAL', (255, 40, 120), (150, 60, 255), 'GRATUIT · 50 JOUEURS', '🔥🪂', 'R'),
  'hi': ('crea_horde.jpg', 'sk_hi', 'MODE', 'HISTOIRE', (120, 255, 60), (170, 40, 255), 'LA BRUME VIOLETTE', '🧟🌕', 'R'),
  'cr': ('buildfight.jpg', 'sk_cr2', 'CRÉATIF', '13 MAPS', (40, 220, 255), (255, 60, 200), 'CONSTRUIS · JOUE · PUBLIE', '🎨🏝️', 'R'),
  'sl': ('sauveles_feu.jpg', 'sk_sl', 'SAUVE-', 'LES !', (255, 150, 30), (255, 40, 90), 'TON LIVE DÉCIDE', '🎁😱', 'R'),
  'mm': ('monstro_dex.jpg', 'sk_mm2', 'MONSTRO', 'MISTRO & MASTRO', (255, 210, 60), (90, 120, 255), 'NOUVEAU JEU', '⚡✨', 'R'),
}

def cover(im, w, h):
    r = max(w / im.width, h / im.height); im = im.resize((int(im.width * r + .5), int(im.height * r + .5)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))

def zoomblur(im, k=.05, n=6, cx=.35):
    acc = im.copy()
    for i in range(1, n + 1):
        s = 1 + k * i / n; z = im.resize((int(W * s), int(H * s)), Image.BILINEAR); x, y = int((z.width - W) * cx), (z.height - H) // 2
        acc = Image.blend(acc, z.crop((x, y, x + W, y + H)), 1 / (i + 1))
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse((W * .05, H * .05, W * .75, H * .95), fill=255); m = m.filter(ImageFilter.GaussianBlur(120))
    return Image.composite(im, acc, m)

def outline(ch, px, col):
    a = ch.split()[3]; big = a.filter(ImageFilter.MaxFilter(px)); halo = big.filter(ImageFilter.GaussianBlur(28))
    out = Image.new('RGBA', ch.size, (0, 0, 0, 0)); glow = Image.new('RGBA', ch.size, col + (255,)); glow.putalpha(halo.point(lambda v: min(255, int(v * 2.2)))); out.alpha_composite(glow)
    wh = Image.new('RGBA', ch.size, (255, 255, 255, 255)); wh.putalpha(big); out.alpha_composite(wh); out.alpha_composite(ch); return out

def text(im, s, x, y, size, c1, c2, rot=0, stroke=14, font='LuckiestGuy-Regular.ttf'):
    f = ImageFont.truetype(F + font, size); bb = f.getbbox(s, stroke_width=stroke); tw, th = bb[2] - bb[0] + 60, bb[3] - bb[1] + 60
    L = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); o = (30 - bb[0], 30 - bb[1])
    sh = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); ImageDraw.Draw(sh).text((o[0] + 8, o[1] + 10), s, font=f, fill=(0, 0, 0, 210), stroke_width=stroke, stroke_fill=(0, 0, 0, 210)); L.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
    ImageDraw.Draw(L).text(o, s, font=f, fill=(15, 8, 25, 255), stroke_width=stroke, stroke_fill=(15, 8, 25, 255))
    gm = Image.new('RGBA', (tw, th)); gd = ImageDraw.Draw(gm)
    for yy in range(th): t = min(1, max(0, (yy - 30) / max(1, th - 60))); gd.line((0, yy, tw, yy), fill=tuple(int(c1[k] * (1 - t) + c2[k] * t) for k in range(3)) + (255,))
    m = Image.new('L', (tw, th), 0); ImageDraw.Draw(m).text(o, s, font=f, fill=255); L.paste(gm, (0, 0), m)
    # reflet brillant en haut des lettres
    hl = Image.new('L', (tw, th), 0); ImageDraw.Draw(hl).rectangle((0, 0, tw, 30 + (bb[3] - bb[1]) * .42), fill=70); hl = Image.composite(hl, Image.new('L', (tw, th), 0), m)
    L.paste(Image.new('RGBA', (tw, th), (255, 255, 255, 255)), (0, 0), hl)
    if rot: L = L.rotate(rot, resample=Image.BICUBIC, expand=True)
    im.alpha_composite(L, (int(x), int(y))); return L.size

def pill(im, s, x, y, col):
    f = ImageFont.truetype(F + 'RussoOne-Regular.ttf', 34); bb = f.getbbox(s); w, h = bb[2] - bb[0] + 48, 58
    L = Image.new('RGBA', (w + 40, h + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.rounded_rectangle((20, 20, 20 + w, 20 + h), 29, fill=col + (255,)); gl = L.filter(ImageFilter.GaussianBlur(14)); L2 = Image.new('RGBA', L.size, (0, 0, 0, 0)); L2.alpha_composite(gl); L2.alpha_composite(L)
    d = ImageDraw.Draw(L2); d.rounded_rectangle((20, 20, 20 + w, 20 + h), 29, outline=(255, 255, 255, 255), width=4); d.text((44 - bb[0], 20 + (h - (bb[3] - bb[1])) // 2 - bb[1]), s, font=f, fill=(255, 255, 255, 255))
    im.alpha_composite(L2, (int(x) - 20, int(y) - 20))

def emoji(im, e, x, y, size, rot):
    f = ImageFont.truetype(EMO, 109, layout_engine=ImageFont.Layout.BASIC)
    L = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); ImageDraw.Draw(L).text((10, 10), e, font=f, embedded_color=True); bb = L.getbbox()
    if not bb: return
    L = L.crop(bb).resize((size, int(size * (bb[3] - bb[1]) / max(1, bb[2] - bb[0]))), Image.LANCZOS).rotate(rot, resample=Image.BICUBIC, expand=True)
    a = L.split()[3].filter(ImageFilter.MaxFilter(9)); wh = Image.new('RGBA', L.size, (255, 255, 255, 255)); wh.putalpha(a)
    sh = Image.new('RGBA', L.size, (0, 0, 0, 160)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(6)))
    im.alpha_composite(sh, (int(x) + 5, int(y) + 8)); im.alpha_composite(wh, (int(x), int(y))); im.alpha_composite(L, (int(x), int(y)))

def build(k):
    bgf, chf, t1, t2, c1, c2, tag, emos, side = G[k]; rnd = random.Random(k)
    bg = Image.open(R + 'wald-royal/img/' + bgf).convert('RGB')
    if k == 'mm': bg = bg.crop((0, int(bg.height * .3), bg.width, bg.height))
    bg = cover(bg, W, H)
    bg = ImageEnhance.Color(bg).enhance(1.45); bg = ImageEnhance.Contrast(bg).enhance(1.12); bg = zoomblur(bg)
    im = bg.convert('RGBA')
    # dégradé de couleur à gauche (lisibilité du titre) + teinte en bas
    gr = Image.new('RGBA', (W, H)); gd = ImageDraw.Draw(gr)
    for x in range(W): t = max(0, 1 - x / (W * .62)); gd.line((x, 0, x, H), fill=tuple(int(c * .35) for c in c2) + (int(215 * t ** 1.3),))
    im.alpha_composite(gr)
    bt = Image.new('RGBA', (W, H)); bd = ImageDraw.Draw(bt)
    for y in range(H): t = max(0, (y - H * .55) / (H * .45)); bd.line((0, y, W, y), fill=c1 + (int(90 * t),))
    im.alpha_composite(bt)
    # rayons derrière le perso
    rays = Image.new('RGBA', (W, H)); rd = ImageDraw.Draw(rays); cx, cy = W * .76, H * .52
    for i in range(22):
        a0 = i / 22 * 6.283; rd.polygon([(cx, cy), (cx + math.cos(a0) * 1600, cy + math.sin(a0) * 1600), (cx + math.cos(a0 + .1) * 1600, cy + math.sin(a0 + .1) * 1600)], fill=c1 + (34,))
    im.alpha_composite(rays.filter(ImageFilter.GaussianBlur(4)))
    # poussières lumineuses
    sp = Image.new('RGBA', (W, H)); sd = ImageDraw.Draw(sp)
    for _ in range(70): x, y, r = rnd.randint(0, W), rnd.randint(0, H), rnd.choice([2, 3, 4, 6]); sd.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, rnd.randint(90, 220)))
    im.alpha_composite(sp.filter(ImageFilter.GaussianBlur(1.2)))
    ch = Image.open('/tmp/%s.png' % chf).convert('RGBA'); ch = ch.crop(ch.getbbox()); pd = Image.new('RGBA', (ch.width + 120, ch.height + 120), (0, 0, 0, 0)); pd.alpha_composite(ch, (60, 60)); ch = pd; hh = int(H * 1.12); ch = ch.resize((int(ch.width * hh / ch.height), hh), Image.LANCZOS); ch = outline(ch, 15, c1)
    im.alpha_composite(ch, (int(W - ch.width + 30), H - ch.height + 90))
    s1 = text(im, t1, 50, 60, 190 if len(t1) <= 7 else 150, (255, 255, 255), (255, 230, 250), -3)
    text(im, t2, 50, 60 + s1[1] - 70, 150 if len(t2) <= 8 else 96, (255, 240, 120), (255, 130, 40), -3)
    pill(im, tag, 70, H - 130, c2)
    es = list(emos.replace('️', ''))
    if es: emoji(im, es[0], W * .5, 50, 120, 12)
    if len(es) > 1: emoji(im, es[1], W * .45, H - 230, 100, -12)
    d = ImageDraw.Draw(im); d.rectangle((3, 3, W - 4, H - 4), outline=c1 + (255,), width=6)
    out = im.convert('RGB').filter(ImageFilter.UnsharpMask(1.2, 50, 2)); out.save(R + 'wald-royal/img/g_%s.jpg' % k, quality=90); print('ok', k)

if __name__ == '__main__':
    for k in sys.argv[1:] or G.keys(): build(k)
