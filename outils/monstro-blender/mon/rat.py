# 13 RATOUILLE (petit rat gris assis avec son fromage), 14 RATBOSS (caïd debout : cache-œil, dent et boucle d'oreille en or, chaîne)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def build(st):
    M = Mon(st, seed=st); b = M.bone; boss = st in (14, 67); tox = st in (66, 67)
    hy = 1.25 if not boss else (2.05 if st == 14 else 1.8); HR = (.3, .27, .3) if not boss else (.27, .25, .3); HC = (0, hy, .12 if not boss else (.2 if st == 14 else .55))
    p0 = .42 if not boss else .78; ch = .85 if not boss else 1.55
    b('root', (0, p0, -.05), (0, (p0 + ch) / 2, 0)); b('spine', (0, (p0 + ch) / 2, 0), (0, ch, .05), 'root'); b('chest', (0, ch, .05), (0, ch + .15, .08), 'spine')
    b('neck', (0, ch + .15, .08 + (.15 if st == 67 else 0)), (0, hy - HR[1] * .6, HC[2] - .05), 'chest'); b('head', (0, hy - HR[1] * .6, HC[2] - .05), (0, hy + HR[1], HC[2]), 'neck')
    if not boss:
        M.T('b', [(0, p0 - .2, -.05), (0, p0, -.05), (0, .72, .02), (0, ch + .04, .05)], [(.3, .28), (.41, .38), (.32, .3), (.2, .18)], ['root', 'root', 'spine'])  # corps en poire d'un seul tenant
        M.E('b', (0, p0 + .02, .06), (.36, .3, .3), 'root'); M.E('b', (0, ch + .02, .05), (.25, .22, .23), 'chest')  # cou épais : la tête tient au corps
    else:
        M.T('b', [(0, p0 - .1, -.05), (0, p0 + .12, -.02), (0, 1.15, .03), (0, ch - .05, .07), (0, ch + .1, .08)], [(.24, .2), (.3, .24), (.35, .27), (.37, .26), (.3, .22)], ['root', 'root', 'spine', 'chest'])  # tronc d'un seul tenant (plus de boules empilées)
        M.E('b', (0, 1.12, .12), (.3, .32, .22), 'spine')  # ventre
        for sd in (-1, 1): M.E('b', (sd * .3, ch + .08, .05), (.16, .14, .15), 'chest')
    M.T('b', [(0, ch + .05, .06), (0, hy - HR[1] * .5, HC[2] - .05)], [HR[0] * .6, HR[0] * .55], 'neck'); M.E('b', HC, HR, 'head')
    sn0 = (0, hy - .05, HC[2] + HR[2] * .7); sn1 = (0, hy - .1, HC[2] + HR[2] * 1.45); M.T('b', [sn0, sn1], [HR[0] * .55, HR[0] * .22], 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.E('b', (sd * HR[0] * .45, hy - .08, HC[2] + HR[2] * .55), (HR[0] * .42, HR[1] * .38, HR[2] * .35), 'head')
        b('ear1' + n, (sd * HR[0] * .6, hy + HR[1] * .7, HC[2] - .02), (sd * HR[0] * 1.3, hy + HR[1] * 1.3, HC[2] - .08), 'head')
        sh = (sd * (.18 if not boss else .36), ch + .03, .06)
        if not boss: el = (sd * .26, .72, .2); ha = (sd * .1, .74, .36)
        elif st == 14: el = (sd * .5, 1.25, .12); ha = (sd * .32, 1.12, .32)  # bras devant
        else: el = (sd * .65, 1.1, .3); ha = (sd * .6, .35, .5)  # bras démesurés qui traînent
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
        ar = .08 if not boss else (.12 if st == 14 else .15)
        M.Mu('b', sh, el, ar, ar * 1.05, 'arm1' + n); M.T('b', [el, ha], [ar * .85, ar * .7], 'arm2' + n); M.E('b', ha, (ar * .8, ar * .7, ar * .8), 'arm2' + n)
        for q in range(4): M.E('b', (ha[0] + sd * (q - 1.5) * ar * .4, ha[1] - ar * .5, ha[2] + ar * .5), (ar * .22, ar * .35, ar * .22), 'arm2' + n)
        hp = (sd * (.2 if not boss else .16), p0, 0); kn = (sd * (.3 if not boss else .2), (.28 if not boss else .45), (.25 if not boss else .1)); an = (sd * (.28 if not boss else .19), .08, (.08 if not boss else -.02)); to = (sd * .26, .03, .4)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); b('foot' + n, an, to, 'leg2' + n)
        M.Mu('b', hp, kn, .18 if not boss else .15, .2 if not boss else .16, 'leg1' + n); M.T('b', [kn, an, (an[0], .04, an[2] + .05)], [.1, .07, .06], ['leg2' + n, 'foot' + n])
        M.E('b', (to[0], .045, (an[2] + to[2]) / 2 + .03), (.09, .045, .2), 'foot' + n)
        for q in range(4): M.E('b', (to[0] + (q - 1.5) * .04, .03, to[2] + .04), (.022, .022, .04), 'foot' + n)
    tp = [(0, p0 - .1, -.3), (0, .12, -.7), (.2, .05, -1.05), (.45, .05, -1.25), (.7, .06, -1.3)]
    M.chain('tail', tp, 'root'); M.T('b', tp, [.07, .05, .04, .03, .02], ['tail1', 'tail2', 'tail3', 'tail4'])
    if boss:
        for q in range(5): tuftC(M, 'b', tuple(onE(HC, HR, (q - 2) * 14, 60, -.02)[0]), ((q - 2) * .2, 1, -.4), .18, .05, 'head')  # crête de poils
    GR = lin('#9a9aa4') if not boss else lin('#7a7484'); GR2 = lin('#5a5a64') if not boss else lin('#4a4452')
    CR = lin('#e8e2e8'); PK = lin('#ffa8b8')
    if tox: GR = lin('#4a3a5a'); GR2 = lin('#2a2036')
    def pc(x, y, z, v):
        c = mix(GR, GR2, sstep(0, -.3, z) * .5)
        if z > .08 and y < ch + .1 and abs(x) < .3: c = mix(c, CR, sstep(.08, .25, z) * .8)
        if z > HC[2] + HR[2] * .5 and y < hy: c = mix(c, CR, .6)
        if z < -.6: c = mix(c, PK, .8)
        if y < .1 and z > .1: c = mix(c, PK, .7)
        if tox and nz(x, y, z, 7) > .55: c = mix(c, lin('#90ff40'), .8)
        c = mix(c, [q * .93 for q in c], nz(x, y, z, 3) * .5 + .5)
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=11000)
    for sd, n in ((-1, 'L'), (1, 'R')):  # grandes oreilles rondes (rose dedans)
        a, t = M.B['ear1' + n]; e = ellN('ear%d' % sd, (a + t) / 2, (HR[0] * .5, HR[0] * .55, .04), V((sd * .3, .2, 1)), up=(sd * .5, 1, 0))
        if boss and sd > 0: 
            bm = bmesh.new(); bm.from_mesh(e.data); c_ = G(*((a + t) / 2 + V((sd * .1, .12, 0)))); bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co - c_).length < .09], context='VERTS'); bm.to_mesh(e.data); bm.free()  # oreille entaillée
        M.X(e, 'ear', lambda x, y, z, v: mix(GR, PK, sstep(.02, .0, abs(v.co.y) - 0) * 0 + .55), 'ear1' + n)
    M.eye(HC, HR, 34, 10, (.075, .085, .05) if not boss else (.06, .06, .045), sink=.3, lid=(0 if not boss else .3), lidcol=GR2, tilt=(0 if not boss else 14), only=(1 if st in (14, 67) else 0))
    M.X(ellN('nose', (0, sn1[1] + .02, sn1[2] + .05), (.045, .035, .035), V((0, .2, 1))), 'nose', lin('#ff7a98'), 'head')
    M.smile(sn0, (HR[0] * .55, HR[1] * .45, HR[2] * .8), w=24, pitch=-40, curve=(6 if not boss else -3), rad=.009)
    for sd in (-1, 1):
        for q in range(3):
            p = V((sd * .06, sn1[1] - .01, sn1[2] - .02)); M.X(skin('wh%d%d' % (sd, q), [tuple(p), tuple(p + V((sd * .2, .03 - q * .03, -.03))), tuple(p + V((sd * .34, .02 - q * .07, -.07)))], [.005, .004, .002], sub=1), 'whisk', lin('#f8f8f8'), 'head')
    for sd in (-1, 1):  # incisives
        M.X(ellN('inc%d' % sd, (sd * .018, sn1[1] - .07, sn1[2] - .03), (.016, .035, .01), V((0, -.2, 1))), 'tooth', lin('#ffd040') if (st == 14 and sd > 0) else lin('#fff8e0'), 'head')
    if tox:
        GN = lin('#90ff40')
        if st == 66:  # masque à gaz
            p, nn = surf(M, HC, 0, -10); M.X(ellN('mask', p + nn * .02, (.16, .13, .08), nn), 'steel', lin('#3a4a3a'), 'head')
            for sd in (-1, 1): M.X(lathe('filt%d' % sd, [(.06, 0), (.06, .08), (.001, .08)], c=tuple(p + nn * .05 + V((sd * .12, -.05, 0)))), 'steel', lin('#5a6a5a'), 'head')
            M.X(ellN('vial', (.25, .68, .42), (.05, .1, .05), V((0, 1, 0))), 'toxic', GN, 'arm2R')
        else:  # citerne toxique sur le dos + tuyaux
            tank = lathe('tank', [(.001, 0), (.22, 0), (.25, .05), (.25, .6), (.22, .65), (.001, .65)], c=(0, 1.3, -.42)); M.X(tank, 'steel', lambda x, y, z, v: GN if abs(y - 1.6) < .1 else lin('#6a5a3a'), 'chest')
            for sd in (-1, 1): M.X(skin('pipe%d' % sd, [(sd * .15, 1.85, -.4), (sd * .35, 1.75, -.1), (sd * .45, 1.55, .05)], [.035, .035, .035], sub=1), 'steel', lin('#4a4a52'), 'chest')
    elif not boss:  # fromage
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=.2, depth=.12); ch_ = bpy.context.active_object; ch_.rotation_euler = (0, 0, .3); ch_.location = G(0, .76, .44); apply_tr(ch_)
        M.X(ch_, 'cheese', lin('#ffd040'), 'arm2R', smooth=False)
        for q in range(3): M.X(ellN('hole%d' % q, (-.06 + q * .06, .79, .5), (.025, .02, .01), V((0, 0, 1))), 'hole', lin('#e0a020'), 'arm2R')
    if st == 14:
        p, nn = onE(HC, HR, -34, 10, .02)  # cache-œil + bandeau
        M.X(ellN('patch', p, (.09, .085, .02), nn), 'patch', lin('#18141c'), 'head')
        M.X(tor('strap', HC, HR[0] * 1.02, .012, (.0, .5, .86)), 'patch', lin('#18141c'), 'head')
        a, t = M.B['ear1R']; M.X(tor('ring', (a + t) / 2 + V((.05, -.06, .02)), .035, .008, (1, 0, 0)), 'gold', lin('#ffc830'), 'ear1R')
        CH = []
        for q in range(12):
            a_ = -1.2 + q / 11 * 2.4; CH.append(tor('ch%d' % q, (math.sin(a_) * .3, ch + .04 - math.cos(a_) * .14 + .1, .24 + math.cos(a_) * .1), .03, .01, (math.cos(a_), 0, -math.sin(a_))))
        CH.append(ellN('med', (0, ch - .08, .36), (.06, .06, .015), V((0, 0, 1))))
        M.X(join(CH, 'chain'), 'gold', lin('#ffc830'), 'chest')
    M.finish(idle_gen(dict(head=6, tail=10, arm=4 if not boss else 2, ear=8)), attack_gen('lunge' if not boss else 'punch'))
for st in (13, 14): build(st)  # 66-67 = Grillito / Grillachi (neo.py), ne pas écraser
