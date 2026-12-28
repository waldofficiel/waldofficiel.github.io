import sys; sys.path.insert(0, '/home/claude/mm/blend')
from lib import *
reset(); random.seed(9)
WH = lin('#fbf7ff'); LAV = lin('#d8c8ff'); PK = lin('#ffb0d8'); BLU = lin('#a8d8ff'); GOLD = lin('#ffd060'); PUR = lin('#9a60f0')
P = []
P += [ell('chest', (0, 1.0, .36), (.26, .3, .3)), ell('ribs', (0, .98, .02), (.24, .26, .34)), ell('waist', (0, .97, -.32), (.19, .2, .24)), ell('hips', (0, 1.0, -.56), (.23, .24, .22))]
for s in (-1, 1):
    P += [mus('scap%d' % s, (s * .17, 1.18, .4), (s * .21, .84, .44), .1, .09),
          skin('fleg%d' % s, [(s * .2, .98, .44), (s * .22, .55, .48), (s * .21, .2, .46), (s * .21, .06, .52)], [.14, .095, .075, .085]), ell('fpaw%d' % s, (s * .21, .06, .55), (.085, .055, .1)),
          mus('thigh%d' % s, (s * .18, 1.08, -.52), (s * .23, .66, -.42), .17, .17), skin('hleg%d' % s, [(s * .19, 1.0, -.56), (s * .23, .64, -.42), (s * .22, .36, -.68), (s * .21, .06, -.6)], [.17, .11, .07, .08]),
          ell('hpaw%d' % s, (s * .21, .06, -.56), (.08, .05, .1))]
    P.append(skin('warm%d' % s, [(s * .14, 1.18, .2), (s * .42, 1.42, .1), (s * .7, 1.56, .06)], [.07, .05, .04]))
    P.append(skin('warm2%d' % s, [(s * .14, 1.1, -.1), (s * .4, 1.24, -.2), (s * .62, 1.26, -.26)], [.06, .045, .035]))
P += [skin('neck', [(0, 1.12, .45), (0, 1.32, .58), (0, 1.44, .64)], [.17, .14, .13]), ell('skull', (0, 1.55, .7), (.25, .22, .23)), ell('muzzle', (0, 1.46, .88), (.1, .08, .09)),
      ell('cheekL', (-.14, 1.46, .78), (.1, .09, .1)), ell('cheekR', (.14, 1.46, .78), (.1, .09, .1))]
for s in (-1, 1): P.append(cone('ear%d' % s, (s * .15, 1.7, .66), (s * .3, 1.98, .6), .1))
for s in (-1, 1): P += [ell('cuff%d' % s, (s * .21, .2, .47), (.09, .07, .09)), ell('hcuff%d' % s, (s * .22, .32, -.66), (.08, .07, .09))]
P.append(ell('tuft', (0, 1.86, -.88), (.08, .07, .08)))
P.append(skin('tail', [(0, 1.08, -.72), (0, 1.25, -1.0), (0, 1.5, -1.12), (0, 1.75, -1.02), (0, 1.88, -.86)], [.06, .05, .042, .035, .025]))
body = fuse(P, 'body', voxel=.009, smooth=6, target=22000)
def bc(x, y, z, v):
    c = mix(LAV, WH, sstep(.4, 1.1, y))
    if y < .2: c = mix(c, PK, .6)
    if y > 1.75 and abs(x) > .16: c = mix(c, PK, sstep(1.75, 1.85, y))
    if z < -.75 and y > 1.6: c = mix(c, mix(PK, BLU, sstep(1.75, 1.9, y)), .7)
    if y < .27 and y > .14: c = mix(c, BLU, .45)
    if z > .8 and y > 1.62 and abs(x) < .05: c = mix(c, PUR, .7)
    return c
paint(body, bc); mat(body, 'body')
# 4 ailes de plumes blanches, pointes irisées
for s in (-1, 1):
    for wi, (S_, W) in enumerate((((s * .14, 1.18, .2), (s * .7, 1.56, .06)), ((s * .14, 1.1, -.1), (s * .62, 1.26, -.26)))):
        S_ = V(S_); W = V(W); sc = 1 if wi == 0 else .75
        for k in range(9):
            t = k / 8; a = math.radians(35 - t * 80); feather(W + V((0, 0, -.004 * k)), (s * math.cos(a), math.sin(a), -.05), (0, 0, -1), (.6 - abs(t - .3) * .25) * sc, .07 * sc, WH, mix(PK, BLU, t), None, bend=.05)
        for k in range(9):
            t = k / 8; feather(S_.lerp(W, .1 + t * .9) + V((0, -.01, -.02)), (s * (.15 + t * .3), -1, -.1), (0, 0, -1), (.36 + t * .06) * sc, .065 * sc, WH, LAV, None, bend=.05)
        for row in range(3):
            for k in range(9 - row * 2):
                t = k / (8 - row * 2); b = S_.lerp(W, t * .98) + V((0, .07 - row * .07, .02 + row * .006))
                feather(b, (s * .2, -1, -.2), (0, 0, -1), (.11 + row * .05) * sc, .045 * sc, WH, mix(WH, PK, .3), None, bend=.1)
                feather(b + V((0, 0, -.06)), (s * .2, -1, .2), (0, 0, 1), (.11 + row * .05) * sc, .045 * sc, WH, WH, None, bend=.1)
