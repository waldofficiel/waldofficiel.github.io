import sys; sys.path.insert(0, '/home/claude/mm/blend')
from lib import *
reset(); random.seed(11)
DK = lin('#1a2a1c'); DK2 = lin('#0e160f'); GR = lin('#7dff4a'); PUR = lin('#6a2a9a'); SU = lin('#b8d68a')
P = [ell('mantle', (0, 1.25, -.05), (.42, .55, .4)), ell('mantle2', (0, 1.7, -.15), (.3, .35, .3)), ell('base', (0, .82, 0), (.45, .25, .42))]
P.append(skin('neck', [(0, 1.15, .25), (0, 1.25, .5), (0, 1.32, .62)], [.24, .19, .16]))
P += [ell('skull', (0, 1.4, .68), (.21, .18, .23)), mus('snout', (0, 1.36, .76), (0, 1.31, 1.08), .14, .11), mus('jaw', (0, 1.22, .72), (0, 1.2, 1.02), .11, .07)]
for s in (-1, 1): P += [mus('brow%d' % s, (s * .06, 1.52, .86), (s * .22, 1.5, .64), .06, .05), ell('cheek%d' % s, (s * .17, 1.33, .72), (.1, .1, .13))]
TT = []
for k in range(8):
    a = (k + .5) / 8 * 6.283; dx, dz = math.sin(a), math.cos(a); pts = []; rad = []
    for i in range(9):
        t = i / 8; r = .38 + t * .95; y = .78 - t * .62 + .1 * math.sin(t * 3) + (t > .8) * (t - .8) * .9
        curl = (t > .75) * (t - .75) * 1.6
        pts.append((dx * r - dz * curl * .3, max(.06, y) + curl * .2, dz * r + dx * curl * .3)); rad.append(.16 * (1 - t) ** .9 + .025)
    TT.append(pts); P.append(skin('ten%d' % k, pts, rad))
body = fuse(P, 'body', voxel=.012, smooth=6, target=28000)
def bc(x, y, z, v):
    c = mix(DK2, DK, sstep(.2, 1.4, y)); g = abs(math.sin(x * 9 + math.sin(y * 7) * 2 + z * 5))
    c = mix(c, PUR, sstep(.92, .99, g) * .8 * sstep(.9, 1.4, y))
    return c
paint(body, bc); mat(body, 'body')
EX = []
for k, pts in enumerate(TT):
    for i in range(2, 8):
        p = V(pts[i]); n = V((p.x, 0, p.z)).normalized(); p2 = p + V((0, -.1, 0)) + n * .02 * 0
        EX.append((ell('su%d%d' % (k, i), (p.x, p.y - (.15 * (1 - i / 8) ** .9 + .02), p.z), (.04 - i * .003, .02, .04 - i * .003)), 'sucker'))
for i in range(7):
    a = i / 6; p = (0, 2.0 - a * .55, -.25 - a * .2); EX.append((cone('fin%d' % i, p, (0, p[1] + .16, p[2] - .2), .06), 'glow'))
for s in (-1, 1):
    EX.append((cone('horn%d' % s, (s * .13, 1.55, .6), (s * .36, 1.82, .3), .06, bend=(s * .05, .08, 0)), 'horn'))
    EX.append((ell('eye%d' % s, (s * .12, 1.45, .87), (.06, .045, .03), (0, s * 28, s * 12)), 'eyeL' if s < 0 else 'eyeR'))
    for k in range(4): EX.append((cone('tooth%d%d' % (s, k), (s * (.09 - k * .01), 1.29, 1.02 - k * .08), (s * (.09 - k * .01), 1.22, 1.02 - k * .08), .018), 'tooth'))
    # ailes en lambeaux
    W = (s * .85, 1.95, -.35); tips = [(s * 1.3, 2.4, -.45), (s * 1.5, 1.85, -.42), (s * 1.3, 1.35, -.38)]
    EX.append((skin('warm%d' % s, [(s * .25, 1.65, -.3), (s * .55, 1.95, -.38), W], [.07, .05, .04]), 'bone'))
    for k, t in enumerate(tips): EX.append((skin('wfg%d%d' % (s, k), [W, t], [.03, .012]), 'bone'))
    m = wing_membrane('memb%d' % s, W, tips, ((s * .28, 1.75, -.3), (s * .32, 1.35, -.28)), (0, 0, -1), sag=.06, scal=.35)
    paint(m, lambda x, y, z, v: mix(lin('#3a1a5a'), lin('#8a40c0'), sstep(.3, 1.4, abs(x)))); EX.append((m, 'memb'))
