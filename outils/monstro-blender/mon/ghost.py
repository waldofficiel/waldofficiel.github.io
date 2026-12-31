# 29 FANTOMIAOU (chat fantôme), 30 SPECTROUILLE (magicien : haut-de-forme, monocle, nœud, cape), 69 BRUMÂME (nuage toxique), 79 CALAVERITA (crâne en sucre, couronne de fleurs, poncho)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def sheet(M, c, R, H, wav=7, amp=.09, bone_top='head', g='b', col=None):  # drap : dôme + robe évasée à ourlet ondulé (une seule surface)
    seg = 56; rows = 30; vs = []; fs = []
    for i in range(rows + 1):
        t = i / rows
        r = R * math.sin(min(1, t / .42) * math.pi / 2) ** .7 * (1 + .18 * max(0, t - .42) / .58)
        for j in range(seg):
            a = j / seg * 2 * math.pi; y = c[1] + H * (1 - t) + amp * math.sin(wav * a) * max(0, t - .7) / .3 * (1 if i == rows else .8)
            rr = r * (1 + .06 * math.sin(wav * a) * max(0, t - .6) / .4)
            vs.append(G(c[0] + math.cos(a) * rr, y, c[2] + math.sin(a) * rr * .95))
    for i in range(rows):
        for j in range(seg): a = i * seg + j; b2 = i * seg + (j + 1) % seg; fs.append((a, a + seg, b2 + seg, b2))
    o = mesh_obj('sheet', vs, fs); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .02; so.offset = 1; apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    XW(M, o, 'body', col, ['root', 'chest', 'head'], sig=.15)
    M.E(g, (c[0], c[1] + H * .7, c[2]), (R * .85, R * .8, R * .8), bone_top)  # cœur caché (sert d'appui aux oreilles, bras, yeux)
def ghost_rig(M, H):
    b = M.bone; b('root', (0, .15, 0), (0, H * .35, 0)); b('chest', (0, H * .35, 0), (0, H * .6, 0), 'root'); b('head', (0, H * .6, 0), (0, H * 1.05, 0), 'chest')
