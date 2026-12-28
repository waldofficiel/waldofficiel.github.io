# 15 CHENILOU (chenille monarque), 16 COCOONIX (chrysalide jade à points d'or suspendue à une branche), 17 PAPILLUM (papillon monarque)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
BK = lin('#18141c'); YE = lin('#ffd030'); WH = lin('#fbfaf2'); OR = lin('#ff8a10'); OR2 = lin('#e05a08'); JADE = lin('#5ad890'); JADE2 = lin('#2aa868'); GOLD = lin('#ffd040')
def bands(x, y, z, axis):
    t = axis * 26; s = math.sin(t)
    c = BK if s > .45 else (YE if s > -.1 else WH)
    return c
def chen():
    M = Mon(15, seed=15); b = M.bone
    # corps en S, couché puis tête relevée : chaîne de segments
    pts = [(0, .2, -1.0), (0, .2, -.7), (0, .22, -.4), (0, .26, -.1), (0, .4, .15), (0, .66, .3), (0, .86, .34)]
    b('root', pts[1], pts[3]); b('spine', pts[3], pts[4], 'root'); b('chest', pts[4], pts[5], 'spine'); HC = (0, 1.02, .38); HR = (.3, .28, .28)
    b('neck', pts[5], pts[6], 'chest'); b('head', pts[6], (0, 1.3, .4), 'neck'); M.chain('tail', [pts[1], pts[0], (0, .25, -1.25)], 'root')
    rads = [.17, .2, .22, .23, .22, .21, .2]
    for i, p in enumerate(pts):
        bn = ['tail2', 'tail1', 'root', 'root', 'spine', 'chest', 'neck'][i]; M.E('b', p, (rads[i], rads[i] * .95, rads[i] * 1.0), bn)
        if i < len(pts) - 1:
            q = tuple((V(p) + V(pts[i + 1])) / 2); M.E('b', q, (rads[i] * .93, rads[i] * .9, rads[i] * .9), bn)
    M.E('b', HC, HR, 'head')
    for i in range(6):  # petites pattes
        p = V(pts[i]) if i < 4 else V(pts[min(i, 4)])
        for sd in (-1, 1):
            if i < 4: M.E('b', (sd * .16, .06, p.z + .05), (.05, .06, .05), ['tail2', 'tail1', 'root', 'root'][i])
    # longueur le long du corps pour les bandes
    def axis_of(x, y, z):
        best = 9; acc = 0; tot = 0
        for i in range(len(pts) - 1):
            a = V(pts[i]); b2 = V(pts[i + 1]); d, t = seg_d(V((x, y, z)), a, b2, 0, 0)
            if d < best: best = d; tot = acc + t * (b2 - a).length
            acc += (b2 - a).length
        return tot
    def pc(x, y, z, v):
        if y > HC[1] - HR[1] * .8 and z > .1: return mix(BK, lin('#2a2430'), .5) if abs(x) > .0 else BK
        c = bands(x, y, z, axis_of(x, y, z))
        if y < .08: c = mix(c, BK, .7)
        return c
    M.body('b', pc, voxel=.012, smooth=8, target=10000)
    # tête : face jaune et noire, gros yeux mignons, antennes noires (avant et arrière)
    M.eye(HC, HR, 30, 8, (.09, .1, .05), sink=.3)
    M.smile(HC, (HR[0] * 1.01, HR[1] * 1.01, HR[2] * 1.01), w=20, pitch=-30, curve=8, rad=.01, col=lin('#ffe080'))
    for sd in (-1, 1):
        p, nn = onE(HC, HR, sd * 22, 60, -.02); M.X(skin('ant%d' % sd, [tuple(p), tuple(p + V((sd * .08, .18, .05))), tuple(p + V((sd * .18, .28, .02)))], [.025, .02, .015], sub=1), 'horn', BK, 'head')
        M.X(skin('ant2%d' % sd, [(sd * .06, .38, -.95), (sd * .1, .55, -1.05), (sd * .18, .62, -1.15)], [.022, .018, .012], sub=1), 'horn', BK, 'tail1')
        for q in range(2): p2, n2 = onE(HC, HR, sd * (55 + q * 15), 15 - q * 20, .0); M.X(ellN('fs%d%d' % (sd, q), p2, (.05, .03, .02), n2), 'spot', YE, 'head')
    M.finish(idle_gen(dict(head=8, tail=10, breath=.04)), attack_gen('lunge', .6))
