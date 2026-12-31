# Boîte à outils pour modeler tous les monstros dans Blender (même qualité que les légendaires)
# Repère « jeu » : x droite, y haut, z avant (le monstro regarde +z), sol à y = 0.
import sys; sys.path.insert(0, '/home/claude/mm/blend')
from lib import *
import lib; lib.UNIFORM = False
OUT = '/home/claude/mm/site/monstro/models/'

def nz(x, y, z, f=6.0):  # bruit doux (pour nuances de pelage / écailles)
    return (math.sin(x * f * 1.7 + z * f * .9) * math.sin(y * f * 1.3 - x * f * .6) + math.sin(z * f * 2.1 + y * f * .7) * .5) * .5

def onE(c, r, yaw, pitch, lift=0):  # point + normale à la surface d'une ellipsoïde (angles en degrés : yaw autour de y depuis +z, pitch vers le haut)
    a = math.radians(yaw); b = math.radians(pitch)
    u = V((math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)))
    p = V(c) + V((u.x * r[0], u.y * r[1], u.z * r[2])); n = V((u.x / r[0], u.y / r[1], u.z / r[2])).normalized()
    return p + n * lift, n

def ellN(name, c, r, n, up=(0, 1, 0), seg=28):  # ellipsoïde orientée : son axe z suit la normale n
    n = V(n).normalized(); up = V(up)
    if abs(n.dot(up)) > .95: up = V((1, 0, 0))
    x = up.cross(n).normalized(); y = n.cross(x)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1); o = bpy.context.active_object; o.name = name
    c = V(c)
    for v in o.data.vertices:
        u = V(J(v.co)); p = c + x * (u.x * r[0]) + y * (u.y * r[1]) + n * (u.z * r[2]); v.co = G(*p)
    return o

def tor(name, c, R, r, n=(0, 1, 0), seg=40):  # anneau
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg, minor_segments=10); o = bpy.context.active_object; o.name = name
    n = V(n).normalized(); q = V((0, 1, 0)).rotation_difference(n)
    for v in o.data.vertices:
        u = V(J(v.co)); p = V(c) + q @ u; v.co = G(*p)
    return o

def lathe(name, prof, c=(0, 0, 0), seg=40, sx=1, sz=1):  # objet tourné : prof = [(rayon, y)]
    vs = []; fs = []; m = len(prof)
    for i in range(seg):
        a = i / seg * 2 * math.pi
        for (r, y) in prof: vs.append(G(c[0] + math.cos(a) * r * sx, c[1] + y, c[2] + math.sin(a) * r * sz))
    for i in range(seg):
        for j in range(m - 1):
            a = i * m + j; b = ((i + 1) % seg) * m + j; fs.append((a, a + 1, b + 1, b))
    o = mesh_obj(name, vs, fs); fixn(o)
    s = o.modifiers.new('sub', 'SUBSURF'); s.levels = 1; apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    return o
def fixn(o):  # normales vers l'extérieur
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()

def seg_d(p, a, b, ra, rb):
    d = b - a; L2 = max(1e-9, d.length_squared); t = max(0, min(1, (p - a).dot(d) / L2)); q = a + d * t
    return (p - q).length - (ra + (rb - ra) * t), t