def fanto():
    M = Mon(29, seed=29); H = 1.6; ghost_rig(M, H); LV = lin('#e8e0ff'); LV2 = lin('#a898e0')
    sheet(M, (0, .12, 0), .5, H, col=lambda x, y, z, v: mix(LV2, LV, sstep(.1, 1.4, y)))
    ears(M, (0, H * .7, 0), (.45, .45, .42), 34, 40, .42, .15, tip=(.08, 0, -.02))
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .42, H * .48, .05); ha = (sd * .7, H * .38, .2); b_ = M.bone('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.12, .08], 'arm1' + n)
    M.chain('tail', [(0, .3, -.4), (.2, .4, -.75), (.45, .6, -.9), (.55, .85, -.85)], 'root'); M.T('b', [(0, .3, -.4), (.2, .4, -.75), (.45, .6, -.9), (.55, .85, -.85)], [.12, .08, .05, .025], ['tail1', 'tail2', 'tail3'])
    M.body('b', lambda x, y, z, v: mix(LV2, LV, sstep(.0, 1.4, y)), voxel=.013, smooth=10, target=9000)
    c = (0, H * .62, 0); eyeS(M, c, 30, 6, (.12, .13, .06), sink=.3)
    p, nn = surf(M, c, 0, -12); M.X(ellN('nose', p, (.04, .03, .02), nn), 'nose', lin('#ff90b8'), 'head')
    arcS(M, 'm1', c, -18, 0, -18, -24, .01, 'mouth', (.2, .05, .1)); arcS(M, 'm2', c, 0, 18, -24, -18, .01, 'mouth', (.2, .05, .1))
    for sd in (-1, 1):
        for q in range(3):
            p, nn = surf(M, c, sd * 40, -14 + q * 7); M.X(skin('wh%d%d' % (sd, q), [tuple(p), tuple(p + V((sd * .22, .03 - q * .04, .0))), tuple(p + V((sd * .36, .0 - q * .08, -.05)))], [.006, .005, .002], sub=1), 'whisk', lin('#ffffff'), 'head')
    p, nn = surf(M, (0, H * .45, 0), 0, 0); M.X(ellN('bell', p + nn * .04, (.07, .07, .07), nn), 'gold', lin('#ffc830'), 'chest')
    M.finish(idle_gen(dict(head=6, tail=16, arm=10, bob=.08, ear=10)), attack_gen('lunge', .8))
def spect():
    M = Mon(30, seed=30); H = 1.9; ghost_rig(M, H); PU = lin('#5a4a8a'); PU2 = lin('#2a2050')
    sheet(M, (0, .12, 0), .48, H, col=lambda x, y, z, v: mix(PU2, PU, sstep(.1, 1.6, y)))
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .42, H * .5, .05); el = (sd * .7, H * .42, .2); ha = (sd * .68, H * .55, .4)
        M.bone('arm1' + n, sh, el, 'chest'); M.bone('arm2' + n, el, ha, 'arm1' + n); M.T('b', [sh, el, ha], [.13, .1, .08], ['arm1' + n, 'arm2' + n])
    M.body('b', lambda x, y, z, v: mix(PU2, PU, sstep(.0, 1.6, y)), voxel=.013, smooth=10, target=9000)
    c = (0, H * .62, 0); eyeS(M, c, 28, 6, (.1, .11, .05), sink=.3, tilt=10)
    arcS(M, 'mouth', c, -28, 28, -22, -22, .014, 'mouth', (.9, .9, .3))
    p, nn = surf(M, c, -28, 6); M.X(tor('mono', p + nn * .02, .12, .012, nn), 'gold', lin('#ffd040'), 'head')
    M.X(skin('chainm', [tuple(p + V((-.1, -.08, .02))), tuple(p + V((-.15, -.3, -.05)))], [.006, .006], sub=1), 'gold', lin('#ffd040'), 'head')
    # HAUT-DE-FORME d'un seul bloc, posé SUR le haut du drap : la calotte (rayon .32) enveloppe tout le sommet (rayon du drap .30 à cette hauteur)
    HB = 1.73
    hat = lathe('hat', [(.001, .54), (.29, .54), (.305, .52), (.32, .06), (.33, .03), (.52, .015), (.535, -.005), (.5, -.03), (.001, -.03)], c=(0, HB, -.02))
    M.X(hat, 'hat', lambda x, y, z, v: lin('#e02a3a') if abs(y - (HB + .12)) < .045 else lin('#1a141e'), 'head')
    bow = [ellN('bw%d' % sd, (sd * .1, H * .42, .48), (.11, .07, .04), V((sd * .3, 0, 1))) for sd in (-1, 1)] + [ellN('bwc', (0, H * .42, .5), (.04, .04, .04), V((0, 0, 1)))]
    M.X(join(bow, 'bow'), 'cloth', lin('#e02a3a'), 'chest')
    # CAPE en vrai tissu : attachée au cou (derrière le nœud), elle épouse le dos du drap et tombe jusqu'en bas en s'évasant, ourlet ondulé
    def sheet_r(y):
        t = (2.02 - y) / H; return .48 * math.sin(min(1, t / .42) * math.pi / 2) ** .7 * (1 + .18 * max(0, t - .42) / .58)
    rows, cols = 12, 18; vs = []; fs = []
    for i in range(rows + 1):
        t = i / rows; y = 1.3 - t * 1.16; half = math.radians(42 + 44 * t ** .8); rr = sheet_r(y) + .03 + .05 * t * t
        for j in range(cols + 1):
            u = j / cols; a = -half + 2 * half * u; wv = .03 * math.sin(u * math.pi * 5) * t * t
            vs.append(G(math.sin(a) * (rr + wv), y - (.03 * math.sin(u * math.pi * 7) * t ** 3), -math.cos(a) * (rr + wv) * .95))
    for i in range(rows):
        for j in range(cols): a0 = i * (cols + 1) + j; fs.append((a0, a0 + 1, a0 + cols + 2, a0 + cols + 1))
    cape = mesh_obj('cape', vs, fs); so = cape.modifiers.new('so', 'SOLIDIFY'); so.thickness = .016; so.offset = 1; apply_all(cape)
    XW(M, cape, 'cape', lambda x, y, z, v: lin('#1a141e') if y > 1.24 else lin('#b81a2c'), ['head', 'chest', 'root'])
    M.X(skin('wand', [(.68, H * .55 - .05, .4), (.78, H * .55 + .35, .55)], [.02, .02], sub=1), 'wand', lambda x, y, z, v: lin('#ffffff') if y > H * .55 + .25 else lin('#1a141e'), 'arm2R')
    M.finish(idle_gen(dict(head=6, arm=8, bob=.08)), attack_gen('lunge', .8))
