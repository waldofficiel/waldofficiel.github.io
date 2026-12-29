# 40 CHAMPICHOU, 41 CHAMPIROI (couronne, cape, sceptre), 74 NÉCROFLEUR (fleur fanée qui brille) ; 42 BRAISOU (braise fissurée + couronne de flammes), 43 VOLCANOS (volcan vivant)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def mush(st):
    M = Mon(st, seed=st); b = M.bone; king = st == 41
    H = 1.2 if not king else 1.9
    b('root', (0, .1, 0), (0, H * .4, 0)); b('chest', (0, H * .4, 0), (0, H * .65, 0), 'root'); b('head', (0, H * .65, 0), (0, H, 0), 'chest')
    M.T('b', [(0, .05, 0), (0, H * .45, 0), (0, H * .72, .0)], [.28 if not king else .38, .3 if not king else .4, .26 if not king else .34], ['root', 'chest'])
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('foot' + n, (sd * .14, .12, .05), (sd * .16, .03, .25), 'root'); M.E('b', (sd * .15, .1, .1), (.13, .1, .16), 'foot' + n)
        sh = (sd * (.26 if not king else .34), H * .48, .05); ha = (sd * (.46 if not king else .62), H * .36, .2); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.07, .05] if not king else [.1, .08], 'arm1' + n); M.E('b', ha, (.06, .06, .06) if not king else (.08, .08, .08), 'arm1' + n)
    M.body('b', lambda x, y, z, v: mix(lin('#f4e6c8'), lin('#fff6e0'), sstep(0, H * .6, y)), voxel=.011, smooth=8, target=7000)
    fc = (0, H * .45, .05); eyeS(M, fc, 26, 4, (.08, .09, .05) if not king else (.08, .085, .05), sink=.3, tilt=(0 if not king else 8), lid=(0 if not king else .1), lidcol=lin('#e8d8b0'))
    arcS(M, 'mouth', fc, -14, 14, -18, -18, .009, 'mouth', (.2, .05, .08))
    for sd in (-1, 1): p, nn = surf(M, fc, sd * 48, -8); M.X(ellN('bl%d' % sd, p, (.05, .035, .01), nn), 'blush', lin('#ffaab8'), 'head')
    R = .62 if not king else .85; cy = H * .66
    cap = lathe('cap', [(.001, R * .75), (R * .4, R * .7), (R * .78, R * .45), (R, R * .1), (R * .98, 0), (R * .7, -.04), (R * .3, -.02), (.001, -.02)], c=(0, cy, 0))
    def capc(x, y, z, v):
        if y < cy + .01: return lin('#f0d8b0') if abs(math.sin(math.atan2(x, z) * 30)) > .3 else lin('#d0b890')  # lamelles
        c = lin('#e0302a') if not king else lin('#8a2ad0')
        d = min(abs(math.sin(x * 9) * math.sin(z * 9 + 1)), 1)
        if math.sin(x * 14 + 1) * math.sin(z * 14 + 2) * math.sin(y * 9) > .35: c = lin('#ffffff')
        return c
    M.X(cap, 'cap', capc, 'head')
    if king:
        cr = [tor('crb', (0, cy + R * .72, 0), .22, .035, (0, 1, 0))] + [cone('cp%d' % q, (math.cos(q * 1.257) * .22, cy + R * .72, math.sin(q * 1.257) * .22), (math.cos(q * 1.257) * .25, cy + R * .72 + .2, math.sin(q * 1.257) * .25), .05) for q in range(5)]
        M.X(join(cr, 'crown'), 'gold', lin('#ffc830'), 'head')
        cape = skin('cape', [(0, H * .65, -.3), (0, H * .35, -.48), (0, .08, -.6)], [(.45, .02), (.55, .02), (.62, .02)], sub=2)
        XW(M, cape, 'cape', lambda x, y, z, v: lin('#c01a2a') if z < -.55 else lin('#6a1aa0'), ['chest', 'root'])
        M.X(skin('scep', [(.62, .3, .22), (.66, 1.3, .25)], [.025, .025], sub=1), 'gold', lin('#ffc830'), 'arm1R'); M.X(ellN('orb', (.66, 1.38, .25), (.08, .08, .08), V((0, 1, 0))), 'gem', lin('#ff3aa0'), 'arm1R')
    SP = [ellN('spr%d' % q, (math.cos(q * 2.1) * .5, .2 + q * .1, math.sin(q * 2.1) * .4), (.025,) * 3, V((0, 1, 0))) for q in range(6)]
    M.X(join(SP, 'spores'), 'spore', lin('#f8e070'), 'root')
    M.finish(idle_gen(dict(head=5, arm=8, bob=.03)), attack_gen('lunge', .7))
