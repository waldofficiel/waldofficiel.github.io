# 23 CACTOUPI (bébé saguaro lutteur masqué, pot de terre cuite) ; 24 CACTORRO (saguaro catcheur : masque, sombrero, ceinture dorée, bras en chandelier)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
GR = lin('#4aa848'); GR2 = lin('#2a7a34'); RED = lin('#e02a3a'); GOLD = lin('#ffc830'); WH = lin('#fff8e8')
def ribs(x, z, n=12):
    a = math.atan2(x, z); return .5 + .5 * math.cos(a * n)
def build(st):
    M = Mon(st, seed=st); b = M.bone; big = st == 24
    H = 1.0 if not big else 2.1; R0 = .36 if not big else .34
    b('root', (0, .1, 0), (0, H * .45, 0)); b('chest', (0, H * .45, 0), (0, H * .75, 0), 'root'); b('head', (0, H * .7, 0), (0, H + .1, 0), 'chest')
    # tronc à côtes (ellipsoïdes empilées puis côtes peintes + petites arêtes)
    if not big:
        M.E('b', (0, .7, 0), (.38, .48, .38), 'chest'); M.E('b', (0, .4, 0), (.36, .25, .36), 'root')
    else:
        M.T('b', [(0, .25, 0), (0, 1.0, 0), (0, 1.7, 0), (0, 2.05, 0)], [.36, .38, .36, .3], ['root', 'chest', 'head'])
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .3, 1.25, 0); el = (sd * .72, 1.25, .05); ha = (sd * .75, 1.75, .1)
            b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
            M.T('b', [sh, el], [.17, .17], 'arm1' + n); M.T('b', [el, ha, (ha[0], ha[1] + .12, ha[2])], [.17, .16, .13], 'arm2' + n)
            hp = (sd * .18, .45, 0); an = (sd * .2, .08, .05); b('leg1' + n, hp, an, 'root'); M.T('b', [hp, an], [.16, .14], 'leg1' + n); M.E('b', (sd * .2, .07, .12), (.15, .08, .2), 'leg1' + n)
    if not big:
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .3, .72, 0); ha = (sd * .5, .92, .08); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha, (ha[0], ha[1] + .08, ha[2])], [.1, .09, .07], 'arm1' + n)
    def pc(x, y, z, v):
        c = mix(GR2, GR, ribs(x, z, 12) ** .6); c = mix(c, lin('#7ad070'), sstep(.6, 1.0, ribs(x, z, 12)) * .3)
        if y < (.15 if big else .3) and not big: c = GR2
        return c
    M.body('b', pc, voxel=.012, smooth=6, target=9000)
    HC = (0, .78 if not big else 1.8, .0); HR = (.38, .4, .38) if not big else (.36, .34, .37)
    # masque de catcheur (coque rouge sur le visage) : ellipsoïde plaquée à l'avant
    mk = ellN('mask', (0, HC[1] + .02, HC[2] + HR[2] * .3), (HR[0] * .88, HR[1] * .7, HR[2] * .8), V((0, 0, 1)), seg=64)
    bm = bmesh.new(); bm.from_mesh(mk.data); cz = G(0, 0, HC[2] + HR[2] * .2)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > cz.y], context='VERTS'); bm.to_mesh(mk.data); bm.free(); fixn(mk)
    def mkc(x, y, z, v):
        c = RED
        if abs(abs(x) - .2) < .015 and y > HC[1] + .05: c = GOLD
        if abs(x) < .012: c = WH
        return c
    M.X(mk, 'mask', mkc, 'head')
    M.eye((HC[0], HC[1], HC[2]), (HR[0] * 1.06, HR[1] * 1.06, HR[2] * 1.06), 28, 8, (.075, .085, .05) if not big else (.07, .075, .045), sink=.15, tilt=(0 if not big else 10), lid=(0 if not big else .12), lidcol=RED)
    M.smile(HC, (HR[0] * 1.06, HR[1] * 1.06, HR[2] * 1.06), w=22 if not big else 26, pitch=-26, curve=8, rad=.012)
    for sd in (-1, 1):  # contours blancs autour des yeux du masque
        p, nn = onE(HC, (HR[0] * 1.06, HR[1] * 1.06, HR[2] * 1.06), sd * 28, 8, .005); M.X(tor('ring%d' % sd, p, .11 if not big else .09, .012, nn), 'mask', WH, 'head')
    # épines blanches + fleurs
    SP = []; rnd = random.Random(st)
    for q in range(60 if big else 30):
        a = rnd.random() * 6.283; y = rnd.uniform(.3, 1.1 if not big else 1.95)
        r_ = (.38 if not big else .37) * (1 if not big else 1)
        if not big and (y > 1.1 or y < .3): continue
        if abs(math.sin(a)) < .35 and math.cos(a) > 0 and y > H * .55 - (0 if not big else .2): continue  # pas sur le visage
        n = V((math.sin(a), 0, math.cos(a))); p = V((0, y, 0)) + n * r_
        SP.append(cone('sp%d' % q, tuple(p), tuple(p + n * .06 + V((0, .02, 0))), .008))
    M.X(join(SP, 'spines'), 'spine', WH, 'chest', smooth=False)
    if not big:  # pot de terre cuite
        pot = lathe('pot', [(.001, 0), (.28, 0), (.36, .24), (.41, .26), (.41, .31), (.36, .31), (.3, .28), (.001, .28)], c=(0, -.02, 0)); M.X(pot, 'pot', lambda x, y, z, v: lin('#d0703a') if y < .26 else lin('#e8844a'), 'root')
        fl = [ellN('fp%d' % q, (math.cos(q * 1.26) * .07, 1.18, math.sin(q * 1.26) * .07), (.05, .05, .015), V((0, 1, .2))) for q in range(5)]
        M.X(join(fl, 'flw'), 'flower', lin('#ff6ab0'), 'head'); M.X(ellN('fc', (0, 1.19, 0), (.03, .03, .02), V((0, 1, 0))), 'gold', GOLD, 'head')
    else:  # sombrero + ceinture de champion
        som = lathe('som', [(.001, .38), (.14, .36), (.22, .2), (.26, .05), (.6, .03), (.66, .06), (.68, .02), (.62, -.01), (.001, -.01)], c=(0, 2.12, 0))
        M.X(som, 'hat', lambda x, y, z, v: lin('#f0c860') if not (abs(y - 2.2) < .03) else RED, 'head')
        M.X(tor('belt', (0, .72, 0), .38, .07, (0, 1, 0)), 'gold', GOLD, 'root'); M.X(ellN('buckle', (0, .72, .42), (.16, .12, .04), V((0, 0, 1))), 'gold', lin('#ffe070'), 'root')
        M.X(ellN('gem', (0, .72, .46), (.05, .05, .02), V((0, 0, 1))), 'gem', RED, 'root')
        fl = [ellN('fp%d' % q, (.15 + math.cos(q * 1.26) * .06, 2.08, .3 + math.sin(q * 1.26) * .06), (.045, .045, .015), V((0, .3, 1))) for q in range(5)]
        M.X(join(fl, 'flw'), 'flower', lin('#ff6ab0'), 'head')
    M.finish(idle_gen(dict(head=4, arm=8, breath=.02, bob=.0)), attack_gen('punch' if big else 'lunge'))
for st in (23, 24): build(st)
