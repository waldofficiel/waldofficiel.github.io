# Bibliothèque de modelage Blender pour les légendaires de Monstro (coordonnées « jeu » : x droite, y haut, z avant)
import bpy, bmesh, math, random
from mathutils import Vector as V, Matrix, Euler
def G(x, y, z): return V((x, -z, y))           # jeu -> Blender (Z haut, avant = -Y)
def J(v): return (v.x, v.z, -v.y)               # Blender -> jeu
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def act(o):
    for q in bpy.context.view_layer.objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active = o
def apply_all(o):
    act(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mesh_obj(name, verts, faces=(), edges=()):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], list(edges), list(faces)); me.update()
    return link(bpy.data.objects.new(name, me))
# tube organique : chaîne de points (jeu) + rayons (rx, ry) -> modificateur Skin + subdivision
def skin(name, pts, rad, sub=2, edges=None):
    o = mesh_obj(name, [G(*p) for p in pts], edges=edges or [(i, i + 1) for i in range(len(pts) - 1)])
    sk = o.modifiers.new('skin', 'SKIN'); sk.use_smooth_shade = True
    for i, r in enumerate(rad):
        o.data.skin_vertices[0].data[i].radius = (r, r) if not isinstance(r, (tuple, list)) else tuple(r)
    o.data.skin_vertices[0].data[0].use_root = True
    s = o.modifiers.new('sub', 'SUBSURF'); s.levels = sub; s.render_levels = sub
    apply_all(o); return o
# ellipsoïde (centre jeu, rayons jeu, rotation jeu en degrés autour x,y,z)
def ell(name, c, r, rot=(0, 0, 0), seg=32):
    if max(r) < .07: seg = 14
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=1)
    o = bpy.context.active_object; o.name = name
    o.scale = (r[0], r[2], r[1]); o.rotation_euler = Euler((math.radians(rot[0]), math.radians(-rot[2]) * 0 + math.radians(rot[2]) * 0, 0))
    # rotation en repère jeu -> matrice
    R = Euler((math.radians(rot[0]), math.radians(rot[1]), math.radians(rot[2])), 'XYZ').to_matrix()
    C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # jeu -> blender
    M = C @ R @ C.inverted()
    S = Matrix.Diagonal((r[0], r[2], r[1]))      # échelle dans le repère blender local (x, z jeu->-y, y jeu->z)
    o.scale = (1, 1, 1); o.rotation_euler = (0, 0, 0)
    o.data.transform((M @ Matrix.Diagonal((r[0], r[2], r[1]))).to_4x4()); o.location = G(*c)
    apply_tr(o); return o
def apply_tr(o):
    act(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
# muscle entre deux points
def mus(name, a, b, rx, rz=None, rad_end=None):
    rz = rz or rx; a = V(a); b = V(b); d = b - a; L = d.length / 2
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1); o = bpy.context.active_object; o.name = name
    o.data.transform(Matrix.Diagonal((rx, rz, L + min(rx, rz) * .3, 1)))
    dz = G(*d).normalized(); q = V((0, 0, 1)).rotation_difference(dz)
    o.data.transform(q.to_matrix().to_4x4()); o.location = G(*((a + b) / 2)); apply_tr(o); return o