def wizard():  # 41 CHAMPIROI = MAGICIEN CHAMPIGNON : chapeau-champignon pointu tordu, barbe de mycélium, robe étoilée, bâton à champignons lumineux
    M = Mon(41, seed=41); b = M.bone; H = 1.9
    b('root', (0, .1, 0), (0, H * .4, 0)); b('chest', (0, H * .4, 0), (0, H * .62, 0), 'root'); b('head', (0, H * .62, 0), (0, H * .9, 0), 'chest')
    M.T('b', [(0, .1, 0), (0, H * .45, 0), (0, H * .6, .02)], [.22, .24, .2], ['root', 'chest'])
    HC = (0, H * .69, .06); M.E('b', HC, (.3, .28, .27), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('foot' + n, (sd * .14, .12, .05), (sd * .16, .03, .25), 'root'); M.E('b', (sd * .15, .06, .16), (.11, .07, .16), 'foot' + n)
        sh = (sd * .3, H * .56, .0); ha = (sd * .58, H * .4, .26); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.08, .06], 'arm1' + n); M.E('b', ha, (.075, .07, .075), 'arm1' + n)
    M.body('b', lambda x, y, z, v: mix(lin('#ecd8b4'), lin('#fff0d4'), sstep(H * .55, H * .8, y)), voxel=.011, smooth=8, target=7000)
    eyeS(M, HC, 24, 4, (.085, .09, .05), sink=.3, tilt=10, lid=.2, lidcol=lin('#d8c49c'))
    for sd in (-1, 1):  # gros sourcils blancs broussailleux en biais
        BR = [cone('br%d%d' % (sd, q), tuple(V(surf(M, HC, sd * (12 + q * 9), 20)[0]) + V((0, .01, .01))), tuple(V(surf(M, HC, sd * (22 + q * 9), 27 + q * 2)[0]) + V((sd * .05, .03, .03))), .025) for q in range(3)]
        M.X(join(BR, 'brow%d' % sd), 'beard', lin('#f4f2ff'), 'head')
    nose, nn = surf(M, HC, 0, -4); M.X(ellN('nose', nose, (.05, .05, .055), nn), 'b2', lin('#f0c8a0'), 'head')
    # barbe de mycélium : mèches blanches qui tombent jusqu'au ventre
    BE = []
    for q in range(9):
        a = (q - 4) * 11; p0, n0 = surf(M, HC, a, -30); L = .55 + .18 * math.cos((q - 4) * .5)
        BE.append(skin('bd%d' % q, [tuple(p0), tuple(V(p0) + V((math.sin(math.radians(a)) * .06, -L * .5, .08))), tuple(V(p0) + V((math.sin(math.radians(a)) * .1, -L, .02)))], [.05, .045, .01], sub=1))
    XW(M, join(BE, 'beard'), 'beard', lambda x, y, z, v: mix(lin('#d8d4e8'), lin('#ffffff'), sstep(.5, 1.2, y)), ['head', 'chest'])
    # robe longue étoilée (bord doré)
    robe = lathe('robe', [(.001, H * .6), (.2, H * .6), (.3, H * .52), (.36, H * .3), (.5, .2), (.62, .03), (.58, .0), (.001, .0)], c=(0, 0, 0))
    def rc(x, y, z, v):
        c = mix(lin('#3a1a78'), lin('#6a2ad0'), sstep(0, H * .6, y))
        if y < .09: return lin('#ffc830')
        if abs(x) < .045 and z > 0: return lin('#ffc830')
        if (int(x * 9 + 50) * 7 + int(y * 9) * 13 + int(z * 9 + 50) * 3) % 17 == 0: return lin('#ffe9a0')
        return c
    XW(M, robe, 'robe', rc, ['chest', 'root'])
    for sd, n in ((-1, 'L'), (1, 'R')):  # grandes manches évasées
        sh = (sd * .3, H * .56, .0); ha = V((sd * .58, H * .4, .26)); sl = skin('sl%d' % sd, [sh, tuple(V(sh) + (ha - V(sh)) * .5), tuple(ha - (ha - V(sh)).normalized() * .08)], [.12, .14, .17], sub=2)
        M.X(sl, 'sleeve', lambda x, y, z, v: lin('#5a26b8') if abs(x) < .5 else lin('#ffc830'), 'arm1' + n)
    # chapeau = champignon de magicien : grand bord ondulé avec lamelles dessous + pointe haute qui se tord
    cy = H * .87
    brim = lathe('brim', [(.001, .1), (.3, .1), (.55, .04), (.7, -.08), (.74, -.17), (.7, -.18), (.45, -.06), (.001, -.03)], c=(0, cy, 0))
    for vv in brim.data.vertices:  # bord qui ondule
        x, z = vv.co.x, -vv.co.y if False else vv.co.y
    cone_pts = [(0, cy + .02, 0), (0, cy + .38, -.03), (0, cy + .72, -.12), (.05, cy + .98, -.32), (.14, cy + 1.08, -.52), (.2, cy + 1.04, -.66)]
    tip = skin('tip', cone_pts, [.42, .3, .2, .12, .06, .02], sub=2)
    def hc(x, y, z, v):
        if y < cy + .0: return lin('#f0dcc0') if abs(math.sin(math.atan2(x, z) * 34)) > .35 else lin('#b89a7a')  # lamelles
        c = mix(lin('#7a2ad8'), lin('#c040f0'), sstep(cy, cy + 1, y))
        if cy + .1 < y < cy + .19: return lin('#ffc830')  # bandeau doré
        if math.sin(x * 13 + 1) * math.sin(z * 13 + 2) * math.sin(y * 10) > .42: return lin('#ffe0f8')  # taches
        return c
    M.X(join([brim, tip], 'hat'), 'cap', hc, 'head')
    ST = [ellN('st%d' % q, (math.cos(q * 1.9) * .3, cy + .2 + q * .1, -.02 - q * .05 + math.sin(q * 1.9) * .2 * (1 - q / 8)), (.03, .03, .012), V((math.cos(q * 1.9), 0, math.sin(q * 1.9)))) for q in range(6)]
    M.X(join(ST, 'stars'), 'star', lin('#fff2a0'), 'head')
    # bâton tordu en bois avec grappe de champignons lumineux
    hx, hy, hz = .58, H * .4, .26
    SP = [(hx + .03 * math.sin(q * 1.3), -.0 + q * .22, hz + .03 * math.cos(q * 1.3)) for q in range(11)]
    SP += [(hx + .1, SP[-1][1] + .1, hz), (hx + .05, SP[-1][1] + .2, hz - .02)]
    M.X(skin('staff', SP, [.035] * (len(SP) - 2) + [.03, .025], sub=1), 'wood', lambda x, y, z, v: mix(lin('#4a2a14'), lin('#8a5a30'), .5 + .5 * math.sin(y * 30)), 'arm1R')
    top = SP[-1]; ORB = []
    for q in range(5):
        a = q * 1.3; c = (top[0] + math.cos(a) * .09, top[1] + .04 + (q % 2) * .06, top[2] + math.sin(a) * .09)
        ORB.append(lathe('om%d' % q, [(.001, .09), (.05, .085), (.08, .05), (.075, .035), (.02, .04), (.018, -.03), (.001, -.03)], c=c))
    M.X(join(ORB, 'orb'), 'orb', lambda x, y, z, v: lin('#60fff0') if y > top[1] + .06 else lin('#d0fff8'), 'arm1R')
    SPO = [ellN('spr%d' % q, (math.cos(q * 1.4) * (.55 + q % 3 * .1), .4 + q * .13, math.sin(q * 1.4) * .45), (.022,) * 3, V((0, 1, 0))) for q in range(9)]
    M.X(join(SPO, 'spores'), 'spore', lin('#b8ff70'), 'root')
    M.finish(idle_gen(dict(head=6, arm=6, bob=.03)), attack_gen('lunge', .7))