class Mon:
    def __init__(s, mid, seed=1, h=2.0):
        reset(); random.seed(seed); s.id = mid; s.parts = {}; s.prims = {}; s.objs = []; s.bones = []; s.B = {}; s.h = h
    # ---------- os
    def bone(s, n, h, t, par=None):
        s.bones.append((n, tuple(h), tuple(t), par)); s.B[n] = (V(h), V(t)); return n
    def chain(s, base, pts, par, conn=True):  # os le long de points -> noms base1..n
        names = []
        for i in range(len(pts) - 1):
            n = '%s%d' % (base, i + 1); s.bone(n, pts[i], pts[i + 1], names[-1] if names else par); names.append(n)
        return names
    # ---------- morceaux du corps (fondus ensemble par groupe)
    def _add(s, g, o, pr):
        s.parts.setdefault(g, []).append(o); s.prims.setdefault(g, []).extend(pr); return o
    def E(s, g, c, r, bone, rot=(0, 0, 0), name='e'):
        o = ell(name, c, r, rot)
        R = Euler((math.radians(rot[0]), math.radians(rot[1]), math.radians(rot[2])), 'XYZ').to_matrix()
        return s._add(g, o, [('e', V(c), V(r), R.inverted(), bone)])
    def T(s, g, pts, rads, bones, sub=2, name='t'):  # tube organique ; bones = un nom ou une liste (un par segment)
        o = skin(name, pts, rads, sub=sub)
        if isinstance(bones, str): bones = [bones] * (len(pts) - 1)
        rr = [r if not isinstance(r, (tuple, list)) else (r[0] + r[1]) / 2 for r in rads]
        return s._add(g, o, [('t', V(pts[i]), V(pts[i + 1]), rr[i], rr[i + 1], bones[i]) for i in range(len(pts) - 1)])
    def Mu(s, g, a, b, rx, rz, bone, name='m'):
        o = mus(name, a, b, rx, rz); return s._add(g, o, [('t', V(a), V(b), (rx + rz) / 2, (rx + rz) / 2, bone)])
    def C(s, g, base, tip, r, bone, bend=None, name='c'):  # corne / griffe / pic fondu au groupe
        o = cone(name, base, tip, r, bend=bend); return s._add(g, o, [('t', V(base), V(tip), r, r * .2, bone)])
    def O(s, g, o, bone):  # objet quelconque fondu (poids : un seul os)
        bb = [V(J(o.matrix_world @ v.co)) for v in o.data.vertices]; c = sum(bb, V()) / len(bb); rad = max((p - c).length for p in bb) * .7
        return s._add(g, o, [('e', c, V((rad, rad, rad)), Matrix.Identity(3), bone)])
    # ---------- pièces rigides (non fondues) : yeux, griffes, accessoires
    def X(s, o, matname, col, bone, smooth=True):
        if smooth:
            for p in o.data.polygons: p.use_smooth = True
        s.objs.append((o, matname, col, bone)); return o
    # ---------- visage
    def eye(s, head_c, head_r, yaw, pitch, size, bone='head', squash=.42, tilt=0, lid=0, lidcol=None, sink=.35, only=0):
        out = []
        for sd in ((only,) if only else (-1, 1)):
            p, n = onE(head_c, head_r, sd * yaw, pitch, 0)
            n2 = (n + V((sd * .0, 0, .0))).normalized()
            e = ellN('eye%d' % sd, p - n2 * size[2] * sink, (size[0], size[1], size[2] * squash * 2.2), n2, up=(sd * math.sin(math.radians(tilt)), 1, 0))
            s.X(e, 'eyeL' if sd < 0 else 'eyeR', (1, 1, 1), bone); out.append((p, n2))
            if lid:  # paupière haute (demi-coque)
                L = ellN('lid%d' % sd, p - n2 * size[2] * sink, (size[0] * 1.08, size[1] * 1.08, size[2] * squash * 2.3), n2, up=(sd * math.sin(math.radians(tilt + lid * sd * 0)), 1, 0))
                bm = bmesh.new(); bm.from_mesh(L.data); cut = G(*(p + V((0, size[1] * (1 - lid * 2), 0))))
                bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < cut.z], context='VERTS'); bm.to_mesh(L.data); bm.free()
                s.X(L, 'lid', lidcol or (.2, .1, .1), bone)
        return out
    def arc(s, name, c, r, yaw0, yaw1, pitch0, pitch1, rad, matname, col, bone='head', n=9, lift=.004, bulge=0):
        pts = []
        for i in range(n):
            t = i / (n - 1); pp, nn = onE(c, r, yaw0 + (yaw1 - yaw0) * t, pitch0 + (pitch1 - pitch0) * t + bulge * math.sin(t * math.pi), lift); pts.append(tuple(pp))
        o = skin(name, pts, [rad * (.6 + .4 * math.sin(math.pi * i / (n - 1))) for i in range(n)], sub=1); return s.X(o, matname, col, bone)
    def smile(s, c, r, w=18, pitch=-18, curve=6, rad=.012, col=(.12, .03, .05), bone='head'):
        return s.arc('mouth', c, r, -w, w, pitch, pitch, rad, 'mouth', col, bone, bulge=-curve)
    # ---------- fin : fusion, couleurs, poids, os, animations, export
    def _rel(s, a, b):  # deux os liés : le même, ou l'un est l'ancêtre de l'autre (2 niveaux)
        if a == b: return True
        P = {n: par for (n, h, t, par) in s.bones}
        x = a
        for _ in range(2):
            x = P.get(x)
            if x == b: return True
        x = b
        for _ in range(2):
            x = P.get(x)
            if x == a: return True
        return False
    def weights_prims(s, o, prims, sig=.035):
        names = sorted(set(p[-1] for p in prims))
        for n in names:
            if n not in o.vertex_groups: o.vertex_groups.new(name=n)
        for v in o.data.vertices:
            p = V(J(o.matrix_world @ v.co)); ds = []
            for pr in prims:
                if pr[0] == 'e':
                    _, c, r, Ri, b = pr; q = Ri @ (p - c); qq = V((q.x / r[0], q.y / r[1], q.z / r[2])); d = (qq.length - 1) * min(r)
                else:
                    _, a, b2, ra, rb, b = pr; d, _t = seg_d(p, a, b2, ra, rb)
                ds.append((d, b))
            ds.sort(key=lambda q: q[0]); d0 = ds[0][0]; acc = {}; b0 = ds[0][1]
            for d, b in ds:
                if d - d0 > sig * 4: break
                if not s._rel(b0, b): continue   # seulement les os du même membre (une main posée sur la tête ne s'étire plus avec la tête)
                acc[b] = max(acc.get(b, 0), math.exp(-(d - d0) / sig))
            top = sorted(acc.items(), key=lambda q: -q[1])[:4]; tw = sum(w for b, w in top)
            for b, w in top: o.vertex_groups[b].add([v.index], w / tw, 'REPLACE')
    def body(s, g, paint_fn, voxel=.014, smooth=6, target=9000, mat_name=None, sig=.035):
        o = fuse(s.parts[g], g, voxel=voxel, smooth=smooth, target=target)
        bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); seen = set(); isl = []
        for v0 in bm.verts:
            if v0.index in seen: continue
            st_ = [v0]; seen.add(v0.index); cnt = 0; lo = 9
            while st_:
                v = st_.pop(); cnt += 1; lo = min(lo, J(v.co)[1])
                for e in v.link_edges:
                    w = e.other_vert(v)
                    if w.index not in seen: seen.add(w.index); st_.append(w)
            isl.append((cnt, round(lo, 3)))
        bm.free()
        if len(isl) > 1: print('ISLANDS', s.id, g, sorted(isl, reverse=True)[:6])
        paint(o, paint_fn); mat(o, mat_name or g); s.weights_prims(o, s.prims[g], sig); s.done_objs = getattr(s, 'done_objs', []) + [o]; return o
    def finish(s, idle, attack, frames=60, out=None):
        R = Rig()
        for n, h, t, par in s.bones: R.bone(n, h, t, par)
        R.done(); objs = list(getattr(s, 'done_objs', []))
        # pièces collées au corps (yeux, bouche, ceinture, boucle…) : elles prennent les poids de la peau juste dessous,
        # sinon le visage bouge et les yeux restent fixes (ils rentrent dans la tête)
        from mathutils.kdtree import KDTree
        BV = []; BW = []
        for bo in objs:
            nm = {g.index: g.name for g in bo.vertex_groups}
            for v in bo.data.vertices:
                BV.append(V(J(bo.matrix_world @ v.co))); BW.append({nm[g.group]: g.weight for g in v.groups if g.weight > .001})
        kd = KDTree(len(BV)) if BV else None
        if kd:
            for i, q in enumerate(BV): kd.insert(q, i)
            kd.balance()
        ys = [q.y for q in BV] or [0, 1]; HH = max(.5, max(ys) - min(ys))
        PAR = {n: par for n, h, t, par in s.bones}
        def anc(n):
            out = set()
            while n: out.add(n); n = PAR.get(n)
            return out
        ALW = [None]
        def wadd(acc, w, k):
            for n, x in w.items():
                if ALW[0] is None or n in ALW[0]: acc[n] = acc.get(n, 0) + x * k
        for o, mn, col, b in s.objs:
            if col is None: pass
            elif callable(col): paint(o, col)
            else: paint(o, lambda x, y, z, v, col=col: col)
            mat(o, mn)
            if not o.get('nofit'):
                own = [b] if b != '__multi' else [o.vertex_groups[g].name for g in range(len(o.vertex_groups))]
                ALW[0] = set().union(*[anc(n) for n in own]) if own else None
                P = [V(J(o.matrix_world @ v.co)) for v in o.data.vertices]
                lo = V((min(q.x for q in P), min(q.y for q in P), min(q.z for q in P))); hi = V((max(q.x for q in P), max(q.y for q in P), max(q.z for q in P))); size = (hi - lo).length
                near = [kd.find(q) for q in P] if kd else []
                close = HH * .045; done_ = False
                def clr():
                    for g in list(o.vertex_groups): o.vertex_groups.remove(g)
                if near and size < HH * .22:  # petite pièce : reste rigide mais suit la peau du dessous
                    acc = {}; cnt = 0
                    for (co, i, d) in near:
                        if d < close: wadd(acc, BW[i], 1); cnt += 1
                    if cnt >= max(1, len(P) * .15) and acc:
                        tw = sum(acc.values()); clr()
                        for n, x in acc.items():
                            g = o.vertex_groups.get(n) or o.vertex_groups.new(name=n); g.add([v.index for v in o.data.vertices], x / tw, 'REPLACE')
                        done_ = True
                elif near and sum(1 for (co, i, d) in near if d < close * 1.4) > len(P) * .6:  # grande pièce qui épouse le corps (ceinture, col…)
                    old = [{o.vertex_groups[g.group].name: g.weight for g in v.groups} for v in o.data.vertices] if b == '__multi' else None; clr()
                    for vi, (v, (co, i, d)) in enumerate(zip(o.data.vertices, near)):
                        k = max(0, min(1, 1 - (d - close) / (close * 1.5))); acc = {}; wadd(acc, BW[i], k)
                        if old: wadd(acc, old[vi] or {}, 1 - k)
                        else: acc[b] = acc.get(b, 0) + (1 - k)
                        if not acc and own: acc = {own[0]: 1}
                        tw = sum(acc.values()) or 1
                        for n, x in acc.items():
                            g = o.vertex_groups.get(n) or o.vertex_groups.new(name=n); g.add([v.index], x / tw, 'REPLACE')
                    done_ = True
                if not done_ and b != '__multi': vg = o.vertex_groups.new(name=b); vg.add([v.index for v in o.data.vertices], 1.0, 'REPLACE')
            elif b != '__multi': vg = o.vertex_groups.new(name=b); vg.add([v.index for v in o.data.vertices], 1.0, 'REPLACE')
            objs.append(o)
        model = join(objs, 'mon%d' % s.id); skin_to(model, R)
        anim(R, 'idle', frames, idle); anim(R, 'attack', 30, attack)
        import sys as _sy, os as _os
        if out is None and 66 <= s.id <= 75 and _os.path.basename(_sy.argv[0]) != 'neo.py': print('MON', s.id, 'IGNORÉ : ce numéro est maintenant un monstro de neo.py'); return
        export(out or (OUT + '%d.glb' % s.id)); print('MON', s.id, 'VERTS', len(model.data.vertices))
        return R

