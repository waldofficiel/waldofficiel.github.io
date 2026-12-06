"""Miniatures des maps du Créatif, façon miniatures de jeux à succès (couleurs saturées, glitch RGB, gros texte contour noir,
perso détouré avec contour blanc + halo, emojis, flèche rouge). Usage : python3 comp.py <mode> ...  -> out/<mode>.jpg (448x368)"""
import sys, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops

F = '/home/claude/wo/jeu/fonts/'
EMO = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
W, H = 896, 736
# mode : (fond, perso, ligne 1, ligne 2, couleur, emojis, côté du perso, flèche)
M = {
  'bf':     ('bg_bf', 'ch_gun', '1V1', 'BUILD FIGHT', (255, 43, 214), '🔥⚔️', 'R', 1),
  'prop':   ('bg_prop', 'ch_think', 'CACHE-TOI', 'EN OBJET !', (60, 220, 120), '🫣🛢️', 'R', 1),
  'lave':   ('bg_lave', 'ch_jump', 'LE SOL', 'EST EN LAVE', (255, 110, 20), '🔥😱', 'R', 0),
  'obby':   ('bg_obby', 'ch_jump', 'PARCOURS', 'IMPOSSIBLE ?!', (60, 200, 255), '🍄🤯', 'R', 1),
  'gg':     ('bg_gg', 'ch_gun', 'GUN GAME', '10 ARMES', (255, 210, 40), '🔫💥', 'R', 0),
  'mm':     ('bg_mm', 'ch_think', 'QUI EST LE', 'MEURTRIER ?', (220, 30, 40), '🔪😨', 'R', 1),
  'aim':    ('bg_aim', 'ch_gun', 'AIM', 'ENTRAÎNE-TOI|À SHOOT !', (0, 230, 255), '🎯😤', 'R', 0),
  'cs':     ('bg_cs', 'ch_gun', 'CS WILD GO', 'PLANTE LA BOMBE', (255, 170, 40), '💣🔥', 'R', 0),
  'zw':     ('bg_zw', 'ch_gun', 'FIN DE ZONE', 'DERNIER EN VIE', (170, 60, 255), '🌪️💀', 'R', 0),
  'soleil': ('bg_soleil', 'ch_think', '1, 2, 3...', 'SOLEIL !', (255, 60, 120), '🚦😳', 'R', 1),
  'raft':   ('bg_raft', 'ch_farters', 'RADEAU', 'PÉTARD !!', (90, 230, 80), '💨🤣', 'R', 0),
  'city':   ('bg_city', 'ch_gun', 'WALD CITY', 'LA VILLE !', (255, 120, 200), '🏙️🏍️', 'R', 0),
}

def cover(im, w, h):
    r = max(w / im.width, h / im.height); im = im.resize((int(im.width * r + .5), int(im.height * r + .5)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))

def zoomblur(im, k=.06, n=6):
    acc = im.copy().convert('RGB')
    for i in range(1, n + 1):
        s = 1 + k * i / n; z = im.resize((int(W * s), int(H * s)), Image.BILINEAR); x, y = (z.width - W) // 2, (z.height - H) // 2
        acc = Image.blend(acc, z.crop((x, y, x + W, y + H)), 1 / (i + 1))
    # le centre reste net
    mask = Image.new('L', (W, H), 0); d = ImageDraw.Draw(mask); d.ellipse((W * .15, H * .1, W * .85, H * .95), fill=255); mask = mask.filter(ImageFilter.GaussianBlur(90))
    return Image.composite(im, acc, mask)

def glitch(im, rnd, col):
    r, g, b = im.split(); r = ImageChops.offset(r, 7, 0); b = ImageChops.offset(b, -7, 0); im = Image.merge('RGB', (r, g, b))
    for _ in range(7):
        y = rnd.randint(0, H - 40); h = rnd.randint(6, 34); dx = rnd.choice([-1, 1]) * rnd.randint(14, 46)
        band = im.crop((0, y, W, y + h)); im.paste(ImageChops.offset(band, dx, 0), (0, y))
        if rnd.random() < .5:
            ov = Image.new('RGB', (W, h), col); im.paste(Image.blend(im.crop((0, y, W, y + h)), ov, .35), (0, y))
    # lignes de balayage
    d = ImageDraw.Draw(im, 'RGBA')
    for y in range(0, H, 4): d.line((0, y, W, y), fill=(0, 0, 0, 22))
    return im

