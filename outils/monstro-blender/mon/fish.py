# 25 GLOUGLOU (poisson-bulle à grosses lèvres), 26 REQUINOU (requin : ouïes, dents, nageoires), 73 MORBALEINE (baleine contaminée : bernacles, souffle toxique), 86 SARDINOU (sardine debout sur sa queue)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def finshape(name, base, tip, back, w, thick=.025):  # nageoire triangulaire arrondie (deux bords courbés)
    base = V(base); tip = V(tip); back = V(back); vs = []; fs = []; n = 10
    for i in range(n + 1):
        t = i / n; a = base.lerp(tip, t); b2 = back.lerp(tip, t ** .8)
        for j in range(5):
            u = j / 4; p = a.lerp(b2, u) + (tip - base).normalized().cross(back - base).normalized() * 0
            vs.append(G(*p))
    for i in range(n):
        for j in range(4): a = i * 5 + j; fs.append((a, a + 5, a + 6, a + 1))
    o = mesh_obj(name, vs, fs); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 0; sb = o.modifiers.new('sb', 'SUBSURF'); sb.levels = 1; apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    return o
def fish_rig(M, pts):  # colonne : root au centre, spine vers la tête, queue vers l'arrière
    b = M.bone; b('root', pts[2], pts[3]); b('chest', pts[3], pts[4], 'root'); b('head', pts[4], pts[5], 'chest'); M.chain('tail', [pts[2], pts[1], pts[0]], 'root')
def glou():
    M = Mon(25, seed=25); pts = [(0, .8, -1.0), (0, .8, -.7), (0, .8, -.3), (0, .82, 0), (0, .84, .3), (0, .86, .7)]; fish_rig(M, pts)
    M.E('b', (0, .82, .02), (.58, .6, .62), 'chest'); M.T('b', [(0, .8, -.45), (0, .8, -.85)], [.2, .1], ['tail1'])
    BL = lin('#ffb030'); BL2 = lin('#ff7a10'); CR = lin('#fff0c0')
    def pc(x, y, z, v):
        c = mix(BL2, BL, sstep(.4, 1.2, y)); c = mix(c, CR, sstep(.6, .3, y) * .8)
        if (int(x * 8 + 10) + int(z * 8 + 10) + int(y * 8)) % 2 == 0 and y > .9: c = mix(c, lin('#e05a10'), .35)
        return c
    M.body('b', pc, voxel=.012, smooth=8, target=8000)
    M.eye((0, .82, .02), (.58, .6, .62), 34, 20, (.12, .13, .06), sink=.25)
    for sd in (-1, 1): M.X(ellN('lip%d' % sd, (0, .66 + sd * .055, .6), (.16, .055, .07), V((0, 0, 1))), 'lip', lin('#ff6a8a'), 'head')
    SP = []
    for q in range(30):
        a = q * 2.39996; y_ = 1 - 2 * ((q + .5) / 30); r_ = math.sqrt(1 - y_ * y_); n = V((math.cos(a) * r_, y_, math.sin(a) * r_))
        if n.z > .55: continue
        p = V((0, .82, .02)) + V((n.x * .58, n.y * .6, n.z * .62)); SP.append(cone('s%d' % q, tuple(p), tuple(p + n * .1), .03))
    M.X(join(SP, 'spk'), 'spine', lin('#fff4d0'), 'chest')
    FN = [finshape('tf', (0, .8, -.85), (0, 1.15, -1.25), (0, .45, -1.25), .2)]
    M.X(join(FN, 'tailf'), 'fin', lin('#ff9a40'), 'tail1')
    for sd in (-1, 1): XW(M, finshape('pf%d' % sd, (sd * .55, .78, .1), (sd * .85, .7, -.05), (sd * .55, .62, -.05), .1), 'fin', lin('#ff9a40'), ['chest'])
    def idle(t, pb): idle_gen(dict(head=4, tail=18, breath=.05, bob=.05))(t, pb)
    M.finish(idle, attack_gen('lunge', .6))
