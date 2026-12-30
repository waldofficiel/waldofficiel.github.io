# 50 PIXELOR / 71 CORROMPIX (créatures en pixels 3D), 61 LAPINOU, 62 LAPINSTAR, 63 SCORPIX, 64 TORTULIT, 65 PUPUCE
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def vox(name, cells, s):  # cubes à couleurs : cells = [(x,y,z,col)]
    vs = []; fs = []; cs = []
    for (x, y, z, c) in cells:
        o = len(vs)
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1): vs.append(G(x * s + dx * s, y * s + dy * s, z * s + dz * s)); cs.append(c)
        for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)): fs.append(tuple(o + i for i in f))
    ob = mesh_obj(name, vs, fs); fixn(ob); ca = ob.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for i, c in enumerate(cs): ca.data[i].color = (c[0], c[1], c[2], 1)
    for p in ob.data.polygons: p.use_smooth = False
    return ob
def pixel(st):
    M = Mon(st, seed=st); b = M.bone; dark = st == 71; s = .1
    b('root', (0, .1, 0), (0, .6, 0)); b('chest', (0, .6, 0), (0, .9, 0), 'root'); b('head', (0, .9, 0), (0, 1.6, 0), 'chest')
    C1 = lin('#ffd040') if not dark else lin('#1a1424'); C2 = lin('#ff9a20') if not dark else lin('#3a2a4a'); EYE = lin('#1a1020') if not dark else lin('#80ff40'); WH = lin('#ffffff')
    body = []; head = []
    for x in range(-3, 3):
        for y in range(0, 6):
            for z in range(-2, 3):
                body.append((x, y, z, C1 if (x + y + z) % 3 else C2))
    for x in range(-4, 4):
        for y in range(6, 13):
            for z in range(-3, 4):
                if (abs(x + .5) > 3.2 and abs(y - 9.5) > 2.6): continue
                c = C1 if (x * 7 + y * 3 + z) % 4 else C2
                if z == 3 and y in (9, 10) and x in ((-3, -2) if not dark else (-1, 0)): c = EYE
                if z == 3 and y in (9, 10) and x in ((1, 2) if not dark else ()): c = EYE
                if z == 3 and y == 10 and x in (-2, 2): c = WH if not dark else c
                if z == 3 and y == 7 and -2 <= x <= 1: c = lin('#c02a3a') if not dark else lin('#80ff40')
                head.append((x, y, z, c))
    for sd in (-1, 1):
        for y in range(13, 16): head.append(((2 if sd > 0 else -3), y, 0, C1)); head.append(((3 if sd > 0 else -4), y, 0, C2))
    bd = vox('vbody', body, s); hd = vox('vhead', head, s)
    M.X(bd, 'vox', None, 'chest', smooth=False); M.X(hd, 'vox', None, 'head', smooth=False)
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('foot' + n, (sd * .15, .1, 0), (sd * .15, 0, .2), 'root'); M.X(vox('ft%d' % sd, [((-2 if sd < 0 else 0) + i, -1, j, C2) for i in range(2) for j in range(-1, 2)], s), 'vox', None, 'foot' + n, smooth=False)
        b('arm1' + n, (sd * .3, .45, 0), (sd * .5, .35, 0), 'chest'); M.X(vox('ar%d' % sd, [((3 if sd > 0 else -5) + i, 3, 0, C2) for i in range(2)], s), 'vox', None, 'arm1' + n, smooth=False)
    FL = [vox('fp%d' % q, [(math.cos(q) * 6, 4 + q * 2, math.sin(q) * 6, C2 if not dark else lin('#80ff40'))], .07) for q in range(6)]
    M.X(join(FL, 'float'), 'vox', None, 'root', smooth=False)
    M.finish(idle_gen(dict(head=6, arm=10, bob=.05)), attack_gen('lunge', .7))