# ---------- animations génériques (selon les os présents)
def S(x): return math.sin(x * 2 * math.pi)
def rot(pb, n, x=0, y=0, z=0):
    if n in pb: e = pb[n].rotation_euler; e.x += math.radians(x); e.y += math.radians(y); e.z += math.radians(z)
def idle_gen(style=None):
    st = dict(breath=.025, head=5, tail=12, arm=6, ear=8, wing=0, bob=0, legs=0); st.update(style or {})
    def f(t, pb):
        w = S(t); w2 = S(t + .25)
        if 'chest' in pb: pb['chest'].scale = (1 + st['breath'] * w, 1 + st['breath'] * .5 * w, 1 + st['breath'] * w)
        if st['bob'] and 'root' in pb: pb['root'].location = (0, st['bob'] * w, 0)
        rot(pb, 'head', x=st['head'] * .4 * w2, z=st['head'] * S(t * 1 + .1))
        rot(pb, 'neck', x=st['head'] * .3 * w)
        for k in range(1, 8):
            rot(pb, 'tail%d' % k, z=st['tail'] * S(t - k * .12), x=st['tail'] * .3 * S(t * 2 - k * .1))
        for sd in 'LR':
            sg = 1 if sd == 'L' else -1
            rot(pb, 'arm1' + sd, x=st['arm'] * w2, z=sg * st['arm'] * .4 * w)
            rot(pb, 'arm2' + sd, x=-st['arm'] * .6 * w2)
            rot(pb, 'ear1' + sd, z=sg * st['ear'] * max(0, S(t * 2)) ** 4)
            if st['wing']:
                rot(pb, 'wing1' + sd, z=sg * st['wing'] * w, x=st['wing'] * .2 * w2); rot(pb, 'wing2' + sd, z=sg * st['wing'] * .6 * S(t - .08))
                rot(pb, 'wing3' + sd, z=sg * st['wing'] * .4 * S(t - .16))
            if st['legs']: rot(pb, 'leg1' + sd, x=st['legs'] * w)
    return f
