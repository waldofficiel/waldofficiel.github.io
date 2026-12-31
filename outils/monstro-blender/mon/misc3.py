# 70 VASEGUEULE (vase de boue à gueule ouverte vers le ciel), 76 AJOLITO / 77 AJOLOTÓN (axolotls), 78 COLIBRILLO (colibri irisé), 80 NOPALOU / 81 NOPALAZO (raquettes de cactus, figues)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def vase():
    M = Mon(70, seed=70); b = M.bone; BR = lin('#6a5a3a'); BR2 = lin('#4a3a24'); PU = lin('#8a4ac0')
    b('root', (0, .1, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, 1.0, 0), 'root'); b('head', (0, .9, 0), (0, 1.4, .1), 'chest'); b('jaw', (0, .9, .2), (0, 1.3, .5), 'chest')
    va = lathe('vase', [(.001, 0), (.35, 0), (.55, .25), (.62, .55), (.55, .85), (.32, 1.05), (.26, 1.15), (.34, 1.25), (.3, 1.28), (.001, 1.2)], c=(0, 0, 0), seg=40)
    def vc(x, y, z, v):
        c = mix(lin('#c8703a'), lin('#9a4a24'), sstep(.2, .9, y) * .5)
        if abs(y - .55) < .05 or abs(y - .9) < .03: c = lin('#ffd060')
        if nz(x, y, z, 5) > .35 and y > .8: c = mix(c, BR, .9)  # boue qui coule
        if y > 1.0 and abs(math.sin(math.atan2(x, z) * 7)) < .5: c = mix(c, BR, .8)
        return c
    M.X(va, 'body', vc, 'chest'); M.done_objs = [va]
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.bone('foot' + n, (sd * .3, .1, 0), (sd * .32, .0, .2), 'root'); M.X(ellN('ft%d' % sd, (sd * .3, .05, .12), (.14, .07, .16), V((0, 1, 0))), 'body', lin('#9a4a24'), 'foot' + n)
    mo = V((0, 1.27, .0)); M.X(ellN('mouth', mo, (.27, .27, .04), V((0, 1, .1))), 'mouth', lin('#2a0a1a'), 'head')
    M.X(ellN('tongue', mo + V((0, .02, .05)), (.15, .1, .05), V((0, 1, .4))), 'tongue', lin('#e85a7a'), 'head')
    for q in range(10):
        a = q / 10 * 6.283; p = V(mo) + V((math.cos(a) * .26, 0, math.sin(a) * .26))
        M.X(cone('t%d' % q, tuple(p), tuple(p + V((-math.cos(a) * .03, .12, -math.sin(a) * .03))), .03), 'tooth', lin('#f4ecd8'), 'head', smooth=False)
    eyeS(M, (0, .7, 0), 28, 5, (.11, .12, .06), sink=.3)
    p, nn = surf(M, (0, .7, 0), 0, -13); M.X(ellN('gape', p + nn * .004, (.14, .055, .012), nn), 'mouthIn', lin('#3a0a1a'), 'chest'); M.X(ellN('gtong', p + nn * .008 + V((0, -.02, 0)), (.07, .025, .008), nn), 'tongue', lin('#e85a7a'), 'chest')
    for sd in (-1, 1):  # sourcils froncés, crocs, anses-bras, coulures de boue
        arcS(M, 'br%d' % sd, (0, .7, 0), sd * 10, sd * 36, 17, 13, .02, 'brow', lin('#4a2a14'))
        p, nn = surf(M, (0, .7, 0), sd * 6, -10.5); M.X(cone('fg%d' % sd, tuple(p + nn * .012), tuple(p + nn * .012 + V((0, -.055, .01))), .022), 'tooth', lin('#f4ecd8'), 'chest', smooth=False)
        M.X(tor('handle%d' % sd, (sd * .6, .78, 0), .16, .045, (0, 0, 1)), 'body', lin('#b0582c'), 'chest')
    for q in range(7):
        a = q / 7 * 6.283 + .3; r0 = .3; top = V((math.sin(a) * r0, 1.12, math.cos(a) * r0)); L = .18 + (q % 3) * .1
        M.X(skin('drip%d' % q, [tuple(top), tuple(top + V((math.sin(a) * .2, -L, math.cos(a) * .2)))], [.04, .055], sub=2), 'mud', BR, 'chest')
    BU = [ellN('bu%d' % q, (math.cos(q * 2.2) * .5, .5 + q * .15, math.sin(q * 2.2) * .5), (.05,) * 3, V((0, 1, 0))) for q in range(5)]
    M.X(join(BU, 'bub'), 'toxic', lin('#c080ff'), 'root')
    def idle(t, pb): rot(pb, 'head', x=-6 * S(t)); pb['chest'].scale = (1 + .04 * S(t * 2), 1 - .03 * S(t * 2), 1 + .04 * S(t * 2))
    def att(t, pb): r = math.sin(t * math.pi); rot(pb, 'chest', x=-20 * r); rot(pb, 'head', x=-20 * r)
    M.finish(idle, att)