def vignette(im, col):
    v = Image.new('L', (W, H), 0); d = ImageDraw.Draw(v); d.ellipse((-W * .2, -H * .2, W * 1.2, H * 1.2), fill=255); v = v.filter(ImageFilter.GaussianBlur(120))
    dark = Image.new('RGB', (W, H), tuple(int(c * .18) for c in col)); return Image.composite(im, dark, v)

def outline(ch, px, col):
    a = ch.split()[3]; big = a.filter(ImageFilter.MaxFilter(px)); halo = big.filter(ImageFilter.GaussianBlur(22))
    out = Image.new('RGBA', ch.size, (0, 0, 0, 0))
    glow = Image.new('RGBA', ch.size, col + (255,)); glow.putalpha(halo.point(lambda v: min(255, v * 2))); out.alpha_composite(glow)
    white = Image.new('RGBA', ch.size, (255, 255, 255, 255)); white.putalpha(big); out.alpha_composite(white); out.alpha_composite(ch); return out

def text(im, s, x, y, size, fill, rot, font='LuckiestGuy-Regular.ttf', stroke=12):
    f = ImageFont.truetype(F + font, size); bb = f.getbbox(s, stroke_width=stroke); tw, th = bb[2] - bb[0] + 40, bb[3] - bb[1] + 40
    L = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    sh = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); ImageDraw.Draw(sh).text((20 - bb[0] + 7, 20 - bb[1] + 9), s, font=f, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200))
    L.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3)))
    if isinstance(fill, tuple) and len(fill) == 2:   # dégradé vertical
        gm = Image.new('RGBA', (tw, th)); gd = ImageDraw.Draw(gm)
        for yy in range(th): t = yy / th; gd.line((0, yy, tw, yy), fill=tuple(int(fill[0][k] * (1 - t) + fill[1][k] * t) for k in range(3)) + (255,))
        d.text((20 - bb[0], 20 - bb[1]), s, font=f, fill=(0, 0, 0, 255), stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
        m = Image.new('L', (tw, th), 0); ImageDraw.Draw(m).text((20 - bb[0], 20 - bb[1]), s, font=f, fill=255); L.paste(gm, (0, 0), m)
    else:
        d.text((20 - bb[0], 20 - bb[1]), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
    L = L.rotate(rot, resample=Image.BICUBIC, expand=True); im.alpha_composite(L, (int(x), int(y))); return L.size

def emoji(im, e, x, y, size, rot):
    try:
        f = ImageFont.truetype(EMO, 109, layout_engine=ImageFont.Layout.BASIC)
    except Exception:
        return
    L = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); ImageDraw.Draw(L).text((10, 10), e, font=f, embedded_color=True)
    bb = L.getbbox();
    if not bb: return
    L = L.crop(bb).resize((size, int(size * (bb[3] - bb[1]) / max(1, bb[2] - bb[0]))), Image.LANCZOS).rotate(rot, resample=Image.BICUBIC, expand=True)
    a = L.split()[3].filter(ImageFilter.MaxFilter(9)); wh = Image.new('RGBA', L.size, (255, 255, 255, 255)); wh.putalpha(a)
    sh = Image.new('RGBA', L.size, (0, 0, 0, 160)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(6)))
    im.alpha_composite(sh, (int(x) + 5, int(y) + 7)); im.alpha_composite(wh, (int(x), int(y))); im.alpha_composite(L, (int(x), int(y)))

def arrow(im, x, y, ang, ln):
    d = ImageDraw.Draw(im); c, s = math.cos(ang), math.sin(ang)
    def P(u, v): return (x + c * u - s * v, y + s * u + c * v)
    pts = [P(0, -16), P(ln - 56, -16), P(ln - 60, -44), P(ln, 0), P(ln - 60, 44), P(ln - 56, 16), P(0, 16)]
    d.polygon([(px + 5, py + 7) for px, py in pts], fill=(0, 0, 0, 150)); d.line(pts + [pts[0]], fill=(255, 255, 255, 255), width=18, joint='curve'); d.polygon(pts, fill=(235, 20, 30, 255))

