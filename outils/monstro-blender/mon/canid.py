# 48 OMBRELUNE (loup de l'ombre, lune au front), 82 XOLOTO (chien nu à crête, grandes oreilles, collier de fleurs), 85 COYOTO (coyote à bandana), 83 PIÑATOU (âne-piñata à franges, chapeau de fête)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def canid(st):
    M = Mon(st, seed=st)
    if st == 48: P = dict(L=.62, H=.95, W=.25, leg=.085, head=.3, hy=.42, hz=.32, snout=.55, snoutTip=.36, neckR=.2, tail=[(0, 1.0, -.62), (0, .9, -.95), (0, .75, -1.25), (0, .62, -1.45)], tailR=[.12, .14, .12, .06])
    elif st == 82: P = dict(L=.55, H=.85, W=.2, leg=.07, head=.26, hy=.45, hz=.3, snout=.6, snoutTip=.3, neckR=.14, tail=[(0, .9, -.55), (0, 1.05, -.8), (0, 1.15, -1.0)], tailR=[.05, .035, .02])
    elif st == 85: P = dict(L=.58, H=.9, W=.22, leg=.075, head=.27, hy=.42, hz=.3, snout=.62, snoutTip=.3, neckR=.16, tail=[(0, .95, -.6), (0, .8, -.9), (0, .6, -1.15), (0, .45, -1.3)], tailR=[.1, .13, .11, .05])
    else: P = dict(L=.6, H=1.0, W=.28, leg=.085, head=.3, hy=.5, hz=.3, snout=.55, snoutTip=.4, neckR=.2, tail=[(0, 1.05, -.6), (0, .85, -.8), (0, .6, -.88)], tailR=[.05, .04, .03])
    HC, HR = quad(M, P)
    if st == 82: ea = ears(M, HC, HR, 36, 44, .42, .14, tip=(.12, 0, -.03))
    elif st == 83: ea = ears(M, HC, HR, 30, 50, .5, .11, tip=(.1, 0, -.12))
    else: ea = ears(M, HC, HR, 34, 46, .3, .12, tip=(.04, 0, -.05))
    if st in (48, 85):
        for sd in (-1, 1):
            for q in range(3): tuftC(M, 'b', tuple(onE(HC, HR, sd * (65 + q * 10), -20 + q * 10, -.03)[0]), (sd * .9, -.3, -.1), .14, .06, 'head')
        for q in range(6): tuftC(M, 'b', (0, P['H'] + .1 + q * .03, P['L'] * .75 + .1 - q * .03), (0, -.3, 1), .16, .07, 'chest')
    if st == 82:
        for q in range(6): tuftC(M, 'b', tuple(onE(HC, HR, 0, 40 - q * 22, -.03)[0]), (0, 1, -.3), .14, .05, 'head')  # crête
    if st == 48: c1, c2, c3 = lin('#3a3a5a'), lin('#1a1a30'), lin('#5a5a80')
    elif st == 82: c1, c2, c3 = lin('#4a4a52'), lin('#2a2a30'), lin('#6a6a74')
    elif st == 85: c1, c2, c3 = lin('#c8945a'), lin('#8a5a30'), lin('#f4e0c0')
    else: c1, c2, c3 = lin('#ff6ab0'), lin('#40c0ff'), lin('#ffd030')
    def pc(x, y, z, v):
        if st == 83:  # bandes de papier coloré de la piñata
            k = int((y * 6 + 20)) % 4; c = [c1, c2, c3, lin('#80e060')][k]; return mix(c, lin('#ffffff'), .1 * nz(x, y, z, 9))
        c = mix(c1, c2, sstep(0, -.4, z) * .5 + sstep(.8, 1.4, y) * .2)
        if z > .3 and y < P['H'] + .1 and abs(x) < .2: c = mix(c, c3, .7)
        if st == 85 and y < .25: c = mix(c, c2, .5)
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=12000)
    for sd, (p, t) in zip((-1, 1), ea):
        o = ellN('ein%d' % sd, p.lerp(t, .38) + V((0, 0, .04)), (.05, (t - p).length * .28, .02), V((sd * .25, .1, 1)), up=tuple((t - p).normalized()))
        M.X(o, 'ein', lin('#ff9ab0') if st != 48 else lin('#6a6aa0'), 'ear1' + ('L' if sd < 0 else 'R'))
    eyeS(M, HC, 32, 16, (.07, .075, .045), sink=.3, tilt=(12 if st == 48 else 0), lid=(.15 if st == 48 else 0), lidcol=c2)
    S1 = P['_snout']; M.X(ellN('nose', (0, S1[1] + .02, S1[2] + .06), (.05, .035, .035), V((0, .3, 1))), 'nose', lin('#1a1014'), 'head')
    arcS(M, 'mouth', (0, S1[1] - .04, S1[2] - .1), -26, 26, -20, -20, .01, 'mouth', (.15, .03, .05))
    if st == 48:
        p, nn = surf(M, HC, 0, 40); moon = tor('moon', p + nn * .01, .07, .02, nn); bm = bmesh.new(); bm.from_mesh(moon.data); cc = G(*(p + V((.04, 0, 0))))
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co - cc).length < .06], context='VERTS'); bm.to_mesh(moon.data); bm.free(); M.X(moon, 'glow', lin('#e0f0ff'), 'head')
        # crinière de l'ombre : mèches sombres à pointes bleu nuit (cou, épaules, dos, queue)
        rnd = random.Random(48); a0, t0 = M.B['neck']; ch = M.B['chest'][0]
        for q in range(220):
            t = rnd.random(); c = a0.lerp(t0, t) if q < 150 else ch.lerp(M.B['root'][0], rnd.random())
            ph = rnd.uniform(-2.4, 2.4); d = V((math.sin(ph), math.cos(ph) * .8 + .2, 0)).normalized()
            if q >= 150: d = V((math.sin(ph) * .6, 1, 0)).normalized()
            p_ = c + d * (.24 if q < 100 else .22); dir_ = (d * .7 + V((0, -.2, -1))).normalized()
            feather(tuple(p_), tuple(dir_), tuple(d), rnd.uniform(.22, .38) * (1.3 if q < 100 else .8), rnd.uniform(.06, .085), lin('#1a1a30'), lin('#3a3a60'), lin('#8a9ae0'), bend=-.05)
        for k, bn in enumerate(('tail1', 'tail2', 'tail3')):
            a, tt = M.B[bn]
            for q in range(22):
                ph = rnd.uniform(-3.14, 3.14); d = V((math.sin(ph), math.cos(ph), 0)); p_ = a.lerp(tt, rnd.random()) + d * (.1 - k * .02)
                feather(tuple(p_), tuple(((tt - a).normalized() + d * .4).normalized()), tuple(d), .2, .06, lin('#1a1a30'), lin('#3a3a60'), lin('#8a9ae0'), bend=-.03)
        fm = feather_mesh('mane', .006); XW(M, fm, 'feaMane', None, ['neck', 'chest', 'root', 'tail1', 'tail2', 'tail3', 'head'], .14)
    if st == 82:
        FL = []
        for q in range(9):
            a = q / 9 * 6.283; c = V((0, P['H'] + .18, P['L'] * .75 + .1)) + V((math.cos(a) * .2, math.sin(a) * .18, 0))
            for k in range(6): FL.append(ellN('f%d%d' % (q, k), c + V((math.cos(k) * .03, math.sin(k) * .03, .03)), (.04, .04, .02), V((math.cos(a), math.sin(a), .6))))
        M.X(join(FL, 'flowers'), 'flower', lin('#ffa020'), 'chest')
        for sd in (-1, 1): M.X(tor('brace%d' % sd, (sd * .15, .3, .43), .085, .02, (0, 1, 0)), 'gold', lin('#ffc830'), 'fleg2' + ('L' if sd < 0 else 'R'))
    if st == 85:
        M.X(tor('band', (0, P['H'] + .15, P['L'] * .75 + .15), .2, .05, (0, .4, 1)), 'cloth', lin('#e02a3a'), 'chest')
        M.X(cone('bandtip', (0, P['H'] + .05, P['L'] * .75 + .3), (0, P['H'] - .15, P['L'] * .75 + .36), .1), 'cloth', lin('#e02a3a'), 'chest')
    if st == 83:
        hat = lathe('hat', [(.001, .4), (.12, .05), (.13, 0), (.001, 0)], c=(0, HC[1] + HR[1] * .9, HC[2] - .05)); M.X(hat, 'hat', lambda x, y, z, v: [lin('#ff4a8a'), lin('#ffd030'), lin('#40c0ff')][int(y * 20) % 3], 'head')
        M.X(ellN('pom', (0, HC[1] + HR[1] * .9 + .42, HC[2] - .05), (.05, .05, .05), V((0, 1, 0))), 'gold', lin('#ffd030'), 'head')
        for sd in (-1, 1):
            for fn in ('f', 'h'):
                bn = fn + 'paw' + ('L' if sd < 0 else 'R'); a, t = M.B[bn]; M.X(ellN('hoof' + fn + str(sd), (a.x, .05, a.z + .06), (.09, .05, .1), V((0, 1, 0))), 'hoof', lin('#3a2a20'), bn)
    M.finish(idle_gen(dict(head=6, tail=16, ear=10)), attack_gen('lunge'))
for st in (48, 82, 85, 83): canid(st)