def ajolo(st):
    M = Mon(st, seed=st); b = M.bone; big = st == 77; PK = lin('#ff9cc2'); PK2 = lin('#ff6aa0'); GL = lin('#ff2a7a'); BL = lin('#fff2f8')
    if not big:
        P = dict(L=.42, H=.36, W=.26, leg=.06, head=.36, hy=.25, hz=.3, snout=.0, neckR=.22, tail=[(0, .42, -.4), (0, .42, -.75), (0, .4, -1.05)], tailR=[.17, .11, .04])
        HC, HR = quad(M, P)
        M.E('b', (HC[0], HC[1] - .02, HC[2] + .02), (HR[0] * 1.25, HR[1] * .8, HR[2] * .95), 'head')  # tête large et plate
    else:
        b('root', (0, .55, 0), (0, .9, .04)); b('chest', (0, .9, .04), (0, 1.12, .08), 'root'); HC = (0, 1.4, .2); HR = (.5, .32, .41); b('neck', (0, 1.12, .08), (0, 1.2, .12), 'chest'); b('head', (0, 1.2, .12), (0, 1.7, .2), 'neck')
        M.E('b', (0, .62, -.02), (.47, .36, .4), 'root'); M.E('b', (0, .92, .06), (.45, .36, .37), 'chest'); M.E('b', (0, 1.12, .1), (.42, .2, .32), 'chest')
        M.T('b', [(0, 1.1, .1), (0, 1.28, .14)], [.32, .34], 'neck'); M.E('b', HC, HR, 'head'); M.E('b', (0, 1.32, .42), (.36, .15, .17), 'head')
        for sd, n in ((-1, 'L'), (1, 'R')):
            sh = (sd * .4, 1.08, .08); el = (sd * .58, .88, .24); ha = (sd * .56, .78, .44); b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
            M.T('b', [sh, el, ha], [.13, .1, .08], ['arm1' + n, 'arm2' + n]); M.E('b', (sd * .38, 1.06, .08), (.15, .13, .13), 'arm1' + n)
            for k in range(4):
                a_ = math.radians(-35 + k * 23); tip = V(ha) + V((sd * math.sin(a_) * .13, -.04, math.cos(a_) * .13)); M.T('b', [ha, tuple(tip)], [.04, .03], 'arm2' + n); M.E('b', tuple(tip), (.035, .035, .035), 'arm2' + n)
            hp = (sd * .26, .5, 0); kn = (sd * .36, .3, .2); an = (sd * .3, .07, .04); b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n)
            M.T('b', [hp, kn, an], [.2, .14, .1], ['leg1' + n, 'leg2' + n]); M.E('b', (sd * .28, .45, .04), (.2, .2, .22), 'leg1' + n)
            for k in range(4):
                a_ = math.radians(-30 + k * 20); tip = V((sd * .3, .05, .07)) + V((sd * math.sin(a_) * .17, -.02, math.cos(a_) * .17)); M.T('b', [(sd * .3, .07, .07), tuple(tip)], [.05, .035], 'leg2' + n); M.E('b', tuple(tip), (.04, .035, .04), 'leg2' + n)
        tp = [(0, .55, -.32), (0, .42, -.72), (0, .3, -1.05), (0, .22, -1.32)]; M.chain('tail', tp, 'root'); M.T('b', tp, [.24, .16, .09, .03], ['tail1', 'tail2', 'tail3'])
    def col(x, y, z, v):
        c = mix(PK, BL, sstep(0, .2, z) * sstep(1.25 if big else .5, .3, y) * .75)
        if nz(x, y, z, 9) > .62 and z < .05: c = mix(c, lin('#d04a80'), .7)  # taches
        return c
    M.body('b', col, voxel=.011, smooth=10, target=11000)
    eyeS(M, HC, 52, 14, (.065, .07, .045), sink=.25)
    arcS(M, 'mouth', HC, -55, 55, -14, -14, .012, 'mouth', (.35, .06, .18))
    for sd in (-1, 1):  # branchies : 3 tiges à franges de chaque côté
        for q in range(3):
            base = V(HC) + V((sd * HR[0] * .8, HR[1] * (.35 - q * .38), -HR[2] * .3)); d = V((sd * .9, .75 - q * .55, -.5)).normalized(); Lg = .42 if big else .26
            M.X(skin('gst%d%d' % (sd, q), [tuple(base), tuple(base + d * Lg)], [.045 if big else .03, .015], sub=1), 'gill', GL, 'head')
            for k in range(7):
                t = (k + 1) / 8; pb = base + d * Lg * t
                for s2 in (-1, 1): feather(tuple(pb), tuple((d * .3 + V((0, s2 * .8, 0))).normalized()), (0, 0, 1), (.13 if big else .09) * (1.1 - t * .5), .03, PK2, GL, None, bend=.05)
    gf = feather_mesh('gills', .006); M.X(gf, 'gill2', None, 'head')
    # crête dorsale + nageoire de queue
    pts = [V(surf(M, (0, y_, 0), 180, 0)[0]) + V((0, 0, .015)) for y_ in ((1.3, 1.08, .85) if big else ())] + [V(M.B['tail1'][0]), V(M.B['tail1'][1]), V(M.B['tail2'][1])]
    vs = []; fs = []
    for i, p_ in enumerate(pts):
        h = (.09 if big else .06) * (1 + .6 * math.sin(i / max(1, len(pts) - 1) * 3.14)); vs += [tuple(p_), tuple(p_ + V((0, h, -.02)))]
        if i: fs.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    me = bpy.data.meshes.new('crest'); me.from_pydata([G(*v) for v in vs], [], fs); o = bpy.data.objects.new('crest', me); bpy.context.collection.objects.link(o)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .012; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='s')
    XW(M, o, 'fin', lin('#ffd0e4'), ['tail1', 'tail2', 'root'] + (['chest'] if big else []), .12)
    M.X(ellN('tfin', V(M.B['tail2'][1]) + V((0, 0, -.12)), (.32, .2, .022), V((1, 0, 0))), 'fin', lin('#ffd0e4'), 'tail2')
    if big:
        M.X(ellN('bubble', (.6, .9, .58), (.17, .17, .17), V((0, 1, 0))), 'water', lin('#a0e0ff'), 'arm2R')
        for q in range(5): M.X(ellN('bb%d' % q, (.6 + .05 * math.sin(q * 2), 1.1 + q * .1, .58), (.03 - q * .004,) * 3, V((0, 1, 0))), 'water', lin('#c8f0ff'), 'arm2R')
    M.finish(idle_gen(dict(head=5, tail=14, arm=6, breath=.012)), attack_gen('lunge', .7))
