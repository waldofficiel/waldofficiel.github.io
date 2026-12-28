import sys; sys.path.insert(0, '/home/claude/mm/blend')
from lib import *
reset(); random.seed(3)
P = []
P += [ell('chest', (0, 1.0, .42), (.38, .44, .42)), ell('ribs', (0, .98, .02), (.36, .37, .46)), ell('waist', (0, .95, -.42), (.29, .3, .34)), ell('hips', (0, 1.02, -.72), (.34, .34, .3)),
      ell('brisket', (0, .72, .55), (.26, .22, .26))]
for s in (-1, 1):
    P += [mus('scap%d' % s, (s * .26, 1.3, .5), (s * .34, .86, .58), .16, .14), mus('tri%d' % s, (s * .3, .95, .42), (s * .33, .62, .5), .14, .13),
          skin('fleg%d' % s, [(s * .3, 1.0, .56), (s * .33, .56, .62), (s * .32, .22, .6), (s * .32, .07, .68)], [.2, .13, .1, .12]),
          mus('fore%d' % s, (s * .33, .56, .64), (s * .32, .26, .6), .12, .11), ell('fpaw%d' % s, (s * .32, .075, .72), (.16, .085, .18)),
          mus('thigh%d' % s, (s * .27, 1.12, -.66), (s * .34, .64, -.55), .27, .27), mus('ham%d' % s, (s * .26, 1.02, -.86), (s * .32, .62, -.74), .19, .18),
          skin('hleg%d' % s, [(s * .28, 1.0, -.72), (s * .34, .62, -.55), (s * .33, .36, -.88), (s * .32, .07, -.78)], [.24, .15, .09, .1]),
          mus('calf%d' % s, (s * .34, .6, -.62), (s * .33, .4, -.85), .12, .11), ell('hpaw%d' % s, (s * .32, .075, -.72), (.15, .08, .17))]
    for k in range(4):
        dx = (k - 1.5) * .07; P += [ell('ft%d%d' % (s, k), (s * .32 + dx, .06, .86 - abs(k - 1.5) * .03), (.045, .045, .055)), ell('ht%d%d' % (s, k), (s * .32 + dx, .06, -.57 - abs(k - 1.5) * .03), (.042, .042, .05))]
P += [skin('neck', [(0, 1.12, .55), (0, 1.38, .82), (0, 1.52, .94)], [.3, .24, .2]), ell('skull', (0, 1.6, 1.02), (.24, .22, .25)), ell('muzzle', (0, 1.48, 1.26), (.17, .14, .17)),
      ell('chin', (0, 1.37, 1.2), (.11, .07, .12)), ell('nosebr', (0, 1.6, 1.24), (.09, .07, .14))]
for s in (-1, 1):
    P += [ell('cheek%d' % s, (s * .14, 1.47, 1.16), (.1, .1, .11)), mus('brow%d' % s, (s * .05, 1.73, 1.2), (s * .2, 1.71, 1.05), .055, .05), ell('ear%d' % s, (s * .17, 1.8, .96), (.07, .09, .05))]