def brum():
    M = Mon(69, seed=69); b = M.bone; b('root', (0, .3, 0), (0, .8, 0)); b('chest', (0, .8, 0), (0, 1.1, 0), 'root'); b('head', (0, 1.0, 0), (0, 1.5, 0), 'chest')
    GN = lin('#8ae050'); PU = lin('#7a5aa8'); PU2 = lin('#4a3a78')
    puffs = [((0, .95, 0), .48), ((-.45, .85, -.05), .32), ((.45, .85, -.05), .32), ((-.25, 1.25, -.05), .32), ((.28, 1.28, -.05), .3), ((0, .55, -.05), .3), ((-.3, .5, -.1), .22), ((.3, .5, -.1), .22), ((0, .25, -.1), .16)]
    for p, r in puffs: M.E('b', p, (r, r * .9, r), 'chest' if p[1] > .7 else 'root')
    M.body('b', lambda x, y, z, v: mix(mix(PU2, PU, sstep(.2, 1.4, y)), GN, sstep(.7, .95, nz(x, y, z, 5)) * .5), voxel=.013, smooth=10, target=9000)
    c = (0, .98, 0); eyeS(M, c, 26, 6, (.11, .12, .06), sink=.3, tilt=-10, lid=.2, lidcol=PU2)
    p, nn = surf(M, c, 0, -22); M.X(ellN('gape', p + nn * .004, (.2, .07, .012), nn), 'mouthIn', lin('#1a0a20'), 'chest')
    for k in (-2, -1, 0, 1, 2):
        q, nq = surf(M, c, k * 6, -18.5); M.X(cone('tt%d' % k, tuple(q + nq * .01), tuple(q + nq * .01 + V((0, -.05 - (abs(k) == 1) * .02, .01))), .02), 'tooth', lin('#f0ffe0'), 'chest', smooth=False)
    for sd in (-1, 1):  # sourcils de nuage
        arcS(M, 'br%d' % sd, c, sd * 10, sd * 36, 20, 15, .02, 'brow', PU2)
    WS = []  # volutes de fumée toxique qui traînent en bas
    for q in range(6):
        a = q / 6 * 6.283; base = V((math.cos(a) * .3, .3, math.sin(a) * .25)); pts = [tuple(base)]
        for k in range(1, 4): pts.append(tuple(base + V((math.cos(a + k * .8) * .08 * k, -.12 * k, math.sin(a + k * .8) * .08 * k))))
        WS.append(skin('ws%d' % q, pts, [.09, .07, .045, .015], sub=1))
    M.X(join(WS, 'wisps'), 'toxic', lambda x, y, z, v: mix(GN, PU, sstep(.3, -.1, y)), 'root')
    BU = [ellN('bu%d' % q, (math.cos(q * 1.9) * .6, .4 + q * .14, math.sin(q * 1.9) * .4), (.06 + .02 * (q % 3),) * 2 + (.06 + .02 * (q % 3),), V((0, 1, 0))) for q in range(8)]
    M.X(join(BU, 'bub'), 'toxic', GN, 'root')
    M.finish(idle_gen(dict(head=5, bob=.1, breath=.05)), attack_gen('lunge', .7))
def calav():
    M = Mon(79, seed=79); b = M.bone; H = 1.6; ghost_rig(M, H)
    sheet(M, (0, .12, 0), .44, H * .72, col=lambda x, y, z, v: [lin('#e8502a'), lin('#ffb030'), lin('#3a8ad0'), lin('#ffd040'), lin('#c040a0')][int(y * 9) % 5])
    HC = (0, H * .78, .05); HR = (.42, .4, .4); M.E('b', HC, HR, 'head'); M.E('b', (0, HC[1] - .28, HC[2] + .14), (.24, .14, .2), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .38, H * .38, .05); ha = (sd * .62, H * .3, .22); M.bone('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.11, .08], 'arm1' + n)
    WH = lin('#fbf6ee'); def_ = None
    def pc(x, y, z, v):
        if y < H * .5: return mix(lin('#e86a2a'), lin('#ffb030'), .5 + .5 * math.sin(y * 30)) if abs(math.sin(y * 18)) > .3 else lin('#3a8ad0')
        return WH
    M.body('b', pc, voxel=.012, smooth=10, target=9000)
    # orbites (grandes taches sombres) avec yeux lumineux, nez en cœur, dents
    for sd in (-1, 1):
        p, nn = surf(M, HC, sd * 28, 6); M.X(ellN('orb%d' % sd, p, (.15, .16, .03), nn), 'orbit', lin('#2a1a3a'), 'head')
        M.X(tor('petal%d' % sd, p + nn * .01, .17, .02, nn), 'flowr', lin('#ff4a8a') if sd < 0 else lin('#4ad0ff'), 'head')
    eyeS(M, HC, 28, 6, (.08, .09, .05), sink=-.1)
    p, nn = surf(M, HC, 0, -14); M.X(ellN('nose', p, (.05, .045, .02), nn), 'orbit', lin('#2a1a3a'), 'head')
    for q in range(7):
        p, nn = surf(M, HC, -24 + q * 8, -30); M.X(ellN('tth%d' % q, p, (.025, .035, .012), nn), 'tooth', lin('#ffffff'), 'head')
    arcS(M, 'mouth', HC, -28, 28, -30, -30, .008, 'mouth', (.2, .05, .2))
    for q in range(5):  # motifs de sucre sur le front
        p, nn = surf(M, HC, (q - 2) * 14, 36); M.X(ellN('dot%d' % q, p, (.03, .03, .01), nn), 'sugar', [lin('#ff4a8a'), lin('#ffd040'), lin('#4ad0ff'), lin('#80e050'), lin('#c070ff')][q], 'head')
    FL = []
    for q in range(8):
        a = -2.4 + q / 7 * 4.8; p = (math.sin(a) * .4, HC[1] + .3 + math.cos(a) * .05, HC[2] + math.cos(a) * .32 - .05)
        for k in range(5): FL.append(ellN('f%d%d' % (q, k), (p[0] + math.cos(k * 1.26) * .05, p[1] + .02, p[2] + math.sin(k * 1.26) * .05), (.05, .05, .015), V((0, 1, .3))))
    M.X(join(FL, 'crown'), 'flower', lambda x, y, z, v: [lin('#ff4a6a'), lin('#ffa020'), lin('#ff70c0')][int((x + 2) * 4) % 3], 'head')
    M.finish(idle_gen(dict(head=6, arm=8, bob=.07)), attack_gen('lunge', .8))
fanto(); spect(); brum(); calav()