def build(mode):
    bgk, chk, l1, l2, col, emos, side, arr = M[mode]; rnd = random.Random(mode)
    bg = Image.open('/home/claude/thumbs/%s.jpg' % bgk).convert('RGB'); bg = cover(bg, W, H)
    bg = ImageEnhance.Color(bg).enhance(1.55); bg = ImageEnhance.Contrast(bg).enhance(1.18); bg = ImageEnhance.Brightness(bg).enhance(1.05)
    bg = zoomblur(bg); bg = Image.blend(bg, Image.new('RGB', (W, H), col), .12); bg = glitch(bg, rnd, col); bg = vignette(bg, col)
    if mode == 'lave':   # lave qui brille en bas de l'image
        lv = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lv)
        for y in range(int(H * .45), H): t = (y - H * .45) / (H * .55); ld.line((0, y, W, y), fill=(255, int(90 - 60 * t), 0, int(40 + 170 * t)))
        for _ in range(90): x, y, r = rnd.randint(0, W), rnd.randint(int(H * .55), H), rnd.randint(6, 26); ld.ellipse((x - r, y - r * .5, x + r, y + r * .5), fill=(255, 220, 60, 150))
        bg = Image.alpha_composite(bg.convert('RGBA'), lv.filter(ImageFilter.GaussianBlur(4))).convert('RGB')
    im = bg.convert('RGBA')
    # rayons derrière le perso
    rays = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(rays); cx, cy = W * .7, H * .55
    for i in range(18):
        a0 = i / 18 * 6.283; rd.polygon([(cx, cy), (cx + math.cos(a0) * 1400, cy + math.sin(a0) * 1400), (cx + math.cos(a0 + .12) * 1400, cy + math.sin(a0 + .12) * 1400)], fill=col + (38,))
    im.alpha_composite(rays.filter(ImageFilter.GaussianBlur(3)))
    try:
        ch = Image.open('/home/claude/thumbs/%s.png' % chk).convert('RGBA'); bb = ch.getbbox(); ch = ch.crop(bb)
        if chk == 'ch_farters':   # les bonshommes du radeau, en GROS, en bas
            ww = int(W * 1.32); ch = ch.resize((ww, int(ch.height * ww / ch.width)), Image.LANCZOS); ch = outline(ch, 13, col); im.alpha_composite(ch, ((W - ch.width) // 2, H - ch.height + 70))
        else:
            hh = int(H * .9); ch = ch.resize((int(ch.width * hh / ch.height), hh), Image.LANCZOS); ch = outline(ch, 13, col)
            im.alpha_composite(ch, (int(W - ch.width + 18) if side == 'R' else int(-ch.width * .08), H - ch.height + 30))
    except FileNotFoundError:
        pass
    text(im, l1, 26, 30, 118, (255, 255, 255), 5)
    for n2, part in enumerate(l2.split('|')): text(im, part, 20, 170 + n2 * 112, 104 if len(part) < 12 else 84, ((255, 236, 80), (255, 140, 20)), 4)
    es = list(emos.replace('️', ''))
    top = chk == 'ch_farters'
    if es: emoji(im, es[0], W - 300 if top else 40, 40 if top else H - 250, 150, 12)
    if len(es) > 1: emoji(im, es[1], W - 150 if top else 250, 150 if top else H - 200, 120, -10)
    if arr: arrow(im, 230, H - 300, -.35, 230)
    # cadre néon fin
    d = ImageDraw.Draw(im); d.rectangle((3, 3, W - 4, H - 4), outline=col + (255,), width=6)
    out = im.convert('RGB').resize((448, 368), Image.LANCZOS); out = out.filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    out.save('/home/claude/thumbs/out/%s.jpg' % mode, quality=88); print('ok', mode)

if __name__ == '__main__':
    import os; os.makedirs('/home/claude/thumbs/out', exist_ok=True)
    for m in sys.argv[1:] or M.keys(): build(m)