def lapin(st):
    M = Mon(st, seed=st); b = M.bone; star = st == 62
    WH = lin('#fbf6f8'); PK = lin('#ffb0c8'); PU = lin('#c890ff')
    hy = .95 if not star else 1.78; HR = (.4, .36, .36) if not star else (.33, .3, .31); HC = (0, hy, .08)
    b('root', (0, .35 if not star else .8, 0), (0, .55 if not star else 1.2, 0)); b('chest', b and M.B['root'][1], (0, hy - HR[1] * .7, .05), 'root'); b('neck', (0, hy - HR[1] * .7, .05), (0, hy - HR[1] * .5, .07), 'chest'); b('head', (0, hy - HR[1] * .5, .07), (0, hy + HR[1], .08), 'neck')
    if not star: M.E('b', (0, .42, 0), (.42, .4, .4), 'root')
    else:
        M.E('b', (0, .86, 0), (.36, .3, .3), 'root'); M.E('b', (0, 1.18, .02), (.36, .34, .3), 'chest'); M.E('b', (0, 1.38, .05), (.34, .14, .24), 'chest'); M.T('b', [(0, 1.42, .03), (0, 1.6, .06)], [.17, .16], 'neck')
    M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        base = V(onE(HC, HR, sd * 22, 62, -.03)[0]); droop = (not star and sd < 0)
        tip = base + (V((sd * .35, .15, -.1)) if droop else V((sd * .1, .55 if not star else .5, -.05)))
        b('ear1' + n, tuple(base), tuple(tip), 'head'); M.T('b', [tuple(base), tuple(base.lerp(tip, .5) + (V((0, .1, 0)) if droop else V())), tuple(tip)], [.07, .09, .05], 'ear1' + n)
        if not star:
            sh = (sd * .3, .55, .1); ha = (sd * .38, .42, .3); b('arm1' + n, sh, ha, 'chest'); M.T('b', [sh, ha], [.07, .06], 'arm1' + n)
            b('foot' + n, (sd * .2, .15, .1), (sd * .22, .04, .4), 'root'); M.E('b', (sd * .22, .06, .22), (.12, .07, .2), 'foot' + n)
        else:
            sh = (sd * .24, 1.45, .04); el = (sd * .42, 1.2, .15); ha = (sd * .55, 1.45, .25); b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); M.T('b', [sh, el, ha], [.075, .06, .05], ['arm1' + n, 'arm2' + n]); M.E('b', ha, (.075, .07, .07), 'arm2' + n)
            hp = (sd * .15, .82, 0); kn = (sd * .2, .45, .12); an = (sd * .18, .08, 0); b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n)
            M.Mu('b', hp, kn, .15, .16, 'leg1' + n); M.T('b', [kn, an], [.11, .08], 'leg2' + n); M.E('b', (sd * .18, .06, .15), (.1, .06, .22), 'leg2' + n)
    M.chain('tail', [(0, .35 if not star else .82, -.38 if not star else -.22), (0, .38 if not star else .85, -.5 if not star else -.32)], 'root'); M.E('b', (0, .38 if not star else .85, -.42 if not star else -.27), (.1, .1, .1), 'tail1')
    def pc(x, y, z, v):
        c = WH
        if star and 1.0 < y < 1.58 and abs(x) < .4 and not (abs(x) < .07 and z > .1):  # veste à paillettes
            c = mix(lin('#8a3ae0'), lin('#d080ff'), .5 + .5 * math.sin(x * 60) * math.sin(y * 60 + z * 40))
            if nz(x, y, z, 30) > .7: c = lin('#fff0a0')
        if star and y < .13: c = mix(lin('#ff4ab0'), WH, sstep(.09, .12, y))  # baskets
        if star and y > 1.0 and z > .12 and abs(x) < .07: c = lin('#fff4fa')  # col
        if abs(x) > .05 and y > hy + HR[1] * .4 and z > 0: c = mix(c, PK, .0)
        return mix(c, lin('#e8e0f0'), sstep(0, -.3, z) * .5)
    M.body('b', pc, voxel=.011, smooth=10, target=9000)
    for sd, n in ((-1, 'L'), (1, 'R')):
        a, t = M.B['ear1' + n]; M.X(ellN('ein%d' % sd, a.lerp(t, .5) + V((0, 0, .05)), (.04, (t - a).length * .38, .015), V((0, 0, 1)), up=tuple((t - a).normalized())), 'ein', PK, 'ear1' + n)
    eyeS(M, HC, 30, 6, (.1, .11, .055) if not star else (.07, .08, .045), sink=.3)
    p, nn = surf(M, HC, 0, -12); M.X(ellN('nose', p, (.03, .022, .02), nn), 'nose', PK, 'head')
    arcS(M, 'm1', HC, -14, 0, -20, -26, .009, 'mouth', (.2, .05, .1)); arcS(M, 'm2', HC, 0, 14, -26, -20, .009, 'mouth', (.2, .05, .1))
    if not star:
        p, nn = surf(M, HC, 0, 30); M.X(ellN('star', p, (.06, .06, .01), nn), 'gold', lin('#ffd040'), 'head')
    else:
        for sd in (-1, 1):
            p, nn = surf(M, HC, sd * 26, 48); M.X(ellN('gl%d' % sd, p + nn * .02, (.09, .08, .02), nn), 'glass', lin('#ff5ab8'), 'head')
        for q in range(5): M.X(ellN('btn%d' % q, (0, 1.12 + q * .08, .27 - abs(q - 2) * .01), (.018, .018, .01), V((0, 0, 1))), 'gold', lin('#ffd040'), 'chest')
        p, nn = surf(M, HC, -78, 10); M.X(tor('ring', p + nn * .01 + V((0, -.06, 0)), .03, .008, V((1, 0, 0))), 'gold', lin('#ffd040'), 'head')
        M.X(tor('belt', (0, .95, 0), .27, .035, (0, 1, 0)), 'gold', lin('#ffc830'), 'root')
    M.finish(idle_gen(dict(head=6, arm=8, ear=12, bob=.04 if not star else .02)), attack_gen('lunge' if not star else 'spin'))
