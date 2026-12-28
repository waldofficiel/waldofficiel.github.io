# 60 OMNISTRO : petit créateur au corps galaxie, cornes de lumière, 3e œil, couronne de cristaux, ailes d'éclats, 2 anneaux
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from arch import *
M = Mon(60, seed=60); b = M.bone
b('root', (0, .9, 0), (0, 1.2, 0)); b('chest', (0, 1.2, 0), (0, 1.45, .02), 'root'); b('neck', (0, 1.45, .02), (0, 1.55, .04), 'chest'); HC = (0, 1.82, .05); HR = (.38, .35, .35); b('head', (0, 1.55, .04), (0, 2.3, .05), 'neck')
M.E('b', (0, 1.15, 0), (.26, .32, .22), 'chest'); M.E('b', (0, .9, -.02), (.2, .16, .18), 'root'); M.T('b', [(0, 1.4, .02), (0, 1.6, .04)], [.12, .12], 'neck'); M.E('b', HC, HR, 'head')
for sd, n in ((-1, 'L'), (1, 'R')):
    sh = (sd * .22, 1.35, .02); el = (sd * .4, 1.12, .12); ha = (sd * .48, 1.28, .3); b('arm1' + n, sh, el, 'chest'); b('arm2' + n, el, ha, 'arm1' + n); M.T('b', [sh, el, ha], [.07, .06, .05], ['arm1' + n, 'arm2' + n]); M.E('b', ha, (.06, .06, .06), 'arm2' + n)
    hp = (sd * .12, .88, 0); an = (sd * .16, .45, .1); b('leg1' + n, hp, an, 'root'); M.T('b', [hp, (sd * .15, .65, .08), an], [.09, .07, .04], 'leg1' + n)
tp = [(0, .85, -.2), (0, .7, -.5), (.1, .75, -.8), (.25, .95, -.95)]; M.chain('tail', tp, 'root'); M.T('b', tp, [.08, .06, .04, .02], ['tail1', 'tail2', 'tail3'])
rnd = random.Random(4); STARS = [V((rnd.uniform(-1, 1), rnd.uniform(.4, 2.4), rnd.uniform(-1, 1))) for q in range(260)]
def gal(x, y, z, v):
    c = mix(lin('#1a0a40'), lin('#3a1a80'), .5 + .5 * math.sin(x * 6 + y * 4 + z * 5))
    c = mix(c, lin('#c040ff'), sstep(.6, .95, math.sin(x * 9 - y * 5 + z * 3) * .5 + .5) * .6)
    c = mix(c, lin('#40c0ff'), sstep(.75, 1.0, math.sin(-x * 7 + y * 8 - z * 6) * .5 + .5) * .5)
    p = V((x, y, z))
    for s_ in STARS:
        if (p - s_).length < .055: c = mix(lin('#ffffff'), c, (p - s_).length / .055); break
    return c
M.body('b', gal, voxel=.011, smooth=10, target=11000)
eyeS(M, HC, 30, 2, (.11, .12, .06), sink=.3)
p, nn = surf(M, HC, 0, 34); M.X(ellN('eye3', p + nn * .005, (.05, .07, .02), nn), 'eyeC', lin('#ffe060'), 'head')
arcS(M, 'mouth', HC, -12, 12, -22, -22, .01, 'mouth', (1, .9, .5))
for sd in (-1, 1):
    p, nn = surf(M, HC, sd * 30, 52); M.X(cone('horn%d' % sd, tuple(p), tuple(p + V((sd * .15, .4, -.1))), .06, bend=(sd * .05, .05, -.05)), 'light', lin('#fff4c0'), 'head')
CR = [cone('cr%d' % q, (math.cos(q * .785) * .26, 2.18, math.sin(q * .785) * .26), (math.cos(q * .785) * .3, 2.4 + (q % 2) * .1, math.sin(q * .785) * .3), .045) for q in range(8)]
M.X(join(CR, 'crown'), 'crys', lambda x, y, z, v: mix(lin('#80e0ff'), lin('#ff80ff'), sstep(2.2, 2.45, y)), 'head', smooth=False)
for q, (R, tilt) in enumerate(((.6, (0.3, 1, .2)), (.75, (-.4, 1, -.3)))): M.X(tor('ring%d' % q, (0, 1.15, 0), R, .015, tilt), 'light', lin('#ffd060') if q == 0 else lin('#a0e0ff'), 'root')
for sd, n in ((-1, 'L'), (1, 'R')):
    M.bone('wing1' + n, (sd * .18, 1.35, -.18), (sd * .8, 1.9, -.3), 'chest'); SH = []
    for k in range(5):
        a = math.radians(70 - k * 28); base = V((sd * .2, 1.35, -.2)); tip = base + V((sd * math.cos(a) * (.75 - k * .08), math.sin(a) * (.75 - k * .08), -.1))
        SH.append(cone('sh%d%d' % (sd, k), tuple(base), tuple(tip), .07 - k * .008))
    XW(M, join(SH, 'shards%d' % sd), 'crys', lambda x, y, z, v: mix(lin('#a0e8ff'), lin('#ff90ff'), sstep(1.3, 2.0, y)), ['wing1' + n], .3)
def idle(t, pb):
    idle_gen(dict(head=5, arm=8, tail=12, bob=.08))(t, pb)
    for sd, sg in (('L', 1), ('R', -1)): rot(pb, 'wing1' + sd, y=sg * 15 * S(t * 2))
M.finish(idle, attack_gen('roar'))