def attack_gen(kind='lunge', amp=1.0):
    def f(t, pb):
        r = math.sin(t * math.pi); a = amp
        if kind == 'lunge':
            rot(pb, 'spine', x=-10 * r * a); rot(pb, 'chest', x=-10 * r * a); rot(pb, 'neck', x=16 * r * a); rot(pb, 'head', x=-18 * r * a)
            for sd in 'LR': rot(pb, 'arm1' + sd, x=-60 * r * a); rot(pb, 'arm2' + sd, x=-30 * r * a); rot(pb, 'fleg1' + sd, x=-35 * r * a); rot(pb, 'fleg2' + sd, x=30 * r * a)
        elif kind == 'punch':
            rot(pb, 'chest', y=25 * r * a); rot(pb, 'arm1R', x=-85 * r * a); rot(pb, 'arm2R', x=40 * (1 - r) * a); rot(pb, 'arm1L', x=30 * r * a); rot(pb, 'head', y=-10 * r * a)
        elif kind == 'flap':
            for sd in 'LR':
                sg = 1 if sd == 'L' else -1; rot(pb, 'wing1' + sd, z=sg * 40 * S(t * 2) * a); rot(pb, 'wing2' + sd, z=sg * 25 * S(t * 2 - .1) * a)
            rot(pb, 'chest', x=-15 * r * a); rot(pb, 'head', x=-15 * r * a)
        elif kind == 'roar':
            rot(pb, 'neck', x=-20 * r * a); rot(pb, 'head', x=-25 * r * a); rot(pb, 'chest', x=-8 * r * a); rot(pb, 'jaw', x=35 * r * a)
            for sd in 'LR': rot(pb, 'arm1' + sd, z=(1 if sd == 'L' else -1) * 50 * r * a)
        elif kind == 'spin':
            if 'root' in pb: pb['root'].rotation_euler.y += math.radians(360 * t * a)
        for k in range(1, 8): rot(pb, 'tail%d' % k, x=12 * r * a)
        rot(pb, 'jaw', x=30 * r * a)
    return f