def req():
    M = Mon(26, seed=26); pts = [(0, 1.0, -1.25), (0, 1.0, -.85), (0, 1.0, -.35), (0, 1.02, .1), (0, 1.04, .5), (0, 1.0, .95)]; fish_rig(M, pts)
    M.T('b', [pts[0], pts[1], pts[2], pts[3], pts[4], (0, .98, .82)], [.08, .2, .34, .4, .36, .2], ['tail2', 'tail1', 'root', 'chest', 'head'])
    GY = lin('#6a8aa8'); GY2 = lin('#3a5a7a'); WH = lin('#f4f6f8')
    def pc(x, y, z, v):
        c = mix(GY, GY2, sstep(1.0, 1.4, y)); c = mix(c, WH, sstep(.95, .8, y))
        if z > .4 and z < .55 and abs(x) > .25 and y > .9 and (int(z * 60) % 3 == 0): c = GY2  # ouïes
        return c
    M.body('b', pc, voxel=.012, smooth=8, target=8000)
    eyeS(M, (0, 1.06, .55), 62, 14, (.075, .075, .05), sink=.3, tilt=14, lid=.2, lidcol=GY2)
    # sourire plein de dents
    arcS(M, 'mouth', (0, 1.0, .5), -40, 40, -25, -25, .02, 'mouth', (.15, .02, .05))
    for q in range(9):
        a = -36 + q * 9; p, nn = surf(M, (0, 1.0, .5), a, -22)
        M.X(cone('t%d' % q, tuple(p + V((0, .01, 0))), tuple(p + V((0, -.05, .01))), .018), 'tooth', lin('#ffffff'), 'head', smooth=False)
    M.X(finshape('dors', (0, 1.38, .1), (0, 1.85, -.25), (0, 1.36, -.35), .3), 'fin', GY2, 'root')
    M.X(finshape('tail', (0, 1.0, -1.15), (0, 1.55, -1.55), (0, .55, -1.45), .3), 'fin', GY2, 'tail2')
    for sd in (-1, 1): XW(M, finshape('pec%d' % sd, (sd * .32, .82, .25), (sd * .8, .5, -.05), (sd * .3, .78, -.1), .2), 'fin', GY, ['chest'])
    def idle(t, pb): idle_gen(dict(head=4, tail=16, breath=.02, bob=.04))(t, pb)
    M.finish(idle, attack_gen('lunge', 1.0))