def necro():
    M = Mon(74, seed=74); b = M.bone
    b('root', (0, .05, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, 1.3, .05), 'root'); b('neck', (0, 1.3, .05), (0, 1.65, .2), 'chest'); b('head', (0, 1.65, .2), (0, 1.95, .45), 'neck')
    M.T('b', [(0, .1, 0), (0, .7, .02), (0, 1.3, .06), (0, 1.62, .22), (0, 1.62, .4)], [.1, .08, .07, .06, .05], ['root', 'chest', 'neck', 'head'])
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .05, .9, .03); ha = (sd * .55, .75, .15); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.04, .02], 'arm1' + n)
    M.body('b', lambda x, y, z, v: mix(lin('#3a4a2a'), lin('#5a6a3a'), sstep(0, 1.5, y)), voxel=.01, smooth=6, target=6000)
    HC = (0, 1.55, .45); M.X(ellN('heart', HC, (.18, .18, .1), V((0, -.3, 1))), 'body', lin('#3a2a3a'), 'head')
    eyeS(M, HC, 30, 8, (.055, .06, .04), sink=.1, lid=.3, lidcol=lin('#2a1a2a'))
    arcS(M, 'mouth', HC, -18, 18, -24, -24, .01, 'mouth', (.6, 1, .4))
    PT = []
    for q in range(9):
        a = q / 9 * 6.283; d = V((math.cos(a), math.sin(a) * .9 - .25, -.3)); PT.append(leaf('pt%d' % q, tuple(V(HC) + d * .12 - V((0, 0, .05))), tuple(d), (0, 0, 1), .42, .17, curl=.35))
    M.X(join(PT, 'petals'), 'petal', lambda x, y, z, v: mix(lin('#6a2a8a'), lin('#2a1a3a'), sstep(.2, .5, (V((x, y, z)) - V(HC)).length)), 'head')
    LV = [leaf('lv%d' % q, (0, .4 + q * .3, .02), ((-1) ** q, .3, .2), (0, 1, 0), .4, .14, curl=.3) for q in range(3)]
    M.X(join(LV, 'lvs'), 'leaf', leaf_col('#4a6a2a', '#2a3a1a'), 'chest')
    GL = [ellN('gl%d' % q, (math.cos(q * 1.9) * .45, .3 + q * .2, math.sin(q * 1.9) * .35), (.035,) * 3, V((0, 1, 0))) for q in range(7)]
    M.X(join(GL, 'glow'), 'glow', lin('#b0ff60'), 'root')
    M.finish(idle_gen(dict(head=8, arm=10, breath=.02)), attack_gen('lunge', .8))