# ---------- flamme : goutte tournée qui se tord vers le haut
def flame(name, base, h, w, lean=(0, 0, 0), twist=.6, seg=20):
    prof = []; n = 14
    for i in range(n + 1):
        t = i / n; r = w * (math.sin(math.pi * min(1, t * 1.15)) ** .6) * (1 - t) ** .5 * (1.2 - .2 * t)
        prof.append((max(.002, r), h * t))
    vs = []; fs = []; m = len(prof)
    for i in range(seg):
        a = i / seg * 2 * math.pi
        for j, (r, y) in enumerate(prof):
            t = j / n; ox = lean[0] * t * t + math.sin(t * 5 + a * 0) * .0; oz = lean[2] * t * t
            aa = a + twist * t * 3
            vs.append(G(base[0] + ox + math.cos(aa) * r, base[1] + y, base[2] + oz + math.sin(aa) * r * .8))
    for i in range(seg):
        for j in range(m - 1):
            a = i * m + j; b2 = ((i + 1) % seg) * m + j; fs.append((a, a + 1, b2 + 1, b2))
    o = mesh_obj(name, vs, fs); s = o.modifiers.new('sub', 'SUBSURF'); s.levels = 1; apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    return o
def fire_col(y0, y1):
    return lambda x, y, z, v: mix(mix(lin('#fff4a0'), lin('#ffa020'), sstep(y0, y0 + (y1 - y0) * .45, y)), lin('#ff3010'), sstep(y0 + (y1 - y0) * .55, y1, y))
# touffe de poils (pointe courbée) à fondre dans le corps
def tuftC(M, g, base, d, L, r, bone, bend=(0, -.02, 0)):
    tip = (base[0] + d[0] * L, base[1] + d[1] * L, base[2] + d[2] * L); return M.C(g, base, tip, r, bone, bend=bend)

# ---------- quadrupède générique : renvoie le centre / rayons de la tête
# P : L (demi-longueur du corps), H (hauteur du dos), W (demi-largeur), leg (épaisseur), head (rayon), hz/hy (position tête), snout (longueur museau), neck, tail [points], dig (pattes arrière digitigrades)
def quad(M, P, g='b'):
    Lb = P.get('L', .55); Hb = P.get('H', .9); Wb = P.get('W', .26); lg = P.get('leg', .09); hr = P.get('head', .3); b = M.bone
    zc = Lb * .75; zh = -Lb * .75
    b('root', (0, Hb, zh), (0, Hb, 0)); b('spine', (0, Hb, 0), (0, Hb + .02, zc * .6), 'root'); b('chest', (0, Hb + .02, zc * .6), (0, Hb + .1, zc), 'spine')
    if P.get('torsoT'):  # tronc d'un seul tenant (tube elliptique hanches -> poitrail), pas de boules empilées
        cr = P.get('chestR', Wb * 1.15)
        M.T(g, [(0, Hb + .02, zh * 1.15), (0, Hb + .01, zh * .7), (0, Hb, 0), (0, Hb + .02, zc * .7), (0, Hb + .04, zc * 1.1)], [(Wb * .8, Wb * .85), (Wb * 1.0, Wb * 1.05), (Wb * .97, Wb * 1.02), (Wb * 1.05, cr), (Wb * .82, cr * .82)], ['root', 'root', 'spine', 'chest'])
    else:
        M.E(g, (0, Hb + .02, zc * .75), (Wb * 1.05, P.get('chestR', Wb * 1.15), Lb * .5), 'chest'); M.E(g, (0, Hb, 0), (Wb, Wb * 1.05, Lb * .6), 'spine'); M.E(g, (0, Hb + .02, zh * .8), (Wb * 1.02, Wb * 1.08, Lb * .45), 'root')
    if P.get('belly'): M.E(g, (0, Hb - Wb * .35, 0), (Wb * .9, Wb * .9, Lb * .55), 'spine')
    HC = P.get('HC', (0, Hb + P.get('hy', .45), zc + P.get('hz', .3))); HR = P.get('HR', (hr, hr * .92, hr * .95))
    nb = (0, Hb + .1, zc + .05)
    b('neck', nb, (0, HC[1] - HR[1] * .5, HC[2] - HR[2] * .5), 'chest'); b('head', (0, HC[1] - HR[1] * .5, HC[2] - HR[2] * .5), (0, HC[1] + HR[1], HC[2] + HR[2] * .3), 'neck')
    M.T(g, [nb, (0, HC[1] - HR[1] * .4, HC[2] - HR[2] * .4)], [P.get('neckR', Wb * .75), P.get('neckR', Wb * .75) * .85], 'neck')
    M.E(g, HC, HR, 'head')
    sn = P.get('snout', .5)
    if sn > 0:
        S0 = (0, HC[1] - HR[1] * .28, HC[2] + HR[2] * .75); S1 = (0, HC[1] - HR[1] * .34, HC[2] + HR[2] * (.75 + sn))
        M.T(g, [S0, S1], [HR[0] * .5, HR[0] * P.get('snoutTip', .33)], 'head'); M.E(g, (0, S1[1] - HR[1] * .12, S1[2] - HR[2] * .2), (HR[0] * .3, HR[1] * .2, HR[2] * .3), 'head')
        P['_snout'] = S1
    for sd, n in ((-1, 'L'), (1, 'R')):
        # avant
        f0 = (sd * Wb * .7, Hb - .02, zc * .85); f1 = (sd * Wb * .78, Hb * .5, zc * .9 + .02); f2 = (sd * Wb * .75, Hb * .12, zc * .88); f3 = (sd * Wb * .75, .03, zc * .88 + lg * 1.6)
        b('fleg1' + n, f0, f1, 'chest'); b('fleg2' + n, f1, f2, 'fleg1' + n); b('fpaw' + n, f2, f3, 'fleg2' + n)
        M.Mu(g, (f0[0], f0[1] + .05, f0[2] - .05), f1, lg * 1.5, lg * 1.7, 'fleg1' + n); M.T(g, [f1, f2, (f2[0], lg * .45, f2[2] + .02)], [lg * 1.05, lg * .8, lg * .75], ['fleg2' + n, 'fpaw' + n])
        M.E(g, (f3[0], lg * .55, f2[2] + lg * .8), (lg * 1.1, lg * .6, lg * 1.4), 'fpaw' + n)
        # arrière (digitigrade : genou vers l'avant, jarret vers l'arrière)
        h0 = (sd * Wb * .7, Hb - .02, zh * .85); h1 = (sd * Wb * .82, Hb * .55, zh * .7 + .08); h2 = (sd * Wb * .78, Hb * .2, zh * 1.0 - .02); h3 = (sd * Wb * .76, .03, zh * .95 + lg * 1.6)
        b('hleg1' + n, h0, h1, 'root'); b('hleg2' + n, h1, h2, 'hleg1' + n); b('hpaw' + n, h2, h3, 'hleg2' + n)
        M.Mu(g, (h0[0], h0[1] + .02, h0[2] - .02), (h1[0], h1[1] + .02, h1[2] - .02), lg * 1.9, lg * 2.1, 'hleg1' + n); M.T(g, [h1, h2], [lg * 1.1, lg * .75], 'hleg2' + n); M.T(g, [h2, (h3[0], lg * .5, h2[2] + .02)], [lg * .75, lg * .75], 'hpaw' + n)
        M.E(g, (h3[0], lg * .55, h2[2] + lg * 1.0), (lg * 1.05, lg * .6, lg * 1.4), 'hpaw' + n)
        if P.get('toes', 1):
            for q in range(3):
                M.E(g, (f3[0] + (q - 1) * lg * .65, lg * .35, f2[2] + lg * 2.0), (lg * .38, lg * .36, lg * .42), 'fpaw' + n)
                M.E(g, (h3[0] + (q - 1) * lg * .62, lg * .35, h2[2] + lg * 2.2), (lg * .36, lg * .34, lg * .4), 'hpaw' + n)
    tp = P.get('tail')
    if tp:
        names = M.chain('tail', tp, 'root'); tr = P.get('tailR', [.07] * len(tp)); M.T(g, tp, tr, names)
    return HC, HR