for k in range(14):
    a = random.random() * 6.283; y = .9 + random.random() * .9; r = .36; EX.append((ell('glw%d' % k, (math.cos(a) * r * (1.2 - (y - .9) * .4), y, math.sin(a) * r * (1.1 - (y - .9) * .4) - .05), (.025, .025, .025)), 'glow'))
cols = {'sucker': '#c8e08a', 'glow': '#7dff4a', 'horn': '#a050ff', 'eyeL': '#fff', 'eyeR': '#fff', 'tooth': '#e8f0d0', 'bone': '#24183a'}
for o, k in EX:
    if k != 'memb': paint(o, lambda x, y, z, v, k=k: lin(cols[k]))
    mat(o, k)
R = Rig()
R.bone('root', (0, .82, 0), (0, 1.3, -.05)); R.bone('chest', (0, 1.3, -.05), (0, 1.9, -.15), 'root', True); R.bone('neck', (0, 1.15, .25), (0, 1.32, .62), 'root'); R.bone('head', (0, 1.32, .62), (0, 1.32, 1.1), 'neck', True)
for k, pts in enumerate(TT):
    prev = 'root'
    for j in range(4):
        a = pts[j * 2]; b = pts[min(8, j * 2 + 2)]; n = 't%d_%d' % (k, j); R.bone(n, a, b, prev, j > 0); prev = n
for s, n in ((-1, 'L'), (1, 'R')): R.bone('w' + n, (s * .25, 1.65, -.3), (s * 1.5, 1.85, -.42), 'chest')
R.done()
model = join([body] + [o for o, k in EX], 'kraken')
def allow(p, n, v):
    if n[0] == 'w': side = -1 if n[1] == 'L' else 1; return p.x * side > .2 and p.y > 1.3
    if n[0] == 't' and '_' in n:
        k = int(n[1:].split('_')[0]); a = (k + .5) / 8 * 6.283; d = V((math.sin(a), 0, math.cos(a))); pp = V((p.x, 0, p.z))
        return pp.length > .3 and pp.normalized().dot(d) > .8 and p.y < 1.0
    if n in ('neck', 'head'): return p.z > .2 and p.y > 1.0
    return True
weights(model, R, sig=.07, allow=allow); skin_to(model, R)
def idle(t, pb):
    w = math.sin(t * 2 * math.pi)
    for k in range(8):
        for j in range(4): pb['t%d_%d' % (k, j)].rotation_euler.x = math.radians(9 * math.sin(t * 2 * math.pi - j * .9 + k))
    pb['chest'].scale = (1 + .03 * w, 1, 1 + .03 * w); pb['head'].rotation_euler.z = math.radians(5 * w)
    for n, s in (('L', -1), ('R', 1)): pb['w' + n].rotation_euler.y = math.radians(s * 15 * w)
def attack(t, pb):
    r = math.sin(t * math.pi)
    for k in range(8):
        for j in range(4): pb['t%d_%d' % (k, j)].rotation_euler.x = math.radians(-25 * r)
    pb['neck'].rotation_euler.x = math.radians(-20 * r); pb['head'].rotation_euler.x = math.radians(-20 * r)
    for n, s in (('L', -1), ('R', 1)): pb['w' + n].rotation_euler.y = math.radians(s * 35 * r)
anim(R, 'idle', 60, idle); anim(R, 'attack', 30, attack)
export('/home/claude/mm/site/monstro/models/75.glb'); print('VERTS', len(model.data.vertices))
