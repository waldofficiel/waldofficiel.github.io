import sys; sys.path.insert(0, '/home/claude/mm/blend')
from lib import *
reset(); random.seed(5)
GOLD = lin('#f0b020'); GOLD2 = lin('#ffe07a'); CREAM = lin('#fff2c8'); NAVY = lin('#1c1e58'); NAVY2 = lin('#3a3c96'); CY = lin('#6ff0ff'); DARK = lin('#141030')
P = []
P += [ell('chest', (0, 1.25, .18), (.34, .44, .34), (-25, 0, 0)), ell('belly', (0, .95, .02), (.3, .32, .32)), ell('back', (0, 1.32, -.12), (.34, .3, .3)), ell('rump', (0, .86, -.28), (.22, .2, .26))]
for s in (-1, 1):
    P += [ell('shoulder%d' % s, (s * .28, 1.38, -.04), (.16, .15, .18)), mus('thigh%d' % s, (s * .17, .88, .04), (s * .2, .58, .12), .15, .16)]
    P.append(skin('warm%d' % s, [(s * .26, 1.4, -.06), (s * .62, 1.62, -.12), (s * 1.02, 1.5, -.1)], [.1, .07, .05]))
P += [skin('neck', [(0, 1.5, .14), (0, 1.72, .26), (0, 1.86, .34)], [.22, .17, .15]), ell('skull', (0, 1.96, .38), (.17, .14, .22)), ell('cheek', (0, 1.88, .42), (.16, .11, .17)), ell('crown', (0, 2.03, .28), (.13, .07, .18))]
for s in (-1, 1): P.append(mus('brow%d' % s, (s * .03, 2.05, .56), (s * .17, 2.04, .36), .055, .05))
body = fuse(P, 'body', voxel=.01, smooth=6, target=22000)
paint(body, lambda x, y, z, v: mix(mix(GOLD, GOLD2, sstep(1.7, 2.0, y)), CREAM, sstep(.1, .3, z) * sstep(1.55, 1.3, y) * sstep(.7, .9, y)))
mat(body, 'body')
# plumes du corps : poitrail crème, flancs/dos or, cou
coat((0, 1.2, .2), (.35, .45, .35), math.radians(-25), .5, 2.4, -1.1, 1.1, 9, 11, .14, .05, CREAM, lin('#ffe6a0'), seed=1)
coat((0, 1.2, .2), (.36, .46, .36), math.radians(-25), .45, 2.3, 1.0, 2.5, 8, 7, .16, .055, GOLD, GOLD2, seed=2)
coat((0, 1.2, .2), (.36, .46, .36), math.radians(-25), .45, 2.3, -2.5, -1.0, 8, 7, .16, .055, GOLD, GOLD2, seed=3)
coat((0, 1.3, -.12), (.35, .31, .31), 0, .3, 2.0, 2.3, 4.0, 7, 9, .18, .06, GOLD, lin('#c07a10'), back=True, seed=4)
coat((0, 1.72, .26), (.2, .2, .2), 0, .3, 2.4, -3.1, 3.1, 4, 10, .12, .045, GOLD, GOLD2, seed=5)
for s in (-1, 1):
    coat((s * .19, .75, .08), (.17, .2, .18), 0, .2, 2.5, -3.1, 3.1, 4, 9, .12, .045, GOLD, CREAM, seed=6 + s)
bodyF = feather_mesh('bodyF', .006); mat(bodyF, 'feaB')
# ailes : rémiges marine à pointe or, secondaires, couvertures or
for s in (-1, 1):
    W = V((s * 1.02, 1.5, -.1)); E_ = V((s * .62, 1.62, -.12)); S_ = V((s * .26, 1.4, -.06))
    for k in range(10):
        t = k / 9; a = math.radians(20 - t * 85); base = W + V((s * .04 * t, -.03 * t, -.005 * k)); d = V((s * math.cos(a), math.sin(a), -.04))
        feather(base, d, (0, 0, -1), .78 - abs(t - .3) * .3, .08, NAVY, NAVY2, GOLD2, bend=.05)
    for k in range(11):
        t = k / 10; base = S_.lerp(W, .12 + t * .88); d = V((s * (.1 + t * .3), -1, -.12)); feather(base + V((0, -.01, -.025)), d, (0, 0, -1), .5 + t * .08, .075, NAVY, NAVY2, None, bend=.05)
    for row in range(5):
        for k in range(13 - row * 2):
            t = k / (12 - row * 2); base = S_.lerp(W, .0 + t * .98) + V((0, .12 - row * .08, .03 + row * .008)); d = V((s * .25, -1, -.25))
            feather(base, d, (0, 0, -1), .13 + row * .055, .055, GOLD if row < 3 else NAVY2, GOLD2 if row < 3 else NAVY, None, bend=.1)
            if row < 3: feather(base + V((0, 0, -.07 - row * .016)), V((s * .25, -1, .25)), (0, 0, 1), .13 + row * .055, .055, GOLD, GOLD2, None, bend=.1)
wingF = feather_mesh('wingF', .007); mat(wingF, 'feaW')
for k in range(11):
    a = (k - 5) * .14; feather((0, .82, -.36), (math.sin(a), -.55, -1), (0, 1, -.3), .75 - abs(k - 5) * .03, .08, NAVY, NAVY2, CY, bend=.05)
tailF = feather_mesh('tailF', .007); mat(tailF, 'feaW')
# crête d'éclairs, bec, serres
for k in range(7):
    a = (k - 3) * .16; feather((a * .3, 2.04, .26), (math.sin(a) * .35, .45, -1), (0, 1, .2), .46 - abs(k - 3) * .05, .06, NAVY2, CY, None, bend=-.08)
