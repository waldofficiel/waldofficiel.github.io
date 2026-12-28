# 18 ZAPPY (hamster électrique bleu assis avec sa pile), 19 ZAPZAP (debout : crête et favoris en éclairs, poings qui crépitent) ; lunettes d'aviateur, queue-câble à prise
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
def bolt(name, base, h, w, d=(0, 1, 0), side=(1, 0, 0)):
    d = V(d).normalized(); sd = V(side).normalized(); p = V(base)
    pts = [p, p + d * h * .4 + sd * w, p + d * h * .45 - sd * w * .3, p + d * h + sd * w * .4]
    return skin(name, [tuple(q) for q in pts], [w * .55, w * .45, w * .4, .005], sub=1)
def build(st):
    M = Mon(st, seed=st); b = M.bone; big = st == 19
    hy = 1.15 if not big else 1.95; HR = (.42, .38, .38) if not big else (.33, .3, .31); HC = (0, hy, .12)
    p0 = .42 if not big else .72; ch = .78 if not big else 1.4
    b('root', (0, p0, 0), (0, (p0 + ch) / 2, 0)); b('spine', (0, (p0 + ch) / 2, 0), (0, ch, .04), 'root'); b('chest', (0, ch, .04), (0, ch + .1, .06), 'spine')
    b('neck', (0, ch + .1, .06), (0, hy - HR[1] * .7, .1), 'chest'); b('head', (0, hy - HR[1] * .7, .1), (0, hy + HR[1], .12), 'neck')
    if not big: M.E('b', (0, p0, 0), (.44, .4, .4), 'root'); M.E('b', (0, .72, .03), (.38, .32, .34), 'spine')
    else: M.E('b', (0, p0, 0), (.32, .3, .28), 'root'); M.E('b', (0, 1.08, .03), (.34, .36, .29), 'spine'); M.E('b', (0, ch, .05), (.32, .22, .25), 'chest')
    M.E('b', HC, HR, 'head'); M.T('b', [(0, ch + .05, .06), (0, hy - HR[1] * .5, .1)], [HR[0] * .55, HR[0] * .55], 'neck')
    for sd, n in ((-1, 'L'), (1, 'R')):
        M.E('b', (sd * HR[0] * .55, hy - HR[1] * .35, HC[2] + HR[2] * .5), (HR[0] * .45, HR[1] * .42, HR[2] * .4), 'head')  # bajoues
        b('ear1' + n, (sd * HR[0] * .55, hy + HR[1] * .75, .05), (sd * HR[0] * .85, hy + HR[1] * 1.15, 0), 'head')
        M.E('b', (sd * HR[0] * .7, hy + HR[1] * .9, .04), (.1, .1, .05), 'ear1' + n, rot=(0, 0, sd * 25))
        sh = (sd * (.24 if not big else .3), ch, .08)
        if not big: el = (sd * .3, .66, .24); ha = (sd * .14, .7, .4)
        else: el = (sd * .46, 1.12, .12); ha = (sd * .36, 1.0, .34)
        b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); ar = .08 if not big else .1
        M.Mu('b', sh, el, ar, ar, 'arm1' + n); M.T('b', [el, ha], [ar * .85, ar * .7], 'arm2' + n); M.E('b', ha, (ar * .85 if not big else ar * 1.2, ar * .8 if not big else ar * 1.1, ar * .85 if not big else ar * 1.15), 'arm2' + n)
        hp = (sd * .2, p0, 0); kn = (sd * .3, (.28 if not big else .42), (.25 if not big else .12)); an = (sd * .26, .08, .05); to = (sd * .26, .03, .38)
        b('leg1' + n, hp, kn, 'root'); b('leg2' + n, kn, an, 'leg1' + n); b('foot' + n, an, to, 'leg2' + n)
        M.Mu('b', hp, kn, .19, .2, 'leg1' + n); M.T('b', [kn, an, (an[0], .04, an[2] + .05)], [.1, .075, .065], ['leg2' + n, 'foot' + n]); M.E('b', (to[0], .045, .22), (.1, .05, .17), 'foot' + n)
    tp = [(0, p0 - .05, -.35), (0, .15, -.6), (.2, .06, -.85), (.4, .06, -1.0)]
    M.chain('tail', tp, 'root'); M.T('b', tp, [.05, .035, .03, .03], ['tail1', 'tail2', 'tail3'])
    if big:
        for q in range(5): tuftC(M, 'b', tuple(onE(HC, HR, (q - 2) * 12, 62, -.03)[0]), ((q - 2) * .15, 1, -.5), .26, .07, 'head')
    BL = lin('#4aa8ff'); BL2 = lin('#1e64d8'); CR = lin('#eaf6ff'); YE = lin('#ffe030')
    def pc(x, y, z, v):
        c = mix(BL, BL2, sstep(0, -.3, z) * .6)
        if z > .1 and y < ch + .05 and abs(x) < .32: c = mix(c, CR, sstep(.1, .28, z) * .9)
        if z > HC[2] + HR[2] * .3 and y < hy - .05 and y > hy - HR[1] * .9: c = mix(c, CR, .8)
        if z < -.2 and y > ch * .7 and abs(x) < .1: c = mix(c, BL2, .8)  # bande sombre du dos
        if big and z < -.15 and abs(x) < .14 and abs(y - (1.15 + abs(x) * 1.5 - (.15 if x > 0 else 0))) < .04: c = YE  # éclair dans le dos
        if big and y > hy + HR[1] * .85: c = mix(c, YE, sstep(hy + HR[1] * .85, hy + HR[1] * 1.0, y))
        c = mix(c, [q * .94 for q in c], nz(x, y, z, 3) * .5 + .5)
        return c
    M.body('b', pc, voxel=.012, smooth=10, target=11000)
    M.eye(HC, HR, 30, 4, (.1, .11, .06) if not big else (.075, .08, .05), sink=.3, tilt=(0 if not big else 12), lid=(0 if not big else .12), lidcol=BL2)
    nose = onE(HC, HR, 0, -14, 0)[0]; M.X(ellN('nose', nose, (.04, .03, .03), V((0, .2, 1))), 'nose', lin('#ff8aa8'), 'head')
    M.smile(HC, (HR[0] * 1.01, HR[1] * 1.01, HR[2] * 1.01), w=18, pitch=-24, curve=(8 if not big else -2), rad=.01)
    for sd in (-1, 1):  # joues jaunes électriques
        p, nn = onE(HC, HR, sd * 52, -18, 0); M.X(ellN('chk%d' % sd, p, (.08, .07, .02), nn), 'cheek', YE, 'head')
    # lunettes d'aviateur sur le front
    for sd in (-1, 1):
        p, nn = onE(HC, HR, sd * 24, 40, .02); M.X(tor('gog%d' % sd, p, .085, .022, nn), 'gold', lin('#c08a40'), 'head'); M.X(ellN('lens%d' % sd, p - nn * .01, (.075, .075, .02), nn), 'lens', lin('#a0e8ff'), 'head')
    M.X(tor('strap', (HC[0], HC[1] + HR[1] * .55, HC[2] - .02), HR[0] * .85, .018, (0, .9, -.4)), 'strap', lin('#5a3a20'), 'head')
    # prise au bout de la queue
    tl = V(tp[-1]); pl = [ellN('plug', tl + V((.06, 0, 0)), (.09, .06, .06), V((1, 0, 0)))]
    for q in (-1, 1): pl.append(skin('pin%d' % q, [tuple(tl + V((.14, q * .025, 0))), tuple(tl + V((.24, q * .025, 0)))], [.012, .012], sub=1))
    M.X(join(pl, 'plug'), 'gold', lin('#ffd040'), 'tail3')
    if not big:  # sa pile
        bat = lathe('bat', [(.001, 0), (.09, 0), (.1, .02), (.1, .24), (.09, .26), (.04, .26), (.04, .3), (.001, .3)], c=(.0, .56, .44)); M.X(bat, 'bat', lambda x, y, z, v: YE if y > .7 else (lin('#d0d0d8') if y > .8 or y < .58 else lin('#2a2a30')), 'arm2R')
    else:  # favoris en éclairs + étincelles autour des poings
        for sd in (-1, 1):
            p, nn = onE(HC, HR, sd * 70, -10, -.02); M.X(bolt('sb%d' % sd, tuple(p), .2, .06, d=(sd, -.4, 0), side=(0, 1, 0)), 'bolt', YE, 'head')
            ha = M.B['arm2' + ('L' if sd < 0 else 'R')][1]
            for q in range(3): M.X(bolt('sp%d%d' % (sd, q), tuple(ha + V((sd * .08, .05, 0))), .16, .03, d=(sd * math.cos(q), math.sin(q * 2) + .5, .3), side=(0, 0, 1)), 'bolt', YE, 'arm2' + ('L' if sd < 0 else 'R'))
    M.finish(idle_gen(dict(head=7, tail=12, arm=4, ear=12)), attack_gen('lunge' if not big else 'punch'))
for st in (18, 19): build(st)