def ears(M, HC, HR, yaw, pitch, h, w, tip=(0, 0, 0), g='b', inner=None, bend=0):  # oreilles pointues (cornets) fondues
    out = []
    for sd, n in ((-1, 'L'), (1, 'R')):
        p, nn = onE(HC, HR, sd * yaw, pitch, -.03); t = p + V((sd * tip[0], h, tip[2]))
        M.bone('ear1' + n, tuple(p), tuple(t), 'head'); M.C(g, tuple(p), tuple(t), w, 'ear1' + n, bend=(sd * bend, 0, 0)); out.append((p, t))
    return out

# ---------- feuille (repliée sur sa nervure), double face
def leaf(name, base, d, up, Lf, Wf, fold=.25, curl=.15, nu=8, nv=4):
    d = V(d).normalized(); up = V(up); up = (up - d * up.dot(d)).normalized(); sd = d.cross(up).normalized(); vs = []; fs = []
    for i in range(nu + 1):
        t = i / nu; w = Wf * math.sin(math.pi * t) ** .8 * (1 - .3 * t)
        for j in range(-nv, nv + 1):
            u = j / nv; p = V(base) + d * (Lf * t) + sd * (u * w) + up * (abs(u) * w * fold - curl * Lf * t * t); vs.append(G(*p))
    m = 2 * nv + 1
    for i in range(nu):
        for j in range(m - 1): a = i * m + j; fs.append((a, a + m, a + m + 1, a + 1))
    o = mesh_obj(name, vs, fs); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .012; so.offset = 0; apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    return o
def leaf_col(c0='#58c048', c1='#2a8a30', vein='#a8e870'):
    A = lin(c0); B = lin(c1); Cv = lin(vein)
    return lambda x, y, z, v: mix(A, B, .5 + .5 * math.sin(x * 40 + y * 30 + z * 20))

# pièce rigide liée à plusieurs os (poids selon la distance aux os donnés) : ailes en plumes, capes…
def XW(M, o, matname, col, bones, sig=.06):
    M.objs.append((o, matname, col, bones if isinstance(bones, str) else None)); 
    if not isinstance(bones, str): M.__dict__.setdefault('wobjs', []).append((o, bones, sig))
    for p in o.data.polygons: p.use_smooth = True
    return o