# collerette de plumes + touffe de queue
coat((0, 1.1, .45), (.2, .2, .2), 0, 1.2, 2.6, -1.4, 1.4, 4, 9, .12, .045, WH, LAV, seed=3)
wf = feather_mesh('wings', .006); mat(wf, 'feaW')
EX = []
bpy.ops.mesh.primitive_torus_add(major_radius=.17, minor_radius=.014, major_segments=48, minor_segments=10); halo = bpy.context.active_object
halo.location = G(0, 1.98, .62); halo.rotation_euler = (math.radians(70), 0, 0); apply_tr(halo); EX.append((halo, 'halo'))
EX.append((ell('gem', (0, 1.66, .91), (.04, .05, .025)), 'gem'))
# croissant de lune au bout de la queue
bpy.ops.mesh.primitive_torus_add(major_radius=.12, minor_radius=.035, major_segments=40, minor_segments=10); moon = bpy.context.active_object
moon.location = G(0, 1.92, -.82); moon.rotation_euler = (math.radians(90), 0, 0); apply_tr(moon); bm = bmesh.new(); bm.from_mesh(moon.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y - G(0, 1.92, -.82).y > .05 or (v.co.z - G(0, 1.92, -.82).z) > .06], context='VERTS'); bm.to_mesh(moon.data); bm.free(); EX.append((moon, 'halo'))
for s in (-1, 1):
    EX.append((ell('eye%d' % s, (s * .1, 1.57, .89), (.075, .085, .035), (0, s * 18, 0)), 'eyeL' if s < 0 else 'eyeR'))
EX.append((ell('nose', (0, 1.5, .97), (.025, .018, .015)), 'nose'))
cols = {'halo': '#ffd860', 'gem': '#b070ff', 'eyeL': '#fff', 'eyeR': '#fff', 'ribbon': '#ff8cc8', 'nose': '#ff80b0'}
for o, k in EX: paint(o, lambda x, y, z, v, k=k: lin(cols[k])); mat(o, k)
R = Rig()
R.bone('root', (0, 1.0, -.56), (0, .98, -.2)); R.bone('spine', (0, .98, -.2), (0, 1.0, .2), 'root', True); R.bone('chest', (0, 1.0, .2), (0, 1.12, .45), 'spine', True)
R.bone('neck', (0, 1.12, .45), (0, 1.44, .64), 'chest', True); R.bone('head', (0, 1.44, .64), (0, 1.5, 1.0), 'neck', True)
R.bone('tail1', (0, 1.08, -.72), (0, 1.5, -1.12), 'root'); R.bone('tail2', (0, 1.5, -1.12), (0, 1.95, -.8), 'tail1', True)
for s, n in ((-1, 'L'), (1, 'R')):
    R.bone('fu' + n, (s * .2, .98, .44), (s * .22, .55, .48), 'chest'); R.bone('fl' + n, (s * .22, .55, .48), (s * .21, .06, .55), 'fu' + n, True)
    R.bone('hu' + n, (s * .19, 1.0, -.56), (s * .23, .64, -.42), 'root'); R.bone('hl' + n, (s * .23, .64, -.42), (s * .21, .06, -.56), 'hu' + n, True)
    R.bone('wa' + n, (s * .14, 1.18, .2), (s * .7, 1.56, .06), 'chest'); R.bone('wb' + n, (s * .14, 1.1, -.1), (s * .62, 1.26, -.26), 'spine')
R.done()
model = join([body, wf] + [o for o, k in EX], 'mistro')
def allow(p, n, v):
    if n[:2] in ('wa', 'wb'):
        side = -1 if n[2] == 'L' else 1
        return p.x * side > .12 and p.y > 1.0
    if n[:2] in ('fu', 'fl', 'hu', 'hl'):
        side = -1 if n[2] == 'L' else 1
        if p.x * side < .04 or p.y > 1.05: return False
    if n == 'head' and p.y < 1.3: return False
    return True
weights(model, R, sig=.06, allow=allow); skin_to(model, R)
def idle(t, pb):
    w = math.sin(t * 2 * math.pi); w2 = math.sin(t * 2 * math.pi + 1)
    pb['root'].location = (0, 0, .03 * w); pb['head'].rotation_euler.z = math.radians(6 * w2)
    for n, s in (('L', -1), ('R', 1)): pb['wa' + n].rotation_euler.y = math.radians(s * 20 * w); pb['wb' + n].rotation_euler.y = math.radians(s * 16 * w2)
    pb['tail1'].rotation_euler.z = math.radians(8 * w2); pb['tail2'].rotation_euler.z = math.radians(10 * w)
def attack(t, pb):
    r = math.sin(t * math.pi)
    for n, s in (('L', -1), ('R', 1)): pb['wa' + n].rotation_euler.y = math.radians(s * 45 * r); pb['wb' + n].rotation_euler.y = math.radians(s * 35 * r)
    pb['chest'].rotation_euler.x = math.radians(-12 * r); pb['head'].rotation_euler.x = math.radians(-12 * r)
anim(R, 'idle', 60, idle); anim(R, 'attack', 30, attack)
export('/home/claude/mm/site/monstro/models/59.glb'); print('VERTS', len(model.data.vertices))
