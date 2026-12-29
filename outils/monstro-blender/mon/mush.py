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
def wizard():  # 41 CHAMPIMAGE = Champichou devenu vieux mage : SON chapeau de champignon rouge à pois = chapeau de mage, barbe, robe violette + écharpe dorée, bâton à flamme
    M = Mon(41, seed=41); b = M.bone; H = 1.9
    b('root', (0, .1, 0), (0, H * .4, 0)); b('chest', (0, H * .4, 0), (0, H * .62, 0), 'root'); b('head', (0, H * .62, 0), (0, H, 0), 'chest')
    M.T('b', [(0, .05, 0), (0, H * .45, 0), (0, H * .7, .0)], [.36, .38, .33], ['root', 'chest'])
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('foot' + n, (sd * .16, .12, .05), (sd * .18, .03, .28), 'root'); M.E('b', (sd * .18, .07, .14), (.13, .08, .17), 'foot' + n)
        sh = (sd * .34, H * .5, .03); ha = (sd * .72, H * .36, .26); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.1, .08], 'arm1' + n); M.E('b', ha, (.085, .08, .085), 'arm1' + n)
    M.body('b', lambda x, y, z, v: mix(lin('#e8d6b4'), lin('#fff2d8'), sstep(0, H * .6, y)), voxel=.011, smooth=8, target=7000)
    fc = (0, H * .55, .05)
    eyeS(M, fc, 26, 6, (.1, .11, .06), sink=.3, tilt=0, lid=0, lidcol=lin('#e8d8b0'))  # grands yeux de Champichou
    arcS(M, 'mouth', fc, -12, 12, -14, -14, .009, 'mouth', (.2, .05, .08))
    for sd in (-1, 1): p, nn = surf(M, fc, sd * 46, -6); M.X(ellN('bl%d' % sd, p, (.05, .035, .01), nn), 'blush', lin('#ffaab8'), 'head')
    # moustache + grande barbe blanche qui tombe sur la robe
    BE = []
    for q in range(11):
        a = (q - 5) * 9; p0, n0 = surf(M, fc, a, -24); L = .26 + .07 * math.cos((q - 5) * .4)
        BE.append(skin('bd%d' % q, [tuple(p0), tuple(V(p0) + V((math.sin(math.radians(a)) * .07, -L * .5, .1))), tuple(V(p0) + V((math.sin(math.radians(a)) * .04, -L, .07)))], [.055, .05, .012], sub=1))
    for sd in (-1, 1):
        p0, n0 = surf(M, fc, sd * 8, -17)
        BE.append(skin('mu%d' % sd, [tuple(p0), tuple(V(p0) + V((sd * .12, -.03, .04))), tuple(V(p0) + V((sd * .2, -.1, .0)))], [.035, .03, .008], sub=1))
    XW(M, join(BE, 'beard'), 'beard', lambda x, y, z, v: mix(lin('#e4dccc'), lin('#ffffff'), sstep(.6, 1.1, y)), ['head', 'chest'])
    # robe violette + écharpe dorée en travers
    robe = lathe('robe', [(.001, H * .52), (.3, H * .52), (.4, H * .42), (.44, H * .25), (.54, .15), (.6, .03), (.56, .0), (.001, .0)], c=(0, 0, 0))
    def rc(x, y, z, v):
        c = mix(lin('#4a2a70'), lin('#7a4aa8'), sstep(0, H * .5, y))
        if y < .07: return lin('#3a1a58')
        if abs(x) < .012 and z > 0 and y < H * .3: return lin('#2a1440')
        return c
    XW(M, robe, 'robe', rc, ['chest', 'root'])
    def rr(y):
        P = [(.4, H * .42), (.44, H * .25), (.54, .15)]
        for (r0, y0), (r1, y1) in zip(P, P[1:]):
            if y1 <= y <= y0: return r0 + (r1 - r0) * (y0 - y) / (y0 - y1)
        return .4
    yb = H * .3; rb = rr(yb)
    bt = XW(M, tor('belt', (0, yb, 0), rb + .02, .04, (0, 1, 0)), 'sash', lin('#ffc030'), ['chest', 'root']); bt['nofit'] = 1
    bk = XW(M, ellN('buckle', (0, yb, rb + .055), (.07, .06, .025), V((0, 0, 1))), 'sash', lin('#ffe070'), ['chest', 'root']); bk['nofit'] = 1
    robe['nofit'] = 1
    for sd, n in ((-1, 'L'), (1, 'R')):  # manches larges
        sh = (sd * .34, H * .5, .03); ha = V((sd * .72, H * .36, .26)); sl = skin('sl%d' % sd, [sh, tuple(V(sh) + (ha - V(sh)) * .5), tuple(ha - (ha - V(sh)).normalized() * .07)], [.13, .15, .17], sub=2)
        M.X(sl, 'sleeve', lin('#6a3a98'), 'arm1' + n)
    # LE CHAPEAU = le chapeau de champignon de Champichou en grand (dôme rouge à gros pois blancs, pointe douce de mage)
    R = .82; cy = H * .69
    PR = [(.001, R * .98), (R * .2, R * .9), (R * .45, R * .7), (R * .72, R * .42), (R * .92, R * .16), (R, R * .02), (R * .97, -.04), (R * .7, -.07), (R * .3, -.05), (.001, -.05)]
    cap = lathe('cap', PR, c=(0, cy, 0))
    M.X(cap, 'cap', lambda x, y, z, v: (lin('#c89868') if abs(math.sin(math.atan2(x, z) * 34)) > .35 else lin('#8a6040')) if y < cy + .005 else mix(lin('#b02a1a'), lin('#e2552e'), sstep(cy, cy + R * .9, y)), 'head')
    def cpt(t, ph):  # point du dessus du chapeau, t de 0 (sommet) à 5 (bord)
        i = min(int(t), 4); f = t - i; r0, y0 = PR[i]; r1, y1 = PR[i + 1]; r = r0 + (r1 - r0) * f; y = y0 + (y1 - y0) * f
        p = V((math.sin(ph) * r, cy + y, math.cos(ph) * r)); tg = V((math.sin(ph) * (r1 - r0), y1 - y0, math.cos(ph) * (r1 - r0)))
        n = tg.cross(V((math.cos(ph), 0, -math.sin(ph)))).normalized()
        if n.y < 0: n = -n
        return p + n * .006, n
    DOTS = []
    for q, (t, ph, s) in enumerate([(1.6, .3, .12), (1.8, 1.5, .11), (2.2, -1.2, .12), (3.3, .7, .08), (3.4, -.5, .09), (2.6, 2.6, .11), (2.4, -2.7, .12), (1.7, 3.5, .1), (3.5, 1.9, .08), (3.6, -1.9, .08), (3.2, 3.1, .09), (1.1, -2.2, .09)]):
        p, n = cpt(t, ph); DOTS.append(ellN('dot%d' % q, p, (s, s * .85, .018), n))
    M.X(join(DOTS, 'dots'), 'dots', lin('#fff4e4'), 'head')
    # bâton tordu avec flamme magique au bout
    hx, hy, hz = .72 - .25 * H * .36, H * .36, .26
    SP = [(hx + q * .05 + .025 * math.sin(q * 1.5), q * .2, hz + .03 * math.cos(q * 1.5)) for q in range(12)]
    M.X(skin('staff', SP, [.038] * len(SP), sub=1), 'wood', lambda x, y, z, v: mix(lin('#4a2a14'), lin('#7a4a24'), .5 + .5 * math.sin(y * 30)), 'arm1R')
    top = SP[-1]
    M.X(tor('ring', (top[0], top[1] + .02, top[2]), .07, .02, (0, 1, 0)), 'wood', lin('#5a3418'), 'arm1R')
    M.X(lathe('orb', [(.001, .3), (.04, .22), (.09, .12), (.1, .06), (.07, .02), (.001, .0)], c=(top[0], top[1] + .03, top[2])), 'orb', lambda x, y, z, v: mix(lin('#ff9a20'), lin('#fff0a0'), sstep(top[1], top[1] + .25, y)), 'arm1R')
    FL = [ellN('fl%d' % q, (top[0] + math.cos(q * 2.3) * .16, top[1] + .1 + q * .06, top[2] + math.sin(q * 2.3) * .1), (.03,) * 3, V((0, 1, 0))) for q in range(5)]
    M.X(join(FL, 'star'), 'star', lin('#ffe070'), 'arm1R')
    SPO = [ellN('spr%d' % q, (math.cos(q * 1.4) * (.6 + q % 3 * .1), .4 + q * .13, math.sin(q * 1.4) * .5), (.022,) * 3, V((0, 1, 0))) for q in range(8)]
    M.X(join(SPO, 'spores'), 'spore', lin('#f8e070'), 'root')
    M.finish(idle_gen(dict(head=5, arm=6, bob=.03)), attack_gen('lunge', .7))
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