def brais():
    M = Mon(42, seed=42); b = M.bone
    b('root', (0, .1, 0), (0, .5, 0)); b('chest', (0, .5, 0), (0, .8, 0), 'root'); b('head', (0, .8, 0), (0, 1.2, 0), 'chest')
    body = rock('ember', (0, .5, 0), (.52, .46, .48), seed=4, sub=3, rough=.09)
    def ec(x, y, z, v):
        c = mix(lin('#3a2a2a'), lin('#5a3a30'), .5 + .5 * nz(x, y, z, 6))
        if abs(nz(x, y, z, 4)) < .06: c = lin('#ff7a10')  # fissures lumineuses
        return c
    M.X(body, 'body', ec, 'chest', smooth=False); M.done_objs = [body]
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('foot' + n, (sd * .2, .1, .1), (sd * .22, .03, .3), 'root'); M.X(rock('ft%d' % sd, (sd * .24, .06, .2), (.13, .07, .15), seed=sd + 5, sub=2), 'body', ec, 'foot' + n, smooth=False)
        b('arm1' + n, (sd * .4, .5, .05), (sd * .65, .4, .2), 'chest'); M.X(rock('ar%d' % sd, (sd * .62, .42, .18), (.1, .1, .1), seed=sd + 9, sub=2), 'body', ec, 'arm1' + n, smooth=False)
    c = (0, .52, 0); eyeS(M, c, 26, 6, (.1, .11, .055), sink=.2)
    arcS(M, 'mouth', c, -16, 16, -20, -20, .012, 'mouth', (1, .5, .1))
    FL = [flame('f%d' % q, (math.cos(q * 1.257) * .2, .88, math.sin(q * 1.257) * .2 - .02), .45 - (q % 2) * .12, .13, lean=(math.cos(q * 1.257) * .1, 0, math.sin(q * 1.257) * .1 - .05)) for q in range(5)] + [flame('fc', (0, .9, 0), .6, .16, lean=(0, 0, -.06))]
    M.X(join(FL, 'flame'), 'flame', fire_col(.9, 1.45), 'head')
    M.finish(idle_gen(dict(head=4, arm=8, bob=.03)), attack_gen('lunge', .7))