def scorp():
    M = Mon(63, seed=63); b = M.bone; PU = lin('#8a4ac0'); PU2 = lin('#4a2a7a'); GN = lin('#a0ff40')
    b('root', (0, .4, -.3), (0, .42, .1)); b('chest', (0, .42, .1), (0, .45, .45), 'root'); b('head', (0, .45, .45), (0, .5, .8), 'chest')
    HC = (0, .5, .62); HR = (.28, .2, .26); M.E('b', (0, .4, 0), (.38, .2, .48), 'root'); M.E('b', HC, HR, 'head')
    tp = [(0, .42, -.4), (0, .6, -.75), (0, .95, -.9), (0, 1.25, -.75), (0, 1.38, -.45), (0, 1.32, -.2)]
    M.chain('tail', tp, 'root')
    M.T('b', tp, [.14, .13, .12, .11, .1, .08], ['tail%d' % (i + 1) for i in range(5)])
    for i in range(len(tp) - 1): M.E('b', tuple((V(tp[i]) + V(tp[i + 1])) / 2), (.15 - i * .012,) * 3, 'tail%d' % (i + 1))
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .3, .45, .5); el = (sd * .55, .5, .7); ha = (sd * .45, .52, 1.0)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); M.T('b', [sh, el, ha], [.06, .07, .06], ['arm1' + n, 'arm2' + n]); M.E('b', ha, (.14, .1, .16), 'arm2' + n)
        for k in range(4):
            z0 = .25 - k * .2; M.bone('leg%d%s' % (k + 1, n), (sd * .3, .38, z0), (sd * .62, .02, z0 + .05), 'root'); M.T('b', [(sd * .3, .38, z0), (sd * .52, .35, z0 + .02), (sd * .62, .03, z0 + .06)], [.04, .035, .025], 'leg%d%s' % (k + 1, n))
    def pc(x, y, z, v):
        c = mix(PU, PU2, sstep(.3, .6, y) * .5)
        if abs(math.sin(z * 14)) < .12 and z < .3 and y > .4: c = mix(c, PU2, .6)
        return c
    M.body('b', pc, voxel=.011, smooth=8, target=11000)
    eyeS(M, HC, 26, 18, (.08, .09, .05), sink=.3, tilt=8)
    arcS(M, 'mouth', HC, -18, 18, -10, -10, .01, 'mouth', (.15, .03, .05))
    for sd, n in ((-1, 'L'), (1, 'R')):
        ha = M.B['arm2' + n][1]; M.X(cone('pin%d' % sd, tuple(ha + V((sd * .05, .02, .08))), tuple(ha + V((sd * .02, .03, .28))), .07), 'body2', PU2, 'arm2' + n)
    tl = V(tp[-1]); M.X(cone('sting', tuple(tl), tuple(tl + V((0, -.12, .25))), .07, bend=(0, -.05, 0)), 'horn', lin('#2a1a3a'), 'tail5')
    M.X(ellN('drop', tl + V((0, -.16, .3)), (.04, .05, .04), V((0, 1, 0))), 'toxic', GN, 'tail5')
    M.finish(idle_gen(dict(head=4, tail=10, arm=8)), attack_gen('lunge'))