crestF = feather_mesh('crestF', .006); mat(crestF, 'glow')
EX = []
bk = cone('beak', (0, 1.94, .54), (0, 1.78, .8), .095, bend=(0, .02, .07)); EX.append((bk, 'beak')); EX.append((cone('beakl', (0, 1.86, .52), (0, 1.84, .68), .05), 'beak'))
for s in (-1, 1):
    EX.append((ell('mask%d' % s, (s * .13, 1.92, .46), (.035, .08, .05), (0, s * 30, s * -20)), 'mask'))
    EX.append((mus('vis%d' % s, (s * .03, 2.06, .6), (s * .2, 2.06, .36), .045, .035), 'mask'))
EX.append((ell('cere', (0, 1.95, .52), (.08, .05, .05)), 'cere'))
for s in (-1, 1):
    EX.append((ell('eye%d' % s, (s * .105, 1.99, .52), (.055, .038, .028), (0, s * 32, s * 14)), 'eyeL' if s < 0 else 'eyeR'))
    EX.append((skin('tars%d' % s, [(s * .2, .6, .12), (s * .2, .3, .14), (s * .2, .08, .18)], [.055, .045, .05]), 'scale'))
    for k, a in enumerate((-.45, 0, .45, 3.14)):
        L = .2 if k < 3 else .13; tip = (s * .2 + math.sin(a) * L, .04, .18 + math.cos(a) * L)
        EX.append((skin('toe%d%d' % (s, k), [(s * .2, .07, .18), tip], [.04, .03]), 'scale'))
        EX.append((cone('tal%d%d' % (s, k), tip, (tip[0] + math.sin(a) * .07, -.02, tip[2] + math.cos(a) * .07), .026, bend=(0, -.03, 0)), 'talon'))
for k in range(3):
    pts = [(0, 1.45 - k * .05, .45 - k * .03)]; x = 0
    EX.append((cone('bolt%d' % k, (k * .1 - .1, 1.25, .5), (k * .1 - .05, 1.05, .52), .03), 'glow'))
cols = {'mask': '#1c1e58', 'beak': '#3c3850', 'cere': '#ffc020', 'eyeL': '#fff', 'eyeR': '#fff', 'scale': '#f0a828', 'talon': '#1c1824', 'glow': '#80f4ff'}
for o, k in EX: paint(o, lambda x, y, z, v, k=k: lin(cols[k])); mat(o, k)
R = Rig()
R.bone('root', (0, .86, -.1), (0, 1.15, .05)); R.bone('chest', (0, 1.15, .05), (0, 1.5, .14), 'root', True); R.bone('neck', (0, 1.5, .14), (0, 1.86, .34), 'chest', True); R.bone('head', (0, 1.86, .34), (0, 1.9, .8), 'neck', True)
R.bone('tail', (0, .86, -.3), (0, .5, -1.0), 'root')
for s, n in ((-1, 'L'), (1, 'R')):
    R.bone('wu' + n, (s * .26, 1.4, -.06), (s * .62, 1.62, -.12), 'chest'); R.bone('wf' + n, (s * .62, 1.62, -.12), (s * 1.02, 1.5, -.1), 'wu' + n, True); R.bone('wh' + n, (s * 1.02, 1.5, -.1), (s * 1.7, 1.9, -.12), 'wf' + n, True)
    R.bone('th' + n, (s * .17, .88, .04), (s * .2, .6, .12), 'root'); R.bone('ts' + n, (s * .2, .6, .12), (s * .2, .08, .18), 'th' + n, True)
R.done()
model = join([body, bodyF, wingF, tailF, crestF] + [o for o, k in EX], 'tempestor')
def allow(p, n, v):
    if n[0] == 'w': return abs(p.x) > .3 or (p.y > 1.3 and abs(p.x) > .22)
    if n == 'tail': return p.z < -.25 and p.y < 1.0
    if n[:2] in ('th', 'ts'): return p.y < .9 and abs(p.x) > .05
    return True
weights(model, R, sig=.08, allow=allow); skin_to(model, R)
def idle(t, pb):
    w = math.sin(t * 2 * math.pi); w2 = math.sin(t * 2 * math.pi + 1)
    pb['chest'].scale = (1 + .02 * w, 1, 1 + .02 * w); pb['head'].rotation_euler.z = math.radians(8 * math.sin(t * 2 * math.pi)); pb['neck'].rotation_euler.x = math.radians(3 * w2)
    for n, s in (('L', -1), ('R', 1)): pb['wu' + n].rotation_euler.y = math.radians(s * 14 * w); pb['wf' + n].rotation_euler.y = math.radians(s * 10 * w2); pb['wh' + n].rotation_euler.y = math.radians(s * 8 * w2)
    pb['tail'].rotation_euler.z = math.radians(4 * w2)
def attack(t, pb):
    r = math.sin(t * math.pi)
    for n, s in (('L', -1), ('R', 1)): pb['wu' + n].rotation_euler.y = math.radians(s * 40 * r); pb['wf' + n].rotation_euler.y = math.radians(s * 25 * r)
    pb['chest'].rotation_euler.x = math.radians(-10 * r); pb['neck'].rotation_euler.x = math.radians(-15 * r); pb['head'].rotation_euler.x = math.radians(-15 * r)
anim(R, 'idle', 60, idle); anim(R, 'attack', 30, attack)
export('/home/claude/mm/site/monstro/models/56.glb'); print('VERTS', len(model.data.vertices))