_fin0 = Mon.finish
def _finish(s, idle, attack, frames=60, out=None):
    # objets multi-os : on calcule les poids avant la jointure
    for o, bones, sig in getattr(s, 'wobjs', []):
        segs = [(n, s.B[n][0], s.B[n][1]) for n in bones]
        for n in bones: o.vertex_groups.new(name=n)
        for v in o.data.vertices:
            p = V(J(o.matrix_world @ v.co)); ds = sorted(((seg_d(p, a, b, 0, 0)[0], n) for n, a, b in segs))
            d0 = ds[0][0]; ws = [(math.exp(-(d - d0) / sig), n) for d, n in ds[:3] if d - d0 < sig * 4]; tw = sum(w for w, n in ws)
            for w, n in ws: o.vertex_groups[n].add([v.index], w / tw, 'REPLACE')
    s.objs = [(o, mn, col, b if b else '__multi') for (o, mn, col, b) in s.objs]
    return _fin0(s, idle, attack, frames, out)
Mon.finish = _finish
_X0 = None
def bird_wing(s_, S_, E_, W_, sc, prim, sec, cov, cov2=None, tipc=None, nprim=9, nsec=9, rows=3):
    S_ = V(S_); E_ = V(E_); W_ = V(W_)
    for k in range(nprim):
        t = k / max(1, nprim - 1); a = math.radians(18 - t * 85); base = W_ + V((s_ * .03 * t, -.02 * t, -.004 * k)); d = V((s_ * math.cos(a), math.sin(a), -.04))
        feather(base, d, (0, 0, -1), (.7 - abs(t - .3) * .28) * sc, .075 * sc, prim[0], prim[1], tipc, bend=.05)
    for k in range(nsec):
        t = k / max(1, nsec - 1); base = S_.lerp(W_, .12 + t * .88); d = V((s_ * (.1 + t * .3), -1, -.12)); feather(base + V((0, -.01, -.025)), d, (0, 0, -1), (.45 + t * .07) * sc, .07 * sc, sec[0], sec[1], None, bend=.05)
    for row in range(rows):
        nn = 11 - row * 2
        for k in range(nn):
            t = k / (nn - 1); base = S_.lerp(W_, t * .98) + V((0, .1 * sc - row * .07 * sc, .03 + row * .008)); d = V((s_ * .25, -1, -.25))
            cc = cov if row < rows - 1 or not cov2 else cov2
            feather(base, d, (0, 0, -1), (.12 + row * .05) * sc, .05 * sc, cc[0], cc[1], None, bend=.1)
            feather(base + V((0, 0, -.06 * sc - row * .015)), V((s_ * .25, -1, .25)), (0, 0, 1), (.12 + row * .05) * sc, .05 * sc, cc[0], cc[1], None, bend=.1)

# ---------- rocher à facettes (icosphère déformée), ombrage plat
def rock(name, c, r, seed=1, sub=2, rough=.18, rot_y=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.active_object; o.name = name
    rnd = random.Random(seed); cache = {}
    for v in o.data.vertices:
        u = V(J(v.co)); key = (round(u.x, 3), round(u.y, 3), round(u.z, 3))
        k = cache.setdefault(key, 1 + (rnd.random() - .5) * 2 * rough)
        a = math.radians(rot_y); x = u.x * math.cos(a) - u.z * math.sin(a); z = u.x * math.sin(a) + u.z * math.cos(a)
        v.co = G(c[0] + x * r[0] * k, c[1] + u.y * r[1] * k, c[2] + z * r[2] * k)
    for p in o.data.polygons: p.use_smooth = False
    return o
def pine(name, base, h, w):  # petit sapin (tronc + 3 étages)
    P = [skin(name + 't', [tuple(base), (base[0], base[1] + h * .3, base[2])], [w * .15, w * .12], sub=1)]
    for q in range(3):
        y0 = base[1] + h * (.2 + q * .25); P.append(lathe(name + str(q), [(.001, h * .38), (w * (1 - q * .25), 0), (w * (1 - q * .25) * .6, -.02), (.001, -.02)], c=(base[0], y0, base[2]), seg=10))
    return join(P, name)

# ---------- poser sur la vraie surface du corps (lancer de rayon) : évite les yeux qui flottent
def surf(M, c, yaw, pitch, g=None):
    a = math.radians(yaw); b2 = math.radians(pitch); d = V((math.sin(a) * math.cos(b2), math.sin(b2), math.cos(a) * math.cos(b2)))
    best = None
    for o in getattr(M, 'done_objs', []) + [q[0] for q in getattr(M, 'wobjs', [])]:
        org = V(c) + d * 3; dd = -d
        ok, loc, nor, idx = o.ray_cast(G(*org), G(*dd) - G(0, 0, 0))
        if ok:
            p = V(J(loc)); n = V(J(nor)).normalized()
            if best is None or (p - V(c)).dot(d) > (best[0] - V(c)).dot(d): best = (p, n)
    return best or onE(c, (.3, .3, .3), yaw, pitch)
def eyeS(M, c, yaw, pitch, size, bone='head', sink=.35, lid=0, lidcol=None, only=0, tilt=0, squash=.42):
    for sd in ((only,) if only else (-1, 1)):
        p, n = surf(M, c, sd * yaw, pitch)
        e = ellN('eye%d' % sd, p - n * size[2] * sink, (size[0], size[1], size[2] * squash * 2.2), n, up=(sd * math.sin(math.radians(tilt)), 1, 0))
        M.X(e, 'eyeL' if sd < 0 else 'eyeR', (1, 1, 1), bone)
        if lid:
            L = ellN('lid%d' % sd, p - n * size[2] * sink, (size[0] * 1.08, size[1] * 1.08, size[2] * squash * 2.3), n, up=(sd * math.sin(math.radians(tilt)), 1, 0))
            bm = bmesh.new(); bm.from_mesh(L.data); cut = G(*(p + V((0, size[1] * (1 - lid * 2), 0))))
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < cut.z], context='VERTS'); bm.to_mesh(L.data); bm.free(); M.X(L, 'lid', lidcol or (.2, .1, .1), bone)
def arcS(M, name, c, yaw0, yaw1, p0, p1, rad, matname, col, bone='head', n=9, lift=.005):
    pts = []
    for i in range(n):
        t = i / (n - 1); p, nn = surf(M, c, yaw0 + (yaw1 - yaw0) * t, p0 + (p1 - p0) * t); pts.append(tuple(p + nn * lift))
    return M.X(skin(name, pts, [rad * (.6 + .4 * math.sin(math.pi * i / (n - 1))) for i in range(n)], sub=1), matname, col, bone)

