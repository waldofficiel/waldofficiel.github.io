# 20 CAILLOUX (rocher grognon, mousse + fleur), 21 ROCARD (bras-rochers, cristaux), 22 MONTAGNOR (montagne vivante : sommet enneigé, sapins sur le dos)
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
ST = lin('#9a9088'); ST2 = lin('#6a625c'); MO = lin('#5aa040'); SN = lin('#f4f8ff'); CRY = lin('#a8e8ff')
def stone(x, y, z, v): return mix(ST2, ST, .5 + .5 * nz(x, y, z, 5))
def face(M, HC, HR, bone, esz=(.08, .07, .05), grumpy=True):
    M.eye(HC, HR, 26, 4, esz, sink=.25, lid=.3 if grumpy else 0, lidcol=ST2, tilt=-14 if grumpy else 0, bone=bone)
    for sd in (-1, 1):
        p, nn = onE(HC, HR, sd * 26, 22, .01); M.X(ellN('brow%d' % sd, p, (.12, .035, .04), nn, up=(sd * .4, 1, 0)), 'stone', ST2, bone, smooth=False)
    M.smile(HC, (HR[0] * 1.02, HR[1] * 1.02, HR[2] * 1.02), w=18, pitch=-28, curve=-7 if grumpy else 6, rad=.014, bone=bone)
def cail():
    M = Mon(20, seed=20); b = M.bone
    b('root', (0, .05, 0), (0, .5, 0)); b('chest', (0, .5, 0), (0, .9, 0), 'root'); b('head', (0, .5, .05), (0, 1.1, .1), 'chest')
    M.X(rock('body', (0, .52, 0), (.62, .5, .55), seed=3, sub=3, rough=.1), 'stone', stone, 'chest', smooth=False)
    HC = (0, .55, .1); HR = (.6, .48, .5)
    for sd, n in ((-1, 'L'), (1, 'R')):
        b('foot' + n, (sd * .3, .12, .1), (sd * .32, .05, .35), 'root'); M.X(rock('ft%d' % sd, (sd * .32, .08, .25), (.16, .09, .17), seed=5 + sd, sub=1), 'stone', stone, 'foot' + n, smooth=False)
        b('arm1' + n, (sd * .5, .55, .05), (sd * .72, .35, .15), 'chest'); M.X(rock('ar%d' % sd, (sd * .7, .38, .15), (.13, .12, .13), seed=7 + sd, sub=1), 'stone', stone, 'arm1' + n, smooth=False)
    face(M, HC, HR, 'head')
    MS = [ellN('moss', (0, .98, -.05), (.4, .28, .08), V((0, 1, -.2))), ellN('moss2', (.25, .9, -.2), (.2, .15, .06), V((.4, .8, -.4)))]
    M.X(join(MS, 'moss'), 'moss', lambda x, y, z, v: mix(MO, lin('#3a7a28'), .5 + .5 * nz(x, y, z, 12)), 'chest')
    fl = [skin('stem', [(.1, 1.0, 0), (.12, 1.2, .02)], [.012, .01], sub=1)] + [ellN('pt%d' % q, (.12 + math.cos(q * 1.26) * .05, 1.22, .02 + math.sin(q * 1.26) * .05), (.04, .04, .012), V((0, 1, 0))) for q in range(5)]
    M.X(join(fl, 'flower'), 'flower', lambda x, y, z, v: lin('#ff80b0') if y > 1.19 else MO, 'chest'); M.X(ellN('fc', (.12, 1.225, .02), (.025, .025, .015), V((0, 1, 0))), 'gold', lin('#ffd040'), 'chest')
    def idle(t, pb): idle_gen(dict(head=3, arm=6, breath=.02))(t, pb); rot(pb, 'chest', z=2 * S(t))
    M.finish(idle, attack_gen('lunge', .7))