def tortu():
    M = Mon(64, seed=64); b = M.bone; GN = lin('#6ab050'); GN2 = lin('#3a7a34'); SH = lin('#8a6a3a'); SH2 = lin('#5a4024')
    b('root', (0, .5, -.3), (0, .55, .2)); b('chest', (0, .55, .2), (0, .55, .5), 'root'); b('neck', (0, .55, .5), (0, .6, .75), 'chest'); HC = (0, .68, .88); HR = (.25, .22, .24); b('head', (0, .6, .75), (0, .75, 1.1), 'neck')
    M.E('b', (0, .42, 0), (.55, .25, .6), 'root'); M.T('b', [(0, .5, .4), (0, .62, .75)], [.15, .14], 'neck'); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        for fz, fn in ((.35, 'f'), (-.4, 'h')):
            M.bone(fn + 'leg1' + n, (sd * .4, .35, fz), (sd * .5, .02, fz + .05), 'chest' if fn == 'f' else 'root'); M.T('b', [(sd * .38, .35, fz), (sd * .5, .1, fz + .05)], [.13, .12], fn + 'leg1' + n); M.E('b', (sd * .5, .06, fz + .1), (.13, .07, .15), fn + 'leg1' + n)
    M.chain('tail', [(0, .4, -.6), (0, .35, -.8)], 'root'); M.T('b', [(0, .4, -.55), (0, .35, -.8)], [.07, .03], 'tail1')
    M.body('b', lambda x, y, z, v: mix(GN, GN2, sstep(0, -.4, z) * .4), voxel=.012, smooth=8, target=8000)
    shell = lathe('shell', [(.001, .45), (.35, .42), (.6, .25), (.68, .05), (.66, 0), (.001, 0)], c=(0, .45, -.05), sz=1.1)
    def shc(x, y, z, v):
        h = abs(math.sin(x * 9) * math.sin(z * 9)) ; c = mix(SH2, SH, sstep(.15, .4, h))
        if y < .55: c = mix(c, lin('#c8a860'), .5)
        return c
    M.X(shell, 'shell', shc, 'root'); M.done_objs.append(shell)
    eyeS(M, HC, 34, 10, (.07, .075, .045), sink=.3)
    arcS(M, 'mouth', HC, -20, 20, -18, -18, .01, 'mouth', (.15, .03, .05))
    tr = [skin('trunk', [(0, .88, -.05), (0, 1.25, -.05)], [.06, .04], sub=1)]
    for q in range(5): tr.append(ellN('crown%d' % q, (math.cos(q * 1.26) * .15, 1.32 + (q % 2) * .06, -.05 + math.sin(q * 1.26) * .15), (.17, .14, .17), V((0, 1, 0))))
    M.X(join(tr[:1], 'tr'), 'wood', lin('#6a4428'), 'root'); M.X(join(tr[1:], 'cr'), 'leaf', lambda x, y, z, v: mix(lin('#5ab840'), lin('#2a8a30'), .5 + .5 * nz(x, y, z, 9)), 'root')
    fl = [ellN('fl%d' % q, (math.cos(q * 2) * .45, .82 - abs(math.cos(q * 2)) * .2, math.sin(q * 2) * .45 - .05), (.04, .04, .015), V((math.cos(q * 2), 1, math.sin(q * 2)))) for q in range(6)]
    M.X(join(fl, 'fl'), 'flower', lambda x, y, z, v: [lin('#ff6ab0'), lin('#ffd040'), lin('#ffffff')][int((x + 2) * 5) % 3], 'root')
    M.finish(idle_gen(dict(head=5, tail=10, breath=.015)), attack_gen('lunge', .6))