def coco():
    M = Mon(16, seed=16); b = M.bone
    # perchoir + branche, chrysalide suspendue
    b('root', (0, .02, 0), (0, .4, 0)); b('spine', (0, 1.95, 0), (0, 1.5, 0), 'root'); b('chest', (0, 1.5, 0), (0, .8, .0), 'spine'); b('head', (0, 1.5, .0), (0, 1.1, .25), 'chest')
    body = lathe('chry', [(.001, 0), (.1, .06), (.24, .25), (.32, .5), (.34, .72), (.3, .92), (.2, 1.05), (.1, 1.12), (.03, 1.16)], c=(0, .52, 0), seg=40, sx=1, sz=.88)
    def pc(x, y, z, v):
        c = mix(JADE2, JADE, sstep(.6, 1.4, y)); c = mix(c, lin('#9af0c0'), sstep(.6, .95, math.sin(y * 14 + x * 3) * .5 + .5) * .25)
        if abs(y - 1.38) < .03: c = mix(c, BK, .85)  # couronne noire
        if abs(y - 1.38) < .045 and abs(y - 1.38) > .03: c = GOLD
        return c
    M.X(body, 'body', pc, 'chest')
    M.eye((0, 1.1, 0), (.34, .3, .3), 26, 0, (.09, .1, .05), bone='head', sink=.25)
    M.smile((0, 1.1, 0), (.335, .3, .3), w=16, pitch=-22, curve=6, rad=.01, bone='head')
    for q in range(14):
        a = q / 14 * 2 * math.pi; y = 1.38 + (.0 if q % 2 else .02); M.X(ellN('dot%d' % q, (math.cos(a) * .3, y, math.sin(a) * .27), (.025, .025, .012), V((math.cos(a), 0, math.sin(a)))), 'gold', GOLD, 'chest')
    for q in range(5):
        a = q / 5 * 2 * math.pi + .3; M.X(ellN('dt2%d' % q, (math.cos(a) * .3, .82, math.sin(a) * .27), (.02, .02, .01), V((math.cos(a), 0, math.sin(a)))), 'gold', GOLD, 'chest')
    M.X(skin('silk', [(0, 1.66, 0), (0, 1.95, 0)], [.03, .02], sub=1), 'silk', lin('#e8f0e0'), 'spine')
    br = skin('branch', [(-.6, 1.96, 0), (-.2, 1.98, .02), (.2, 1.95, -.02), (.6, 1.98, 0)], [.06, .055, .05, .04], sub=1)
    post = skin('post', [(-.5, .02, 0), (-.52, 1.0, 0), (-.56, 1.96, 0)], [.07, .06, .06], sub=1)
    base = ellN('base', (-.5, .03, 0), (.25, .25, .04), V((0, 1, 0)))
    M.X(join([br, post], 'wood'), 'wood', lambda x, y, z, v: mix(lin('#6a4428'), lin('#4a2a18'), .5 + .5 * math.sin(y * 30 + x * 20)), 'root'); M.X(base, 'moss', lin('#6aa040'), 'root')
    LV = [leaf('l%d' % q, (.1 + q * .2, 1.98, 0), (.3, .4, (-1) ** q), (0, 1, 0), .2, .08) for q in range(3)]
    M.X(join(LV, 'leaves'), 'leaf', leaf_col(), 'root')
    def idle(t, pb): rot(pb, 'spine', z=4 * S(t)); rot(pb, 'chest', z=3 * S(t - .1)); rot(pb, 'head', x=2 * S(t))
    def att(t, pb): r = math.sin(t * math.pi); rot(pb, 'spine', x=-18 * r); rot(pb, 'chest', x=8 * r)
    M.finish(idle, att)