# aile de chauve-souris / dragon : bras (2 os) + doigts + membrane festonnée
def bat_wing(M, sd, n, S_, E_, W_, span, col_m, col_b, par='chest', fingers=4):
    S_ = V(S_); E_ = V(E_); W_ = V(W_)
    M.bone('wing1' + n, tuple(S_), tuple(E_), par); M.bone('wing2' + n, tuple(E_), tuple(W_), 'wing1' + n)
    tips = []
    for k in range(fingers):
        a = math.radians(60 - k * 32); tip = W_ + V((sd * math.cos(a) * span * (1 - k * .12), math.sin(a) * span * (1 - k * .1) - .05, -.08 - k * .05)); tips.append(tip)
    M.bone('wing3' + n, tuple(W_), tuple(tips[1]), 'wing2' + n)
    bones = []
    bn = skin('warm%d' % sd, [tuple(S_), tuple(E_), tuple(W_)], [.07, .05, .04], sub=1)
    for k, t in enumerate(tips): bones.append(skin('wf%d%d' % (sd, k), [tuple(W_), tuple(W_.lerp(t, .5) + V((0, .03, 0))), tuple(t)], [.03, .02, .006], sub=1))
    XW(M, join([bn] + bones, 'wb%d' % sd), 'horn', col_b, ['wing1' + n, 'wing2' + n, 'wing3' + n], .1)
    mem = wing_membrane('wm%d' % sd, tuple(W_), [tuple(t) for t in tips], (tuple(S_ + V((0, -.05, -.05))), tuple(S_ + V((0, -.35, -.2)))), (0, 0, -1), nu=10, nv=6, sag=.06, scal=.2)
    XW(M, mem, 'memb', col_m, ['wing1' + n, 'wing2' + n, 'wing3' + n, par], .12)

def folded_wing(sd, S_, E_, W_, sc, prim, sec, cov, cov2, nprim=9, nsec=8):
    # aile REPLIÉE le long du flanc : rémiges qui filent vers l'arrière et croisent au-dessus de la queue
    S_ = V(S_); E_ = V(E_); W_ = V(W_)
    for k in range(nprim):
        t = k / max(1, nprim - 1); base = W_ + V((sd * .012 * k, .012 * k, .02 * k)); d = V((sd * (.05 - t * .05), -.32 - t * .05, -1))
        feather(base, d, (sd, .15, 0), (.62 + t * .1 - (t ** 3) * .2) * sc, .085 * sc, prim[0], prim[1], None, bend=.04)
    for k in range(nsec):
        t = k / max(1, nsec - 1); base = E_.lerp(W_, t) + V((sd * .01, .02, 0)); d = V((sd * .04, -.55, -1))
        feather(base, d, (sd, .1, 0), (.42 + t * .06) * sc, .08 * sc, sec[0], sec[1], None, bend=.05)
    for row in range(4):
        nn = 9 - row
        for k in range(nn):
            t = k / (nn - 1); P = S_.lerp(E_, t * 2) if t < .5 else E_.lerp(W_, (t - .5) * 2)
            base = P + V((sd * (.03 + row * .008), .06 * sc - row * .06 * sc, .05 * sc - row * .02 * sc)); d = V((sd * .05, -.7, -.7))
            cc = cov if row < 2 else cov2
            feather(base, d, (sd, .2, .1), (.13 + row * .06) * sc, .06 * sc, cc[0], cc[1], None, bend=.1)