def roca():
    M = Mon(21, seed=21); b = M.bone
    b('root', (0, .55, 0), (0, .95, 0)); b('chest', (0, .95, 0), (0, 1.4, .05), 'root'); HC = (0, 1.35, .25); HR = (.42, .36, .36); b('head', (0, 1.2, .15), (0, 1.75, .25), 'chest')
    M.X(rock('torso', (0, 1.05, 0), (.62, .62, .5), seed=11, sub=3, rough=.1), 'stone', stone, 'chest', smooth=False)
    M.X(rock('hips', (0, .55, -.02), (.45, .3, .38), seed=12, sub=1), 'stone', stone, 'root', smooth=False)
    for sd, n in ((-1, 'L'), (1, 'R')):
        sh = (sd * .6, 1.3, 0); el = (sd * .92, .95, .15); ha = (sd * .9, .55, .3)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n)
        M.X(rock('sh%d' % sd, sh, (.28, .26, .26), seed=13 + sd, sub=1), 'stone', stone, 'arm1' + n, smooth=False)
        M.X(rock('ua%d' % sd, (V(sh) + V(el)) / 2, (.18, .22, .18), seed=15 + sd, sub=1), 'stone', stone, 'arm1' + n, smooth=False)
        M.X(rock('fa%d' % sd, (V(el) + V(ha)) / 2, (.17, .2, .17), seed=17 + sd, sub=1), 'stone', stone, 'arm2' + n, smooth=False)
        M.X(rock('fist%d' % sd, ha, (.27, .24, .26), seed=19 + sd, sub=1), 'stone', stone, 'arm2' + n, smooth=False)
        hp = (sd * .25, .5, 0); kn = (sd * .3, .3, .05); an = (sd * .3, .05, .1)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n)
        M.X(rock('lg%d' % sd, (sd * .3, .22, .05), (.2, .24, .2), seed=21 + sd, sub=1), 'stone', stone, 'leg2' + n, smooth=False)
        M.X(rock('fo%d' % sd, (sd * .3, .07, .15), (.2, .08, .22), seed=23 + sd, sub=1), 'stone', stone, 'leg2' + n, smooth=False)
    face(M, (0, 1.2, .2), (.5, .4, .32), 'head')
    CR = []
    for q in range(6):
        a = q * 1.1; base = (math.cos(a) * .3, 1.5 + (q % 2) * .1, -.2 + math.sin(a) * .15); CR.append(cone('cr%d' % q, base, (base[0] * 1.6, base[1] + .3 + (q % 3) * .08, base[2] - .15), .08 - q * .006))
    M.X(join(CR, 'crys'), 'crystal', lambda x, y, z, v: mix(CRY, lin('#4ab0ff'), sstep(1.5, 2.0, y)), 'chest', smooth=False)
    M.finish(idle_gen(dict(head=3, arm=4, breath=.02)), attack_gen('punch'))
def mont():
    M = Mon(22, seed=22); b = M.bone
    b('root', (0, .7, -.5), (0, .8, 0)); b('spine', (0, .8, 0), (0, .85, .4), 'root'); b('chest', (0, .85, .4), (0, .9, .7), 'spine'); b('neck', (0, .9, .7), (0, .85, .95), 'chest'); b('head', (0, .85, .95), (0, .9, 1.35), 'neck')
    M.X(rock('mount', (0, .95, -.05), (.85, .9, .95), seed=31, sub=3, rough=.12), 'stone', lambda x, y, z, v: mix(mix(stone(x, y, z, v), MO, sstep(1.2, 1.4, y) * .7), SN, sstep(1.62, 1.72, y)), 'spine', smooth=False)
    M.X(cone('peak', (0, 1.6, -.1), (.05, 2.15, -.15), .38), 'stone', lambda x, y, z, v: mix(ST, SN, sstep(1.7, 1.85, y)), 'spine', smooth=False)
    HC = (0, .85, 1.0); HR = (.4, .35, .38); M.X(rock('head', HC, HR, seed=33, sub=3, rough=.1), 'stone', stone, 'head', smooth=False)
    for sd, n in ((-1, 'L'), (1, 'R')):
        for fz, fn in ((.45, 'f'), (-.5, 'h')):
            b(fn + 'leg1' + n, (sd * .55, .6, fz), (sd * .6, .1, fz + .05), 'chest' if fn == 'f' else 'root')
            M.X(rock(fn + 'lg%d' % sd, (sd * .6, .25, fz), (.25, .3, .25), seed=35 + sd + (fz > 0) * 3, sub=1), 'stone', stone, fn + 'leg1' + n, smooth=False)
    face(M, HC, HR, 'head', esz=(.075, .07, .05))
    TR = [pine('p%d' % q, (math.cos(q * 1.4) * .5, 1.42 + (q % 2) * .06, -.15 + math.sin(q * 1.4) * .5), .55 + (q % 3) * .1, .2) for q in range(7)]
    for q, t in enumerate(TR):
        bb = [V(J(v.co)) for v in t.data.vertices]; my = min(p.y for p in bb); c = sum(bb, V()) / len(bb)
        dy = 0
        for v in t.data.vertices: pass
    M.X(join(TR, 'pines'), 'pine', lambda x, y, z, v: lin('#6a4428') if (y < 1.45 and abs(x) < 1) and False else mix(lin('#2a7a3a'), lin('#1a5a2a'), .5 + .5 * math.sin(y * 30)), 'spine', smooth=False)
    def idle(t, pb): idle_gen(dict(head=3, breath=.015))(t, pb)
    M.finish(idle, attack_gen('lunge', .5))
cail(); roca(); mont()