def morb():
    M = Mon(73, seed=73); pts = [(0, 1.0, -1.6), (0, 1.0, -1.1), (0, 1.0, -.45), (0, 1.05, .2), (0, 1.05, .7), (0, 1.0, 1.25)]; fish_rig(M, pts)
    M.T('b', [pts[0], pts[1], pts[2], pts[3], pts[4], (0, .98, 1.18)], [.12, .35, .62, .7, .62, .4], ['tail2', 'tail1', 'root', 'chest', 'head'])
    PU = lin('#3a3a6a'); PU2 = lin('#22224a'); TL = lin('#7a9a8a'); GN = lin('#80ff40')
    def pc(x, y, z, v):
        c = mix(PU, PU2, sstep(1.0, 1.6, y)); c = mix(c, TL, sstep(.8, .55, y))
        if y < .75 and abs(math.sin(x * 25)) < .25: c = mix(c, PU2, .6)  # sillons
        if nz(x, y, z, 9) > .7 and y > 1.2: c = mix(c, GN, .7)  # taches toxiques
        return c
    M.body('b', pc, voxel=.014, smooth=8, target=9000)
    eyeS(M, (0, 1.1, .6), 62, 8, (.08, .08, .05), sink=.3, tilt=-8, lid=.25, lidcol=PU2)
    arcS(M, 'mouth', (0, .98, .7), -55, 55, -20, -20, .02, 'mouth', (.1, .02, .06))
    BA = []
    rnd = random.Random(7)
    for q in range(26):
        a = rnd.uniform(-2.4, 2.4); z = rnd.uniform(-.9, .9); n = V((math.sin(a), math.cos(a), 0)); p = V((0, 1.02, z)) + V((n.x * .66, n.y * .66, 0))
        if n.y < .1: continue
        BA.append(lathe('ba%d' % q, [(.001, .06), (.03, .06), (.05, .02), (.06, 0)], c=tuple(p), seg=8))
    M.X(join(BA, 'barn'), 'barn', lin('#c8c0a8'), 'root')
    M.X(finshape('tail', (0, 1.0, -1.5), (.9, 1.1, -2.0), (0, 1.0, -1.95), .3), 'fin', PU, 'tail2'); M.X(finshape('tail2', (0, 1.0, -1.5), (-.9, 1.1, -2.0), (0, 1.0, -1.95), .3), 'fin', PU, 'tail2')
    for sd in (-1, 1): XW(M, finshape('pec%d' % sd, (sd * .6, .8, .4), (sd * 1.2, .45, .1), (sd * .6, .75, .0), .25), 'fin', PU, ['chest'])
    SPW = [flame('sp%d' % q, (math.cos(q * 2.1) * .06, 1.65, .4 + math.sin(q * 2.1) * .06), .5 + q * .05, .08, lean=(math.cos(q * 2.1) * .25, 0, math.sin(q * 2.1) * .2)) for q in range(3)]
    M.X(join(SPW, 'spout'), 'toxic', lambda x, y, z, v: mix(GN, lin('#d0ff80'), sstep(1.7, 2.1, y)), 'chest')
    def idle(t, pb): idle_gen(dict(head=3, tail=10, breath=.02, bob=.03))(t, pb)
    M.finish(idle, attack_gen('lunge', .6))
def sard():
    M = Mon(86, seed=86); b = M.bone
    pts = [(0, .1, -.1), (0, .4, -.05), (0, .9, 0), (0, 1.35, .02), (0, 1.75, .02), (0, 2.05, .0)]
    b('root', pts[1], pts[2]); b('chest', pts[2], pts[3], 'root'); b('head', pts[3], pts[5], 'chest'); M.chain('tail', [pts[1], pts[0], (0, .0, -.15)], 'root')
    M.T('b', pts, [.08, .18, .28, .3, .26, .12], ['tail1', 'root', 'chest', 'head', 'head'])
    SI = lin('#c8d4e0'); SI2 = lin('#5a7a9a'); BLU = lin('#3a5a8a')
    def pc(x, y, z, v):
        c = mix(SI2, SI, sstep(-.15, .2, z)); c = mix(c, BLU, sstep(-.05, -.25, z) * .7)
        if abs(math.sin(y * 30 + z * 10)) < .1 and z < 0: c = mix(c, BLU, .4)
        return c
    M.body('b', pc, voxel=.011, smooth=8, target=7000)
    eyeS(M, (0, 1.65, .02), 62, 4, (.09, .09, .05), sink=.3)
    arcS(M, 'mouth', (0, 1.52, .0), -25, 25, -2, -2, .012, 'mouth', (.15, .02, .05))
    M.X(finshape('tail', (0, .15, -.08), (.35, -.02, -.1), (-.35, -.02, -.1), .3), 'fin', SI2, 'tail2')
    for sd in (-1, 1): XW(M, finshape('pec%d' % sd, (sd * .25, 1.2, .1), (sd * .55, 1.05, .2), (sd * .25, 1.05, .0), .15), 'fin', SI, ['chest'])
    M.X(finshape('dors', (0, 1.2, -.27), (0, 1.0, -.6), (0, .85, -.27), .2), 'fin', SI2, 'chest')
    def idle(t, pb): rot(pb, 'chest', z=6 * S(t)); rot(pb, 'head', z=-8 * S(t - .1)); rot(pb, 'root', z=4 * S(t + .1))
    def att(t, pb): r = math.sin(t * math.pi); rot(pb, 'chest', x=-30 * r); rot(pb, 'head', x=-20 * r)
    M.finish(idle, att)
glou(); req(); morb(); sard()