def pupuce():
    M = Mon(65, seed=65); b = M.bone; PK = lin('#ffd0e8'); PK2 = lin('#ff9ac8'); WH = lin('#fff6fa')
    b('root', (0, .1, 0), (0, .55, 0)); b('chest', (0, .55, 0), (0, .8, 0), 'root'); b('head', (0, .55, .02), (0, 1.2, .05), 'chest')
    HC = (0, .6, .03); HR = (.5, .47, .46); M.E('b', HC, HR, 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        base = V(onE(HC, HR, sd * 40, 45, -.04)[0]); tip = base + V((sd * .32, .32, -.05)); b('ear1' + n, tuple(base), tuple(tip), 'head'); M.T('b', [tuple(base), tuple(base.lerp(tip, .5)), tuple(tip)], [.13, .14, .07], 'ear1' + n)
        b('foot' + n, (sd * .2, .15, .1), (sd * .22, .03, .3), 'root'); M.E('b', (sd * .2, .14, .18), (.13, .1, .15), 'foot' + n)
        sh = (sd * .4, .45, .15); ha = (sd * .5, .4, .3); b('arm1' + n, sh, ha, 'chest'); M.E('b', ha, (.1, .09, .1), 'arm1' + n)
    tp = [(0, .35, -.45), (0, .55, -.65), (0, .8, -.62)]; M.chain('tail', tp, 'root'); M.T('b', tp, [.05, .04, .03], ['tail1', 'tail2'])
    for q in range(16):
        a = q / 16 * 6.283; tuftC(M, 'b', tuple(onE(HC, HR, math.degrees(a), -20 + (q % 3) * 25, -.04)[0]), (math.sin(a) * .7, .1, math.cos(a) * .7), .1, .06, 'head')
    M.body('b', lambda x, y, z, v: mix(PK, WH, sstep(-.1, .4, z) * sstep(.9, .3, y) * .8), voxel=.011, smooth=10, target=9000)
    for sd, n in ((-1, 'L'), (1, 'R')):
        a, t = M.B['ear1' + n]; M.X(ellN('ein%d' % sd, a.lerp(t, .5) + V((0, 0, .08)), (.07, (t - a).length * .35, .015), V((sd * .1, 0, 1)), up=tuple((t - a).normalized())), 'ein', PK2, 'ear1' + n)
    eyeS(M, HC, 28, 4, (.13, .15, .06), sink=.3)
    arcS(M, 'm1', HC, -12, 0, -18, -24, .01, 'mouth', (.3, .05, .15)); arcS(M, 'm2', HC, 0, 12, -24, -18, .01, 'mouth', (.3, .05, .15))
    for sd in (-1, 1): p, nn = surf(M, HC, sd * 46, -14); M.X(ellN('bl%d' % sd, p, (.08, .05, .012), nn), 'blush', PK2, 'head')
    bow = [ellN('bw%d' % sd, (sd * .16, 1.05, .0), (.15, .09, .05), V((sd * .3, .2, 1)), up=(sd, .3, 0)) for sd in (-1, 1)] + [ellN('bwc', (0, 1.05, .02), (.05, .05, .05), V((0, 0, 1)))]
    M.X(join(bow, 'bow'), 'cloth', lin('#ff4a9a'), 'head')
    tl = V(tp[-1]); ht = [ellN('h%d' % sd, tl + V((sd * .04, .03, 0)), (.05, .05, .03), V((0, 0, 1))) for sd in (-1, 1)] + [cone('hb', tuple(tl + V((0, .02, 0))), tuple(tl + V((0, -.08, 0))), .065)]
    M.X(join(ht, 'heart'), 'cloth', lin('#ff4a9a'), 'tail2')
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.bone('wing1' + n, (sd * .3, .75, -.35), (sd * .7, .95, -.5), 'chest')
        w = [ellN('w%d%d' % (sd, q), (sd * (.5 + q * .12), .9 - q * .2, -.5), (.2 - q * .05, .12 - q * .02, .015), V((0, 0, 1)), up=(sd * .7, .7, 0)) for q in range(2)]
        XW(M, join(w, 'wg%d' % sd), 'membW', lin('#e8f4ff'), ['wing1' + n], .3)
    def idle(t, pb):
        idle_gen(dict(head=6, tail=14, ear=10, bob=.03))(t, pb)
        for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 25 * S(t * 3))
    M.finish(idle, attack_gen('lunge', .6))
pixel(50); pixel(71); lapin(61); lapin(62); scorp(); tortu(); pupuce()