def colib():
    M = Mon(78, seed=78); b = M.bone; GN = lin('#22d08a'); GN2 = lin('#1e6ec0'); PK = lin('#ff2a7a'); VI = lin('#a040e0')
    b('root', (0, .9, -.2), (0, 1.0, 0)); b('chest', (0, 1.0, 0), (0, 1.2, .15), 'root'); b('neck', (0, 1.2, .15), (0, 1.3, .22), 'chest'); HC = (0, 1.42, .3); HR = (.2, .19, .2); b('head', (0, 1.3, .22), (0, 1.7, .32), 'neck')
    M.E('b', (0, 1.0, 0), (.2, .24, .32), 'chest', rot=(-25, 0, 0)); M.E('b', (0, 1.16, .14), (.17, .17, .17), 'chest'); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        hp = (sd * .07, .82, .02); an = (sd * .08, .62, .06); b('leg1' + n, hp, an, 'root'); M.T('b', [hp, an], [.035, .02], 'leg1' + n)
    M.body('b', lambda x, y, z, v: mix(mix(GN, GN2, .5 + .5 * math.sin(x * 12 + z * 8 + y * 5)), mix(PK, VI, .5 + .5 * math.sin(x * 20)), sstep(1.28, 1.18, y) * sstep(.18, .3, z)), voxel=.009, smooth=8, target=7000)
    # manteau de plumes irisées (dos et ventre) + gorge brillante
    for q in range(16):
        a_ = -1.2 + q * .16; base = V(HC) + V((math.sin(a_) * .14, -.12, .08 + math.cos(a_) * .07)); feather(tuple(base), (math.sin(a_) * .15, -1, -.25), (math.sin(a_), 0, 1), .16, .06, VI, PK, lin('#ffd0f0'), bend=.04)
    fm = feather_mesh('coatm', .005); XW(M, fm, 'feaC', None, ['chest', 'root', 'neck', 'head'], .1)
    eyeS(M, HC, 40, 12, (.07, .075, .045), sink=.3)
    p, nn = surf(M, HC, 0, -5); M.X(skin('beak', [tuple(p), tuple(p + V((0, -.06, .5)))], [.022, .005], sub=1), 'beak', lin('#2a2a30'), 'head')
    p2, n2 = surf(M, HC, 0, 70); M.X(cone('crest', tuple(p2), tuple(p2 + V((0, .12, -.18))), .04), 'crestm', VI, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        S_ = V((sd * .18, 1.15, 0)); E_ = S_ + V((sd * .25, .18, -.05)); W_ = E_ + V((sd * .32, .08, -.05))
        M.bone('wing1' + n, tuple(S_), tuple(E_), 'chest'); M.bone('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n)
        bird_wing(sd, S_, E_, W_, .7, (GN2, VI), (GN, GN2), (GN, GN2), nprim=8, nsec=6, rows=2)
        M.X(cone('toe%d' % sd, (sd * .08, .63, .06), (sd * .08, .6, .14), .012), 'beak', lin('#2a2a30'), 'leg1' + n)
    for q in range(7): feather((0, .88, -.28), (math.sin((q - 3) * .22), -.35, -1), (0, 1, 0), .4 + (abs(q - 3) == 3) * .2, .07, GN2, VI, PK, bend=.05)
    wf = feather_mesh('wf', .006); XW(M, wf, 'feaW', None, ['wing1L', 'wing2L', 'wing1R', 'wing2R', 'root'], .08)
    def idle(t, pb):
        pb['root'].location = (0, .05 * S(t), 0); rot(pb, 'head', z=8 * S(t), x=4 * S(t * 2))
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 45 * S(t * 8)); rot(pb, 'wing2' + sd, y=sg * 30 * S(t * 8 - .05))
    M.finish(idle, attack_gen('flap'))
def nopal(st):
    M = Mon(st, seed=st); b = M.bone; big = st == 81; GN = lin('#5ab048'); GN2 = lin('#3a8034')
    def pad(name, c, r, n, bone):  # raquette plate
        o = ellN(name, c, (r[0], r[1], r[2]), V(n), up=(0, 1, 0), seg=32); return o
    b('root', (0, .1, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, 1.2 if big else .9, 0), 'root'); b('head', (0, .9 if not big else 1.4, 0), (0, 1.5 if not big else 2.1, 0), 'chest')
    main = (0, .6 if not big else 1.0, 0); mr = (.45, .55, .14) if not big else (.55, .8, .16)
    M.E('b', main, mr, 'chest')
    M.E('b', (0, main[1] + mr[1] + (.25 if not big else .35), 0), (.3, .35, .11) if not big else (.4, .45, .13), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        c = (sd * (.48 if not big else .62), main[1] + (.25 if not big else .45), 0); b('arm1' + n, (sd * .3, main[1], 0), c, 'chest'); M.E('b', c, (.22, .26, .09) if not big else (.3, .36, .11), 'arm1' + n, rot=(0, 0, sd * -35))
        b('foot' + n, (sd * .15, .15, 0), (sd * .18, .02, .15), 'root'); M.E('b', (sd * .17, .1, .05), (.13, .12, .12), 'foot' + n); M.T('b', [(sd * .15, main[1] - mr[1] * .8, 0), (sd * .17, .1, .03)], [.1, .1], 'foot' + n)
    def pc(x, y, z, v):
        c = mix(GN2, GN, .5 + .5 * nz(x, y, z, 5))
        if math.sin(x * 22) * math.sin(y * 22) > .85: c = mix(c, lin('#c8e8a0'), .8)  # aréoles
        return c
    M.body('b', pc, voxel=.011, smooth=8, target=9000)
    for sd in (-1, 1): eyeS(M, (sd * .17, main[1] + .12, 0), 0, 0, (.11, .13, .06) if not big else (.1, .11, .06), sink=.3, tilt=(0 if not big else 10), only=sd, bone='chest')
    pts = []
    for q in range(9):
        t = q / 8; p, nn = surf(M, ((t - .5) * .3, main[1] - .08 - .05 * math.sin(t * math.pi), 0), 0, 0); pts.append(tuple(p + nn * .005))
    M.X(skin('mouth', pts, [.012] * 9, sub=1), 'mouth', (.15, .03, .05), 'chest')
    SP = []; rnd = random.Random(st)
    for q in range(40):
        x = rnd.uniform(-1, 1) * (.6 if big else .5); y = rnd.uniform(.2, 2.0 if big else 1.4); z = (1 if q % 2 else -1)
        p, nn = surf(M, (x, y, 0), 0 if z > 0 else 180, 0)
        if abs(p.x - x) > .2 or abs(p.y - y) > .2 or abs(p.z) > .3: continue
        SP.append(cone('sp%d' % q, tuple(p), tuple(p + nn * .06), .007))
    M.X(join(SP, 'spines'), 'spine', lin('#fff8e0'), 'chest', smooth=False)
    FG = []
    top = main[1] + mr[1] + (.25 if not big else .35) + (.35 if not big else .45)
    for q in range(3 if not big else 5): FG.append(ellN('fig%d' % q, ((q - (1 if not big else 2)) * .15, top - abs(q - (1 if not big else 2)) * .05, 0), (.07, .09, .07), V((0, 1, 0))))
    M.X(join(FG, 'figs'), 'fig', lin('#e02a5a'), 'head')
    M.finish(idle_gen(dict(head=4, arm=8, breath=.02)), attack_gen('punch' if big else 'lunge'))
import sys
WANT = [int(a) for a in sys.argv[1:]] or [70, 76, 77, 78, 80, 81]
if 70 in WANT: vase()
for q in (76, 77):
    if q in WANT: ajolo(q)
if 78 in WANT: colib()
for q in (80, 81):
    if q in WANT: nopal(q)