def join(objs, name):
    act(objs[0])
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); objs[0].name = name; return objs[0]
# union organique : remaillage voxel + lissage (jointures arrondies) + allègement
def fuse(objs, name, voxel=.012, smooth=6, target=24000):
    target = int(target * .7)
    o = join(objs, name)
    r = o.modifiers.new('rm', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    apply_all(o)
    if smooth:
        s = o.modifiers.new('sm', 'CORRECTIVE_SMOOTH'); s.iterations = smooth; s.factor = .5; s.use_only_smooth = True; s.smooth_type = 'LENGTH_WEIGHTED'
        apply_all(o)
    n = len(o.data.polygons)
    if n > target * 1.15 and UNIFORM:  # maillage régulier : on refait le remaillage avec des voxels plus gros (pas de décimation = couleurs nettes)
        r = o.modifiers.new('rm2', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel * math.sqrt(n / target); r.use_smooth_shade = True; apply_all(o)
        s = o.modifiers.new('sm2', 'CORRECTIVE_SMOOTH'); s.iterations = max(3, smooth // 2); s.factor = .5; s.use_only_smooth = True; apply_all(o)
        n = len(o.data.polygons)
    if n > target * 1.15:
        d = o.modifiers.new('dc', 'DECIMATE'); d.ratio = target / n; apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    return o
def cone(name, base, tip, r, seg=16, bend=None):
    # corne/griffe courbée : chaîne skin effilée
    pts = []; rad = []; n = 6; base = V(base); tip = V(tip)
    for i in range(n + 1):
        t = i / n; p = base.lerp(tip, t)
        if bend: p = p + V(bend) * math.sin(t * math.pi) * .5 + V(bend) * t * t
        pts.append(tuple(p)); rad.append(max(.002, r * (1 - t) ** .85))
    return skin(name, pts, rad, sub=1)
# couleurs par sommet (fonction jeu -> rgb)
def paint(o, f, name='Col'):
    me = o.data
    if name not in me.color_attributes: me.color_attributes.new(name, 'BYTE_COLOR', 'POINT')
    ca = me.color_attributes[name]
    for i, v in enumerate(me.vertices):
        p = J(o.matrix_world @ v.co); c = f(p[0], p[1], p[2], v)
        ca.data[i].color = (c[0], c[1], c[2], 1)
def mat(o, name, col=(1, 1, 1)):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name); m.diffuse_color = (*col, 1); o.data.materials.append(m); return m
def lin(h):
    h = h.lstrip('#'); h = ''.join(q * 2 for q in h) if len(h) == 3 else h; c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
def mix(a, b, t):
    t = max(0, min(1, t)); return [a[i] + (b[i] - a[i]) * t for i in range(3)]
def sstep(a, b, x):
    t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
# membrane d'aile : grille entre des « doigts » (listes de points jeu), creux vers l'arrière, bord festonné
def membrane(name, root_pts, fingers, sag=.08, nu=10, thick=.012, back=(0, 0, -1)):
    # root_pts : 2 points le long du corps (haut, bas) ; fingers : liste de chaînes [base..pointe] dans l'ordre (haut->bas)
    rails = [ [V(p) for p in root_pts] ]
    tips = [V(fg[-1]) for fg in fingers]
    verts = []; faces = []; cols = []
    # bord d'attaque = du point d'épaule vers chaque pointe ; on construit des « rayons » depuis le poignet commun
    wrist = V(fingers[0][0]); edge = [V(root_pts[0])] + tips + [V(root_pts[1])]
    # éventail de triangles subdivisés entre rayons consécutifs
    rays = [[wrist.lerp(e, k / nu) for k in range(nu + 1)] for e in edge]
    idx = {}
    for r, ray in enumerate(rays):
        for k, p in enumerate(ray):
            idx[(r, k)] = len(verts); verts.append(p)
    for r in range(len(rays) - 1):
        for k in range(nu):
            a, b, c, d = idx[(r, k)], idx[(r, k + 1)], idx[(r + 1, k + 1)], idx[(r + 1, k)]
            faces.append((a, b, c, d) if k else (a, b, c))
    # creux : déplace vers l'arrière selon la distance aux rayons ; feston : rentre le bord entre les pointes
    bk = V(back).normalized()
    for r in range(len(rays) - 1):
        for k in range(1, nu + 1):
            pass
    o = mesh_obj(name, [G(*p) for p in verts], faces)
    me = o.data
    # sag + feston par sommet
    for r, ray in enumerate(rays):
        for k in range(nu + 1):
            i = idx[(r, k)]; t = k / nu
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(me); bm.free()
    return o, rays, idx, nu

# ---------- aile en membrane (panneaux entre doigts), creux + bord festonné
def wing_membrane(name, W, tips, H, back, nu=12, nv=8, sag=.07, scal=.18):
    W = V(W); back = V(back).normalized(); verts = []; faces = []; uvv = []
    rails = [(W, V(t)) for t in tips] + [(V(H[0]), V(H[1]))]
    def P(a0, a1, b0, b1, u, v):
        A = a0.lerp(a1, u); B = b0.lerp(b1, u); p = A.lerp(B, v)
        return p
    for r in range(len(rails) - 1):
        a0, a1 = rails[r]; b0, b1 = rails[r + 1]; base = len(verts)
        for i in range(nu + 1):
            u = i / nu
            for j in range(nv + 1):
                v = j / nv; uu = u * (1 - scal * math.sin(math.pi * v) * u ** 3)
                p = P(a0, a1, b0, b1, uu, v) + back * (sag * math.sin(math.pi * v) * math.sin(math.pi * min(1, uu * 1.1)))
                verts.append(p); uvv.append((u, v, r))
        for i in range(nu):
            for j in range(nv):
                a = base + i * (nv + 1) + j; faces.append((a, a + nv + 1, a + nv + 2, a + 1))
    o = mesh_obj(name, [G(*p) for p in verts], faces)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bm.to_mesh(o.data); bm.free()
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .014; so.offset = 0
    sb = o.modifiers.new('sb', 'SUBSURF'); sb.levels = 1
    apply_all(o)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---------- armature
class Rig:
    def __init__(s, name='Armature'):
        ad = bpy.data.armatures.new(name); s.o = link(bpy.data.objects.new(name, ad)); act(s.o); bpy.ops.object.mode_set(mode='EDIT'); s.b = {}
    def bone(s, n, h, t, par=None, conn=False):
        eb = s.o.data.edit_bones.new(n); eb.head = G(*h); eb.tail = G(*t)
        if par: eb.parent = s.o.data.edit_bones[par]; eb.use_connect = conn
        s.b[n] = (V(h), V(t)); return n
    def done(s): bpy.ops.object.mode_set(mode='OBJECT')
# poids : distance aux os (segments), doux, 4 os max ; masque optionnel : fonction (p, os) -> autorisé
def weights(o, rig, sig=.07, allow=None, extra=None):
    bones = rig.b; names = list(bones.keys())
    for n in names:
        if n not in o.vertex_groups: o.vertex_groups.new(name=n)
    VG = {n: o.vertex_groups[n] for n in names}
    for v in o.data.vertices:
        p = V(J(o.matrix_world @ v.co)); ds = []
        for n in names:
            a, b = bones[n]; d = b - a; t = max(0, min(1, (p - a).dot(d) / max(1e-9, d.length_squared))); q = a + d * t
            if allow and not allow(p, n, v): continue
            ds.append(((p - q).length, n))
        if not ds: continue
        ds.sort(); d0 = ds[0][0]; ws = [(math.exp(-(d - d0) / sig), n) for d, n in ds[:4] if d - d0 < sig * 4]
        tw = sum(w for w, n in ws)
        for w, n in ws: VG[n].add([v.index], w / tw, 'REPLACE')
def skin_to(o, rig):
    mod = o.modifiers.new('arm', 'ARMATURE'); mod.object = rig.o; o.parent = rig.o
# ---------- animation : clés de rotation (degrés, repère jeu approximé : x=tangage, y=lacet, z=roulis appliqués sur les axes locaux de l'os)
KEYS = []
def anim(rig, name, frames, keys, loop=True):
    a = rig.o; a.animation_data_create(); act_ = bpy.data.actions.new(name); act_.use_fake_user = True; a.animation_data.action = act_
    pb = a.pose.bones
    for b in pb: b.rotation_mode = 'XYZ'
    for f in range(frames + 1):
        t = f / frames
        for b in pb: b.rotation_euler = (0, 0, 0); b.location = (0, 0, 0); b.scale = (1, 1, 1)
        keys(t, pb)
        for b in pb:
            if f == 0: b['mv'] = 0
            if b.rotation_euler.x or b.rotation_euler.y or b.rotation_euler.z: b['mv'] = b['mv'] | 1
            if b.location.length > 1e-6: b['mv'] = b['mv'] | 2
            if (b.scale - V((1, 1, 1))).length > 1e-6: b['mv'] = b['mv'] | 4
        snap = [(b, tuple(b.rotation_euler), tuple(b.location), tuple(b.scale)) for b in pb]
        KEYS.append((f + 1, snap))
    for f, snap in KEYS:
        for b, r, l, sc in snap:
            m = b.get('mv', 0)
            if m & 1 or b.name == 'root': b.rotation_euler = r; b.keyframe_insert('rotation_euler', frame=f)
            if m & 2: b.location = l; b.keyframe_insert('location', frame=f)
            if m & 4: b.scale = sc; b.keyframe_insert('scale', frame=f)
    KEYS.clear()
    return act_
def export(path):
    for o in bpy.context.view_layer.objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_skins=True, export_yup=True,
        export_apply=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=True, export_texcoords=False, export_materials='EXPORT', export_force_sampling=True, export_optimize_animation_size=True, export_anim_single_armature=True)

# ---------- plumes : cartes courbées (5 colonnes x n rangées), couleur base -> pointe + rachis
FEATH = []
UNIFORM = False
def feather(base, d, nrm, L, w, c0, c1, c2=None, bend=.18, n=6):
    base = V(base); d = V(d).normalized(); nrm = V(nrm); nrm = (nrm - d * nrm.dot(d)).normalized(); side = d.cross(nrm).normalized()
    vs = []; cs = []; fs = []; cols = 5
    for i in range(n + 1):
        t = i / n; wid = w * (math.sin(math.pi * min(1, t * 1.05 + .08)) ** .7) * (1 - .25 * t)
        for j in range(cols):
            u = j / (cols - 1) * 2 - 1; p = base + d * (L * t) + side * (u * wid) - nrm * (bend * L * t * t) - nrm * (abs(u) * wid * .25)
            vs.append(p); cc = mix(c0, c1, t ** 1.2)
            if c2 and abs(u) < .3: cc = mix(cc, c2, .6)
            cs.append(cc)
    for i in range(n):
        for j in range(cols - 1):
            a = i * cols + j; fs.append((a, a + cols, a + cols + 1, a + 1))
    FEATH.append((vs, fs, cs))
def feather_mesh(name, thick=.006):
    V0 = []; F0 = []; C0 = []
    for vs, fs, cs in FEATH:
        o = len(V0); V0 += vs; C0 += cs; F0 += [tuple(i + o for i in f) for f in fs]
    FEATH.clear(); ob = mesh_obj(name, [G(*p) for p in V0], F0)
    ca = ob.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT')
    for i, c in enumerate(C0): ca.data[i].color = (c[0], c[1], c[2], 1)
    so = ob.modifiers.new('so', 'SOLIDIFY'); so.thickness = thick; so.offset = 0; apply_all(ob)
    for p in ob.data.polygons: p.use_smooth = True
    return ob
def ell_pt(c, r, rx, th, ph):
    sp = V((math.sin(th) * math.sin(ph), math.cos(th), math.sin(th) * math.cos(ph))); p = V((sp.x * r[0], sp.y * r[1], sp.z * r[2])); n = V((sp.x / r[0], sp.y / r[1], sp.z / r[2])).normalized()
    R = Matrix.Rotation(rx, 3, 'X'); return V(c) + R @ p, R @ n
def coat(c, r, rx, th0, th1, ph0, ph1, rows, cols, L, w, c0, c1, c2=None, back=False, lift=.01, seed=1):
    rnd = random.Random(seed)
    for i in range(rows):
        th = th0 + (th1 - th0) * i / max(1, rows - 1); nc = max(2, round(cols * math.sin(th)))
        for j in range(nc):
            ph = ph0 + (ph1 - ph0) * (j + (i % 2) * .5) / nc
            if ph > ph1: continue
            p, n = ell_pt(c, r, rx, th, ph); p2, _ = ell_pt(c, r, rx, th + .05, ph); d = (p2 - p)
            if back: d = V((0, -.35, -1))
            k = 1 + (rnd.random() - .5) * .2
            feather(p + n * lift, d, n, L * k, w * k, c0, c1, c2, bend=.12)
