# 27 FLOCON (boule de neige, cristaux, cache-oreilles), 28 YETIZ (yéti en mèches de poils, cornes, grosses mains griffues)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
SN = lin('#f4f8ff'); SN2 = lin('#a8c4e8'); IC = lin('#a8e8ff'); IC2 = lin('#4ab0ff')
def floc():
    M = Mon(27, seed=27); b = M.bone
    b('root', (0, .05, 0), (0, .5, 0)); b('chest', (0, .5, 0), (0, .9, 0), 'root'); b('head', (0, .9, 0), (0, 1.5, 0), 'chest')
    M.E('b', (0, .48, 0), (.48, .42, .45), 'root'); M.E('b', (0, 1.05, .03), (.44, .42, .42), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('arm1' + n, (sd * .38, .62, .05), (sd * .62, .72, .12), 'chest'); M.T('b', [(sd * .38, .62, .05), (sd * .62, .72, .12)], [.1, .08], 'arm1' + n); M.E('b', (sd * .64, .74, .13), (.09, .08, .09), 'arm1' + n)
        b('foot' + n, (sd * .2, .15, .1), (sd * .22, .05, .35), 'root'); M.E('b', (sd * .22, .07, .2), (.14, .08, .17), 'foot' + n)
    def pc(x, y, z, v): return mix(SN2, SN, sstep(.3, 1.2, y) * .7 + .3 * nz(x, y, z, 6))
    M.body('b', pc, voxel=.012, smooth=8, target=8000)
    eyeS(M, (0, 1.05, .03), 26, 4, (.1, .11, .06), sink=.3)
    arcS(M, 'mouth', (0, 1.05, .03), -16, 0, -20, -26, .012, 'mouth', (.15, .03, .06)); arcS(M, 'mouth2', (0, 1.05, .03), 0, 16, -26, -20, .012, 'mouth', (.15, .03, .06))
    for sd in (-1, 1):
        p, nn = surf(M, (0, 1.05, .03), sd * 52, -15); M.X(ellN('blush%d' % sd, p, (.07, .05, .015), nn), 'blush', lin('#ffb0c8'), 'head')
        p, nn = surf(M, (0, 1.05, .03), sd * 88, 10); M.X(ellN('muff%d' % sd, p + nn * .04, (.13, .13, .08), nn), 'muff', lin('#ff6aa8'), 'head')
    M.X(tor('band', (0, 1.12, -.02), .44, .025, (0, .25, -1)), 'muff', lin('#e04a90'), 'head')
    CR = []
    for q in range(8):
        a = q / 8 * 6.283; base = (math.cos(a) * .2, 1.42, math.sin(a) * .2 - .05); CR.append(cone('cr%d' % q, base, (base[0] * 1.8, 1.7 + (q % 3) * .07, base[2] * 1.8), .07))
    M.X(join(CR, 'crys'), 'crystal', lambda x, y, z, v: mix(IC, IC2, sstep(1.4, 1.75, y)), 'head', smooth=False)
    def idle(t, pb): idle_gen(dict(head=5, arm=10, breath=.03, bob=.02))(t, pb)
    M.finish(idle, attack_gen('lunge', .7))
def yeti():
    M = Mon(28, seed=28); b = M.bone
    b('root', (0, .9, 0), (0, 1.3, .05)); b('spine', (0, 1.3, .05), (0, 1.7, .15), 'root'); b('chest', (0, 1.7, .15), (0, 1.95, .25), 'spine')
    HC = (0, 2.25, .42); HR = (.36, .33, .33); b('neck', (0, 1.95, .25), (0, 2.05, .35), 'chest'); b('head', (0, 2.05, .35), (0, 2.6, .42), 'neck')
    M.E('b', (0, .95, 0), (.5, .38, .42), 'root'); M.E('b', (0, 1.4, .08), (.62, .52, .48), 'spine'); M.E('b', (0, 1.85, .2), (.58, .36, .42), 'chest'); M.E('b', HC, HR, 'head')
    M.E('b', (0, 2.12, .66), (.24, .16, .14), 'head')
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .58, 1.9, .15); el = (sd * .88, 1.35, .25); ha = (sd * .85, .85, .4)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
        M.Mu('b', sh, el, .22, .24, 'arm1' + n); M.Mu('b', el, ha, .2, .21, 'arm2' + n); M.E('b', ha, (.24, .22, .24), 'arm2' + n)
        hp = (sd * .3, .9, 0); kn = (sd * .38, .5, .12); an = (sd * .36, .1, .05)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n)
        M.Mu('b', hp, kn, .26, .27, 'leg1' + n); M.Mu('b', kn, an, .2, .2, 'leg2' + n); M.E('b', (sd * .37, .08, .2), (.22, .1, .3), 'leg2' + n)
    rnd = random.Random(3)
    for q in range(12):
        a = q / 12 * 6.28; p = V((0, 2.42, .38)) + V((math.sin(a) * .25, 0, math.cos(a) * .22))
        if math.cos(a) > .5: continue
        tuftC(M, 'b', tuple(p), (math.sin(a) * .5, .3, math.cos(a) * .4 - .3), .16, .06, 'head')
    def pc(x, y, z, v):
        c = mix(SN2, SN, sstep(.6, 2.0, y) * .6 + .4 * (.5 + .5 * nz(x, y, z, 7)))
        if z > HC[2] + .1 and y > 1.95 and y < 2.4 and abs(x) < .3: c = mix(c, lin('#8ab0d8'), .8)  # visage bleu
        if y < .14: c = mix(c, lin('#7a9ac0'), .6)
        return c
    M.body('b', pc, voxel=.014, smooth=6, target=12000)
    eyeS(M, HC, 24, 8, (.07, .07, .045), sink=.3, tilt=-10)
    arcS(M, 'mouth', (0, 2.12, .5), -26, 26, -22, -22, .016, 'mouth', (.12, .02, .06))
    for sd in (-1, 1):
        M.X(cone('fang%d' % sd, (sd * .1, 2.03, .76), (sd * .1, 2.12, .8), .025), 'tooth', lin('#ffffff'), 'head')
        hb = V((sd * .26, 2.45, .35)); M.X(cone('horn%d' % sd, tuple(hb), tuple(hb + V((sd * .3, .32, -.1))), .09, bend=(sd * .1, .08, 0)), 'horn', lin('#e8e0d0'), 'head')
        ha = M.B['arm2' + ('L' if sd < 0 else 'R')][1]
        for q in range(4): M.X(cone('cl%d%d' % (sd, q), tuple(ha + V((sd * (q - 1.5) * .07, -.18, .14))), tuple(ha + V((sd * (q - 1.5) * .08, -.3, .22))), .03, bend=(0, -.03, .02)), 'claw', lin('#2a3040'), 'arm2' + ('L' if sd < 0 else 'R'))
    # pelage : mèches qui tombent sur tout le corps
    rnd = random.Random(28); SEGS = [((0, .95, 0), (.5, .38, .42)), ((0, 1.4, .08), (.62, .52, .48)), ((0, 1.85, .2), (.58, .36, .42))]
    for sd in (-1, 1):
        SEGS += [(tuple(V((sd * .58, 1.9, .15)).lerp(V((sd * .88, 1.35, .25)), t)), (.24, .24, .24)) for t in (.3, .7)]
        SEGS += [(tuple(V((sd * .88, 1.35, .25)).lerp(V((sd * .85, .85, .4)), t)), (.22, .22, .22)) for t in (.3, .7)]
        SEGS += [(tuple(V((sd * .3, .9, 0)).lerp(V((sd * .38, .5, .12)), t)), (.28, .28, .28)) for t in (.3, .8)]
    for c, r in SEGS:
        for q in range(90 if r[0] > .4 else 30):
            th = rnd.uniform(.35, 2.7); ph = rnd.uniform(-3.14, 3.14); d = V((math.sin(th) * math.sin(ph), math.cos(th), math.sin(th) * math.cos(ph)))
            if c[1] > 1.6 and d.z > .55 and abs(d.x) < .5 and d.y > -.2: continue  # pas sur la poitrine/visage
            p_ = V(c) + V((d.x * r[0], d.y * r[1], d.z * r[2])) * .97; dir_ = (d * .35 + V((0, -1, 0))).normalized()
            feather(tuple(p_), tuple(dir_), tuple(d), rnd.uniform(.18, .3), rnd.uniform(.05, .075), lin('#a8c4e0'), SN, lin('#f4f8ff'), bend=-.06)
    fm = feather_mesh('fur', .006); XW(M, fm, 'feaFur', None, ['root', 'spine', 'chest', 'arm1L', 'arm2L', 'arm1R', 'arm2R', 'leg1L', 'leg1R'], .14)
    M.X(ellN('nose', (0, 2.18, .78), (.06, .04, .04), V((0, .2, 1))), 'nose', lin('#3a4a6a'), 'head')
    M.finish(idle_gen(dict(head=4, arm=5, breath=.03)), attack_gen('roar'))
floc(); yeti()