P.append(skin('tail', [(0, 1.14, -.95), (0, 1.04, -1.35), (0, .86, -1.66), (0, .8, -1.92)], [.085, .065, .05, .04]))
body = fuse(P, 'body', voxel=.012, smooth=8, target=26000)
MANE = []
MANE += [ell('m0', (0, 1.5, .74), (.36, .38, .24)), ell('m1', (0, 1.2, .66), (.38, .34, .28)), ell('m2', (0, 1.0, .62), (.3, .25, .24))]
for k in range(64):
    ring = k % 3; a = (k // 3) / 21.34 * 6.283 + ring * .1; r0 = .3 + ring * .07; b = (math.cos(a) * r0, 1.42 + math.sin(a) * r0 * 1.05, .78 - ring * .08); L = .26 + ring * .06 + (k % 5) * .02
    MANE.append(cone('tf%d' % k, b, (b[0] + math.cos(a) * L, b[1] + math.sin(a) * L * .9 - .08, b[2] - L * .7), .1 - ring * .012, bend=(math.cos(a) * .05, -.04, 0)))
mane = fuse(MANE, 'mane', voxel=.011, smooth=3, target=14000)
W1 = lin('#a9cdee'); W2 = lin('#4e86c0'); BL = lin('#2c88d0'); DB = lin('#1c4f8a')
def bc(x, y, z, v):
    c = mix(W2, W1, sstep(.55, 1.25, y)); c = mix(c, lin('#e8f4ff'), sstep(1.3, 1.5, y) * sstep(1.05, 1.25, z) * .7)
    c = mix(c, DB, sstep(.15, .35, abs(math.sin(z * 7 + y * 4))) * 0 + sstep(.75, .98, math.sin(z * 9 + y * 6) * .5 + .5) * sstep(1.0, 1.2, y) * sstep(.9, .3, z) * .55)
    if y < .55: c = mix(c, mix(BL, W1, sstep(.08, .3, abs(math.sin(y * 18 + x * 3)))), sstep(.55, .2, y) * .8)
    if z > 1.3 and y < 1.55 and abs(x) < .06: c = mix(c, lin('#20344a'), .9)
    return c
paint(body, bc); mat(body, 'body')
paint(mane, lambda x, y, z, v: mix(lin('#dff0ff'), lin('#2f74c0'), sstep(.3, .72, math.hypot(x, y - 1.42)))); mat(mane, 'mane')
EX = []
# éclats de glace dans la crinière + dos + queue
for k in range(18):
    a = k / 18 * 6.283 + .1; r0 = .5; base = (math.cos(a) * r0, 1.42 + math.sin(a) * r0 * 1.04, .64); L = .18 + (k % 3) * .07
    tip = (base[0] + math.cos(a) * L, base[1] + math.sin(a) * L, base[2] - .26); EX.append((cone('ic%d' % k, base, tip, .07), 'ice'))
for k in range(7):
    t = k / 6; p = (0, 1.36 - t * .05, .55 - t * 1.4); EX.append((cone('bs%d' % k, p, (0, p[1] + .22 - t * .08, p[2] - .12), .06), 'ice'))
for k in range(5):
    a = k / 5 * 6.283; EX.append((cone('tt%d' % k, (0, .8, -1.92), (math.cos(a) * .18, .8 + math.sin(a) * .18, -2.12), .05), 'ice'))
# couronne d'argent + gemme de glace, épaulières
for k in range(5): EX.append((cone('cp%d' % k, ((k - 2) * .07, 1.78, 1.06 - abs(k - 2) * .03), ((k - 2) * .12, 2.02 - abs(k - 2) * .07, .9), .04 - abs(k - 2) * .005), 'ice'))
EX.append((ell('gem', (0, 1.76, 1.2), (.045, .055, .03)), 'gem'))
for s in (-1, 1):
    EX.append((ell('paul%d' % s, (s * .4, 1.22, .48), (.16, .07, .22), (0, 0, s * -55)), 'steel')); EX.append((ell('paul2%d' % s, (s * .45, 1.1, .5), (.13, .05, .19), (0, 0, s * -70)), 'steel'))
    for k in range(3): EX.append((cone('pc%d%d' % (s, k), (s * .32 + s * k * .05, 1.32 - k * .05, .58 - k * .1), (s * .45 + s * k * .05, 1.5 - k * .04, .5 - k * .1), .035), 'ice'))
    EX.append((ell('eye%d' % s, (s * .105, 1.64, 1.2), (.06, .045, .03), (0, s * 22, s * 8)), 'eyeL' if s < 0 else 'eyeR'))
    for k in range(4):
        dx = (k - 1.5) * .07; EX.append((cone('fc%d%d' % (s, k), (s * .32 + dx, .05, .9), (s * .32 + dx, .02, .95), .02), 'claw'))
EX.append((ell('nose', (0, 1.53, 1.42), (.075, .05, .045)), 'nose'))
cols = {'ice': '#a8ecff', 'steel': '#c8d2e0', 'gem': '#60e0ff', 'claw': '#e8f0ff', 'eyeL': '#fff', 'eyeR': '#fff', 'nose': '#22324a'}
for o, k in EX: paint(o, lambda x, y, z, v, k=k: lin(cols[k])); mat(o, k)
R = Rig()
R.bone('root', (0, 1.0, -.72), (0, .98, -.3)); R.bone('spine', (0, .98, -.3), (0, 1.0, .2), 'root', True); R.bone('chest', (0, 1.0, .2), (0, 1.12, .55), 'spine', True)
R.bone('neck', (0, 1.12, .55), (0, 1.52, .94), 'chest', True); R.bone('head', (0, 1.52, .94), (0, 1.5, 1.4), 'neck', True)
R.bone('tail1', (0, 1.14, -.95), (0, 1.04, -1.35), 'root'); R.bone('tail2', (0, 1.04, -1.35), (0, .86, -1.66), 'tail1', True); R.bone('tail3', (0, .86, -1.66), (0, .8, -2.15), 'tail2', True)
for s, n in ((-1, 'L'), (1, 'R')):
    R.bone('fu' + n, (s * .3, 1.0, .56), (s * .33, .56, .62), 'chest'); R.bone('fl' + n, (s * .33, .56, .62), (s * .32, .22, .6), 'fu' + n, True); R.bone('fp' + n, (s * .32, .22, .6), (s * .32, .05, .9), 'fl' + n, True)
    R.bone('hu' + n, (s * .28, 1.0, -.72), (s * .34, .62, -.55), 'root'); R.bone('hl' + n, (s * .34, .62, -.55), (s * .33, .36, -.88), 'hu' + n, True); R.bone('hp' + n, (s * .33, .36, -.88), (s * .32, .05, -.6), 'hl' + n, True)
R.done()
model = join([body, mane] + [o for o, k in EX], 'glacior')
def allow(p, n, v):
    if n[0] in 'fh' and n[1] in 'ulp' and len(n) == 3:
        side = -1 if n[2] == 'L' else 1
        if p.x * side < .05: return False
        if p.y > 1.15: return False
        if n[0] == 'f' and p.z < .1: return False
        if n[0] == 'h' and p.z > -.3: return False
    if n == 'head' and p.y < 1.25: return False
    return True
weights(model, R, sig=.07, allow=allow); skin_to(model, R)
def idle(t, pb):
    w = math.sin(t * 2 * math.pi); w2 = math.sin(t * 2 * math.pi + 1.4)
    pb['chest'].scale = (1 + .02 * w, 1, 1 + .02 * w); pb['neck'].rotation_euler.x = math.radians(3 * w2); pb['head'].rotation_euler.z = math.radians(5 * math.sin(t * 2 * math.pi))
    for i, n in enumerate(('tail1', 'tail2', 'tail3')): pb[n].rotation_euler.z = math.radians(10 * math.sin(t * 2 * math.pi - i * .9))
def attack(t, pb):
    r = math.sin(t * math.pi)
    pb['chest'].rotation_euler.x = math.radians(-14 * r); pb['neck'].rotation_euler.x = math.radians(18 * r); pb['head'].rotation_euler.x = math.radians(-20 * r)
    for n in 'LR': pb['fu' + n].rotation_euler.x = math.radians(-40 * r); pb['fl' + n].rotation_euler.x = math.radians(35 * r)
    for i, n in enumerate(('tail1', 'tail2', 'tail3')): pb[n].rotation_euler.x = math.radians(15 * r)
anim(R, 'idle', 60, idle); anim(R, 'attack', 30, attack)
export('/home/claude/mm/site/monstro/models/57.glb'); print('VERTS', len(model.data.vertices))