def papi():
    M = Mon(17, seed=17); b = M.bone
    b('root', (0, 1.0, -.4), (0, 1.1, 0)); b('chest', (0, 1.1, 0), (0, 1.25, .25), 'root'); b('neck', (0, 1.25, .25), (0, 1.32, .32), 'chest'); HC = (0, 1.45, .42); HR = (.2, .2, .2)
    b('head', (0, 1.32, .32), (0, 1.65, .45), 'neck')
    M.E('b', (0, 1.15, .1), (.15, .16, .22), 'chest'); M.T('b', [(0, 1.1, -.05), (0, 1.0, -.45), (0, .92, -.75)], [.13, .1, .05], 'root'); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        for q in range(3):
            z0 = .14 - q * .1; b('arm%d%s' % (q + 1, n) if q == 0 else 'leg%d%s' % (q, n), (sd * .1, 1.05, z0), (sd * .25, .82, z0 + .05), 'chest')
            M.T('b', [(sd * .1, 1.05, z0), (sd * .26, .85, z0 + .06), (sd * .3, .62, z0 + .02)], [.025, .02, .015], 'arm1' + n if q == 0 else 'leg%d%s' % (q, n), sub=1)
    def pc(x, y, z, v):
        c = mix(BK, lin('#3a3440'), .3)
        if abs(x) < .05 and y > 1.0: c = mix(c, WH, .0)
        if (int((z + 2) * 18) % 3 == 0) and y < 1.1: c = mix(c, WH, .3)
        return c
    M.body('b', pc, voxel=.012, smooth=6, target=7000)
    # duvet blanc tacheté sur le thorax
    for q in range(10):
        a = q / 10 * 6.28; M.X(ellN('fz%d' % q, (math.cos(a) * .12, 1.2 + math.sin(a) * .1, .2), (.03, .03, .015), V((math.cos(a), math.sin(a), .5))), 'spot', WH, 'chest')
    # ailes peintes (grilles), monarque : orange, nervures noires, bordure noire à points blancs
    def wing(name, sd, upper):
        nu, nv = 30, 26; vs = []; fs = []; cols = []
        ax = .95 if upper else .72; ay = .95 if upper else .7
        for i in range(nu + 1):
            for j in range(nv + 1):
                u = i / nu; v_ = j / nv
                ang = math.radians((70 if upper else -20) - v_ * (95 if upper else 85)); r = u * (ax if upper else ax) * (1 - .25 * math.sin(v_ * math.pi * 2) ** 2 * (0 if upper else 1))
                shape = (.75 + .25 * math.sin(v_ * math.pi)) if upper else (.8 + .2 * math.sin(v_ * math.pi))
                x = sd * (.1 + math.cos(ang) * r * shape); y = 1.15 + math.sin(ang) * r * shape * (ay / ax) * 1.2; z = (.08 if upper else -.08) - u * u * .15 + math.sin(u * math.pi) * .05
                vs.append(G(x, y, z))
                vein = abs(math.sin(v_ * math.pi * 6 + u * 1.2))
                c = OR if u < .6 else OR2
                if vein < .16 and u > .12: c = BK
                if abs(u - .45) < .02 and v_ > .2: c = BK
                if u > .82: c = BK
                if u > .87 and u < .97 and (j % 2 == 0): c = WH
                if upper and u > .7 and v_ < .25 and (i + j) % 3 == 0: c = WH
                cols.append(c)
        for i in range(nu):
            for j in range(nv):
                a = i * (nv + 1) + j; fs.append((a, a + nv + 1, a + nv + 2, a + 1))
        o = mesh_obj(name, vs, fs); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .012; so.offset = 0; apply_all(o)
        ca = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); n0 = len(cols)
        for k in range(len(o.data.vertices)): c = cols[k % n0]; ca.data[k].color = (c[0], c[1], c[2], 1)
        return o
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.bone('wing1' + n, (sd * .1, 1.15, 0), (sd * .8, 1.6, 0), 'chest'); M.bone('wing2' + n, (sd * .1, 1.1, -.05), (sd * .65, .7, -.1), 'chest')
        XW(M, wing('wu%d' % sd, sd, True), 'membW', None, ['wing1' + n], .2); XW(M, wing('wl%d' % sd, sd, False), 'membW', None, ['wing2' + n], .2)
    M.eye(HC, HR, 38, 8, (.075, .085, .05), sink=.25)
    M.smile(HC, (HR[0] * 1.01, HR[1] * 1.01, HR[2] * 1.01), w=20, pitch=-28, curve=7, rad=.008, col=lin('#ffe0a0'))
    for sd in (-1, 1):
        p, nn = onE(HC, HR, sd * 18, 60, -.01); M.X(skin('ant%d' % sd, [tuple(p), tuple(p + V((sd * .1, .25, .08))), tuple(p + V((sd * .22, .42, .1)))], [.012, .01, .008], sub=1), 'horn', BK, 'head')
        M.X(ellN('club%d' % sd, p + V((sd * .22, .42, .1)), (.035, .035, .035), V((0, 1, 0))), 'horn', BK, 'head')
    M.X(skin('prob', [(0, 1.36, .58), (0, 1.25, .64), (0, 1.22, .58), (0, 1.27, .55)], [.008, .007, .006, .005], sub=1), 'horn', lin('#3a2a20'), 'head')
    def idle(t, pb):
        idle_gen(dict(head=5, breath=.02, bob=.06))(t, pb)
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, z=0, y=sg * 28 * S(t * 2), x=0); rot(pb, 'wing2' + sd, y=sg * 24 * S(t * 2 - .05))
    def att(t, pb):
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 45 * S(t * 2)); rot(pb, 'wing2' + sd, y=sg * 40 * S(t * 2 - .05))
        rot(pb, 'chest', x=-15 * math.sin(t * math.pi))
    M.finish(idle, att)
chen(); coco(); papi()