def volc():
    M = Mon(43, seed=43); b = M.bone
    b('root', (0, .5, -.4), (0, .7, 0)); b('spine', (0, .7, 0), (0, .8, .4), 'root'); b('chest', (0, .8, .4), (0, .85, .7), 'spine'); b('neck', (0, .85, .7), (0, .85, .9), 'chest'); b('head', (0, .85, .9), (0, .9, 1.3), 'neck')
    vb = lathe('vbody', [(.95, 0), (.9, .3), (.7, .8), (.45, 1.25), (.32, 1.42), (.22, 1.38), (.18, 1.2), (.001, 1.15)], c=(0, .1, -.1), seg=36)
    def vc(x, y, z, v):
        c = mix(lin('#4a3a34'), lin('#6a5048'), .5 + .5 * nz(x, y, z, 5))
        if y > 1.3: c = lin('#ff6a10')
        for k in range(4):
            a = k * 1.57 + .4; dx = x - math.cos(a) * (1.5 - y) * .55; dz = z + .1 - math.sin(a) * (1.5 - y) * .55
            if math.hypot(dx, dz) < .07 and y > .5: c = lin('#ff7a10')
        return c
    M.X(vb, 'body', vc, 'spine'); M.done_objs = [vb]
    HC = (0, .85, .95); HR = (.4, .35, .38); M.X(rock('head', HC, HR, seed=7, sub=3, rough=.08), 'body', vc, 'head', smooth=False)
    for sd, n in ((-1, 'L'), (1, 'R')):
        for fz, fn in ((.5, 'f'), (-.6, 'h')):
            b(fn + 'leg1' + n, (sd * .7, .5, fz), (sd * .75, .05, fz), 'chest' if fn == 'f' else 'root'); M.X(rock(fn + 'l%d' % sd, (sd * .75, .2, fz), (.22, .25, .22), seed=sd * 3 + (fz > 0), sub=2), 'body', vc, fn + 'leg1' + n, smooth=False)
    M.done_objs = [vb] + [o for o, _, _, _ in M.objs if o.name.startswith('head')]
    eyeS(M, HC, 28, 10, (.08, .075, .05), sink=.25, lid=.25, lidcol=lin('#3a2a24'), tilt=-10)
    arcS(M, 'mouth', HC, -22, 22, -24, -24, .015, 'mouth', (1, .5, .1))
    SM = [ellN('sm%d' % q, (math.sin(q) * .1, 1.6 + q * .2, -.1 - q * .05), (.15 + q * .04,) * 3, V((0, 1, 0))) for q in range(4)]
    M.X(join(SM, 'smoke'), 'smoke', lin('#6a6068'), 'spine')
    LV = [flame('lv%d' % q, (math.cos(q * 2.1) * .12, 1.35, math.sin(q * 2.1) * .12 - .1), .3, .1) for q in range(3)]
    M.X(join(LV, 'lava'), 'flame', fire_col(1.35, 1.7), 'spine')
    M.finish(idle_gen(dict(head=3, breath=.015)), attack_gen('roar', .6))
mush(40); wizard(); necro(); brais(); volc()
