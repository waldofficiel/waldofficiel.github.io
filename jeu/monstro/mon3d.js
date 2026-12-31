// ===================== MONSTRO-MISTRO : MONSTROS EN VRAIE 3D (chibi, rendu cartoon lisse, parties animées) =====================
// MON3D.build(id, shiny) → { g: groupe (pieds au sol, face vers +z), rig } ; MON3D.anim(rig, t, dt, ex) anime tout le corps.
var MON3D = (function () {
  // DÉTAIL : toutes les formes rondes ont ~1,7× plus de segments (silhouettes lisses, plus de facettes visibles) ;
  // les formes volontairement à facettes (cristaux, pixels : peu de segments) ne changent pas.
  var T0 = THREE, T = Object.create(THREE), GRAD = null, OUTM = {}, GEO = {}, TX = {}, HQ = 1.7, HD = !(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  function up(n, d, lo) { n = n || d; return n <= lo ? n : Math.round(n * HQ); }
  T.SphereGeometry = function (r, w, h, a, b, c, d) { return new T0.SphereGeometry(r, up(w, 32, 8), up(h, 16, 5), a, b, c, d); };
  T.LatheGeometry = function (p, n, a, b) { return new T0.LatheGeometry(p, up(n, 12, 6), a, b); };
  T.ConeGeometry = function (r, h, rs, hs, o, a, b) { return new T0.ConeGeometry(r, h, up(rs, 8, 6), hs, o, a, b); };
  T.CylinderGeometry = function (rt, rb, h, rs, hs, o, a, b) { return new T0.CylinderGeometry(rt, rb, h, up(rs, 8, 6), hs, o, a, b); };
  T.TorusGeometry = function (r, t, rs, ts, arc) { return new T0.TorusGeometry(r, t, up(rs, 8, 4), up(ts, 6, 4), arc); };
  T.ExtrudeGeometry = function (sh, o) { o = Object.assign({}, o || {}); o.curveSegments = up(o.curveSegments, 12, 2); if (o.bevelEnabled !== false && o.bevelEnabled !== undefined) o.bevelSegments = (o.bevelSegments || 3) + 2; return new T0.ExtrudeGeometry(sh, o); };
  function G(k, f) { return GEO[k] || (GEO[k] = f()); }
  function hexs(c) { return typeof c === 'number' ? '#' + ('000000' + c.toString(16)).slice(-6) : c; }
  function shade(c, k) { var C = new T.Color(); C.setStyle(hexs(c)); C.convertLinearToSRGB(); var h = {}; C.getHSL(h); C.setHSL(h.h, Math.min(1, h.s * (k > 0 ? .95 : 1.05)), Math.max(0, Math.min(1, h.l + k))); return '#' + C.getHexString(); }
  function lum(c) { var C = new T.Color(); C.setStyle(hexs(c)); C.convertLinearToSRGB(); return C.r * .3 + C.g * .59 + C.b * .11; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function tex(c) { var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
  function grad() { if (GRAD) return GRAD; var d = new Uint8Array([105, 105, 115, 255, 150, 150, 158, 255, 196, 196, 200, 255, 232, 232, 232, 255, 255, 255, 255, 255]); GRAD = new T.DataTexture(d, 5, 1, T.RGBAFormat); GRAD.magFilter = GRAD.minFilter = T.NearestFilter; GRAD.generateMipmaps = false; GRAD.needsUpdate = true; return GRAD; }
  var CUR = null; // rig en construction (liste des matériaux pour la lueur / la transparence)
  // liseré lumineux sur les bords (donne du volume, comme les jeux de monstros en 3D)
  function RIM(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <output_fragment>', '#include <output_fragment>\n float rimK = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);\n gl_FragColor.rgb += vec3(1., .96, .92) * pow(rimK, 3.) * .32 * diffuseColor.rgb + vec3(.06, .05, .08) * pow(rimK, 6.);'); }
  function toon(col, o) { o = o || {}; var p = { color: col, gradientMap: grad() }; if (o.map) { p.map = o.map; p.color = 0xffffff; } if (o.em) { p.emissive = new T.Color(o.em); p.emissiveIntensity = o.ei || .8; } if (o.map) { p.bumpMap = o.map; p.bumpScale = (o.bump || .18) * 1.6; } else if (!o.flat) { p.map = micro(); p.bumpMap = p.map; p.bumpScale = .09; } var m = new T.MeshToonMaterial(p); if (o.map && o.map.isFur) m.userData.fur = 1; m.onBeforeCompile = RIM; m.userData.em0 = m.emissive.clone(); m.userData.ei0 = m.emissiveIntensity; if (CUR) CUR.mats.push(m); return m; }
  function outline(m, w) { var s = m.scale, ww = w || .02, k = ww + '|' + s.x.toFixed(3) + '|' + s.y.toFixed(3) + '|' + s.z.toFixed(3), mat = OUTM[k];
    if (!mat) mat = OUTM[k] = new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: new T.Vector3(ww / s.x, ww / s.y, ww / s.z) }, uOp: { value: 1 } }, transparent: true,
      vertexShader: 'uniform vec3 w;void main(){vec3 p=position+normalize(normal)*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform float uOp;void main(){if(uOp<.98)discard;gl_FragColor=vec4(.08,.05,.12,1.);}' });
    var o = new T.Mesh(m.geometry, mat); o.raycast = function () { }; o.userData.outline = 1; m.add(o); return o; }
  var SPH = function () { return G('sph', function () { var g = new T0.SphereGeometry(1, 72, 52); g.userData.sdf = { t: 'e', d: -1 }; return g; }); };
  // ellipsoïde : centre + rayons, contour noir
  // plus de boules parfaites : ellipsoïde déformée (forme d'œuf + bosses douces, symétrique gauche/droite)
  function DEF(sd, x, y, z) { var a = sd * 1.7, f = 1 + .045 * Math.cos(2.6 * x) * Math.sin(1.9 * y + a) * Math.cos(1.6 * z - a) + .03 * Math.sin(3.4 * y + 2.2 * z + a * 2) + .018 * Math.cos(5.1 * x) * Math.cos(4.3 * y - a);
    f *= y < 0 ? 1 + .07 * y * y : 1 - .06 * y * y; if (z > 0) f *= 1 + .025 * z * z * (1 - y * y); return f; }
  function SPHO(sd) { return G('spho' + sd, function () { var g = new T0.SphereGeometry(1, 72, 52), ps = g.attributes.position, i, v = new T.Vector3();
      for (i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i); v.multiplyScalar(DEF(sd, v.x, v.y, v.z)); ps.setXYZ(i, v.x, v.y, v.z); }
      g.computeVertexNormals(); var nm = g.attributes.normal, H = {}; for (i = 0; i < ps.count; i++) { var k = Math.round(ps.getX(i) * 1e4) + '|' + Math.round(ps.getY(i) * 1e4) + '|' + Math.round(ps.getZ(i) * 1e4); (H[k] = H[k] || []).push(i); }
      for (var k2 in H) { var L = H[k2]; if (L.length < 2) continue; v.set(0, 0, 0); L.forEach(function (j) { v.x += nm.getX(j); v.y += nm.getY(j); v.z += nm.getZ(j); }); v.normalize(); L.forEach(function (j) { nm.setXYZ(j, v.x, v.y, v.z); }); }
      g.userData.sdf = { t: 'e', d: sd }; return g; }); }
  var ROUND = 0; // ROUND = 1 : garder une vraie sphère (yeux, perles…)
  function E(par, mat, x, y, z, rx, ry, rz, ow) { var big = !ROUND && Math.max(rx, ry, rz) >= .055 && !(mat && mat.transparent), sd = big ? (Math.round(rx * 97 + ry * 61 + rz * 43) % 4) : -1, m = new T.Mesh(big ? SPHO(sd) : SPH(), mat); if (big) m.userData.def = sd; m.position.set(x, y, z); m.scale.set(rx, ry, rz); m.castShadow = true; if (ow !== 0) outline(m, ow || .018); par.add(m); return m; }
  // capsule qui pend sous son pivot (bras / jambes / cou) : longueur l, rayon r0 en haut, r1 en bas
  function capsGeo(l, r0, r1) { return G('cap' + l + '|' + r0 + '|' + r1, function () { var p = [], n = 16, i, a; for (i = 0; i <= n; i++) { a = -Math.PI / 2 + i / n * Math.PI / 2; p.push(new T.Vector2(Math.cos(a) * r1, -l + Math.sin(a) * r1)); } for (i = 0; i <= n; i++) { a = i / n * Math.PI / 2; p.push(new T.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); } p[0].x = 0.0001; p[p.length - 1].x = .0001; var g = new T.LatheGeometry(p, 24); g.computeVertexNormals(); g.userData.sdf = { t: 'l', p: p.map(function (q) { return [q.x, q.y]; }) }; return g; }); }
  function C(par, mat, l, r0, r1, ow) { var m = new T.Mesh(capsGeo(l, r0, r1), mat); m.castShadow = true; if (ow !== 0) outline(m, ow || .016); par.add(m); return m; }
  function cone(par, mat, r, h, x, y, z, rx, rz, ow) { var m = new T.Mesh(G('cone' + r + '|' + h, function () { var g = new T.ConeGeometry(r, h, 20, 3); g.translate(0, h / 2, 0); return g; }), mat); m.position.set(x, y, z); m.rotation.set(rx || 0, 0, rz || 0); m.castShadow = true; if (ow !== 0) outline(m, ow || .012); par.add(m); return m; }
  // corne courbée (tube effilé)
  function horn(par, mat, x, y, z, len, r, side, curl, ow) { var key = 'horn' + len + '|' + r + '|' + curl; var g = G(key, function () { var pts = []; for (var i = 0; i <= 10; i++) { var t = i / 10; pts.push(new T.Vector3(Math.sin(t * curl) * len * .35, t * len, -Math.sin(t * 1.4) * len * .15 * curl)); } var cu = new T.CatmullRomCurve3(pts), tg = new T.TubeGeometry(cu, 40, r, 20, false), ps = tg.attributes.position; for (var j = 0; j < ps.count; j++) { var py = ps.getY(j), k = 1 - Math.min(1, py / len) * .92, cpt = cu.getPoint(Math.min(1, Math.max(0, py / len))); ps.setX(j, cpt.x + (ps.getX(j) - cpt.x) * k); ps.setZ(j, cpt.z + (ps.getZ(j) - cpt.z) * k); } tg.computeVertexNormals(); return tg; }); var m = new T.Mesh(g, mat); m.position.set(x, y, z); m.scale.x = side; m.rotation.z = -side * .35; m.castShadow = true; if (ow !== 0) outline(m, ow || .01); par.add(m); return m; }
  // forme plate extrudée (ailes, nageoires, feuilles) — dessinée dans le plan XY puis épaissie
  function flat(par, mat, key, pts, depth, ow) { var g = G('flat' + key, function () { var s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) { var q = pts[i]; if (q.length === 4) s.quadraticCurveTo(q[0], q[1], q[2], q[3]); else s.lineTo(q[0], q[1]); } var e = new T.ExtrudeGeometry(s, { depth: depth || .03, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 3, curveSegments: 12 }); e.translate(0, 0, -(depth || .03) / 2); e.computeVertexNormals(); return e; }); var m = new T.Mesh(g, mat); m.castShadow = true; if (ow !== 0) outline(m, ow || .012); par.add(m); return m; }
  function tube(par, mat, pts, r0, r1, ow, sz) { var key = 'tb' + JSON.stringify(pts) + r0 + '|' + r1 + '|' + (sz || 1); var g = G(key, function () { var cu = new T.CatmullRomCurve3(pts.map(function (q) { return new T.Vector3(q[0], q[1], q[2]); })), N = 48, RS = 20, tg = new T.TubeGeometry(cu, N, 1, RS, false), ps = tg.attributes.position;
      for (var i = 0; i <= N; i++) { var t = i / N, c = cu.getPointAt(t), rr = (r0 + (r1 - r0) * t) * (t > .9 ? Math.sqrt(Math.max(0, 1 - (t - .9) / .1)) * .7 + .3 : 1); for (var j = 0; j <= RS; j++) { var k = i * (RS + 1) + j, dx = ps.getX(k) - c.x, dy = ps.getY(k) - c.y, dz = ps.getZ(k) - c.z; ps.setXYZ(k, c.x + dx * rr, c.y + dy * rr, c.z + dz * rr * (sz || 1)); } }
      tg.computeVertexNormals(); var pl = []; for (var q = 0; q <= 20; q++) { var tq = q / 20, cq = cu.getPointAt(tq); pl.push([cq.x, cq.y, cq.z, (r0 + (r1 - r0) * tq) * (tq > .9 ? Math.sqrt(Math.max(0, 1 - (tq - .9) / .1)) * .7 + .3 : 1)]); } tg.userData.sdf = { t: 'p', p: pl, sz: sz || 1 }; return tg; }); var m = new T.Mesh(g, mat); m.castShadow = true; if (ow !== 0) outline(m, ow || .008); par.add(m); return m; }
  function grp(par, x, y, z) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); par.add(g); return g; }

  // ---------------- autocollants posés sur une ellipsoïde (yeux, bouche, joues, motifs) ----------------
  function capGeo(ax, ay) { return G('capd' + ax.toFixed(3) + '|' + ay.toFixed(3), function () { var n = 24, pos = [], uv = [], idx = []; for (var j = 0; j <= n; j++) for (var i = 0; i <= n; i++) { var u = i / n * 2 - 1, v = j / n * 2 - 1, a = u * ax, b = v * ay; pos.push(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)); uv.push(i / n, j / n); } for (var j2 = 0; j2 < n; j2++) for (var i2 = 0; i2 < n; i2++) { var q = j2 * (n + 1) + i2; idx.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1); } var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }); }
  var Z = new T.Vector3(0, 0, 1);
  // host = l'ellipsoïde ; dir = direction (dans l'espace de la sphère unité) ; ax/ay = demi-largeurs angulaires
  function decal(host, dir, ax, ay, map, o) { o = o || {}; var mat = new T.MeshBasicMaterial({ map: map, transparent: true, alphaTest: .35, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    if (o.lit) { mat = new T.MeshToonMaterial({ map: map, transparent: true, alphaTest: .35, gradientMap: grad(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
    if (CUR) CUR.mats.push(mat); mat.userData.decal = 1;
    var m = new T.Mesh(capGeo(ax, ay), mat), d = new T.Vector3(dir[0], dir[1], dir[2]).normalize(); var q = new T.Quaternion().setFromUnitVectors(Z, d); if (o.roll) q.multiply(new T.Quaternion().setFromAxisAngle(Z, o.roll));
    if (host.userData.def != null) { var sd = host.userData.def, g = m.geometry.clone(), ps = g.attributes.position, v = new T.Vector3(); for (var i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i).applyQuaternion(q); v.multiplyScalar(DEF(sd, v.x, v.y, v.z)); ps.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); m.geometry = g; } else
    m.applyQuaternion(q); var hold = new T.Group(); hold.position.copy(host.position); hold.scale.copy(host.scale).multiplyScalar(1.006); hold.add(m); host.parent.add(hold); m.renderOrder = 2; return m; }

  // ---------------- dessins des yeux / bouches / motifs (canvas) ----------------
  function eyeTex(st, iris, closed) { var key = 'eye' + st + iris + (closed ? 1 : 0); if (TX[key]) return TX[key];
    var c = cv(256), x = c.getContext('2d'), m = 64; x.scale(2, 2);
    if (closed) { x.strokeStyle = '#1a1020'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); if (st === 'old') { x.moveTo(18, 70); x.quadraticCurveTo(64, 56, 110, 70); } else { x.moveTo(16, 60); x.quadraticCurveTo(64, 96, 112, 60); } x.stroke(); return (TX[key] = tex(c)); }
    if (st === 'robot') { x.fillStyle = iris; x.shadowColor = iris; x.shadowBlur = 18; x.fillRect(22, 34, 84, 60); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(30, 42, 24, 14); return (TX[key] = tex(c)); }
    if (st === 'glow') { var gg = x.createRadialGradient(m, m, 4, m, m, 56); gg.addColorStop(0, '#ffffff'); gg.addColorStop(.35, iris); gg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gg; x.beginPath(); x.ellipse(m, m, 50, 58, 0, 0, 7); x.fill(); return (TX[key] = tex(c)); }
    if (st === 'dot') { x.fillStyle = '#16101c'; x.beginPath(); x.ellipse(m, m, 30, 38, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(52, 48, 11, 0, 7); x.fill(); return (TX[key] = tex(c)); }
    // grand œil brillant : contour sombre, iris en dégradé, pupille, 2 reflets
    var sc = st === 'sclera';
    if (sc) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(m, m, 56, 60, 0, 0, 7); x.fill(); }
    x.fillStyle = '#16101c'; x.beginPath(); x.ellipse(m, m + (sc ? 6 : 0), sc ? 38 : 50, sc ? 46 : 60, 0, 0, 7); x.fill();
    var ig = x.createLinearGradient(0, 20, 0, 118); ig.addColorStop(0, shade(iris, -.18)); ig.addColorStop(.55, iris); ig.addColorStop(1, shade(iris, .25)); x.fillStyle = ig; x.beginPath(); x.ellipse(m, m + 8 + (sc ? 4 : 0), sc ? 30 : 38, sc ? 38 : 46, 0, 0, 7); x.fill();
    var irx = sc ? 30 : 38, iry = sc ? 38 : 46, icy = m + 8 + (sc ? 4 : 0); x.save(); x.beginPath(); x.ellipse(m, icy, irx, iry, 0, 0, 7); x.clip();
    for (var fb = 0; fb < 90; fb++) { var fa = fb / 90 * 6.283 + Math.sin(fb * 7.1) * .03, f0 = .35 + Math.abs(Math.sin(fb * 3.7)) * .2; x.strokeStyle = fb % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.16)'; x.lineWidth = .6 + (fb % 3) * .3; x.beginPath(); x.moveTo(m + Math.cos(fa) * irx * f0, icy + Math.sin(fa) * iry * f0); x.lineTo(m + Math.cos(fa) * irx * .97, icy + Math.sin(fa) * iry * .97); x.stroke(); }
    var lg2 = x.createRadialGradient(m, icy, Math.min(irx, iry) * .55, m, icy, Math.max(irx, iry)); lg2.addColorStop(0, 'rgba(0,0,0,0)'); lg2.addColorStop(.8, 'rgba(0,0,0,.05)'); lg2.addColorStop(1, 'rgba(10,4,20,.55)'); x.fillStyle = lg2; x.fillRect(0, 0, 128, 128);
    var ig2 = x.createRadialGradient(m, icy + 6, 2, m, icy + 6, irx * .75); ig2.addColorStop(0, 'rgba(255,240,200,.35)'); ig2.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = ig2; x.fillRect(0, 0, 128, 128);
    var tg3 = x.createLinearGradient(0, icy - iry, 0, icy - iry * .2); tg3.addColorStop(0, 'rgba(0,0,0,.45)'); tg3.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = tg3; x.fillRect(0, 0, 128, 128); x.restore();
    x.fillStyle = '#0a0610'; x.beginPath(); x.ellipse(m, m + 10, sc ? 14 : 18, sc ? 18 : 24, 0, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; x.beginPath(); x.ellipse(m, m + 10, sc ? 15 : 19, sc ? 19 : 25, 0, 0, 7); x.stroke();
    x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(m - 16, m - 18, 15, 18, -.3, 0, 7); x.fill(); x.beginPath(); x.arc(m + 18, m + 28, 7, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(m - 2, m - 26, 3, 0, 7); x.fill(); x.beginPath(); x.arc(m + 24, m + 14, 2, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(m + 6, m + 36, 14, 4, -.2, 0, 7); x.fill();
    if (st === 'fierce') { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 0); x.lineTo(128, 30); x.lineTo(0, 52); x.fill(); x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#16101c'; x.lineWidth = 9; x.beginPath(); x.moveTo(6, 52); x.lineTo(124, 30); x.stroke(); }
    if (st === 'sleepy') { x.globalCompositeOperation = 'destination-out'; x.fillRect(0, 0, 128, 52); x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#16101c'; x.lineWidth = 9; x.beginPath(); x.moveTo(8, 54); x.quadraticCurveTo(64, 46, 120, 54); x.stroke(); }
    if (st === 'soft') { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 0); x.lineTo(128, 28); x.quadraticCurveTo(64, 14, 0, 28); x.fill(); x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#16101c'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(10, 30); x.quadraticCurveTo(64, 14, 118, 30); x.stroke(); }
    if (st === 'old') { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(0, 0); x.lineTo(128, 0); x.lineTo(128, 60); x.quadraticCurveTo(64, 40, 0, 52); x.fill(); x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#16101c'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.moveTo(6, 54); x.quadraticCurveTo(64, 40, 122, 60); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(20, 38); x.quadraticCurveTo(64, 26, 110, 44); x.stroke(); }
    if (st === 'cute') { x.strokeStyle = '#16101c'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(106, 30); x.lineTo(124, 14); x.moveTo(112, 44); x.lineTo(127, 34); x.stroke(); }
    return (TX[key] = tex(c)); }
  function mouthTex(st, open) { var key = 'mouth' + st + (open ? 1 : 0); if (TX[key]) return TX[key]; var c = cv(256, 128), x = c.getContext('2d'); x.scale(2, 2); x.lineCap = 'round'; x.lineJoin = 'round';
    var dark = '#3a1020', ln = '#1a0a14';
    if (open || st === 'open' || st === 'roar') { x.fillStyle = dark; x.beginPath(); x.moveTo(26, 14); x.quadraticCurveTo(64, 70, 102, 14); x.quadraticCurveTo(64, 26, 26, 14); x.fill(); x.fillStyle = '#ff7a90'; x.beginPath(); x.ellipse(64, 42, 18, 9, 0, 0, 7); x.fill(); if (st === 'teeth' || st === 'fang' || st === 'roar') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(36, 16); x.lineTo(44, 32); x.lineTo(50, 18); x.moveTo(78, 18); x.lineTo(84, 32); x.lineTo(92, 16); x.fill(); } return (TX[key] = tex(c)); }
    x.strokeStyle = ln; x.lineWidth = 7;
    if (st === 'cat') { x.beginPath(); x.moveTo(30, 18); x.quadraticCurveTo(46, 38, 64, 20); x.quadraticCurveTo(82, 38, 98, 18); x.stroke(); }
    else if (st === 'grin' || st === 'teeth') { x.fillStyle = dark; x.beginPath(); x.moveTo(22, 14); x.quadraticCurveTo(64, 60, 106, 14); x.closePath(); x.fill(); x.fillStyle = '#fff'; x.fillRect(30, 15, 68, 10); x.stroke(); }
    else if (st === 'fang') { x.beginPath(); x.moveTo(26, 16); x.quadraticCurveTo(64, 46, 102, 16); x.stroke(); x.fillStyle = '#fff'; x.strokeStyle = ln; x.lineWidth = 3; [44, 84].forEach(function (q) { x.beginPath(); x.moveTo(q - 6, 22); x.lineTo(q, 38); x.lineTo(q + 6, 24); x.closePath(); x.fill(); x.stroke(); }); }
    else if (st === 'shy') { x.beginPath(); x.moveTo(36, 22); x.quadraticCurveTo(66, 36, 92, 16); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(96, 16, 5, -.4, 1.7); x.stroke(); }
    else if (st === 'grumpy') { x.beginPath(); x.moveTo(34, 32); x.quadraticCurveTo(64, 14, 94, 32); x.stroke(); }
    else if (st === 'small') { x.beginPath(); x.moveTo(50, 22); x.quadraticCurveTo(64, 32, 78, 22); x.stroke(); }
    else if (st === 'tooth1') { x.beginPath(); x.moveTo(30, 20); x.quadraticCurveTo(64, 36, 100, 18); x.stroke(); x.fillStyle = '#f4e6b8'; x.strokeStyle = ln; x.lineWidth = 3; x.beginPath(); x.moveTo(40, 26); x.lineTo(46, 2); x.lineTo(53, 26); x.closePath(); x.fill(); x.stroke(); }
    else { x.beginPath(); x.moveTo(28, 16); x.quadraticCurveTo(64, 50, 100, 16); x.stroke(); }
    return (TX[key] = tex(c)); }
  function blushTex() { if (TX.blush) return TX.blush; var c = cv(64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,110,140,.85)'); g.addColorStop(1, 'rgba(255,110,140,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); var t = tex(c); return (TX.blush = t); }
  function patchTex(col) { var key = 'patch' + col; if (TX[key]) return TX[key]; var c = cv(64), x = c.getContext('2d'); x.fillStyle = col; x.beginPath(); x.ellipse(32, 32, 30, 30, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.ellipse(24, 22, 10, 7, -.4, 0, 7); x.fill(); return (TX[key] = tex(c)); }
  // texture du corps (sphère : devant = u .25) : ventre clair, rayures, taches, écailles, reflets
  // DÉTAIL ×4 : la texture du corps est agrandie en 1024 et recouverte de micro-détails (milliers de poils fins, écailles cernées, grain de roche, métal brossé)
  var LITE = 0; // le modèle Blender va remplacer l'ancien : on ne calcule pas ses textures détaillées ni sa fourrure (téléphones)
  function detailUp(c, kind, r) { if (LITE) return c; var UPK = HD ? 2 : 1, NK = HD ? 4 : 2, W = c.width * UPK, H = c.height * UPK, o = cv(W, H), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H); var i;
    if (kind === 'fur' || kind === 'spots' || kind === 'stripes' || kind === 'pinata') { x.lineCap = 'round';
      for (i = 0; i < 260 * NK; i++) { var cx = r() * W, cy = r() * H, ca = Math.PI / 2 + (r() - .5) * .6; for (var k = 0; k < 9; k++) { var fx = cx + (r() - .5) * 14, fy = cy + (r() - .5) * 8, fl = 10 + r() * 14; x.strokeStyle = 'rgba(0,0,0,' + (.04 + r() * .05) + ')'; x.lineWidth = 1 + r(); x.beginPath(); x.moveTo(fx, fy); x.quadraticCurveTo(fx + Math.cos(ca) * fl * .5 + 3, fy + Math.sin(ca) * fl * .5, fx + Math.cos(ca) * fl, fy + Math.sin(ca) * fl); x.stroke(); } }
      for (i = 0; i < 5200 * NK; i++) { var gx = r() * W, gy = r() * H, gl = 5 + r() * 11, ga = Math.PI / 2 + (r() - .5) * .7, lt = r() < .55; x.strokeStyle = lt ? 'rgba(255,255,255,' + (.04 + r() * .07) + ')' : 'rgba(0,0,0,' + (.03 + r() * .05) + ')'; x.lineWidth = .7 + r() * .9; x.beginPath(); x.moveTo(gx, gy); x.quadraticCurveTo(gx + Math.cos(ga) * gl * .5 + 1.5, gy + Math.sin(ga) * gl * .5, gx + Math.cos(ga) * gl, gy + Math.sin(ga) * gl); x.stroke(); } }
    else if (kind === 'scale') { for (var yy = 0; yy < H; yy += 14) for (var xx = (yy / 14 % 2) * 9; xx < W; xx += 18) { x.strokeStyle = 'rgba(0,0,0,.16)'; x.lineWidth = 1.3; x.beginPath(); x.arc(xx, yy, 9, .15, Math.PI - .15); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.beginPath(); x.arc(xx, yy - 2, 6, Math.PI + .6, -.6); x.stroke(); }
      for (i = 0; i < 2500 * NK; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.06)'; x.fillRect(r() * W, r() * H, 1.5, 1.5); } }
    else if (kind === 'rock') { for (i = 0; i < 7000 * NK; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,' + r() * .1 + ')' : 'rgba(0,0,0,' + r() * .12 + ')'; var d = .8 + r() * 1.8; x.fillRect(r() * W, r() * H, d, d); }
      x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 1; for (var ck = 0; ck < 70 * NK; ck++) { var qx = r() * W, qy = r() * H; x.beginPath(); x.moveTo(qx, qy); for (var cs = 0; cs < 5; cs++) { qx += (r() - .5) * 18; qy += (r() - .4) * 14; x.lineTo(qx, qy); } x.stroke(); } }
    else if (kind === 'metal') { for (i = 0; i < 900; i++) { var my = r() * H; x.strokeStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, my); x.lineTo(W, my + (r() - .5) * 3); x.stroke(); } x.strokeStyle = 'rgba(255,255,255,.22)'; for (var sc = 0; sc < 60; sc++) { var sx2 = r() * W, sy2 = r() * H; x.beginPath(); x.moveTo(sx2, sy2); x.lineTo(sx2 + (r() - .5) * 30, sy2 + (r() - .5) * 10); x.stroke(); } }
    else for (i = 0; i < 4000 * NK; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,' + r() * .07 + ')' : 'rgba(0,0,0,' + r() * .07 + ')'; x.fillRect(r() * W, r() * H, 1.2, 1.2); }
    return o; }
  // micro-texture partagée pour toutes les pièces unies (cornes, griffes, vêtements…) : grain doux + petites taches, pour qu'aucune surface ne soit plate
  var MICT = null; function micro() { if (MICT) return MICT; var c = cv(512, 512), x = c.getContext('2d'), r = mulb(77); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 512, 512); x.scale(2, 2);
    for (var i = 0; i < 40; i++) { var g = x.createRadialGradient(0, 0, 1, 0, 0, 34); g.addColorStop(0, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(r() * 256, r() * 256); x.fillStyle = g; x.fillRect(-34, -34, 68, 68); x.restore(); }
    for (var k = 0; k < 12000; k++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,' + r() * .07 + ')' : 'rgba(255,255,255,' + r() * .05 + ')'; x.fillRect(r() * 256, r() * 256, .7, .7); } for (k = 0; k < 900; k++) { var mx = r() * 256, my = r() * 256, ml = 2 + r() * 4, ma = r() * 6.28; x.strokeStyle = r() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; x.lineWidth = .5; x.beginPath(); x.moveTo(mx, my); x.lineTo(mx + Math.cos(ma) * ml, my + Math.sin(ma) * ml); x.stroke(); }
    MICT = new T.CanvasTexture(c); MICT.wrapS = MICT.wrapT = T.RepeatWrapping; MICT.encoding = T.sRGBEncoding; MICT.anisotropy = 4; return MICT; }
  function bodyTex(base, belly, kind, acc, bellyOn) { var key = 'body' + base + belly + kind + acc + (bellyOn ? 1 : 0); if (TX[key]) return TX[key];
    var W = 1024, H = 512, c = cv(W, H), x = c.getContext('2d'), r = mulb(key.length * 7 + base.charCodeAt(1));
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    var gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,.1)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    if (kind === 'fur' || kind === 'spots' || kind === 'furstripes') { // touffes de poils : mèches courbes claires / foncées, plus des zones plus sombres
      for (var cl = 0; cl < 40; cl++) { var cg = x.createRadialGradient(0, 0, 2, 0, 0, 40); cg.addColorStop(0, 'rgba(0,0,0,.07)'); cg.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(r() * W, r() * H); x.fillStyle = cg; x.fillRect(-40, -40, 80, 80); x.restore(); }
      x.lineCap = 'round'; for (var i = 0; i < 900; i++) { var fx = r() * W, fy = r() * H, fl = 6 + r() * 10, fa = Math.PI / 2 + (r() - .5) * .5; x.strokeStyle = r() < .5 ? 'rgba(255,255,255,' + (.03 + r() * .05) + ')' : 'rgba(0,0,0,' + (.02 + r() * .035) + ')'; x.lineWidth = 1.4 + r() * 1.6; x.beginPath(); x.moveTo(fx, fy); x.quadraticCurveTo(fx + Math.cos(fa) * fl * .5 + 2, fy + Math.sin(fa) * fl * .5, fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl); x.stroke(); } }
    if (kind === 'scale') for (var yy = 0; yy < H; yy += 12) for (var xx = (yy / 12 % 2) * 8; xx < W; xx += 16) { var sg = x.createRadialGradient(xx, yy + 2, 1, xx, yy + 4, 10); sg.addColorStop(0, 'rgba(255,255,255,.16)'); sg.addColorStop(.7, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = sg; x.beginPath(); x.arc(xx, yy + 4, 9, 0, Math.PI); x.fill(); x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = 1.6; x.beginPath(); x.arc(xx, yy, 9, .2, Math.PI - .2); x.stroke(); }
    if (kind === 'stripes' || kind === 'furstripes') { x.fillStyle = acc || 'rgba(0,0,0,.6)'; for (var s = 0; s < 10; s++) { var sx = s * W / 10; x.beginPath(); x.moveTo(sx, 0); x.quadraticCurveTo(sx + 10, H * .3, sx + 4, H * .55); x.lineTo(sx + 18, H * .55); x.quadraticCurveTo(sx + 26, H * .3, sx + 20, 0); x.fill(); } }
    if (kind === 'spots') for (var p = 0; p < 26; p++) { var px = r() * W, py = H * .1 + r() * H * .55, pr = 7 + r() * 8; x.fillStyle = acc || 'rgba(40,22,10,.85)'; for (var q = 0; q < 5; q++) { x.beginPath(); x.ellipse(px + Math.cos(q * 1.25) * pr, py + Math.sin(q * 1.25) * pr * .8, pr * .42, pr * .34, q, 0, 7); x.fill(); } }
    if (kind === 'dots') for (var p2 = 0; p2 < 30; p2++) { x.fillStyle = acc; x.beginPath(); x.arc(r() * W, H * .1 + r() * H * .6, 4 + r() * 6, 0, 7); x.fill(); }
    if (kind === 'pinata') { var PC = ['#ff5aa0', '#40c0ff', '#f8c838', '#7ad850', '#b070f0']; for (var b = 0; b < 12; b++) { x.fillStyle = PC[b % 5]; x.fillRect(0, b * H / 12, W, H / 12 + 1); for (var z = 0; z < 40; z++) { x.fillStyle = shade(PC[b % 5], -.15); x.beginPath(); x.moveTo(z * 13, (b + 1) * H / 12); x.lineTo(z * 13 + 6, (b + 1) * H / 12 + 5); x.lineTo(z * 13 + 12, (b + 1) * H / 12); x.fill(); } } }
    if (kind === 'rock') for (var k = 0; k < 60; k++) { x.fillStyle = 'rgba(0,0,0,' + (.04 + r() * .08) + ')'; x.beginPath(); x.ellipse(r() * W, r() * H, 6 + r() * 20, 4 + r() * 12, r() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.ellipse(r() * W, r() * H, 4 + r() * 10, 3 + r() * 6, r() * 3, 0, 7); x.fill(); }
    if (kind === 'rock') { x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.6; for (var ck = 0; ck < 26; ck++) { var qx = r() * W, qy = r() * H; x.beginPath(); x.moveTo(qx, qy); for (var cs = 0; cs < 4; cs++) { qx += (r() - .5) * 30; qy += (r() - .3) * 22; x.lineTo(qx, qy); } x.stroke(); } for (var mo = 0; mo < 18; mo++) { x.fillStyle = 'rgba(90,150,60,.25)'; x.beginPath(); x.ellipse(r() * W, r() * H * .4, 10 + r() * 14, 5 + r() * 6, 0, 0, 7); x.fill(); } }
    if (kind === 'metal') { for (var mm = 0; mm < 6; mm++) { x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, mm * H / 6, W, 3); } for (var rv = 0; rv < 40; rv++) { x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc((rv % 20) * W / 20 + 10, (rv < 20 ? .2 : .8) * H, 3, 0, 7); x.fill(); } }
    if (bellyOn) { var bg = x.createRadialGradient(W * .25, H * .62, 6, W * .25, H * .62, H * .42); bg.addColorStop(0, belly); bg.addColorStop(.75, belly); bg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = bg; x.beginPath(); x.ellipse(W * .25, H * .62, W * .12, H * .36, 0, 0, 7); x.fill(); }
    var bt = tex(detailUp(c, kind, r)); if (kind === 'fur' || kind === 'spots' || kind === 'furstripes') bt.isFur = 1; return (TX[key] = bt); }
  function mulb(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function has(f, k) { return f.indexOf(k) >= 0; }

  // ---------------- visage : yeux + bouche + joues sur une ellipsoïde ----------------
  function face(rig, host, o) { o = o || {}; var gap = o.gap || .34, ey = o.ey === undefined ? .1 : o.ey, es = o.es || .26, iris = o.iris || '#3a2a20', st = o.st || 'big';
    var eyes = [];
    [-1, 1].forEach(function (s) { var stS = o.oneEye && s === (o.oneEye) ? 'shut' : st; var open = eyeTex(stS === 'shut' ? st : st, iris, stS === 'shut'), shut = eyeTex(st === 'old' ? 'old' : st, iris, true);
      var m = decal(host, [s * gap, ey, 1], es * (o.ew || .82), es, open, { roll: o.slant ? -s * o.slant : 0 }); m.renderOrder = 4; m.material.polygonOffsetFactor = -5; m.material.polygonOffsetUnits = -5; m.userData.open = open; m.userData.shut = shut; m.userData.fixShut = stS === 'shut'; eyes.push(m); });
    rig.eyes = rig.eyes.concat(eyes);
    if (o.mouth !== 'none') { var mt = o.mouth || 'smile'; var mm = decal(host, [o.mx || 0, o.my === undefined ? -.22 : o.my, 1], .2 * (o.ms || 1), .1 * (o.ms || 1), mouthTex(mt, false)); mm.userData.closedT = mouthTex(mt, false); mm.userData.openT = mouthTex(mt === 'teeth' || mt === 'fang' || mt === 'grin' ? 'teeth' : mt === 'roar' ? 'roar' : 'open', true); rig.mouths.push(mm); }
    if (o.blush !== false) [-1, 1].forEach(function (s) { decal(host, [s * (gap + .22), ey - .2, 1], .14, .09, blushTex()); });
  }

  // ---------------- parties animées ----------------
  function P(rig, kind, o, side, i, extra) { var p = { o: o, k: kind, s: side || 1, i: i || 0, r0: o.rotation.clone(), p0: o.position.clone(), x: extra || {} }; rig.parts.push(p); return p; }
  // matériau « à os » (copie du matériau avec skinning) pour les queues continues
  function skinMat(m) { if (m.userData.skm) return m.userData.skm; var e0 = m.userData.em0, e1 = m.userData.ei0; m.userData = {}; var s = m.clone(); s.skinning = true; s.onBeforeCompile = RIM; s.userData = { em0: e0, ei0: e1 }; m.userData = { em0: e0, ei0: e1, skm: s }; if (CUR) CUR.mats.push(s); return s; }
  function outlineSk(sm, w) { var mat = new T.ShaderMaterial({ side: T.BackSide, skinning: true, transparent: true, uniforms: { w: { value: w }, uOp: { value: 1 } },
      vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nuniform float w;void main(){vec3 objectNormal=normal;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\nvec3 transformed=position;\n#include <skinning_vertex>\ntransformed+=normalize(objectNormal)*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}',
      fragmentShader: 'uniform float uOp;void main(){if(uOp<.98)discard;gl_FragColor=vec4(.08,.05,.12,1.);}' });
    var o = new T.SkinnedMesh(sm.geometry, mat); o.raycast = function () { }; o.userData.outline = 1; o.frustumCulled = false; sm.add(o); o.bind(sm.skeleton, sm.bindMatrix); return o; }
  // tube effilé continu (une seule surface lisse) déformé par une chaîne d'os : queue, antenne, tentacule
  function tubeSkinGeo(n, segL, r0, r1, sx) { return G('tsk' + n + '|' + segL + '|' + r0 + '|' + r1 + '|' + (sx || 1), function () { var L = n * segL, p = [], k, a, N = n * 8;
      for (k = 0; k <= 6; k++) { a = -Math.PI / 2 + k / 6 * Math.PI / 2; p.push(new T.Vector2(Math.cos(a) * r1 + .0001, -L + Math.sin(a) * r1)); }
      for (k = 1; k < N; k++) { var t = 1 - k / N; p.push(new T.Vector2(r0 + (r1 - r0) * t, -t * L)); }
      for (k = 0; k <= 6; k++) { a = k / 6 * Math.PI / 2; p.push(new T.Vector2(Math.cos(a) * r0 + .0001, Math.sin(a) * r0)); }
      var g = new T.LatheGeometry(p, 18); if (sx && sx !== 1) g.scale(sx, 1, 1); g.computeVertexNormals();
      var ps = g.attributes.position, si = [], sw = [];
      for (var i = 0; i < ps.count; i++) { var f = Math.max(0, Math.min(n - .5, -ps.getY(i) / segL)) - .5, j = Math.max(0, Math.floor(f)), u = f - j; if (f < 0) { j = 0; u = 0; } var j2 = Math.min(n - 1, j + 1); u = u * u * (3 - 2 * u); si.push(j, j2, 0, 0); sw.push(1 - u, u, 0, 0); }
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); g.userData.sdf = { t: 'ch', n: n, L: segL, r0: r0, r1: r1, sx: sx || 1 }; return g; }); }
  function chain(rig, par, n, segL, r0, r1, mat, kind, dir, ow, sx) { // renvoie les os (on peut accrocher des objets au bout : rig.tail[n-1])
    var holder = grp(par, 0, 0, 0); if (dir) holder.rotation.set(dir[0], dir[1], dir[2]);
    var bones = [], prev = null;
    for (var i = 0; i < n; i++) { var b = new T.Bone(); b.position.y = i ? -segL : 0; if (prev) prev.add(b); bones.push(b); prev = b; P(rig, kind, b, 1, i); }
    var sm = new T.SkinnedMesh(tubeSkinGeo(n, segL, r0, r1, sx), skinMat(mat)); sm.castShadow = true; sm.frustumCulled = false; sm.add(bones[0]); holder.add(sm); sm.bind(new T.Skeleton(bones));
    if (ow !== 0) outlineSk(sm, ow || .012);
    return bones; }

  // ---------------- couleurs de base par espèce ----------------
  function pal(id, shiny) { var d = SP[id][7] || {}, c = (d.c || ['#c0a080', '#f0e0c0', '#303030']).slice(); if (shiny) { c = c.map(function (q) { var C = new T.Color(); C.setStyle(q); C.convertLinearToSRGB(); var h = {}; C.getHSL(h); C.setHSL((h.h + .45) % 1, Math.min(1, h.s * 1.1 + .05), h.l); return '#' + C.getHexString(); }); } return c; }
  function stageOf(id) { var n = 0; for (var i = 1; i < SP.length; i++) { var e = SP[i] && SP[i][4]; if (!e) continue; if (e.to === id) { n = 1 + stageOf(i); break; } if (e.stone) for (var k in e.stone) if (e.stone[k] === id) { n = 1 + stageOf(i); break; } } return n; }
  function irisOf(c) { var cand = [c[2], c[0], '#3a2a20']; for (var i = 0; i < cand.length; i++) { var l = lum(cand[i]); if (l > .12 && l < .78) return cand[i]; } return '#3a2a20'; }

  // ================================================================== GABARITS PAR TYPE DE CORPS
  function headFeats(rig, head, H, f, c, M) { // H = l'ellipsoïde de la tête (mesh), M = matériaux
    var hx = H.scale.x, hy = H.scale.y, hz = H.scale.z, top = H.position.y + hy;
    if (has(f, 'ears')) [-1, 1].forEach(function (s) { var e = grp(head, s * hx * .55, H.position.y + hy * .72, -hz * .05); e.rotation.z = -s * .35; var cn = cone(e, M.main, hx * .3, hy * .75, 0, 0, 0); var inn = cone(e, M.inner, hx * .17, hy * .5, 0, .02, hz * .1, 0, 0, 0); inn.scale.z = .5; P(rig, 'ear', e, s); });
    if (has(f, 'rears')) [-1, 1].forEach(function (s) { var e = grp(head, s * hx * .72, H.position.y + hy * .62, -hz * .1); E(e, M.main, 0, 0, 0, hx * .32, hy * .32, hz * .12); E(e, M.inner, 0, 0, hz * .08, hx * .2, hy * .2, hz * .06, 0); e.rotation.z = -s * .4; P(rig, 'ear', e, s); });
    if (has(f, 'lears')) [-1, 1].forEach(function (s) { var e = grp(head, s * hx * .32, H.position.y + hy * .8, -hz * .1); e.rotation.z = -s * .22; var o = E(e, M.main, 0, hy * .7, 0, hx * .2, hy * .8, hz * .12); E(e, M.inner, 0, hy * .7, hz * .06, hx * .11, hy * .62, hz * .07, 0); P(rig, 'ear', e, s, 0, { long: 1 }); });
    if (has(f, 'horns')) [-1, 1].forEach(function (s) { horn(head, M.horn, s * hx * .42, H.position.y + hy * .62, 0, hy * .75, hx * .1, s, 1.2); });
    if (has(f, 'crest')) for (var k = 0; k < 3; k++) { var cr = grp(head, 0, top - hy * .08, -hz * .2 - k * hz * .18); cr.rotation.x = -.5 - k * .25; cone(cr, M.acc, hx * .12, hy * (.6 - k * .12), 0, 0, 0); P(rig, 'ear', cr, 1); }
    if (has(f, 'tuft')) { var tf = grp(head, 0, top - .02, 0); for (var j = 0; j < 3; j++) { var cc = cone(tf, M.main, hx * .1, hy * .4, (j - 1) * hx * .12, 0, 0, 0, (1 - j) * .5); } P(rig, 'ear', tf, 1); }
    if (has(f, 'mohawk')) for (var k2 = 0; k2 < 5; k2++) cone(head, M.acc, hx * .1, hy * .45, 0, top - hy * .15 - Math.abs(k2 - 2) * .02, hz * .3 - k2 * hz * .22, -.3 + k2 * .15, 0);
    if (has(f, 'crown')) { var cw = grp(head, 0, top - hy * .12, 0); var ring = new T.Mesh(G('crownr', function () { return new T.CylinderGeometry(.5, .55, .25, 20, 1, true); }), M.gold); ring.material.side = T.DoubleSide; ring.scale.setScalar(hx * .9); cw.add(ring); for (var k3 = 0; k3 < 5; k3++) { var a = k3 / 5 * 6.283; cone(cw, M.gold, hx * .1, hy * .4, Math.cos(a) * hx * .46, hx * .1, Math.sin(a) * hx * .46); } E(cw, M.gem, 0, hx * .05, hx * .5, hx * .08, hx * .08, hx * .05, 0); }
    if (has(f, 'antenna')) [-1, 1].forEach(function (s) { var a = grp(head, s * hx * .3, top - hy * .1, 0); a.rotation.z = -s * .3; var sg = chain(rig, a, 3, hy * .22, .018, .012, M.dark, 'ant', [Math.PI, 0, 0], 0); var tip = E(sg[2], M.acc, 0, -hy * .24, 0, .06, .06, .06); });
    if (has(f, 'flame')) { var fl = grp(head, 0, top - .03, 0); flame(rig, fl, hx * .55, c); }
    if (has(f, 'leaf')) { var lf = grp(head, 0, top - .02, 0); lf.rotation.z = .4; var lm = flat(lf, M.leaf, 'leaf', [[0, 0], [.18, .1, .1, .32], [-.05, .12, 0, 0]], .02); lm.scale.setScalar(hx * 1.4); P(rig, 'ear', lf, 1); }
    if (has(f, 'pointy') || has(f, 'hat')) { var ht = grp(head, 0, top - hy * .15, 0); ht.rotation.x = -.15; if (has(f, 'pointy')) { cone(ht, M.acc, hx * .7, hy * 1.2, 0, 0, 0); E(ht, M.white, 0, hy * 1.2, 0, .06, .06, .06); } else { E(ht, M.acc, 0, 0, 0, hx * 1.1, .03, hx * 1.1); C(ht, M.acc, -.01, hx * .55, hx * .55).position.y = hy * .45; } P(rig, 'ear', ht, 1); }
    if (has(f, 'tophat')) { var th = grp(head, 0, top - hy * .12, 0); E(th, M.dark, 0, 0, 0, hx * .9, .03, hx * .9); var tc = new T.Mesh(G('tophat', function () { return new T.CylinderGeometry(.5, .48, 1, 20); }), M.dark); tc.scale.set(hx * 1.1, hy * .7, hx * 1.1); tc.position.y = hy * .36; th.add(tc); outline(tc, .01); }
    if (has(f, 'lamp')) { var lp = grp(head, 0, top - hy * .3, 0); var hm = new T.Mesh(G('hdome', function () { return new T.SphereGeometry(1, 24, 12, 0, 6.283, 0, 1.5); }), M.acc); hm.scale.set(hx * 1.06, hy * .85, hz * 1.06); lp.add(hm); outline(hm, .01); E(lp, toon('#fff8c0', { em: '#ffe070', ei: 1 }), 0, hy * .45, hz * .95, .07, .07, .04, 0); }
    if (has(f, 'band')) { var bd = new T.Mesh(G('band', function () { return new T.TorusGeometry(1, .08, 8, 30); }), M.acc); bd.rotation.x = Math.PI / 2 - .2; bd.scale.set(hx * 1.02, hz * 1.02, 1); bd.position.y = H.position.y + hy * .45; head.add(bd); }
    if (has(f, 'goggles')) { var gg = grp(head, 0, H.position.y + hy * .55, hz * .62); gg.rotation.x = -.4; [-1, 1].forEach(function (s) { var r = new T.Mesh(G('gogr', function () { return new T.TorusGeometry(1, .22, 10, 22); }), M.dark); r.scale.setScalar(hx * .22); r.position.x = s * hx * .3; gg.add(r); E(gg, toon('#a0e0ff', { em: '#60c0ff', ei: .5 }), s * hx * .3, 0, 0, hx * .2, hx * .2, .03, 0); }); }
    if (has(f, 'shades')) { var sh = grp(head, 0, H.position.y + hy * .12, hz * .93); [-1, 1].forEach(function (s) { E(sh, M.shades, s * hx * .3, 0, 0, hx * .26, hy * .17, .04, .008); }); E(sh, M.shades, 0, hy * .05, 0, hx * .12, .02, .02, 0); }
    if (has(f, 'snout')) { var dg = has(f, 'dog') ? 1.35 : 1; var sn = E(head, M.belly, 0, H.position.y - hy * .22, hz * .82, hx * .36 * dg, hy * .27, hz * .32 * dg, .012); E(head, M.nose, 0, H.position.y - hy * .1, hz * (.82 + .3 * dg), hx * .1, hy * .08, hz * .07, 0); rig.snout = sn; }
    if (has(f, 'whisk')) [-1, 1].forEach(function (s) { for (var w = 0; w < 2; w++) { var wm = new T.Mesh(G('whisk', function () { var g = new T.CylinderGeometry(.006, .004, 1, 4); g.translate(0, .5, 0); return g; }), M.dark); wm.scale.y = hx * .65; wm.position.set(s * hx * .25, H.position.y - hy * (.2 + w * .08), hz * .95); wm.rotation.z = -s * (1.45 + w * .2); head.add(wm); } });
    if (has(f, 'mane') || has(f, 'fluff') || has(f, 'fur')) { var nm = has(f, 'mane') ? M.acc : M.white; for (var mk = 0; mk < 10; mk++) { var aa = mk / 10 * 6.283; E(head, nm, Math.cos(aa) * hx * .85, H.position.y - hy * .55 + Math.sin(aa) * .02, Math.sin(aa) * hz * .6 - hz * .1, hx * .32, hy * .28, hz * .28, .01); } }
    if (has(f, 'frill')) { var fr = grp(head, 0, H.position.y, -hz * .5); var fm = flat(fr, M.acc, 'frill', [[-.5, 0], [-.6, .4, -.25, .55], [0, .75, .25, .55], [.6, .4, .5, 0]], .03); fm.scale.setScalar(hx * 1.4); P(rig, 'ear', fr, 1); }
    if (has(f, 'owl')) [-1, 1].forEach(function (s) { var t = grp(head, s * hx * .5, top - hy * .15, 0); t.rotation.z = -s * .5; cone(t, M.main, hx * .14, hy * .45, 0, 0, 0); P(rig, 'ear', t, s); });
    if (has(f, 'gills3')) [-1, 1].forEach(function (s) { for (var gi = 0; gi < 3; gi++) { var gl = grp(head, s * hx * .82, H.position.y + hy * (.05 + gi * .22) - .05, -hz * .1); gl.rotation.z = -s * (1.2 - gi * .4); var gm = C(gl, M.acc, hy * .5, hx * .08, hx * .05); gm.rotation.z = Math.PI; for (var fq = 1; fq < 4; fq++) E(gl, M.acc, 0, hy * .12 * fq, 0, hx * .1, hx * .05, hx * .05, 0); P(rig, 'gill', gl, s, gi); } });
    if (has(f, 'moon')) decal(H, [0, .55, 1], .22, .22, patchTex('#f8e040'));
    if (has(f, 'scar')) decal(H, [.35, .45, 1], .14, .2, scarTex());
    if (has(f, 'patch')) decal(H, [-.34, .12, 1], .24, .24, patchTex('#1a1420'));
  }
  function scarTex() { if (TX.scar) return TX.scar; var c = cv(64), x = c.getContext('2d'); x.strokeStyle = '#7a2a30'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(20, 6); x.lineTo(44, 58); x.stroke(); x.lineWidth = 4; for (var i = 0; i < 4; i++) { x.beginPath(); x.moveTo(22 + i * 6, 18 + i * 12); x.lineTo(36 + i * 6, 12 + i * 12); x.stroke(); } return (TX.scar = tex(c)); }
  function flame(rig, par, s, c) { var col = '#ff8a20'; var ou = new T.Mesh(G('flameg', function () { var p = []; for (var i = 0; i <= 14; i++) { var t = i / 14; p.push(new T.Vector2(Math.sin(t * Math.PI) * (1 - t * .55) * .42 + .0001, t * 1.3)); } return new T.LatheGeometry(p, 18); }), toon('#ffb030', { em: '#ff6a10', ei: .9 })); ou.scale.setScalar(s); par.add(ou); var inn = new T.Mesh(ou.geometry, toon('#fff0a0', { em: '#ffd040', ei: 1 })); inn.scale.setScalar(s * .6); inn.position.y = s * .05; par.add(inn); P(rig, 'flame', par, 1, 0, { s: s }); }
  function bodyFeats(rig, body, B, f, c, M, id) {
    var bx = B.scale.x, by = B.scale.y, bz = B.scale.z, cy = B.position.y;
    if (has(f, 'spikes')) for (var i = 0; i < 5; i++) { var a = -.9 + i * .45; cone(body, M.horn, bx * .14, by * .4, 0, cy + Math.cos(a) * by * .92, -Math.sin(-a) * bz * .1 - bz * .5 + i * bz * .02, -.6 + i * .15, 0); }
    if (has(f, 'plates')) for (var i2 = 0; i2 < 4; i2++) { var pl = flat(body, M.acc, 'plate', [[-.1, 0], [0, .22], [.1, 0]], .05); pl.rotation.y = Math.PI / 2; pl.position.set(0, cy + by * .85, bz * (.3 - i2 * .3)); pl.scale.setScalar(by * 1.2); }
    if (has(f, 'belt')) { var bt = new T.Mesh(G('belt', function () { return new T.TorusGeometry(1, .09, 8, 30); }), M.dark); bt.rotation.x = Math.PI / 2; bt.scale.set(bx * 1.02, bz * 1.02, 1); bt.position.y = cy - by * .35; body.add(bt); E(body, M.gold, 0, cy - by * .35, bz * 1.03, .08, .06, .03, 0); }
    if (has(f, 'scarf')) { var sf = new T.Mesh(G('scarf', function () { return new T.TorusGeometry(1, .16, 10, 30); }), M.acc); sf.rotation.x = Math.PI / 2; sf.scale.set(bx * .75, bz * .75, 1); sf.position.y = cy + by * .78; body.add(sf); outline(sf, .01); var tl = grp(body, bx * .3, cy + by * .7, bz * .5); C(tl, M.acc, by * .45, .05, .04).rotation.z = .3; P(rig, 'ear', tl, 1); }
    if (has(f, 'rings')) { var rg = new T.Mesh(G('ringb', function () { return new T.TorusGeometry(1, .05, 8, 40); }), M.gold); rg.rotation.x = Math.PI / 2 - .3; rg.scale.setScalar(bx * 1.45); rg.position.y = cy; body.add(rg); P(rig, 'spin', rg, 1); }
    if (has(f, 'zig')) decal(B, [0, .1, 1], .35, .4, zigTex());
    if (has(f, 'flowers') || has(f, 'moss')) for (var k = 0; k < 4; k++) { var ang = k * 1.6, fx = Math.cos(ang) * bx * .55, fz = Math.sin(ang) * bz * .55; var fy = cy + by * Math.sqrt(Math.max(0, 1 - .3)) * .92; if (has(f, 'moss')) E(body, M.leaf, fx, fy - .02, fz, bx * .25, by * .1, bz * .22, 0); if (has(f, 'flowers')) { var fg = grp(body, fx, fy, fz); for (var pp = 0; pp < 5; pp++) E(fg, M.accent2, Math.cos(pp * 1.257) * .045, .02, Math.sin(pp * 1.257) * .045, .035, .02, .035, 0); E(fg, M.gold, 0, .035, 0, .025, .02, .025, 0); } }
    if (has(f, 'shell')) { var sh = new T.Mesh(G('shell', function () { return new T.SphereGeometry(1, 28, 14, 0, 6.283, 0, 1.6); }), toon(shade(c[0], -.15), { map: shellTex(c) })); sh.scale.set(bx * 1.12, by * 1.05, bz * 1.12); sh.position.y = cy - by * .05; body.add(sh); outline(sh, .016); }
    if (has(f, 'snowcap')) { var sc = new T.Mesh(G('snowcap', function () { return new T.SphereGeometry(1, 24, 10, 0, 6.283, 0, .7); }), M.white); sc.scale.set(bx * 1.03, by * 1.03, bz * 1.03); sc.position.y = cy; body.add(sc); }
    if (has(f, 'lava') || has(f, 'embers')) for (var l = 0; l < 6; l++) { var la = l * 1.05; E(body, toon('#ffb040', { em: '#ff5010', ei: 1 }), Math.cos(la) * bx * .8, cy + Math.sin(l * 2.1) * by * .5, Math.sin(la) * bz * .8, .06, .05, .06, 0); }
    if (has(f, 'glowdots') || has(f, 'golddots') || has(f, 'light')) for (var g2 = 0; g2 < (has(f, 'light') ? 1 : 7); g2++) { var ga = g2 * .9 + .3; var gm = toon(has(f, 'golddots') ? '#f8d040' : c[2], { em: has(f, 'golddots') ? '#c09020' : c[2], ei: .8 }); if (has(f, 'light')) { var an = grp(body, 0, cy + by, 0); C(an, M.dark, .2, .02, .02).rotation.z = Math.PI; var bl = E(an, gm, 0, .22, 0, .07, .07, .07); P(rig, 'blink', bl, 1); P(rig, 'ant', an, 1); } else E(body, gm, Math.cos(ga) * bx * .85, cy + Math.sin(g2 * 1.7) * by * .55, Math.sin(ga) * bz * .85, .045, .045, .045, 0); }
    if (has(f, 'cape')) { var cp = grp(body, 0, cy + by * .8, -bz * .7); var cm = flat(cp, M.cape, 'cape', [[-.35, 0], [.35, 0], [.5, -.9], [0, -.8, -.5, -.9]], .02); cm.rotation.x = .15; cm.scale.setScalar(by * 1.6); P(rig, 'cape', cp, 1); }
    if (has(f, 'tox')) for (var t = 0; t < 5; t++) E(body, toon('#b0ff40', { em: '#80ff20', ei: .9 }), Math.cos(t * 1.3) * bx * .9, cy - by * .3 + (t % 2) * by * .4, Math.sin(t * 1.3) * bz * .9, .05, .07, .05, 0);
    if (has(f, 'drip')) for (var dd = 0; dd < 4; dd++) { var dr = E(body, M.main, Math.cos(dd * 1.6) * bx * .7, cy - by * .8, Math.sin(dd * 1.6) * bz * .7 + bz * .2, .05, .12, .05, 0); }
    if (has(f, 'stitches')) decal(B, [.3, .3, 1], .3, .15, stitchTex());
    if (has(f, 'tunas')) for (var tn = 0; tn < 5; tn++) { var ta = tn * 1.25 + .3; E(body, M.accent2, Math.cos(ta) * bx * .55, cy + by * .85 - (tn % 2) * .04, Math.sin(ta) * bz * .55, .07, .09, .07, .01); }
  }
  function zigTex() { if (TX.zig) return TX.zig; var c = cv(64), x = c.getContext('2d'); x.fillStyle = '#ffe040'; x.strokeStyle = '#3a2a10'; x.lineWidth = 3; x.beginPath(); x.moveTo(38, 2); x.lineTo(16, 34); x.lineTo(30, 34); x.lineTo(22, 62); x.lineTo(48, 26); x.lineTo(34, 26); x.closePath(); x.fill(); x.stroke(); return (TX.zig = tex(c)); }
  function stitchTex() { if (TX.st) return TX.st; var c = cv(64), x = c.getContext('2d'); x.strokeStyle = '#2a1a30'; x.lineWidth = 4; x.beginPath(); x.moveTo(4, 32); x.lineTo(60, 32); x.stroke(); for (var i = 0; i < 6; i++) { x.beginPath(); x.moveTo(8 + i * 10, 22); x.lineTo(8 + i * 10, 42); x.stroke(); } return (TX.st = tex(c)); }
  function shellTex(c) { var key = 'shell' + c[0]; if (TX[key]) return TX[key]; var cc = cv(256, 128), x = cc.getContext('2d'); x.fillStyle = shade(c[0], -.12); x.fillRect(0, 0, 256, 128); x.strokeStyle = shade(c[0], -.35); x.lineWidth = 5; for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) { var cx = i * 44 + (j % 2) * 22, cy = 20 + j * 36; x.beginPath(); for (var k = 0; k < 6; k++) { var a = k / 6 * 6.283; x.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 16); } x.closePath(); x.stroke(); } return (TX[key] = tex(cc)); }
  function wings(rig, body, kind, x, y, z, sz, M, c) { // kind : feather (plumes), bat (dragon), fairy, monarch, bolt
    [-1, 1].forEach(function (s) { var w = grp(body, s * x, y, z); w.rotation.y = s * -.35; var m;
      if (kind === 'bat') { m = flat(w, M.wing, 'bat', [[0, 0], [.3, .35], [.7, .5], [.65, .25, .55, .1], [.45, .12, .35, -.05], [.22, -.02, 0, -.05]], .025); }
      else if (kind === 'fairy') { m = flat(w, M.fairy, 'fairy', [[0, 0], [.2, .55, .5, .5], [.55, .15, .1, -.02], [.35, -.25, .05, -.08]], .015); }
      else if (kind === 'monarch') { m = flat(w, toon('#ffffff', { map: monarchTex(c) }), 'mon', [[0, 0], [.15, .6, .55, .55], [.65, .2, .2, 0], [.5, -.35, .1, -.1]], .015); }
      else { m = flat(w, M.wing, 'feather', [[0, 0], [.2, .22, .55, .2], [.62, .14], [.5, .05], [.58, -.02], [.42, -.06], [.48, -.13], [.3, -.12], [.15, -.12, 0, -.06]], .04); }
      m.scale.set(s * sz, sz, sz); P(rig, 'wing', w, s, 0, { kind: kind }); });
  }
  function monarchTex(c) { var key = 'mon' + c[0]; if (TX[key]) return TX[key]; var cc = cv(128), x = cc.getContext('2d'); x.fillStyle = '#f88020'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#1a1018'; x.lineWidth = 8; x.strokeRect(2, 2, 124, 124); x.lineWidth = 4; for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(30 + i * 25, 128); x.stroke(); } x.fillStyle = '#fff'; for (var j = 0; j < 14; j++) { x.beginPath(); x.arc(j < 7 ? 122 : j * 9 - 60, j < 7 ? 10 + j * 17 : 122, 3, 0, 7); x.fill(); } var t = tex(cc); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.5, 1.5); return (TX[key] = t); }

  function mats(c, f, kind) { var base = c[0], belly = c[1], acc = c[2];
    var tk = kind === 'rock' ? 'rock' : kind === 'robot' ? 'metal' : kind === 'fish' || kind === 'dragon' ? 'scale' : 'fur';
    var t2 = SP && f && has(f, 'stripes') ? 'stripes' : has(f, 'spots') ? 'spots' : tk;
    return { main: toon('#ffffff', { map: bodyTex(base, belly, tk, acc, false) }), body: toon('#ffffff', { map: bodyTex(base, belly, t2, has(f, 'stripes') ? '#1a1418' : null, true) }),
      belly: toon(belly), inner: toon(shade(belly, -.05) === belly ? '#ffb0c0' : '#ffb0c8'), acc: toon(acc), dark: toon('#2a2230'), white: toon('#ffffff'), horn: toon(lum(belly) > .6 ? '#f4ead0' : belly),
      gold: toon('#f8c838', { em: '#6a4a00', ei: .25 }), gem: toon('#ff4fa8', { em: '#ff2080', ei: .5 }), nose: toon('#2a1a20'), leaf: toon('#58b848'), shades: toon('#14101a'), cape: toon(acc), wing: toon(belly), fairy: toon('#e8f6ff', { em: '#c0e8ff', ei: .25 }), accent2: toon('#ff6aa0') }; }

  // ---- les gabarits ----
  var TPL = {};
  TPL.quad = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var B = E(bd, M.body, 0, .42, -.02, .33 * big, .28 * big, .42 * big); rig.B = B;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .2 * big, .3, q[1] * .24 * big); C(l, M.main, .22, .085, .075); E(l, M.belly, 0, -.26, .03, .085, .05, .1, .01); P(rig, 'leg', l, q[0], i); });
    var hd = grp(bd, 0, .62 * big, .34 * big); rig.head = hd; var H = E(hd, M.main, 0, .12, .08, .3, .27, .27); rig.H = H;
    if (has(f, 'tail') || o.tail) { var tl = grp(bd, 0, .5 * big, -.4 * big); tl.rotation.x = -2.2; rig.tail = chain(rig, tl, 5, .1, .07, .03, M.main, 'tail', null); if (has(f, 'flame')) flame(rig, grp(rig.tail[4], 0, -.12, 0), .14, c); }
    return { head: H, body: B }; };
  TPL.biped = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var B = E(bd, M.body, 0, .42, 0, .3 * big, .32 * big, .26 * big); rig.B = B;
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .13 * big, .2, 0); C(l, M.main, .13, .085, .08); E(l, M.main, 0, -.17, .05, .1, .06, .14, .012); P(rig, 'leg', l, s, i); });
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .27 * big, .58 * big, 0); a.rotation.z = s * .5; C(a, M.main, .22 * big, .075, .065); var hand = E(a, has(f, 'gloves') ? M.acc : M.main, 0, -.25 * big, 0, has(f, 'gloves') ? .13 : .075, has(f, 'gloves') ? .12 : .075, has(f, 'gloves') ? .13 : .075, .012); P(rig, 'arm', a, s, i); rig.hands.push(hand); });
    var hd = grp(bd, 0, .72 * big, 0); rig.head = hd; var H = E(hd, M.main, 0, .26, .02, .34, .31, .3); rig.H = H;
    if (has(f, 'tail')) { var tl = grp(bd, 0, .3, -.22 * big); tl.rotation.x = -2.3; rig.tail = chain(rig, tl, 4, .1, .07, .04, M.main, 'tail', null); }
    return { head: H, body: B }; };
  TPL.bird = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var B = E(bd, M.body, 0, .42, 0, .3 * big, .3 * big, .32 * big); rig.B = B;
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .11, .17, 0); C(l, toon('#f0a030'), .12, .025, .025); for (var t = -1; t <= 1; t++) { var tt = cone(l, toon('#f0a030'), .02, .1, t * .03, -.14, .02, 1.45, t * .3, 0); } P(rig, 'leg', l, s, i); });
    wings(rig, bd, 'feather', .26 * big, .5 * big, -.02, .55 * big, M, c);
    var tl = grp(bd, 0, .35, -.28 * big); tl.rotation.x = -.9; for (var k = -1; k <= 1; k++) { var fe = flat(tl, M.acc, 'tailf', [[0, 0], [.05, .3, 0, .42], [-.05, .3, 0, 0]], .02); fe.rotation.z = k * .35; } P(rig, 'tailfan', tl, 1);
    var hd = grp(bd, 0, .66 * big, .1); rig.head = hd; var H = E(hd, M.main, 0, .18, .02, .27, .26, .26); rig.H = H;
    var bk = cone(hd, toon('#f0a030'), .07, .16, 0, .12, .26, Math.PI / 2, 0); bk.scale.set(1.2, 1, .7);
    return { head: H, body: B, ey: .22, gap: .36 }; };
  TPL.worm = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var segs = [];
    for (var i = 0; i < 4; i++) { var sg = grp(bd, 0, .15, -i * .2 + .05); var s = E(sg, i % 2 ? M.body : M.main, 0, 0, 0, .16 - i * .012, .15 - i * .01, .14); for (var l = -1; l <= 1; l += 2) E(sg, M.dark, l * .12, -.12, 0, .03, .04, .03, 0); segs.push(sg); P(rig, 'seg', sg, 1, i); }
    var hd = grp(bd, 0, .3, .2); rig.head = hd; var H = E(hd, M.main, 0, 0, 0, .22, .21, .2); rig.H = H; rig.B = segs[0].children[0];
    return { head: H, body: rig.B, ey: .1 }; };
  TPL.cocoon = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, M.body, 0, .42, 0, .25, .42, .23); rig.B = B; rig.H = B;
    for (var k = 0; k < 4; k++) { var t = new T.Mesh(G('silk', function () { return new T.TorusGeometry(1, .03, 6, 30); }), M.white); t.rotation.x = Math.PI / 2 + (k - 1.5) * .15; t.scale.set(.25 * (1 - Math.abs(k - 1.5) * .12), .23, 1); t.position.y = .2 + k * .15; bd.add(t); }
    return { head: B, body: B, ey: .35, es: .2, mouth: 'small' }; };
  TPL.butterfly = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, .25, 0); rig.body = bd; var B = E(bd, M.dark, 0, .25, 0, .09, .22, .09); rig.B = B;
    wings(rig, bd, has(f, 'monarch') ? 'monarch' : 'fairy', .06, .32, 0, .9, M, c);
    var hd = grp(bd, 0, .52, .02); rig.head = hd; var H = E(hd, M.dark, 0, 0, 0, .14, .13, .13); rig.H = H;
    [-1, 1].forEach(function (s) { var a = grp(hd, s * .05, .1, 0); a.rotation.z = -s * .4; var sg = chain(rig, a, 3, .08, .012, .01, M.dark, 'ant', [Math.PI, 0, 0], 0); E(sg[2], M.dark, 0, -.09, 0, .03, .03, .03, 0); });
    rig.fly = 1; return { head: H, body: B, iris: '#20202a', st: 'big' }; };
  TPL.rock = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var g = G('rockg', function () { var gg = new T.IcosahedronGeometry(1, 4), p = gg.attributes.position, v = new T.Vector3(); for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var n = 1 + Math.sin(v.x * 3.1 + v.y * 2.3) * .06 + Math.sin(v.z * 4.3 - v.y * 1.7) * .05; v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); } gg.computeVertexNormals(); return gg; });
    var B = new T.Mesh(g, M.body); B.scale.set(.42 * big, .36 * big, .38 * big); B.position.y = .36 * big; B.castShadow = true; bd.add(B); outline(B, .02); rig.B = B; rig.H = B;
    if (has(f, 'arms')) [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .38 * big, .42 * big, 0); a.rotation.z = s * .7; C(a, M.main, .18, .08, .1); E(a, M.main, 0, -.22, 0, .12, .1, .12); P(rig, 'arm', a, s, i); });
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .18 * big, .1, .05); E(l, M.main, 0, 0, .04, .12, .08, .14); P(rig, 'leg', l, s, i); });
    return { head: B, body: B, ey: .2, gap: .3, es: .2 }; };
  TPL.cactus = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var B = E(bd, M.body, 0, .45 * big, 0, .24 * big, .45 * big, .22 * big); rig.B = B; rig.H = B;
    for (var k = 0; k < 14; k++) { var a = k * 1.3, yy = .15 + (k % 5) * .15; cone(bd, M.white, .012, .07, Math.cos(a) * .23 * big, yy * big + .05, Math.sin(a) * .21 * big, Math.sin(a) * 1.4, -Math.cos(a) * 1.4, 0); }
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .22 * big, .45 * big, 0); a.rotation.z = s * 1.5; C(a, M.body, .14, .07, .07); var up = grp(a, 0, -.16, 0); up.rotation.z = -s * 1.6; C(up, M.body, .14, .07, .065); P(rig, 'arm', a, s, i); });
    if (has(f, 'flower')) { var fl = grp(bd, 0, .9 * big, 0); for (var p = 0; p < 5; p++) E(fl, M.accent2, Math.cos(p * 1.257) * .06, 0, Math.sin(p * 1.257) * .06, .05, .025, .05, 0); E(fl, M.gold, 0, .02, 0, .035, .03, .035, 0); P(rig, 'ear', fl, 1); }
    if (has(f, 'lucha')) { var hat = grp(bd, 0, .88 * big, 0); E(hat, M.acc, 0, 0, 0, .34, .035, .34); var cr = new T.Mesh(G('sombc', function () { var gg = new T.ConeGeometry(.16, .22, 20); gg.translate(0, .11, 0); return gg; }), M.acc); hat.add(cr); outline(cr, .01); decal(B, [0, .55, 1], .55, .32, luchaTex(c)); }
    return { head: B, body: B, ey: .5, gap: .32, es: .2, my: .3 }; };
  function luchaTex(c) { var key = 'lucha' + c[2]; if (TX[key]) return TX[key]; var cc = cv(128, 64), x = cc.getContext('2d'); x.fillStyle = c[2]; x.fillRect(0, 0, 128, 64); x.fillStyle = '#fff'; [-1, 1].forEach(function (s) { x.beginPath(); x.ellipse(64 + s * 30, 30, 22, 16, 0, 0, 7); x.fill(); }); x.globalCompositeOperation = 'destination-out'; [-1, 1].forEach(function (s) { x.beginPath(); x.ellipse(64 + s * 30, 32, 14, 10, 0, 0, 7); x.fill(); }); return (TX[key] = tex(cc)); }
  TPL.fish = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, .2, 0); rig.body = bd; var big = o.big;
    var B = E(bd, M.body, 0, .35, 0, .26 * big, .27 * big, .42 * big); rig.B = B; rig.H = B;
    var tl = grp(bd, 0, .35, -.4 * big); var tf = flat(tl, M.acc, 'tailfin', [[0, 0], [-.05, .25, -.25, .32], [-.12, 0, -.25, -.32], [-.05, -.25, 0, 0]], .03); tf.rotation.y = Math.PI / 2; tf.scale.setScalar(big); P(rig, 'tailfin', tl, 1);
    [-1, 1].forEach(function (s) { var fn = grp(bd, s * .24 * big, .28, .05); var m = flat(fn, M.acc, 'pfin', [[0, 0], [.18, -.05, .2, -.14], [.05, -.1, 0, 0]], .02); m.rotation.y = s * .4; m.scale.set(s, 1, 1); P(rig, 'fin', fn, s); });
    var df = grp(bd, 0, .35 + .26 * big, 0); var dm = flat(df, M.acc, 'dfin', [[-.12, 0], [-.05, .2], [.15, 0]], .02); dm.rotation.y = Math.PI / 2; dm.scale.setScalar(big);
    rig.fly = .6; return { head: B, body: B, ey: .18, gap: .5, es: .2, dirZ: 1 }; };
  TPL.blob = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var B = E(bd, M.body, 0, .3 * big, 0, .36 * big, .3 * big, .32 * big); rig.B = B; rig.H = B; cone(bd, M.main, .16 * big, .22 * big, 0, .52 * big, -.02, -.15, 0);
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .33 * big, .3 * big, 0); a.rotation.z = s * .9; E(a, M.main, 0, -.06, 0, .07, .1, .07); P(rig, 'arm', a, s, i); });
    rig.hop = .5; return { head: B, body: B, ey: .15, gap: .34, es: .22 }; };
  TPL.ghost = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, .2, 0); rig.body = bd; var big = o.big;
    var g = G('ghostg', function () { var p = []; for (var i = 0; i <= 20; i++) { var t = i / 20, a = t * Math.PI * .5; p.push(new T.Vector2(Math.cos(a) * .32 + .0001, Math.sin(a) * .36)); } var lg = new T.LatheGeometry(p.reverse().concat([]).reverse(), 32), pos = lg.attributes.position; var low = []; for (var k = 0; k <= 8; k++) low.push(new T.Vector2(.32 + k * .008, -k * .04)); var skirt = new T.LatheGeometry(low, 32), sp = skirt.attributes.position; for (var j = 0; j < sp.count; j++) { var x = sp.getX(j), z = sp.getZ(j), y = sp.getY(j), ang = Math.atan2(x, z); sp.setY(j, y - Math.max(0, -y) * Math.sin(ang * 5) * .6); } return [lg, skirt]; });
    var B = new T.Mesh(SPH(), M.body); B.scale.set(.32 * big, .38 * big, .3 * big); B.position.y = .38; B.castShadow = true; bd.add(B); outline(B, .02); rig.B = B; rig.H = B;
    var sk = new T.Mesh(g[1], M.body); sk.material.side = T.DoubleSide; sk.scale.set(big, big * 1.3, big * .94); sk.position.y = .36; bd.add(sk); P(rig, 'skirt', sk, 1);
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .3 * big, .38, .02); a.rotation.z = s * 1.1; E(a, M.body, 0, -.08, 0, .07, .12, .07); P(rig, 'arm', a, s, i); });
    rig.fly = 1; return { head: B, body: B, ey: .18, gap: .34, es: .24 }; };
  TPL.jelly = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, .3, 0); rig.body = bd;
    var bell = new T.Mesh(G('bell', function () { return new T.SphereGeometry(1, 32, 16, 0, 6.283, 0, 1.7); }), M.body); bell.scale.set(.32, .3, .32); bell.position.y = .35; bell.castShadow = true; bd.add(bell); outline(bell, .02); rig.B = bell; rig.H = bell;
    for (var t = 0; t < 6; t++) { var a = t / 6 * 6.283, tg = grp(bd, Math.cos(a) * .2, .3, Math.sin(a) * .2); chain(rig, tg, 4, .09, .03, .015, M.acc, 'tent', null, 0); }
    rig.fly = 1; return { head: bell, body: bell, ey: .1, gap: .32, es: .2 }; };
  TPL.mush = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var B = E(bd, M.belly, 0, .3 * big, 0, .2 * big, .26 * big, .19 * big); rig.B = B; rig.H = B;
    var cap = new T.Mesh(G('mcap', function () { return new T.SphereGeometry(1, 36, 18, 0, 6.283, 0, 1.75); }), toon('#ffffff', { map: capSpots(c) })); cap.scale.set(.42 * big, .3 * big, .42 * big); cap.position.y = .5 * big; cap.castShadow = true; bd.add(cap); outline(cap, .02); rig.cap = cap; P(rig, 'cap', cap, 1);
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .1, .07, .03); E(l, M.main, 0, 0, .03, .08, .06, .1); P(rig, 'leg', l, s, i); });
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .19 * big, .32 * big, 0); a.rotation.z = s * .7; E(a, M.belly, 0, -.07, 0, .05, .09, .05); P(rig, 'arm', a, s, i); });
    return { head: B, body: B, ey: .05, gap: .36, es: .26, my: -.32 }; };
  function capSpots(c) { var key = 'caps' + c[0]; if (TX[key]) return TX[key]; var cc = cv(256, 128), x = cc.getContext('2d'); x.fillStyle = c[0]; x.fillRect(0, 0, 256, 128); x.fillStyle = c[2] || '#fff'; for (var i = 0; i < 16; i++) { x.beginPath(); x.ellipse((i * 47) % 256, 14 + (i * 29) % 70, 12, 9, 0, 0, 7); x.fill(); } return (TX[key] = tex(cc)); }
  TPL.robot = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var big = o.big;
    var rb = G('rbox', function () { var s = new T.Shape(), r = .12, w = .5, h = .5; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); var e = new T.ExtrudeGeometry(s, { depth: .8, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelSegments: 4, curveSegments: 6 }); e.translate(0, 0, -.4); e.computeVertexNormals(); return e; });
    var B = new T.Mesh(rb, M.body); B.scale.set(.48 * big, .5 * big, .46 * big); B.position.y = .38 * big; B.castShadow = true; bd.add(B); outline(B, .018); rig.B = B;
    var hd = grp(bd, 0, .66 * big, 0); rig.head = hd; var H = E(hd, M.main, 0, .12, 0, .26, .22, .24); rig.H = H;
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .3 * big, .52 * big, 0); a.rotation.z = s * .3; C(a, M.dark, .2, .05, .05); E(a, M.main, 0, -.24, 0, .09, .09, .09); P(rig, 'arm', a, s, i); });
    if (has(f, 'treads')) [-1, 1].forEach(function (s) { var tr = E(bd, M.dark, s * .2 * big, .09, 0, .08, .09, .25); });
    else [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .14 * big, .16, 0); C(l, M.dark, .1, .05, .05); E(l, M.main, 0, -.12, .03, .08, .05, .11); P(rig, 'leg', l, s, i); });
    return { head: H, body: B, st: 'robot', iris: c[2], mouth: 'none', blush: false }; };
  TPL.dragon = function (rig, root, c, f, o) { var r = TPL.quad(rig, root, c, f, { big: o.big * 1.12, tail: 1 }); if (!has(f, 'fwings') && !has(f, 'fin')) wings(rig, rig.body, 'bat', .2, .62, -.05, .75 * o.big, rig.M, c); return r; };
  TPL.glitch = function (rig, root, c, f, o) { var M = rig.M, bd = grp(root, 0, 0, 0); rig.body = bd; var cols = [c[0], c[1], c[2]];
    var B = E(bd, M.body, 0, .4, 0, .26, .26, .26); rig.B = B; rig.H = B;
    for (var i = 0; i < 16; i++) { var cb = new T.Mesh(G('gcube', function () { return new T.BoxGeometry(.1, .1, .1); }), toon(cols[i % 3], { em: cols[i % 3], ei: .4 })); var a = i * 2.4, r = .28 + (i % 3) * .05; cb.position.set(Math.cos(a) * r, .4 + Math.sin(i * 1.7) * .28, Math.sin(a) * r * .8); bd.add(cb); P(rig, 'glitch', cb, 1, i); }
    rig.fly = .5; return { head: B, body: B, st: 'glow', iris: c[1], mouth: 'small', blush: false }; };

  // ================================================================== STARTERS (d'après les photos) + PUPUCE
  var SK = '#e2b090', HR = '#2a1d17';
  function starter(rig, root, id, d, c) { var M = rig.M, st = d.st;
    if (d.draw === 'jimi') { // suricate : pelage sable, taches sombres autour des yeux (les « lunettes »), flammes
      var MK = toon('#ffffff', { map: bodyTex('#d8b07a', '#f4e0bc', 'fur', null, true) }), MKD = toon('#7a5634'), MKB = toon('#f4e0bc'), HOOD = toon('#f28a2a');
      var bd = grp(root, 0, 0, 0); rig.body = bd; var big = [.85, 1, 1.12][st];
      var B = E(bd, MK, 0, [.3, .45, .52][st], 0, .2 * big, [.24, .32, .36][st] * big, .18 * big); rig.B = B;
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .1 * big, .2, 0); C(l, MK, [.12, .16, .2][st], .07, .06); E(l, MKD, 0, -[.15, .19, .23][st], .05, .08, .05, .13, .012); P(rig, 'leg', l, s, i); });
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .19 * big, [.42, .6, .7][st], .02); a.rotation.z = s * .25; a.rotation.x = -.7; C(a, st === 2 ? HOOD : MK, .18 * big, .055, .05); var hnd = E(a, MKD, 0, -.21 * big, 0, .055, .055, .055); rig.hands.push(hnd); if (st > 0) flame(rig, grp(a, 0, -.26 * big, 0), .12, c); P(rig, 'arm', a, s, i); });
      if (st === 2) { var sw = E(bd, HOOD, 0, .52, 0, .23 * big, .3 * big, .2 * big); sw.material = HOOD; decal(sw, [0, .1, 1], .35, .5, patchTex('#f8a850')); }
      if (st >= 1) { var hr = new T.Mesh(G('hood', function () { return new T.TorusGeometry(1, .32, 12, 30); }), HOOD); hr.rotation.x = Math.PI / 2; hr.scale.set(.17 * big, .15 * big, 1); hr.position.y = [.4, .72, .84][st]; bd.add(hr); outline(hr, .012); }
      var tl = grp(bd, 0, .2, -.14); tl.rotation.x = -2.6; rig.tail = chain(rig, tl, 4, .09, .045, .025, MK, 'tail', null); flame(rig, grp(rig.tail[3], 0, -.1, 0), .14 + st * .03, c);
      var hd = grp(bd, 0, [.5, .78, .9][st], 0); rig.head = hd; hd.rotation.x = st === 2 ? -.18 : -.05; var H = E(hd, MK, 0, .2, .02, .26, .25, .24); rig.H = H;
      E(hd, MKB, 0, .1, .2, .14, .12, .1, .01); E(hd, M.nose, 0, .16, .3, .04, .03, .03, 0);
      [-1, 1].forEach(function (s) { E(hd, MKD, s * .22, .38, -.02, .06, .07, .04, .01); });
      decal(H, [0, .2, 1], .55, .2, glassPatch()); // taches-lunettes
      if (st === 2) { var gl = grp(hd, 0, .26, .26); [-1, 1].forEach(function (s) { var fr = new T.Mesh(G('glassf', function () { return new T.TorusGeometry(1, .14, 6, 4); }), M.dark); fr.rotation.z = Math.PI / 4; fr.scale.set(.1, .08, .2); fr.position.x = s * .1; gl.add(fr); }); E(gl, M.dark, 0, 0, 0, .04, .012, .012, 0); decal(H, [0, -.45, 1], .42, .3, beardTex()); [-1, 1].forEach(function (s) { flame(rig, grp(hd, s * .14, .45, 0), .09, c); }); }
      return { head: H, body: B, ey: .22, gap: .3, es: .17, st: 'up', iris: '#2a1a10', mouth: st === 2 ? 'small' : 'smile', my: -.28 };
    }
    if (d.draw === 'des') { // Daymondes : bébé des vagues → garçon → grand timide ; même visage, cheveux courts, oreilles-nageoires
      var BLU = toon('#ffffff', { map: bodyTex('#7a5236', '#e8cca4', 'fur', null, true) }), BLD = toon('#ffffff', { map: bodyTex('#5c3c28', '#e8cca4', 'fur', null, false) }), SKN = toon(SK), HAIR = toon(HR), FIN = toon('#7ac8ff');
      var bd = grp(root, 0, 0, 0); rig.body = bd;
      if (st === 0) { // GOUTTIFRISE : bébé dans une grenouillère-goutte d'eau, même mèche et mêmes oreilles-nageoires que Daymondes
        var B = E(bd, BLU, 0, .22, 0, .2, .2, .19); rig.B = B;
        [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .09, .07, .04); E(l, BLD, 0, 0, .02, .065, .05, .085); P(rig, 'leg', l, s, i); });
        [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .17, .28, .02); a.rotation.z = s * 2.1; E(a, BLU, 0, -.06, 0, .05, .08, .05); E(a, SKN, 0, -.13, 0, .04, .04, .04); P(rig, 'arm', a, s, i); });
        var tl = grp(bd, 0, .1, -.16); tl.rotation.x = -2.0; rig.tail = chain(rig, tl, 3, .07, .065, .03, BLD, 'tail', null, null, 1.5); flat(rig.tail[2], FIN, 'tfin0', [[0, 0], [.09, -.12], [0, -.07], [-.09, -.12]], .02).position.y = -.06;
        var hd = grp(bd, 0, .36, 0); rig.head = hd; var H = E(hd, SKN, 0, .2, .03, .3, .28, .28); rig.H = H;
        // capuche-goutte : pointe recourbée sur le dessus, bord qui encadre le visage
        var HB = toon('#3a9ae8'); var hood = new T.Mesh(G('dhood', function () { return new T.SphereGeometry(1, 32, 18, 0, 6.283, 0, 1.95); }), HB); hood.scale.set(.34, .32, .33); hood.position.set(0, .2, -.025); hood.rotation.x = -.9; hd.add(hood); outline(hood, .01);
        var tip = grp(hd, 0, .38, -.27); tip.rotation.x = -1.1; cone(tip, HB, .085, .17, 0, -.03, 0, 0, 0); var tip2 = grp(tip, 0, .12, 0); tip2.rotation.x = .9; cone(tip2, HB, .045, .1, 0, 0, 0, 0, 0); P(rig, 'ear', tip, 1);
        
        [-1, 1].forEach(function (s) { var e = grp(hd, s * .31, .24, -.02); var m = flat(e, FIN, 'earfin0', [[0, 0], [.1, .09, .12, .02], [.05, -.05, 0, -.03]], .015); m.scale.set(s, 1, 1); m.rotation.y = -s * .3; P(rig, 'ear', e, s); });
        return { head: H, body: B, ey: .04, gap: .34, es: .3, st: 'big', iris: '#6a4428', mouth: 'smile', my: -.32, ms: .8 };
      }
      if (st === 1) { // FRISOULOT : petit garçon timide, grosse tête de gamin, col-vague, mains jointes, déjà le regard posé de Daymondes
        var B1 = E(bd, BLU, 0, .36, 0, .14, .2, .12); rig.B = B1;
        [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .065, .2, 0); C(l, BLD, .14, .045, .04); E(l, BLD, 0, -.17, .04, .055, .035, .085, .01); P(rig, 'leg', l, s, i); l.rotation.z = s * .1; });
        [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .14, .5, 0); a.rotation.set(-.6, 0, -s * .38); C(a, BLU, .18, .04, .035); E(a, SKN, 0, -.2, 0, .042, .045, .042); P(rig, 'arm', a, s, i, { shy: 1 }); });
        var col = grp(bd, 0, .53, 0); [0, 1, 2, 3, 4, 5].forEach(function (k) { var an = k / 6 * 6.283; var w = E(col, toon('#c4ecff'), Math.sin(an) * .12, 0, Math.cos(an) * .1, .05, .035, .05); w.rotation.y = an; });
        var tl1 = grp(bd, 0, .2, -.1); tl1.rotation.x = -2.2; rig.tail = chain(rig, tl1, 4, .08, .06, .025, BLD, 'tail', null, null, 1.5); flat(rig.tail[3], FIN, 'tfin1', [[0, 0], [.1, -.14], [0, -.08], [-.1, -.14]], .02).position.y = -.07;
        var hd1 = grp(bd, 0, .58, 0); rig.head = hd1; hd1.rotation.x = .1; var H1 = E(hd1, SKN, 0, .2, .02, .25, .26, .24); rig.H = H1;
        desHair(rig, hd1, H1, 1, BLD); desFins(rig, hd1, H1, FIN);
        return { head: H1, body: B1, ey: .05, gap: .36, es: .25, st: 'soft', iris: '#5a3a24', mouth: 'shy', my: -.3 };
      }
      // DAYMONDES : grand singe des mers tout fin (façon tireur au long nez), voûté, une main qui se gratte la tête, l'autre qui tient le coude
      var MF = toon('#ffffff', { map: bodyTex('#6a4630', '#d8b48a', 'fur', null, true) }), MFL = toon('#ffffff', { map: bodyTex('#5c3c28', '#d8b48a', 'fur', null, false) }), BAND = toon('#ffffff', { map: bodyTex('#2f7fd8', '#c4ecff', 'dots', '#ffffff', false) }), OVR = toon('#ffffff', { map: bodyTex('#d8a040', '#f0d090', 'fur', null, false), bump: .4 });
      var B2 = E(bd, MF, 0, .6, 0, .19, .27, .16); rig.B = B2; bd.rotation.x = .28; E(bd, toon('#ffffff', { map: bodyTex('#e8cca4', '#f4e2c4', 'fur', null, false) }), 0, .56, .1, .14, .2, .08, 0);
      
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .1, .38, 0); l.rotation.set(-.5, 0, s * .1); C(l, MFL, .2, .06, .05); var kn = grp(l, 0, -.2, 0); kn.rotation.set(.9, 0, -s * .1); C(kn, MFL, .18, .045, .04); E(kn, toon('#2f7fd8'), 0, -.21, .07, .085, .03, .13, .01); P(rig, 'leg', l, s, i); });
      var aL = grp(bd, .16, .86, 0); aL.rotation.set(-.3, 0, 2.5); C(aL, MFL, .27, .036, .032); var fa = grp(aL, 0, -.27, 0); fa.rotation.z = 1.2; C(fa, MFL, .25, .032, .028); E(fa, SKN, 0, -.26, 0, .05, .055, .03); P(rig, 'arm', aL, 1, 0, { scratch: 1 });
      var aR = grp(bd, -.16, .86, 0); aR.rotation.set(-.25, 0, -.12); C(aR, MFL, .27, .036, .032); var fb = grp(aR, 0, -.27, 0); fb.rotation.set(-.9, 0, 1.35); C(fb, MFL, .23, .032, .028); E(fb, SKN, 0, -.24, 0, .05, .055, .03); P(rig, 'arm', aR, -1, 1, { hold: 1 });
      // longue queue de singe enroulée, avec une petite nageoire au bout (il reste de type Eau)
      var tl2 = grp(bd, 0, .44, -.1); tl2.rotation.x = -2.2; rig.tail = chain(rig, tl2, 6, .09, .07, .02, MFL, 'tail', null, null, 1.6);
      // touches bleues de monstro des mers : nageoire dorsale, nageoires aux avant-bras, bout de queue en nageoire, pieds palmés bleus
      var BF = toon('#ffffff', { map: bodyTex('#2f8fe8', '#9ad8ff', 'scale', null, false), bump: .6 });
      [.72, .6, .48].forEach(function (yy, k) { var dfn = grp(bd, 0, yy, -.15); flat(dfn, BF, 'ddf' + k, [[0, 0], [-.02, .12 - k * .02], [-.12, -.01]], .015).rotation.y = Math.PI / 2; });
      [fa, fb].forEach(function (g, k) { var ff = grp(g, (k ? -1 : 1) * .03, -.12, 0); ff.rotation.y = k ? Math.PI : 0; flat(ff, BF, 'armfin', [[0, 0], [.1, .04], [.02, -.12]], .012); });
      flat(rig.tail[5], BF, 'tfin3', [[0, 0], [.13, -.16], [0, -.1], [-.13, -.16]], .02).position.y = -.08;
      var hd2 = grp(bd, 0, .9, .08); rig.head = hd2; hd2.rotation.x = -.15; C(hd2, MF, .08, .035, .035).position.y = .02; var H2 = E(hd2, SKN, 0, .22, .02, .19, .25, .2); rig.H = H2;
      // cheveux noirs frisés + bandana bleu
      var FT = toon('#ffffff', { map: bodyTex('#6a4630', '#d8b48a', 'fur', null, false) }); desHair(rig, hd2, H2, 3, FT);
      var bn = new T.Mesh(G('bandana', function () { return new T.TorusGeometry(1, .14, 8, 32); }), BAND); bn.scale.set(.2, .2, .22); bn.rotation.x = Math.PI / 2 - .15; bn.position.set(0, .34, .0); hd2.add(bn); var knot = grp(hd2, 0, .33, -.2); E(knot, BAND, 0, 0, 0, .04, .04, .04); [-1, 1].forEach(function (s) { var tail2 = grp(knot, s * .02, 0, -.02); tail2.rotation.set(-.9, 0, s * .5); C(tail2, BAND, .12, .025, .012); P(rig, 'ear', tail2, s, 0, { long: 1 }); });
      // oreilles de singe
      [-1, 1].forEach(function (s) { var er = grp(hd2, s * .19, .22, -.01); E(er, SKN, 0, 0, 0, .025, .07, .07); E(er, toon('#e09080'), s * .008, 0, .005, .018, .045, .045, 0); P(rig, 'ear', er, s); });
      // le LONG NEZ
      E(hd2, toon('#3a2420'), 0, .19, .2, .035, .025, .025, .006);
      [-1, 1].forEach(function (s) { for (var w = 0; w < 3; w++) { var wk = grp(hd2, s * .09, .1 - w * .02, .17); wk.rotation.set(0, s * (1.2 + w * .15), s * (.2 - w * .2)); C(wk, toon('#2a1a14'), .13, .004, .002, 0); } });
      decal(H2, [0, -.5, 1], .5, .3, stubbleTex());
      return { head: H2, body: B2, ey: .1, gap: .38, es: .17, st: 'sleepy', iris: '#5a3a24', mouth: 'shy', my: -.36 };
    }
    if (d.draw === 'cha') { // CHATOUILLE (chaton bébé) → CHAMINETTE (jeune chat bagarreur) → CHACHA (vieux matou à une dent, canne, moustache de grand-père)
      var GR = st === 2 ? '#6c6874' : '#a9a9b4', GRD = st === 2 ? '#4a4652' : '#8a8a96';
      var FUR = toon('#ffffff', { map: bodyTex(st === 2 ? '#ebe7e2' : '#f7f6f4', '#ffffff', 'fur', null, true) }), FURG = toon('#ffffff', { map: bodyTex(GR, shade(GR, .1), 'fur', null, false) }),
        WH = toon('#fdfcfa'), WH2 = toon(st === 2 ? '#f1ede6' : '#ffffff'), PINK = toon('#ffa6c0'), NOSE = toon('#f07a9c'), BEAN = toon('#ff9fb8'),
        LEAF = toon(st === 2 ? '#5f8a3a' : '#5cc04c'), LEAF2 = toon(st === 2 ? '#8a8a3a' : '#86dc68'), VEIN = toon(st === 2 ? '#3e6a2a' : '#3e9a36'), STEM = toon('#4e8a3a');
      var bd = grp(root, 0, 0, 0); rig.body = bd;
      function leaf(par, mat, sc, rx, ry, rz) { var g = grp(par, 0, 0, 0); g.rotation.set(rx || 0, ry || 0, rz || 0); var m = flat(g, mat, 'cleaf', [[0, 0], [.1, .08, 0, .24], [-.1, .08, 0, 0]], .012, .008); tube(g, VEIN, [[0, .01, .012], [0, .1, .016], [0, .2, .012]], .006, .003, 0); g.scale.setScalar(sc); return g; }
      function paw(par, y, z, sc) { var pw = grp(par, 0, y, z); E(pw, WH, 0, 0, 0, .062 * sc, .04 * sc, .072 * sc, .008); for (var t = -1; t <= 1; t++) E(pw, WH, t * .03 * sc, -.006, .055 * sc, .022 * sc, .022 * sc, .024 * sc, .005); return pw; }
      function earPair(hd, x, y, z, r, h, tilt, notch) { [-1, 1].forEach(function (s) { var e = grp(hd, s * x, y, z); e.rotation.set(-.12, 0, -s * tilt); var ec = cone(e, FURG, r, h, 0, 0, 0, 0, 0, .009); ec.scale.z = .62; var inn = cone(e, PINK, r * .6, h * .72, 0, .015, r * .22, 0, 0, 0); inn.scale.z = .35; cone(e, WH, r * .22, h * .45, 0, .012, r * .3, 0, 0, 0).scale.z = .4;
          if (notch && s < 0) { ec.scale.y = .8; inn.scale.y = .8; var nt = E(e, toon('#c8c0c8'), r * .45, h * .55, 0, .022, .02, .03, 0); } P(rig, 'ear', e, s); }); }
      function cheeks(hd, x, y, z, n, len, w) { len *= 1.6; w *= 1.5; [-1, 1].forEach(function (s) { for (var k = 0; k < n; k++) { var ang = (k / Math.max(1, n - 1) - .5) * 1.4; var tg = grp(hd, s * x, y + Math.sin(ang) * .06, z + Math.cos(ang) * .02 - .02); tg.rotation.set(0, s * .25, -s * (1.55 + ang * .9)); var m = horn(tg, k % 2 ? WH : FUR, 0, 0, 0, len * (1 - Math.abs(ang) * .25), w, 1, 1.1, .006); m.rotation.z = 0; m.scale.z = .5; } }); }
      function whiskers(hd, x, y, z, len, droop) { [-1, 1].forEach(function (s) { for (var w = 0; w < 3; w++) { var dy = (1 - w) * .014, L = len * (1 - w * .08); tube(hd, M.dark, [[s * x, y + dy, z], [s * (x + L * .5), y + dy - droop * .3 + (1 - w) * .01, z - .02], [s * (x + L), y + dy - droop + (1 - w) * .02, z - .05]], .0045, .002, 0); } }); }
      var H, B;
      if (st === 0) { // ---------- CHATOUILLE : grosse tête de bébé, petit corps rond, pousse de feuilles sur la tête, queue en bourgeon
        B = E(bd, FUR, 0, .2, -.03, .16, .15, .2); rig.B = B; E(bd, WH, 0, .19, .1, .12, .11, .08, 0);
        decal(B, [.7, .7, -.4], .45, .4, patchTex(GR));
        [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .085, .15, q[1] * .11 - .02); C(l, i < 2 ? FUR : FURG, .09, .048, .044, .01); paw(l, -.11, .015, .85); P(rig, 'leg', l, q[0], i); });
        var tl = grp(bd, 0, .2, -.2); rig.tail = chain(rig, tl, 5, .05, .042, .03, FURG, 'tail', [2.5, 0, 0], .009);
        var bud = grp(rig.tail[4], 0, -.06, 0); bud.rotation.x = Math.PI; E(bud, LEAF, 0, .02, 0, .035, .045, .035, .006); leaf(bud, LEAF2, .35, 0, 0, .5); leaf(bud, LEAF, .35, 0, 2, -.5);
        var hd = grp(bd, 0, .33, .08); rig.head = hd; H = E(hd, FUR, 0, .14, 0, .27, .24, .24); rig.H = H;
        cheeks(hd, .24, .07, .02, 3, .07, .018);
        E(hd, WH, 0, .07, .2, .085, .055, .05, .006); E(hd, NOSE, 0, .105, .245, .026, .018, .016, .004);
        earPair(hd, .17, .3, -.02, .1, .17, .32);
        decal(H, [-.42, .32, 1], .3, .3, patchTex(GR));
        var sp = grp(hd, 0, .37, -.02); C(sp, STEM, .05, .012, .012, .005).rotation.x = Math.PI; leaf(sp, LEAF, .62, .15, 0, .55); leaf(sp, LEAF2, .55, -.1, 0, -.6); P(rig, 'ear', sp, 1);
        whiskers(hd, .07, .085, .225, .13, .02);
        return { head: H, body: B, ey: .08, gap: .37, es: .3, st: 'big', iris: '#d8a020', mouth: 'cat', my: -.42, ms: .9 };
      }
      if (st === 1) { // ---------- CHAMINETTE : jeune chat fin et nerveux, longues pattes, collerette de feuilles, queue-liane, cicatrice et croc ébréché
        B = E(bd, FUR, 0, .37, -.03, .15, .15, .27); rig.B = B; E(bd, WH, 0, .34, .1, .11, .12, .12, 0);
        decal(B, [.6, .8, -.3], .5, .42, patchTex(GR)); decal(B, [-.8, .6, -.6], .35, .3, patchTex(GR));
        [[-1, 1], [1, 1]].forEach(function (q, i) { var l = grp(bd, q[0] * .085, .34, .17); C(l, FUR, .27, .048, .04, .01); paw(l, -.3, .012, 1); P(rig, 'leg', l, q[0], i); });
        [[-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .095, .36, -.2); E(l, FURG, 0, -.02, 0, .075, .1, .1, .01); var kn = grp(l, 0, -.1, .02); kn.rotation.x = -.35; C(kn, FURG, .12, .045, .04, .01); var sh2 = grp(kn, 0, -.12, 0); sh2.rotation.x = .45; C(sh2, FURG, .1, .038, .035, .01); paw(sh2, -.11, .02, 1); P(rig, 'leg', l, q[0], i + 2); });
        var tl = grp(bd, 0, .42, -.28); rig.tail = chain(rig, tl, 7, .065, .04, .022, FURG, 'tail', [2.3, 0, 0], .009);
        var tf = grp(rig.tail[6], 0, -.07, 0); tf.rotation.x = Math.PI; leaf(tf, LEAF, .7, 0, 0, 0);
        var ruff = grp(bd, 0, .5, .16); for (var k = 0; k < 9; k++) { var an = (k / 8 - .5) * 3.6; leaf(ruff, k % 2 ? LEAF2 : LEAF, .55, -1.2, 0, an).position.set(Math.sin(an) * .1, -.02, Math.cos(an) * .03 - .03); }
        var hd = grp(bd, 0, .58, .22); rig.head = hd; H = E(hd, FUR, 0, .1, 0, .21, .19, .2); rig.H = H;
        cheeks(hd, .19, .04, .0, 4, .08, .017);
        E(hd, WH, 0, .03, .16, .085, .055, .06, .006); E(hd, NOSE, 0, .065, .215, .024, .017, .015, .004);
        var fang = new T.Mesh(G('cfang', function () { var g = new T.ConeGeometry(.012, .035, 8); g.translate(0, -.0175, 0); return g; }), WH); fang.position.set(.03, .005, .2); hd.add(fang); outline(fang, .004);
        earPair(hd, .13, .24, -.02, .085, .2, .25);
        decal(H, [-.45, .3, 1], .28, .26, patchTex(GR)); 
        var lc = grp(hd, 0, .28, -.02); leaf(lc, LEAF, .75, .25, 0, .25); leaf(lc, LEAF2, .65, 0, 0, -.35); leaf(lc, LEAF, .55, -.25, 0, .05); P(rig, 'ear', lc, 1);
        whiskers(hd, .07, .05, .19, .15, .015);
        decal(H, [.36, .45, 1], .12, .16, scarTex());
        return { head: H, body: B, ey: .1, gap: .4, es: .23, st: 'fierce', iris: '#e0a818', mouth: 'small', my: -.45, ms: .8, blush: false };
      }
      // ---------- CHACHA : vieux matou assis, gros ventre, voûté, canne en branche, sourcils et grosse moustache blanche, UNE dent, oreille entaillée, couronne de feuilles fanées
      B = E(bd, FUR, 0, .34, -.02, .27, .3, .25); rig.B = B; E(bd, WH2, 0, .29, .1, .2, .22, .17, 0);
      decal(B, [.8, .5, -.5], .55, .5, patchTex(GR)); decal(B, [-.6, .9, -.4], .45, .35, patchTex(GRD)); decal(B, [0, .3, -1], .6, .45, patchTex(GR));
      [-1, 1].forEach(function (s, i) { var hl = grp(bd, s * .2, .15, .02); E(hl, s < 0 ? FURG : FUR, 0, 0, 0, .12, .13, .17, .012); paw(hl, -.11, .17, 1.25); P(rig, 'leg', hl, s, i); });
      // bras gauche (côté écran droit) qui pend, bras droit sur la canne
      var aL = grp(bd, .22, .5, .08); aL.rotation.set(-.25, 0, .25); C(aL, FUR, .25, .058, .05, .012); paw(aL, -.29, .02, 1.1).rotation.x = .3; P(rig, 'arm', aL, 1, 0, { hold: 1 });
      var aR = grp(bd, -.22, .5, .1); aR.rotation.set(-.85, 0, -.18); C(aR, FUR, .25, .058, .05, .012); var hR = paw(aR, -.29, .02, 1.1); P(rig, 'arm', aR, -1, 1, { hold: 1 });
      var cane = grp(hR, 0, 0, 0); cane.rotation.set(.85, 0, .15); var WOOD = toon('#ffffff', { map: bodyTex('#8a5a32', '#a87444', 'rock', null, false), bump: .6 });
      tube(cane, WOOD, [[0, -.5, .02], [0, -.3, 0], [0, 0, 0], [.02, .07, .03], [.07, .08, .05], [.1, .04, .04]], .022, .018, .008).userData.nobb = 1;
      var cl = grp(cane, .02, -.2, .02); leaf(cl, LEAF, .45, 0, 0, 1.2); E(cane, toon('#6a4426'), 0, -.4, .015, .028, .03, .028, .006);
      var tl = grp(bd, 0, .1, -.24); rig.tail = chain(rig, tl, 8, .07, .045, .025, FURG, 'tail', [1.75, .8, 0], .009);
      for (var th = 2; th < 7; th += 2) cone(rig.tail[th], toon('#5a3a2a'), .012, .04, 0, -.03, .035, 1.4, 0, .004);
      var tw = grp(rig.tail[7], 0, -.06, 0); tw.rotation.x = Math.PI; leaf(tw, LEAF2, .6, .4, 0, .3);
      // écharpe de lierre usée
      var scarf = new T.Mesh(G('cscarf', function () { return new T.TorusGeometry(1, .22, 10, 32); }), toon('#ffffff', { map: bodyTex('#4f7a3a', '#6a9a48', 'stripes', '#3d5e2c', false), bump: .4 })); scarf.scale.set(.2, .19, .2); scarf.rotation.x = Math.PI / 2 - .2; scarf.position.set(0, .6, .02); bd.add(scarf); outline(scarf, .008);
      var sk = grp(bd, .1, .58, .17); sk.rotation.set(.2, 0, .3); C(sk, scarf.material, .14, .035, .03, .007); P(rig, 'ear', sk, 1, 0, { long: 1 }); leaf(sk, LEAF, .4, 0, 0, 2.4).position.y = -.14;
      var hd = grp(bd, 0, .66, .08); rig.head = hd; hd.rotation.x = .18; H = E(hd, FUR, 0, .12, .02, .3, .23, .25); rig.H = H;
      cheeks(hd, .27, .04, .02, 5, .1, .022);
      E(hd, WH, 0, .045, .22, .1, .065, .065, .007); E(hd, NOSE, 0, .088, .29, .03, .02, .018, .005);
      earPair(hd, .19, .28, -.03, .1, .17, .55, true);
      decal(H, [-.4, .35, 1], .3, .28, patchTex(GRD)); 
      // sourcils broussailleux qui tombent sur les yeux
      [-1, 1].forEach(function (s) { for (var q = 0; q < 4; q++) tube(hd, WH, [[s * (.05 + q * .02), .215 + q * .006, .26 - q * .02], [s * (.11 + q * .025), .245 - q * .002, .245 - q * .025], [s * (.17 + q * .03), .2 - q * .012, .2 - q * .03]], .022 - q * .003, .008, .005); });
      // grosse moustache de grand-père qui tombe
      [-1, 1].forEach(function (s) { for (var q = 0; q < 4; q++) tube(hd, WH, [[s * .03, .062 - q * .004, .3], [s * (.08 + q * .01), .05 - q * .01, .295 - q * .006], [s * (.14 + q * .015), .0 - q * .018, .26 - q * .012], [s * (.17 + q * .02), -.06 - q * .02, .22 - q * .01]], .024 - q * .003, .008, .005); });
      E(hd, toon('#ece6de'), 0, .0, .23, .07, .035, .055, .006); // menton
      var tooth = new T.Mesh(G('ctooth3', function () { var pts = []; for (var i = 0; i <= 8; i++) { var t = i / 8; pts.push(new T.Vector2((1 - t * .8) * .02 + .0006, t * .085)); } var g = new T.LatheGeometry(pts, 12), ps = g.attributes.position; for (var j = 0; j < ps.count; j++) { var y = ps.getY(j); ps.setZ(j, ps.getZ(j) + y * y * 2.6); } g.computeVertexNormals(); return g; }), toon('#efe0a8'));
      tooth.position.set(-.028, -.012, .3); tooth.rotation.set(-.15, 0, .08); tooth.scale.setScalar(1.15); hd.add(tooth); outline(tooth, .005);
      whiskers(hd, .1, .06, .25, .17, .07);
      // couronne de feuilles fanées + petite fleur jaune
      var cr = grp(hd, 0, .33, -.04); [[.35, -.5, .9], [0, 0, .2], [-.3, .5, -.9], [.1, 2.6, .6]].forEach(function (q, k) { leaf(cr, k % 2 ? LEAF2 : LEAF, .75, q[0] + .5, q[1], q[2]); }); P(rig, 'ear', cr, 1);
      var fl = grp(cr, .07, .03, .06); for (var pt = 0; pt < 5; pt++) E(fl, toon('#ffe070'), Math.cos(pt * 1.26) * .028, 0, Math.sin(pt * 1.26) * .028, .022, .009, .022, .003); E(fl, toon('#f08030'), 0, .006, 0, .013, .009, .013, 0);
      decal(H, [0, .1, 1], .55, .3, wrinkleTex());
      decal(H, [-.44, .3, 1], .14, .2, scarTex());
      return { head: H, body: B, ey: .1, gap: .42, es: .2, st: 'old', iris: '#d8a020', mouth: 'grumpy', my: -.45, oneEye: -1, ms: .7, blush: false };
    }
  function wrinkleTex() { if (TX.wr) return TX.wr; var c = cv(128, 64), x = c.getContext('2d'); x.strokeStyle = 'rgba(90,80,90,.45)'; x.lineWidth = 2.5; x.lineCap = 'round'; [[30, 20], [98, 20]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1] + 14, 14, 3.6, 5.8); x.stroke(); }); x.beginPath(); x.moveTo(52, 6); x.lineTo(56, 16); x.moveTo(64, 4); x.lineTo(64, 15); x.moveTo(76, 6); x.lineTo(72, 16); x.stroke(); return TX.wr = new T.CanvasTexture(c); }
    if (d.draw === 'pupu') { // PUPUCE : petite boule de duvet rose toute douce, grandes oreilles tombantes, joues gonflées, ailes de fée, queue en cœur
      var PKm = toon('#ffffff', { map: bodyTex('#ffc6dc', '#fff0f6', 'fur', null, true), bump: .12 }), PK2 = toon('#ff9cc4'), BOW = toon('#ff3f8e'), WH = toon('#fff4fa'), FL = toon('#ffd6e8');
      var bd = grp(root, 0, 0, 0); rig.body = bd; rig.hop = .55;
      var B = latheY(bd, PKm, 'pupuB', [[0, .02], [.16, .04], [.27, .14], [.31, .28], [.29, .42], [.22, .53], [.12, .59], [0, .6]], 0, 0, 0, 0, 0, 1, .016); B.scale.set(1.04, 1, .95);
      var H = E(bd, PKm, 0, .32, .035, .29, .27, .27); H.visible = false; rig.B = H; rig.H = H;
      decal(H, [0, -.45, 1], .36, .26, patchTex('#fff0f6'));
      tufts(bd, PKm, 0, .57, .03, 0, 1, .45, 5, .12, .05, .45, 65);
      [-1, 1].forEach(function (s) { tufts(bd, FL, s * .27, .22, .1, s, -.2, .3, 4, .09, .025, .35, 67 + (s > 0 ? 1 : 0)); E(bd, PKm, s * .17, .24, .19, .1, .08, .07, .008); });
      [-1, 1].forEach(function (s, i) { var e = grp(bd, s * .2, .5, -.02); e.rotation.set(-.15, 0, -s * .75); var ear = E(e, PKm, 0, .15, 0, .09, .19, .055, .01); E(e, PK2, 0, .15, .035, .055, .14, .02, 0); P(rig, 'ear', e, s); });
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .13, .06, .07); tubeR(l, PKm, [[0, .02, 0], [0, -.02, .03]], [.055, .06], .008); E(l, PK2, 0, -.035, .07, .035, .02, .03, 0); P(rig, 'leg', l, s, i);
        var a = grp(bd, s * .27, .3, .07); a.rotation.z = s * .5; tubeR(a, PKm, [[0, 0, 0], [s * .03, -.06, .03], [s * .03, -.1, .05]], [.04, .038, .042], .008); E(a, PK2, s * .03, -.12, .07, .02, .02, .015, 0); P(rig, 'arm', a, s, i); });
      var bow = grp(bd, .15, .57, .08); bow.rotation.z = -.4; [-1, 1].forEach(function (s) { var lb = new T.Mesh(G('bowL', function () { var sh = new T.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(.06, .07, .13, .06, .12, 0); sh.bezierCurveTo(.13, -.06, .06, -.07, 0, 0); return new T.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 3 }); }), BOW); lb.scale.x = s; lb.position.z = -.015; bow.add(lb); outline(lb, .006); }); E(bow, BOW, 0, 0, .01, .03, .035, .03, .006); P(rig, 'ear', bow, 1);
      wings(rig, bd, 'fairy', .12, .4, -.2, .5, M, c);
      var tl = grp(bd, 0, .18, -.26); tl.rotation.x = -1.6; rig.tail = chain(rig, tl, 4, .06, .025, .018, PK2, 'tail', null);
      var hrt = new T.Mesh(G('pupH', function () { var sh = new T.Shape(); sh.moveTo(0, -.06); sh.bezierCurveTo(-.09, 0, -.05, .07, 0, .03); sh.bezierCurveTo(.05, .07, .09, 0, 0, -.06); return new T.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 3 }); }), BOW); hrt.position.set(0, -.08, 0); rig.tail[3].add(hrt); outline(hrt, .006);
      return { head: H, body: B, ey: .1, gap: .36, es: .3, st: 'cute', iris: '#e0408a', mouth: 'cat', my: -.12 };
    }
    return null; }
  function glassPatch() { if (TX.gp) return TX.gp; var c = cv(256, 96), x = c.getContext('2d'); x.fillStyle = 'rgba(60,36,20,.85)'; [-1, 1].forEach(function (s) { x.beginPath(); x.ellipse(128 + s * 58, 50, 50, 40, 0, 0, 7); x.fill(); }); x.fillRect(110, 40, 36, 12); return (TX.gp = tex(c)); }
  function beardTex() { if (TX.beard) return TX.beard; var c = cv(128, 96), x = c.getContext('2d'); x.fillStyle = '#4a3020'; x.beginPath(); x.moveTo(6, 10); x.quadraticCurveTo(64, 120, 122, 10); x.quadraticCurveTo(64, 60, 6, 10); x.fill(); for (var i = 0; i < 300; i++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(Math.random() * 128, 20 + Math.random() * 60, 1, 4); } return (TX.beard = tex(c)); }
  function stubbleTex() { if (TX.stub) return TX.stub; var c = cv(128, 96), x = c.getContext('2d'); for (var i = 0; i < 900; i++) { var a = Math.random() * 3.14, r = 30 + Math.random() * 28, px = 64 + Math.cos(a) * r, py = 10 + Math.sin(a) * r * 1.2; if (py < 30) continue; x.fillStyle = 'rgba(60,40,30,.45)'; x.fillRect(px, py, 1.5, 1.5); } return (TX.stub = tex(c)); }
  function desHair(rig, hd, H, st, HAIR) { // cheveux courts : calotte + petite mèche
    var cap = new T.Mesh(G('dhair', function () { return new T.SphereGeometry(1, 32, 14, 0, 6.283, 0, 1.25); }), HAIR); cap.scale.copy(H.scale).multiplyScalar(1.05); cap.position.copy(H.position); cap.rotation.x = -.35; hd.add(cap); outline(cap, .01);
    var mc = grp(hd, H.scale.x * .15, H.position.y + H.scale.y * .9, H.scale.z * .4); mc.rotation.z = -.5; cone(mc, HAIR, .05, .12 + st * .02, 0, 0, 0, .6, 0); P(rig, 'ear', mc, 1); }
  function desFins(rig, hd, H, FIN) { [-1, 1].forEach(function (s) { var e = grp(hd, s * H.scale.x * .95, H.position.y, 0); var m = flat(e, FIN, 'earfin', [[0, 0], [.12, .1, .14, .02], [.06, -.06, 0, -.04]], .015); m.scale.set(s, 1, 1); m.rotation.y = -s * .3; P(rig, 'ear', e, s); }); }

  // ================================================================== LÉGENDAIRES

  // ================================================================== MONSTROS PUISSANTS (lignées « nul au début, monstro à la fin »)
  function featherFan(par, n, len, cols, spread, y0) { for (var i = 0; i < n; i++) { var g = grp(par, 0, y0 || 0, 0); var a = (i - (n - 1) / 2) * spread; g.rotation.set(-.3, 0, a); var fm = toon(cols[i % cols.length]); var m = flat(g, fm, 'feath' + len, [[0, 0], [.05 * len, .35 * len, 0, len], [-.05 * len, .35 * len, 0, 0]], .012); m.position.z = -.01 * i; } }
  function serpent(rig, root, id, c) { // serpent à plumes (Serpluma → Quetzalito → Quetzaldrak) et serpent des mers (Maréviathan)
    var M = rig.M, sea = id === 87, st = sea ? 2 : id - 91, big = [1, 1.25, 1.55][st];
    var bd = grp(root, 0, 0, 0); rig.body = bd;
    var SC = toon('#ffffff', { map: bodyTex(c[0], c[1], 'scale', null, false) }), BL = toon(c[1]), AC = toon(c[2]);
    // anneau couché au sol (le corps enroulé)
    var nR = 9 + st * 3, rr = .26 * big;
    for (var i = 0; i < nR; i++) { var a = i / nR * Math.PI * 1.7 + Math.PI * .65, sr = (.11 - i * .004) * big; var s = E(bd, SC, Math.cos(a) * rr, sr * .9, Math.sin(a) * rr - .05, sr, sr * .9, sr); if (i === nR - 1) { var tf = grp(bd, Math.cos(a) * rr, sr, Math.sin(a) * rr - .05); tf.rotation.y = -a; if (sea) { var fn = flat(tf, AC, 'seatail', [[0, 0], [.22, .16], [.1, 0], [.22, -.16]], .02); fn.scale.setScalar(big); P(rig, 'tailfin', tf, 1); } else { featherFan(tf, 5, .22 * big, [c[2], c[0], '#ffd040'], .35); tf.rotation.z = Math.PI / 2; P(rig, 'tailfin', tf, 1); } } }
    // cou qui se dresse en S
    var cur = grp(bd, 0, .1 * big, .16 * big), nN = 6 + st, segL = .085 * big; cur.rotation.x = Math.PI - .25; var neck = [];
    for (var k = 0; k < nN; k++) { var g = k ? grp(cur, 0, -segL, 0) : cur; if (k) g.rotation.x = (k < nN / 2 ? .12 : -.2); var r = (.105 - k * .006) * big; var mm = new T.Mesh(capsGeo(segL, r, r * .95), SC); mm.castShadow = true; outline(mm, .014); g.add(mm); var bel = E(g, BL, 0, -segL * .5, r * .62, r * .55, segL * .62, r * .42, 0); P(rig, 'coil', g, 1, k); neck.push(g); cur = g; }
    // ailes de plumes (Quetzalito, Quetzaldrak)
    if (id >= 92) { var wn = neck[Math.max(1, nN - 4)]; wings(rig, wn, 'feather', .09 * big, -.02, -.04, (.45 + st * .2) * big, M, c); rig.fly = .5; }
    if (sea) [2, 4].forEach(function (k) { var df = grp(neck[k], 0, -segL * .5, -.09 * big); df.rotation.x = -1.2; flat(df, AC, 'dfin' + k, [[0, 0], [.02, .18], [-.12, .02]], .015).scale.setScalar(big); df.rotation.y = Math.PI / 2; });
    // tête
    var hd = grp(cur, 0, -segL - .04 * big, 0); hd.rotation.x = -(Math.PI - .25) + .35; rig.head = hd;
    var H = E(hd, SC, 0, .05 * big, .03 * big, .16 * big, .14 * big, .17 * big); rig.H = H; rig.B = H;
    var sn = E(hd, SC, 0, .0, .17 * big, .1 * big, .07 * big, .11 * big); E(hd, BL, 0, -.045 * big, .15 * big, .085 * big, .03 * big, .1 * big, 0);
    if (sea) { // grosse gueule, barbillons, cornes, crête en nageoire
      [-1, 1].forEach(function (s) { var bb = grp(hd, s * .07 * big, -.02, .2 * big); bb.rotation.set(.4, 0, s * .6); C(bb, AC, .18 * big, .012, .006); P(rig, 'ant', bb, s); horn(hd, toon('#f8f0d0'), s * .09 * big, .16 * big, -.02, .03 * big, .2 * big, -.6, s * .35); });
      var cr = grp(hd, 0, .16 * big, -.04); flat(cr, AC, 'seacrest', [[0, 0], [.03, .12], [-.04, .2], [-.08, .1], [-.12, .16], [-.14, 0]], .015).scale.setScalar(big); cr.rotation.y = Math.PI / 2; P(rig, 'ear', cr, 1);
    } else { var crest = grp(hd, 0, .14 * big, -.05 * big); featherFan(crest, 5 + st * 2, (.16 + st * .05) * big, [c[2], '#ffd040', c[0]], .28); P(rig, 'ear', crest, 1);
      if (st === 2) [-1, 1].forEach(function (s) { horn(hd, toon('#f8f0d0'), s * .08 * big, .12 * big, -.04, .025 * big, .16 * big, -.7, s * .3); }); }
    return { head: H, body: H, ey: .15, gap: .42, es: .3, st: st === 0 && !sea ? 'big' : 'fierce', iris: sea ? '#ff3030' : '#ffb020', mouth: sea ? 'roar' : st === 2 ? 'fang' : 'smile', my: -.35 };
  }
  function olmec(rig, root, id, c) { // Olmecarapax (tortue de pierre) et Titanolmec (tête géante de pierre sur un corps de montagne)
    var M = rig.M, ST = toon('#ffffff', { map: bodyTex(c[0], c[1], 'rock', null, false) }), DK = toon(c[2]), GD = toon('#ffd040', { em: '#6a4a00', ei: .2 });
    var bd = grp(root, 0, 0, 0); rig.body = bd;
    if (id === 89) { var shell = E(bd, ST, 0, .3, -.05, .42, .26, .46); rig.B = shell; for (var k = 0; k < 7; k++) { var a = k / 7 * 6.283; cone(bd, ST, .07, .14, Math.cos(a) * .25, .45, Math.sin(a) * .28 - .05, Math.sin(a) * .6, -Math.cos(a) * .6); }
      [-1, 1].forEach(function (s, i) { [.22, -.25].forEach(function (z, j) { var l = grp(bd, s * .3, .12, z); E(l, ST, 0, 0, 0, .1, .12, .1); P(rig, 'leg', l, s, i * 2 + j); }); });
      var hd = grp(bd, 0, .32, .42); rig.head = hd; var H = E(hd, ST, 0, 0, .04, .2, .18, .18); rig.H = H; var gb = E(hd, GD, 0, .1, -.06, .19, .04, .14); gb.rotation.x = -.5;
      return { head: H, body: shell, ey: .1, gap: .38, es: .26, st: 'fierce', iris: '#ffb020', mouth: 'grumpy', my: -.35 }; }
    // TITANOLMEC
    var B = E(bd, ST, 0, .55, 0, .36, .34, .3); rig.B = B;
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .17, .26, 0); C(l, ST, .2, .1, .11); E(l, ST, 0, -.24, .06, .13, .07, .17); P(rig, 'leg', l, s, i);
      var a = grp(bd, s * .38, .72, 0); a.rotation.z = s * .35; E(a, ST, 0, 0, 0, .16, .14, .16); C(a, ST, .28, .1, .12); var fist = E(a, ST, 0, -.36, .02, .17, .16, .17); P(rig, 'arm', a, s, i); });
    // énorme tête-casque
    var hd = grp(bd, 0, .92, .04); rig.head = hd; var H = E(hd, ST, 0, .2, .02, .42, .4, .36); rig.H = H;
    var helm = new T.Mesh(G('olmh', function () { return new T.SphereGeometry(1, 32, 16, 0, 6.283, 0, 1.45); }), ST); helm.scale.set(.46, .44, .42); helm.position.set(0, .24, -.04); helm.rotation.x = -.75; hd.add(helm); outline(helm, .02);
    var band = new T.Mesh(G('olmb', function () { return new T.TorusGeometry(1, .07, 8, 40); }), GD); band.rotation.x = Math.PI / 2 + .75; band.scale.set(.46, .43, 1); band.position.set(0, .36, -.08); hd.add(band);
    [-1, 1].forEach(function (s) { var ep = E(hd, GD, s * .42, .14, 0, .06, .1, .06); E(hd, toon('#40e0ff', { em: '#20a0ff', ei: .8 }), s * .45, .14, .02, .03, .04, .03, 0); });
    E(hd, ST, 0, .12, .36, .11, .09, .07); // gros nez
    [-1, 1].forEach(function (s) { var br = E(hd, DK, s * .14, .3, .33, .13, .035, .05, 0); br.rotation.z = -s * .25; }); // sourcils lourds
    var crn = grp(hd, 0, .62, 0); for (var q = 0; q < 5; q++) cone(crn, GD, .05, .16, (q - 2) * .1, 0, 0, 0, (q - 2) * .15);
    return { head: H, body: B, ey: .22, gap: .36, es: .2, st: 'glow', iris: '#ffd040', mouth: 'grumpy', my: -.28, ms: 1.6, blush: false };
  }
  function legend(rig, root, id, c) { var M = rig.M;
    if (id === 56) { var c56 = ['#f8d030', '#fff2b8', '#80f0ff']; rig.M = mats(c56, ['crest'], 'bird'); var r = TPL.bird(rig, root, c56, ['crest'], { big: 1.4 }); rig.M.wing.color.set('#2a2a5a');
      rig.parts.filter(function (p) { return p.k === 'wing'; }).forEach(function (p) { p.o.scale.set(1.5, 1.5, 1.5); var bolt = new T.Mesh(G('wbolt', function () { var sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(.12, .05); sh.lineTo(.08, .1); sh.lineTo(.2, .16); sh.lineTo(.06, .12); sh.lineTo(.1, .07); sh.closePath(); return new T.ExtrudeGeometry(sh, { depth: .01, bevelEnabled: false }); }), toon('#80f0ff', { em: '#40d0ff', ei: 1 })); bolt.position.set(p.s * .45, .05, .03); bolt.scale.set(p.s * 1.2, 1.2, 1); p.o.add(bolt); });
      [0, 1, 2, 3].forEach(function (k) { cone(rig.head, toon('#80f0ff', { em: '#40c0ff', ei: .9 }), .035, .42 - k * .05, 0, .38, -.05 - k * .07, -.5 - k * .2, 0); });
      rig.fly = 1.3; return Object.assign(r, { st: 'fierce', iris: '#40d0ff', mouth: 'none', blush: false }); }
    if (id === 57) { var r2 = TPL.quad(rig, root, c, ['ears', 'tail'], { big: 1.35 }); var ice = toon('#c8f4ff', { em: '#60d0ff', ei: .45 }); for (var k = 0; k < 7; k++) { var cr = new T.Mesh(G('crys', function () { var g = new T.OctahedronGeometry(1, 0); g.scale(.4, 1, .4); return g; }), ice); cr.scale.setScalar(.14 + (k % 3) * .05); cr.position.set((k % 2 ? 1 : -1) * .1, .75 + (k % 3) * .04, .3 - k * .12); cr.rotation.z = (k % 2 ? -1 : 1) * .3; rig.body.add(cr); outline(cr, .01); } var cw = grp(rig.head, 0, .42, 0); for (var j = 0; j < 3; j++) { var cc = new T.Mesh(G('crys', null), ice); cc.scale.setScalar(.12); cc.position.x = (j - 1) * .1; cc.rotation.z = (1 - j) * .4; cw.add(cc); } return Object.assign(r2, { st: 'fierce', iris: '#40d0ff', mouth: 'none' }); }
    if (id === 58) { var c58 = ['#302040', '#c02040', '#f8d030']; rig.M = mats(c58, ['scale'], 'dragon'); var r3 = TPL.dragon(rig, root, c58, ['tail'], { big: 1.35 }); rig.M.wing.color.set('#b01838');
      rig.parts.filter(function (p) { return p.k === 'wing'; }).forEach(function (p) { p.o.scale.set(1.6, 1.6, 1.6); });
      [-1, 1].forEach(function (s3) { horn(rig.head, toon('#f8d030', { em: '#806000', ei: .3 }), s3 * .14, .32, -.04, .32, .045, s3, 1.4); });
      for (var s2 = 0; s2 < 6; s2++) cone(rig.body, toon('#c02040'), .05, .16, 0, .72 - Math.abs(s2 - 2.5) * .02, .3 - s2 * .14, -.5, 0);
      return Object.assign(r3, { st: 'glow', iris: '#f8d030', mouth: 'roar', blush: false }); }
    if (id === 59) { var r4 = TPL.biped(rig, root, c, ['crown', 'tail', 'hairlong'], { big: 1.3 }); wings(rig, rig.body, 'fairy', .24, .75, -.1, 1.2, rig.M, c); rig.fly = 1; return Object.assign(r4, { st: 'cute', iris: '#c070f0', mouth: 'small' }); }
    if (id === 60) { var bd = grp(root, 0, .2, 0); rig.body = bd; var B = E(bd, toon('#ffffff', { map: bodyTex('#101020', '#f040c0', 'fur', null, false), em: '#300020', ei: .3 }), 0, .3, 0, .26, .26, .26); rig.B = B; rig.H = B; var rg = new T.Mesh(G('ringb', function () { return new T.TorusGeometry(1, .05, 8, 40); }), toon('#f040c0', { em: '#f040c0', ei: 1 })); rg.scale.setScalar(.42); rg.position.y = .3; rg.rotation.x = 1.2; bd.add(rg); P(rig, 'spin', rg, 1); var rg2 = rg.clone(); rg2.material = toon('#40f0ff', { em: '#40f0ff', ei: 1 }); rg2.rotation.x = 1.9; rg2.rotation.y = .6; bd.add(rg2); P(rig, 'spin', rg2, -1); [-1, 1].forEach(function (s) { horn(bd, toon('#f040c0'), s * .12, .5, 0, .2, .03, s, 1.3); }); wings(rig, bd, 'bat', .2, .35, -.1, .45, rig.M, c); rig.fly = 1.2; return { head: B, body: B, st: 'glow', iris: '#40f0ff', mouth: 'small', blush: false }; }
    if (id === 999) { var bd2 = grp(root, 0, .3, 0); rig.body = bd2; var B2 = E(bd2, toon('#ffffff', { map: bodyTex('#101a10', '#b0ff40', 'scale', null, false) }), 0, .5, 0, .4, .36, .38); rig.B = B2; rig.H = B2; for (var t = 0; t < 8; t++) { var a = t / 8 * 6.283, tg = grp(bd2, Math.cos(a) * .3, .25, Math.sin(a) * .3); tg.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); chain(rig, tg, 5, .12, .07, .02, toon('#203020'), 'tent', null); } [-1, 1].forEach(function (s) { horn(bd2, toon('#a040f0', { em: '#6020a0', ei: .4 }), s * .2, .8, 0, .35, .06, s, 1.2); }); rig.fly = 1; return { head: B2, body: B2, st: 'glow', iris: '#b0ff40', mouth: 'roar', blush: false, gap: .4 }; }
    return null; }

  // ================================================================== CONSTRUCTION
  var CACHE = {};
  // ================================================================== MONSTROS SUR MESURE (silhouette et détails à eux)
  function pawG(par, mat, y, z, sc, o) { o = o || {}; var pw = grp(par, 0, y, z); E(pw, mat, 0, 0, 0, .06 * sc, .038 * sc, .07 * sc, .008); var tm = o.toe || mat;
    for (var t = -1; t <= 1; t++) { E(pw, tm, t * .03 * sc, -.004, .052 * sc, .02 * sc, .02 * sc, .024 * sc, .005); if (o.claw) { var cl = cone(pw, o.claw, .008 * sc, .035 * sc, t * .03 * sc, -.006, .07 * sc, 1.45, 0, .003); } } return pw; }
  function whiskG(par, x, y, z, len, droop, n, mat) { [-1, 1].forEach(function (s) { for (var w = 0; w < (n || 3); w++) { var dy = (1 - w) * .014, L = len * (1 - w * .08); tube(par, mat || toon('#2a2230'), [[s * x, y + dy, z], [s * (x + L * .5), y + dy - droop * .3 + (1 - w) * .01, z - .02], [s * (x + L), y + dy - droop + (1 - w) * .02, z - .05]], .0045, .002, 0); } }); }
  function ringTex(base) { var key = 'ring' + base; if (TX[key]) return TX[key]; var c = cv(64, 256), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 64, 256); for (var i = 0; i < 24; i++) { x.fillStyle = 'rgba(120,40,60,.22)'; x.fillRect(0, i * 10.6, 64, 2.5); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, i * 10.6 + 3, 64, 2); } return (TX[key] = tex(c)); }
  function toothBox(par, mat, x, y, z, w, h) { var m = new T.Mesh(G('tbox', function () { var s = new T.Shape(), r = .25; s.moveTo(-.5, 0); s.lineTo(-.5, -1 + r); s.quadraticCurveTo(-.5, -1, -.5 + r, -1); s.lineTo(.5 - r, -1); s.quadraticCurveTo(.5, -1, .5, -1 + r); s.lineTo(.5, 0); var e = new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelSegments: 2 }); e.computeVertexNormals(); return e; }), mat); m.scale.set(w, h, w); m.position.set(x, y, z); par.add(m); outline(m, .004); return m; }
  var CUSB = {};
  // ---- RATS : Ratouille (assis, tient un bout de fromage), Ratboss (caïd debout, cache-œil, dent en or), Noxirat / Noxiboss (rats contaminés)
  function rat(rig, root, id, c) { var boss = id === 14 || id === 67, nox = id >= 66, M = rig.M;
    var FUR = toon('#ffffff', { map: bodyTex(c[0], c[1], 'fur', null, true) }), FURD = toon('#ffffff', { map: bodyTex(shade(c[0], -.08), c[1], 'fur', null, false) }), PK = toon(nox ? '#9a7aa8' : '#ffb3c4'), PKD = toon(nox ? '#7a5a88' : '#f590a8'), TEETH = toon(boss && !nox ? '#fff4d8' : '#fffbf0'), GLOW = toon(c[2], { em: c[2], ei: .9 });
    var bd = grp(root, 0, 0, 0); rig.body = bd; var k = boss ? 1.15 : 1, H, B;
    if (!boss) { // assis sur ses pattes arrière, ventre rond
      B = E(bd, FUR, 0, .3, -.04, .2, .25, .2); rig.B = B; E(bd, toon(c[1]), 0, .27, .08, .14, .18, .1, 0);
      [-1, 1].forEach(function (s, i) { var hl = grp(bd, s * .15, .12, -.02); E(hl, FURD, 0, 0, 0, .09, .1, .13, .01); pawG(hl, PK, -.09, .12, .9, { toe: PKD }); P(rig, 'leg', hl, s, i); });
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .13, .42, .1); a.rotation.set(-1.1, 0, -s * .35); C(a, FUR, .12, .04, .034, .01); var h = E(a, PK, 0, -.14, 0, .04, .035, .04, .006); rig.hands.push(h); P(rig, 'arm', a, s, i, { hold: 1 }); });
      if (!nox) { var ch = new T.Mesh(G('cheese', function () { var s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.16, 0); s.lineTo(0, .1); s.lineTo(0, 0); var e = new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2 }); e.translate(-.06, -.03, -.04); return e; }), toon('#ffffff', { map: bodyTex('#ffd44a', '#ffe48a', 'dots', '#e8a820', false), bump: .3 })); ch.position.set(0, .4, .23); ch.rotation.set(.3, .4, 0); bd.add(ch); outline(ch, .006); }
      else { var vial = grp(bd, 0, .38, .22); E(vial, GLOW, 0, 0, 0, .05, .06, .05, .006); C(vial, toon('#d8d0e0'), .05, .02, .02, .005).position.y = .1; }
      var hd = grp(bd, 0, .55, .04); rig.head = hd; H = E(hd, FUR, 0, .1, 0, .22, .19, .2); rig.H = H;
    } else { // debout, gros caïd voûté
      B = E(bd, FUR, 0, .45, -.02, .26, .3, .23); rig.B = B; E(bd, toon(c[1]), 0, .42, .1, .18, .22, .13, 0); bd.rotation.x = .12;
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .13, .22, 0); C(l, FURD, .13, .07, .06, .01); pawG(l, PK, -.17, .05, 1.2, { toe: PKD, claw: toon('#f4ecd8') }); P(rig, 'leg', l, s, i); });
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .25, .6, .02); a.rotation.set(-.3, 0, s * .45); C(a, FUR, .22, .065, .055, .012); var h = E(a, PK, 0, -.26, 0, .07, .06, .07, .008); for (var t = -1; t <= 1; t++) cone(h, toon('#f4ecd8'), .2, .6, t * .5, -.4, .7, 2.2, 0, .003).scale.setScalar(.1); rig.hands.push(h); P(rig, 'arm', a, s, i); });
      var gold = toon('#f8c838', { em: '#6a4a00', ei: .3 }); var chn = new T.Mesh(G('chainr', function () { return new T.TorusGeometry(1, .06, 8, 36); }), nox ? toon('#5a5a62') : gold); chn.scale.set(.17, .15, .15); chn.rotation.x = Math.PI / 2 - .5; chn.position.set(0, .66, .08); bd.add(chn); outline(chn, .005);
      if (nox) for (var sp = 0; sp < 5; sp++) cone(bd, toon('#3a3040'), .04, .14, 0, .75 - sp * .1, -.18 - sp * .02, -.9 - sp * .1, 0, .006);
      var hd = grp(bd, 0, .78, .06); rig.head = hd; H = E(hd, FUR, 0, .1, 0, .25, .21, .23); rig.H = H;
    }
    // museau pointu, nez rose, grandes dents
    var sn = grp(hd, 0, .04, .17); E(sn, toon(c[1]), 0, 0, .02, .1, .085, .12, .008); E(sn, PKD, 0, .03, .135, .034, .028, .026, .005);
    toothBox(sn, TEETH, -.018, -.045, .09, .032, .05); toothBox(sn, boss && !nox ? toon('#f8c838', { em: '#6a4a00', ei: .3 }) : TEETH, .018, -.045, .09, .032, .05);
    whiskG(hd, .08, .07, .28, .16, .02, 3);
    // grandes oreilles rondes (entaillée pour les caïds)
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .17, .25, -.04); e.rotation.set(-.2, s * .35, -s * .35); var o1 = E(e, FUR, 0, .06, 0, .11, .12, .025, .01); E(e, PK, 0, .055, .016, .08, .09, .012, 0); if (boss && s < 0) { E(e, toon('#c0b0b8'), .07, .12, 0, .03, .03, .03, 0); } if (boss && s > 0) { var ri = new T.Mesh(G('earring', function () { return new T.TorusGeometry(1, .2, 8, 20); }), toon('#f8c838', { em: '#6a4a00', ei: .3 })); ri.scale.setScalar(.03); ri.position.set(.06, -.03, .01); e.add(ri); } P(rig, 'ear', e, s); });
    // longue queue rose annelée
    var tl = grp(bd, 0, boss ? .3 : .12, boss ? -.2 : -.22); rig.tail = chain(rig, tl, 9, .07 * k, .032, .012, toon('#ffffff', { map: ringTex(nox ? '#8a6a98' : '#f6a8bc') }), 'tail', [boss ? 2.0 : 1.7, .3, 0], .007);
    if (nox) { decal(B, [0, .5, -1], .5, .4, toxTex()); decal(H, [.3, .6, .8], .2, .2, patchTex(c[2])); decal(B, [.7, .3, .4], .3, .3, stitchTex()); E(rig.tail[8], GLOW, 0, -.05, 0, .025, .03, .025, 0); }
    if (boss) { decal(H, [-.36, .2, 1], .26, .24, patchTex('#1a1420')); tube(hd, toon('#2a2028'), [[-.2, .26, .02], [-.08, .2, .2], [.1, .12, .21], [.22, .02, .05]], .008, .008, 0); decal(H, [.36, .4, 1], .14, .2, scarTex()); }
    return { head: H, body: B, ey: .22, gap: .36, es: boss ? .2 : .24, st: boss ? 'fierce' : nox ? 'sleepy' : 'cute', iris: nox ? c[2] : '#2a1a20', mouth: 'none', blush: !boss && !nox, oneEye: boss ? -1 : 0 };
  }
  function toxTex() { if (TX.tox) return TX.tox; var c = cv(128), x = c.getContext('2d'); for (var i = 0; i < 9; i++) { var g = x.createRadialGradient(0, 0, 1, 0, 0, 18); g.addColorStop(0, 'rgba(190,255,70,.95)'); g.addColorStop(1, 'rgba(120,220,40,0)'); x.save(); x.translate(20 + (i * 37) % 90, 20 + (i * 53) % 90); x.fillStyle = g; x.fillRect(-18, -18, 36, 36); x.restore(); } return (TX.tox = tex(c)); }
  [13, 14, 66, 67].forEach(function (i) { CUSB[i] = rat; });
  // ---- TAUPES : Taupix (taupe à nez en étoile, mains-pelles à griffes), Taupiraz (taupe mineuse cuirassée, griffes-foreuses, casque à lampe)
  function mole(rig, root, id, c) { var ar = id === 36;
    var VEL = toon('#ffffff', { map: bodyTex(c[0], shade(c[0], .1), 'fur', null, false), bump: .12 }), PK = toon('#ffb0b8'), PKD = toon('#f08a98'), CLAW = toon('#fff4e0'), MET = toon('#ffffff', { map: bodyTex('#9aa0b8', '#c8cce0', 'metal', null, false), bump: .3 }), METD = toon('#6a7088');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var H, B;
    B = E(bd, VEL, 0, .27, -.03, ar ? .25 : .22, ar ? .27 : .24, ar ? .25 : .22, .016); rig.B = B;
    decal(B, [0, -.1, 1], .55, .6, patchTex(ar ? '#b8a898' : '#e8c0a8'));
    if (ar) { for (var pl = 0; pl < 3; pl++) { var sh = E(bd, MET, 0, .45 - pl * .1, -.12 - pl * .06, .24 - pl * .015, .06, .15, .008); sh.rotation.x = .55 + pl * .3; for (var rv = -1; rv <= 1; rv += 2) E(sh, METD, rv * .7, .6, .2, .07, .2, .1, 0); } }
    // pieds roses
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .14, .06, .06); pawG(l, PK, 0, 0, 1.1, { toe: PKD }); P(rig, 'leg', l, s, i); });
    // grosses mains-pelles roses avec 3 longues griffes (ou foreuses)
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .2, .32, .12); a.rotation.set(-.5, 0, s * .75); C(a, VEL, .1, .06, .055, .01); var hn = grp(a, 0, -.13, 0); hn.rotation.x = .4; E(hn, PK, 0, 0, 0, .1, .045, .1, .008);
      for (var t = -1; t <= 1; t++) { if (ar) { var dr = new T.Mesh(G('drill', function () { var gg = new T.ConeGeometry(.03, .13, 14, 6), p = gg.attributes.position; for (var j = 0; j < p.count; j++) { var y = p.getY(j), a2 = Math.atan2(p.getZ(j), p.getX(j)) + y * 30, r = Math.hypot(p.getX(j), p.getZ(j)) * (1 + .18 * Math.sin(a2 * 3)); p.setXYZ(j, Math.cos(a2) * r, y, Math.sin(a2) * r); } gg.translate(0, .065, 0); gg.computeVertexNormals(); return gg; }), MET); dr.position.set(t * .055, -.01, .07); dr.rotation.x = 1.5; hn.add(dr); outline(dr, .004); }
        else { var cl = tube(hn, CLAW, [[t * .055, 0, .06], [t * .06, -.01, .12], [t * .062, -.05, .17]], .018, .006, .004); } }
      rig.hands.push(hn); P(rig, 'arm', a, s, i); });
    var tl = grp(bd, 0, .1, -.26); rig.tail = chain(rig, tl, 2, .05, .025, .015, PK, 'tail', [2.2, 0, 0], .006);
    // tête fondue dans le corps : nez en étoile (22 petits doigts roses)
    var hd = grp(bd, 0, .47, .07); rig.head = hd; H = E(hd, VEL, 0, .04, .02, .17, .15, .17, .014); rig.H = H; E(hd, VEL, 0, -.01, .15, .08, .07, .1, .01);
    var ns = grp(hd, 0, -.005, .26); E(ns, PK, 0, 0, 0, .05, .045, .05, .006); for (var r = 0; r < 11; r++) { var an = r / 11 * 6.283, tn = grp(ns, Math.cos(an) * .045, Math.sin(an) * .04, .02); tn.rotation.set(-Math.sin(an) * 1.1, Math.cos(an) * 1.1, 0); C(tn, PK, .035, .013, .009, .004).rotation.x = -Math.PI / 2; } P(rig, 'ear', ns, 1);
    whiskG(hd, .05, -.01, .22, .12, .02, 2);
    if (ar) { var hm = new T.Mesh(G('hdome2', function () { return new T.SphereGeometry(1, 28, 12, 0, 6.283, 0, 1.45); }), toon('#f0c030')); hm.scale.set(.19, .16, .19); hm.position.set(0, .12, -.02); hd.add(hm); outline(hm, .008); E(hd, toon('#f0c030'), 0, .12, -.02, .2, .016, .19, .006); var lmp = grp(hd, 0, .21, .13); C(lmp, METD, .04, .04, .045, .005).rotation.x = -Math.PI / 2; E(lmp, toon('#fff8c0', { em: '#ffe070', ei: 1.2 }), 0, 0, .045, .035, .035, .015, 0); }
    else { decal(H, [0, .9, .3], .4, .25, patchTex(shade(c[0], -.1))); }
    return { head: H, body: B, ey: ar ? .15 : .25, gap: .4, es: .17, st: 'dot', iris: '#1a1018', mouth: 'small', my: -.5, ms: .7, blush: !ar };
  }
  CUSB[35] = mole; CUSB[36] = mole;
  // ---- plumes : aile en éventail (rémiges + couvertures), queue en éventail
  function featherG(par, mat, len, w) { return flat(par, mat, 'fth' + len + '|' + w, [[0, 0], [w, len * .35, w * .35, len], [-w * .2, len * .5, 0, 0]], .01, .006); }
  function wingG(rig, bd, x, y, z, sc, MA, MB, MC, n, droop) { [-1, 1].forEach(function (s) { var wg = grp(bd, s * x, y, z); wg.rotation.set(0, s * .15, s * (droop || .35)); var inner = grp(wg, 0, 0, 0); inner.scale.set(s, 1, 1);
      for (var i = 0; i < n; i++) { var t = i / (n - 1), fg = grp(inner, .02 + t * .03, -.02 - t * .06, -t * .02); fg.rotation.z = -1.15 - t * .9; featherG(fg, i % 2 ? MA : MB, (.24 + .12 * Math.sin(t * 2.6)) * sc, .05 * sc).position.z = -i * .004; }
      for (var j = 0; j < Math.ceil(n * .6); j++) { var t2 = j / Math.max(1, Math.ceil(n * .6) - 1), fg2 = grp(inner, .02 + t2 * .02, -.01 - t2 * .03, .012); fg2.rotation.z = -1.2 - t2 * .7; featherG(fg2, MC, .13 * sc, .045 * sc); }
      P(rig, 'wing', wg, s, 0, { kind: 'feather' }); }); }
  function tailFan(rig, bd, y, z, n, len, mats, tilt) { var tl = grp(bd, 0, y, z); tl.rotation.x = tilt === undefined ? -1.1 : tilt; for (var k = 0; k < n; k++) { var a = (k - (n - 1) / 2) * .28; var fg = grp(tl, 0, 0, 0); fg.rotation.set(0, 0, a); featherG(fg, mats[k % mats.length], len * (1 - Math.abs(a) * .3), .045).position.z = -Math.abs(k - (n - 1) / 2) * .006; } P(rig, 'tailfan', tl, 1); return tl; }
  function beakG(par, mat, y, z, len, hook) { var g = grp(par, 0, y, z); var up = new T.Mesh(G('beak' + len + '|' + hook, function () { var p = []; for (var i = 0; i <= 10; i++) { var t = i / 10; p.push(new T.Vector2(Math.max(.0005, (1 - t) * .06), t * len)); } var lg = new T.LatheGeometry(p, 16), ps = lg.attributes.position; for (var j = 0; j < ps.count; j++) { var y2 = ps.getY(j) / len; ps.setZ(j, ps.getZ(j) - y2 * y2 * hook); if (ps.getZ(j) > 0) ps.setZ(j, ps.getZ(j) * .6); } lg.computeVertexNormals(); return lg; }), mat); up.rotation.x = Math.PI / 2; up.scale.set(1.15, 1, .8); g.add(up); outline(up, .006); E(g, mat, 0, -.022, .025, .045, .02, .05, .005); return g; }
  function birdFeet(rig, bd, x, y, sc, mat, talon) { [-1, 1].forEach(function (s, i) { var l = grp(bd, s * x, y, 0); C(l, mat, .09 * sc, .022, .02, .006); for (var t = -1; t <= 1; t++) { var tg = grp(l, 0, -.1 * sc, .0); tg.rotation.set(-1.45, 0, t * .45); C(tg, mat, .07 * sc, .016, .012, .004); if (talon) cone(tg, toon('#2a2230'), .012, .04, 0, -.075 * sc, 0, Math.PI, 0, .003); } var bk = grp(l, 0, -.1 * sc, 0); bk.rotation.x = 1.4; C(bk, mat, .04 * sc, .014, .01, .004); P(rig, 'leg', l, s, i); }); }
  function bird(rig, root, id, c) { var st = id - 10, M = rig.M;
    var FE = toon('#ffffff', { map: bodyTex(c[0], c[1], 'fur', null, true), bump: .1 }), FED = toon(shade(c[0], -.1)), CR = toon(c[1]), AC = toon(c[2]), LEG = toon('#f2a63a');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var H, B;
    if (st === 0) { // PIOUPIOU : boule de plumes, tête et corps en un, houppette, petites ailes
      B = E(bd, FE, 0, .27, 0, .25, .24, .24); rig.B = B; H = B; rig.H = B; rig.head = bd;
      wingG(rig, bd, .22, .3, -.02, .7, FED, toon(shade(c[0], .05)), CR, 5, .5);
      tailFan(rig, bd, .2, -.2, 3, .14, [FED, CR], -1.3); birdFeet(rig, bd, .08, .08, .9, LEG);
      var tf = grp(bd, 0, .49, .02); [-.4, 0, .4].forEach(function (a, k) { var f = grp(tf, 0, 0, 0); f.rotation.set(-.3, 0, a); tube(f, k === 1 ? FED : FE, [[0, 0, 0], [0, .06, .02], [.03, .1, .0]], .016, .006, .004); }); P(rig, 'ear', tf, 1);
      beakG(bd, LEG, .26, .22, .09, .02);
      return { head: B, body: B, ey: .22, gap: .36, es: .26, st: 'cute', iris: '#2a1a14', mouth: 'none' };
    }
    if (st === 1) { // PIAFOU : jeune moineau malin, crête, écharpe rouge qui flotte, ailes plus longues
      B = E(bd, FE, 0, .3, -.02, .2, .22, .22); rig.B = B;
      wingG(rig, bd, .17, .38, -.03, .95, FED, toon(shade(c[0], .05)), CR, 6, .45);
      tailFan(rig, bd, .22, -.22, 5, .26, [FED, toon(shade(c[0], .08))], -1.0); birdFeet(rig, bd, .08, .12, 1.1, LEG);
      var hd = grp(bd, 0, .52, .04); rig.head = hd; H = E(hd, FE, 0, .06, 0, .19, .18, .18); rig.H = H;
      for (var k = 0; k < 4; k++) { var cr = grp(hd, 0, .22, -.02 - k * .05); cr.rotation.x = -.4 - k * .3; tube(cr, AC, [[0, 0, 0], [0, .07, -.02], [0, .12, -.07]], .022 - k * .003, .006, .005); }
      beakG(hd, LEG, .04, .17, .1, .03);
      var sc2 = new T.Mesh(G('scarfT', function () { return new T.TorusGeometry(1, .3, 10, 28); }), AC); sc2.scale.set(.16, .15, .16); sc2.rotation.x = Math.PI / 2; sc2.position.y = .46; bd.add(sc2); outline(sc2, .007);
      [-1, 1].forEach(function (s) { var en = grp(bd, s * .05, .45, -.14); en.rotation.set(.8, 0, s * .4); C(en, AC, .16, .035, .03, .006); P(rig, 'ear', en, s, 0, { long: 1 }); });
      return { head: H, body: B, ey: .16, gap: .38, es: .22, st: 'fierce', iris: '#6a2018', mouth: 'none', blush: false };
    }
    // AIGLATOR : aigle fier, tête blanche, bec crochu doré, ailes larges à « doigts », collerette, serres
    var WH = toon('#ffffff', { map: bodyTex('#f6f0e2', '#ffffff', 'fur', null, false), bump: .1 });
    B = E(bd, FE, 0, .42, -.03, .23, .3, .22); rig.B = B; bd.rotation.x = .1;
    for (var r = 0; r < 9; r++) { var an = (r / 8 - .5) * 2.4, rf = grp(bd, Math.sin(an) * .17, .63, Math.cos(an) * .1 + .02); rf.rotation.set(2.6, an * .6, 0); featherG(rf, WH, .11, .05); }
    wingG(rig, bd, .2, .55, -.05, 1.5, FED, toon(shade(c[0], .06)), toon(shade(c[0], -.2)), 8, .25);
    tailFan(rig, bd, .25, -.22, 7, .34, [WH, toon('#e8e0d0')], -.7);
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .1, .18, .03); E(l, FED, 0, .04, 0, .08, .08, .08, .008); C(l, LEG, .08, .028, .025, .006); for (var t = -1; t <= 1; t++) { var tg = grp(l, 0, -.09, .01); tg.rotation.set(-1.3, 0, t * .5); C(tg, LEG, .06, .02, .016, .004); cone(tg, toon('#2a2230'), .014, .05, 0, -.065, 0, Math.PI, 0, .003); } P(rig, 'leg', l, s, i); });
    var hd = grp(bd, 0, .75, .04); rig.head = hd; H = E(hd, WH, 0, .05, 0, .18, .17, .19); rig.H = H;
    for (var q = 0; q < 5; q++) { var nf = grp(hd, 0, .06 - q * .03, -.15); nf.rotation.x = 2.5 - q * .1; featherG(nf, WH, .1, .05); }
    beakG(hd, toon('#f8c030'), .03, .15, .15, .09);
    [-1, 1].forEach(function (s) { tube(hd, toon('#3a2a20'), [[s * .03, .13, .16], [s * .09, .15, .14], [s * .15, .12, .1]], .018, .01, .004); });
    return { head: H, body: B, ey: .22, gap: .4, es: .2, st: 'fierce', iris: '#d89a20', mouth: 'none', blush: false };
  }
  [10, 11, 12].forEach(function (i) { CUSB[i] = bird; });
  // ---- HAMSTERS ÉLECTRIQUES : Zappy (assis, lunettes d'aviateur, queue-câble à prise, pile dans les pattes), Zapzap (debout, crête en éclairs, poings qui crépitent)
  function boltTex() { if (TX.bolt2) return TX.bolt2; var c = cv(128), x = c.getContext('2d'); x.fillStyle = '#ffe040'; x.strokeStyle = '#2a1a10'; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath(); x.moveTo(74, 6); x.lineTo(34, 70); x.lineTo(60, 70); x.lineTo(46, 122); x.lineTo(96, 50); x.lineTo(70, 50); x.lineTo(86, 6); x.closePath(); x.fill(); x.stroke(); return (TX.bolt2 = tex(c)); }
  function hamster(rig, root, id, c) { var big = id === 19;
    var FUR = toon('#ffffff', { map: bodyTex(c[0], c[1], 'fur', null, true), bump: .12 }), WH = toon(c[1]), YE = toon(c[2], { em: c[2], ei: .35 }), PK = toon('#ffb0c0'), LEA = toon('#7a4a2a'), LENS = toon('#8ee0ff', { em: '#40b0ff', ei: .5 }), CAB = toon('#2a2a34'), MET = toon('#e8e8f0');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var H, B;
    if (!big) {
      B = E(bd, FUR, 0, .25, -.02, .24, .23, .22); rig.B = B;
      [-1, 1].forEach(function (s, i) { var hl = grp(bd, s * .15, .07, .05); pawG(hl, PK, 0, .03, .9, {}); P(rig, 'leg', hl, s, i); });
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .13, .32, .15); a.rotation.set(-1.1, 0, -s * .4); C(a, FUR, .08, .035, .03, .008); E(a, PK, 0, -.1, 0, .035, .03, .035, .005); P(rig, 'arm', a, s, i, { hold: 1 }); });
      var bat = grp(bd, 0, .28, .23); bat.rotation.z = Math.PI / 2; C(bat, toon('#40a050'), .14, .035, .035, .006).position.y = .07; E(bat, MET, 0, .09, 0, .012, .015, .012, 0);
      var hd = grp(bd, 0, .44, .03); rig.head = hd; H = E(hd, FUR, 0, .1, 0, .25, .22, .22); rig.H = H;
      [-1, 1].forEach(function (s) { E(hd, WH, s * .14, .02, .13, .1, .08, .08, .007); });
    } else {
      B = E(bd, FUR, 0, .42, 0, .2, .24, .18); rig.B = B; decal(B, [0, .1, 1], .35, .35, boltTex());
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .1, .22, 0); C(l, FUR, .11, .06, .05, .01); pawG(l, PK, -.14, .04, 1.1, {}); P(rig, 'leg', l, s, i); });
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .2, .56, 0); a.rotation.set(-.4, 0, s * .5); C(a, FUR, .16, .05, .045, .009); var fi = E(a, FUR, 0, -.2, 0, .065, .06, .065, .008); for (var k = 0; k < 3; k++) { var sp = grp(fi, 0, 0, 0); sp.rotation.set(k * 2.1, k, .5); tube(sp, YE, [[0, 0, 0], [.04, .05, 0], [.0, .09, .02], [.05, .14, 0]], .012, .004, 0); } rig.hands.push(fi); P(rig, 'arm', a, s, i); });
      var hd = grp(bd, 0, .66, .02); rig.head = hd; H = E(hd, FUR, 0, .1, 0, .22, .19, .2); rig.H = H;
      for (var m = 0; m < 5; m++) { var mh = grp(hd, 0, .26, .1 - m * .07); mh.rotation.set(-.5 + m * .25, 0, 0); var bl = flat(mh, YE, 'boltS', [[0, 0], [.03, .07], [0, .07], [.04, .15], [-.03, .05], [0, .05], [-.03, 0]], .02, .006); bl.scale.setScalar(1.1 - Math.abs(m - 1.5) * .12); }
      [-1, 1].forEach(function (s) { var tf = grp(hd, s * .2, .02, .03); tf.rotation.z = -s * 1.2; flat(tf, YE, 'boltS', [[0, 0], [.03, .07], [0, .07], [.04, .15], [-.03, .05], [0, .05], [-.03, 0]], .02, .006).scale.set(s * .8, .8, .8); });
    }
    // oreilles rondes
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .15, .25, -.03); e.rotation.z = -s * .3; E(e, FUR, 0, 0, 0, .07, .07, .03, .008); E(e, PK, 0, 0, .018, .045, .045, .012, 0); P(rig, 'ear', e, s); });
    // lunettes d'aviateur sur le front + sangle
    var gg = grp(hd, 0, .21, .1); gg.rotation.x = -.55; var strap = new T.Mesh(G('gstrap', function () { return new T.TorusGeometry(1, .06, 6, 30); }), LEA); strap.scale.set(big ? .21 : .24, big ? .2 : .23, .5); strap.rotation.x = Math.PI / 2; strap.position.z = -.11; gg.add(strap);
    [-1, 1].forEach(function (s) { var rr = new T.Mesh(G('grim', function () { return new T.TorusGeometry(1, .25, 10, 22); }), toon('#c89040')); rr.scale.setScalar(.055); rr.position.set(s * .065, 0, .1); gg.add(rr); outline(rr, .004); E(gg, LENS, s * .065, 0, .1, .048, .048, .015, 0); });
    // museau, nez, dents
    E(hd, WH, 0, .02, .19, .07, .05, .05, .006); E(hd, PK, 0, .05, .235, .02, .015, .013, .003); toothBox(hd, toon('#ffffff'), 0, .0, .22, .025, .03);
    whiskG(hd, .06, .03, .22, .1, .01, 2);
    // queue-câble avec prise
    var tl = grp(bd, 0, big ? .3 : .12, big ? -.16 : -.2); rig.tail = chain(rig, tl, 7, .06, .018, .015, CAB, 'tail', [2.0, .4, 0], .005);
    var pl = grp(rig.tail[6], 0, -.06, 0); E(pl, YE, 0, -.02, 0, .035, .045, .035, .006); [-1, 1].forEach(function (s) { var pr = new T.Mesh(G('prong', function () { return new T.BoxGeometry(.015, .07, .025); }), MET); pr.position.set(s * .018, -.08, 0); pl.add(pr); });
    return { head: H, body: B, ey: .02, gap: .4, es: .24, st: big ? 'fierce' : 'big', iris: '#204060', mouth: 'none', blush: true };
  }
  CUSB[18] = hamster; CUSB[19] = hamster;
  // ---- CHENILLE MONARQUE (Chenilou), CHRYSALIDE JADE suspendue (Cocoonix)
  function bandTex() { if (TX.band) return TX.band; var c = cv(64, 256), x = c.getContext('2d'); x.fillStyle = '#f8d030'; x.fillRect(0, 0, 64, 256); [[40, 70, '#1c1620'], [70, 92, '#f8d030'], [92, 104, '#fff6d8'], [104, 124, '#1c1620'], [124, 150, '#f8d030'], [150, 160, '#fff6d8'], [160, 186, '#1c1620']].forEach(function (b) { x.fillStyle = b[2]; x.fillRect(0, b[0], 64, b[1] - b[0]); }); return (TX.band = tex(c)); }
  function caterpillar(rig, root, id, c) { var M = rig.M, BAND = toon('#ffffff', { map: bandTex(), bump: .05 }), YE = toon('#f8d030'), DK = toon('#1c1620');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var segs = [];
    for (var i = 0; i < 6; i++) { var sg = grp(bd, 0, .13 + (i === 0 ? .03 : 0), .1 - i * .13); var s = new T.Mesh(SPH(), BAND); s.rotation.x = Math.PI / 2; s.scale.set(.15 - i * .008, .1, .14 - i * .006); s.castShadow = true; outline(s, .012); sg.add(s); [-1, 1].forEach(function (k) { E(sg, DK, k * .1, -.1, .01, .025, .03, .025, .004); }); segs.push(sg); P(rig, 'seg', sg, 1, i); }
    rig.B = segs[0].children[0];
    var hd = grp(bd, 0, .3, .22); rig.head = hd; var H = E(hd, YE, 0, 0, 0, .17, .16, .15, .014); rig.H = H;
    [-1, 1].forEach(function (s) { var a = grp(hd, s * .07, .12, -.02); a.rotation.set(-.3, 0, -s * .5); tube(a, DK, [[0, 0, 0], [0, .1, -.02], [s * .04, .18, -.06], [s * .08, .2, -.04]], .014, .008, .004); P(rig, 'ear', a, s); });
    var tl = grp(segs[5], 0, .08, -.05); [-1, 1].forEach(function (s) { var a = grp(tl, s * .04, 0, 0); a.rotation.set(.7, 0, -s * .5); tube(a, DK, [[0, 0, 0], [0, .08, -.02], [s * .03, .14, -.05]], .012, .007, .004); });
    return { head: H, body: rig.B, ey: .05, gap: .4, es: .3, st: 'big', iris: '#2a1a14', mouth: 'smile', my: -.4, ms: .8 };
  }
  CUSB[15] = caterpillar;
  function chrysalis(rig, root, id, c) { var JADE = toon('#ffffff', { map: bodyTex('#58c890', '#8ee8b8', 'scale', null, false), bump: .08 }), GOLD = toon('#f8c838', { em: '#8a6010', ei: .4 }), WOOD = toon('#ffffff', { map: bodyTex('#7a5232', '#9a6a40', 'rock', null, false), bump: .4 }), SILK = toon('#f4f4f0');
    var bd = grp(root, 0, 0, 0); rig.body = bd;
    // petit perchoir en bois : socle, poteau, branche
    E(bd, WOOD, 0, .02, 0, .18, .03, .14, .01); tube(bd, WOOD, [[-.12, 0, -.05], [-.13, .4, -.06], [-.1, .78, -.04]], .03, .022, .008); tube(bd, WOOD, [[-.12, .76, -.04], [0, .8, -.03], [.14, .79, -.03]], .022, .015, .007);
    var lf = grp(bd, .12, .79, -.03); flat(lf, toon('#58b848'), 'cleaf', [[0, 0], [.1, .08, 0, .24], [-.1, .08, 0, 0]], .012, .006).rotation.z = -1.1;
    var hang = grp(bd, 0, .78, -.03); tube(hang, SILK, [[0, 0, 0], [0, -.05, 0]], .012, .01, 0); rig.hang = hang;
    var g = G('chrys', function () { var p = []; for (var i = 0; i <= 26; i++) { var t = i / 26; p.push(new T.Vector2(Math.max(.0005, Math.sin(t * Math.PI) * (.2 + .05 * Math.sin(t * Math.PI * .8)) * (t < .15 ? .7 + t * 2 : 1)), -t * .62)); } p.reverse(); var lg = new T.LatheGeometry(p, 32); lg.computeVertexNormals(); return lg; });
    var B = new T.Mesh(g, JADE); B.position.y = -.05; B.castShadow = true; hang.add(B); outline(B, .014); rig.B = B;
    var band = new T.Mesh(G('cband', function () { return new T.TorusGeometry(1, .08, 8, 32); }), GOLD); band.rotation.x = Math.PI / 2; band.scale.set(.215, .215, .215); band.position.y = -.17; hang.add(band); outline(band, .004);
    for (var d = 0; d < 10; d++) { var a = d / 10 * 6.283, yy = d % 2 ? -.47 : -.13; E(hang, GOLD, Math.sin(a) * (d % 2 ? .14 : .16), yy, Math.cos(a) * (d % 2 ? .14 : .16), .016, .016, .016, .003); }
    var Hh = E(hang, JADE, 0, -.3, 0, .245, .17, .245, 0); Hh.visible = true; Hh.material = JADE;
    P(rig, 'ear', hang, 1, 0, { long: 1 });
    return { head: Hh, body: B, ey: .35, gap: .32, es: .26, st: 'sleepy', iris: '#2a6a40', mouth: 'small', my: -.05, ms: .7 };
  }
  CUSB[16] = chrysalis;
  // ---- ROCHERS à facettes : Cailloux (petit caillou grognon), Rocard (bras-rochers, cristaux), Montagnor (montagne vivante : sommet enneigé, sapins sur le dos)
  function facetGeo(seed, det) { return G('facet' + seed + '|' + det, function () { var gg = new T.IcosahedronGeometry(1, det), p = gg.attributes.position, v = new T.Vector3(), r = mulb(seed), MAP = {}; for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var k = v.x.toFixed(3) + v.y.toFixed(3) + v.z.toFixed(3); if (!MAP[k]) MAP[k] = .86 + r() * .26; v.multiplyScalar(MAP[k]); p.setXYZ(i, v.x, v.y, v.z); } gg.computeVertexNormals(); return gg; }); }
  function rockMesh(par, mat, seed, det, x, y, z, sx, sy, sz, ow) { var m = new T.Mesh(facetGeo(seed, det), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; if (ow !== 0) outline(m, ow || .014); par.add(m); return m; }
  function rocky(rig, root, id, c) { var st = id - 20;
    var RK = toon(c[0]); RK.flatShading = true; var RK2 = toon(shade(c[0], -.08)); RK2.flatShading = true; var MOSS = toon('#6aa848'), CRY = toon('#b8f0ff', { em: '#60c8ff', ei: .45 }), SNOW = toon('#fbfdff'), PINE = toon('#3f8a4a'), TRUNK = toon('#6a4a2a');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B, H;
    if (st === 0) {
      B = rockMesh(bd, RK, 11, 1, 0, .24, 0, .27, .23, .25); rig.B = B; rig.H = B;
      var ms = rockMesh(bd, MOSS, 12, 1, .02, .42, -.02, .17, .07, .16, .008); ms.material.flatShading = true;
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .13, .05, .05); rockMesh(l, RK2, 13 + i, 0, 0, 0, .03, .08, .05, .1, .008); P(rig, 'leg', l, s, i); });
      [-1, 1].forEach(function (s) { var br = rockMesh(bd, RK2, 20 + s, 0, s * .1, .37, .19, .07, .025, .04, .006); br.rotation.z = s * .35; });
      var sp = grp(bd, -.06, .46, 0); tube(sp, toon('#4e8a3a'), [[0, 0, 0], [0, .05, 0]], .008, .006, 0); E(sp, toon('#ff6a9a'), 0, .065, 0, .025, .015, .025, .004); E(sp, toon('#ffe070'), 0, .075, .0, .01, .008, .01, 0); P(rig, 'ear', sp, 1);
      return { head: B, body: B, ey: .1, gap: .38, es: .22, st: 'fierce', iris: '#3a2a20', mouth: 'grumpy', my: -.25, ms: .8, blush: false };
    }
    var big = st === 2 ? 1.25 : 1;
    B = rockMesh(bd, RK, 31 + st, 1, 0, .4 * big, -.02, .3 * big, .32 * big, .26 * big); rig.B = B;
    if (st === 2) { var pk = new T.Mesh(G('peak', function () { var g = new T.ConeGeometry(1, 1.6, 7, 3), p = g.attributes.position, r = mulb(5); for (var i = 0; i < p.count; i++) { var y = p.getY(i); if (y < .79) { p.setX(i, p.getX(i) * (.85 + r() * .3)); p.setZ(i, p.getZ(i) * (.85 + r() * .3)); } } g.computeVertexNormals(); return g; }), RK); pk.scale.set(.3, .4, .26); pk.position.set(-.04, .78 * big, -.1); pk.rotation.z = .12; pk.castShadow = true; bd.add(pk); outline(pk, .012); var cap = new T.Mesh(G('peakc', function () { return new T.ConeGeometry(1, 1, 7, 1); }), SNOW); cap.material.flatShading = true; cap.scale.set(.13, .17, .115); cap.position.set(-.064, .78 * big + .27, -.1); cap.rotation.z = .12; bd.add(cap); outline(cap, .006);
      for (var t = 0; t < 6; t++) { var a = t * 1.05 + .3, pg = grp(bd, Math.cos(a) * .3, .62 + (t % 2) * .08, Math.sin(a) * .2 - .15); C(pg, TRUNK, .05, .012, .012, .004).rotation.x = Math.PI; cone(pg, PINE, .06, .13, 0, .04, 0, 0, 0, .005); cone(pg, PINE, .045, .1, 0, .1, 0, 0, 0, .005); } }
    else for (var q = 0; q < 4; q++) { var cr = new T.Mesh(G('crys', function () { var g = new T.OctahedronGeometry(1, 0); g.scale(.4, 1, .4); return g; }), CRY); cr.scale.setScalar(.08 + (q % 2) * .04); cr.position.set((q - 1.5) * .09, .62, -.16 - (q % 2) * .04); cr.rotation.set(-.5, 0, (q - 1.5) * .3); bd.add(cr); outline(cr, .006); }
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .32 * big, .5 * big, .02); a.rotation.set(-.2, 0, s * .45); rockMesh(a, RK2, 50 + i, 0, 0, -.05, 0, .1, .12, .1, .008); rockMesh(a, RK2, 52 + i, 0, 0, -.18, .01, .08, .09, .08, .008); rockMesh(a, RK, 54 + i, 1, 0, -.32, .02, .14 * big, .12 * big, .14 * big, .01); P(rig, 'arm', a, s, i); });
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .15 * big, .12, .02); rockMesh(l, RK2, 60 + i, 0, 0, 0, .03, .11, .11, .13, .008); P(rig, 'leg', l, s, i); });
    var hd = grp(bd, 0, .52 * big, .17 * big); rig.head = hd; H = rockMesh(hd, RK, 70 + st, 1, 0, .05, 0, .2, .17, .14, .012); rig.H = H;
    [-1, 1].forEach(function (s) { var br = rockMesh(hd, RK2, 80 + s, 0, s * .08, .15, .1, .07, .025, .04, .006); br.rotation.z = s * .3; });
    if (st === 2) rockMesh(hd, MOSS, 90, 1, 0, .17, -.02, .14, .05, .12, .006).material.flatShading = true;
    return { head: H, body: B, ey: .15, gap: .42, es: .22, st: 'fierce', iris: st === 2 ? '#40a0e0' : '#3a2a20', mouth: st === 2 ? 'fang' : 'grumpy', my: -.4, blush: false };
  }
  [20, 21, 22].forEach(function (i) { CUSB[i] = rocky; });
  // ---- outils : corps « tourné » (lathe) à côtes, corps de poisson allongé sur z
  function latheY(par, mat, key, prof, ribs, ribK, x, y, z, s, ow) { var g = G('lth' + key, function () { var p = prof.map(function (q) { return new T.Vector2(Math.max(.0005, q[0]), q[1]); }); if (p[0].y > p[p.length - 1].y) p.reverse(); var lg = new T.LatheGeometry(p, 48); if (!ribs) lg.userData.sdf = { t: 'l', p: p.map(function (q) { return [q.x, q.y]; }) }; if (ribs) { var ps = lg.attributes.position; for (var i = 0; i < ps.count; i++) { var xx = ps.getX(i), zz = ps.getZ(i), a = Math.atan2(zz, xx), k = 1 + ribK * Math.pow(Math.abs(Math.cos(a * ribs / 2)), 3) - ribK * .5; ps.setX(i, xx * k); ps.setZ(i, zz * k); } } lg.computeVertexNormals(); return lg; }); var m = new T.Mesh(g, mat); m.position.set(x || 0, y || 0, z || 0); if (s) m.scale.setScalar(s); m.castShadow = true; if (ow !== 0) outline(m, ow || .014); par.add(m); return m; }
  function spines(par, mat, n, r, h, y0, y1, seed) { var R = mulb(seed || 3); for (var i = 0; i < n; i++) { var a = R() * 6.283, y = y0 + R() * (y1 - y0), rr = r(y); var sp = cone(par, mat, .006, .045, Math.cos(a) * rr, y, Math.sin(a) * rr, 0, 0, 0); sp.lookAt(Math.cos(a) * 9, y + 2, Math.sin(a) * 9); sp.rotateX(Math.PI / 2); } }
  function flower5(par, col, x, y, z, s) { var fl = grp(par, x, y, z); for (var p = 0; p < 6; p++) { var pe = E(fl, toon(col), Math.cos(p * 1.047) * .04 * s, 0, Math.sin(p * 1.047) * .04 * s, .035 * s, .014 * s, .022 * s, .004); pe.rotation.y = -p * 1.047; } E(fl, toon('#ffd040'), 0, .008, 0, .022 * s, .016 * s, .022 * s, .003); return fl; }
  // ---- CACTUS : Cactoupi (cactus-tonneau dans un pot), Cactorro (saguaro catcheur), Nopalou / Nopalazo (raquettes de figuier de Barbarie)
  function cactusX(rig, root, id, c) { var GRN = toon('#ffffff', { map: bodyTex(c[0], shade(c[0], .08), 'stripes', shade(c[0], -.1), false), bump: .1 }), SP = toon('#fff6dc'), POT = toon('#ffffff', { map: bodyTex('#c8643a', '#e08050', 'rock', null, false), bump: .2 }), FR = toon('#e03070');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var H = null, B = null;
    if (id === 23) { latheY(bd, POT, 'pot', [[.0, 0], [.17, 0], [.2, .17], [.23, .19], [.23, .23], [.2, .23]], 0, 0); E(bd, toon('#6a4026'), 0, .225, 0, .19, .02, .19, 0);
      B = latheY(bd, GRN, 'barrel', [[0, .2], [.18, .22], [.23, .32], [.22, .46], [.15, .56], [0, .6]], 12, .12); rig.B = B;
      spines(bd, SP, 26, function (y) { return .2; }, 0, .26, .54, 7);
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .2, .38, .02); a.rotation.z = -s * 1.1; latheY(a, GRN, 'arm1', [[0, 0], [.055, .01], [.055, .12], [0, .16]], 8, .1); P(rig, 'arm', a, s, i); });
      flower5(bd, c[2], .04, .6, .02, 1.3); P(rig, 'ear', bd.children[bd.children.length - 1], 1);
      H = E(bd, GRN, 0, .42, 0, .21, .17, .21, 0); H.visible = false; rig.H = H;
      return { head: H, body: B, ey: .1, gap: .38, es: .26, st: 'cute', iris: '#2a3a20', mouth: 'smile', my: -.3 }; }
    if (id === 24) { B = latheY(bd, GRN, 'sag', [[0, 0], [.15, .02], [.18, .2], [.19, .6], [.16, .82], [0, .9]], 10, .12); rig.B = B;
      spines(bd, SP, 40, function () { return .185; }, 0, .1, .8, 11);
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .16, .48, 0); a.rotation.z = -s * 1.5; latheY(a, GRN, 'sarm', [[0, 0], [.065, .01], [.065, .14], [0, .17]], 8, .1); var up = grp(a, 0, .14, 0); up.rotation.z = s * 1.5; latheY(up, GRN, 'sarm2', [[0, 0], [.06, .01], [.06, .14], [0, .18]], 8, .1); E(up, toon(c[2]), 0, .18, 0, .07, .06, .07, .008); P(rig, 'arm', a, s, i); });
      var belt = new T.Mesh(G('lbelt', function () { return new T.TorusGeometry(1, .12, 8, 32); }), toon('#2a1a20')); belt.rotation.x = Math.PI / 2; belt.scale.set(.19, .19, .19); belt.position.y = .26; bd.add(belt); E(bd, toon('#f8c838', { em: '#6a4a00', ei: .3 }), 0, .26, .19, .07, .05, .02, .006);
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .08, .04, .06); E(l, toon('#2a1a20'), 0, 0, .03, .07, .05, .1, .007); P(rig, 'leg', l, s, i); });
      var hat = grp(bd, 0, .9, 0); E(hat, toon(c[2]), 0, 0, 0, .34, .03, .34, .008); latheY(hat, toon(c[2]), 'somb', [[0, 0], [.14, 0], [.12, .12], [.08, .2], [0, .22]], 0, 0); var bnd = new T.Mesh(G('sbnd', function () { return new T.TorusGeometry(1, .15, 6, 28); }), toon('#f8c838')); bnd.rotation.x = Math.PI / 2; bnd.scale.setScalar(.13); bnd.position.y = .04; hat.add(bnd); P(rig, 'ear', hat, 1);
      H = E(bd, GRN, 0, .68, 0, .19, .17, .19, 0); H.visible = false; rig.H = H; decal(H, [0, .1, 1], .95, .5, luchaTex(c));
      return { head: H, body: B, ey: .1, gap: .4, es: .2, st: 'fierce', iris: '#2a1a20', mouth: 'teeth', my: -.35, blush: false }; }
    // raquettes
    function pad(par, x, y, z, sx, sy, rz) { var p = E(par, GRN, x, y, z, sx, sy, sx * .32, .012); p.rotation.z = rz || 0; for (var k = 0; k < 10; k++) { var a = k * 2.4, rr = Math.sqrt((k + .5) / 10) * .8; var dt = E(p, SP, Math.cos(a) * rr, Math.sin(a) * rr, .95, .03, .03, .1, 0); } return p; }
    var big = id === 81;
    if (!big) { B = pad(bd, 0, .3, 0, .22, .28, 0); rig.B = B; [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .18, .38, 0); a.rotation.z = s * .6; pad(a, 0, .09, 0, .07, .1, 0); P(rig, 'arm', a, s, i); });
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .08, .05, .02); E(l, toon('#4a8a3a'), 0, 0, .02, .05, .04, .07, .006); P(rig, 'leg', l, s, i); });
      [-.1, 0, .1].forEach(function (x, k) { E(bd, FR, x, .58 + (k === 1 ? .03 : 0), 0, .045, .055, .04, .006); E(bd, toon('#5a9a3a'), x, .63 + (k === 1 ? .03 : 0), 0, .015, .01, .015, 0); });
      H = B; rig.H = B; return { head: B, body: B, ey: .18, gap: .38, es: .22, st: 'big', iris: '#2a3a20', mouth: 'smile', my: -.2 }; }
    B = pad(bd, 0, .42, 0, .28, .34, 0); rig.B = B;
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .26, .55, 0); a.rotation.z = s * 1.0; pad(a, 0, .14, 0, .1, .16, 0); var f = grp(a, 0, .3, 0); pad(f, 0, .06, 0, .09, .08, 0); P(rig, 'arm', a, s, i); });
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .12, .1, .02); pad(l, 0, 0, 0, .08, .1, 0); P(rig, 'leg', l, s, i); });
    var hd = grp(bd, 0, .82, 0); rig.head = hd; H = pad(hd, 0, .1, 0, .2, .16, 0); rig.H = H;
    for (var t = 0; t < 5; t++) { var a2 = (t - 2) * .35; E(hd, FR, Math.sin(a2) * .19, .25 + Math.cos(a2) * .04, 0, .045, .055, .04, .006); }
    return { head: H, body: B, ey: .1, gap: .4, es: .22, st: 'fierce', iris: '#2a1a20', mouth: 'grin', my: -.4, blush: false };
  }
  [23, 24, 80, 81].forEach(function (i) { CUSB[i] = cactusX; });
  // ---- POISSONS : Glouglou (poisson-bulle à grosses lèvres), Requinou (requin), Morbaleine (baleine contaminée), Sardinou (sardine debout sur la queue)
  function fishX(rig, root, id, c) { var SC = toon('#ffffff', { map: bodyTex(c[0], c[1], 'scale', null, true), bump: .1 }), FIN = toon(c[2]), FIN2 = toon(shade(c[0], -.12)), WH = toon('#ffffff');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B, H;
    function fin(par, key, pts, x, y, z, ry, rz, sc, mat) { var g = grp(par, x, y, z); g.rotation.set(0, ry || 0, rz || 0); var m = flat(g, mat || FIN, key, pts, .02, .008); if (sc) m.scale.setScalar(sc); return g; }
    if (id === 25) { B = E(bd, SC, 0, .32, 0, .27, .25, .27); rig.B = B; H = B; rig.H = B;
      E(bd, toon('#ff8aa8'), 0, .27, .27, .07, .05, .04, .008); E(bd, toon('#ff8aa8'), 0, .22, .265, .06, .04, .035, .008);
      var tl = fin(bd, 'gtail', [[0, 0], [-.04, .16, -.16, .2], [-.08, 0, -.16, -.2], [-.04, -.16, 0, 0]], 0, .32, -.25, Math.PI / 2); P(rig, 'tailfin', tl, 1);
      [-1, 1].forEach(function (s) { var f = fin(bd, 'gpf', [[0, 0], [.14, .02, .16, -.1], [.04, -.1, 0, 0]], s * .25, .28, .05, s * .5); f.scale.x = s; P(rig, 'fin', f, s); });
      fin(bd, 'gdf', [[-.1, 0], [-.02, .14], [.12, 0]], 0, .55, -.02, Math.PI / 2);
      for (var b = 0; b < 3; b++) { var bb = E(bd, toon('#d8f4ff', { em: '#a0e0ff', ei: .2 }), .1 + b * .05, .6 + b * .09, .15, .03 + b * .01, .03 + b * .01, .03 + b * .01, .004); P(rig, 'blink', bb, 1, b); }
      rig.fly = .4; return { head: B, body: B, ey: .3, gap: .42, es: .24, st: 'big', iris: '#203060', mouth: 'none' }; }
    if (id === 86) { // sardine debout sur sa queue, l'air bête
      B = E(bd, SC, 0, .4, 0, .11, .3, .07); rig.B = B; H = B; rig.H = B; bd.rotation.z = .08;
      var tl2 = fin(bd, 'stail', [[0, 0], [.13, -.12], [.06, 0], [.13, .1]], 0, .1, 0, 0, -Math.PI / 2, 1, FIN); tl2.position.y = .12; P(rig, 'tailfin', tl2, 1);
      [-1, 1].forEach(function (s) { var f = fin(bd, 'spf', [[0, 0], [.1, .03, .12, -.06], [.03, -.06, 0, 0]], s * .1, .38, .02, s * .3); f.scale.x = s; P(rig, 'fin', f, s); });
      E(bd, toon('#d8a040'), 0, .65, .045, .05, .025, .03, .005);
      rig.hop = .8; return { head: B, body: B, ey: .55, gap: .45, es: .34, st: 'dot', iris: '#1a1018', mouth: 'small', my: .35, ms: .7, blush: false }; }
    var whale = id === 73;
    B = latheY(bd, SC, whale ? 'whale' : 'shark', whale ? [[0, -.5], [.18, -.42], [.3, -.15], [.32, .1], [.24, .35], [.1, .48], [0, .52]] : [[0, -.5], [.1, -.4], [.2, -.1], [.22, .1], [.17, .3], [.07, .45], [0, .5]], 0, 0); B.rotation.x = -Math.PI / 2; B.position.y = .32; rig.B = B;
    B.material = SC;
    var tl3 = grp(bd, 0, .32, whale ? -.5 : -.48); var tf = flat(tl3, FIN2, whale ? 'wtail' : 'shtail', whale ? [[0, 0], [-.3, .1, -.4, .02], [-.2, 0, 0, 0], [.2, 0, .4, .02], [.3, .1, 0, 0]] : [[0, 0], [-.05, .2, -.08, .3], [.04, .1, .08, 0], [.04, -.08, -.06, -.16], [-.02, -.06, 0, 0]], .025, .008); if (!whale) { tf.rotation.y = Math.PI / 2; tf.scale.setScalar(.75); } else tf.rotation.x = Math.PI / 2; P(rig, 'tailfin', tl3, 1);
    if (!whale) { fin(bd, 'shd', [[-.12, 0], [.02, .24, .08, .02], [.1, 0]], 0, .52, -.02, Math.PI / 2, 0, 1, FIN2); [-1, 1].forEach(function (s) { var f = fin(bd, 'shp', [[0, 0], [.18, -.1, .22, -.18], [.05, -.04, 0, 0]], s * .17, .22, .1, s * .4); f.scale.x = s; P(rig, 'fin', f, s); for (var g = 0; g < 3; g++) { var gl = tube(bd, toon('#1a2a40'), [[s * .2, .36 - g * .02, .18 - g * .04], [s * .21, .3 - g * .02, .17 - g * .04]], .006, .006, 0); } });
      E(bd, toon('#c8d8e8'), 0, .24, .1, .16, .09, .34, 0); }
    else { E(bd, toon('#506080'), 0, .2, .05, .26, .12, .42, 0); for (var gr = 0; gr < 5; gr++) tube(bd, toon('#2a3448'), [[-.15 + gr * .075, .1, .35], [-.15 + gr * .075, .1, -.2]], .006, .006, 0);
      [-1, 1].forEach(function (s) { var f = fin(bd, 'wpf', [[0, 0], [.25, -.08, .3, -.2], [.06, -.06, 0, 0]], s * .28, .2, .1, s * .5, 0, 1, FIN2); f.scale.x = s; P(rig, 'fin', f, s); });
      for (var bn = 0; bn < 7; bn++) { var a = bn * .9; E(bd, toon('#d8d0b8'), Math.cos(a) * .22, .45 + Math.sin(bn) * .05, -.1 + Math.sin(a) * .2, .025, .02, .025, .004); }
      var sp = grp(bd, 0, .62, .1); for (var m = 0; m < 4; m++) { var mm = E(sp, toon(c[2], { em: c[2], ei: .8 }), (m - 1.5) * .03, m * .05, 0, .035, .035, .035, 0); P(rig, 'blink', mm, 1, m); } }
    var Hh = E(bd, SC, 0, .34, whale ? .32 : .3, whale ? .24 : .16, whale ? .2 : .14, .14, 0); Hh.visible = false;
    rig.fly = .5; return { head: Hh, body: B, ey: .2, gap: whale ? .6 : .7, es: whale ? .22 : .2, st: whale ? 'sleepy' : 'fierce', iris: whale ? c[2] : '#202838', mouth: 'teeth', my: -.3, ms: whale ? 1.6 : 1.2, blush: false };
  }
  [25, 26, 73, 86].forEach(function (i) { CUSB[i] = fishX; });
  // ---- GLACE : Flocon (boule de neige à pics de glace, cache-oreilles), Yetiz (yéti à grosses mains et cornes)
  function iceX(rig, root, id, c) { var SNOW = toon('#ffffff', { map: bodyTex('#eaf6ff', '#ffffff', 'fur', null, false), bump: .15 }), ICE = toon('#bfeaff', { em: '#70c8ff', ei: .35 }), BLU = toon(c[2]);
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B, H;
    if (id === 27) { B = E(bd, SNOW, 0, .27, 0, .27, .25, .26); rig.B = B; H = B; rig.H = B;
      for (var k = 0; k < 9; k++) { var a = k * .7 - 2.8, cr = new T.Mesh(G('crys', function () { var g = new T.OctahedronGeometry(1, 0); g.scale(.4, 1, .4); return g; }), ICE); cr.scale.setScalar(.07 + (k % 3) * .02); cr.position.set(Math.sin(a) * .2, .44 + Math.cos(a) * .06, Math.cos(a) * .1 - .08); cr.rotation.set(-.3, 0, -Math.sin(a) * .8); bd.add(cr); outline(cr, .005); }
      var mf = new T.Mesh(G('muffb', function () { return new T.TorusGeometry(1, .08, 8, 28, Math.PI); }), BLU); mf.scale.setScalar(.28); mf.position.y = .3; bd.add(mf); [-1, 1].forEach(function (s) { E(bd, toon('#ffffff', { map: bodyTex('#ffffff', '#ffffff', 'fur', null, false) }), s * .27, .3, 0, .07, .08, .07, .008); });
      [-1, 1].forEach(function (s, i) { var a2 = grp(bd, s * .25, .2, .05); E(a2, SNOW, 0, -.04, 0, .06, .08, .06, .008); P(rig, 'arm', a2, s, i); var l = grp(bd, s * .1, .04, .06); E(l, SNOW, 0, 0, 0, .07, .05, .08, .008); P(rig, 'leg', l, s, i); });
      E(bd, toon('#ff9a40'), 0, .25, .26, .025, .025, .05, .004);
      rig.hop = .5; return { head: B, body: B, ey: .15, gap: .4, es: .24, st: 'cute', iris: '#3a70b0', mouth: 'small', my: -.3 }; }
    var FUR = toon('#ffffff', { map: bodyTex(c[0], c[1], 'fur', null, false), bump: .2 }), SKN = toon(c[1]), HRN = toon('#e8dcc0');
    B = E(bd, FUR, 0, .45, 0, .28, .32, .24); rig.B = B; E(bd, SKN, 0, .42, .14, .17, .2, .12, 0); bd.rotation.x = .08;
    for (var t = 0; t < 16; t++) { var a3 = t / 16 * 6.283; var tf = grp(bd, Math.cos(a3) * .26, .68 + Math.sin(t * 1.7) * .03, Math.sin(a3) * .22); tf.rotation.set(Math.sin(a3) * .8, 0, -Math.cos(a3) * .8); horn(tf, FUR, 0, 0, 0, .1, .035, 1, 1, .005).rotation.z = 0; }
    [-1, 1].forEach(function (s, i) { var a4 = grp(bd, s * .3, .6, 0); a4.rotation.set(-.2, 0, s * .4); C(a4, FUR, .28, .08, .07, .01); var hn = E(a4, SKN, 0, -.33, .02, .11, .1, .1, .01); for (var f = -1; f <= 1; f++) E(hn, SKN, f * .35, -.6, .5, .3, .35, .3, .005); P(rig, 'arm', a4, s, i); });
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .14, .2, 0); C(l, FUR, .1, .09, .08, .01); E(l, SKN, 0, -.14, .05, .1, .05, .14, .008); P(rig, 'leg', l, s, i); });
    var hd = grp(bd, 0, .78, .06); rig.head = hd; H = E(hd, FUR, 0, .05, 0, .2, .18, .18); rig.H = H; E(hd, SKN, 0, .0, .1, .14, .12, .1, .006);
    [-1, 1].forEach(function (s) { horn(hd, HRN, s * .14, .16, -.02, .18, .035, s, 1.5); });
    return { head: H, body: B, ey: .05, gap: .42, es: .2, st: 'fierce', iris: '#3a70b0', mouth: 'fang', my: -.45, blush: false };
  }
  CUSB[27] = iceX; CUSB[28] = iceX;
  // ---- FANTÔMES : corps en goutte qui finit en queue de fumée enroulée, à moitié transparent
  function ghostX(rig, root, id, c) { var GH = toon(c[0], { em: c[1], ei: .25 }); GH.transparent = true; GH.opacity = .9; var ACC = toon(c[2]);
    var bd = grp(root, 0, .15, 0); rig.body = bd;
    var B = latheY(bd, GH, 'ghostb2', (function () { var p = []; for (var i = 0; i <= 28; i++) { var t = i / 28; p.push([.27 * Math.pow(Math.sin(Math.PI * Math.pow(t, .75)), .55) * (t < .5 ? .25 + t * 1.5 : 1), -.04 + t * .66]); } return p; })(), 0, 0); rig.B = B; B.material = GH;
    var tl = grp(bd, 0, .02, -.02); rig.tail = chain(rig, tl, 5, .05, .045, .012, GH, 'tail', [2.4, 0, .4], .008);
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .25, .35, .03); a.rotation.z = s * 1.1; C(a, GH, .14, .045, .03, .008); P(rig, 'arm', a, s, i); });
    var H = E(bd, GH, 0, .42, 0, .272, .2, .272, 0); H.visible = false; rig.H = H;
    if (id === 29) { [-1, 1].forEach(function (s) { var e = grp(bd, s * .13, .56, -.02); e.rotation.z = -s * .35; cone(e, GH, .07, .13, 0, 0, 0); cone(e, toon('#ffb0d0'), .04, .08, 0, .01, .02, 0, 0, 0); P(rig, 'ear', e, s); }); whiskG(bd, .08, .36, .23, .14, .02, 2); }
    if (id === 30) { var th = grp(bd, 0, .6, -.02); th.rotation.z = .2; E(th, toon('#1a1420'), 0, 0, 0, .22, .02, .22, .008); var tc = new T.Mesh(G('tophat', function () { return new T.CylinderGeometry(.5, .48, 1, 20); }), toon('#1a1420')); tc.scale.set(.24, .22, .24); tc.position.y = .11; th.add(tc); outline(tc, .008); var rb = new T.Mesh(G('hrib', function () { return new T.CylinderGeometry(.5, .5, 1, 20, 1, true); }), ACC); rb.scale.set(.25, .05, .25); rb.position.y = .03; th.add(rb); P(rig, 'ear', th, 1);
      var bt = grp(bd, 0, .4, .2); E(bt, ACC, -.04, 0, 0, .04, .03, .02, .004); E(bt, ACC, .04, 0, 0, .04, .03, .02, .004); E(bt, ACC, 0, 0, .01, .02, .02, .02, 0); }
    if (id === 69) { for (var m = 0; m < 7; m++) { var bb = E(bd, toon(c[2], { em: c[2], ei: .8 }), Math.cos(m) * .3, .2 + m * .07, Math.sin(m * 2) * .2, .03, .03, .03, 0); P(rig, 'blink', bb, 1, m); } decal(B, [0, .3, 1], .5, .5, toxTex()); }
    if (id === 79) { decal(H, [0, .05, 1], .7, .75, skullTex()); var cr = grp(bd, 0, .6, -.03); ['#ff4fa8', '#ffd040', '#ff8a30', '#b070f0', '#ff4fa8'].forEach(function (cc, k) { var a2 = (k - 2) * .5; flower5(cr, cc, Math.sin(a2) * .17, Math.cos(a2) * .02, Math.cos(a2) * .03 - .02, 1.2).rotation.x = -.4; }); P(rig, 'ear', cr, 1); }
    rig.fly = 1; return { head: H, body: B, ey: .1, gap: .38, es: .26, st: id === 30 ? 'fierce' : id === 79 ? 'cute' : 'big', iris: id === 79 ? '#ff4fa8' : c[2], mouth: id === 30 ? 'grin' : id === 79 ? 'none' : 'smile', my: -.4, blush: id !== 69 };
  }
  [29, 30, 69, 79].forEach(function (i) { CUSB[i] = ghostX; });
  // ---- FÉES : Lutinou (lutin à bonnet pointu, ailes de libellule), Féerix (fée à couronne, longs cheveux, baguette)
  function fairyX(rig, root, id, c) { var big = id === 32, SK = toon('#ffe0e8'), DR = toon(c[0]), DR2 = toon(c[1]), GOLD = toon('#f8c838', { em: '#6a4a00', ei: .3 }), HAIR = toon(big ? '#ffe070' : '#ff9ac8'), WG = toon('#e8f6ff', { em: '#c0e8ff', ei: .3 }); WG.transparent = true; WG.opacity = .75;
    var bd = grp(root, 0, 0, 0); rig.body = bd; var s0 = big ? 1.15 : 1;
    var B = latheY(bd, DR, big ? 'dress2' : 'dress1', [[0, .12], [.2 * s0, .13], [.16 * s0, .25], [.1, .4], [.08, .46], [0, .48]], 8, .08); rig.B = B;
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .05, .14, 0); C(l, SK, .09, .025, .022, .006); E(l, DR2, 0, -.1, .02, .035, .025, .05, .005); P(rig, 'leg', l, s, i); });
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .09, .43, 0); a.rotation.z = s * .5; C(a, SK, .14, .022, .02, .006); var h = E(a, SK, 0, -.16, 0, .025, .025, .025, .004); rig.hands.push(h); P(rig, 'arm', a, s, i); });
    [-1, 1].forEach(function (s) { [0, 1].forEach(function (k) { var w = grp(bd, s * .04, .42 - k * .06, -.06); w.rotation.set(0, -s * .4, s * (k ? -.3 : .35)); var m = flat(w, WG, 'drag' + k, [[0, 0], [.12, .08 - k * .04, .34 - k * .08, .04], [.18, -.04, 0, 0]], .006, .004); m.scale.x = s; P(rig, 'wing', w, s, k, { kind: 'fairy' }); }); });
    var hd = grp(bd, 0, .5, 0); rig.head = hd; var H = E(hd, SK, 0, .14, 0, .17, .16, .16); rig.H = H;
    var hr = new T.Mesh(G('fhair', function () { return new T.SphereGeometry(1, 28, 16, 0, 6.283, 0, 1.75); }), HAIR); hr.scale.set(.185, .18, .18); hr.position.set(0, .15, -.02); hr.rotation.x = -.5; hd.add(hr); outline(hr, .006);
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .16, .15, 0); e.rotation.z = -s * 1.1; cone(e, SK, .03, .1, 0, 0, 0, 0, 0, .004); });
    if (!big) { var ht = grp(hd, 0, .26, -.02); ht.rotation.x = -.3; var cn = new T.Mesh(G('lhat', function () { var p = []; for (var i = 0; i <= 12; i++) { var t = i / 12; p.push(new T.Vector2(Math.max(.001, (1 - t) * .19), t * .34)); } var g = new T.LatheGeometry(p, 24), ps = g.attributes.position; for (var j = 0; j < ps.count; j++) { var y = ps.getY(j); ps.setZ(j, ps.getZ(j) - y * y * 1.6); } g.computeVertexNormals(); return g; }), toon(c[2])); ht.add(cn); outline(cn, .006); E(ht, toon('#ffffff'), 0, .3, -.18, .035, .035, .035, .004); P(rig, 'ear', ht, 1); }
    else { var cw = grp(hd, 0, .3, 0); for (var k = 0; k < 5; k++) { var a = k / 5 * 6.283; cone(cw, GOLD, .022, .07, Math.cos(a) * .08, 0, Math.sin(a) * .08, 0, 0, .004); } var rg = new T.Mesh(G('crr', function () { return new T.TorusGeometry(1, .15, 6, 24); }), GOLD); rg.rotation.x = Math.PI / 2; rg.scale.setScalar(.085); cw.add(rg); E(cw, toon('#ff4fa8', { em: '#ff2080', ei: .6 }), 0, .03, .085, .02, .02, .02, 0);
      for (var q = 0; q < 6; q++) { var lk = grp(hd, (q - 2.5) * .06, .1, -.12); lk.rotation.x = .3; tube(lk, HAIR, [[0, 0, 0], [0, -.15, -.04], [.02, -.3, -.02]], .03, .015, .004); }
      var wd = grp(rig.hands[1], 0, 0, 0); tube(wd, toon('#ffffff'), [[0, 0, 0], [0, -.18, .02]], .008, .006, .003); var st = flat(wd, GOLD, 'star', (function () { var p = []; for (var i = 0; i < 10; i++) { var r = i % 2 ? .025 : .06, a = i / 10 * 6.283 + Math.PI / 2; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; })(), .015, .004); st.position.y = -.22; st.rotation.x = Math.PI; }
    rig.fly = 1; return { head: H, body: B, ey: .05, gap: .38, es: .26, st: 'cute', iris: big ? '#c070f0' : '#40a070', mouth: 'smile', my: -.4 };
  }
  CUSB[31] = fairyX; CUSB[32] = fairyX;
  // ---- KANGOUROUS BOXEURS : Boxeroo (jeune, gants rouges, petit dans la poche), Champiboxe (champion, ceinture dorée, bandeau)
  function kangaroo(rig, root, id, c) { var champ = id === 34, FUR = toon('#ffffff', { map: bodyTex(c[0], c[1], 'furstripes', 'rgba(60,30,10,.45)', true), bump: .15 }), BEL = toon(c[1]), GL = toon(champ ? '#e02a2a' : c[2]), WH = toon('#ffffff');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var k = champ ? 1.12 : 1;
    var B = E(bd, FUR, 0, .42 * k, -.02, .2 * k, .26 * k, .19 * k); rig.B = B; bd.rotation.x = -.1;
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .12, .26, -.02); E(th, FUR, 0, 0, 0, .1, .14, .14, .01); var sh = grp(th, 0, -.1, .06); sh.rotation.x = .5; C(sh, FUR, .12, .045, .04, .008); var ft = E(sh, FUR, 0, -.14, .07, .05, .035, .14, .008); P(rig, 'leg', th, s, i); });
    var tl = grp(bd, 0, .22, -.18); rig.tail = chain(rig, tl, 5, .08, .07, .025, FUR, 'tail', [2.0, 0, 0], .01);
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .18 * k, .55 * k, .08); a.rotation.set(-1.0, 0, s * .2); C(a, FUR, .14, .04, .035, .008); var g = E(a, GL, 0, -.17, .02, .085, .09, .09, .01); E(g, WH, 0, .7, 0, .9, .25, .9, 0); rig.hands.push(g); P(rig, 'arm', a, s, i); });
    var hd = grp(bd, 0, .72 * k, .05); rig.head = hd; var H = E(hd, FUR, 0, .1, 0, .17, .16, .16); rig.H = H;
    E(hd, BEL, 0, .04, .14, .09, .07, .1, .006); E(hd, toon('#2a1a20'), 0, .08, .24, .03, .02, .02, .004);
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .09, .24, -.02); e.rotation.z = -s * .25; var o = E(e, FUR, 0, .1, 0, .045, .12, .025, .008); E(e, toon('#f0b0a0'), 0, .1, .012, .03, .09, .01, 0); P(rig, 'ear', e, s, 0, { long: 1 }); });
    if (!champ) { var po = E(bd, BEL, 0, .32, .15, .13, .08, .06, .008); var jo = grp(bd, 0, .38, .17); E(jo, FUR, 0, .02, 0, .045, .04, .04, .006); [-1, 1].forEach(function (s) { E(jo, FUR, s * .025, .06, -.01, .012, .03, .008, .003); }); P(rig, 'ear', jo, 1); }
    else { var bt = new T.Mesh(G('cbelt', function () { return new T.TorusGeometry(1, .14, 8, 32); }), toon('#2a1a20')); bt.rotation.x = Math.PI / 2; bt.scale.set(.205, .195, .2); bt.position.y = .36; bd.add(bt); var pl = E(bd, toon('#f8c838', { em: '#6a4a00', ei: .35 }), 0, .36, .2, .1, .07, .025, .006); E(pl, toon('#ff4fa8', { em: '#ff2080', ei: .5 }), 0, 0, .9, .3, .3, .2, 0);
      var hb = new T.Mesh(G('hband', function () { return new T.TorusGeometry(1, .14, 8, 28); }), toon(c[2])); hb.rotation.x = Math.PI / 2 - .15; hb.scale.set(.17, .165, .17); hb.position.y = .17; hd.add(hb); [-1, 1].forEach(function (s) { var tt = grp(hd, s * .03, .17, -.16); tt.rotation.set(.9, 0, s * .4); C(tt, toon(c[2]), .1, .02, .01, .004); P(rig, 'ear', tt, s, 1, { long: 1 }); });
      E(bd, toon('#1a1a2a'), 0, .28, 0, .2, .07, .19, 0); }
    return { head: H, body: B, ey: .12, gap: .4, es: .22, st: champ ? 'fierce' : 'big', iris: '#3a2a20', mouth: champ ? 'grin' : 'smile', my: -.5, blush: !champ };
  }
  CUSB[33] = kangaroo; CUSB[34] = kangaroo;
  // ---- aile de chauve-souris / dragon : doigts osseux + membrane
  function batWing(rig, bd, x, y, z, sc, BONE, MEM) { [-1, 1].forEach(function (s) { var w = grp(bd, s * x, y, z); w.rotation.set(0, -s * .5, s * .25); var inr = grp(w, 0, 0, 0); inr.scale.set(s * sc, sc, sc);
      var m = flat(inr, MEM, 'batm', [[0, 0], [.18, .3], [.32, .42], [.5, .5], [.42, .26, .52, .14], [.34, .1, .34, -.02], [.2, -.02, .02, -.08]], .012, .006); m.material = MEM;
      [[.18, .3], [.32, .42], [.5, .5]].forEach(function (q) { tube(inr, BONE, [[0, 0, .01], [q[0] * .5, q[1] * .55 + .02, .015], [q[0], q[1], .01]], .018, .008, .004); });
      cone(inr, BONE, .015, .05, .5, .5, .01, 0, -.6, .003); P(rig, 'wing', w, s, 0, { kind: 'bat' }); }); }
  function dragonX(rig, root, id, c) { var st = id === 37 ? 0 : id === 38 ? 1 : 2, tox = id === 72;
    var SC = toon('#ffffff', { map: bodyTex(c[0], c[1], 'fur', null, true), bump: .05 }), BEL = toon(c[1]), HRN = toon(tox ? '#6a6a5a' : '#f4ecd0'), ACC = toon(c[2]), PL = toon(tox ? c[1] : shade(c[0], -.15));
    var bd = grp(root, 0, 0, 0); rig.body = bd; var k = [.9, 1, 1.15][st] * (tox ? 1.1 : 1), B, H;
    var up = st === 2 || tox; // les grands sont debout
    if (!up) { B = E(bd, SC, 0, .3 * k, -.02, .22 * k, .21 * k, .26 * k); rig.B = B;
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .13 * k, .2 * k, q[1] * .14 * k); C(l, SC, .12 * k, .055, .05, .01); pawG(l, BEL, -.15 * k, .02, .9, { claw: HRN }); P(rig, 'leg', l, q[0], i); });
      var hd = grp(bd, 0, .45 * k, .2 * k); rig.head = hd; H = E(hd, SC, 0, .1, 0, .22, .2, .2); rig.H = H; }
    else { B = E(bd, SC, 0, .48 * k, 0, .24 * k, .3 * k, .22 * k); rig.B = B; E(bd, BEL, 0, .45 * k, .12, .17 * k, .24 * k, .12, 0);
      for (var r = 0; r < 4; r++) tube(bd, toon(shade(c[1], -.12)), [[-.13 * k, .32 * k + r * .08 * k, .17 * k], [0, .3 * k + r * .08 * k, .2 * k], [.13 * k, .32 * k + r * .08 * k, .17 * k]], .006, .006, 0);
      [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .15 * k, .3 * k, 0); E(th, SC, 0, 0, 0, .11 * k, .14 * k, .13 * k, .01); var sh = grp(th, 0, -.12 * k, .03); C(sh, SC, .12 * k, .06, .05, .008); pawG(sh, SC, -.16 * k, .04, 1.3, { claw: HRN }); P(rig, 'leg', th, s, i); });
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .23 * k, .62 * k, .06); a.rotation.set(-.6, 0, s * .4); C(a, SC, .18 * k, .05, .04, .008); var hn = E(a, SC, 0, -.22 * k, 0, .05, .05, .05, .006); for (var f = -1; f <= 1; f++) cone(hn, HRN, .3, .9, f * .5, -.5, .4, 2.5, 0, .002).scale.setScalar(.06); P(rig, 'arm', a, s, i); });
      var hd = grp(bd, 0, .84 * k, .06); rig.head = hd; H = E(hd, SC, 0, .08, 0, .2, .18, .19); rig.H = H; }
    // museau, narines, cornes
    var sn = E(hd, SC, 0, .03, .17, .13, .1, .12, .008); [-1, 1].forEach(function (s) { E(hd, toon('#2a1a20'), s * .04, .07, .28, .012, .008, .008, 0); });
    if (st === 0 && !tox) { var shl = new T.Mesh(G('eggs', function () { var g = new T.SphereGeometry(1, 24, 10, 0, 6.283, 0, 1.25), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var y = p.getY(i); if (y < .4) { var a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, Math.max(y, .32 + .12 * Math.abs(Math.sin(a * 4)))); } } g.computeVertexNormals(); return g; }), toon('#fff8e8')); shl.scale.set(.23, .2, .22); shl.position.set(0, .13, -.02); shl.rotation.z = .2; hd.add(shl); outline(shl, .006); for (var d = 0; d < 5; d++) E(hd, toon('#7088e8'), Math.cos(d * 1.3) * .14, .27 + (d % 2) * .03, Math.sin(d * 1.3) * .12 - .02, .025, .02, .025, 0); }
    else [-1, 1].forEach(function (s) { horn(hd, HRN, s * .11, .2, -.06, [.14, .16, .24][st], .03, s, 1.4); if (st === 2 || tox) horn(hd, HRN, s * .16, .12, -.08, .1, .02, s, .8); });
    // plaques du dos + queue
    var np = [3, 5, 7][st] + (tox ? 1 : 0); for (var q = 0; q < np; q++) { var pg = grp(bd, 0, (up ? .78 - q * .08 : .5 - q * .015) * k, (up ? -.2 : .12 - q * .07) * k); pg.rotation.x = up ? -.6 - q * .1 : -.2 - q * .15; flat(pg, PL, 'dplate', [[-.05, 0], [0, .09], [.05, 0]], .02, .005).rotation.y = Math.PI / 2; }
    var tl = grp(bd, 0, (up ? .3 : .28) * k, (up ? -.18 : -.25) * k); rig.tail = chain(rig, tl, up ? 7 : 5, (up ? .1 : .07) * k, .08 * k, .025, SC, 'tail', [up ? 2.0 : 2.3, 0, 0], .01);
    var tp = grp(rig.tail[rig.tail.length - 1], 0, -.07, 0); if (st === 2 && !tox) flame(rig, tp, .14, c); else flat(tp, PL, 'ttip', [[0, 0], [.06, -.06], [0, -.14], [-.06, -.06]], .02, .005);
    if (st >= 1 || tox) batWing(rig, bd, (up ? .16 : .14) * k, (up ? .72 : .45) * k, -.06, [0, .55, .95][st] + (tox ? .9 : 0), HRN, toon(tox ? '#5a6a40' : c[2] === '#f8f8f8' ? shade(c[0], .15) : c[2]));
    if (tox) { for (var v = 0; v < 3; v++) { var ch = grp(bd, (v - 1) * .1, .66 * k, -.22 * k); C(ch, toon('#4a4040'), .12, .04, .045, .006).rotation.x = Math.PI; for (var sm = 0; sm < 3; sm++) { var pf = E(ch, toon(c[2], { em: c[2], ei: .5 }), 0, .16 + sm * .07, 0, .04 + sm * .015, .04 + sm * .015, .04 + sm * .015, 0); P(rig, 'blink', pf, 1, sm + v); } } flame(rig, grp(hd, 0, .05, .3), .07, c); }
    return { head: H, body: B, ey: .22, gap: .4, es: st === 0 ? .26 : .21, st: st === 0 ? 'big' : 'fierce', iris: tox ? c[2] : st === 2 ? '#f0a020' : '#203060', mouth: st === 0 ? 'smile' : 'fang', my: -.25, blush: st === 0 };
  }
  [37, 38, 39, 72].forEach(function (i) { CUSB[i] = dragonX; });
  // ---- CHAMPIGNONS : Champichou, Champimage (roi à cape et sceptre), Nécrofleur (fleur fanée qui brille)
  function mushX(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd; var GOLD = toon('#f8c838', { em: '#6a4a00', ei: .3 });
    if (id === 74) { var STEM = toon('#3a4a30'), PET = toon(c[0]), GL = toon(c[2], { em: c[2], ei: .9 });
      var st = tube(bd, STEM, [[0, 0, 0], [.03, .2, 0], [-.02, .4, .02], [0, .55, .05]], .05, .035, .008);
      [-1, 1].forEach(function (s, i) { var lf = grp(bd, s * .03, .2, 0); lf.rotation.set(0, 0, s * 1.1); flat(lf, toon('#4a5a38'), 'nleaf', [[0, 0], [.12, .06, .26, 0], [.12, -.04, 0, 0]], .012, .006).scale.x = s; P(rig, 'arm', lf, s, i); });
      [-1, 1].forEach(function (s) { tube(bd, STEM, [[0, .02, 0], [s * .1, 0, .06], [s * .18, -.01, .02]], .025, .01, .005); });
      var hd = grp(bd, 0, .6, .06); rig.head = hd; var H = E(hd, toon('#d8d0b0'), 0, 0, 0, .16, .14, .1, .01); rig.H = H;
      for (var p = 0; p < 8; p++) { var a = p / 8 * 6.283, pg = grp(hd, Math.cos(a) * .12, Math.sin(a) * .11, -.04); pg.rotation.set(.3 + (p % 3) * .2, 0, a - Math.PI / 2); flat(pg, PET, 'npet', [[0, 0], [.08, .1, .02, .22], [-.08, .1, 0, 0]], .01, .006).rotation.x = -.4 - (p % 2) * .5; }
      for (var g = 0; g < 6; g++) { var gg = E(bd, GL, Math.cos(g) * .2, .3 + g * .07, Math.sin(g * 2) * .15, .02, .02, .02, 0); P(rig, 'blink', gg, 1, g); }
      decal(H, [0, -.4, 1], .4, .3, toxTex());
      return { head: H, body: H, ey: .1, gap: .38, es: .26, st: 'sleepy', iris: c[2], mouth: 'teeth', my: -.4, blush: false }; }
    var king = id === 41, k = king ? 1.15 : 1;
    var STM = toon('#ffffff', { map: bodyTex(c[1], '#ffffff', 'fur', null, false), bump: .1 });
    var B = latheY(bd, STM, 'mstem2', [[0, 0], [.14, .01], [.17, .12], [.15, .3], [.11, .4], [0, .42]], 0, 0, 0, 0, 0, k); rig.B = B;
    var cap = new T.Mesh(G('mcap2', function () { var p = []; for (var i = 0; i <= 20; i++) { var t = i / 20, a = t * Math.PI * .55; p.push(new T.Vector2(Math.max(.0005, Math.sin(a) * 1 + (t > .9 ? (t - .9) * 1.5 : 0)), Math.cos(a) * .75 - (t > .85 ? (t - .85) * 1.2 : 0))); } p.reverse(); var g = new T.LatheGeometry(p, 40); g.computeVertexNormals(); return g; }), toon('#ffffff', { map: capSpots(c) })); cap.scale.set(.29 * k, .27 * k, .29 * k); cap.position.y = .4 * k; cap.castShadow = true; bd.add(cap); outline(cap, .014); P(rig, 'cap', cap, 1);
    var gill = new T.Mesh(G('mgill', function () { return new T.RingGeometry(.12, 1, 40, 1); }), toon(shade(c[1], -.08))); gill.material.side = T.DoubleSide; gill.rotation.x = Math.PI / 2; gill.scale.setScalar(.28 * k); gill.position.y = .385 * k; bd.add(gill);
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .07, .03, .03); E(l, STM, 0, 0, .02, .06, .04, .08, .007); P(rig, 'leg', l, s, i); var a = grp(bd, s * .13 * k, .2 * k, .02); a.rotation.z = s * .7; C(a, STM, .1, .03, .025, .006); E(a, STM, 0, -.12, 0, .035, .035, .035, .005); rig.hands.push(a); P(rig, 'arm', a, s, i); });
    var H = E(bd, STM, 0, .2 * k, 0, .165 * k, .14 * k, .165 * k, 0); H.visible = false; rig.H = H;
    if (king) { var cw = grp(bd, 0, .66 * k, 0); for (var q = 0; q < 6; q++) { var a2 = q / 6 * 6.283; cone(cw, GOLD, .03, .1, Math.cos(a2) * .1, 0, Math.sin(a2) * .1, 0, 0, .004); } var rg = new T.Mesh(G('crr', function () { return new T.TorusGeometry(1, .15, 6, 24); }), GOLD); rg.rotation.x = Math.PI / 2; rg.scale.setScalar(.105); cw.add(rg); P(rig, 'ear', cw, 1);
      var cape = new T.Mesh(G('kcape', function () { return new T.CylinderGeometry(.14, .26, .32, 24, 1, true, Math.PI * .6, Math.PI * .8); }), toon('#c02040')); cape.material.side = T.DoubleSide; cape.position.set(0, .14, -.01); bd.add(cape); var trim = new T.Mesh(G('ktrim', function () { return new T.TorusGeometry(1, .2, 6, 24); }), toon('#ffffff')); trim.rotation.x = Math.PI / 2; trim.scale.setScalar(.15); trim.position.y = .3; bd.add(trim);
      var sc = grp(rig.hands[1], 0, -.12, 0); tube(sc, GOLD, [[0, -.12, 0], [0, .22, 0]], .012, .012, .004); E(sc, toon('#ff4fa8', { em: '#ff2080', ei: .6 }), 0, .25, 0, .04, .04, .04, .005); }
    return { head: H, body: B, ey: .05, gap: .38, es: .3, st: king ? 'fierce' : 'cute', iris: king ? '#6a2080' : '#3a2020', mouth: 'smile', my: -.4 };
  }
  [40, 41, 74].forEach(function (i) { CUSB[i] = mushX; });
  // ---- FEU : Braisou (braise vivante, fissures qui brillent, couronne de flammes), Volcanos (golem volcan : cratère de lave + fumée)
  function crackTex(col) { var key = 'crk' + col; if (TX[key]) return TX[key]; var c = cv(256, 128), x = c.getContext('2d'), r = mulb(9); x.fillStyle = '#2a1a1a'; x.fillRect(0, 0, 256, 128); x.strokeStyle = col; x.lineWidth = 3; x.shadowColor = col; x.shadowBlur = 8; for (var i = 0; i < 22; i++) { var px = r() * 256, py = r() * 128; x.beginPath(); x.moveTo(px, py); for (var j = 0; j < 5; j++) { px += (r() - .5) * 30; py += (r() - .5) * 24; x.lineTo(px, py); } x.stroke(); } return (TX[key] = tex(c)); }
  function fireX(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd;
    var COAL = toon('#ffffff', { map: crackTex('#ffb040'), em: '#ff6a10', ei: .35 }); COAL.emissiveMap = COAL.map;
    if (id === 42) { var B = rockMesh(bd, COAL, 101, 2, 0, .26, 0, .25, .24, .24, .014); rig.B = B; rig.H = B; rig.hop = .5;
      for (var f = 0; f < 5; f++) { var fg = grp(bd, (f - 2) * .07, .42 - Math.abs(f - 2) * .03, -.02); fg.rotation.z = (2 - f) * .25; flame(rig, fg, .12 + (f === 2 ? .06 : 0), c); }
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .24, .25, .03); E(a, COAL, 0, -.03, 0, .055, .065, .055, .008); P(rig, 'arm', a, s, i); });
      for (var e = 0; e < 6; e++) { var em2 = E(bd, toon('#ffd040', { em: '#ff8a20', ei: 1 }), Math.cos(e) * .3, .3 + e * .06, Math.sin(e * 2) * .2, .012, .012, .012, 0); P(rig, 'blink', em2, 1, e); }
      return { head: B, body: B, ey: .1, gap: .4, es: .26, st: 'big', iris: '#ffb020', mouth: 'grin', my: -.35, blush: false }; }
    var RK = toon('#ffffff', { map: crackTex('#ff7020'), em: '#ff4010', ei: .4 }); RK.emissiveMap = RK.map; RK.flatShading = true;
    var B2 = new T.Mesh(G('volc', function () { var g = new T.CylinderGeometry(.18, .36, .62, 9, 3, true), p = g.attributes.position, r = mulb(4); for (var i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * (.9 + r() * .2)); p.setZ(i, p.getZ(i) * (.9 + r() * .2)); } g.computeVertexNormals(); return g; }), RK); B2.position.y = .4; B2.castShadow = true; bd.add(B2); outline(B2, .014); rig.B = B2;
    var lava = E(bd, toon('#ff8a20', { em: '#ff5a10', ei: 1.1 }), 0, .7, 0, .16, .04, .16, 0);
    for (var sm = 0; sm < 4; sm++) { var pf = E(bd, toon('#5a5050'), (sm % 2 - .5) * .06, .82 + sm * .1, sm * .02, .06 + sm * .02, .06 + sm * .02, .06 + sm * .02, .006); P(rig, 'blink', pf, 1, sm); }
    for (var d = 0; d < 5; d++) { var a3 = d * 1.25; tube(bd, toon('#ff8a20', { em: '#ff5a10', ei: 1 }), [[Math.cos(a3) * .17, .7, Math.sin(a3) * .17], [Math.cos(a3) * .25, .5, Math.sin(a3) * .25], [Math.cos(a3) * .33, .3 - d * .02, Math.sin(a3) * .33]], .025, .015, 0); }
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .3, .48, .02); a.rotation.set(-.2, 0, s * .4); rockMesh(a, RK, 110 + i, 0, 0, -.06, 0, .1, .12, .1, .008); rockMesh(a, RK, 112 + i, 1, 0, -.24, .02, .14, .13, .14, .01); P(rig, 'arm', a, s, i); });
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .16, .1, .03); rockMesh(l, RK, 120 + i, 0, 0, 0, .02, .12, .1, .14, .008); P(rig, 'leg', l, s, i); });
    var H = E(bd, RK, 0, .45, .02, .31, .18, .31, 0); H.visible = false; rig.H = H;
    return { head: H, body: B2, ey: .15, gap: .42, es: .2, st: 'fierce', iris: '#ffd040', mouth: 'fang', my: -.4, blush: false };
  }
  CUSB[42] = fireX; CUSB[43] = fireX;
  // ---- ROBOTS : Robotek (petit robot à écran-visage et antenne), Robomax (méca sur chenilles, bras pince + foreuse), Toxibot (robot-baril rouillé qui fuit)
  function robotX(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd; var MET = toon('#ffffff', { map: bodyTex(c[0], c[1], 'metal', null, false), bump: .2 }), DK = toon(c[1]), SCR = toon('#1a1e2a'), LT = toon(c[2], { em: c[2], ei: .9 }), RIV = toon('#d8d8e8');
    var big = id === 45, tox = id === 68, k = big ? 1.2 : 1;
    function box(par, mat, w, h, d, x, y, z, r) { var m = new T.Mesh(G('rbx' + (r || .2), function () { var s = new T.Shape(), rr = r || .2, a = .5; s.moveTo(-a + rr, -a); s.lineTo(a - rr, -a); s.quadraticCurveTo(a, -a, a, -a + rr); s.lineTo(a, a - rr); s.quadraticCurveTo(a, a, a - rr, a); s.lineTo(-a + rr, a); s.quadraticCurveTo(-a, a, -a, a - rr); s.lineTo(-a, -a + rr); s.quadraticCurveTo(-a, -a, -a + rr, -a); var e = new T.ExtrudeGeometry(s, { depth: .8, bevelEnabled: true, bevelThickness: .1, bevelSize: .1, bevelSegments: 3 }); e.translate(0, 0, -.4); e.computeVertexNormals(); return e; }), mat); m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = true; outline(m, .01); par.add(m); return m; }
    var B;
    if (tox) { B = latheY(bd, toon('#ffffff', { map: bodyTex('#5a6a50', '#7a8a60', 'stripes', '#3a4030', false), bump: .3 }), 'barrel', [[0, .1], [.2, .1], [.22, .3], [.2, .5], [0, .5]], 10, .04); rig.B = B;
      for (var dr = 0; dr < 4; dr++) { var dp = E(bd, LT, Math.cos(dr * 1.6) * .21, .45 - dr * .08, Math.sin(dr * 1.6) * .21, .025, .04, .025, 0); P(rig, 'blink', dp, 1, dr); } }
    else B = box(bd, MET, .42 * k, .36 * k, .36 * k, 0, .38 * k, 0, .2);
    rig.B = B; box(bd, DK, .2 * k, .14 * k, .02, 0, .38 * k, .2 * k, .3); for (var b = 0; b < 3; b++) E(bd, b === 1 ? LT : toon(['#ff4060', '#40e060'][b / 2]), (b - 1) * .05 * k, .4 * k, .225 * k, .02, .02, .015, 0);
    for (var rv = 0; rv < 4; rv++) E(bd, RIV, (rv % 2 - .5) * .36 * k, (.24 + (rv >> 1) * .28) * k, .19 * k, .015, .015, .01, 0);
    var hd = grp(bd, 0, (tox ? .52 : .66 * k), 0); rig.head = hd; box(hd, MET, .34, .26, .28, 0, .1, 0, .3); var scr = box(hd, SCR, .28, .19, .02, 0, .1, .15, .3); var H = E(hd, SCR, 0, .1, 0, .04, .04, .04, 0); H.visible = false; rig.H = H; [-1, 1].forEach(function (s) { var ey = box(hd, LT, .065, .075, .015, s * .065, .12, .165, .45); ey.userData.isEye = 1; }); tube(hd, LT, [[-.04, .05, .17], [0, .035, .172], [.04, .05, .17]], .007, .007, 0);
    var an = grp(hd, 0, .23, 0); tube(an, DK, [[0, 0, 0], [0, .1, 0]], .008, .006, 0); var bl = E(an, LT, 0, .12, 0, .03, .03, .03, .004); P(rig, 'blink', bl, 1); P(rig, 'ear', an, 1);
    [-1, 1].forEach(function (s) { var ea = new T.Mesh(G('ear2', function () { return new T.CylinderGeometry(.05, .05, .04, 16); }), DK); ea.rotation.z = Math.PI / 2; ea.position.set(s * .19, .1, 0); hd.add(ea); outline(ea, .004); });
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .24 * k, .5 * k, 0); a.rotation.z = s * .3; tube(a, DK, [[0, 0, 0], [0, -.08, 0], [0, -.16, 0]], .03, .03, .006); E(a, MET, 0, 0, 0, .06, .06, .06, .006);
      var hnd = grp(a, 0, -.2, 0); if (big && s < 0) { var dr2 = new T.Mesh(G('drill2', function () { var g = new T.ConeGeometry(.04, .16, 12); g.translate(0, .08, 0); return g; }), toon('#d8d8e8')); dr2.rotation.x = Math.PI; dr2.scale.setScalar(1.6); hnd.add(dr2); outline(dr2, .004); P(rig, 'spin', dr2, 1); } else { [-1, 1].forEach(function (f) { var cl = grp(hnd, f * .025, 0, 0); cl.rotation.z = f * .3; C(cl, MET, .07, .015, .012, .004); }); } P(rig, 'arm', a, s, i); });
    if (big) [-1, 1].forEach(function (s) { var tr = new T.Mesh(G('tread', function () { var s2 = new T.Shape(); s2.absarc(-.15, 0, .1, Math.PI / 2, Math.PI * 1.5, false); s2.absarc(.15, 0, .1, -Math.PI / 2, Math.PI / 2, false); var e = new T.ExtrudeGeometry(s2, { depth: .1, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }); e.translate(0, 0, -.05); e.computeVertexNormals(); return e; }), toon('#2a2a30')); tr.rotation.y = Math.PI / 2; tr.position.set(s * .2 * k, .12, 0); bd.add(tr); outline(tr, .006); for (var w = -1; w <= 1; w++) { var wh = new T.Mesh(G('whl', function () { return new T.CylinderGeometry(.06, .06, .11, 14); }), toon('#7a7a88')); wh.rotation.z = Math.PI / 2; wh.position.set(s * .2 * k, .12, w * .15); bd.add(wh); P(rig, 'spin', wh, 1); } });
    else [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .1 * k, .18, 0); tube(l, DK, [[0, 0, 0], [0, -.1, 0]], .03, .03, .006); box(l, MET, .1, .05, .14, 0, -.12, .02, .3); P(rig, 'leg', l, s, i); });
    return { head: H, body: B, ey: .0, gap: .4, es: .3, st: 'robot', iris: c[2], mouth: 'none', blush: false };
  }
  [44, 45, 68].forEach(function (i) { CUSB[i] = robotX; });
  // ---- HIBOULUNE (hibou à aigrettes, disques faciaux, croissant de lune) et MÉDUZZ (méduse translucide à tentacules frisés)
  function owl(rig, root, id, c) { var FE = toon('#ffffff', { map: bodyTex(c[0], c[1], 'fur', null, true), bump: .1 }), DISC = toon(c[1]), YE = toon(c[2], { em: c[2], ei: .4 });
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, FE, 0, .35, 0, .26, .32, .24); rig.B = B; rig.H = B;
    decal(B, [0, -.25, 1], .55, .5, patchTex(c[1]));
    [-1, 1].forEach(function (s) { decal(B, [s * .38, .25, 1], .3, .3, patchTex(c[1])); var t = grp(bd, s * .15, .62, 0); t.rotation.z = -s * .4; for (var k = 0; k < 3; k++) { var f = grp(t, 0, 0, 0); f.rotation.z = (k - 1) * .2; featherG(f, FE, .12, .035); } P(rig, 'ear', t, s); });
    wingG(rig, bd, .24, .45, -.02, .95, toon(shade(c[0], -.1)), toon(c[0]), toon(shade(c[0], .08)), 6, .15);
    tailFan(rig, bd, .12, -.2, 5, .16, [toon(shade(c[0], -.1))], -1.3); birdFeet(rig, bd, .08, .06, .8, YE, true);
    beakG(bd, YE, .38, .22, .07, .05);
    var moon = flat(grp(bd, 0, .58, .19), YE, 'moon', (function () { var p = []; for (var i = 0; i <= 16; i++) { var a = -1.9 + i / 16 * 3.8; p.push([Math.cos(a) * .07, Math.sin(a) * .07]); } for (var j = 16; j >= 0; j--) { var a2 = -1.6 + j / 16 * 3.2; p.push([Math.cos(a2) * .055 + .03, Math.sin(a2) * .055]); } return p; })(), .01, .004);
    rig.fly = .3; return { head: B, body: B, ey: .25, gap: .38, es: .3, st: 'sclera', iris: '#f8b020', mouth: 'none', blush: false };
  }
  CUSB[46] = owl;
  function jelly(rig, root, id, c) { var BELL = toon(c[0], { em: c[1], ei: .3 }); BELL.transparent = true; BELL.opacity = .82; var GL = toon(c[2], { em: c[2], ei: 1 }), TN = toon(c[1]); TN.transparent = true; TN.opacity = .85;
    var bd = grp(root, 0, .35, 0); rig.body = bd;
    var bell = latheY(bd, BELL, 'jbell', (function () { var p = []; for (var i = 0; i <= 20; i++) { var t = i / 20; p.push([.3 * Math.sin(t * Math.PI * .55) * (1 + (t > .85 ? .08 * Math.sin((t - .85) * 40) : 0)), .3 * Math.cos(t * Math.PI * .55)]); } return p; })(), 0, 0); bell.material = BELL; bell.material.side = T.DoubleSide; rig.B = bell;
    var inner = E(bd, toon(c[1], { em: c[1], ei: .5 }), 0, .1, 0, .16, .12, .16, 0);
    for (var g = 0; g < 10; g++) { var a = g * 2.4, gg = E(bd, GL, Math.cos(a) * .2, .1 + (g % 3) * .06, Math.sin(a) * .2, .022, .022, .022, 0); P(rig, 'blink', gg, 1, g); }
    for (var t2 = 0; t2 < 8; t2++) { var a2 = t2 / 8 * 6.283, tg = grp(bd, Math.cos(a2) * .22, 0, Math.sin(a2) * .22); chain(rig, tg, 6, .07, .03, .008, TN, 'tent', null, 0); }
    for (var o = 0; o < 4; o++) { var a3 = o / 4 * 6.283 + .4, og = grp(bd, Math.cos(a3) * .08, 0, Math.sin(a3) * .08); chain(rig, og, 4, .07, .05, .02, toon(c[2]), 'tent', null, .006, 2.2); }
    var H = E(bd, BELL, 0, .12, 0, .29, .2, .29, 0); H.visible = false; rig.H = H;
    rig.fly = 1; return { head: H, body: bell, ey: .3, gap: .38, es: .24, st: 'big', iris: '#4060c0', mouth: 'small', my: -.1 };
  }
  CUSB[47] = jelly;
  // ---- CANIDÉS / FÉLINS : Ombrelune (loup de l'ombre), Xoloto (chien nu mexicain), Jaguaru (jaguar combattant debout), Coyoto (coyote à bandana), Piñatou (âne piñata)
  function fringeTex() { if (TX.fringe) return TX.fringe; var c = cv(512, 256), x = c.getContext('2d'), PC = ['#ff5aa0', '#40c0ff', '#f8c838', '#7ad850', '#b070f0', '#ff8a30']; for (var b = 0; b < 10; b++) { x.fillStyle = PC[b % 6]; x.fillRect(0, b * 25.6, 512, 26); for (var z = 0; z < 64; z++) { x.fillStyle = shade(PC[b % 6], -.18); x.fillRect(z * 8, b * 25.6 + 18, 4, 8); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(z * 8 + 4, b * 25.6 + 16, 2, 8); } } return (TX.fringe = tex(c)); }
  function canid(rig, root, id, c) { var M = rig.M, cat = id === 84, pin = id === 83, xolo = id === 82, sh = id === 48;
    var FUR = pin ? toon('#ffffff', { map: fringeTex(), bump: .5 }) : toon('#ffffff', { map: bodyTex(c[0], c[1], cat ? 'spots' : 'fur', cat ? c[2] : null, true), bump: xolo ? .04 : .14 }); if (sh) { FUR.emissive = new T.Color('#1a1040'); FUR.emissiveIntensity = .5; }
    var BEL = toon(pin ? '#ff5aa0' : c[1]), NOSE = toon('#1a1418'), GLOW = toon(c[1], { em: c[1], ei: .9 });
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B, H, hd;
    if (cat) { // debout, garde de boxe
      B = E(bd, FUR, 0, .5, 0, .2, .28, .18); rig.B = B;
      [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .11, .3, 0); C(th, FUR, .14, .07, .06, .01); var sh2 = grp(th, 0, -.15, 0); sh2.rotation.x = .3; C(sh2, FUR, .12, .05, .045, .008); pawG(sh2, BEL, -.14, .04, 1.1); P(rig, 'leg', th, s, i); });
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .2, .66, .04); a.rotation.set(-1.1, 0, s * .3); C(a, FUR, .16, .05, .045, .008); var fi = E(a, BEL, 0, -.2, 0, .07, .07, .07, .008); for (var cl = -1; cl <= 1; cl++) cone(fi, toon('#fff4e0'), .2, .7, cl * .45, -.2, .85, 1.6, 0, .002).scale.setScalar(.12); P(rig, 'arm', a, s, i); });
      var bandT = new T.Mesh(G('bandT', function () { return new T.TorusGeometry(1, .1, 6, 24); }), toon('#e03030')); bandT.rotation.x = Math.PI / 2; [-1, 1].forEach(function (s) { var bb = bandT.clone(); bb.scale.setScalar(.06); bb.position.set(s * .2, .62, .12); bd.add(bb); });
      hd = grp(bd, 0, .84, .03); rig.head = hd; H = E(hd, FUR, 0, .08, 0, .19, .17, .17); rig.H = H;
      E(hd, BEL, 0, .02, .13, .09, .065, .07, .006); E(hd, toon('#c04a60'), 0, .05, .2, .025, .018, .015, .003);
      [-1, 1].forEach(function (s) { var e = grp(hd, s * .13, .22, -.02); E(e, FUR, 0, 0, 0, .05, .05, .02, .008); E(e, toon('#2a1a10'), 0, 0, -.012, .04, .04, .012, 0); P(rig, 'ear', e, s); });
      var tl = grp(bd, 0, .36, -.15); rig.tail = chain(rig, tl, 7, .08, .035, .025, FUR, 'tail', [2.4, 0, .3], .008); E(rig.tail[6], toon('#2a1a10'), 0, -.07, 0, .03, .04, .03, .004);
      whiskG(hd, .06, .03, .2, .12, .01, 3);
      return { head: H, body: B, ey: .15, gap: .4, es: .2, st: 'fierce', iris: '#7ad850', mouth: 'fang', my: -.45, blush: false }; }
    // quadrupèdes
    var k = pin ? 1.05 : 1;
    B = E(bd, FUR, 0, .38 * k, -.02, .2 * k, .2 * k, .3 * k); rig.B = B;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .11 * k, .3 * k, q[1] * .2 * k); C(l, FUR, .22 * k, .05, .042, .008); if (pin) E(l, toon('#2a2a2a'), 0, -.26 * k, .01, .045, .03, .05, .005); else pawG(l, xolo ? toon('#4a404a') : BEL, -.25 * k, .02, .9); P(rig, 'leg', l, q[0], i); });
    hd = grp(bd, 0, .58 * k, .26 * k); rig.head = hd; H = E(hd, FUR, 0, .08, 0, .17, .16, .16); rig.H = H;
    var sn = E(hd, pin ? toon('#ffffff', { map: fringeTex() }) : BEL, 0, .02, .16, .08, .07, pin ? .1 : .13, .008); E(hd, NOSE, 0, .06, pin ? .26 : .29, .035, .025, .02, .004);
    var tl2 = grp(bd, 0, .45 * k, -.3 * k);
    if (pin) { [-1, 1].forEach(function (s) { var e = grp(hd, s * .07, .22, -.02); e.rotation.z = -s * .2; E(e, FUR, 0, .1, 0, .035, .12, .025, .008); P(rig, 'ear', e, s, 0, { long: 1 }); }); var tf = grp(bd, 0, .4, -.32); for (var r = 0; r < 6; r++) { var st2 = grp(tf, 0, 0, 0); st2.rotation.set(2.6, 0, (r - 2.5) * .15); flat(st2, toon(['#ff5aa0', '#40c0ff', '#f8c838', '#7ad850', '#b070f0', '#ff8a30'][r]), 'rib', [[-.015, 0], [.015, 0], [.02, .22], [-.02, .22]], .005, .003); } P(rig, 'tailfan', tf, 1); var hat = grp(hd, 0, .22, 0); latheY(hat, toon('#f8c838'), 'pnhat', [[0, 0], [.1, 0], [0, .2]], 0, 0); E(hat, toon('#ff5aa0'), 0, .2, 0, .03, .03, .03, .004); P(rig, 'ear', hat, 1); }
    else { [-1, 1].forEach(function (s) { var e = grp(hd, s * .09, .2, -.02); e.rotation.z = -s * (xolo ? .15 : .3); var ec = cone(e, FUR, xolo ? .07 : .06, xolo ? .22 : .15, 0, 0, 0, 0, 0, .008); ec.scale.z = .5; cone(e, toon(xolo ? '#d0a0a8' : '#ffb0c0'), xolo ? .04 : .035, xolo ? .16 : .1, 0, .01, .02, 0, 0, 0).scale.z = .3; P(rig, 'ear', e, s); });
      rig.tail = chain(rig, tl2, 6, .07, xolo ? .025 : .06, xolo ? .01 : .03, FUR, 'tail', [2.1, 0, 0], .008);
      whiskG(hd, .05, .05, .24, .1, .01, 2); }
    if (xolo) { for (var m = 0; m < 4; m++) { var mh = grp(hd, 0, .23 - m * .01, .02 - m * .05); mh.rotation.x = -.3 - m * .2; cone(mh, toon(c[2], { em: c[2], ei: .6 }), .02, .08, 0, 0, 0, 0, 0, .004); } decal(B, [0, .6, -.5], .5, .4, patchTex('#5a4e64')); }
    if (sh) { decal(H, [0, .55, .8], .2, .2, patchTex(c[1])); for (var q = 0; q < 8; q++) { var tf2 = grp(bd, 0, .55 - (q % 2) * .02, .2 - q * .06); tf2.rotation.x = -.6; cone(tf2, FUR, .03, .1, 0, 0, 0, 0, 0, .005); } var fx = E(rig.tail[5], GLOW, 0, -.06, 0, .03, .03, .03, 0); P(rig, 'blink', fx, 1); }
    if (id === 85) { var bn = new T.Mesh(G('bndn', function () { return new T.TorusGeometry(1, .2, 8, 24); }), toon('#e03030')); bn.rotation.x = Math.PI / 2 - .3; bn.scale.setScalar(.14); bn.position.set(0, .5, .2); bd.add(bn); var tri = flat(grp(bd, 0, .46, .28), toon('#e03030'), 'bntri', [[-.08, 0], [.08, 0], [0, -.1]], .01, .004); }
    return { head: H, body: B, ey: .18, gap: .4, es: .21, st: sh ? 'fierce' : pin ? 'big' : xolo ? 'sleepy' : 'big', iris: sh ? '#f04040' : xolo ? c[2] : '#3a2a20', mouth: pin ? 'grin' : 'smile', my: -.45, blush: pin };
  }
  [48, 82, 83, 84, 85].forEach(function (i) { CUSB[i] = canid; });
  // ================= LOT 5 =================
  // texture peinte qui épouse une forme plate (flat) : UV = coordonnées de la forme
  function shapeTex(key, pts, paint, res) { if (TX[key]) return TX[key]; var W = res || 256, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, poly = [], i, j;
    pts.forEach(function (q) { for (var k = 0; k < q.length; k += 2) { x0 = Math.min(x0, q[k]); x1 = Math.max(x1, q[k]); y0 = Math.min(y0, q[k + 1]); y1 = Math.max(y1, q[k + 1]); } });
    var pad = .03; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; var Hh = Math.round(W * (y1 - y0) / (x1 - x0)), c = cv(W, Hh), x = c.getContext('2d');
    function M(px, py) { return [(px - x0) / (x1 - x0) * W, (1 - (py - y0) / (y1 - y0)) * Hh]; }
    var cur = pts[0]; poly.push(M(cur[0], cur[1])); for (i = 1; i < pts.length; i++) { var q = pts[i]; if (q.length === 4) { for (j = 1; j <= 10; j++) { var t = j / 10, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; poly.push(M(a * cur[0] + b * q[0] + d * q[2], a * cur[1] + b * q[1] + d * q[3])); } cur = [q[2], q[3]]; } else { poly.push(M(q[0], q[1])); cur = q; } }
    function path() { x.beginPath(); x.moveTo(poly[0][0], poly[0][1]); for (var k = 1; k < poly.length; k++) x.lineTo(poly[k][0], poly[k][1]); x.closePath(); }
    var cx = 0, cy = 0; poly.forEach(function (p) { cx += p[0]; cy += p[1]; }); cx /= poly.length; cy /= poly.length;
    paint(x, { poly: poly, path: path, M: M, W: W, H: Hh, cx: cx, cy: cy });
    var t = tex(c); t.repeat.set(1 / (x1 - x0), 1 / (y1 - y0)); t.offset.set(-x0 / (x1 - x0), -y0 / (y1 - y0)); return (TX[key] = t); }
  function inset(P, k) { return P.poly.map(function (p) { return [p[0] + (P.cx - p[0]) * k, p[1] + (P.cy - p[1]) * k]; }); }
  function along(pl, n, fn) { var L = 0, i; for (i = 1; i < pl.length; i++) L += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); var step = L / n, acc = 0, nx = step / 2; for (i = 1; i < pl.length; i++) { var a = pl[i - 1], b = pl[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (acc + l >= nx && l > 0) { var t = (nx - acc) / l; fn(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); nx += step; } acc += l; } }
  function starPts(R, r) { var p = []; for (var i = 0; i < 10; i++) { var a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } return p; }
  function starTex(col) { var key = 'star' + col; if (TX[key]) return TX[key]; var c = cv(64), x = c.getContext('2d'); x.fillStyle = col; x.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12 : 28; x.lineTo(32 + Math.cos(a) * r, 34 + Math.sin(a) * r); } x.fill(); return (TX[key] = tex(c)); }

  // ---- PAPILLUM : papillon monarque (4 ailes peintes, corps velu à points blancs, trompe enroulée)
  function butterflyX(rig, root, id, c) { var bd = grp(root, 0, .35, 0); rig.body = bd; rig.fly = 1;
    var FUZ = toon('#ffffff', { map: bodyTex('#221820', '#221820', 'dots', '#f4f0e8', false), bump: .25 }), BLK = toon('#1c1418');
    var FW = [[0, 0], [.05, .3, .3, .5], [.5, .56], [.66, .5, .62, .36], [.5, .2, .3, .1], [.14, .02, 0, 0]], HW = [[0, 0], [.3, .02, .44, -.1], [.5, -.3, .3, -.4], [.1, -.4, .02, -.16], [0, 0]];
    function monPaint(fore) { return function (x, P) { P.path(); x.save(); x.clip(); var o = P.M(0, 0), g = x.createRadialGradient(o[0], o[1], 4, o[0], o[1], P.W * .9); g.addColorStop(0, '#c85010'); g.addColorStop(.35, '#f88a20'); g.addColorStop(1, '#ffa840'); x.fillStyle = g; x.fillRect(0, 0, P.W, P.H);
        x.strokeStyle = '#1c1418'; x.lineCap = 'round'; var n = P.poly.length, st = Math.floor(n / (fore ? 9 : 7)); for (var v = st; v < n - 2; v += st) { var e = P.poly[v]; x.lineWidth = 5; x.beginPath(); x.moveTo(o[0], o[1]); x.quadraticCurveTo((o[0] + e[0]) / 2 + 10, (o[1] + e[1]) / 2 - 6, e[0], e[1]); x.stroke(); }
        x.lineWidth = P.W * .19; P.path(); x.stroke();
        x.fillStyle = '#fff8f0'; along(inset(P, .045), fore ? 30 : 24, function (a, b) { x.beginPath(); x.arc(a, b, P.W * .018, 0, 7); x.fill(); }); along(inset(P, .1), fore ? 22 : 18, function (a, b) { x.beginPath(); x.arc(a, b, P.W * .012, 0, 7); x.fill(); });
        if (fore) { x.fillStyle = '#ffb860'; [[.47, .47], [.53, .43], [.57, .45]].forEach(function (q) { var m = P.M(q[0], q[1]); x.beginPath(); x.ellipse(m[0], m[1], P.W * .03, P.W * .02, .5, 0, 7); x.fill(); }); }
        x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.ellipse(P.cx - P.W * .05, P.cy - P.H * .08, P.W * .18, P.H * .1, -.5, 0, 7); x.fill(); x.restore(); }; }
    var FM = toon('#ffffff', { map: shapeTex('mfw', FW, monPaint(true)) }), HM = toon('#ffffff', { map: shapeTex('mhw', HW, monPaint(false)) }); [FM, HM].forEach(function (m) { m.bumpMap = null; m.side = T.DoubleSide; });
    [-1, 1].forEach(function (s) { var w = grp(bd, s * .045, .43, -.03); w.rotation.set(-.1, s * -.4, s * .12); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1);
      var f1 = flat(inn, FM, 'mfw', FW, .008, .006); f1.material = FM; f1.scale.setScalar(.72); f1.rotation.z = .05;
      var h1 = flat(inn, HM, 'mhw', HW, .008, .006); h1.material = HM; h1.scale.setScalar(.66); h1.position.set(0, -.01, -.006); P(rig, 'wing', w, s, 0, { kind: 'monarch' }); });
    var TH = E(bd, FUZ, 0, .42, 0, .075, .085, .085); rig.B = TH;
    var ab = grp(bd, 0, .38, -.03); ab.rotation.x = .5; for (var k = 0; k < 5; k++) E(ab, FUZ, 0, -.05 - k * .05, 0, .062 - k * .008, .04, .062 - k * .008, .008);
    var hd = grp(bd, 0, .52, .06); rig.head = hd; var H = E(hd, FUZ, 0, .02, 0, .1, .09, .09); rig.H = H;
    E(hd, toon('#2a2030'), 0, .1, -.01, .07, .04, .06, .006);
    [-1, 1].forEach(function (s) { var ag = grp(hd, s * .04, .09, .03); var b = chain(rig, ag, 5, .045, .008, .006, BLK, 'ant', [-2.65, 0, -s * .45], .004); E(b[4], toon('#ff8a20'), 0, -.04, 0, .018, .026, .018, .004); });
    tube(hd, toon('#3a2a20'), [[0, -.05, .07], [0, -.1, .09], [.03, -.12, .07], [.02, -.1, .05], [0, -.11, .06]], .008, .006, .003);
    for (var l = 0; l < 3; l++) [-1, 1].forEach(function (s) { var lg = grp(bd, s * .04, .37, .03 - l * .035); lg.rotation.set(.3, 0, s * .6); C(lg, BLK, .09, .008, .006, .003); var lg2 = grp(lg, 0, -.09, 0); lg2.rotation.z = -s * .9; C(lg2, BLK, .07, .006, .004, .002); });
    return { head: H, body: TH, ey: .12, gap: .42, es: .36, st: 'big', iris: '#ff8a20', mouth: 'smile', my: -.4, ms: .8 };
  }
  CUSB[17] = butterflyX;

  // ---- MIMIROCHE : faux rocher plat (on s'assoit dessus) qui ouvre une gueule de pierre
  function mimicRock(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd;
    var RK = toon('#ffffff', { map: bodyTex(c[0], c[1], 'rock', null, false), bump: .25 }); RK.flatShading = true; var RKD = toon('#ffffff', { map: bodyTex(shade(c[0], -.12), c[1], 'rock', null, false), bump: .25 }); RKD.flatShading = true;
    var MOSS = toon('#ffffff', { map: bodyTex('#4f8a38', '#6aa848', 'fur', null, false), bump: .3 }), DARK = toon('#2a1418'), TEETH = toon('#ece4d0'), TONG = toon('#e0607a');
    var up = grp(bd, 0, .2, 0); var B = rockMesh(up, RK, 141, 2, 0, .1, 0, .36, .16, .3); rig.B = B;
    rockMesh(bd, RKD, 142, 2, 0, .1, .02, .33, .1, .28);
    E(bd, DARK, 0, .19, .07, .29, .07, .21, 0);
    for (var t = 0; t < 7; t++) { var a = (t - 3) * .2; cone(up, TEETH, .025, .06, Math.sin(a) * .28, .02, Math.cos(a) * .22 + .03, Math.PI, 0, .004); }
    for (var t2 = 0; t2 < 6; t2++) { var a2 = (t2 - 2.5) * .21; cone(bd, TEETH, .022, .05, Math.sin(a2) * .25, .16, Math.cos(a2) * .2 + .04, 0, 0, .004); }
    var tg = grp(bd, .06, .17, .2); tg.rotation.x = .35; E(tg, TONG, 0, 0, .05, .06, .018, .09, .006); P(rig, 'ear', tg, 1, 0, { long: 1 });
    rockMesh(up, MOSS, 143, 1, -.02, .22, -.03, .27, .06, .22, .008);
    for (var g = 0; g < 14; g++) { var ga = g * 2.399, gr = .05 + (g % 5) * .035; cone(up, toon(g % 3 ? '#5aa040' : '#78c050'), .012, .07 + (g % 3) * .02, Math.cos(ga) * gr - .02, .25, Math.sin(ga) * gr * .8 - .03, (g % 2 - .5) * .4, (g % 3 - 1) * .3, 0); }
    flower5(up, '#ff7aa8', .1, .28, .02, .9); flower5(up, '#fff4a0', -.12, .27, -.08, .7);
    var mu = grp(up, .16, .2, -.12); C(mu, toon('#f4ecd8'), .05, .012, .014, .004).rotation.x = Math.PI; E(mu, toon('#d04a3a'), 0, .05, 0, .035, .02, .035, .005);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .24, .07, q[1] * .14); l.rotation.set(q[1] * .3, 0, q[0] * .9); rockMesh(l, RKD, 150 + i, 0, 0, -.05, 0, .045, .07, .045, .006); P(rig, 'leg', l, q[0], i); });
    var H = E(up, RK, 0, .15, .08, .31, .12, .35, 0); H.visible = false; rig.H = H;
    return { head: H, body: B, ey: .42, gap: .24, es: .26, st: 'sleepy', iris: '#40a040', mouth: 'none', blush: false };
  }
  CUSB[49] = mimicRock;

  // ---- PIXELOR / CORROMPIX : petit monstro fait de VRAIS pixels (cubes)
  function voxGeo(key, cells, s) { return G('vox' + key, function () { var pos = [], col = [], nor = [], idx = [], SET = {}; cells.forEach(function (q) { SET[q[0] + ',' + q[1] + ',' + q[2]] = 1; });
      var F = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
      cells.forEach(function (q) { var cc = new T.Color(q[3]); F.forEach(function (n) { if (SET[(q[0] + n[0]) + ',' + (q[1] + n[1]) + ',' + (q[2] + n[2])]) return; var ax = n[0] ? 0 : n[1] ? 1 : 2, u = (ax + 1) % 3, v = (ax + 2) % 3, b = pos.length / 3, sh = n[1] > 0 ? 1.08 : n[1] < 0 ? .7 : (n[2] ? 1 : .86), sg = n[0] + n[1] + n[2];
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) { var p = [q[0], q[1], q[2]]; p[ax] += sg * .5; p[u] += k[0] * .5; p[v] += k[1] * .5; pos.push(p[0] * s, p[1] * s, p[2] * s); nor.push(n[0], n[1], n[2]); col.push(cc.r * sh, cc.g * sh, cc.b * sh); });
          if (sg > 0) idx.push(b, b + 1, b + 2, b, b + 2, b + 3); else idx.push(b, b + 2, b + 1, b, b + 3, b + 2); }); });
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; }); }
  function voxMesh(par, key, cells, s, mat) { var m = new T.Mesh(voxGeo(key, cells, s), mat); m.castShadow = true; par.add(m); return m; }
  function pixelX(rig, root, id, c) { var cor = id === 71, bd = grp(root, 0, 0, 0); rig.body = bd; var VC = toon('#ffffff'); VC.vertexColors = true;
    var r = mulb(cor ? 71 : 50), cells = [], glow = [], s = .06, R = 4.2, col0 = cor ? '#262230' : c[0], col1 = cor ? '#18161e' : shade(c[0], -.12), belly = cor ? '#30283a' : c[1];
    for (var X = -5; X <= 5; X++) for (var Y = 0; Y <= 9; Y++) for (var Zz = -4; Zz <= 4; Zz++) { var dx = X / R, dy = (Y - 4.5) / 4.9, dz = Zz / 3.6; if (dx * dx + dy * dy + dz * dz > 1) continue; if (cor && r() < .05 && Zz < 2) continue;
      var cl = ((X + Y + Zz) & 1) ? col0 : col1; if (Zz >= 2 && Y <= 4 && Math.abs(X) <= 2) cl = belly; if (cor && r() < .12) { glow.push([X, Y, Zz, c[1]]); continue; } cells.push([X, Y, Zz, cl]); }
    var front = {}; cells.forEach(function (q, i) { var k = q[0] + ',' + q[1]; if (front[k] === undefined || q[2] > cells[front[k]][2]) front[k] = i; });
    function paint(xx, yy, cl) { var i = front[xx + ',' + yy]; if (i !== undefined) cells[i][3] = cl; }
    var WH = '#ffffff', BK = '#141018';
    if (!cor) { [-2, 2].forEach(function (ex) { var o = ex > 0 ? 1 : -1; paint(ex, 6, WH); paint(ex + o, 6, WH); paint(ex, 5, WH); paint(ex + o, 5, BK); paint(ex, 7, BK); }); [-1, 0, 1].forEach(function (mx) { paint(mx, 3, BK); }); paint(-2, 4, BK); paint(2, 4, BK); paint(-3, 4, '#ff90c0'); paint(3, 4, '#ff90c0'); }
    else { for (var ex2 = -2; ex2 <= 2; ex2++) for (var ey2 = 4; ey2 <= 7; ey2++) paint(ex2, ey2, Math.abs(ex2) === 2 || ey2 === 4 || ey2 === 7 ? '#a040f0' : WH); paint(0, 5, '#ff2040'); paint(0, 6, '#ff2040'); paint(-1, 6, BK); paint(1, 5, BK); [-2, -1, 0, 1, 2].forEach(function (mx) { paint(mx, 2, mx % 2 ? c[1] : BK); }); }
    var body = voxMesh(bd, (cor ? 'c' : 'p') + 'body', cells, s, VC); rig.B = body;
    if (glow.length) voxMesh(bd, 'cglow', glow, s, toon(c[1], { em: c[1], ei: 1 }));
    [-1, 1].forEach(function (sd) { var e = cor ? [[sd * 2, 10, 0, '#141018'], [sd * 3, 11, 0, '#141018'], [sd * 3, 12, 0, '#141018'], [sd * 4, 13, 0, c[2]]] : [[sd * 2, 10, 0, col0], [sd * 2, 11, 0, col0], [sd * 3, 11, 0, col0], [sd * 3, 12, 0, c[2]]]; var eg = grp(bd, 0, 0, 0); voxMesh(eg, (cor ? 'ce' : 'pe') + sd, e, s, VC); P(rig, 'ear', eg, sd); });
    [-1, 1].forEach(function (sd, i) { var a = grp(bd, sd * 5 * s, 4.5 * s, 0); voxMesh(a, (cor ? 'ca' : 'pa') + sd, [[sd, 0, 0, col0], [sd * 2, -1, 0, col0], [sd * 2, -2, 0, cor ? c[1] : c[2]]], s, VC); P(rig, 'arm', a, sd, i);
      var l = grp(bd, sd * 1.5 * s, 0, 0); voxMesh(l, (cor ? 'cl' : 'pl') + sd, [[0, -1, 0, col1], [0, -1, 1, col1]], s, VC); P(rig, 'leg', l, sd, i); });
    var sl = grp(bd, 0, 0, 0), slc = []; for (var X2 = -4; X2 <= 4; X2++) slc.push([X2, 9, 4.4, X2 % 2 ? c[1] : c[2]]); voxMesh(sl, (cor ? 'cs' : 'ps'), slc, s * .7, VC).position.set(.03, 0, 0); P(rig, 'glitch', sl, 1, 0);
    var PC = cor ? ['#b0ff40', '#a040f0', '#141018', '#ff2040'] : [c[0], c[1], c[2], '#ffffff'];
    for (var p = 0; p < (cor ? 14 : 10); p++) { var a3 = p * 2.39, pg = grp(bd, Math.cos(a3) * (.36 + (p % 3) * .05), .1 + (p * .07) % .6, Math.sin(a3) * .28); voxMesh(pg, 'px' + (cor ? 'c' : 'p') + p % 4 + '|' + p % 3, [[0, 0, 0, PC[p % 4]]], s * (.5 + (p % 3) * .25), cor && p % 4 === 0 ? toon(PC[0], { em: PC[0], ei: 1 }) : VC); P(rig, 'glitch', pg, 1, p); }
    if (cor) for (var d = 0; d < 6; d++) { var dg = grp(bd, (d - 2.5) * .07, .02, .1 - (d % 3) * .08), dc = []; for (var q2 = 0; q2 < 1 + d % 3; q2++) dc.push([0, -q2, 0, q2 ? '#b0ff40' : '#262230']); voxMesh(dg, 'cdr' + d % 3, dc, s * .6, VC); }
    var H = E(bd, VC, 0, .3, 0, .01, .01, .01, 0); H.visible = false; rig.H = H; rig.hop = cor ? 0 : .4; if (cor) rig.fly = .6;
    return { head: H, body: body, ey: 0, gap: .3, es: .1, st: 'dot', iris: '#000', mouth: 'none', blush: false };
  }
  CUSB[50] = pixelX; CUSB[71] = pixelX;

  // ---- ÉVOLIX + 4 évolutions : renard-écureuil aux grandes oreilles, collerette et queue touffue — chaque pierre change tout
  function leafPts(w, l) { return [[0, 0], [w, l * .3, w * .6, l * .8], [0, l], [-w * .6, l * .8], [-w, l * .3, 0, 0]]; }
  function leafMat() { return toon('#ffffff', { map: shapeTex('evleaf', leafPts(.08, .3), function (x, P) { P.path(); x.save(); x.clip(); x.fillStyle = '#5aae40'; x.fillRect(0, 0, P.W, P.H); x.fillStyle = '#7ccc58'; x.fillRect(P.W / 2, 0, P.W / 2, P.H); x.strokeStyle = '#3a7a28'; x.lineWidth = 6; var a = P.M(0, 0), b = P.M(0, .3); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.lineWidth = 3; for (var k = 1; k < 5; k++) { var m = P.M(0, k * .055), n = P.M(.06, k * .055 + .05), n2 = P.M(-.06, k * .055 + .05); x.beginPath(); x.moveTo(m[0], m[1]); x.lineTo(n[0], n[1]); x.moveTo(m[0], m[1]); x.lineTo(n2[0], n2[1]); x.stroke(); } x.restore(); }) }); }
  function evoX(rig, root, id, c) { var ty = id - 51;
    var FUR = toon('#ffffff', { map: bodyTex(c[0], c[1], ty === 2 ? 'scale' : 'fur', null, true), bump: ty === 2 ? .05 : .16 }), CR = toon(c[1]), NOSE = toon('#2a1a20'), INE = toon(ty === 2 ? '#d8f4ff' : '#f8b8c0'), LF = leafMat();
    if (ty === 2) { FUR.emissive = new T.Color('#103050'); FUR.emissiveIntensity = .25; FUR.userData.em0 = FUR.emissive.clone(); FUR.userData.ei0 = .25; }
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, FUR, 0, .3, -.03, .17, .17, .25); rig.B = B;
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .1, .24, q[1] * .14); C(l, FUR, .18, .045, .036, .008); pawG(l, ty === 1 ? toon('#3a2020') : CR, -.2, .02, .75); P(rig, 'leg', l, q[0], i); });
    var hd = grp(bd, 0, .5, .2); rig.head = hd; var H = E(hd, FUR, 0, .08, 0, .2, .18, .18); rig.H = H;
    E(hd, CR, 0, .02, .13, .09, .07, .08, .006); E(hd, NOSE, 0, .06, .21, .026, .02, .018, .003); [-1, 1].forEach(function (s) { E(hd, CR, s * .12, .0, .07, .06, .05, .05, 0); });
    var FINP = [[0, 0], [.12, .1, .06, .3], [0, .22], [-.04, .1, 0, 0]];
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .11, .2, -.03); e.rotation.set(-.15, 0, -s * (ty === 2 ? .7 : .38));
      if (ty === 2) { var fn = flat(e, toon('#ffffff', { map: shapeTex('aqfin', FINP, function (x, P) { P.path(); x.save(); x.clip(); x.fillStyle = c[0]; x.fillRect(0, 0, P.W, P.H); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 7; for (var k = 0; k < 5; k++) { var m = P.M(0, 0), n = P.M(.12 - k * .035, .3 - k * .03); x.beginPath(); x.moveTo(m[0], m[1]); x.lineTo(n[0], n[1]); x.stroke(); } x.restore(); }) }), 'aqfin', FINP, .012, .006); fn.scale.set(s * 1.2, 1.2, 1); }
      else if (ty === 3) { flat(e, LF, 'evleaf', leafPts(.08, .3), .012, .006); }
      else { var ec = cone(e, FUR, ty === 4 ? .065 : .08, ty === 4 ? .3 : .27, 0, 0, 0, 0, 0, .008); ec.scale.z = .45; cone(e, ty === 1 ? toon('#ffd060', { em: '#ff8a20', ei: .5 }) : INE, .05, .19, 0, .02, .02, 0, 0, 0).scale.z = .3; if (ty === 4) cone(e, toon('#ffffff'), .035, .08, 0, .24, 0, 0, 0, .003); else if (ty === 1) E(e, toon('#3a2020'), 0, .25, 0, .035, .04, .02, .004); }
      P(rig, 'ear', e, s); });
    if (ty === 0) for (var k = 0; k < 12; k++) { var a = k / 12 * 6.283; E(bd, CR, Math.cos(a) * .15, .39 + Math.sin(a) * .03, .11 + Math.sin(a) * .1, .07, .06, .06, .006); }
    if (ty === 1) { for (var k1 = 0; k1 < 9; k1++) { var a1 = Math.PI * (.05 + k1 * .1125), fx = Math.cos(a1) * .16, fz = .08 - Math.sin(a1) * .13, fg = grp(bd, fx, .4, fz); fg.lookAt(fx * 6, .4 + 1.1, fz * 6 - .3); fg.rotateX(Math.PI / 2); flame(rig, fg, .2 - Math.abs(k1 - 4) * .01, c); } var hf = grp(hd, 0, .22, -.04); hf.rotation.x = -.4; flame(rig, hf, .16, c); for (var e5 = 0; e5 < 5; e5++) { var em = E(bd, toon('#ffd040', { em: '#ff8a20', ei: 1 }), Math.cos(e5 * 1.3) * .26, .3 + e5 * .07, Math.sin(e5 * 1.9) * .3, .014, .014, .014, 0); P(rig, 'blink', em, 1, e5); } }
    if (ty === 2) { var fr = grp(bd, 0, .43, .15); fr.rotation.x = -.3; for (var k2 = 0; k2 < 9; k2++) { var fp = grp(fr, 0, 0, 0); fp.rotation.z = (k2 - 4) * .32; flat(fp, toon('#f0fbff'), 'frill', [[0, 0], [.05, .1, .03, .16], [-.03, .16], [-.05, .1, 0, 0]], .008, .005).position.y = .07; } var dsf = grp(bd, 0, .45, -.1); flat(dsf, CR, 'dfin', [[0, 0], [.05, .12, .14, .1], [.08, 0]], .01, .006).rotation.y = Math.PI / 2; }
    if (ty === 3) { for (var k3 = 0; k3 < 4; k3++) { var lg = grp(bd, 0, .45 - k3 * .015, .06 - k3 * .1); lg.rotation.order = 'YXZ'; lg.rotation.set(0, Math.PI / 2, -.5 - k3 * .15); flat(lg, LF, 'evleaf', leafPts(.08, .3), .012, .006).scale.setScalar(.75 - k3 * .08); } [-1, 1].forEach(function (s) { var vn = grp(bd, s * .16, .3, .05); tube(vn, toon('#3a7a28'), [[0, 0, 0], [s * .03, -.06, .05], [0, -.12, .1]], .008, .006, 0); }); flower5(hd, '#f8f0a0', -.13, .25, .02, .9); }
    if (ty === 4) { for (var k4 = 0; k4 < 14; k4++) { var a4 = k4 / 14 * 6.283, px = Math.cos(a4) * .16, py = .38 + Math.sin(a4) * .04, pz = .1 + Math.sin(a4) * .1, sg = cone(bd, toon('#ffffff'), .03, .13, px, py, pz, 0, 0, .005); sg.lookAt(px * 9, py + .3, pz * 9 + .6); sg.rotateX(Math.PI / 2); } for (var k5 = 0; k5 < 6; k5++) { var px2 = (k5 % 2 - .5) * .06, py2 = .45 - k5 * .01, pz2 = .02 - k5 * .07, sp2 = cone(bd, toon(c[0]), .035, .12, px2, py2, pz2, 0, 0, .006); sp2.lookAt(px2 * 4, py2 + 2, pz2 - 1.2); sp2.rotateX(Math.PI / 2); }
      for (var z = 0; z < 6; z++) { var sp = E(bd, toon('#fff8a0', { em: '#ffe020', ei: 1 }), Math.cos(z * 1.1) * .28, .3 + z * .07, Math.sin(z * 2) * .25, .012, .012, .012, 0); P(rig, 'blink', sp, 1, z); } }
    var tl = grp(bd, 0, .36, -.24);
    if (ty === 2) { rig.tail = chain(rig, tl, 6, .07, .07, .03, FUR, 'tail', [2.1, 0, 0], .008, .7); var tf = grp(rig.tail[5], 0, -.06, 0); flat(tf, toon('#d8f4ff'), 'fluke', [[0, 0], [.12, -.06, .16, -.16], [0, -.08], [-.16, -.16], [-.12, -.06, 0, 0]], .012, .006); P(rig, 'tailfin', tf, 1); }
    else if (ty === 4) { rig.tail = chain(rig, tl, 4, .07, .06, .05, FUR, 'tail', [2.2, 0, 0], .008); var br = grp(rig.tail[3], 0, -.08, 0); E(br, toon('#ffffff'), 0, 0, 0, .07, .07, .07, .006); for (var q5 = 0; q5 < 16; q5++) { var u = q5 * 2.39, v = Math.acos(1 - 2 * (q5 + .5) / 16), dx = Math.sin(v) * Math.cos(u), dy = Math.cos(v), dz = Math.sin(v) * Math.sin(u), sc5 = cone(br, toon(q5 % 3 ? '#ffffff' : c[0]), .03, .14, dx * .05, dy * .05, dz * .05, 0, 0, .005); sc5.lookAt(dx * 9, dy * 9, dz * 9); sc5.rotateX(Math.PI / 2); } var ar = E(br, toon('#bff4ff', { em: '#60e0ff', ei: 1 }), 0, 0, 0, .02, .02, .02, 0); P(rig, 'blink', ar, 1); }
    else { rig.tail = chain(rig, tl, 6, .075, .085, .07, FUR, 'tail', [2.3, 0, 0], .01);
      var tip = grp(rig.tail[5], 0, -.07, 0); if (ty === 0) E(tip, CR, 0, 0, 0, .085, .1, .085, .008); else if (ty === 1) { tip.rotation.x = Math.PI; flame(rig, tip, .17, c); } else { tip.rotation.x = Math.PI; flat(tip, LF, 'evleaf', leafPts(.08, .3), .012, .006).scale.setScalar(1.2); } }
    return { head: H, body: B, ey: .14, gap: .4, es: .25, st: ty === 4 ? 'fierce' : ty === 2 ? 'soft' : 'big', iris: ['#5a3a20', '#c03010', '#2050a0', '#2a6a20', '#2a2418'][ty], mouth: ty === 4 ? 'fang' : ty === 1 ? 'grin' : 'cat', my: -.42, ms: .8 };
  }
  [51, 52, 53, 54, 55].forEach(function (i) { CUSB[i] = evoX; });

  // ---- LAPINOU (boule de poils assise) / LAPINSTAR (lapin danseur à lunettes-étoiles)
  function bunnyEar(rig, hd, s, FUR, IN, flop, len) { var e = grp(hd, s * .07, .2, -.03); e.rotation.set(-.15, 0, -s * .18); E(e, FUR, 0, len * .3, 0, .05, len * .32, .025, .008); E(e, IN, 0, len * .3, .016, .032, len * .26, .012, 0);
    if (flop) { var t = grp(e, 0, len * .55, 0); t.rotation.x = 1.9; E(t, FUR, 0, len * .18, 0, .045, len * .2, .022, .007); E(t, IN, 0, len * .18, -.014, .028, len * .15, .01, 0); } P(rig, 'ear', e, s, 0, { long: 1 }); return e; }
  function bunnyX(rig, root, id, c) { var star = id === 62, FUR = toon('#ffffff', { map: bodyTex(c[0], '#ffffff', 'fur', null, true), bump: .12 }), IN = toon(c[1]), PK = toon(c[2]);
    var bd = grp(root, 0, 0, 0), H, B; rig.body = bd;
    if (!star) { B = E(bd, FUR, 0, .22, -.02, .2, .21, .2); rig.B = B; E(bd, toon('#ffffff'), 0, .2, .1, .13, .14, .1, 0);
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .13, .06, .02); E(l, FUR, 0, 0, .06, .07, .055, .13, .008); E(l, IN, 0, -.02, .17, .03, .03, .01, 0); P(rig, 'leg', l, s, i); var a = grp(bd, s * .08, .2, .15); E(a, FUR, 0, -.04, .02, .04, .05, .04, .006); P(rig, 'arm', a, s, i); });
      var tl = grp(bd, 0, .18, -.2); for (var q = 0; q < 6; q++) E(tl, toon('#ffffff'), Math.cos(q) * .04, Math.sin(q * 2) * .04, -Math.abs(Math.sin(q)) * .03, .06, .06, .06, .006); P(rig, 'tailfan', tl, 1);
      var hd = grp(bd, 0, .42, .04); rig.head = hd; H = E(hd, FUR, 0, .08, 0, .2, .18, .18); rig.H = H;
      [-1, 1].forEach(function (s) { for (var f = 0; f < 3; f++) E(hd, FUR, s * (.16 + f * .02), .02 - f * .025, .04, .05, .045, .045, .006); });
      E(hd, toon('#ffffff'), 0, .03, .15, .065, .045, .04, 0); E(hd, PK, 0, .05, .185, .02, .015, .012, .003);
      bunnyEar(rig, hd, -1, FUR, IN, false, .38); bunnyEar(rig, hd, 1, FUR, IN, true, .36);
      decal(H, [0, .55, 1], .16, .16, starTex(c[2]));
      for (var z = 0; z < 4; z++) { var sp = grp(bd, Math.cos(z * 1.6) * .3, .25 + z * .1, Math.sin(z * 1.6) * .2); flat(sp, toon('#fff4a0', { em: '#ffd040', ei: .8 }), 'spk', starPts(.03, .012), .005, 0); P(rig, 'blink', sp, 1, z); }
      return { head: H, body: B, ey: .1, gap: .38, es: .27, st: 'cute', iris: '#c04070', mouth: 'cat', my: -.38, ms: .7 }; }
    B = E(bd, FUR, 0, .52, 0, .15, .21, .13); rig.B = B; bd.rotation.z = .06; E(bd, toon('#ffffff'), 0, .55, .07, .1, .15, .07, 0);
    var vest = new T.Mesh(G('lvest', function () { return new T.CylinderGeometry(.135, .158, .22, 24, 1, true, Math.PI * .22, Math.PI * 1.56); }), toon('#ffffff', { map: bodyTex(c[1], c[1], 'dots', '#ffe070', false) })); vest.material.side = T.DoubleSide; vest.position.y = .58; bd.add(vest); outline(vest, .006);
    var belt = new T.Mesh(G('lbelt', function () { return new T.TorusGeometry(1, .16, 6, 28); }), toon('#f8c838', { em: '#6a4a00', ei: .3 })); belt.rotation.x = Math.PI / 2; belt.scale.set(.148, .135, .2); belt.position.y = .4; bd.add(belt);
    var bk = grp(bd, 0, .4, .13); flat(bk, toon('#ff4fa8', { em: '#ff2080', ei: .5 }), 'bstar', starPts(.045, .02), .01, .004);
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .08, .36, 0); C(th, FUR, .16, .055, .04, .008); var sh = grp(th, 0, -.15, 0); C(sh, FUR, .14, .04, .032, .006); var sn = grp(sh, 0, -.16, .03); E(sn, toon('#ffffff'), 0, 0, .02, .05, .04, .09, .006); E(sn, PK, 0, -.025, .02, .052, .015, .092, 0); P(rig, 'leg', th, s, i); });
    var aR = grp(bd, .14, .66, 0); aR.rotation.set(0, 0, 2.6); C(aR, FUR, .15, .035, .03, .006); var hR = E(aR, toon('#ffffff'), 0, -.17, 0, .04, .045, .035, .006); rig.hands.push(hR); P(rig, 'arm', aR, 1, 0);
    var aL = grp(bd, -.14, .66, 0); aL.rotation.set(-.3, 0, -.5); C(aL, FUR, .15, .035, .03, .006); E(aL, toon('#ffffff'), 0, -.17, 0, .04, .045, .035, .006); P(rig, 'arm', aL, -1, 1);
    var hd2 = grp(bd, 0, .84, .02); rig.head = hd2; hd2.scale.setScalar(1.25); H = E(hd2, FUR, 0, .06, 0, .16, .15, .15); rig.H = H;
    E(hd2, toon('#ffffff'), 0, .0, .12, .055, .04, .035, 0); E(hd2, PK, 0, .02, .15, .018, .013, .01, .003);
    bunnyEar(rig, hd2, -1, FUR, IN, false, .4); var er = bunnyEar(rig, hd2, 1, FUR, IN, false, .42); var ring = new T.Mesh(G('ering', function () { return new T.TorusGeometry(1, .25, 6, 16); }), toon('#f8c838', { em: '#6a4a00', ei: .3 })); ring.scale.setScalar(.025); ring.position.set(.045, .3, 0); ring.rotation.y = Math.PI / 2; er.add(ring);
    var gl = grp(hd2, 0, .1, .155); [-1, 1].forEach(function (s) { var ln = grp(gl, s * .065, 0, 0); var st2 = flat(ln, toon('#1a1424'), 'gstar', starPts(.06, .03), .012, 0); st2.rotation.z = s * .1; var fr = flat(ln, toon('#f8c838', { em: '#6a4a00', ei: .3 }), 'gstarf', starPts(.072, .037), .006, 0); fr.position.z = -.007; fr.rotation.z = s * .1; }); tube(gl, toon('#f8c838'), [[-.02, .01, .005], [0, .02, .01], [.02, .01, .005]], .006, .006, 0);
    return { head: H, body: B, ey: .18, gap: .42, es: .22, st: 'fierce', iris: '#2a1424', mouth: 'grin', my: -.4, ms: .8 };
  }
  CUSB[61] = bunnyX; CUSB[62] = bunnyX;

  // ---- SCORPIX : scorpion des sables (pinces, 8 pattes, queue annelée qui s'enroule, dard qui brille)
  function scorpX(rig, root, id, c) { var SH = toon('#ffffff', { map: bodyTex(c[0], c[1], 'scale', null, false), bump: .1 }), SH2 = toon(c[1]), PO = toon(c[2], { em: c[2], ei: .6 }), DK = toon(shade(c[0], -.25));
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, SH, 0, .18, .05, .2, .12, .17); rig.B = B;
    for (var k = 0; k < 4; k++) E(bd, SH, 0, .17 - k * .005, -.12 - k * .075, .17 - k * .018, .09 - k * .008, .06, .008);
    for (var l = 0; l < 4; l++) [-1, 1].forEach(function (s) { var lg = grp(bd, s * .14, .15, .08 - l * .08); lg.rotation.set(0, s * (.3 - l * .25), s * 1.1); C(lg, SH, .14, .02, .018, .005); var l2 = grp(lg, 0, -.14, 0); l2.rotation.z = -s * 1.7; C(l2, DK, .13, .017, .01, .004); P(rig, 'leg', lg, s, l); });
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .15, .2, .17); a.rotation.set(-1.35, 0, -s * .5); C(a, SH, .12, .035, .03, .006); var a2 = grp(a, 0, -.12, 0); a2.rotation.z = s * 1.2; C(a2, SH, .1, .03, .035, .006);
      var cl = grp(a2, 0, -.13, 0); E(cl, SH, 0, 0, 0, .07, .08, .055, .008); var f1 = grp(cl, s * .02, -.06, 0); f1.rotation.z = s * .15; cone(f1, SH2, .03, .12, 0, 0, 0, Math.PI, 0, .005).scale.z = .7; var f2 = grp(cl, -s * .035, -.04, 0); f2.rotation.z = -s * .4; cone(f2, SH2, .024, .1, 0, 0, 0, Math.PI, 0, .005).scale.z = .7; P(rig, 'arm', a, s, i); });
    var tl = grp(bd, 0, .2, -.38); var tb = chain(rig, tl, 7, .07, .055, .035, toon('#ffffff', { map: ringTex(c[0]), bump: .2 }), 'tail', [2.7, 0, 0], .008); for (var j = 1; j < 7; j++) tb[j].rotation.x = .55;
    var st = grp(tb[6], 0, -.06, 0); E(st, PO, 0, -.02, 0, .055, .065, .055, .008); cone(st, toon('#2a1a20'), .022, .1, 0, -.06, .02, Math.PI + .9, 0, .004); var drop = E(st, toon(c[2], { em: c[2], ei: 1 }), 0, -.13, .1, .015, .02, .015, 0); P(rig, 'blink', drop, 1);
    for (var q = 0; q < 3; q++) [-1, 1].forEach(function (s) { cone(bd, DK, .015, .05, s * (.04 + q * .05), .29, .02 - q * .1, -.3, s * .4, .003); });
    var H = E(bd, SH, 0, .21, .14, .15, .1, .1, 0); rig.H = H;
    [-1, 1].forEach(function (s) { var ch = grp(bd, s * .04, .14, .23); C(ch, DK, .04, .015, .01, .003).rotation.x = -.5; });
    return { head: H, body: B, ey: .3, gap: .44, es: .38, st: 'fierce', iris: c[2], mouth: 'fang', my: -.3, ms: .8, blush: false };
  }
  CUSB[63] = scorpX;

  // ---- TORTULIT : tortue avec un vrai petit jardin sur la carapace (arbre, fleurs, champignon, herbes)
  function hexTex(a, b) { var key = 'hex' + a; if (TX[key]) return TX[key]; var c = cv(256, 128), x = c.getContext('2d'); x.fillStyle = shade(a, -.3); x.fillRect(0, 0, 256, 128); for (var r = 0; r < 6; r++) for (var q = 0; q < 9; q++) { var cx = q * 32 + (r % 2) * 16, cy = r * 26 + 4; x.fillStyle = a; x.beginPath(); for (var i = 0; i < 6; i++) { var an = i * Math.PI / 3 + Math.PI / 6; x.lineTo(cx + Math.cos(an) * 14, cy + Math.sin(an) * 13); } x.fill(); x.fillStyle = b; x.globalAlpha = .45; x.beginPath(); for (var i2 = 0; i2 < 6; i2++) { var an2 = i2 * Math.PI / 3 + Math.PI / 6; x.lineTo(cx + Math.cos(an2) * 8, cy + Math.sin(an2) * 7); } x.fill(); x.globalAlpha = 1; } return (TX[key] = tex(c)); }
  function turtleX(rig, root, id, c) { var SK = toon('#ffffff', { map: bodyTex('#9aba60', '#d8e8a0', 'scale', null, false), bump: .08 }), SHL = toon('#ffffff', { map: hexTex('#7a6a38', '#c8b070'), bump: .3 }), BEL = toon('#e8d8a0'), SOIL = toon('#ffffff', { map: bodyTex('#5a3a22', '#5a3a22', 'rock', null, false), bump: .3 });
    var bd = grp(root, 0, 0, 0); rig.body = bd;
    var B = latheY(bd, SHL, 'tshell', [[0, .62], [.14, .6], [.27, .5], [.36, .34], [.4, .2], [.41, .14], [0, .14]], 0, 0, 0, 0, -.02, .62); rig.B = B; B.scale.set(.62, .62, .69);
    var rim = new T.Mesh(G('trim', function () { return new T.TorusGeometry(1, .07, 8, 36); }), toon('#c8b070')); rim.rotation.x = Math.PI / 2; rim.scale.set(.255, .285, .2); rim.position.set(0, .095, -.02); bd.add(rim); outline(rim, .006);
    E(bd, BEL, 0, .09, -.02, .23, .05, .26, .006);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .2, .09, q[1] * .16); C(l, SK, .07, .055, .06, .008); for (var n = -1; n <= 1; n++) E(l, toon('#f4ecd0'), n * .025, -.12, .05, .014, .012, .016, .003); P(rig, 'leg', l, q[0], i); });
    var tl = grp(bd, 0, .1, -.3); cone(tl, SK, .03, .08, 0, 0, 0, -1.9, 0, .005); P(rig, 'tailfan', tl, 1);
    var nk = grp(bd, 0, .17, .26); C(nk, SK, .08, .055, .05, .006).rotation.x = -1.1;
    var hd = grp(bd, 0, .24, .34); rig.head = hd; var H = E(hd, SK, 0, .04, 0, .14, .12, .13); rig.H = H; E(hd, toon('#bcd480'), 0, -.02, .09, .08, .045, .05, 0);
    var top = grp(bd, 0, .36, -.02); E(top, SOIL, 0, 0, 0, .19, .04, .2, .006);
    var tr = grp(top, -.05, .02, -.06); tube(tr, toon('#7a5030'), [[0, 0, 0], [.01, .1, 0], [-.01, .18, .01]], .018, .012, .004); [[0, .24, 0, .09], [-.06, .21, .02, .06], [.06, .2, -.02, .065], [0, .29, -.01, .06]].forEach(function (f) { E(tr, toon(c[0]), f[0], f[1], f[2], f[3], f[3] * .85, f[3], .008); }); P(rig, 'cap', tr, 1);
    for (var g = 0; g < 18; g++) { var ga = g * 2.39, gr = .07 + (g % 4) * .03; cone(top, toon(g % 2 ? '#6aa848' : '#88c860'), .01, .05 + (g % 3) * .02, Math.cos(ga) * gr, .02, Math.sin(ga) * gr, (g % 2 - .5) * .4, (g % 3 - 1) * .3, 0); }
    [[.1, .04, .07], [.12, .03, -.05], [-.1, .03, .1], [.02, .03, .14]].forEach(function (f, i) { var st = grp(top, f[0], f[1], f[2]); tube(st, toon('#4e8a3a'), [[0, 0, 0], [0, .05, 0]], .005, .005, 0); flower5(st, i % 2 ? c[2] : '#ffffff', 0, .055, 0, .7); P(rig, 'ear', st, i % 2 ? 1 : -1, i); });
    var mu = grp(top, -.12, .02, .03); C(mu, toon('#f4ecd8'), .04, .01, .012, .004).rotation.x = Math.PI; E(mu, toon('#e8a040'), 0, .04, 0, .03, .018, .03, .004);
    rockMesh(top, toon('#a8a8a0'), 160, 0, .06, .02, .12, .025, .018, .025, .004);
    return { head: H, body: B, ey: .15, gap: .42, es: .24, st: 'soft', iris: '#3a2a20', mouth: 'smile', my: -.3, ms: .8 };
  }
  CUSB[64] = turtleX;

  // ---- VASEGUEULE : gueule de boue toxique (énorme bouche ouverte vers le ciel, dents, langue, gouttes, bulles)
  function mudMouth(rig, root, id, c) { var MUD = toon('#ffffff', { map: bodyTex(c[0], c[1], 'rock', null, false), bump: .35 }), MUD2 = toon(c[1]), GL = toon(c[2], { em: c[2], ei: .9 }), TE = toon('#d8d0a0'), TG = toon('#a04a6a');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var TH = Math.PI / 2 + .35;
    var B = latheY(bd, MUD, 'vase', [[0, 0], [.42, .02], [.46, .14], [.38, .32], [.3, .44], [.31, .5], [0, .5]], 9, .03); rig.B = B;
    E(bd, MUD2, 0, .02, 0, .55, .03, .55, .008);
    var mo = grp(bd, 0, .53, .03); mo.rotation.x = TH;
    var lip = new T.Mesh(G('vlip2', function () { return new T.TorusGeometry(1, .13, 10, 36); }), MUD); lip.scale.set(.3, .28, .3); mo.add(lip); outline(lip, .012);
    E(mo, toon('#120c10'), 0, 0, .02, .29, .27, .06, 0); var gw = E(mo, GL, 0, 0, .1, .1, .09, .02, 0); P(rig, 'blink', gw, 1);
    for (var t = 0; t < 12; t++) { var a = t / 12 * 6.283, tg2 = grp(mo, 0, 0, 0); tg2.rotation.z = a - Math.PI / 2; cone(tg2, TE, .028, .08 + (t % 3) * .025, 0, .245, -.02, -1.15, 0, .004); }
    var tng = grp(bd, 0, .47, .28); tng.rotation.x = .9; E(tng, TG, 0, 0, .08, .08, .02, .14, .006); P(rig, 'ear', tng, 1, 0, { long: 1 });
    for (var d = 0; d < 8; d++) { var a2 = d * .8 + .2, dr = grp(bd, Math.cos(a2) * .33, .42 - (d % 3) * .06, Math.sin(a2) * .33); tube(dr, MUD2, [[0, 0, 0], [0, -.08, 0], [0, -.16 - (d % 2) * .06, 0]], .03, .02, .005); E(dr, MUD2, 0, -.2 - (d % 2) * .06, 0, .03, .035, .03, .004); }
    for (var b = 0; b < 7; b++) { var a3 = b * 1.9, rr = .025 + (b % 3) * .012, bb = E(bd, GL, Math.cos(a3) * .36, .12 + (b % 4) * .07, Math.sin(a3) * .38, rr, rr, rr, .004); P(rig, 'blink', bb, 1, b); }
    var hd = grp(bd, 0, .64, -.24); rig.head = hd; var H = E(hd, MUD, 0, .04, 0, .22, .1, .09); rig.H = H; [-1, 1].forEach(function (s) { E(hd, MUD, s * .12, .1, -.01, .07, .07, .06, .008); });
    return { head: H, body: B, ey: .35, gap: .4, es: .32, st: 'fierce', iris: c[2], mouth: 'none', blush: false };
  }
  CUSB[70] = mudMouth;

  // ---- AJOLITO / AJOLOTÓN : axolotls (tête plate et large, 3 branchies en plumes de chaque côté, queue à nageoire)
  function gill(rig, hd, s, i, len, MAIN, TIP, glow) { var g = grp(hd, s * .17, .12 - i * .045, -.04 - i * .01); g.rotation.set(-.2 + i * .25, s * .3, -s * (.5 + i * .5)); tube(g, MAIN, [[0, 0, 0], [0, len * .5, -.01], [0, len, -.02]], .012, .008, .004);
    for (var k = 0; k < 5; k++) [-1, 1].forEach(function (d) { var f = grp(g, 0, len * (.25 + k * .15), -.01); f.rotation.set(0, 0, d * .9); E(f, TIP, 0, .025, 0, .01, .03 - k * .002, .008, 0); });
    if (glow) E(g, toon('#fff0f8', { em: '#ff90d0', ei: .9 }), 0, len + .01, -.02, .02, .02, .02, 0); P(rig, 'gill', g, s, i); }
  function axoX(rig, root, id, c) { var big = id === 77, SKN = toon('#ffffff', { map: bodyTex(c[0], c[1], 'dots', shade(c[0], -.08), true), bump: .04 }), SKH = toon('#ffffff', { map: bodyTex(c[0], c[1], 'dots', shade(c[0], -.08), false), bump: .04 }), BEL = toon(c[1]), GC = toon(c[2]), FIN = toon(shade(c[2], .3)); FIN.transparent = true; FIN.opacity = .85;
    var bd = grp(root, 0, 0, 0), B, H, hd; rig.body = bd;
    if (!big) { B = E(bd, SKN, 0, .16, -.06, .14, .11, .24); rig.B = B;
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .12, .12, q[1] * .12 - .05); l.rotation.z = q[0] * .6; C(l, SKN, .08, .028, .022, .005); var hn = grp(l, 0, -.09, 0); for (var f = 0; f < 4; f++) { var fg = grp(hn, 0, 0, 0); fg.rotation.set(1.2, 0, (f - 1.5) * .35); C(fg, SKN, .03, .008, .006, .002); } P(rig, 'leg', l, q[0], i); });
      hd = grp(bd, 0, .2, .17); rig.head = hd; H = E(hd, SKH, 0, .04, 0, .19, .12, .15); rig.H = H;
      var tl = grp(bd, 0, .16, -.28); rig.tail = chain(rig, tl, 6, .06, .07, .015, SKN, 'tail', [1.7, 0, 0], .008, .45);
      var df = grp(bd, 0, .25, -.15); flat(df, FIN, 'axdf', [[0, 0], [.04, .04, .18, .03], [.24, 0]], .006, .004).rotation.set(0, Math.PI / 2, 0);
      for (var g2 = 0; g2 < 3; g2++) [-1, 1].forEach(function (s) { gill(rig, hd, s, g2, .11 - g2 * .015, GC, GC, false); });
      return { head: H, body: B, ey: .2, gap: .5, es: .18, st: 'dot', iris: '#000', mouth: 'smile', my: -.25, ms: 1.6 }; }
    B = E(bd, SKN, 0, .36, 0, .18, .23, .16); rig.B = B; E(bd, BEL, 0, .34, .08, .12, .17, .08, 0);
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .1, .18, 0); C(th, SKN, .1, .06, .05, .008); E(th, SKN, 0, -.12, .04, .06, .035, .08, .006); P(rig, 'leg', th, s, i); var a = grp(bd, s * .17, .46, .03); a.rotation.set(-.4, 0, s * .5); C(a, SKN, .13, .035, .03, .006); var hn = grp(a, 0, -.15, 0); for (var f = 0; f < 4; f++) { var fg = grp(hn, 0, 0, 0); fg.rotation.set(.2, 0, (f - 1.5) * .4); C(fg, SKN, .04, .01, .008, .003); } rig.hands.push(hn); P(rig, 'arm', a, s, i); });
    var tl2 = grp(bd, 0, .2, -.12); rig.tail = chain(rig, tl2, 7, .07, .08, .015, SKN, 'tail', [1.9, 0, 0], .008, .45);
    var dfn = grp(bd, 0, .58, -.12); flat(dfn, FIN, 'axdf3', [[0, 0], [.03, .04, .1, .04], [.2, -.22], [.08, -.24]], .006, .004).rotation.set(0, Math.PI / 2, 0);
    hd = grp(bd, 0, .66, .02); rig.head = hd; H = E(hd, SKH, 0, .05, 0, .24, .15, .17); rig.H = H;
    for (var g3 = 0; g3 < 3; g3++) [-1, 1].forEach(function (s) { gill(rig, hd, s, g3, .16 - g3 * .02, GC, toon(shade(c[2], .2)), true); });
    flower5(hd, '#fff4a0', .14, .17, .02, .9);
    var bub = E(rig.hands[0], toon('#c8f0ff', { em: '#60c8ff', ei: .35 }), 0, -.07, .04, .07, .07, .07, .005); bub.material.transparent = true; bub.material.opacity = .55; P(rig, 'blink', bub, 1);
    for (var z = 0; z < 4; z++) { var sp = grp(bd, Math.cos(z * 1.6) * .32, .4 + z * .1, Math.sin(z * 1.6) * .22); flat(sp, toon('#ffe8f8', { em: '#ff90d0', ei: .8 }), 'spk', starPts(.03, .012), .005, 0); P(rig, 'blink', sp, 1, z); }
    return { head: H, body: B, ey: .22, gap: .48, es: .2, st: 'dot', iris: '#000', mouth: 'smile', my: -.25, ms: 1.6 };
  }
  CUSB[76] = axoX; CUSB[77] = axoX;

  // ---- COLIBRILLO : colibri irisé (long bec, gorge rose qui brille, ailes ultra rapides avec traînée floue, queue fourchue)
  function iriTex(col) { var key = 'iri' + col; if (TX[key]) return TX[key]; var cc = cv(256, 128), x = cc.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#2ae0a0'); g.addColorStop(.5, col); g.addColorStop(1, '#1a7a6a'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); for (var i = 0; i < 260; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,60,80,.12)'; x.beginPath(); x.ellipse((i * 53) % 256, (i * 31) % 128, 5, 3, 0, 0, 7); x.fill(); } return (TX[key] = tex(cc)); }
  function hummer(rig, root, id, c) { var bd = grp(root, 0, .3, 0); rig.body = bd; rig.fly = 1;
    var IRI = toon('#ffffff', { map: iriTex(c[0]), bump: .05 }), WHT = toon('#f8f8ff'), GOR = toon(c[2], { em: c[2], ei: .45 }), BLK = toon('#1c1418');
    var B = E(bd, IRI, 0, .3, -.03, .11, .12, .15); rig.B = B; bd.rotation.x = .35; E(bd, WHT, 0, .25, .03, .08, .09, .09, 0);
    var hd = grp(bd, 0, .45, .07); rig.head = hd; var H = E(hd, IRI, 0, .03, 0, .13, .12, .12); rig.H = H;
    E(hd, GOR, 0, -.06, .06, .1, .06, .08, .006);
    var bk = grp(hd, 0, .01, .1); bk.rotation.x = 1.75; tube(bk, BLK, [[0, 0, 0], [0, .1, .005], [0, .22, .02]], .016, .004, .004);
    for (var k = 0; k < 4; k++) { var cr = grp(hd, (k - 1.5) * .015, .14, -.02 - k * .02); cr.rotation.set(-.6 - k * .25, 0, (k - 1.5) * .25); featherG(cr, k % 2 ? toon(c[1]) : GOR, .08 + k * .01, .025); }
    var BLUR = toon('#ffffff'); BLUR.transparent = true; BLUR.opacity = .28; BLUR.depthWrite = false; BLUR.side = T.DoubleSide;
    [-1, 1].forEach(function (s) { var w = grp(bd, s * .09, .38, -.03); w.rotation.set(0, s * .1, s * .4); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1);
      for (var f = 0; f < 5; f++) { var fg = grp(inn, .01 + f * .012, 0, -f * .004); fg.rotation.z = -1.3 + f * .18; featherG(fg, f % 2 ? IRI : toon(shade(c[0], -.15)), .2 + f * .02, .035); }
      var blur = flat(inn, BLUR, 'hblur', [[0, 0], [.28, -.06], [.3, .1, .2, .26], [0, 0]], .002, 0); blur.material = BLUR; blur.position.z = -.02;
      P(rig, 'wing', w, s, 0, { kind: 'feather', fq: 16 }); });
    var tf = tailFan(rig, bd, .22, -.15, 5, .14, [toon(shade(c[0], -.2)), IRI], -1.9); tf.children.forEach(function (fg) { fg.rotation.z *= 1.6; });
    [-1, 1].forEach(function (s) { var l = grp(bd, s * .04, .19, .02); C(l, BLK, .04, .008, .006, .003); });
    return { head: H, body: B, ey: .18, gap: .4, es: .26, st: 'big', iris: '#1a1a2a', mouth: 'none', blush: true };
  }
  CUSB[78] = hummer;
  // ================= LOT 6 : LÉGENDAIRES =================
  var BOLTP = [[-.04, 0], [.05, 0], [.02, .12], [.1, .12], [-.02, .34], [.01, .19], [-.08, .19]];
  function outDir(g, x, y, z, tx, ty, tz) { g.lookAt(tx, ty, tz); g.rotateX(Math.PI / 2); return g; }
  // ---- TEMPESTOR : oiseau-tonnerre (grandes ailes nuit à pointes électriques, crête d'éclairs, queue en éventail)
  function thunderX(rig, root, id, c) { var bd = grp(root, 0, .4, 0); rig.body = bd; rig.fly = 1;
    var GOLD = toon('#ffffff', { map: bodyTex('#f8c820', '#fff0a8', 'fur', null, true), bump: .12 }), CRM = toon('#fff4c0'), NAVY = toon('#24245a'), NAVY2 = toon('#34347a'), CY = toon('#80f0ff', { em: '#40d0ff', ei: 1 }), BK = toon('#ffb030');
    var B = E(bd, GOLD, 0, .42, -.02, .17, .27, .19); rig.B = B; bd.rotation.x = .12;
    for (var f = 0; f < 6; f++) E(bd, CRM, (f % 3 - 1) * .07, .5 - Math.floor(f / 3) * .09, .16, .07, .07, .05, .006);
    var hd = grp(bd, 0, .74, .08); rig.head = hd; var H = E(hd, GOLD, 0, .06, 0, .18, .16, .17); rig.H = H;
    beakG(hd, toon('#e8b040'), .03, .13, .13, .09); [-1, 1].forEach(function (s) { E(hd, GOLD, s * .08, .13, .1, .07, .025, .05, .006).rotation.z = s * .45; });
    for (var k = 0; k < 5; k++) { var cr = grp(hd, (k - 2) * .035, .2, -.04 - Math.abs(k - 2) * .02); cr.rotation.set(-.5 - Math.abs(k - 2) * .15, 0, (k - 2) * .28); flat(cr, CY, 'bolt2', BOLTP, .02, .006).scale.setScalar(.75 - Math.abs(k - 2) * .1); }
    [-1, 1].forEach(function (s) { var w = grp(bd, s * .16, .58, -.04); w.rotation.set(-.2, s * .35, 0); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1);
      for (var i = 0; i < 8; i++) { var t = i / 7, fg = grp(inn, .02 + t * .05, -.02 - t * .1, -i * .006); fg.rotation.z = -1.05 - t * .95; var L = .5 + Math.sin(t * 2.6) * .22; featherG(fg, i % 2 ? NAVY : NAVY2, L, .09); var tip = grp(fg, .02, L * .95, .01); flat(tip, CY, 'bolt2', BOLTP, .02, .005).scale.setScalar(.5); }
      for (var j = 0; j < 5; j++) { var t2 = j / 4, cg = grp(inn, .02 + t2 * .03, -.01 - t2 * .05, .02); cg.rotation.z = -1.1 - t2 * .8; featherG(cg, GOLD, .22, .07); }
      P(rig, 'wing', w, s, 0, { kind: 'feather', fq: 2.2 }); });
    var tf = tailFan(rig, bd, .22, -.18, 7, .34, [NAVY, NAVY2], -2.3); for (var q = 0; q < 3; q++) { var tb = grp(tf, (q - 1) * .12, .38, .01); tb.rotation.z = -(q - 1) * .3; flat(tb, CY, 'bolt2', BOLTP, .02, .005).scale.setScalar(.6); }
    birdFeet(rig, bd, .08, .16, 1.4, BK, true);
    for (var z = 0; z < 4; z++) { var sp = grp(bd, Math.cos(z * 1.6) * .55, .3 + (z % 4) * .15, Math.sin(z * .8) * .35); sp.rotation.z = z; flat(sp, CY, 'bolt2', BOLTP, .01, 0).scale.setScalar(.35); P(rig, 'blink', sp, 1, z); }
    return { head: H, body: B, ey: .18, gap: .42, es: .26, st: 'fierce', iris: '#40e0ff', mouth: 'none', blush: false };
  }
  // ---- GLACIOR : lion de glace en armure d'acier (crinière d'éclats, crêtes de cristal, couronne)
  function iceLion(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd;
    var FUR = toon('#ffffff', { map: bodyTex('#a8e8f8', '#ffffff', 'fur', null, true), bump: .12 }), STEEL = toon('#ffffff', { map: bodyTex('#6e7e98', '#9aaac0', 'metal', null, false), bump: .15 }), ICE = toon('#c8f4ff', { em: '#60c8ff', ei: .45 }), WH = toon('#f4fcff'), CRG = G('crys', function () { var g = new T.OctahedronGeometry(1, 0); g.scale(.4, 1, .4); return g; });
    ICE.transparent = true; ICE.opacity = .88;
    function crys(par, x, y, z, s, rx, rz) { var m = new T.Mesh(CRG, ICE); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(rx || 0, 0, rz || 0); par.add(m); outline(m, .006); return m; }
    var B = E(bd, FUR, 0, .44, -.02, .22, .22, .34); rig.B = B;
    E(bd, STEEL, 0, .6, -.04, .19, .07, .27, .01); E(bd, STEEL, 0, .44, .3, .15, .17, .06, .01); E(bd, toon('#c8f4ff', { em: '#80e0ff', ei: .9 }), 0, .46, .36, .05, .05, .02, .004);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (q, i) { var l = grp(bd, q[0] * .13, .36, q[1] * .22); C(l, FUR, .28, .075, .065, .01); E(l, STEEL, 0, -.14, .02, .08, .1, .08, .008); pawG(l, WH, -.33, .02, 1.25, { claw: ICE }); P(rig, 'leg', l, q[0], i); });
    for (var s2 = 0; s2 < 7; s2++) { var u = s2 / 6; crys(bd, 0, .66 + Math.sin(u * Math.PI) * .03, .2 - u * .5, .07 + Math.sin(u * Math.PI) * .07, -.4 - u * .6, 0); }
    var hd = grp(bd, 0, .72, .34); rig.head = hd; var H = E(hd, FUR, 0, .06, 0, .2, .18, .19); rig.H = H;
    E(hd, WH, 0, .0, .14, .1, .075, .08, .006); E(hd, toon('#2a3448'), 0, .04, .22, .03, .022, .02, .003);
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .13, .2, -.02); E(e, FUR, 0, 0, 0, .05, .05, .02, .008); P(rig, 'ear', e, s); });
    for (var m = 0; m < 30; m++) { var rr = m < 18 ? .19 : .14, a = (m < 18 ? m / 18 : (m - 18) / 12 + .04) * 6.283, px = Math.cos(a) * rr, py = .04 + Math.sin(a) * rr * .95, sp = cone(hd, ICE, .05, (m < 18 ? .24 : .17) + (m % 3) * .05, px, py, m < 18 ? -.1 : -.05, 0, 0, .004); sp.lookAt(px * 6, py * 6 - .2, -1.2); sp.rotateX(Math.PI / 2); }
    for (var k = 0; k < 5; k++) crys(hd, (k - 2) * .06, .24 + (k === 2 ? .04 : 0), -.02, .05 + (k === 2 ? .04 : 0), 0, -(k - 2) * .3);
    var tl = grp(bd, 0, .5, -.34); rig.tail = chain(rig, tl, 6, .08, .05, .03, FUR, 'tail', [2.2, 0, 0], .008); crys(rig.tail[5], 0, -.08, 0, .09, Math.PI, 0);
    for (var z = 0; z < 10; z++) { var fr = E(bd, toon('#ffffff', { em: '#c0f0ff', ei: .8 }), Math.cos(z * 1.7) * .4, .2 + (z % 5) * .14, Math.sin(z * 1.7) * .45, .014, .014, .014, 0); P(rig, 'blink', fr, 1, z); }
    return { head: H, body: B, ey: .16, gap: .42, es: .23, st: 'fierce', iris: '#c8ffff', mouth: 'fang', my: -.45, blush: false };
  }
  // ---- MONSTRO : titan dragon du chaos (debout, cœur rouge qui brille, cornes d'or, grandes ailes, queue à pointes)
  function chaosX(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd; var k = 1.3;
    var SC = toon('#ffffff', { map: bodyTex('#302040', '#5a2840', 'scale', null, true), bump: .08 }), BEL = toon('#4a2034'), RED = toon('#ff2040', { em: '#c01030', ei: 1 }), GOLD = toon('#f8d030', { em: '#6a4a00', ei: .3 }), CLAW = toon('#f4ecd0'), MEM = toon('#a01838'); MEM.side = T.DoubleSide;
    var B = E(bd, SC, 0, .55 * k, 0, .28 * k, .34 * k, .24 * k); rig.B = B; E(bd, BEL, 0, .52 * k, .14, .2 * k, .28 * k, .14, 0);
    for (var r = 0; r < 5; r++) tube(bd, toon('#2a1020'), [[-.18 * k, (.36 + r * .1) * k, .22 * k], [0, (.34 + r * .1) * k, .27 * k], [.18 * k, (.36 + r * .1) * k, .22 * k]], .008, .008, 0);
    var core = E(bd, RED, 0, .72 * k, .3 * k, .07, .07, .04, .006); P(rig, 'blink', core, 1); var rg = new T.Mesh(G('crr', function () { return new T.TorusGeometry(1, .15, 6, 24); }), GOLD); rg.scale.setScalar(.1); rg.position.set(0, .72 * k, .29 * k); bd.add(rg);
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .17 * k, .3 * k, 0); E(th, SC, 0, 0, 0, .13 * k, .17 * k, .15 * k, .01); var sh = grp(th, 0, -.15 * k, .03); C(sh, SC, .14 * k, .08, .065, .01); pawG(sh, SC, -.2 * k, .05, 1.7, { claw: GOLD }); P(rig, 'leg', th, s, i); });
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .3 * k, .78 * k, .04); a.rotation.set(-.4, 0, s * .45); E(a, SC, 0, -.03, 0, .1, .1, .1, .01); C(a, SC, .22 * k, .07, .06, .01); var fa = grp(a, 0, -.26 * k, 0); fa.rotation.x = -.6; C(fa, SC, .18 * k, .06, .05, .008); var hn = E(fa, SC, 0, -.22 * k, 0, .07, .06, .07, .008); for (var f = -1; f <= 1; f++) cone(hn, CLAW, .25, .9, f * .5, -.3, .5, 2.6, 0, .002).scale.setScalar(.1);
      for (var p = 0; p < 3; p++) cone(a, GOLD, .03, .12, s * .06, -.02 - p * .06, -.06, -.8, s * .9, .004); P(rig, 'arm', a, s, i); });
    var hd = grp(bd, 0, 1.0 * k, .1); rig.head = hd; var H = E(hd, SC, 0, .08, 0, .2, .17, .19); rig.H = H;
    E(hd, SC, 0, .02, .16, .13, .09, .12, .008); E(hd, BEL, 0, -.05, .15, .11, .04, .1, .006); [-1, 1].forEach(function (s) { cone(hd, CLAW, .015, .05, s * .06, -.03, .25, Math.PI, 0, .003); E(hd, toon('#1a0a14'), s * .045, .06, .27, .012, .008, .008, 0); E(hd, SC, s * .1, .16, .1, .07, .025, .05, .006).rotation.z = s * .4; });
    [-1, 1].forEach(function (s) { horn(hd, GOLD, s * .12, .2, -.06, .32, .04, s, 1.8); horn(hd, GOLD, s * .17, .12, -.1, .15, .025, s, 1); });
    for (var q = 0; q < 8; q++) { var u = q / 7, sp = cone(bd, q % 2 ? RED : toon('#1a0a14'), .04, .14 - u * .05, 0, (.95 - u * .5) * k, (-.2 - u * .05) * k, -.6 - u * .4, 0, .005); }
    batWing(rig, bd, .22 * k, .85 * k, -.12, 1.6, GOLD, MEM);
    var tl = grp(bd, 0, .3 * k, -.25 * k); rig.tail = chain(rig, tl, 8, .11 * k, .1 * k, .03, SC, 'tail', [2.1, 0, 0], .01); var tp = grp(rig.tail[7], 0, -.08, 0); for (var t = 0; t < 5; t++) { var a2 = t * 1.26; cone(tp, t % 2 ? GOLD : RED, .03, .14, Math.cos(a2) * .03, 0, Math.sin(a2) * .03, Math.sin(a2) * 1.2, -Math.cos(a2) * 1.2, .004); }
    return { head: H, body: B, ey: .2, gap: .42, es: .2, st: 'fierce', iris: '#f8d030', mouth: 'fang', my: -.3, blush: false };
  }
  // ---- MISTRO : gardienne céleste (féline ailée qui flotte, oreilles-rubans, auréole, 4 ailes irisées, longue queue)
  function graceX(rig, root, id, c) { var bd = grp(root, 0, .3, 0); rig.body = bd; rig.fly = 1.2;
    var WH = toon('#ffffff', { map: bodyTex('#f8f2ff', '#ffffff', 'fur', null, false), bump: .08 }), VI = toon('#c070f0', { em: '#8040c0', ei: .35 }), PK = toon('#f8a0d0'), GEM = toon('#ff80d0', { em: '#ff40c0', ei: 1 }), HAL = toon('#ffe8f8', { em: '#ff90e0', ei: 1 });
    var B = E(bd, WH, 0, .38, -.06, .14, .16, .2); rig.B = B; E(bd, WH, 0, .46, .1, .1, .1, .08, .006);
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .07, .32, .08); l.rotation.x = .3; C(l, WH, .18, .035, .025, .006); E(l, PK, 0, -.2, .01, .035, .025, .04, .005); P(rig, 'arm', l, s, i); var b = grp(bd, s * .08, .3, -.16); b.rotation.x = 1.1; C(b, WH, .14, .04, .025, .006); P(rig, 'leg', b, s, i); });
    var hd = grp(bd, 0, .66, .08); rig.head = hd; var H = E(hd, WH, 0, .06, 0, .19, .17, .17); rig.H = H;
    E(hd, WH, 0, .0, .13, .07, .05, .05, 0); E(hd, PK, 0, .03, .175, .02, .015, .012, .003);
    var gm = E(hd, GEM, 0, .17, .14, .028, .036, .015, .004); P(rig, 'blink', gm, 1);
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .12, .18, -.03); e.rotation.set(-.4, 0, -s * .5); E(e, WH, 0, .1, 0, .045, .13, .02, .007); E(e, PK, 0, .1, .012, .03, .1, .01, 0); var rb = grp(e, 0, .2, 0); chain(rig, rb, 6, .07, .018, .01, VI, 'ant', [1.2, 0, -s * .3], .004, .4); P(rig, 'ear', e, s, 0, { long: 1 }); });
    var crn = grp(hd, 0, .21, -.02); for (var q = 0; q < 5; q++) cone(crn, VI, .015, .05 + (q === 2 ? .04 : 0), (q - 2) * .03, 0, -Math.abs(q - 2) * .01, 0, -(q - 2) * .25, .003);
    var hl = new T.Mesh(G('halo', function () { return new T.TorusGeometry(1, .07, 8, 40); }), HAL); hl.rotation.x = Math.PI / 2 - .3; hl.scale.setScalar(.15); hl.position.set(0, .34, -.06); hd.add(hl); P(rig, 'cap', hl, 1);
    var WUP = [[0, 0], [.12, .4, .42, .5], [.5, .25, .12, .02]], WLO = [[0, 0], [.32, -.04, .36, -.26], [.14, -.3, 0, 0]];
    function wp(x, P2) { P2.path(); x.save(); x.clip(); var o = P2.M(0, 0), g = x.createRadialGradient(o[0], o[1], 2, o[0], o[1], P2.W * 1.1); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.5, 'rgba(248,170,220,.85)'); g.addColorStop(1, 'rgba(180,110,240,.9)'); x.fillStyle = g; x.fillRect(0, 0, P2.W, P2.H); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3; for (var v = 6; v < P2.poly.length - 4; v += 6) { x.beginPath(); x.moveTo(o[0], o[1]); x.lineTo(P2.poly[v][0], P2.poly[v][1]); x.stroke(); } x.lineWidth = 8; x.strokeStyle = 'rgba(200,120,250,.9)'; P2.path(); x.stroke(); x.restore(); }
    var WMU = toon('#ffffff', { map: shapeTex('mwu', WUP, wp) }), WML = toon('#ffffff', { map: shapeTex('mwl', WLO, wp) }); [WMU, WML].forEach(function (m) { m.bumpMap = null; m.transparent = true; m.opacity = .85; m.side = T.DoubleSide; m.emissive = new T.Color('#401860'); m.emissiveIntensity = .4; m.userData.em0 = m.emissive.clone(); m.userData.ei0 = .4; });
    [-1, 1].forEach(function (s) { var w = grp(bd, s * .06, .48, -.1); w.rotation.set(-.15, s * -.5, s * .1); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1); var u = flat(inn, WMU, 'mwu', WUP, .006, .005); u.material = WMU; u.scale.setScalar(1.25); var lo = flat(inn, WML, 'mwl', WLO, .006, .005); lo.material = WML; lo.scale.setScalar(1.1); lo.position.z = -.008; P(rig, 'wing', w, s, 0, { kind: 'fairy', fq: 1.8 }); });
    var tl = grp(bd, 0, .3, -.24); rig.tail = chain(rig, tl, 9, .07, .04, .012, WH, 'tail', [2.3, 0, 0], .006); var tp = grp(rig.tail[8], 0, -.05, 0); var cres = flat(tp, VI, 'moon', (function () { var p = []; for (var i = 0; i <= 16; i++) { var a = -1.9 + i / 16 * 3.8; p.push([Math.cos(a) * .07, Math.sin(a) * .07]); } for (var j = 16; j >= 0; j--) { var a2 = -1.6 + j / 16 * 3.2; p.push([Math.cos(a2) * .055 + .03, Math.sin(a2) * .055]); } return p; })(), .01, .004); cres.scale.setScalar(1.3);
    for (var z = 0; z < 7; z++) { var st = grp(bd, Math.cos(z * .9) * .38, .25 + (z % 4) * .13, Math.sin(z * .9) * .3); flat(st, toon('#fff0fc', { em: '#ff90e0', ei: .9 }), 'spk', starPts(.03, .012), .005, 0); P(rig, 'blink', st, 1, z); }
    return { head: H, body: B, ey: .12, gap: .4, es: .27, st: 'soft', iris: '#a050e0', mouth: 'small', my: -.4 };
  }
  // ---- OMNISTRO : petit créateur cosmique (corps galaxie, cornes de lumière, 3e œil, anneaux, ailes d'éclats, couronne de cristaux)
  function galTex() { if (TX.gal) return TX.gal; var c = cv(512, 256), x = c.getContext('2d'), r = mulb(60); x.fillStyle = '#0c0a1c'; x.fillRect(0, 0, 512, 256); [['#f040c0', 120, 90], ['#40f0ff', 340, 150], ['#8040ff', 250, 60], ['#f040c0', 430, 200]].forEach(function (n) { var g = x.createRadialGradient(n[1], n[2], 4, n[1], n[2], 110); g.addColorStop(0, n[0] + 'aa'); g.addColorStop(1, n[0] + '00'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); }); for (var i = 0; i < 380; i++) { x.fillStyle = 'rgba(255,255,255,' + (.4 + r() * .6) + ')'; x.beginPath(); x.arc(r() * 512, r() * 256, r() < .08 ? 2.2 : .9, 0, 7); x.fill(); } return (TX.gal = tex(c)); }
  function cosmicX(rig, root, id, c) { var bd = grp(root, 0, .2, 0); rig.body = bd; rig.fly = 1.2;
    var GAL = toon('#ffffff', { map: galTex() }); GAL.bumpMap = null; GAL.emissive = new T.Color('#ffffff'); GAL.emissiveMap = GAL.map; GAL.emissiveIntensity = .45; GAL.userData.em0 = GAL.emissive.clone(); GAL.userData.ei0 = .45;
    var MG = toon('#f040c0', { em: '#f040c0', ei: 1 }), CY = toon('#40f0ff', { em: '#40f0ff', ei: 1 });
    var B = E(bd, GAL, 0, .22, -.02, .14, .15, .14); rig.B = B;
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .12, .28, .03); a.rotation.z = s * .6; C(a, GAL, .09, .03, .022, .005); E(a, CY, 0, -.1, 0, .025, .025, .025, .004); P(rig, 'arm', a, s, i); var l = grp(bd, s * .07, .1, .02); C(l, GAL, .07, .035, .028, .005); P(rig, 'leg', l, s, i); });
    var hd = grp(bd, 0, .48, .03); rig.head = hd; var H = E(hd, GAL, 0, .04, 0, .22, .2, .2); rig.H = H;
    [-1, 1].forEach(function (s) { horn(hd, MG, s * .12, .18, -.04, .22, .03, s, 1.4); horn(hd, CY, s * .19, .08, -.06, .12, .02, s, .9); });
    var ey3 = E(hd, CY, 0, .16, .17, .03, .04, .015, .004); P(rig, 'blink', ey3, 1); var er = new T.Mesh(G('crr', function () { return new T.TorusGeometry(1, .15, 6, 24); }), MG); er.scale.setScalar(.05); er.position.set(0, .16, .175); hd.add(er);
    var crw = grp(hd, 0, .3, 0); crw.rotation.x = Math.PI / 2; for (var q = 0; q < 6; q++) { var a2 = q / 6 * 6.283, m = new T.Mesh(G('crys', function () { var g = new T.OctahedronGeometry(1, 0); g.scale(.4, 1, .4); return g; }), q % 2 ? MG : CY); m.position.set(Math.cos(a2) * .16, Math.sin(a2) * .16, 0); m.rotation.x = -Math.PI / 2; m.scale.setScalar(.045); crw.add(m); outline(m, .004); } P(rig, 'spin', crw, 1);
    [-1, 1].forEach(function (s) { var w = grp(bd, s * .1, .32, -.08); w.rotation.set(0, s * -.4, s * .2); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1); for (var f = 0; f < 3; f++) { var fg = grp(inn, 0, 0, 0); fg.rotation.z = -.4 - f * .45; flat(fg, f % 2 ? CY : MG, 'shard', [[0, 0], [.05, .1], [0, .34], [-.05, .1]], .01, .004).scale.setScalar(1 - f * .15); } P(rig, 'wing', w, s, 0, { kind: 'fairy', fq: 2.5 }); });
    [['#f040c0', 1.4, .15], ['#40f0ff', 1.75, -.2]].forEach(function (rr, i) { var rg = new T.Mesh(G('ringb', function () { return new T.TorusGeometry(1, .05, 8, 40); }), toon(rr[0], { em: rr[0], ei: 1 })); rg.scale.setScalar(.3); rg.position.y = .22; rg.rotation.set(rr[1], rr[2], 0); bd.add(rg); P(rig, 'spin', rg, i ? -1 : 1); });
    var tl = grp(bd, 0, .16, -.12); rig.tail = chain(rig, tl, 5, .06, .04, .015, GAL, 'tail', [2.2, 0, 0], .005); flat(grp(rig.tail[4], 0, -.05, 0), CY, 'spk', starPts(.05, .02), .01, .004);
    return { head: H, body: B, ey: .02, gap: .42, es: .3, st: 'big', iris: '#40f0ff', mouth: 'small', my: -.38, blush: false };
  }
  // ---- KRAKANOX : kraken-dragon contaminé (tête de dragon, 8 tentacules à ventouses, ailes en lambeaux, veines toxiques)
  function krakenX(rig, root, id, c) { var bd = grp(root, 0, .55, 0); rig.body = bd; rig.fly = .5;
    var SC = toon('#ffffff', { map: bodyTex('#14221a', '#243a24', 'scale', null, false), bump: .1 }), GL = toon('#b0ff40', { em: '#80ff20', ei: 1 }), PU = toon('#a040f0', { em: '#6020a0', ei: .5 }), TEN = toon('#ffffff', { map: ringTex('#1e3020'), bump: .2 }), MEM = toon('#4a2a6a'); MEM.side = T.DoubleSide; MEM.transparent = true; MEM.opacity = .9;
    var B = latheY(bd, SC, 'kmant2', [[0, .25], [.24, .3], [.31, .5], [.29, .7], [.22, .92], [.12, 1.12], [.04, 1.26], [0, 1.3]], 0, 0, 0, 0, 0, 0, .01); B.rotation.x = -.55; B.position.set(0, .12, .02); rig.B = B;
    [-1, 1].forEach(function (s) { var fn = grp(bd, s * .14, 1.0, -.32); fn.rotation.set(-.6, 0, -s * .35); var fi = grp(fn, 0, 0, 0); fi.scale.set(s, 1, 1); fi.rotation.y = Math.PI / 2; flat(fi, MEM, 'kfin', [[0, -.15], [.32, -.02], [.2, .12], [.04, .18]], .012, .006); });
    for (var v2 = 0; v2 < 5; v2++) tube(bd, GL, [[0, .75 + v2 * .02, .25 - v2 * .1], [(v2 % 2 - .5) * .2, .95 + v2 * .04, .05 - v2 * .12], [(v2 % 2 - .5) * .1, 1.15, -.35]], .008, .004, 0);
    for (var v = 0; v < 6; v++) { var a = v * 1.05; tube(bd, GL, [[Math.cos(a) * .2, .75, Math.sin(a) * .18], [Math.cos(a) * .29, .55, Math.sin(a) * .26], [Math.cos(a) * .25, .35, Math.sin(a) * .22]], .01, .006, 0); }
    var hd = grp(bd, 0, .88, .26); rig.head = hd; hd.scale.setScalar(1.3); var H = dragonHead(rig, hd, SC, toon('#0a140c'), toon('#e8f0d0'), .16, { sl: 1.1 }); rig.H = H; mus(bd, SC, [0, .72, .16], [0, .86, .26], .13, .12);
    [-1, 1].forEach(function (s) { var br = E(hd, toon('#0a140c'), s * .07, .12, .12, .08, .022, .05, .005); br.rotation.z = -s * .4; }); [-1, 1].forEach(function (s) { E(hd, GL, s * .045, -.02, .35, .012, .008, .008, 0); horn(hd, PU, s * .13, .16, -.06, .3, .035, s, 2.2); horn(hd, toon('#1a2a1a'), s * .18, .06, -.1, .14, .02, s, 1); });
    for (var q = 0; q < 7; q++) { var u = q / 6, sp = cone(bd, GL, .03, .12 - u * .04, 0, .88 - u * .1, -.05 - u * .26, -.4 - u * .9, 0, .004); }
    for (var t = 0; t < 8; t++) { var a2 = t / 8 * 6.283, g = grp(bd, Math.cos(a2) * .2, .32, Math.sin(a2) * .2); g.rotation.y = Math.atan2(-Math.cos(a2), -Math.sin(a2)); var tb = chain(rig, g, 8, .095, .085, .016, SC, 'tent', [.75, 0, 0], .008); for (var j = 2; j < 8; j++) tb[j].rotation.x = -.16 - j * .012; for (var sk = 1; sk < 8; sk++) [-1, 1].forEach(function (s) { var su = E(tb[sk], toon('#c8d890'), s * (.04 - sk * .004), -.05, .05 - sk * .005, .016 - sk * .0013, .014 - sk * .0012, .008, .002); su.rotation.x = .3; }); E(tb[7], GL, 0, -.1, 0, .02, .025, .02, 0); }
    batWing(rig, bd, .25, .75, -.15, 1.2, toon('#1a2a1a'), MEM);
    for (var d = 0; d < 6; d++) { var dr = E(bd, GL, Math.cos(d * 1.1) * .28, .3 + (d % 3) * .08, Math.sin(d * 1.1) * .26, .02, .03, .02, 0); P(rig, 'blink', dr, 1, d); }
    return { head: H, body: B, ey: .22, gap: .44, es: .22, st: 'fierce', iris: '#b0ff40', mouth: 'fang', my: -.35, blush: false };
  }
  CUSB[56] = thunderX; CUSB[57] = iceLion; CUSB[58] = chaosX; CUSB[59] = graceX; CUSB[60] = cosmicX; CUSB[75] = krakenX;
  // ================= LOT 7 : ANATOMIE (vraies pattes, museaux, mèches de poils) =================
  // tube à rayons variables (membres musclés), bouts arrondis
  function tubeR(par, mat, pts, rads, ow, sz) { var key = 'tr' + JSON.stringify(pts) + JSON.stringify(rads) + (sz || 1); var g = G(key, function () { var cu = new T.CatmullRomCurve3(pts.map(function (q) { return new T.Vector3(q[0], q[1], q[2]); })), N = 52, RS = 22, tg = new T.TubeGeometry(cu, N, 1, RS, false), ps = tg.attributes.position, n = rads.length - 1;
      for (var i = 0; i <= N; i++) { var t = i / N, f = t * n, a = Math.min(n - 1, Math.floor(f)), u = f - a, uu = u * u * (3 - 2 * u), rr = rads[a] + (rads[a + 1] - rads[a]) * uu, c = cu.getPointAt(t); for (var j = 0; j <= RS; j++) { var k = i * (RS + 1) + j, dx = ps.getX(k) - c.x, dy = ps.getY(k) - c.y, dz = ps.getZ(k) - c.z; ps.setXYZ(k, c.x + dx * rr, c.y + dy * rr, c.z + dz * rr * (sz || 1)); } }
      tg.computeVertexNormals(); var pl = []; for (var q = 0; q <= 24; q++) { var tq = q / 24, fq = tq * n, aq = Math.min(n - 1, Math.floor(fq)), uq = fq - aq, uuq = uq * uq * (3 - 2 * uq), cq = cu.getPointAt(tq); pl.push([cq.x, cq.y, cq.z, rads[aq] + (rads[aq + 1] - rads[aq]) * uuq]); } tg.userData.sdf = { t: 'p', p: pl, sz: sz || 1 }; return tg; }); var m = new T.Mesh(g, mat); m.castShadow = true; if (ow !== 0) outline(m, ow || .01); par.add(m);
    E(par, mat, pts[0][0], pts[0][1], pts[0][2], rads[0], rads[0], rads[0] * (sz || 1), 0); var e = pts[pts.length - 1], re = rads[rads.length - 1]; E(par, mat, e[0], e[1], e[2], re, re, re * (sz || 1), 0); return m; }
  // mèche de poils courbée (géométrie partagée), orientée selon dir
  var TUFTG = null; function tuftGeo() { if (TUFTG) return TUFTG; var pts = [], i; for (i = 0; i <= 6; i++) { var t = i / 6; pts.push(new T.Vector3(0, t, t * t * .35)); } var cu = new T.CatmullRomCurve3(pts), g = new T.TubeGeometry(cu, 10, 1, 7, false), ps = g.attributes.position; for (i = 0; i <= 10; i++) { var tt = i / 10, c = cu.getPointAt(tt), rr = .55 * Math.pow(1 - tt, .9) + .01; for (var j = 0; j <= 7; j++) { var k = i * 8 + j; ps.setXYZ(k, c.x + (ps.getX(k) - c.x) * rr, c.y + (ps.getY(k) - c.y) * rr, c.z + (ps.getZ(k) - c.z) * rr); } } g.computeVertexNormals(); return (TUFTG = g); }
  var _up = new T.Vector3(0, 1, 0);
  function tuft(par, mat, x, y, z, dx, dy, dz, len, w, roll, ow) { var m = new T.Mesh(tuftGeo(), mat); m.position.set(x, y, z); var d = new T.Vector3(dx, dy, dz).normalize(); m.quaternion.setFromUnitVectors(_up, d); m.rotateY(roll || 0); m.scale.set(w, len, w); m.castShadow = true; if (ow !== 0) outline(m, ow || .005); par.add(m); return m; }
  // touffe : n mèches autour d'une direction
  function tufts(par, mat, x, y, z, dx, dy, dz, n, len, w, spread, seed) { var r = mulb(seed || 7), d = new T.Vector3(dx, dy, dz).normalize(), a = new T.Vector3(1, 0, 0); if (Math.abs(d.x) > .9) a.set(0, 1, 0); var u = new T.Vector3().crossVectors(d, a).normalize(), v = new T.Vector3().crossVectors(d, u);
    for (var i = 0; i < n; i++) { var an = i / n * 6.283 + r(), sp = (spread || .5) * (.4 + r() * .6), q = d.clone().addScaledVector(u, Math.cos(an) * sp).addScaledVector(v, Math.sin(an) * sp); tuft(par, mat, x + (r() - .5) * w * 2, y + (r() - .5) * w * 2, z + (r() - .5) * w * 2, q.x, q.y, q.z, len * (.7 + r() * .5), w * (.8 + r() * .4), an + Math.PI, .004); } }
  // patte de quadrupède : épaule/cuisse musclée, coude/jarret, patte avec doigts (ou sabot)
  // tête de dragon sculptée : crâne, museau long, arête du nez, arcades lourdes, pommettes, mâchoire qui s'ouvre (anime 'jaw'), dents en rangées
  function dragonHead(rig, hd, SK, DK, TE, r, o) { o = o || {}; var sl = o.sl || 1, H = E(hd, SK, 0, 0, 0, r * 1.0, r * .82, r * .92);
    mus(hd, SK, [0, -r * .12, r * .35], [0, -r * .26, r * (1.3 * sl)], r * .44, r * .36); mus(hd, SK, [0, r * .14, r * .45], [0, -r * .06, r * (1.25 * sl)], r * .2, r * .22);
    [-1, 1].forEach(function (s) { E(hd, SK, s * r * .16, -r * .14, r * (1.28 * sl), r * .1, r * .09, r * .1, .004); E(hd, DK, s * r * .14, -r * .1, r * (1.36 * sl), r * .04, r * .03, r * .03, 0);
      mus(hd, SK, [s * r * .2, r * .52, r * .62], [s * r * .62, r * .48, r * .2], r * .16, r * .13); mus(hd, SK, [s * r * .55, -r * .2, r * .3], [s * r * .72, -r * .02, -r * .25], r * .2, r * .17); E(hd, SK, s * r * .62, -r * .38, r * .05, r * .18, r * .2, r * .26, .004);
      for (var q = 0; q < 6; q++) { var z = r * (1.15 * sl - q * .16), tt = cone(hd, TE, r * .045, r * (.16 - Math.abs(q - 1) * .015), s * r * (.3 - q * .012 * 0), -r * .42, z, Math.PI, 0, .002); tt.rotation.z = s * .12; } });
    var jw = grp(hd, 0, -r * .42, r * .18); jw.rotation.x = .16 + (o.open || 0); mus(jw, SK, [0, 0, 0], [0, -r * .06, r * (1.02 * sl)], r * .36, r * .22); [-1, 1].forEach(function (s) { mus(jw, SK, [s * r * .32, r * .02, -r * .1], [s * r * .22, -r * .05, r * .55], r * .14, r * .12); for (var q = 0; q < 5; q++) cone(jw, TE, r * .04, r * .12, s * r * .24, r * .06, r * (.95 * sl - q * .17), 0, s * .1, .002); });
    E(jw, DK, 0, r * .1, r * .5 * sl, r * .24, r * .06, r * .5 * sl, 0); E(jw, toon('#c02848'), 0, r * .12, r * .45 * sl, r * .14, r * .04, r * .36 * sl, 0); P(rig, 'jaw', jw, 1);
    return H; }
  // ---- KIT D'ANATOMIE : muscles tendus entre deux points (fondus dans la peau par la sculpture)
  var _Y = new T0.Vector3(0, 1, 0);
  function mus(par, mat, a, b, rx, rz, ow) { var d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() / 2 || .001; var m = E(par, mat, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, rx, L + Math.min(rx, rz) * .35, rz === undefined ? rx : rz, ow === undefined ? .006 : ow); m.quaternion.setFromUnitVectors(_Y, d.normalize()); return m; }
  function toesQ(par, mat, CLW, y, z, t, n, spread) { n = n || 4; for (var i = 0; i < n; i++) { var u = n > 1 ? i / (n - 1) - .5 : 0, x = u * t * (spread || 1.9), zz = z + t * (.75 - Math.abs(u) * .45); E(par, mat, x, y + t * .05, zz, t * .3, t * .26, t * .38, .004); if (CLW) { var cl = cone(par, CLW, t * .1, t * .42, x, y + t * .02, zz + t * .3, Math.PI / 2 + .35, 0, .002); cl.scale.z = .7; } } }
  function legQ(rig, bd, x, y, z, L, t, MAT, o, i) { o = o || {}; var g = grp(bd, x, y, z), s = x < 0 ? -1 : 1;
    if (o.hind) { E(g, MAT, 0, -L * .1, L * .02, t * 1.75, L * .3, t * 2.05, .008); tubeR(g, MAT, [[0, -L * .1, 0], [0, -L * .42, L * .12], [0, -L * .72, -L * .07], [0, -L * .94, -L * .01]], [t * 1.25, t * .78, t * .55, t * .5], .008);
      // cuisse en muscles (quadriceps devant, ischio derrière), mollet, talon pointu, tendon
      mus(g, MAT, [0, -L * .02, L * .06], [0, -L * .38, L * .13], t * 1.55, t * 1.75); mus(g, MAT, [0, -L * .06, -L * .05], [0, -L * .4, L * .03], t * 1.25, t * 1.05); mus(g, MAT, [s * t * .5, -L * .12, L * .02], [s * t * .4, -L * .36, L * .08], t * .9, t * 1.1);
      mus(g, MAT, [0, -L * .44, L * .1], [0, -L * .64, -L * .05], t * .82, t * .78); E(g, MAT, 0, -L * .72, -L * .1, t * .46, t * .46, t * .5, .004); mus(g, MAT, [0, -L * .68, -L * .09], [0, -L * .9, -L * .03], t * .42, t * .4); }
    else { E(g, MAT, 0, -L * .1, 0, t * 1.45, L * .28, t * 1.5, .008); tubeR(g, MAT, [[0, -L * .1, 0], [0, -L * .48, -L * .04], [0, -L * .94, L * .02]], [t * 1.1, t * .72, t * .58], .008);
      // épaule (deltoïde), triceps derrière, coude qui ressort, avant-bras musclé, poignet
      mus(g, MAT, [0, L * .02, L * .02], [0, -L * .36, -L * .01], t * 1.5, t * 1.55); mus(g, MAT, [0, -L * .1, -L * .06], [0, -L * .42, -L * .06], t * 1.1, t * .95); mus(g, MAT, [s * t * .45, -L * .05, L * .02], [s * t * .35, -L * .3, 0], t * .85, t * .9);
      E(g, MAT, 0, -L * .47, -L * .08, t * .52, t * .5, t * .55, .004); mus(g, MAT, [0, -L * .5, L * .0], [0, -L * .78, L * .01], t * .9, t * .82); E(g, MAT, 0, -L * .86, L * .02, t * .6, t * .5, t * .62, .004); }
    if (o.hoof) { var h = new T.Mesh(G('hoof', function () { return new T.CylinderGeometry(.7, 1, 1, 14); }), o.hoof); h.scale.set(t * .8, t * 1.1, t * .85); h.position.set(0, -L + t * .5, L * .01); g.add(h); outline(h, .006); }
    else if (o.flip) { var f = E(g, o.flip, 0, -L + t * .25, L * .05, t * 1.3, t * .35, t * 2.4, .006); }
    else pawG(g, o.paw || MAT, -L + t * .45, L * .03, t * 20, { claw: o.claw, toe: o.toe });
    if (o.tufts) tufts(g, o.tufts, 0, -L * .78, -t * .5, 0, -.2, -1, 4, t * 2.4, t * .7, .5, 3 + (i || 0));
    P(rig, 'leg', g, s, i || 0); return g; }
  // oreille pointue avec intérieur clair et poils
  function earQ(rig, hd, s, x, y, z, w, h, FUR, IN, tilt, fl, tuftM) { var e = grp(hd, s * x, y, z); e.rotation.set(-.2 + (fl || 0), 0, -s * (tilt || .3)); var o = cone(e, FUR, w, h, 0, 0, 0, 0, 0, .008); o.scale.z = .38; var ii = cone(e, IN, w * .7, h * .78, 0, h * .04, w * .14, 0, 0, 0); ii.scale.z = .26;
    if (tuftM) for (var k = 0; k < 4; k++) tuft(e, tuftM, (k - 1.5) * w * .25, h * .12, w * .2, (k - 1.5) * .3, .9, .5, h * .4, w * .18, 0, 0);
    P(rig, 'ear', e, s); return e; }
  // tête à museau (crâne + museau + truffe + narines + joues)
  function snoutHead(hd, FUR, CR, NOSE, r, sl, sw, o) { o = o || {}; var H = E(hd, FUR, 0, 0, 0, r * (o.wid || 1.02), r * .9, r * .92); var mz = E(hd, CR, 0, -r * .25, r * .62, r * .45 * sw, r * .36, r * .5 * sl, .008);
    var tip = r * (.62 + .48 * sl); var ns = E(hd, NOSE, 0, -r * .14, tip, r * .16 * sw, r * .11, r * .1, .006); [-1, 1].forEach(function (s) { E(hd, toon('#0a0608'), s * r * .06 * sw, -r * .16, tip + r * .06, r * .03, r * .02, r * .015, 0); });
    tube(hd, toon('#2a1a20'), [[0, -r * .24, tip + r * .03], [0, -r * .38, tip - r * .05]], r * .015, r * .012, 0);
    tube(hd, toon('#2a1a20'), [[-r * .2 * sw, -r * .43, tip - r * .18], [0, -r * .38, tip - r * .05], [r * .2 * sw, -r * .43, tip - r * .18]], r * .014, r * .014, 0);
    [-1, 1].forEach(function (s) { E(hd, FUR, s * r * .3, r * .32, r * .62, r * .2, r * .07, r * .14, .006).rotation.z = s * .35; }); // arcades
    return H; }

  // ---- assembleur de quadrupède
  // TORSE D'UN SEUL TENANT (fini les boules qui se chevauchent) : profil tourné le long de z, hanches -> poitrail, ventre = morceau de la même surface
  function torsoZ(bd, mat, belly, y0, BL, BR, W, chest, hip, key) {
    function prof(t0, t1, k) { var p = []; for (var i = 0; i <= 28; i++) { var t = t0 + (t1 - t0) * i / 28, e = Math.pow(Math.max(0, Math.sin(Math.PI * t)), .55), m = hip + (chest - hip) * (t * t * (3 - 2 * t)); p.push(new T.Vector2(Math.max(.0005, BR * e * m * k), (t - .5) * BL * 1.24)); } return p; }
    var g = G('torso' + key, function () { var pp = prof(0, 1, 1), lg = new T.LatheGeometry(pp, 40); lg.computeVertexNormals(); lg.userData.sdf = { t: 'l', p: pp.map(function (q) { return [q.x, q.y]; }) }; return lg; });
    var m = new T.Mesh(g, mat); m.rotation.x = Math.PI / 2; m.scale.set(W, 1, .95); m.position.set(0, y0 + BR * .04, 0); m.castShadow = true; bd.add(m); outline(m, .012);
    if (belly) { var gb = G('torsoB' + key, function () { var lg = new T.LatheGeometry(prof(.16, .86, 1.014), 40, -1.05, 2.1); lg.computeVertexNormals(); return lg; }); var b = new T.Mesh(gb, belly); b.raycast = function () { }; m.add(b); }
    return m; }
  function quad(rig, root, S) { var bd = grp(root, 0, 0, 0); rig.body = bd; var L = S.L, BL = S.bl, BR = S.br, W = S.w || 1, y0 = L + BR * .7, FUR = S.fur, CR = S.cr || FUR;
    var B = torsoZ(bd, FUR, S.belly !== false ? CR : null, y0, BL, BR, W, S.chest || 1.08, S.hip || .98, [BL, BR, W, S.chest || 1.08, S.hip || .98].map(function (v) { return v.toFixed(3); }).join('_')); rig.B = B;
    var lo = S.leg || {}, lt = S.lt || .05;
    // anatomie du torse : omoplates, poitrail, côtes, bassin, épine dorsale (tout fondu dans la même peau)
    if (!S.noAnat) { var FA = FUR; [-1, 1].forEach(function (s) { mus(bd, FA, [s * BR * .42 * W, y0 + BR * .55, BL * .3], [s * BR * .5 * W, y0 + BR * .05, BL * .36], BR * .32, BR * .26); mus(bd, FA, [s * BR * .34 * W, y0 - BR * .1, BL * .46], [s * BR * .22 * W, y0 - BR * .55, BL * .4], BR * .36, BR * .3);
        mus(bd, FA, [s * BR * .55 * W, y0 + BR * .2, BL * .14], [s * BR * .5 * W, y0 - BR * .35, BL * .1], BR * .26, BR * .3); mus(bd, FA, [s * BR * .55 * W, y0 + BR * .25, -BL * .02], [s * BR * .5 * W, y0 - BR * .3, -BL * .02], BR * .25, BR * .28);
        mus(bd, FA, [s * BR * .36 * W, y0 + BR * .55, -BL * .3], [s * BR * .5 * W, y0 + BR * .05, -BL * .34], BR * .36, BR * .34); });
      mus(bd, FA, [0, y0 + BR * .72, BL * .3], [0, y0 + BR * .78, -BL * .32], BR * .2, BR * .24); mus(bd, FA, [0, y0 - BR * .5, BL * .3], [0, y0 - BR * .62, -BL * .05], BR * .32, BR * .55); }
    [-1, 1].forEach(function (s, i) { legQ(rig, bd, s * BR * .55 * W, y0 - BR * .25, BL * .33, y0 - BR * .25, lt, S.legM || FUR, { paw: lo.paw, claw: lo.claw, hoof: lo.hoof, flip: lo.flipF, tufts: lo.tufts }, i);
      legQ(rig, bd, s * BR * .55 * W, y0 - BR * .2, -BL * .3, y0 - BR * .2, lt * (S.hl || 1.05), S.legM || FUR, { hind: 1, paw: lo.paw, claw: lo.claw, hoof: lo.hoof, flip: lo.flipH, tufts: lo.tufts }, i + 2); });
    var nk0 = [0, y0 + BR * .3, BL * .38], hp = [0, y0 + BR * .3 + (S.nh || BR * .6), BL * .5 + (S.nz || BR * .35)];
    tubeR(bd, FUR, [nk0, [0, (nk0[1] + hp[1]) / 2, (nk0[2] + hp[2]) / 2 - BR * .05], [hp[0], hp[1] - S.hr * .3, hp[2] - S.hr * .2]], [BR * .62 * W, BR * .5, S.hr * .7], .01);
    var hd = grp(bd, hp[0], hp[1], hp[2]); rig.head = hd; var H = snoutHead(hd, FUR, S.mz || CR, S.nose || toon('#2a1a20'), S.hr, S.sl || 1, S.sw || 1, S);
    rig.H = H; var ctx = { bd: bd, hd: hd, H: H, y0: y0, BL: BL, BR: BR, W: W, L: L, r: S.hr };
    if (S.ears) S.ears(ctx); if (S.tail) S.tail(ctx); if (S.extra) S.extra(ctx);
    return ctx; }
  function fop(H, B, o) { var b = { head: H, body: B, ey: .3, gap: .44, es: .23, st: 'big', iris: '#3a2a20', mouth: 'none', blush: false }; for (var k in o) b[k] = o[k]; return b; }

  // ---------- OMBRELUNE (loup de l'ombre) ----------
  function wolfX(rig, root, id, c) { var FUR = toon('#ffffff', { map: bodyTex('#3a3458', '#5a5480', 'fur', null, true), bump: .2 }), DK = toon('#221e36'), PU = toon('#b080ff', { em: '#8040ff', ei: .9 });
    var K = quad(rig, root, { L: .4, bl: .62, br: .2, w: .9, hr: .17, sl: 1.35, sw: .85, fur: FUR, cr: toon('#6a6490'), nose: toon('#121018'), lt: .045, nh: .16, nz: .1, chest: 1.18,
      leg: { paw: DK, claw: toon('#d8d0f0') },
      ears: function (k) { [-1, 1].forEach(function (s) { earQ(rig, k.hd, s, .1, .12, -.03, .065, .2, FUR, toon('#8a80b8'), .22, 0, DK); }); },
      tail: function (k) { var t = grp(k.bd, 0, k.y0 + .06, -k.BL * .5); rig.tail = chain(rig, t, 6, .09, .09, .05, FUR, 'tail', [2.05, 0, 0], .01); var tp = rig.tail[5]; tufts(tp, DK, 0, -.06, 0, 0, -1, 0, 7, .12, .025, .6, 11); tufts(rig.tail[3], FUR, 0, 0, 0, 0, -.3, -1, 6, .1, .025, .7, 12); },
      extra: function (k) { var b = k.bd; for (var q = 0; q < 14; q++) { var a = (q / 13 - .5) * 2.6; tuft(b, q % 2 ? DK : FUR, Math.sin(a) * .16, k.y0 + .22 + Math.cos(a) * .04, k.BL * .42 - Math.abs(Math.sin(a)) * .06, Math.sin(a) * .6, .7, -.4, .17, .045, a, .005); }
        for (var q2 = 0; q2 < 7; q2++) tuft(b, DK, 0, k.y0 + .17, k.BL * .2 - q2 * .07, 0, .8, -.6, .1, .03, q2, .004);
        [-1, 1].forEach(function (s) { tufts(k.hd, FUR, s * .15, -.04, .02, s, -.3, -.2, 4, .09, .02, .4, 20 + s); });
        var mn = flat(grp(k.hd, 0, .12, .12), PU, 'moon', (function () { var p = []; for (var i = 0; i <= 16; i++) { var a2 = -1.9 + i / 16 * 3.8; p.push([Math.cos(a2) * .07, Math.sin(a2) * .07]); } for (var j = 16; j >= 0; j--) { var a3 = -1.6 + j / 16 * 3.2; p.push([Math.cos(a3) * .055 + .03, Math.sin(a3) * .055]); } return p; })(), .006, 0); mn.scale.setScalar(.5); mn.parent.rotation.x = -.5;
        for (var w2 = 0; w2 < 6; w2++) { var wi = E(b, PU, Math.cos(w2 * 1.1) * .35, .2 + w2 * .07, Math.sin(w2 * 1.7) * .4, .015, .015, .015, 0); P(rig, 'blink', wi, 1, w2); } } });
    return fop(K.H, K.B, { ey: .28, gap: .5, es: .22, st: 'fierce', iris: '#c090ff' }); }

  // ---------- XOLOTO (chien nu mexicain, crête, collier de fleurs) ----------
  function xoloX(rig, root, id, c) { var SK = toon('#ffffff', { map: bodyTex('#4a4450', '#5e5864', 'spots', '#7a6070', false), bump: .05 }), PK = toon('#c88a98'), MAR = toon('#ff9a20'), MAR2 = toon('#ffc030');
    var K = quad(rig, root, { L: .42, bl: .55, br: .16, w: .82, hr: .15, sl: 1.25, sw: .8, fur: SK, cr: SK, nose: toon('#1a1418'), lt: .038, nh: .2, nz: .08, chest: 1.12, belly: false,
      leg: { paw: SK },
      ears: function (k) { [-1, 1].forEach(function (s) { earQ(rig, k.hd, s, .09, .1, -.02, .085, .26, SK, PK, .32, -.1); }); },
      tail: function (k) { var t = grp(k.bd, 0, k.y0 + .04, -k.BL * .5); rig.tail = chain(rig, t, 7, .07, .025, .012, SK, 'tail', [2.4, 0, 0], .006); tufts(rig.tail[6], toon('#2a2430'), 0, -.05, 0, 0, -1, 0, 5, .06, .012, .5, 31); },
      extra: function (k) { for (var q = 0; q < 9; q++) tuft(k.hd, toon('#2a2430'), 0, .13 - q * .004, .06 - q * .035, 0, 1, -.3 - q * .05, .09 + Math.sin(q / 8 * 3) * .05, .03, 0, .004);
        for (var f = 0; f < 11; f++) { var a = f / 11 * 6.283, fx = Math.cos(a) * .13, fy = k.y0 + .26 + Math.sin(a) * .025, fz = k.BL * .4 + Math.sin(a) * .06; var fl = grp(k.bd, fx, fy, fz); for (var p = 0; p < 6; p++) { var pa = p / 6 * 6.283; E(fl, f % 2 ? MAR : MAR2, Math.cos(pa) * .02, Math.sin(pa) * .02, .01, .022, .022, .014, .003); } E(fl, toon('#b04a10'), 0, 0, .02, .012, .012, .01, 0); } } });
    return fop(K.H, K.B, { ey: .3, gap: .48, es: .24, st: 'soft', iris: '#d09030' }); }
  function toTexCirc(col) { var key = 'circ' + col; if (TX[key]) return TX[key]; var c = cv(64), x = c.getContext('2d'); x.fillStyle = col; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill(); x.beginPath(); x.arc(48, 46, 10, 0, 7); x.fill(); return (TX[key] = tex(c)); }

  // ---------- PIÑATOU (âne-piñata à franges de papier) ----------
  function fringeBands() { if (TX.frb) return TX.frb; var c = cv(256, 256), x = c.getContext('2d'), C2 = ['#ff3a8a', '#ffd020', '#30c0ff', '#40e070', '#ff7a20', '#b060ff']; for (var r = 0; r < 16; r++) { x.fillStyle = C2[r % 6]; x.fillRect(0, r * 16, 256, 16); x.fillStyle = 'rgba(0,0,0,.22)'; for (var k = 0; k < 32; k++) x.fillRect(k * 8, r * 16 + 10, 2, 6); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, r * 16, 256, 2); } return (TX.frb = tex(c)); }
  function pinataX(rig, root, id, c) { var PF = toon('#ffffff', { map: fringeBands(), bump: .4 }), WH = toon('#ffe8f0'), HV = toon('#3a2a20');
    var K = quad(rig, root, { L: .36, bl: .58, br: .2, w: .95, hr: .16, sl: 1.5, sw: 1, fur: PF, cr: WH, nose: toon('#ff4a8a'), lt: .055, nh: .2, nz: .08, belly: false,
      leg: { hoof: HV },
      ears: function (k) { [-1, 1].forEach(function (s) { earQ(rig, k.hd, s, .08, .12, -.04, .06, .3, PF, WH, .15); }); },
      tail: function (k) { var t = grp(k.bd, 0, k.y0 + .05, -k.BL * .5); t.rotation.x = 2.6; for (var q = 0; q < 8; q++) tuft(t, toon(['#ff3a8a', '#ffd020', '#30c0ff', '#40e070'][q % 4]), (q % 3 - 1) * .02, 0, 0, (q % 3 - 1) * .3, 1, .2, .22, .02, q, .003); },
      extra: function (k) { for (var q = 0; q < 10; q++) { var fz = k.BL * .44 - q * .09; tuft(k.bd, toon(['#ff3a8a', '#ffd020', '#30c0ff', '#40e070', '#b060ff'][q % 5]), 0, k.y0 + k.BR * .9 - Math.max(0, q - 5) * .01, fz, 0, 1, -.2, .12, .035, q, .004); }
        var hat = grp(k.hd, .03, .14, -.02); hat.rotation.z = -.25; var hc = cone(hat, toon('#ffffff', { map: bodyTex('#30c0ff', '#30c0ff', 'dots', '#ffd020', false) }), .07, .2, 0, 0, 0, 0, 0, .006); E(hat, toon('#ff3a8a'), 0, .21, 0, .03, .03, .03, .004);
        for (var cdy = 0; cdy < 5; cdy++) { var cd = E(k.bd, toon(['#ff3a8a', '#ffd020', '#40e070', '#30c0ff', '#b060ff'][cdy]), Math.cos(cdy * 1.3) * .3, .03, Math.sin(cdy * 1.3) * .3, .025, .018, .04, .004); cd.rotation.y = cdy; } } });
    return fop(K.H, K.B, { ey: .32, gap: .46, es: .25, st: 'big', iris: '#4a2a1a', blush: true }); }

  // ---------- COYOTO (coyote du désert, bandana) ----------
  function coyoteX(rig, root, id, c) { var FUR = toon('#ffffff', { map: bodyTex('#c08a50', '#f0dcb8', 'fur', null, true), bump: .2 }), CR = toon('#f0dcb8'), DK = toon('#5a3a22'), BAN = toon('#ffffff', { map: bodyTex('#d02030', '#d02030', 'dots', '#ffffff', false) });
    var K = quad(rig, root, { L: .42, bl: .56, br: .17, w: .85, hr: .16, sl: 1.45, sw: .8, fur: FUR, cr: CR, lt: .04, nh: .17, nz: .1, chest: 1.1,
      leg: { paw: DK },
      ears: function (k) { [-1, 1].forEach(function (s) { earQ(rig, k.hd, s, .095, .1, -.03, .08, .26, FUR, toon('#f8d8c0'), .25, 0, CR); }); },
      tail: function (k) { var t = grp(k.bd, 0, k.y0 + .03, -k.BL * .5); rig.tail = chain(rig, t, 6, .085, .07, .055, FUR, 'tail', [1.2, 0, 0], .01); tufts(rig.tail[5], DK, 0, -.06, 0, 0, -1, 0, 7, .11, .022, .5, 41); },
      extra: function (k) { var bn = grp(k.bd, 0, k.y0 + .2, k.BL * .42); bn.rotation.x = -.5; var tor = new T.Mesh(G('band', function () { return new T.TorusGeometry(1, .28, 8, 24); }), BAN); tor.scale.setScalar(.12); tor.rotation.x = Math.PI / 2; bn.add(tor); outline(tor, .006); var tri = flat(grp(bn, 0, -.04, .1), BAN, 'bantri', [[-.08, 0], [.08, 0], [0, -.14]], .01, .005); tri.parent.rotation.x = .4;
        [-1, 1].forEach(function (s) { tufts(k.hd, CR, s * .14, -.06, .02, s, -.4, -.2, 5, .1, .022, .4, 50 + s); }); tufts(k.bd, CR, 0, k.y0 - .02, k.BL * .5, 0, -.6, 1, 6, .1, .03, .5, 55);
        for (var q = 0; q < 5; q++) tuft(k.hd, FUR, (q - 2) * .025, .14, -.02, (q - 2) * .2, 1, -.4, .07, .02, 0, .004); } });
    return fop(K.H, K.B, { ey: .3, gap: .48, es: .23, st: 'sleepy', iris: '#d0a030' }); }

  // ---------- JAGUARU (guerrier jaguar debout, coiffe de plumes, poings bandés) ----------
  function rosTex() { if (TX.ros) return TX.ros; var c = cv(256, 128), x = c.getContext('2d'), r = mulb(84); x.fillStyle = '#e8a838'; x.fillRect(0, 0, 256, 128); var g = x.createLinearGradient(0, 64, 0, 128); g.addColorStop(0, 'rgba(255,240,200,0)'); g.addColorStop(1, 'rgba(255,240,200,.85)'); x.fillStyle = g; x.fillRect(0, 70, 256, 58);
    for (var i = 0; i < 70; i++) { var cx = r() * 256, cy = r() * 110, s = 4 + r() * 4; x.fillStyle = '#2a1a10'; for (var k = 0; k < 5; k++) { var a = k / 5 * 6.283; x.beginPath(); x.ellipse(cx + Math.cos(a) * s, cy + Math.sin(a) * s * .8, s * .45, s * .35, a, 0, 7); x.fill(); } x.fillStyle = '#c07820'; x.beginPath(); x.arc(cx, cy, s * .55, 0, 7); x.fill(); } return (TX.ros = tex(c)); }
  function jagX(rig, root, id, c) { var FUR = toon('#ffffff', { map: rosTex(), bump: .15 }), CR = toon('#fff0d0'), DK = toon('#2a1a10'), JADE = toon('#20b080'), GOLD = toon('#f8c838', { em: '#6a4a00', ei: .3 }), RED = toon('#d02030'), WR = toon('#f4ecd8');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, FUR, 0, .62, 0, .17, .22, .14); rig.B = B; E(bd, FUR, 0, .78, .02, .21, .14, .15, .01); E(bd, CR, 0, .6, .09, .11, .16, .07, 0);
    var lc = new T.Mesh(G('loin', function () { return new T.CylinderGeometry(.16, .2, .14, 18, 1, true); }), RED); lc.material.side = T.DoubleSide; lc.position.y = .42; bd.add(lc); outline(lc, .006); flat(grp(bd, 0, .4, .17), RED, 'loinf', [[-.06, 0], [.06, 0], [.05, -.16], [-.05, -.16]], .01, .005); E(bd, GOLD, 0, .49, .16, .04, .04, .02, .004);
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .09, .44, 0); tubeR(th, FUR, [[0, 0, 0], [0, -.17, .06], [0, -.32, -.03], [0, -.42, .0]], [.07, .05, .035, .035], .008); pawG(th, FUR, -.42, .04, .9, { claw: WR }); P(rig, 'leg', th, s, i);
      var a = grp(bd, s * .22, .82, .02); a.rotation.set(-.9, 0, s * .25); E(a, FUR, 0, -.03, 0, .07, .08, .07, .008); tubeR(a, FUR, [[0, -.02, 0], [0, -.15, -.02], [0, -.27, .05]], [.055, .045, .04], .008); var arm2 = new T.Mesh(G('armb', function () { return new T.CylinderGeometry(1, 1, 1, 14, 1, true); }), GOLD); arm2.scale.set(.05, .04, .05); arm2.position.y = -.12; a.add(arm2);
      var fist = E(a, WR, 0, -.32, .06, .06, .06, .065, .008); for (var b = 0; b < 3; b++) tube(a, toon('#d8c8a8'), [[-.06, -.3 + b * .025, .06], [0, -.3 + b * .025, .13], [.06, -.3 + b * .025, .06]], .006, .006, 0); rig.hands.push(fist); P(rig, 'arm', a, s, i); });
    var hd = grp(bd, 0, .98, .05); rig.head = hd; var H = snoutHead(hd, FUR, CR, toon('#d06070'), .16, .8, 1.15, { wid: 1.1 }); rig.H = H;
    [-1, 1].forEach(function (s) { var e = grp(hd, s * .12, .12, -.04); e.rotation.z = -s * .4; E(e, FUR, 0, 0, 0, .05, .05, .02, .006); E(e, DK, 0, 0, .01, .03, .03, .01, 0); P(rig, 'ear', e, s); });
    whiskG(hd, .07, -.04, .2, .14, .03, 3, toon('#f8f0e0'));
    cone(hd, WR, .012, .04, -.05, -.1, .23, Math.PI, 0, .002); cone(hd, WR, .012, .04, .05, -.1, .23, Math.PI, 0, .002);
    var crown = grp(hd, 0, .1, -.02); var bandM = new T.Mesh(G('jband', function () { return new T.TorusGeometry(1, .2, 8, 28); }), JADE); bandM.rotation.x = Math.PI / 2; bandM.scale.set(.175, .17, .2); crown.add(bandM); outline(bandM, .006);
    for (var f = 0; f < 9; f++) { var a2 = (f / 8 - .5) * 2.4, fg = grp(crown, Math.sin(a2) * .15, .02, -Math.cos(a2) * .13 + .03); fg.rotation.set(-.5 + Math.abs(a2) * .1, 0, -a2 * .55); featherG(fg, f % 3 === 1 ? RED : f % 3 ? JADE : toon('#30d0ff'), .3 - Math.abs(f - 4) * .025, .05); }
    E(crown, GOLD, 0, .0, .17, .035, .035, .02, .004);
    for (var q = 0; q < 6; q++) tuft(hd, FUR, (q % 2 ? 1 : -1) * .14, -.06 - (q >> 1) * .03, 0, (q % 2 ? 1 : -1), -.5, 0, .08, .02, 0, .004);
    rig.tail = chain(rig, grp(bd, 0, .44, -.13), 7, .08, .04, .025, FUR, 'tail', [1.9, 0, 0], .008); E(rig.tail[6], DK, 0, -.07, 0, .028, .04, .028, .004);
    return fop(H, B, { ey: .3, gap: .5, es: .22, st: 'fierce', iris: '#40c070' }); }

  CUSB[48] = wolfX; CUSB[82] = xoloX; CUSB[83] = pinataX; CUSB[84] = jagX; CUSB[85] = coyoteX;
  // ---------- ÉVOLIX et ses 4 évolutions : 5 silhouettes différentes ----------
  function evoQ(rig, root, id, c) { var ty = id - 51, F = c[0], Cc = c[1];
    var FUR = toon('#ffffff', { map: bodyTex(F, Cc, ty === 2 ? 'scale' : 'fur', null, true), bump: ty === 2 ? .04 : .2 }), CR = toon(Cc), INE = toon('#f8b8c0'), LF = leafMat();
    if (ty === 2) { FUR.emissive = new T.Color('#103050'); FUR.emissiveIntensity = .22; FUR.userData.em0 = FUR.emissive.clone(); FUR.userData.ei0 = .22; }
    var S = [
      { L: .24, bl: .4, br: .15, w: .95, hr: .2, sl: .75, sw: .9, nh: .1, nz: .06, lt: .04, chest: 1.12 },
      { L: .36, bl: .58, br: .2, w: 1, hr: .19, sl: .95, sw: 1.1, nh: .14, nz: .06, lt: .055, chest: 1.3, hip: .92 },
      { L: .16, bl: .86, br: .15, w: .95, hr: .17, sl: 1.05, sw: .95, nh: .22, nz: .14, lt: .045, chest: 1.05 },
      { L: .5, bl: .5, br: .14, w: .82, hr: .17, sl: 1.1, sw: .85, nh: .22, nz: .08, lt: .035, chest: 1.08 },
      { L: .46, bl: .58, br: .15, w: .78, hr: .16, sl: 1.35, sw: .8, nh: .15, nz: .1, lt: .036, chest: 1.32, hip: .78 }][ty];
    S.fur = FUR; S.cr = CR; S.nose = toon('#2a1a20');
    S.leg = [{ paw: CR }, { paw: toon('#2a1a18'), claw: toon('#ffd060', { em: '#ff8a20', ei: .6 }) }, { flipF: toon('#d8f4ff'), flipH: toon('#d8f4ff') }, { hoof: toon('#4a3020') }, { paw: CR, claw: toon('#ffffff') }][ty];
    S.ears = function (k) { [-1, 1].forEach(function (s) {
      if (ty === 0) earQ(rig, k.hd, s, .11, .13, -.03, .1, .34, FUR, INE, .38, 0, CR);
      else if (ty === 1) { var e = earQ(rig, k.hd, s, .12, .12, -.03, .07, .2, FUR, toon('#ffd060', { em: '#ff8a20', ei: .5 }), .45); var fg = grp(e, 0, .2, 0); flame(rig, fg, .07, c); }
      else if (ty === 2) { var e2 = grp(k.hd, s * .13, .08, -.04); e2.rotation.set(-.3, 0, -s * 1.0); var FINP = [[0, 0], [.14, .1, .07, .32], [0, .24], [-.04, .1, 0, 0]]; var fn = flat(e2, toon('#ffffff', { map: shapeTex('aqfin', FINP, function (x, P2) { P2.path(); x.save(); x.clip(); x.fillStyle = F; x.fillRect(0, 0, P2.W, P2.H); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 7; for (var q = 0; q < 5; q++) { var m = P2.M(0, 0), n = P2.M(.12 - q * .035, .3 - q * .03); x.beginPath(); x.moveTo(m[0], m[1]); x.lineTo(n[0], n[1]); x.stroke(); } x.restore(); }) }), 'aqfin', FINP, .012, .006); fn.scale.set(s * 1.1, 1.1, 1); P(rig, 'ear', e2, s); }
      else if (ty === 3) { var e3 = grp(k.hd, s * .11, .1, -.03); e3.rotation.set(-.2, 0, -s * .9); flat(e3, LF, 'evleaf', leafPts(.08, .3), .012, .006); P(rig, 'ear', e3, s); }
      else earQ(rig, k.hd, s, .09, .11, -.03, .06, .3, FUR, INE, .2, 0, toon('#ffffff')); }); };
    S.tail = function (k) { var t = grp(k.bd, 0, k.y0 + .05, -k.BL * .5);
      if (ty === 0) { rig.tail = chain(rig, t, 6, .08, .068, .1, FUR, 'tail', [2.75, 0, 0], .01); for (var q = 1; q < 6; q++) rig.tail[q].rotation.x = .35; var tp = rig.tail[5]; E(tp, CR, 0, -.07, 0, .1, .11, .1, .008); tufts(tp, CR, 0, -.12, 0, 0, -1, 0, 8, .1, .03, .6, 61); tufts(rig.tail[2], FUR, 0, 0, 0, 0, 0, -1, 6, .1, .03, .9, 62); }
      else if (ty === 1) { rig.tail = chain(rig, t, 7, .08, .06, .04, FUR, 'tail', [2.0, 0, 0], .01); var tp1 = grp(rig.tail[6], 0, -.06, 0); tp1.rotation.x = Math.PI; flame(rig, tp1, .2, c); }
      else if (ty === 2) { rig.tail = chain(rig, t, 9, .085, .1, .03, FUR, 'tail', [1.75, 0, 0], .01, .75); var tf = grp(rig.tail[8], 0, -.06, 0); flat(tf, toon('#d8f4ff'), 'fluke', [[0, 0], [.12, -.06, .16, -.16], [0, -.08], [-.16, -.16], [-.12, -.06, 0, 0]], .012, .006).scale.setScalar(1.3); P(rig, 'tailfin', tf, 1); }
      else if (ty === 3) { t.rotation.x = -.6; for (var q3 = 0; q3 < 5; q3++) { var lg = grp(t, 0, 0, 0); lg.rotation.set(0, 0, (q3 - 2) * .4); flat(lg, LF, 'evleaf', leafPts(.08, .3), .012, .006).scale.setScalar(.9 - Math.abs(q3 - 2) * .1); } P(rig, 'tailfan', t, 1); }
      else { rig.tail = chain(rig, t, 5, .08, .05, .04, FUR, 'tail', [2.3, 0, 0], .008); var br = grp(rig.tail[4], 0, -.08, 0); E(br, toon('#ffffff'), 0, 0, 0, .06, .06, .06, .006); for (var q4 = 0; q4 < 18; q4++) { var u = q4 * 2.39, v = Math.acos(1 - 2 * (q4 + .5) / 18); tuft(br, toon(q4 % 3 ? '#ffffff' : F), 0, 0, 0, Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u), .16, .035, 0, .004); } var ar = E(br, toon('#bff4ff', { em: '#60e0ff', ei: 1 }), 0, 0, 0, .025, .025, .025, 0); P(rig, 'blink', ar, 1); } };
    S.extra = function (k) { var b = k.bd, hd = k.hd, y0 = k.y0, BL = k.BL, i;
      if (ty === 0) { for (i = 0; i < 16; i++) { var a = i / 16 * 6.283; tuft(b, CR, Math.cos(a) * .13, y0 + .18 + Math.sin(a) * .04, BL * .42 + Math.sin(a) * .05, Math.cos(a), -.3, .6, .1, .04, a, .004); } tufts(hd, FUR, 0, .17, .02, 0, 1, .5, 5, .08, .025, .6, 63); [-1, 1].forEach(function (s) { tufts(hd, CR, s * .17, -.06, .03, s, -.3, .2, 4, .08, .025, .4, 64 + s); }); }
      if (ty === 1) { for (i = 0; i < 11; i++) { var a1 = Math.PI * (.0 + i * .1), fx = Math.cos(a1) * .2, fz = BL * .42 - Math.sin(a1) * .16, fg = grp(b, fx, y0 + .25, fz); fg.lookAt(fx * 6, y0 + 1.3, fz * 3 - .5); fg.rotateX(Math.PI / 2); flame(rig, fg, .24 - Math.abs(i - 5) * .012, c); } var hf = grp(hd, 0, .17, -.02); hf.rotation.x = -.5; flame(rig, hf, .17, c); tufts(b, toon('#ffd060'), 0, y0 - .12, BL * .45, 0, -.5, 1, 6, .1, .035, .5, 65); for (var e5 = 0; e5 < 6; e5++) { var em = E(b, toon('#ffd040', { em: '#ff8a20', ei: 1 }), Math.cos(e5 * 1.3) * .35, .25 + e5 * .08, Math.sin(e5 * 1.9) * .4, .016, .016, .016, 0); P(rig, 'blink', em, 1, e5); } }
      if (ty === 2) { var fr = grp(hd, 0, -.02, -.1); fr.rotation.x = -.2; for (i = 0; i < 9; i++) { var fp = grp(fr, 0, 0, 0); fp.rotation.z = (i - 4) * .32; flat(fp, toon('#f0fbff'), 'frill', [[0, 0], [.05, .1, .03, .16], [-.03, .16], [-.05, .1, 0, 0]], .008, .005).position.y = .1; }
        var dsf = grp(b, 0, y0 + .12, 0); flat(dsf, CR, 'dfin2', [[0, 0], [.08, .16, .26, .14], [.16, 0]], .01, .006).rotation.y = Math.PI / 2; for (var bb = 0; bb < 4; bb++) { var bub = E(b, toon('#c8f0ff', { em: '#60c8ff', ei: .4 }), Math.cos(bb * 2) * .3, .3 + bb * .1, Math.sin(bb * 2) * .5, .025, .025, .025, .003); P(rig, 'blink', bub, 1, bb); } }
      if (ty === 3) { [-1, 1].forEach(function (s) { var an = grp(hd, s * .06, .15, -.04); tube(an, toon('#6a4a2a'), [[0, 0, 0], [s * .04, .1, -.02], [s * .02, .18, -.05], [s * .07, .24, -.04]], .016, .008, .004); var lf = grp(an, s * .04, .16, -.04); lf.rotation.z = -s * .8; flat(lf, LF, 'evleaf', leafPts(.08, .3), .012, .006).scale.setScalar(.45); });
        for (i = 0; i < 6; i++) { var lg2 = grp(b, (i % 2 - .5) * .05, y0 + .13, BL * .25 - i * .1); lg2.rotation.order = 'YXZ'; lg2.rotation.set(0, Math.PI / 2, -.7 - i * .1); flat(lg2, LF, 'evleaf', leafPts(.08, .3), .012, .006).scale.setScalar(.8 - i * .06); }
        E(b, toon('#ffffff', { map: bodyTex('#4f8a38', '#6aa848', 'fur', null, false), bump: .3 }), 0, y0 + .1, 0, .1, .04, BL * .35, .006); flower5(hd, '#f8f0a0', -.12, .17, .02, .9); flower5(b, '#ff9ac0', .06, y0 + .14, -.12, .8);
        [-1, 1].forEach(function (s) { tube(b, toon('#3a7a28'), [[s * .12, y0, .1], [s * .14, y0 - .08, .05], [s * .12, y0 - .14, -.04]], .008, .006, 0); }); }
      if (ty === 4) { for (i = 0; i < 18; i++) { var a4 = i / 18 * 6.283; tuft(b, toon('#ffffff'), Math.cos(a4) * .14, y0 + .2 + Math.sin(a4) * .04, BL * .4 + Math.sin(a4) * .08, Math.cos(a4) * 1.2, .6, .3, .17, .04, a4, .004); }
        for (i = 0; i < 9; i++) tuft(b, toon(i % 2 ? F : '#ffffff'), (i % 2 - .5) * .05, y0 + .12, BL * .25 - i * .07, (i % 2 - .5) * .5, 1, -.5, .14, .04, i, .004);
        [-1, 1].forEach(function (s) { tufts(hd, toon('#ffffff'), s * .15, -.04, .0, s, .2, -.4, 4, .12, .03, .3, 70 + s); }); tufts(hd, FUR, 0, .14, -.04, 0, 1, -.6, 5, .14, .035, .4, 72);
        for (var z = 0; z < 6; z++) { var sp = E(b, toon('#fff8a0', { em: '#ffe020', ei: 1 }), Math.cos(z * 1.1) * .32, .3 + z * .07, Math.sin(z * 2) * .32, .012, .012, .012, 0); P(rig, 'blink', sp, 1, z); } } };
    var K = quad(rig, root, S);
    return fop(K.H, K.B, { ey: .28, gap: .5, es: ty === 0 ? .27 : .23, st: ty === 4 ? 'fierce' : ty === 2 ? 'soft' : ty === 1 ? 'fierce' : 'big', iris: ['#5a3a20', '#c03010', '#2050a0', '#2a6a20', '#2a2418'][ty], blush: ty === 0 || ty === 3 }); }
  [51, 52, 53, 54, 55].forEach(function (i) { CUSB[i] = evoQ; });
  // ---------- CACTOUPI : bébé saguaro lutteur dans son pot (même masque que Cactorro) ----------
  function cactoupiX(rig, root, id, c) { var GRN = toon('#ffffff', { map: bodyTex(c[0], shade(c[0], .08), 'stripes', shade(c[0], -.1), false), bump: .1 }), SP = toon('#fff6dc'), POT = toon('#ffffff', { map: bodyTex('#c8643a', '#e08050', 'rock', null, false), bump: .2 });
    var bd = grp(root, 0, 0, 0); rig.body = bd;
    latheY(bd, POT, 'pot', [[.0, 0], [.17, 0], [.2, .17], [.23, .19], [.23, .23], [.2, .23]], 0, 0); E(bd, toon('#6a4026'), 0, .225, 0, .19, .02, .19, 0);
    var B = latheY(bd, GRN, 'bsag', [[0, .2], [.13, .21], [.15, .3], [.155, .48], [.13, .6], [0, .66]], 10, .12); rig.B = B; spines(bd, SP, 24, function () { return .15; }, 0, .27, .6, 9);
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .13, .4, 0); a.rotation.z = -s * 1.4; latheY(a, GRN, 'barm', [[0, 0], [.045, .01], [.045, .07], [0, .09]], 8, .1); var up = grp(a, 0, .07, 0); up.rotation.z = s * 1.3; latheY(up, GRN, 'barm2', [[0, 0], [.04, .01], [.04, .06], [0, .08]], 8, .1); E(up, toon(c[2]), 0, .09, 0, .05, .045, .05, .006); P(rig, 'arm', a, s, i); });
    var belt = new T.Mesh(G('lbelt2', function () { return new T.TorusGeometry(1, .14, 8, 32); }), toon('#2a1a20')); belt.rotation.x = Math.PI / 2; belt.scale.setScalar(.15); belt.position.y = .3; bd.add(belt); E(bd, toon('#f8c838', { em: '#6a4a00', ei: .3 }), 0, .3, .15, .045, .035, .015, .005);
    flower5(bd, '#ff7aa8', .03, .66, .02, 1.1);
    var H = E(bd, GRN, 0, .5, 0, .155, .14, .155, 0); H.visible = false; rig.H = H; decal(H, [0, .1, 1], .95, .5, luchaTex(c));
    return { head: H, body: B, ey: .1, gap: .4, es: .24, st: 'cute', iris: '#2a1a20', mouth: 'smile', my: -.33, blush: false }; }
  CUSB[23] = cactoupiX;

  // ---------- FÉES DE LA FORÊT (plus d'humaines) ----------
  function lunaWingTex(key, pts, col, col2, eye) { return shapeTex(key, pts, function (x, P2) { P2.path(); x.save(); x.clip(); var o = P2.M(0, 0), g = x.createRadialGradient(o[0], o[1], 4, o[0], o[1], P2.W); g.addColorStop(0, col2); g.addColorStop(1, col); x.fillStyle = g; x.fillRect(0, 0, P2.W, P2.H);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; for (var v = 5; v < P2.poly.length - 3; v += 5) { x.beginPath(); x.moveTo(o[0], o[1]); x.quadraticCurveTo((o[0] + P2.poly[v][0]) / 2 + 8, (o[1] + P2.poly[v][1]) / 2, P2.poly[v][0], P2.poly[v][1]); x.stroke(); }
      if (eye) { var e = [P2.cx + P2.W * .05, P2.cy - P2.H * .05]; [[P2.W * .12, '#f8e070'], [P2.W * .085, '#7a3a8a'], [P2.W * .05, '#2a1030'], [P2.W * .02, '#ffffff']].forEach(function (q) { x.fillStyle = q[1]; x.beginPath(); x.arc(e[0], e[1], q[0], 0, 7); x.fill(); }); }
      x.lineWidth = P2.W * .05; x.strokeStyle = 'rgba(120,60,140,.85)'; P2.path(); x.stroke(); x.restore(); }); }
  function forestFairy(rig, root, id, c) { var big = id === 32, bd = grp(root, 0, big ? .38 : .3, 0); rig.body = bd; rig.fly = 1.2;
    var FUZ = toon('#ffffff', { map: bodyTex(big ? '#e8f4e0' : '#c8e8a0', '#ffffff', 'fur', null, true), bump: .25 }), LF = leafMat(), GL = toon('#fff4a0', { em: '#ffe060', ei: 1 }), BARK = toon('#ffffff', { map: bodyTex('#6a4a2a', '#8a6a40', 'rock', null, false), bump: .3 });
    var H, B;
    if (!big) { // LUTINOU : petit esprit-graine avec chapeau-gland
      B = E(bd, FUZ, 0, .25, 0, .13, .14, .12); rig.B = B;
      for (var l = 0; l < 7; l++) { var lg = grp(bd, 0, .17, 0); lg.rotation.set(Math.PI - .35, l / 7 * 6.283, 0); flat(lg, LF, 'evleaf', leafPts(.08, .3), .01, .005).scale.setScalar(.55); }
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .11, .28, .02); a.rotation.z = s * .5; tubeR(a, FUZ, [[0, 0, 0], [0, -.06, .02], [0, -.1, .04]], [.025, .02, .018], .005); P(rig, 'arm', a, s, i); var lgg = grp(bd, s * .05, .13, 0); tubeR(lgg, FUZ, [[0, 0, 0], [0, -.06, .01], [0, -.1, .03]], [.025, .02, .02], .005); P(rig, 'leg', lgg, s, i); });
      var hd = grp(bd, 0, .47, .01); rig.head = hd; H = E(hd, FUZ, 0, 0, 0, .17, .155, .155); rig.H = H;
      var cap = latheY(hd, toon('#ffffff', { map: hexTex('#8a5a2a', '#b07a40'), bump: .3 }), 'acorn', [[0, .2], [.08, .19], [.16, .14], [.19, .07], [.185, .03], [0, .03]], 0, 0, 0, 0, 0, 1); tube(hd, toon('#5a3a1a'), [[0, .19, 0], [.02, .24, 0], [.05, .26, 0]], .012, .008, .003);
      [-1, 1].forEach(function (s) { var an = grp(hd, s * .06, .16, .06); var b2 = chain(rig, an, 4, .04, .007, .005, toon('#6a8a3a'), 'ant', [-2.7, 0, -s * .5], .003); E(b2[3], GL, 0, -.04, 0, .02, .02, .02, 0); });
      var dn = grp(bd, .14, .22, .06); tube(dn, toon('#6a8a3a'), [[0, 0, 0], [.01, .12, 0], [0, .22, 0]], .006, .005, 0); var puff = grp(dn, 0, .24, 0); for (var q = 0; q < 16; q++) { var u = q * 2.39, v = Math.acos(1 - 2 * (q + .5) / 16); tuft(puff, toon('#ffffff'), 0, 0, 0, Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u), .06, .008, 0, 0); } rig.hands.push(dn);
      var WPa = [[0, 0], [.08, .14, .3, .2], [.28, .06, .06, .0]], WPb = [[0, 0], [.22, -.04, .22, -.14], [.08, -.12, 0, 0]], WM = toon('#ffffff', { map: lunaWingTex('lwa', WPa, 'rgba(160,230,200,.75)', 'rgba(255,255,255,.95)', false) }), WM2 = toon('#ffffff', { map: lunaWingTex('lwb', WPb, 'rgba(160,230,200,.75)', 'rgba(255,255,255,.95)', false) });
      [WM, WM2].forEach(function (m) { m.bumpMap = null; m.transparent = true; m.opacity = .8; m.side = T.DoubleSide; });
      [-1, 1].forEach(function (s) { var w = grp(bd, s * .05, .32, -.08); w.rotation.set(-.2, s * -.6, s * .2); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1); var a1 = flat(inn, WM, 'lwa', WPa, .004, .003); a1.material = WM; var a2 = flat(inn, WM2, 'lwb', WPb, .004, .003); a2.material = WM2; P(rig, 'wing', w, s, 0, { kind: 'fairy', fq: 4 }); });
      for (var z = 0; z < 6; z++) { var sp = E(bd, GL, Math.cos(z * 1.1) * .3, .15 + z * .08, Math.sin(z * 1.7) * .3, .012, .012, .012, 0); P(rig, 'blink', sp, 1, z); }
      return fop(H, B, { ey: .02, gap: .42, es: .32, st: 'big', iris: '#3a8a40', mouth: 'small', my: -.4, blush: true }); }
    // FÉERIX : grande fée-papillon lune de la forêt (bois fleuris, ailes à ocelles et longues queues, traîne de feuilles)
    B = E(bd, FUZ, 0, .34, -.02, .13, .2, .13); rig.B = B; for (var r = 0; r < 4; r++) { var rg = new T.Mesh(G('fring', function () { return new T.TorusGeometry(1, .18, 8, 24); }), FUZ); rg.rotation.x = Math.PI / 2; rg.scale.setScalar(.12 - r * .015); rg.position.y = .26 - r * .05; bd.add(rg); }
    tufts(bd, toon('#ffffff'), 0, .5, .06, 0, .2, 1, 10, .1, .03, .7, 81);
    var trail = grp(bd, 0, .12, -.02); for (var t = 0; t < 7; t++) { var tg = grp(trail, 0, -t * .035, 0); tg.rotation.set(Math.PI + (t % 2 - .5) * .3, t * .9, 0); flat(tg, LF, 'evleaf', leafPts(.08, .3), .01, .005).scale.setScalar(.8 - t * .07); }
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .12, .44, .03); a.rotation.set(-.4, 0, s * .4); tubeR(a, FUZ, [[0, 0, 0], [0, -.1, .02], [0, -.18, .06]], [.03, .025, .02], .005); P(rig, 'arm', a, s, i); });
    var hd2 = grp(bd, 0, .66, .03); rig.head = hd2; H = E(hd2, FUZ, 0, 0, 0, .16, .15, .15); rig.H = H; tufts(hd2, toon('#ffffff'), 0, -.08, .05, 0, -.4, 1, 8, .07, .025, .7, 82);
    [-1, 1].forEach(function (s) { var an = grp(hd2, s * .06, .12, -.02); tubeR(an, BARK, [[0, 0, 0], [s * .06, .12, -.02], [s * .05, .24, -.06], [s * .12, .32, -.05]], [.018, .014, .011, .007], .004); tubeR(an, BARK, [[s * .055, .13, -.02], [s * .13, .18, 0], [s * .16, .23, .01]], [.01, .008, .006], .004);
      [[s * .12, .32, -.05], [s * .16, .23, .01], [s * .05, .24, -.06]].forEach(function (p, j) { flower5(an, j === 1 ? '#ffb8e0' : '#ffffff', p[0], p[1], p[2], .5); var be = E(an, GL, p[0] + s * .02, p[1] - .02, p[2] + .02, .012, .012, .012, 0); P(rig, 'blink', be, 1, j); });
      var lf = grp(an, s * .03, .08, 0); lf.rotation.z = -s * 1.1; flat(lf, LF, 'evleaf', leafPts(.08, .3), .01, .005).scale.setScalar(.5);
      var fe = grp(hd2, s * .05, .1, .1); for (var k = 0; k < 6; k++) tuft(fe, toon('#e8d8a0'), 0, k * .012, 0, s * .8, 1, .4 - k * .05, .08, .01, 0, 0); });
    var WA = [[0, 0], [.1, .3, .45, .42], [.52, .3], [.4, .05, .06, 0]], WB = [[0, 0], [.3, -.04, .3, -.22], [.32, -.5], [.18, -.3], [.06, -.12, 0, 0]], MA = toon('#ffffff', { map: lunaWingTex('fwa', WA, 'rgba(120,220,170,.88)', 'rgba(240,255,230,.95)', true) }), MB = toon('#ffffff', { map: lunaWingTex('fwb', WB, 'rgba(120,220,170,.88)', 'rgba(240,255,230,.95)', true) });
    [MA, MB].forEach(function (m) { m.bumpMap = null; m.transparent = true; m.opacity = .9; m.side = T.DoubleSide; m.emissive = new T.Color('#1a4030'); m.emissiveIntensity = .4; m.userData.em0 = m.emissive.clone(); m.userData.ei0 = .4; });
    [-1, 1].forEach(function (s) { var w = grp(bd, s * .06, .48, -.1); w.rotation.set(-.15, s * -.55, s * .12); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1); var a1 = flat(inn, MA, 'fwa', WA, .005, .005); a1.material = MA; a1.scale.setScalar(1.1); var a2 = flat(inn, MB, 'fwb', WB, .005, .005); a2.material = MB; a2.position.z = -.006; P(rig, 'wing', w, s, 0, { kind: 'fairy', fq: 1.6 }); });
    for (var z2 = 0; z2 < 8; z2++) { var mo = grp(bd, Math.cos(z2 * .8) * .45, .2 + (z2 % 4) * .15, Math.sin(z2 * .8) * .35); C(mo, toon('#f4ecd8'), .03, .008, .008, 0).rotation.x = Math.PI; E(mo, toon(z2 % 2 ? '#80f0d0' : '#c8a0ff', { em: z2 % 2 ? '#40e0b0' : '#a070ff', ei: 1 }), 0, .015, 0, .025, .015, .025, 0); P(rig, 'blink', mo, 1, z2); }
    return fop(H, B, { ey: .05, gap: .44, es: .32, st: 'soft', iris: '#30a070', mouth: 'small', my: -.4, blush: true }); }
  CUSB[31] = forestFairy; CUSB[32] = forestFairy;

  // ---------- BOXEROO / CHAMPIBOXE : kangourous boxeurs (grosses cuisses, longs pieds, queue épaisse, gants lacés) ----------
  function roo(rig, root, id, c) { var champ = id === 34, k = champ ? 1.15 : 1, FUR = toon('#ffffff', { map: bodyTex('#c87a3a', '#f4d8b0', 'fur', null, true), bump: .2 }), CR = toon('#f4d8b0'), DK = toon('#5a3420'), GLV = toon(champ ? '#e02030' : '#e83040'), GOLD = toon('#f8c838', { em: '#6a4a00', ei: .3 });
    var bd = grp(root, 0, 0, 0); rig.body = bd;
    var B = E(bd, FUR, 0, .5 * k, -.02, .17 * k, .24 * k, .16 * k); rig.B = B; E(bd, CR, 0, .48 * k, .08 * k, .11 * k, .19 * k, .09 * k, 0); E(bd, FUR, 0, .68 * k, .02, .15 * k, .12 * k, .13 * k, .01);
    if (champ) for (var ab = 0; ab < 3; ab++) [-1, 1].forEach(function (s) { E(bd, CR, s * .04, (.38 + ab * .07) * k, .16 * k, .035, .03, .02, .004); });
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .1 * k, .36 * k, -.02); E(th, FUR, 0, -.02, .01, .1 * k, .15 * k, .14 * k, .01); tubeR(th, FUR, [[0, -.06, .04], [0, -.2 * k, -.06], [0, -.32 * k, -.08]], [.07 * k, .045 * k, .035 * k], .008); var ft = tubeR(th, FUR, [[0, -.34 * k, -.09], [0, -.35 * k, .05], [0, -.35 * k, .17 * k]], [.035 * k, .03 * k, .025 * k], .008); for (var t = -1; t <= 1; t++) cone(th, DK, .01, .035, t * .015, -.35 * k, .2 * k, Math.PI / 2, 0, .002); P(rig, 'leg', th, s, i); });
    var tl = grp(bd, 0, .3 * k, -.14 * k); rig.tail = chain(rig, tl, 6, .09 * k, .085 * k, .025, FUR, 'tail', [2.65, 0, 0], .01);
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .15 * k, .7 * k, .06); a.rotation.set(-1.1, 0, s * .2); tubeR(a, FUR, [[0, 0, 0], [0, -.1, -.02], [0, -.18 * k, .03]], [.04 * k, .032 * k, .03 * k], .007); var gl = grp(a, 0, -.25 * k, .05); E(gl, GLV, 0, 0, 0, .075 * k, .085 * k, .08 * k, .01); E(gl, GLV, s * -.05, .02, .04, .035, .04, .035, .006); var cuff = new T.Mesh(G('cuff', function () { return new T.CylinderGeometry(1, 1, 1, 16); }), toon('#ffffff')); cuff.scale.set(.055 * k, .035, .055 * k); cuff.position.y = .08 * k; gl.add(cuff); outline(cuff, .005); for (var lc = 0; lc < 3; lc++) tube(gl, toon('#ffffff'), [[-.02, .06 - lc * .03, .07 * k], [.02, .05 - lc * .03, .075 * k]], .004, .004, 0); rig.hands.push(gl); P(rig, 'arm', a, s, i); });
    var hd = grp(bd, 0, .86 * k, .05); rig.head = hd; var H = snoutHead(hd, FUR, CR, toon('#2a1a20'), .15 * k, 1.0, .85); rig.H = H;
    [-1, 1].forEach(function (s) { earQ(rig, hd, s, .07 * k, .1 * k, -.03, .055 * k, .26 * k, FUR, toon('#f8c0b0'), .18, 0, CR); });
    tufts(hd, FUR, 0, .13 * k, .02, 0, 1, .4, 5, .07, .02, .5, 91);
    if (!champ) { var pch = E(bd, CR, 0, .4, .14, .1, .07, .05, .008); var jy = grp(bd, 0, .47, .15); E(jy, FUR, 0, 0, 0, .055, .05, .05, .006); [-1, 1].forEach(function (s) { E(jy, FUR, s * .03, .06, -.01, .015, .04, .01, .004); E(jy, toon('#1a1018'), s * .02, .01, .045, .01, .012, .006, 0); }); E(jy, toon('#2a1a20'), 0, -.01, .055, .01, .008, .006, 0); P(rig, 'cap', jy, 1); }
    else { var belt = new T.Mesh(G('cbelt', function () { return new T.TorusGeometry(1, .2, 8, 28); }), toon('#1a1418')); belt.rotation.x = Math.PI / 2; belt.scale.set(.19, .18, .2); belt.position.y = .36 * k; bd.add(belt); outline(belt, .006); var pl = E(bd, GOLD, 0, .36 * k, .2, .08, .06, .025, .006); E(bd, toon('#e02030', { em: '#c01020', ei: .6 }), 0, .36 * k, .225, .025, .025, .01, 0);
      var sh = new T.Mesh(G('shorts', function () { return new T.CylinderGeometry(.19, .22, .14, 20, 1, true); }), toon('#ffffff', { map: bodyTex('#2040c0', '#2040c0', 'stripes', '#ffffff', false) })); sh.material.side = T.DoubleSide; sh.position.y = .28 * k; bd.add(sh); outline(sh, .006);
      var hb = new T.Mesh(G('hband', function () { return new T.TorusGeometry(1, .14, 8, 28); }), toon('#e02030')); hb.rotation.x = Math.PI / 2; hb.scale.set(.17 * k, .16 * k, .2); hb.position.set(0, .07 * k, 0); hd.add(hb); outline(hb, .005); tube(hd, toon('#e02030'), [[-.03, .07 * k, -.16 * k], [-.05, .02, -.24 * k], [-.02, -.04, -.27 * k]], .012, .008, 0); }
    return fop(H, B, { ey: .3, gap: .48, es: .23, st: champ ? 'fierce' : 'big', iris: '#4a2a1a', blush: !champ }); }
  CUSB[33] = roo; CUSB[34] = roo;

  // ---------- plumes en plus pour les oiseaux (tête, joues, poitrine) ----------
  (function () { var old = CUSB[10]; function birdPlus(rig, root, id, c) { var r = old(rig, root, id, c), H = r.head, B = r.body; if (!H || !B) return r; var hd = H.parent, hs = H.scale, bs = B.scale, bp = B.position, bdp = B.parent;
      var HC = H.material, CRM = toon(id === 12 ? '#ffffff' : '#fff0d0'), BR = toon(id === 12 ? '#6a3a1a' : shade(c[0] || '#a06030', -.15));
      for (var q = 0; q < 7; q++) { var a = (q / 6 - .5) * 2.2; tuft(hd, HC, H.position.x + Math.sin(a) * hs.x * .6, H.position.y + hs.y * .85, H.position.z - Math.cos(a) * hs.z * .3, Math.sin(a) * .7, 1, -.5, hs.y * .55, hs.x * .12, a, .004); }
      [-1, 1].forEach(function (s) { tufts(hd, HC, H.position.x + s * hs.x * .92, H.position.y - hs.y * .2, H.position.z, s, -.2, -.3, 5, hs.x * .35, hs.x * .1, .4, 100 + s); });
      var r0 = id === 10 ? 2 : 0; for (var row = r0; row < 5; row++) for (var k = 0; k < 7; k++) { var an = (k / 6 - .5) * 1.5 + (row % 2 ? .11 : 0), yy = bp.y + bs.y * (.4 - row * .2), rr = Math.sqrt(Math.max(0, 1 - Math.pow((yy - bp.y) / bs.y, 2))); var fg = grp(bdp, bp.x + Math.sin(an) * bs.x * rr * .98, yy, bp.z + Math.cos(an) * bs.z * rr * .98); fg.rotation.set(Math.PI - .35, 0, 0); fg.rotateY(-an); featherG(fg, row % 2 ? CRM : toon(shade(id === 12 ? '#ffffff' : '#fff0d0', -.06)), bs.y * .2, bs.x * .075); }
      return r; } CUSB[10] = CUSB[11] = CUSB[12] = birdPlus; })();
  // ================= LOT 8 =================
  // drap de fantôme : dôme lisse qui descend en robe, ourlet ondulé (vagues), un peu ouvert en bas
  function sheetGeo(waves, amp, flare) { return G('sheet' + waves + '|' + amp + '|' + flare, function () { var pr = [], i; for (i = 0; i <= 24; i++) { var t = i / 24, a = t * Math.PI * .5; pr.push(new T.Vector2(Math.sin(a) * (1 + (t > .6 ? (t - .6) * flare : 0)) + .0001, Math.cos(a) * 1.0)); } for (i = 1; i <= 12; i++) { var u = i / 12; pr.push(new T.Vector2(1 + .4 * flare + u * flare * .7, -u * 1.15)); }
      var g = new T.LatheGeometry(pr, 48), p = g.attributes.position; for (i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < -.2) { var an = Math.atan2(z, x), k = Math.min(1, (-.2 - y) / .95); p.setY(i, y + Math.sin(an * waves) * amp * k); var r = 1 + Math.sin(an * waves + 1.3) * .05 * k; p.setX(i, x * r); p.setZ(i, z * r); } } g.computeVertexNormals(); return g; }); }
  function ghostQ(rig, root, id, c) { var bd = grp(root, 0, .32, 0); rig.body = bd; rig.fly = 1.3;
    var col = { 29: '#b8a8f0', 30: '#5a4a8a', 69: '#7ab060', 79: '#f8f4ec' }[id], GH = toon(col, { em: shade(col, -.3), ei: .35 }); GH.transparent = true; GH.opacity = id === 79 ? .97 : .86; GH.side = T.DoubleSide;
    var sh = new T.Mesh(sheetGeo(id === 69 ? 9 : 6, id === 69 ? .14 : .1, id === 30 ? .55 : .35), GH); sh.scale.set(.25, .28, .24); sh.position.y = .42; bd.add(sh); outline(sh, .012); rig.B = sh;
    var H = E(bd, GH, 0, .44, .012, .262, .268, .252, 0); H.visible = false; rig.H = H;
    [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .22, .38, .02); a.rotation.z = s * .6; tubeR(a, GH, [[0, 0, 0], [s * .06, -.06, .03], [s * .1, -.1, .07]], [.06, .045, .035], .008); P(rig, 'arm', a, s, i); });
    var wisp = grp(bd, 0, .1, -.04); for (var k = 0; k < 3; k++) { var w = grp(wisp, (k - 1) * .09, 0, 0); tubeR(w, GH, [[0, 0, 0], [(k - 1) * .04, -.1, -.03], [(k - 1) * .02, -.2, -.06]], [.05, .03, .006], 0); P(rig, 'ant', w, 1, k); }
    var o = { ey: .1, gap: .4, es: .28, st: 'big', iris: '#2a1a3a', mouth: 'smile', my: -.3, blush: true };
    if (id === 29) { [-1, 1].forEach(function (s) { var e = grp(bd, s * .12, .62, -.01); e.rotation.z = -s * .35; var ec = cone(e, GH, .07, .14, 0, 0, 0, 0, 0, .006); ec.scale.z = .5; cone(e, toon('#f8c0e0'), .045, .09, 0, .01, .02, 0, 0, 0).scale.z = .3; P(rig, 'ear', e, s); }); whiskG(bd, .08, .4, .22, .14, .02, 3, toon('#ffffff', { em: '#c0b0ff', ei: .5 }));
      var bell = grp(bd, 0, .28, .2); bell.position.set(0, .2, .3); var bw = grp(bell, 0, .045, 0); [-1, 1].forEach(function (s2) { var lp = E(bw, toon('#e03060'), s2 * .035, 0, 0, .035, .022, .012, .004); lp.rotation.z = s2 * .4; }); E(bell, toon('#f8c838', { em: '#6a4a00', ei: .3 }), 0, 0, 0, .035, .035, .035, .005); o.st = 'cute'; o.mouth = 'cat'; o.iris = '#40a0ff'; }
    if (id === 30) { var hat = grp(bd, .02, .66, -.02); hat.rotation.z = -.15; E(hat, toon('#1a1424'), 0, 0, 0, .2, .02, .2, .006); var cyl = new T.Mesh(G('thc', function () { return new T.CylinderGeometry(.12, .12, .22, 24); }), toon('#1a1424')); cyl.position.y = .11; hat.add(cyl); outline(cyl, .006); var bnd = new T.Mesh(G('thb', function () { return new T.CylinderGeometry(.125, .125, .04, 24, 1, true); }), toon('#e0307a')); bnd.position.y = .04; hat.add(bnd);
      var mono = new T.Mesh(G('mono', function () { return new T.TorusGeometry(1, .12, 6, 20); }), toon('#f8c838')); mono.scale.setScalar(.055); mono.position.set(.08, .5, .22); bd.add(mono); tube(bd, toon('#f8c838'), [[.13, .48, .21], [.18, .38, .18], [.17, .3, .17]], .004, .004, 0);
      var bow = grp(bd, 0, .3, .21); [-1, 1].forEach(function (s) { E(bow, toon('#e0307a'), s * .04, 0, 0, .04, .025, .015, .004).rotation.z = s * .3; }); var cap = new T.Mesh(sheetGeo(7, .08, .7), toon('#a01030')); cap.material.side = T.DoubleSide; cap.scale.set(.27, .2, .26); cap.position.set(0, .32, -.03); bd.add(cap); outline(cap, .008); o.st = 'fierce'; o.mouth = 'grin'; o.iris = '#e0307a'; o.blush = false; }
    if (id === 69) { for (var p = 0; p < 9; p++) { var a2 = p * .7, pf = E(bd, GH, Math.cos(a2) * .2, .3 + Math.sin(p * 1.3) * .2, Math.sin(a2) * .18, .1, .09, .1, 0); P(rig, 'blink', pf, 1, p); } var core = E(bd, toon('#b0ff40', { em: '#80ff20', ei: 1 }), 0, .3, .05, .07, .07, .07, 0); P(rig, 'blink', core, 1, 9); for (var b = 0; b < 6; b++) { var bb = E(bd, toon('#b0ff40', { em: '#80ff20', ei: .8 }), Math.cos(b * 1.2) * .35, .2 + b * .08, Math.sin(b * 1.2) * .3, .025, .025, .025, .003); P(rig, 'blink', bb, 1, b); } o.st = 'sleepy'; o.mouth = 'open'; o.iris = '#b0ff40'; o.blush = false; }
    if (id === 79) { decal(H, [0, .05, 1], 1.1, 1.0, skullTex()); var crown = grp(bd, 0, .66, 0); for (var f = 0; f < 7; f++) { var a3 = (f / 6 - .5) * 2.4; flower5(crown, f % 2 ? '#ff9a20' : '#ff4a8a', Math.sin(a3) * .17, -Math.abs(Math.sin(a3)) * .05, Math.cos(a3) * .08, 1); }
      var pon = new T.Mesh(sheetGeo(10, .05, .4), toon('#ffffff', { map: fringeBands() })); pon.material.side = T.DoubleSide; pon.scale.set(.27, .18, .26); pon.position.set(0, .3, 0); bd.add(pon); outline(pon, .008); o.st = 'glow'; o.mouth = 'none'; o.iris = '#40d0ff'; o.blush = false; o.es = .3; }
    return fop(H, sh, o); }
  [29, 30, 69, 79].forEach(function (i) { CUSB[i] = ghostQ; });
  function skullTex() { if (TX.skq) return TX.skq; var c = cv(256), x = c.getContext('2d'); x.strokeStyle = '#e0307a'; x.lineWidth = 5; x.fillStyle = '#ff9a20';
    [[60, 70], [196, 70]].forEach(function (p) { x.beginPath(); for (var k = 0; k < 8; k++) { var a = k / 8 * 6.283; x.arc(p[0] + Math.cos(a) * 34, p[1] + 18 + Math.sin(a) * 30, 9, 0, 7); } x.stroke(); });
    x.fillStyle = '#2a1030'; x.beginPath(); x.moveTo(128, 120); x.lineTo(116, 146); x.lineTo(140, 146); x.fill(); x.lineWidth = 4; x.strokeStyle = '#2a1030'; x.beginPath(); x.moveTo(70, 190); x.quadraticCurveTo(128, 222, 186, 190); x.stroke(); for (var t = 0; t < 7; t++) { x.beginPath(); x.moveTo(84 + t * 15, 192 + Math.sin(t / 6 * 3.14) * 12); x.lineTo(84 + t * 15, 206 + Math.sin(t / 6 * 3.14) * 12); x.stroke(); }
    x.fillStyle = '#40c0ff'; for (var d = 0; d < 5; d++) { x.beginPath(); x.arc(78 + d * 25, 30, 6, 0, 7); x.fill(); } x.fillStyle = '#ff4a8a'; [[40, 140], [216, 140]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 10, 0, 7); x.fill(); }); return (TX.skq = tex(c)); }

  // ---------- YETIZ : yéti tout en mèches de poils, cornes, grosses mains griffues (FLOCON garde sa boule de neige) ----------
  (function () { var oldIce = CUSB[27]; function yetiQ(rig, root, id, c) { if (id === 27) return oldIce(rig, root, id, c);
      var FUR = toon('#ffffff', { map: bodyTex('#f4fbff', '#d8eef8', 'fur', null, false), bump: .3 }), SK = toon('#9ab8d8'), HN = toon('#e8e0d0'), ICE = toon('#c8f4ff', { em: '#60c8ff', ei: .4 });
      var bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, FUR, 0, .55, 0, .27, .3, .23); rig.B = B;
      for (var q = 0; q < 46; q++) { var u = q * 2.39, v = Math.acos(1 - 2 * (q + .5) / 46) * .95, dx = Math.sin(v) * Math.cos(u), dy = Math.cos(v), dz = Math.sin(v) * Math.sin(u); tuft(bd, FUR, dx * .25, .55 + dy * .28, dz * .21, dx, dy - .9, dz, .16, .05, u, .004); }
      [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .13, .32, 0); tubeR(th, FUR, [[0, 0, 0], [0, -.14, .04], [0, -.27, .02]], [.11, .09, .08], .01); E(th, SK, 0, -.3, .06, .1, .045, .14, .008); for (var t = -1; t <= 1; t++) cone(th, HN, .02, .05, t * .05, -.31, .19, Math.PI / 2, 0, .003); tufts(th, FUR, 0, -.2, 0, 0, -1, 0, 6, .1, .04, .7, 120 + i); P(rig, 'leg', th, s, i);
        var a = grp(bd, s * .29, .7, .02); a.rotation.z = s * .25; tubeR(a, FUR, [[0, 0, 0], [s * .04, -.18, .04], [s * .03, -.34, .08]], [.1, .085, .08], .01); tufts(a, FUR, s * .03, -.15, 0, s, -.6, 0, 6, .12, .04, .5, 130 + i); var hn = grp(a, s * .03, -.4, .1); E(hn, SK, 0, 0, 0, .1, .08, .09, .008); for (var f = -1; f <= 1; f++) { cone(hn, HN, .02, .07, f * .05, -.03, .08, 1.3, 0, .003); } rig.hands.push(hn); P(rig, 'arm', a, s, i); });
      var hd = grp(bd, 0, .92, .04); rig.head = hd; var H = E(hd, FUR, 0, 0, 0, .19, .17, .17); rig.H = H; E(hd, SK, 0, -.03, .11, .12, .1, .08, 0);
      [-1, 1].forEach(function (s) { horn(hd, HN, s * .14, .1, -.04, .18, .03, s, 1.2); }); for (var w = 0; w < 9; w++) { var a2 = (w / 8 - .5) * 2.4; tuft(hd, FUR, Math.sin(a2) * .16, .12, -Math.cos(a2) * .06, Math.sin(a2) * .5, 1, .2, .1, .04, a2, .004); }
      cone(hd, HN, .015, .04, -.05, -.09, .16, 0, 0, .002); cone(hd, HN, .015, .04, .05, -.09, .16, 0, 0, .002);
      for (var z = 0; z < 8; z++) { var fl = E(bd, toon('#ffffff', { em: '#c0f0ff', ei: .8 }), Math.cos(z * 1.6) * .45, .3 + z * .1, Math.sin(z * 1.6) * .4, .013, .013, .013, 0); P(rig, 'blink', fl, 1, z); }
      return fop(H, B, { ey: .15, gap: .42, es: .2, st: 'fierce', iris: '#4080c0', mouth: 'teeth', my: -.25, ms: .9, blush: false }); }
    CUSB[28] = yetiQ; })();

  // ---------- REQUINOU / MORBALEINE : vraies nageoires découpées, ouïes, dents ----------
  (function () { var oldF = CUSB[26]; function finPts(k) { return k === 'dor' ? [[0, 0], [.06, .16, .2, .22], [.16, .06], [.24, 0]] : k === 'pec' ? [[0, 0], [.08, -.04, .24, -.16], [.1, -.08], [.02, -.03]] : [[0, 0], [.1, .05, .18, .22], [.12, 0], [.18, -.22], [.1, -.05, 0, 0]]; }
    function sharkQ(rig, root, id, c) { if (id !== 26 && id !== 73) return oldF(rig, root, id, c); var wh = id === 73;
      var SC = toon('#ffffff', { map: bodyTex(wh ? '#2a3448' : c[0], wh ? '#8a96a8' : '#f4f8fc', 'scale', null, true), bump: .05 }), FN = toon(wh ? '#1e2638' : shade(c[0], -.1)), WH = toon('#f8f8f0'), GL = toon('#b0ff40', { em: '#80ff20', ei: 1 });
      var bd = grp(root, 0, wh ? .4 : .38, 0); rig.body = bd; rig.fly = .4;
      var B = latheY(bd, SC, wh ? 'whb' : 'shb', wh ? [[0, -.6], [.2, -.5], [.3, -.2], [.32, .1], [.28, .35], [.16, .55], [0, .62]] : [[0, -.6], [.12, -.5], [.2, -.2], [.22, .05], [.18, .3], [.08, .55], [0, .62]], 0, 0, 0, .3, 0, 1); B.rotation.x = Math.PI / 2; B.scale.set(1, 1, wh ? .9 : .85); rig.B = B;
      var H = E(bd, SC, 0, .31 + (wh ? .02 : 0), wh ? .3 : .38, wh ? .25 : .15, wh ? .2 : .12, wh ? .26 : .2, 0); rig.H = H;
      var dg = grp(bd, 0, .3 + (wh ? .26 : .19), -.02); flat(dg, FN, 'fdor', finPts('dor'), .02, .008).rotation.y = Math.PI / 2; dg.scale.setScalar(wh ? .8 : 1.1);
      [-1, 1].forEach(function (s, i) { var p = grp(bd, s * (wh ? .28 : .19), .22, .14); p.rotation.set(-.2, s * -.3, s * -.4); var pm = flat(p, FN, 'fpec', finPts('pec'), .015, .007); pm.scale.set(s * (wh ? 1.8 : 1.3), wh ? 1.8 : 1.3, 1); P(rig, 'fin', p, s, i);
        for (var g = 0; g < 3; g++) tube(bd, toon(wh ? '#141a28' : '#3a5a78'), [[s * (wh ? .27 : .16), .34 - g * .03, .2 - g * .04], [s * (wh ? .29 : .18), .3 - g * .03, .18 - g * .04], [s * (wh ? .27 : .16), .25 - g * .03, .17 - g * .04]], .006, .006, 0); });
      var tl = grp(bd, 0, .3, -.5); rig.tail = chain(rig, tl, 3, .1, wh ? .14 : .09, .05, SC, 'tail', [Math.PI / 2, 0, 0], .01, .8); var tf = grp(rig.tail[2], 0, -.08, 0); var tfm = flat(tf, FN, 'ftail', finPts('tail'), .02, .008); tfm.rotation.set(wh ? Math.PI / 2 : 0, wh ? 0 : Math.PI / 2, wh ? 0 : Math.PI / 2); tf.scale.setScalar(wh ? 1.6 : 1.2); P(rig, 'tailfin', tf, 1);
      if (!wh) { var jaw = grp(bd, 0, .24, .44); for (var t = 0; t < 7; t++) cone(jaw, WH, .012, .035, (t - 3) * .025, 0, -Math.abs(t - 3) * .01, Math.PI, 0, .002); var nose = E(bd, SC, 0, .32, .5, .08, .06, .09, .006); }
      else { for (var bn = 0; bn < 14; bn++) { var a = bn * 2.1, br = rockMesh(bd, toon('#c8c0b0'), 200 + bn, 0, Math.cos(a) * .24, .5 + Math.sin(bn) * .05, -.2 + (bn % 5) * .12, .03, .02, .03, .003); } for (var gr = 0; gr < 6; gr++) tube(bd, toon('#6a7688'), [[-.1 + gr * .04, .1, .4], [-.1 + gr * .04, .05, .1], [-.1 + gr * .04, .06, -.2]], .006, .006, 0);
        var sp = grp(bd, 0, .62, .1); for (var j = 0; j < 5; j++) { var jt = E(sp, GL, (j - 2) * .03, .08 + j * .04, 0, .03, .04, .03, 0); P(rig, 'blink', jt, 1, j); } for (var sc = 0; sc < 6; sc++) tube(bd, GL, [[Math.cos(sc) * .25, .4, -.1 + sc * .08], [Math.cos(sc) * .29, .3, -.08 + sc * .08]], .008, .005, 0); }
      return fop(H, B, { ey: .2, gap: wh ? .5 : .55, es: wh ? .18 : .2, st: wh ? 'sleepy' : 'fierce', iris: wh ? '#b0ff40' : '#2a2a3a', mouth: wh ? 'open' : 'none', my: -.35, blush: false }); }
    CUSB[26] = sharkQ; CUSB[73] = sharkQ; })();

  // ---------- NOXIRAT / NOXIBOSS : deux rats contaminés bien différents ----------
  (function () { var oldR = CUSB[66]; function noxQ(rig, root, id, c) { if (id === 66) { var r = oldR(rig, root, id, c); var hd = r.head.parent, mask = grp(hd, 0, -.03, .14); E(mask, toon('#3a4038'), 0, 0, 0, .09, .07, .06, .008); [-1, 1].forEach(function (s) { var f = new T.Mesh(G('gmf', function () { return new T.CylinderGeometry(1, 1, 1, 16); }), toon('#5a6058')); f.scale.set(.04, .05, .04); f.rotation.x = Math.PI / 2; f.position.set(s * .07, -.03, .03); mask.add(f); outline(f, .005); E(mask, toon('#b0ff40', { em: '#80ff20', ei: .8 }), s * .07, -.03, .056, .03, .03, .01, 0); }); return r; }
      // NOXIBOSS : rat mutant géant, voûté, citerne toxique sur le dos, tuyaux, bras démesurés
      var FUR = toon('#ffffff', { map: bodyTex('#2a2234', '#4a3a58', 'fur', null, false), bump: .3 }), SK = toon('#c08aa0'), GL = toon('#b0ff40', { em: '#80ff20', ei: 1 }), MT = toon('#6a7078'), RU = toon('#8a5a3a');
      var bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, FUR, 0, .6, -.02, .26, .26, .24); rig.B = B; E(bd, FUR, 0, .78, .06, .26, .18, .2, .01); E(bd, toon('#4a8a30'), 0, .55, .14, .16, .18, .1, 0);
      for (var q = 0; q < 14; q++) tuft(bd, FUR, (q % 3 - 1) * .08, .9 - Math.floor(q / 3) * .07, -.12 - (q % 2) * .04, (q % 3 - 1) * .3, .8, -.8, .14, .045, q, .004);
      var tank = new T.Mesh(G('tank', function () { return new T.CylinderGeometry(1, 1, 1, 20); }), MT); tank.scale.set(.12, .34, .12); tank.position.set(0, .82, -.26); tank.rotation.x = .3; bd.add(tank); outline(tank, .008); var lv = new T.Mesh(G('tankg', function () { return new T.CylinderGeometry(1, 1, 1, 20, 1, true); }), GL); lv.scale.set(.123, .18, .123); lv.position.set(0, .8, -.26); lv.rotation.x = .3; bd.add(lv); P(rig, 'blink', lv, 1);
      [-1, 1].forEach(function (s) { tube(bd, toon('#3a3a40'), [[s * .06, .96, -.3], [s * .2, 1.0, -.1], [s * .22, .92, .05], [s * .16, .82, .12]], .02, .02, .004); });
      [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .14, .42, -.04); E(th, FUR, 0, -.02, .02, .1, .13, .12, .01); tubeR(th, FUR, [[0, -.05, .03], [0, -.2, .1], [0, -.34, -.02], [0, -.4, .02]], [.08, .05, .04, .035], .008); E(th, SK, 0, -.41, .08, .06, .03, .1, .006); for (var t = -1; t <= 1; t++) cone(th, toon('#f0e8d0'), .012, .04, t * .03, -.42, .17, Math.PI / 2, 0, .002); P(rig, 'leg', th, s, i);
        var a = grp(bd, s * .3, .82, .1); a.rotation.set(-.5, 0, s * .35); tubeR(a, FUR, [[0, 0, 0], [s * .03, -.2, .04], [s * .02, -.42, .1]], [.09, .065, .06], .01); var arm2 = new T.Mesh(G('brace', function () { return new T.CylinderGeometry(1, 1, 1, 14); }), RU); arm2.scale.set(.07, .07, .07); arm2.position.set(s * .02, -.3, .08); a.add(arm2); outline(arm2, .005); var hn = grp(a, s * .02, -.48, .12); E(hn, SK, 0, 0, 0, .08, .06, .08, .008); for (var f = -1; f <= 1; f++) cone(hn, toon('#f0e8d0'), .016, .08, f * .04, -.03, .07, 1.2, 0, .003); rig.hands.push(hn); P(rig, 'arm', a, s, i); });
      var hd = grp(bd, 0, .92, .2); rig.head = hd; var H = snoutHead(hd, FUR, SK, toon('#ff6a9a'), .17, 1.4, .9); rig.H = H;
      [-1, 1].forEach(function (s) { var e = grp(hd, s * .14, .12, -.04); e.rotation.z = -s * .3; E(e, FUR, 0, 0, 0, .085, .085, .02, .007); E(e, SK, 0, 0, .012, .06, .06, .01, 0); E(e, toon('#1a1418'), s * .05, .05, .02, .025, .025, .02, 0); P(rig, 'ear', e, s); });
      [-1, 1].forEach(function (s) { toothBox(hd, toon('#d8e8a0'), s * .02, -.13, .32, .016, .05); }); whiskG(hd, .1, -.1, .26, .14, .03, 3, toon('#a0a0a8'));
      decal(H, [-.5, .4, .8], .3, .2, crackTex('#b0ff40')); E(hd, GL, -.08, .1, .14, .03, .03, .015, 0);
      var tl = grp(bd, 0, .45, -.24); rig.tail = chain(rig, tl, 8, .1, .05, .02, toon('#ffffff', { map: ringTex('#c08aa0'), bump: .2 }), 'tail', [2.0, 0, 0], .006); for (var sp2 = 2; sp2 < 8; sp2 += 2) cone(rig.tail[sp2], GL, .015, .05, 0, -.03, .03, .6, 0, .002);
      for (var d = 0; d < 5; d++) { var dr = E(bd, GL, Math.cos(d * 1.3) * .3, .2 + d * .1, Math.sin(d * 1.3) * .35, .02, .028, .02, 0); P(rig, 'blink', dr, 1, d); }
      return fop(H, B, { ey: .28, gap: .5, es: .22, st: 'fierce', iris: '#b0ff40', oneEye: -1, blush: false }); }
    CUSB[66] = noxQ; CUSB[67] = noxQ; })();

  // ---------- LAPINSTAR plus grand et détaillé (vraies jambes, pelage, poignets) ; HIBOULUNE avec plumes ----------
  (function () { var oldB = CUSB[62]; CUSB[62] = function (rig, root, id, c) { if (id !== 62) return oldB(rig, root, id, c); var r = oldB(rig, root, id, c), bd = rig.body, FUR = r.body.material;
      bd.children.slice().forEach(function (ch) { if (ch.userData && ch.userData.k) return; }); for (var q = 0; q < 10; q++) { var a = (q / 9 - .5) * 2; tuft(bd, toon('#ffffff'), Math.sin(a) * .1, .7, .08 + Math.cos(a) * .03, Math.sin(a) * .5, .4, 1, .09, .03, a, .004); }
      [-1, 1].forEach(function (s) { tufts(r.head.parent, FUR, s * .14, -.02, .03, s, -.3, .1, 4, .07, .022, .4, 140 + s); }); return r; };
    var oldO = CUSB[46]; CUSB[46] = function (rig, root, id, c) { var r = oldO(rig, root, id, c), H = r.head, hd = H.parent, hs = H.scale, B = r.body, bs = B.scale, bp = B.position, bdp = B.parent, FM = H.material, CR = toon('#e8e0f8');
      for (var q = 0; q < 8; q++) { var a = (q / 7 - .5) * 2.4; tuft(hd, FM, H.position.x + Math.sin(a) * hs.x * .7, H.position.y + hs.y * .7, H.position.z - Math.cos(a) * hs.z * .25, Math.sin(a) * .6, 1, -.4, hs.y * .4, hs.x * .1, a, .004); }
      for (var row = 1; row < 5; row++) for (var k = 0; k < 7; k++) { var an = (k / 6 - .5) * 1.5 + (row % 2 ? .11 : 0), yy = bp.y + bs.y * (.4 - row * .2), rr = Math.sqrt(Math.max(0, 1 - Math.pow((yy - bp.y) / bs.y, 2))), fg = grp(bdp, bp.x + Math.sin(an) * bs.x * rr * .98, yy, bp.z + Math.cos(an) * bs.z * rr * .98); fg.rotation.set(Math.PI - .35, 0, 0); fg.rotateY(-an); featherG(fg, row % 2 ? CR : toon('#d0c4ec'), bs.y * .2, bs.x * .075); }
      return r; }; })();
  // ================= LOT 9a : DRAGONS (vrais membres, écailles, plaques) =================
  function scaleMat(a, b) { return toon('#ffffff', { map: bodyTex(a, b, 'scale', null, true), bump: .08 }); }
  function bellyPlates(par, mat, x, y0, z0, n, w, step, tilt) { for (var i = 0; i < n; i++) { var p = E(par, mat, x, y0 - i * step, z0 - i * step * (tilt || 0), w * (1 - i * .04), step * .55, w * .45, .005); } }
  function dragonQ(rig, root, id, c) { var CL = toon('#f4ecd8');
    if (id === 37) { // DRAGOUILLE : bébé assis dans sa coquille, bulles
      var SC = scaleMat(c[0], c[1]), BE = toon(c[1]), SH = toon('#ffffff', { map: bodyTex('#f8f4e8', '#f8f4e8', 'spots', '#d8c8a0', false) }); SH.side = T.DoubleSide;
      var bd = grp(root, 0, 0, 0); rig.body = bd; var B = E(bd, SC, 0, .25, 0, .19, .2, .18); rig.B = B; bellyPlates(bd, BE, 0, .34, .14, 4, .1, .055, -.2);
      var egg = new T.Mesh(G('eggb', function () { var p = []; for (var i = 0; i <= 12; i++) { var t = i / 12; p.push(new T.Vector2(Math.sin(t * Math.PI * .55) * 1 + .001, -Math.cos(t * Math.PI * .55))); } var g = new T.LatheGeometry(p, 28), ps = g.attributes.position; for (var k = 0; k < ps.count; k++) { var y = ps.getY(k); if (y > -.25) { var an = Math.atan2(ps.getZ(k), ps.getX(k)); ps.setY(k, Math.min(y, -.25 + Math.abs(Math.sin(an * 5)) * .25)); } } g.computeVertexNormals(); return g; }), SH); egg.scale.set(.25, .26, .24); egg.position.y = .27; bd.add(egg); outline(egg, .008);
      [-1, 1].forEach(function (s, i) { var a = grp(bd, s * .16, .33, .08); a.rotation.set(-.6, 0, s * .5); tubeR(a, SC, [[0, 0, 0], [0, -.06, .02], [0, -.1, .05]], [.04, .032, .03], .006); for (var f = -1; f <= 1; f++) cone(a, CL, .008, .025, f * .015, -.12, .07, 1.3, 0, .002); P(rig, 'arm', a, s, i);
        var w = grp(bd, s * .1, .4, -.12); w.rotation.set(0, s * -.5, s * .3); var wi = grp(w, 0, 0, 0); wi.scale.set(s, 1, 1); flat(wi, toon(shade(c[0], .15)), 'bwing', [[0, 0], [.06, .1, .16, .1], [.12, .04], [.14, -.02], [.06, 0, 0, 0]], .008, .005); P(rig, 'wing', w, s, 0, { kind: 'bat', fq: 3 }); });
      var hd = grp(bd, 0, .53, .02); rig.head = hd; var H = snoutHead(hd, SC, BE, toon(c[0]), .18, .75, 1.05, { wid: 1.06 }); rig.H = H;
      [-1, 1].forEach(function (s) { horn(hd, CL, s * .07, .14, -.05, .07, .02, s, .4); E(hd, SC, s * .16, .02, -.02, .03, .07, .03, .005).rotation.z = s * .9; });
      var cap = new T.Mesh(G('eggc', function () { var p = []; for (var i = 0; i <= 10; i++) { var t = i / 10; p.push(new T.Vector2(Math.sin(t * Math.PI * .5) + .001, Math.cos(t * Math.PI * .5))); } var g = new T.LatheGeometry(p.reverse(), 24), ps = g.attributes.position; for (var k = 0; k < ps.count; k++) { var y = ps.getY(k); if (y < .3) { var an = Math.atan2(ps.getZ(k), ps.getX(k)); ps.setY(k, Math.max(y, .3 - Math.abs(Math.sin(an * 4)) * .3)); } } g.computeVertexNormals(); return g; }), SH); cap.scale.set(.15, .12, .15); cap.position.set(.03, .1, -.02); cap.rotation.z = -.25; hd.add(cap); outline(cap, .006);
      var tl = grp(bd, 0, .12, -.15); rig.tail = chain(rig, tl, 5, .06, .06, .02, SC, 'tail', [2.4, 0, 0], .006); for (var j = 1; j < 5; j++) rig.tail[j].rotation.x = .35;
      for (var b = 0; b < 5; b++) { var bu = E(bd, toon('#c8f0ff', { em: '#60c8ff', ei: .4 }), .1 + b * .05, .6 + b * .06, .2 + b * .02, .02 + b * .006, .02 + b * .006, .02 + b * .006, .003); bu.material.transparent = true; bu.material.opacity = .6; P(rig, 'blink', bu, 1, b); }
      return fop(H, B, { ey: .3, gap: .5, es: .28, st: 'big', iris: '#3a4aa0', blush: true }); }
    if (id === 38) { // DRAGONNET : jeune dragon à 4 pattes, long cou, crête d'épines, ailes trop petites
      var SC2 = scaleMat(c[0], c[1]), BE2 = toon(c[1]);
      var K = quad(rig, root, { L: .3, bl: .62, br: .17, w: .9, hr: .16, sl: 1.3, sw: .9, fur: SC2, cr: BE2, nose: toon(shade(c[0], -.2)), lt: .05, nh: .24, nz: .14, chest: 1.1,
        leg: { paw: SC2, claw: CL },
        ears: function (k) { [-1, 1].forEach(function (s) { horn(k.hd, CL, s * .07, .1, -.08, .18, .022, s, .7); }); },
        tail: function (k) { var t = grp(k.bd, 0, k.y0 + .04, -k.BL * .5); rig.tail = chain(rig, t, 7, .09, .085, .025, SC2, 'tail', [1.75, 0, 0], .008); var tip = grp(rig.tail[6], 0, -.06, 0); flat(tip, toon('#f8f8f8'), 'tarrow', [[0, 0], [.07, -.04], [0, -.14], [-.07, -.04]], .02, .006).rotation.y = Math.PI / 2; for (var q = 1; q < 7; q++) cone(rig.tail[q], toon('#f8f8f8'), .02, .05, 0, -.03, -.06, -.5, 0, .002); },
        extra: function (k) { for (var q = 0; q < 8; q++) cone(k.bd, toon('#f8f8f8'), .03, .08 - Math.abs(q - 3) * .006, 0, k.y0 + k.BR * .9, k.BL * .35 - q * .1, -.3, 0, .004); bellyPlates(k.bd, BE2, 0, k.y0 - .08, k.BL * .44, 5, .1, .03, 1.2);
          [-1, 1].forEach(function (s) { var w = grp(k.bd, s * .12, k.y0 + .14, .05); w.rotation.set(0, s * -.4, s * .4); var wi = grp(w, 0, 0, 0); wi.scale.set(s, 1, 1); var MEM = toon(shade(c[0], .2)); MEM.side = T.DoubleSide; flat(wi, MEM, 'mwing', [[0, 0], [.1, .16, .26, .16], [.2, .07], [.24, .0], [.12, .03], [.12, -.04], [.04, .0]], .008, .005); P(rig, 'wing', w, s, 0, { kind: 'bat', fq: 2.5 }); });
          [-1, 1].forEach(function (s) { E(k.hd, SC2, s * .14, -.02, -.02, .03, .06, .02, .004).rotation.z = s * .8; }); } });
      return fop(K.H, K.B, { ey: .3, gap: .5, es: .23, st: 'big', iris: '#3a3aa0', blush: false }); }
    // DRACOMISTRO / FUMARÉON : grands dragons debout (cuisses massives, avant-bras griffus, cou, mâchoire, grandes ailes)
    var tox = id === 72, SC3 = scaleMat(tox ? '#3a3030' : c[0], tox ? '#5a6a40' : c[1]), BE3 = toon(tox ? '#6a8a40' : c[1]), MEMB = toon(tox ? '#4a5a30' : '#c04030'); MEMB.side = T.DoubleSide; var GL = toon('#b0ff40', { em: '#80ff20', ei: 1 }), k3 = 1.15;
    var bd3 = grp(root, 0, 0, 0); rig.body = bd3; var B3 = E(bd3, SC3, 0, .58 * k3, 0, .22 * k3, .3 * k3, .2 * k3); rig.B = B3; E(bd3, SC3, 0, .78 * k3, .04, .2 * k3, .16 * k3, .17 * k3, .01); bellyPlates(bd3, BE3, 0, .8 * k3, .2 * k3, 7, .13 * k3, .06 * k3, -.15);
    [-1, 1].forEach(function (s, i) { var th = grp(bd3, s * .14 * k3, .38 * k3, -.02); E(th, SC3, 0, -.02, .03, .12 * k3, .17 * k3, .15 * k3, .01); tubeR(th, SC3, [[0, -.06, .06], [0, -.2 * k3, .1], [0, -.32 * k3, -.04], [0, -.4 * k3, .0]], [.09 * k3, .06 * k3, .05 * k3, .045 * k3], .008); var ft = grp(th, 0, -.41 * k3, .04); E(ft, SC3, 0, 0, .03, .07 * k3, .035 * k3, .1 * k3, .006); for (var t = -1; t <= 1; t++) cone(ft, CL, .016, .05, t * .035, -.01, .13 * k3, Math.PI / 2, 0, .003); P(rig, 'leg', th, s, i);
      var a = grp(bd3, s * .22 * k3, .82 * k3, .06); a.rotation.set(-.7, 0, s * .3); E(a, SC3, 0, -.02, 0, .07, .08, .07, .008); tubeR(a, SC3, [[0, 0, 0], [0, -.14, -.03], [0, -.26 * k3, .04]], [.06, .045, .04], .008); var hn = grp(a, 0, -.3 * k3, .05); E(hn, SC3, 0, 0, 0, .05, .045, .05, .006); for (var f = -1; f <= 1; f++) cone(hn, CL, .012, .055, f * .025, -.02, .04, 1.1, 0, .002); rig.hands.push(hn); P(rig, 'arm', a, s, i); });
    tubeR(bd3, SC3, [[0, .9 * k3, .06], [0, 1.02 * k3, .1], [0, 1.1 * k3, .14]], [.1 * k3, .08 * k3, .075 * k3], .008);
    var hd3 = grp(bd3, 0, 1.17 * k3, .18); rig.head = hd3; var H3 = snoutHead(hd3, SC3, BE3, toon(shade(tox ? '#3a3030' : c[0], -.25)), .19 * k3, 1.35, .9); rig.H = H3;
    [-1, 1].forEach(function (s) { horn(hd3, CL, s * .08, .12, -.1, .26, .03, s, 1.1); E(hd3, SC3, s * .15, .01, -.03, .03, .07, .02, .004).rotation.z = s * .9; for (var q = 0; q < 3; q++) cone(hd3, CL, .012, .035, s * .05, -.13, .22 - q * .05, Math.PI, 0, .002); });
    for (var sp = 0; sp < 10; sp++) cone(bd3, toon(tox ? '#80d040' : c[2]), .035, .1 - Math.abs(sp - 4) * .006, 0, (1.05 - sp * .07) * k3, (-.05 - sp * .02) * k3, -.6, 0, .004);
    batWing(rig, bd3, .18 * k3, .9 * k3, -.14, 1.5, CL, MEMB);
    var tl3 = grp(bd3, 0, .38 * k3, -.18); rig.tail = chain(rig, tl3, 8, .11 * k3, .1 * k3, .025, SC3, 'tail', [2.05, 0, 0], .01); var tp = grp(rig.tail[7], 0, -.08, 0);
    if (!tox) { tp.rotation.x = Math.PI; flame(rig, tp, .22, c); } else { E(tp, GL, 0, 0, 0, .05, .05, .05, 0); P(rig, 'blink', tp.children[0], 1);
      [-1, 1].forEach(function (s) { var ch = new T.Mesh(G('chim', function () { return new T.CylinderGeometry(.04, .05, .2, 12); }), toon('#4a4040')); ch.position.set(s * .1 * k3, 1.0 * k3, -.16); ch.rotation.x = -.4; bd3.add(ch); outline(ch, .005); for (var sm = 0; sm < 3; sm++) { var pf = E(bd3, toon('#8aa860'), s * .12 * k3, (1.1 + sm * .08) * k3, -.22 - sm * .04, .05 + sm * .02, .05 + sm * .02, .05 + sm * .02, 0); pf.material.transparent = true; pf.material.opacity = .6; P(rig, 'blink', pf, 1, sm); } });
      for (var v = 0; v < 6; v++) tube(bd3, GL, [[Math.cos(v) * .2, .5 + v * .06, .1], [Math.cos(v) * .24, .45 + v * .06, 0]], .008, .005, 0); }
    return fop(H3, B3, { ey: .3, gap: .5, es: .2, st: 'fierce', iris: tox ? '#b0ff40' : '#f8c838', blush: false }); }
  [37, 38, 39, 72].forEach(function (i) { CUSB[i] = dragonQ; });
  // ================= LOT 9b : SERPENTS (corps continus, chacun sa silhouette) =================
  function featherCollar(par, y, z, r, n, len, mats, tilt) { for (var i = 0; i < n; i++) { var a = i / n * 6.283, fg = grp(par, Math.cos(a) * r, y, z + Math.sin(a) * r); fg.rotation.order = 'YXZ'; fg.rotation.set(tilt || 1.9, -a + Math.PI / 2, 0); featherG(fg, mats[i % mats.length], len, len * .28); } }
  function layeredWing(rig, par, x, y, z, s, sc, mats, kind) { var w = grp(par, x, y, z); w.rotation.set(-.15, s * -.3, s * .25); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1);
    for (var row = 0; row < 3; row++) for (var i = 0; i < 7 - row * 2; i++) { var t = i / (6 - row * 2 || 1), fg = grp(inn, .02 + t * .1 * sc, -.01 - row * .01, row * .008); fg.rotation.z = -1.0 - t * 1.1; featherG(fg, mats[(row + i) % mats.length], (.5 - row * .14 + Math.sin(t * 2.8) * .14) * sc, .085 * sc); }
    P(rig, 'wing', w, s, 0, { kind: kind || 'feather', fq: 2 }); return w; }
  function serpQ(rig, root, id, c) { var sea = id === 87, st = sea ? 3 : id - 91;
    var SC = toon('#ffffff', { map: bodyTex(c[0], c[1], 'scale', null, false), bump: .06 }), BL = toon(c[1]), AC = toon(c[2]), GOLD = toon('#f8c838', { em: '#6a4a00', ei: .3 }), RED = toon('#e02848'), YEL = toon('#ffd040'), GRN = toon(c[0]);
    var bd = grp(root, 0, 0, 0); rig.body = bd; var pts = [], rads = [], i, k = [1, 1.25, 1.5, 1.45][st];
    if (st === 0) { // spirale serrée au sol, petite tête levée
      for (i = 0; i <= 14; i++) { var t = i / 14, a = t * 6.283 * 1.3, r = (.2 - t * .1) * k; pts.push([Math.cos(a) * r, .07 + t * .06, Math.sin(a) * r - .02]); rads.push((.05 + t * .035) * k); } pts.push([0, .26, .06]); rads.push(.075 * k); pts.push([0, .38, .1]); rads.push(.07 * k); }
    else if (st === 1) { // S dressé, plus haut
      for (i = 0; i <= 8; i++) { var t1 = i / 8, a1 = t1 * Math.PI * 1.4 + 2.2; pts.push([Math.cos(a1) * .25 * k, .07, Math.sin(a1) * .22 * k - .05]); rads.push((.03 + t1 * .05) * k); } [[0, .14, .12], [-.06, .3, .06], [.02, .46, .02], [0, .58, .08]].forEach(function (p) { pts.push([p[0] * k, p[1] * k, p[2] * k]); rads.push(.085 * k); }); }
    else if (st === 2) { // grand serpent qui ondule dans les airs
      for (i = 0; i <= 12; i++) { var t2 = i / 12; pts.push([Math.sin(t2 * 7.5) * .22 * k * (1 - t2 * .3), .2 + t2 * .55 * k, -.5 * k + t2 * .58 * k]); rads.push((.03 + Math.sin(t2 * 3.14 * .9) * .07 + t2 * .02) * k); } rig.fly = .6; }
    else { // serpent des mers : bosses épaisses + cou dressé
      for (i = 0; i <= 10; i++) { var t3 = i / 10, a3 = t3 * Math.PI * 1.6 + 2.4; pts.push([Math.cos(a3) * .3 * k, .1 + Math.max(0, Math.sin(t3 * 9)) * .06, Math.sin(a3) * .26 * k - .05]); rads.push((.05 + t3 * .07) * k); } [[0, .2, .12], [0, .4, .1], [0, .55, .14]].forEach(function (p) { pts.push([p[0] * k, p[1] * k, p[2] * k]); rads.push(.12 * k); }); }
    var B = tubeR(bd, SC, pts, rads, .012); rig.B = B;
    var end = pts[pts.length - 1], hd = grp(bd, end[0], end[1] + .04 * k, end[2] + .05 * k); rig.head = hd; var hr = [.13, .14, .16, .17][st] * k;
    var H = snoutHead(hd, SC, BL, toon(shade(c[0], -.3)), hr, st === 3 ? 1.5 : 1.25, st === 3 ? 1.25 : 1.05, { wid: 1.18 }); H.scale.y *= .85; rig.H = H;
    if (st < 3) { var crest = grp(hd, 0, hr * .7, -hr * .4); var nC = [3, 5, 9][st]; for (i = 0; i < nC; i++) { var ca = (i / (nC - 1 || 1) - .5) * 1.6, fg = grp(crest, 0, 0, 0); fg.rotation.set(-.6, 0, ca); featherG(fg, [RED, YEL, GRN, AC][i % 4], hr * [1.4, 1.8, 3][st], hr * .3); } P(rig, 'ear', crest, 1); }
    if (st === 0) { var tf = grp(bd, pts[0][0], pts[0][1], pts[0][2]); tf.rotation.set(-1, 0, .6); featherG(tf, RED, .16, .045); featherG(grp(tf, .02, 0, 0), YEL, .12, .04); for (i = 0; i < 4; i++) tube(bd, toon(c[2]), [[pts[3 * i + 1][0] * 1.0, pts[3 * i + 1][1] + rads[3 * i + 1] * .9, pts[3 * i + 1][2]], [pts[3 * i + 2][0], pts[3 * i + 2][1] + rads[3 * i + 2] * .9, pts[3 * i + 2][2]]], .012, .012, 0); }
    if (st === 1) { featherCollar(bd, end[1] - .1 * k, end[2] - .02, .09 * k, 12, .14 * k, [RED, YEL, GRN], 1.6); [-1, 1].forEach(function (s) { layeredWing(rig, bd, s * .07 * k, end[1] - .14 * k, end[2] - .06, s, .55, [GRN, YEL, RED]); }); var tf2 = grp(bd, pts[0][0], pts[0][1], pts[0][2]); for (i = 0; i < 3; i++) { var f2 = grp(tf2, 0, 0, 0); f2.rotation.set(-1.2, 0, (i - 1) * .4); featherG(f2, [RED, YEL, GRN][i], .2, .05); } }
    if (st === 2) { featherCollar(bd, end[1] - .12 * k, end[2] - .04, .12 * k, 16, .2 * k, [RED, GOLD, GRN, toon('#30c0ff')], 1.5); [-1, 1].forEach(function (s) { layeredWing(rig, bd, s * .09 * k, end[1] - .2 * k, end[2] - .12, s, 1.1, [GRN, toon('#30c0ff'), RED, GOLD]); E(hd, GOLD, s * hr * .95, 0, 0, .04, .04, .015, .004); var dsk = new T.Mesh(G('earsp', function () { return new T.TorusGeometry(1, .3, 6, 16); }), GOLD); dsk.scale.setScalar(.035); dsk.position.set(s * hr * 1.0, -hr * .2, .01); dsk.rotation.y = Math.PI / 2; hd.add(dsk); horn(hd, toon('#f8f0d0'), s * .07 * k, hr * .5, -hr * .4, .18, .022, s, .8); });
      var tf3 = grp(bd, pts[0][0], pts[0][1], pts[0][2]); tf3.rotation.x = -.4; for (i = 0; i < 7; i++) { var f3 = grp(tf3, 0, 0, 0); f3.rotation.set(-2.2, 0, (i - 3) * .3); featherG(f3, [RED, GOLD, GRN, toon('#30c0ff')][i % 4], .4 - Math.abs(i - 3) * .04, .07); }
      for (i = 0; i < 5; i++) { var gb = new T.Mesh(G('gband', function () { return new T.TorusGeometry(1, .12, 6, 20); }), GOLD); var p = pts[2 + i * 2], q = pts[3 + i * 2]; gb.position.set(p[0], p[1], p[2]); gb.lookAt(q[0] + bd.position.x, q[1], q[2]); gb.scale.setScalar(rads[2 + i * 2] * 1.05); bd.add(gb); }
      for (i = 0; i < 4; i++) cone(hd, toon('#f8f0d0'), .012, .04, (i - 1.5) * .025, -hr * .55, hr * .95, Math.PI, 0, .002); }
    if (st === 3) { for (i = 2; i < pts.length; i++) { var fq = grp(bd, pts[i][0], pts[i][1] + rads[i] * .85, pts[i][2]); fq.rotation.y = Math.atan2(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]) + Math.PI / 2; flat(fq, AC, 'srfin', [[0, 0], [.05, .1], [.12, .02]], .01, .005).scale.setScalar(k * 1.1); }
      [-1, 1].forEach(function (s) { var bb = grp(hd, s * .07 * k, -.05, .22 * k); bb.rotation.set(.4, 0, s * .6); chain(rig, bb, 4, .05 * k, .012, .005, AC, 'ant', [-.6, 0, -s * .6], .003); horn(hd, toon('#f8f0d0'), s * .09 * k, hr * .6, -hr * .3, .22, .03, s, 1.4); var fn = grp(hd, s * hr * .95, 0, -.02); fn.rotation.z = -s * .6; flat(fn, AC, 'sefin', [[0, 0], [.1, .05], [.14, .12], [.05, .1], [0, .05]], .01, .005).scale.set(s * k, k, 1); P(rig, 'ear', fn, s); });
      for (i = 0; i < 4; i++) cone(hd, toon('#f8f0d0'), .015, .05, (i - 1.5) * .035, -hr * .5, hr * 1.1, Math.PI, 0, .002); var tf4 = grp(bd, pts[0][0], pts[0][1], pts[0][2]); flat(tf4, AC, 'ftail', [[0, 0], [.1, .05, .18, .22], [.12, 0], [.18, -.22], [.1, -.05, 0, 0]], .02, .008).rotation.y = 1.2; }
    return fop(H, B, { ey: .3, gap: .5, es: st === 0 ? .27 : .22, st: st === 0 ? 'big' : st === 1 ? 'soft' : 'fierce', iris: sea ? '#ff3030' : st === 2 ? '#ffd040' : '#e08020', blush: st === 0 }); }
  [87, 91, 92, 93].forEach(function (i) { CUSB[i] = serpQ; });
  // ---------- NOPALOU / NOPALAZO : créatures en RAQUETTES de figuier de Barbarie (plats, ovales), figues rouges ----------
  function padGeo() { return G('npad', function () { var g = new T.SphereGeometry(1, 28, 18), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var z = p.getZ(i); p.setZ(i, z * .28 * (1 - Math.pow(Math.abs(p.getY(i)), 3) * .3)); } g.computeVertexNormals(); return g; }); }
  function nopal(par, MAT, SP, x, y, z, sx, sy, rx, ry, rz, n) { var g = grp(par, x, y, z); g.rotation.set(rx || 0, ry || 0, rz || 0); var m = new T.Mesh(padGeo(), MAT); m.scale.set(sx, sy, sx); m.castShadow = true; g.add(m); outline(m, .01);
    for (var k = 0; k < (n || 12); k++) { var a = k * 2.4, rr = Math.sqrt((k + .5) / (n || 12)) * .8; [-1, 1].forEach(function (s) { var px = Math.cos(a) * rr * sx, py = Math.sin(a) * rr * sy, pz = s * sx * .27 * Math.sqrt(Math.max(0, 1 - rr * rr)); E(g, toon('#f4e8b0'), px, py, pz, .012, .012, .006, 0); cone(g, SP, .004, .035, px, py, pz, s * 1.4, 0, 0); }); } return g; }
  function nopalQ(rig, root, id, c) { var big = id === 81, PADM = toon('#ffffff', { map: bodyTex(c[0], shade(c[0], .1), 'spots', shade(c[0], -.1), false), bump: .12 }), SP = toon('#fff8e0'), FR = toon('#e02a60'), FR2 = toon('#ff7a20');
    var bd = grp(root, 0, 0, 0); rig.body = bd; var B, H;
    function tunas(par, y, z, n, r) { for (var t = 0; t < n; t++) { var a = (t / (n - 1 || 1) - .5) * 1.6, f = E(par, t % 2 ? FR : FR2, Math.sin(a) * r, y + Math.cos(a) * r * .5, z, .05, .065, .05, .006); cone(par, toon('#6a3a20'), .02, .02, Math.sin(a) * r, y + Math.cos(a) * r * .5 + .06, z, 0, 0, .002); } }
    if (!big) { var body = nopal(bd, PADM, SP, 0, .34, 0, .26, .3, 0, 0, 0, 14); B = body.children[0]; rig.B = B; H = E(body, PADM, 0, .05, .02, .25, .25, .08, 0); H.visible = false; rig.H = H;
      [-1, 1].forEach(function (s, i) { var a = nopal(bd, PADM, SP, s * .27, .38, 0, .09, .11, 0, 0, -s * .7, 5); P(rig, 'arm', a, s, i); var l = grp(bd, s * .1, .06, .02); tubeR(l, PADM, [[0, 0, 0], [0, -.04, .02]], [.05, .045], .006); E(l, toon(shade(c[0], -.15)), 0, -.05, .04, .055, .03, .07, .005); P(rig, 'leg', l, s, i); });
      var ear = nopal(bd, PADM, SP, .1, .66, 0, .08, .11, 0, 0, -.3, 5); tunas(bd, .64, .02, 3, .08); flower5(bd, '#ffd040', -.1, .6, .04, 1.1);
      return fop(H, B, { ey: .2, gap: .4, es: .25, st: 'cute', iris: '#2a3a20', mouth: 'smile', my: -.25, blush: true }); }
    // NOPALAZO : grand gaillard en raquettes empilées, bras-raquettes en chaîne, couronne de figues, gros poings
    var torso = nopal(bd, PADM, SP, 0, .62, 0, .28, .36, 0, 0, 0, 16); B = torso.children[0]; rig.B = B; var hip = nopal(bd, PADM, SP, 0, .25, 0, .22, .2, 0, 0, 0, 8);
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .12, .14, 0); var lp = nopal(l, PADM, SP, 0, -.04, 0, .08, .12, 0, 0, s * .1, 4); E(l, toon(shade(c[0], -.2)), 0, -.14, .04, .07, .035, .1, .006); P(rig, 'leg', l, s, i);
      var a = grp(bd, s * .3, .78, 0); a.rotation.z = -s * .9; nopal(a, PADM, SP, 0, -.1, 0, .08, .13, 0, 0, 0, 5); var fa = grp(a, 0, -.22, 0); fa.rotation.z = s * 1.6; nopal(fa, PADM, SP, 0, -.09, 0, .07, .12, 0, 0, 0, 5); var fist = nopal(fa, PADM, SP, 0, -.22, 0, .07, .06, 0, 0, 0, 3); rig.hands.push(fist); P(rig, 'arm', a, s, i); });
    var head = nopal(bd, PADM, SP, 0, 1.08, 0, .2, .2, 0, 0, 0, 10); H = E(head, PADM, 0, 0, .02, .19, .19, .07, 0); H.visible = false; rig.H = H; rig.head = head;
    tunas(bd, 1.27, .0, 5, .14); flower5(bd, '#ff5aa0', .14, 1.22, .05, 1.2);
    var belt = new T.Mesh(G('nbelt', function () { return new T.TorusGeometry(1, .1, 8, 32); }), toon('#6a3a20')); belt.rotation.x = Math.PI / 2; belt.scale.set(.22, .08, .2); belt.position.y = .38; bd.add(belt); E(bd, toon('#f8c838', { em: '#6a4a00', ei: .3 }), 0, .38, .08, .06, .045, .015, .005);
    return fop(H, B, { ey: .15, gap: .42, es: .24, st: 'fierce', iris: '#2a3a20', mouth: 'grin', my: -.3, blush: false }); }
  CUSB[80] = nopalQ; CUSB[81] = nopalQ;
  // ---------- CHAMPICHOU / CHAMPIMAGE : petits pieds et spores ----------
  (function () { var oldM = CUSB[40]; function mushPlus(rig, root, id, c) { var r = oldM(rig, root, id, c); if (id === 74) return r; var bd = rig.body, k = id === 41 ? 1.15 : 1, FT = toon(shade(c[1], -.1));
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .09 * k, .04, .03); tubeR(l, FT, [[0, .04, 0], [0, 0, .02]], [.05 * k, .05 * k], .006); E(l, FT, 0, -.01, .05, .06 * k, .035, .08 * k, .006); P(rig, 'leg', l, s, i); });
      for (var p = 0; p < 6; p++) { var sp = E(bd, toon('#fff4c0', { em: '#ffe080', ei: .7 }), Math.cos(p * 1.1) * .3 * k, .55 * k + p * .05, Math.sin(p * 1.1) * .3, .012, .012, .012, 0); P(rig, 'blink', sp, 1, p); } return r; }
    CUSB[40] = CUSB[41] = mushPlus; })();
  // ================= LOT 10 : LÉGENDAIRES avec vrais membres =================
  // TEMPESTOR : grand rapace d'orage, corps fuselé, cou à plumes, cuisses emplumées, serres, ailes en couches
  // ---------- PLUMES (comme l'aigle du jeu d'oiseau) : cartes de plumes courbées, texturées (rachis + barbes), fusionnées en un seul maillage
  function featherTex(a, b, tip) { var key = 'ftx' + a + b + (tip || ''); if (TX[key]) return TX[key]; var c = cv(64, 256), x = c.getContext('2d'); var g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, shade(a, -.1)); g.addColorStop(.75, a); g.addColorStop(1, tip || shade(a, .12)); x.fillStyle = g; x.fillRect(0, 0, 64, 256);
    for (var i = 0; i < 70; i++) { var y = 256 - i * 3.7; x.strokeStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.12)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(32, y); x.quadraticCurveTo(46, y - 8, 64, y - 16); x.moveTo(32, y); x.quadraticCurveTo(18, y - 8, 0, y - 16); x.stroke(); }
    x.strokeStyle = b; x.lineWidth = 3; x.beginPath(); x.moveTo(32, 256); x.lineTo(32, 6); x.stroke(); var t = tex(c); return (TX[key] = t); }
  function fCardGeo(len, w, bend) { return G('fcard' + len + '|' + w + '|' + bend, function () { var sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(w * 1.05, len * .22, w, len * .58); sh.quadraticCurveTo(w * .75, len * .93, 0, len); sh.quadraticCurveTo(-w * .7, len * .9, -w * .85, len * .58); sh.quadraticCurveTo(-w * .95, len * .22, 0, 0);
      var g = new T0.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false, curveSegments: 5 }), p = g.attributes.position, uv = g.attributes.uv; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), t = y / len; uv.setXY(i, (x / w + 1) / 2, t); p.setZ(i, p.getZ(i) - bend * len * t * t); } g.computeVertexNormals(); return g; }); }
  function mergeCards(list) { var n = 0; list.forEach(function (q) { n += q.g.attributes.position.count; }); var P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), o = 0, v = new T.Vector3(), nm = new T.Matrix3();
    list.forEach(function (q) { var p = q.g.attributes.position, nr = q.g.attributes.normal, uv = q.g.attributes.uv; nm.getNormalMatrix(q.m); for (var i = 0; i < p.count; i++, o++) { v.fromBufferAttribute(p, i).applyMatrix4(q.m); P[o * 3] = v.x; P[o * 3 + 1] = v.y; P[o * 3 + 2] = v.z; v.fromBufferAttribute(nr, i).applyMatrix3(nm).normalize(); N[o * 3] = v.x; N[o * 3 + 1] = v.y; N[o * 3 + 2] = v.z; U[o * 2] = uv.getX(i); U[o * 2 + 1] = uv.getY(i); } });
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.computeBoundingSphere(); return g; }
  // manteau de plumes posé sur une ellipsoïde (centre c, rayons r, inclinaison rx) : rangées décalées qui se chevauchent, plumes tournées vers le bas (ou l'arrière)
  function featherCoat(par, mat, c, r, rx, th0, th1, ph0, ph1, rows, cols, len, w, o) { o = o || {}; var L = [], Q = new T.Quaternion().setFromEuler(new T.Euler(rx || 0, 0, 0)), R = mulb(o.seed || 5);
    for (var i = 0; i < rows; i++) { var th = th0 + (th1 - th0) * i / Math.max(1, rows - 1), nc = Math.max(2, Math.round(cols * Math.sin(th) + (o.minC || 0))); for (var j = 0; j < nc; j++) { var ph = ph0 + (ph1 - ph0) * (j + (i % 2) * .5) / nc; if (ph > ph1) continue;
        var sp = new T.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph)), p = new T.Vector3(sp.x * r[0], sp.y * r[1], sp.z * r[2]), n = new T.Vector3(sp.x / r[0], sp.y / r[1], sp.z / r[2]).normalize();
        var dt = new T.Vector3(Math.cos(th) * Math.sin(ph) * r[0], -Math.sin(th) * r[1], Math.cos(th) * Math.cos(ph) * r[2]); if (o.back) dt.set(-Math.sin(ph) * .2, -.3, -1).add(dt.multiplyScalar(.4)); dt.addScaledVector(n, -dt.dot(n)).normalize();
        p.applyQuaternion(Q); n.applyQuaternion(Q); dt.applyQuaternion(Q); var xa = new T.Vector3().crossVectors(dt, n).normalize(), m = new T.Matrix4().makeBasis(xa, dt, n), k = 1 + (R() - .5) * .25, ll = len * k * (o.grow ? 1 + o.grow * i / rows : 1);
        m.setPosition(p.x + c[0] + n.x * (o.lift || .004), p.y + c[1] + n.y * (o.lift || .004), p.z + c[2] + n.z * (o.lift || .004)); m.multiply(new T.Matrix4().makeRotationZ((R() - .5) * .2)); L.push({ g: fCardGeo(+ll.toFixed(3), +(w * k).toFixed(3), .35), m: m }); } }
    var me = new T.Mesh(mergeCards(L), mat); me.castShadow = true; me.userData.nofuse = 1; par.add(me); if (o.ow !== 0) outline(me, o.ow || .0025); return me; }
  // aile de rapace : bras musclé (fondu dans l'épaule), couvertures, secondaires, longues rémiges primaires
  function eagleWing(rig, par, x, y, z, s, sc, ARM, FA, FB, FC, kind) { var w = grp(par, x, y, z); w.rotation.set(-.1, s * -.35, s * .3); var inn = grp(w, 0, 0, 0); inn.scale.set(s, 1, 1);
    mus(inn, ARM, [0, 0, 0], [.26 * sc, .02 * sc, -.02 * sc], .075 * sc, .065 * sc); mus(inn, ARM, [.25 * sc, .02 * sc, -.02 * sc], [.5 * sc, -.03 * sc, -.03 * sc], .05 * sc, .042 * sc); E(inn, ARM, .52 * sc, -.03 * sc, -.03 * sc, .045 * sc, .04 * sc, .04 * sc, .004);
    var L = [], LB = [], LC = [], v = new T.Vector3();
    function card(list, px, py, pz, ang, len, wd, tw) { var m = new T.Matrix4().makeRotationZ(ang); m.multiply(new T.Matrix4().makeRotationY(tw || 0)); m.setPosition(px, py, pz); list.push({ g: fCardGeo(+len.toFixed(3), +wd.toFixed(3), .12), m: m }); }
    for (var i = 0; i < 11; i++) { var t = i / 10; card(L, (.48 + t * .08) * sc, -.03 * sc, -.03 * sc - i * .002, -1.75 + t * 1.25 + Math.PI, (.5 + Math.sin(t * 2.6) * .16) * sc, .055 * sc, .1); }
    for (var i2 = 0; i2 < 10; i2++) { var t2 = i2 / 9; card(LB, (.06 + t2 * .44) * sc, -.01 * sc, -.03 * sc - .004, -2.85 - t2 * .25 + Math.PI, (.34 + t2 * .06) * sc, .05 * sc, .05); }
    for (var rw = 0; rw < 3; rw++) for (var i3 = 0; i3 < 10 - rw * 2; i3++) { var t3 = i3 / (9 - rw * 2); card(LC, (.04 + t3 * (.48 - rw * .04)) * sc, (.04 - rw * .045) * sc, (.01 + rw * .006) * sc, Math.PI * .98 - t3 * .25, (.13 + rw * .05) * sc, (.04 + rw * .006) * sc, 0); }
    [[L, FA], [LB, FB], [LC, FC]].forEach(function (q) { var me = new T.Mesh(mergeCards(q[0]), q[1]); me.castShadow = true; me.userData.nofuse = 1; inn.add(me); outline(me, .003); });
    P(rig, 'wing', w, s, 0, { kind: kind || 'feather', fq: 2 }); return { w: w, inn: inn }; }
  // pattes de rapace : cuisse emplumée (fondue dans le corps), tarse écailleux, 3 doigts devant + 1 derrière, serres noires recourbées
  function raptorLeg(rig, par, x, y, z, s, i, L, FUR, SCL, TAL, coatM) { var g = grp(par, x, y, z); mus(g, FUR, [0, .03, -.01], [0, -L * .36, L * .08], L * .28, L * .3); mus(g, FUR, [s * L * .05, -L * .1, -L * .06], [0, -L * .4, L * .02], L * .2, L * .2);
    if (coatM) featherCoat(g, coatM, [0, -L * .2, L * .02], [L * .26, L * .3, L * .27], 0, .35, 2.5, -3.1, 3.1, 4, 9, L * .16, L * .05, { seed: 40 + i });
    tubeR(g, SCL, [[0, -L * .4, L * .06], [0, -L * .7, L * .1], [0, -L * .9, L * .12]], [L * .085, L * .07, L * .075], .005).userData.nofuse = 1;
    var ft = grp(g, 0, -L * .92, L * .12); [-1, 0, 1, 2].forEach(function (f) { var bk = f === 2, a = bk ? Math.PI : f * .42, ln = (bk ? .2 : f ? .28 : .34) * L, dx = Math.sin(a) * ln, dz = Math.cos(a) * ln; var tm = tubeR(ft, SCL, [[0, 0, 0], [dx * .55, -L * .02, dz * .55], [dx, -L * .05, dz]], [L * .055, L * .045, L * .038], .004); tm.userData.nofuse = 1;
      E(ft, SCL, dx * .5, -L * .02, dz * .5, L * .048, L * .045, L * .05, .003).userData.nofuse = 1; var tl = horn(ft, TAL, dx, -L * .04, dz, L * .16, L * .03, 1, 1.4, .003); tl.rotation.set(Math.PI / 2 + .6, 0, -a); });
    P(rig, 'leg', g, s, i); return g; }
  function thunderQ(rig, root, id, c) { var bd = grp(root, 0, .3, 0); rig.body = bd; rig.fly = 1;
    var GOLD = toon('#ffffff', { map: bodyTex('#f8c820', '#fff0a8', 'fur', null, false), bump: .15 }), CRM = toon('#fff4c0'), NAVY = toon('#24245a'), NAVY2 = toon('#34347a'), CY = toon('#80f0ff', { em: '#40d0ff', ei: 1 }), BK = toon('#e8b040'), TAL = toon('#2a2430');
    var B = latheY(bd, GOLD, 'tmpb2', [[0, .12], [.08, .17], [.15, .3], [.17, .46], [.14, .6], [.09, .7], [.06, .78], [0, .82]], 0, 0, 0, 0, -.02, 1); rig.B = B; B.rotation.x = 1.0; B.position.set(0, .2, -.2); B.scale.set(.9, 1.05, 1.15);
    var keel = grp(bd, 0, .52, .27); keel.rotation.set(-.55, 0, Math.PI); flat(keel, CY, 'keel', [[0, -.2], [.07, -.02], [.035, .02], [.06, .16], [0, .1], [-.06, .16], [-.035, .02], [-.07, -.02]], .015, .006); P(rig, 'blink', keel, 1);
    for (var r = 0; r < 2; r++) for (var k = 0; k < 6; k++) { var an = (k / 5 - .5) * 1.4 + (r % 2 ? .12 : 0), yy = .6 - r * .1, fg = grp(bd, Math.sin(an) * .16 * (1 - r * .05), yy, .22 + Math.cos(an) * .12); fg.rotation.set(Math.PI - .3, 0, 0); fg.rotateY(-an); featherG(fg, r % 2 ? CRM : toon('#ffe490'), .11, .04); }
    featherCollar(bd, .7, .2, .1, 14, .14, [GOLD, toon('#ffe070')], 2.1);
    var hd = grp(bd, 0, .8, .4); rig.head = hd; var H = E(hd, GOLD, 0, 0, 0, .14, .125, .17); rig.H = H; beakG(hd, BK, -.015, .13, .15, .1);
    var vis = grp(hd, 0, .085, .07); vis.rotation.x = -.35; flat(vis, NAVY, 'tvis', [[-.16, .02], [-.05, -.03], [0, .0], [.05, -.03], [.16, .02], [.1, .06], [0, .05], [-.1, .06]], .03, .007);
    for (var cs = 0; cs < 3; cs++) { var ch = grp(hd, 0, .02 - cs * .045, -.1); ch.rotation.set(-1.9 + cs * .15, 0, 0); [-1, 1].forEach(function (s) { var f2 = grp(ch, s * .09, 0, 0); f2.rotation.z = -s * (.5 + cs * .15); featherG(f2, cs % 2 ? NAVY2 : GOLD, .16 - cs * .02, .035); }); }
    [-1, 1].forEach(function (s) { E(hd, GOLD, s * .07, .08, .1, .065, .022, .05, .005).rotation.z = s * .45; tufts(hd, GOLD, s * .13, -.02, -.02, s, -.2, -.6, 4, .09, .025, .4, 300 + s); });
    for (var q = 0; q < 6; q++) { var cr = grp(hd, (q - 2.5) * .03, .14, -.05 - Math.abs(q - 2.5) * .015); cr.rotation.set(-.6 - Math.abs(q - 2.5) * .1, 0, (q - 2.5) * .25); flat(cr, CY, 'bolt2', BOLTP, .02, .006).scale.setScalar(.8 - Math.abs(q - 2.5) * .08); }
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .1, .26, .02); for (var t = 0; t < 5; t++) tuft(th, GOLD, 0, -.02 - t * .02, .02, s * .2, -1, .3, .12, .045, t, .004); tubeR(th, BK, [[0, -.1, .02], [0, -.2, .05], [0, -.27, .07]], [.025, .02, .02], .005); var ft = grp(th, 0, -.28, .08); for (var f = -1; f <= 1; f++) { tubeR(ft, BK, [[0, 0, 0], [f * .04, -.01, .06]], [.015, .012], .004); cone(ft, TAL, .008, .035, f * .045, -.012, .07, 1.7, 0, .002); } P(rig, 'leg', th, s, i); });
    [-1, 1].forEach(function (s) { layeredWing(rig, bd, s * .15, .66, -.1, s, 1.55, [NAVY, NAVY2, GOLD]); var w = rig.parts[rig.parts.length - 1].o, inn = w.children[0]; for (var b = 0; b < 4; b++) { var bt = grp(inn, (.15 + b * .08) * 1.55, -(.2 + b * .1), .01); bt.rotation.z = -.4 - b * .2; flat(bt, CY, 'bolt2', BOLTP, .015, .005).scale.setScalar(.5); } });
    var tf = tailFan(rig, bd, .34, -.5, 9, .42, [NAVY, NAVY2], -2.0);
    for (var z = 0; z < 5; z++) { var sp = grp(bd, Math.cos(z * 1.3) * .6, .3 + (z % 3) * .2, Math.sin(z * 1.3) * .4); sp.rotation.z = z; flat(sp, CY, 'bolt2', BOLTP, .01, 0).scale.setScalar(.35); P(rig, 'blink', sp, 1, z); }
    return fop(H, B, { ey: .18, gap: .44, es: .26, st: 'fierce', iris: '#40e0ff', blush: false }); }
  // TEMPESTOR v3 : oiseau-tonnerre (aigle royal d'orage) — poitrail en avant, manteau de plumes, cuisses emplumées, serres, tête de rapace aux arcades lourdes
  function thunderB(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd; rig.fly = .6;
    var GOLD = toon('#ffffff', { map: bodyTex('#f2b818', '#ffe890', 'fur', null, false), bump: .15 }), NAVY = toon('#ffffff', { map: featherTex('#22225a', '#5a5aa8', '#3a3a88') }), NAVY2 = toon('#ffffff', { map: featherTex('#2e2e72', '#7070c0', '#4848a0') }), FG = toon('#ffffff', { map: featherTex('#f4c020', '#fff0a0', '#ffe070') }), FCR = toon('#ffffff', { map: featherTex('#ffe9a0', '#ffffff', '#fff6d0') }), FG2 = toon('#ffffff', { map: featherTex('#e8a010', '#ffe070', '#f8c838') });
    var CY = toon('#80f0ff', { em: '#40d0ff', ei: 1 }), BK = toon('#3c3850'), SCL = toon('#ffffff', { map: ringTex('#f0a828'), bump: .2 }), TAL = toon('#1c1824'), DK = toon('#1a1830');
    // corps sculpté (tout en or, fondu) : poitrail bombé, ventre, dos, épaules, croupion, cou épais
    var B = E(bd, GOLD, 0, .64, .1, .22, .27, .22, .01); B.rotation.x = -.45; rig.B = B; E(bd, GOLD, 0, .46, .0, .18, .17, .2, .008); E(bd, GOLD, 0, .74, -.08, .22, .15, .2, .008); E(bd, GOLD, 0, .4, -.2, .13, .12, .16, .006);
    [-1, 1].forEach(function (s) { E(bd, GOLD, s * .17, .74, -.02, .1, .09, .12, .006); mus(bd, GOLD, [s * .05, .42, .08], [s * .14, .62, .16], .09, .1); });
    mus(bd, GOLD, [0, .8, .1], [0, .98, .19], .12, .11); mus(bd, GOLD, [0, .84, .02], [0, 1.0, .12], .1, .09);
    // manteau : plumes crème sur le poitrail, or sur les flancs et le dos, marine en bas du dos
    featherCoat(bd, FCR, [0, .62, .11], [.225, .28, .225], -.45, .55, 2.55, -1.15, 1.15, 9, 12, .085, .028, { seed: 3, grow: .4 });
    featherCoat(bd, FG, [0, .62, .1], [.228, .28, .228], -.45, .45, 2.45, 1.05, 2.4, 8, 7, .1, .032, { seed: 4 }); featherCoat(bd, FG, [0, .62, .1], [.228, .28, .228], -.45, .45, 2.45, -2.4, -1.05, 8, 7, .1, .032, { seed: 5 });
    featherCoat(bd, FG2, [0, .7, -.08], [.23, .17, .21], 0, .35, 2.2, 2.3, 3.98, 7, 9, .11, .034, { seed: 6, back: 1 }); featherCoat(bd, NAVY2, [0, .42, -.2], [.14, .13, .17], 0, .9, 2.4, 2.4, 3.9, 5, 7, .12, .035, { seed: 7, back: 1 });
    featherCoat(bd, FG, [0, .9, .15], [.12, .11, .12], -.3, .6, 2.6, -3.1, 3.1, 4, 10, .07, .026, { seed: 8 });
    // tête : crâne, arcades sourcilières lourdes (air féroce), joues, bec crochu avec cire, crête d'éclairs
    var hd = grp(bd, 0, 1.05, .22); hd.scale.setScalar(1.38); rig.head = hd; var H = E(hd, GOLD, 0, 0, 0, .118, .1, .14); rig.H = H;
    [-1, 1].forEach(function (s) { mus(hd, GOLD, [s * .02, .075, .11], [s * .115, .07, -.01], .034, .03); E(hd, GOLD, s * .08, -.04, .05, .06, .055, .07, .004); });
    E(hd, toon('#f8c020'), 0, .02, .115, .052, .042, .047, .004); beakG(hd, BK, -.01, .13, .15, .11).rotation.x = .45; [-1, 1].forEach(function (s) { var ml = E(hd, NAVY, s * .085, -.035, .07, .02, .05, .035, .003); ml.rotation.z = s * .25; ml.userData.nofuse = 1; }); featherCoat(hd, FG, [0, 0, 0], [.122, .112, .132], 0, .25, 2.3, 1.3, 4.98, 5, 10, .06, .024, { seed: 9, back: 1 });
    var CRc = []; for (var cs = 0; cs < 7; cs++) { var m2 = new T.Matrix4().makeRotationX(-2.35 + cs * .05); m2.premultiply(new T.Matrix4().makeRotationZ((cs - 3) * .12)); m2.setPosition((cs - 3) * .018, .06 - Math.abs(cs - 3) * .01, -.1); CRc.push({ g: fCardGeo(.17, .03, .2), m: m2 }); } var crm = new T.Mesh(mergeCards(CRc), NAVY); crm.userData.nofuse = 1; hd.add(crm); outline(crm, .003);
    for (var q = 0; q < 5; q++) { var cr = grp(hd, (q - 2) * .03, .12, -.03 - Math.abs(q - 2) * .02); cr.rotation.set(-.7 - Math.abs(q - 2) * .1, 0, (q - 2) * .25); flat(cr, CY, 'bolt2', BOLTP, .02, .006).scale.setScalar(.85 - Math.abs(q - 2) * .1); }
    var keel = grp(bd, 0, .66, .33); keel.rotation.set(-.6, 0, Math.PI); flat(keel, CY, 'keel', [[0, -.2], [.07, -.02], [.035, .02], [.06, .16], [0, .1], [-.06, .16], [-.035, .02], [-.07, -.02]], .015, .006).scale.setScalar(.8); P(rig, 'blink', keel, 1);
    [-1, 1].forEach(function (s, i) { raptorLeg(rig, bd, s * .1, .4, .03, s, i, .36, GOLD, SCL, TAL, FG); });
    [-1, 1].forEach(function (s) { var W = eagleWing(rig, bd, s * .19, .78, -.04, s, 1.22, GOLD, NAVY, NAVY2, FG); for (var b = 0; b < 2; b++) { var bt = grp(W.inn, (.35 + b * .14) * 1.22, -(.3 + b * .12), .02); bt.rotation.z = -.5 - b * .2; flat(bt, CY, 'bolt2', BOLTP, .015, .005).scale.setScalar(.55); } });
    var tl = grp(bd, 0, .36, -.3); tl.rotation.x = -2.2; var TLc = []; for (var tk = 0; tk < 11; tk++) { var ta = (tk - 5) * .16, m = new T.Matrix4().makeRotationZ(ta); m.multiply(new T.Matrix4().makeTranslation(0, 0, -Math.abs(tk - 5) * .004)); TLc.push({ g: fCardGeo(+(.5 - Math.abs(ta) * .25).toFixed(3), .055, .1), m: m }); } var tme = new T.Mesh(mergeCards(TLc), NAVY); tme.userData.nofuse = 1; tl.add(tme); outline(tme, .003); P(rig, 'tailfan', tl, 1);
    for (var z = 0; z < 3; z++) { var sp = grp(bd, Math.cos(z * 2.1) * .55, .5 + (z % 3) * .25, -.2 + Math.sin(z * 2.1) * .2); sp.rotation.z = z; flat(sp, CY, 'bolt2', BOLTP, .01, 0).scale.setScalar(.35); P(rig, 'blink', sp, 1, z); }
    return fop(H, B, { ey: .2, gap: .5, es: .25, st: 'fierce', iris: '#40e0ff', blush: false }); }
  // GLACIOR : lion de glace en armure, vraies pattes musclées, crinière d'éclats, cristaux
  function iceLionQ(rig, root, id, c) { var FUR = toon('#ffffff', { map: bodyTex('#a8e8f8', '#ffffff', 'fur', null, true), bump: .15 }), STEEL = toon('#ffffff', { map: bodyTex('#6e7e98', '#9aaac0', 'metal', null, false), bump: .15 }), ICE = toon('#c8f4ff', { em: '#60c8ff', ei: .45 }), WH = toon('#f4fcff'); ICE.transparent = true; ICE.opacity = .9;
    var CRG = G('crys', function () { var g = new T.OctahedronGeometry(1, 0); g.scale(.4, 1, .4); return g; }); function crys(par, x, y, z, s, rx, rz) { var m = new T.Mesh(CRG, ICE); m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(rx || 0, 0, rz || 0); par.add(m); outline(m, .006); return m; }
    var K = quad(rig, root, { L: .38, bl: .78, br: .23, w: 1.0, hr: .19, sl: 1.15, sw: 1.45, fur: FUR, cr: WH, nose: toon('#2a3448'), lt: .072, hl: 1.08, nh: .12, nz: .1, chest: 1.32, hip: .9, leg: { paw: WH, claw: ICE },
      ears: function (k) { [-1, 1].forEach(function (s) { var e = grp(k.hd, s * .12, .15, -.05); var em = new T.Mesh(G('crys', function () { var g = new T.OctahedronGeometry(1, 0); g.scale(.4, 1, .4); return g; }), ICE); em.scale.setScalar(.07); em.rotation.z = -s * .4; e.add(em); outline(em, .005); P(rig, 'ear', e, s); }); },
      tail: function (k) { var t = grp(k.bd, 0, k.y0 + .05, -k.BL * .5); rig.tail = chain(rig, t, 6, .09, .055, .03, FUR, 'tail', [2.1, 0, 0], .008); crys(rig.tail[5], 0, -.09, 0, .1, Math.PI, 0); },
      extra: function (k) { var b = k.bd, y0 = k.y0, BL = k.BL; [-1, 1].forEach(function (s) { var pd = E(b, STEEL, s * k.BR * .62, y0 + k.BR * .45, BL * .3, .13, .06, .15, .008); pd.rotation.z = -s * .65; pd.userData.nofuse = 1; var pd2 = E(b, STEEL, s * k.BR * .7, y0 + k.BR * .32, BL * .3, .11, .05, .13, .006); pd2.rotation.z = -s * 1.0; pd2.userData.nofuse = 1; }); E(b, STEEL, 0, y0 + .02, BL * .47, .15, .15, .06, .01); E(b, toon('#c8f4ff', { em: '#80e0ff', ei: .9 }), 0, y0 + .04, BL * .5, .05, .05, .02, .004);
        for (var s2 = 0; s2 < 7; s2++) { var u = s2 / 6; crys(b, 0, y0 + .24 + Math.sin(u * Math.PI) * .03, BL * .25 - u * .55, .07 + Math.sin(u * Math.PI) * .07, -.4 - u * .6, 0); }
        rig.parts.filter(function (p) { return p.k === 'leg'; }).forEach(function (p, li) { var Lg = k.L * .85, kp = E(p.o, STEEL, 0, -Lg * .52, li < 2 ? .065 : -.07, .045, .05, .03, .005); kp.userData.nofuse = 1; });
        var MANE = toon('#ffffff', { map: bodyTex('#e8faff', '#ffffff', 'fur', null, true), bump: .25 });
        // crinière : un gros col de fourrure fondu autour de la tête + des dizaines de touffes en pointes (3 couronnes)
        E(k.hd, MANE, 0, .0, -.17, .21, .22, .17, .01); for (var lm = 0; lm < 10; lm++) { var la = lm / 10 * 6.283; E(k.hd, MANE, Math.cos(la) * .17, -.02 + Math.sin(la) * .17, -.12, .09, .09, .1, .006); } E(k.hd, MANE, 0, -.22, -.08, .15, .14, .15, .006); E(k.hd, MANE, 0, -.3, -.2, .17, .15, .16, .006);
        var MANE2 = toon('#ffffff', { map: bodyTex('#d4f2ff', '#ffffff', 'fur', null, false), bump: .3 });
        for (var rg2 = 0; rg2 < 3; rg2++) { var nm = 22 - rg2 * 3; for (var m = 0; m < nm; m++) { var a = m / nm * 6.283 + rg2 * .17, rr = .2 + rg2 * .035, cxm = Math.cos(a), sym = Math.sin(a), dn = sym < -.2 ? .9 : .35;
            tuft(k.hd, rg2 === 1 ? MANE2 : MANE, cxm * rr, sym * rr * .96 - .02, -.1 - rg2 * .07, cxm * .8, sym * .8 - dn, -1.1 - rg2 * .3, .12 + rg2 * .02 + (m % 3) * .018, .06, a + rg2, .005).userData.nofuse = 1; } }
        for (var m3 = 0; m3 < 5; m3++) { var a4 = (m3 / 4) * 2.4 + .37, px3 = Math.cos(a4) * .3, py3 = .06 + Math.sin(a4) * .26, sp = cone(k.hd, ICE, .04, .2 + (m3 % 2) * .06, px3, py3, -.2, 0, 0, .004); sp.lookAt(k.hd.position.x + px3 * 6, k.hd.position.y + py3 * 6, k.hd.position.z - 1.1); sp.rotateX(Math.PI / 2); }
        for (var kk = 0; kk < 5; kk++) crys(k.hd, (kk - 2) * .06, .2 + (kk === 2 ? .04 : 0), -.04, .05 + (kk === 2 ? .04 : 0), 0, -(kk - 2) * .3);
        crys(k.hd, 0, .16, .1, .07, .7, 0); [-1, 1].forEach(function (s) { crys(k.hd, s * .14, .12, -.06, .11, -1.1, -s * .7); crys(k.hd, s * .2, .05, -.1, .08, -1.3, -s * 1.1);
          var sh = grp(b, s * k.BR * .7 * k.W, y0 + .1, BL * .32); for (var c2 = 0; c2 < 5; c2++) crys(sh, Math.cos(c2 * 1.3) * .04, c2 * .015, Math.sin(c2 * 1.3) * .05, .05 + (c2 % 3) * .025, -.3 - c2 * .2, -s * (.4 + c2 * .2));
          var cl = grp(b, s * .1, y0 + .14, BL * .1); for (var c3 = 0; c3 < 3; c3++) crys(cl, s * c3 * .03, 0, -c3 * .08, .06, -.8, -s * .5); });
        for (var z = 0; z < 10; z++) { var fr = E(b, toon('#ffffff', { em: '#c0f0ff', ei: .8 }), Math.cos(z * 1.7) * .45, .2 + (z % 5) * .15, Math.sin(z * 1.7) * .5, .014, .014, .014, 0); P(rig, 'blink', fr, 1, z); } } });
    return fop(K.H, K.B, { ey: .3, gap: .5, es: .22, st: 'fierce', iris: '#c8ffff', blush: false }); }
  // MONSTRO : titan du chaos (épaules énormes, bras griffus, cuisses massives, cœur et veines rouges, couronne de cornes, 2 paires d'ailes)
  function chaosQ(rig, root, id, c) { var bd = grp(root, 0, 0, 0); rig.body = bd; var k = 1.3;
    var SC = toon('#ffffff', { map: bodyTex('#302040', '#5a2840', 'scale', null, false), bump: .08 }), BEL = toon('#4a2034'), RED = toon('#ff2040', { em: '#c01030', ei: 1 }), GOLD = toon('#f8d030', { em: '#6a4a00', ei: .3 }), CL = toon('#f4ecd0'), MEM = toon('#a01838'); MEM.side = T.DoubleSide;
    var B = latheY(bd, SC, 'mtor', [[0, .3 * k], [.18 * k, .36 * k], [.19 * k, .48 * k], [.23 * k, .64 * k], [.3 * k, .82 * k], [.27 * k, .95 * k], [.12 * k, 1.02 * k], [0, 1.03 * k]], 0, 0, 0, 0, 0, 0, .01); B.scale.set(1.25, 1, .82); rig.B = B;
    [-1, 1].forEach(function (s) { E(bd, SC, s * .13 * k, .84 * k, .13 * k, .14 * k, .1 * k, .08 * k, .008).rotation.z = s * .25; E(bd, SC, s * .27 * k, .66 * k, .08 * k, .05 * k, .14 * k, .08 * k, .006).rotation.z = -s * .3; }); bellyPlates(bd, BEL, 0, .76 * k, .22 * k, 6, .15 * k, .065 * k, -.1);
    var core = E(bd, RED, 0, .84 * k, .27 * k, .07, .07, .03, .006); P(rig, 'blink', core, 1); var rg = new T.Mesh(G('crr', function () { return new T.TorusGeometry(1, .15, 6, 24); }), GOLD); rg.scale.setScalar(.1); rg.position.set(0, .84 * k, .26 * k); bd.add(rg);
    for (var v = 0; v < 6; v++) { var a = (v / 5 - .5) * 2.2; tube(bd, RED, [[Math.sin(a) * .06, .84 * k, .27 * k], [Math.sin(a) * .2, (.84 - Math.cos(a) * .15) * k, .24 * k], [Math.sin(a) * .28, (.84 - Math.cos(a) * .3) * k, .14 * k]], .01, .005, 0); }
    [-1, 1].forEach(function (s, i) { var th = grp(bd, s * .17 * k, .36 * k, -.02); E(th, SC, 0, -.02, .03, .14 * k, .18 * k, .16 * k, .01); tubeR(th, SC, [[0, -.06, .06], [0, -.2 * k, .1], [0, -.32 * k, -.04], [0, -.42 * k, .0]], [.1 * k, .07 * k, .055 * k, .05 * k], .008); var ft = grp(th, 0, -.43 * k, .04); E(ft, SC, 0, 0, .04, .08 * k, .04 * k, .12 * k, .006); for (var t = -1; t <= 1; t++) cone(ft, GOLD, .02, .06, t * .045, -.01, .16 * k, Math.PI / 2, 0, .003); P(rig, 'leg', th, s, i);
      // jambe de titan : quadriceps (3 chefs), ischio, rotule, mollet en cœur, tendon, cheville, orteils griffus
      mus(th, SC, [s * .02, -.02, .1], [0, -.19 * k, .15], .085 * k, .075 * k); mus(th, SC, [s * .07, -.04, .06], [s * .045, -.18 * k, .12], .065 * k, .06 * k); mus(th, SC, [-s * .05, -.05, .07], [-s * .03, -.17 * k, .12], .06 * k, .055 * k); mus(th, SC, [0, -.04, -.06], [0, -.18 * k, -.02], .085 * k, .08 * k);
      E(th, SC, 0, -.21 * k, .155, .045 * k, .05 * k, .035 * k, .004); mus(th, SC, [s * .025, -.23 * k, .02], [s * .01, -.33 * k, -.07], .07 * k, .062 * k); mus(th, SC, [-s * .02, -.24 * k, .03], [-s * .01, -.32 * k, -.06], .06 * k, .055 * k); mus(th, SC, [0, -.33 * k, -.07], [0, -.41 * k, -.03], .036 * k, .032 * k);
      [-1, 1].forEach(function (q) { E(th, SC, q * .045 * k, -.41 * k, .0, .028 * k, .03 * k, .03 * k, .003); }); for (var tq = -1; tq <= 1; tq++) { mus(ft, SC, [tq * .04 * k, .005, .06 * k], [tq * .05 * k, -.005, .14 * k], .028 * k, .026 * k); }
      var sh = E(bd, SC, s * .34 * k, .92 * k, 0, .14 * k, .11 * k, .13 * k, .01); var pd = E(bd, toon('#1a0a14'), s * .36 * k, .98 * k, 0, .15 * k, .06 * k, .14 * k, .01); pd.rotation.z = -s * .35; for (var p = 0; p < 5; p++) cone(bd, p % 2 ? RED : GOLD, .035, .16 + (p % 2) * .05, s * (.34 + p * .03) * k, (1.0 + p * .015) * k, -.1 + p * .05, -.3, -s * .9, .004);
      var ar = grp(bd, s * .36 * k, .86 * k, .02); ar.rotation.set(-.5, 0, s * .2); tubeR(ar, SC, [[0, 0, 0], [s * .02, -.18 * k, -.03], [0, -.34 * k, .06]], [.09 * k, .07 * k, .065 * k], .008); mus(ar, SC, [0, -.02, .05], [s * .01, -.16 * k, .03], .075 * k, .07 * k); mus(ar, SC, [0, -.02, -.05], [s * .01, -.16 * k, -.06], .07 * k, .065 * k); mus(ar, SC, [s * .06, .02, 0], [s * .045, -.1 * k, -.01], .07 * k, .075 * k); E(ar, SC, s * .005, -.19 * k, -.07, .04 * k, .04 * k, .04 * k, .004);
      mus(ar, SC, [s * .025, -.2 * k, .0], [s * .01, -.32 * k, .06], .07 * k, .065 * k); mus(ar, SC, [-s * .02, -.21 * k, .03], [-s * .005, -.3 * k, .07], .055 * k, .05 * k);
      var fist = grp(ar, 0, -.4 * k, .08); E(fist, SC, 0, 0, 0, .085 * k, .08 * k, .085 * k, .008); for (var kn = 0; kn < 4; kn++) E(fist, SC, (kn - 1.5) * .038 * k, .015, .07 * k, .024 * k, .026 * k, .03 * k, .003); E(fist, SC, s * .07 * k, -.01, .03, .03 * k, .045 * k, .03 * k, .003); for (var f = -1; f <= 1; f++) cone(fist, CL, .02, .09, f * .05, -.04, .07, 1.1, 0, .003); rig.hands.push(fist); P(rig, 'arm', ar, s, i); });
    tubeR(bd, SC, [[0, .95 * k, .02], [0, 1.05 * k, .08]], [.13 * k, .11 * k], .008);
    // torse de titan : trapèzes, pectoraux, dorsaux en V, obliques, abdos, fessiers, cou à cordes, colonne
    [-1, 1].forEach(function (s) { mus(bd, SC, [s * .05 * k, 1.04 * k, .0], [s * .3 * k, .96 * k, -.02], .07 * k, .06 * k); mus(bd, SC, [s * .03 * k, .9 * k, .2 * k], [s * .26 * k, .9 * k, .14 * k], .1 * k, .055 * k).rotateY(0);
      mus(bd, SC, [s * .27 * k, .86 * k, -.06], [s * .17 * k, .55 * k, -.06], .1 * k, .08 * k); mus(bd, SC, [s * .21 * k, .62 * k, .1 * k], [s * .17 * k, .42 * k, .08 * k], .07 * k, .055 * k); mus(bd, SC, [s * .1 * k, .4 * k, -.17 * k], [s * .14 * k, .3 * k, -.12 * k], .12 * k, .1 * k);
      mus(bd, SC, [s * .05 * k, 1.08 * k, .14 * k], [s * .03 * k, .96 * k, .2 * k], .03 * k, .028 * k); mus(bd, SC, [s * .09 * k, .82 * k, -.2 * k], [s * .06 * k, .5 * k, -.18 * k], .06 * k, .05 * k); });
    for (var ab = 0; ab < 3; ab++) [-1, 1].forEach(function (s) { E(bd, SC, s * .05 * k, (.68 - ab * .09) * k, .19 * k, .045 * k, .04 * k, .03 * k, .004); });
    var hd = grp(bd, 0, 1.13 * k, .12); rig.head = hd; var H = dragonHead(rig, hd, SC, toon('#1a0a14'), CL, .17 * k, { sl: 1.05 }); rig.H = H; [-1, 1].forEach(function (s) { var br = E(hd, toon('#ffd030', { em: '#6a4a00', ei: .3 }), s * .075 * k, .115 * k, .11 * k, .075 * k, .016 * k, .04 * k, .005); br.rotation.z = s * .4; });
    [-1, 1].forEach(function (s) { horn(hd, GOLD, s * .12 * k, .14, -.08, .38, .045, s, 1.9); horn(hd, GOLD, s * .19 * k, .06, -.1, .2, .03, s, 1.1); });
    for (var cr = 0; cr < 5; cr++) cone(hd, GOLD, .02, .09 - Math.abs(cr - 2) * .015, (cr - 2) * .05, .2, -.02, -.2, 0, .003);
    for (var sp = 0; sp < 10; sp++) cone(bd, sp % 2 ? RED : toon('#1a0a14'), .04, .15 - Math.abs(sp - 4) * .008, 0, (1.0 - sp * .08) * k, (-.18 - sp * .015) * k, -.6, 0, .005);
    batWing(rig, bd, .24 * k, .98 * k, -.14, 1.7, GOLD, MEM); batWing(rig, bd, .2 * k, .7 * k, -.16, 1.0, GOLD, MEM);
    var tl = grp(bd, 0, .36 * k, -.22 * k); rig.tail = chain(rig, tl, 9, .11 * k, .11 * k, .03, SC, 'tail', [2.05, 0, 0], .01); for (var j = 2; j < 9; j += 2) cone(rig.tail[j], RED, .025, .08, 0, -.04, -.07, -.5, 0, .003); var tp = grp(rig.tail[8], 0, -.08, 0); for (var t2 = 0; t2 < 5; t2++) { var a2 = t2 * 1.26; cone(tp, t2 % 2 ? GOLD : RED, .03, .15, Math.cos(a2) * .03, 0, Math.sin(a2) * .03, Math.sin(a2) * 1.2, -Math.cos(a2) * 1.2, .004); }
    return fop(H, B, { ey: .28, gap: .52, es: .27, st: 'fierce', iris: '#ffd030', blush: false }); }
  // MISTRO : gardienne féline céleste qui flotte (pattes fines et élégantes, crinière soyeuse, oreilles à rubans, auréole, 4 ailes irisées)
  (function () { var oldG = CUSB[59]; CUSB[59] = function (rig, root, id, c) { var r = oldG(rig, root, id, c), bd = rig.body, WH = r.body.material, PK = toon('#f8a0d0');
      // remplace les pattes simples par de vraies pattes fines
      rig.parts.filter(function (p) { return p.k === 'arm' || p.k === 'leg'; }).forEach(function (p) { p.o.visible = false; });
      rig.parts = rig.parts.filter(function (p) { return !(p.k === 'arm' || p.k === 'leg'); });
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .07, .34, .08); l.rotation.x = .35; tubeR(l, WH, [[0, 0, 0], [0, -.1, -.02], [0, -.19, .02]], [.035, .022, .02], .006);
        mus(l, WH, [0, .02, .01], [0, -.09, -.01], .042, .04); mus(l, WH, [0, -.03, -.025], [0, -.1, -.025], .028, .025); E(l, WH, 0, -.105, -.03, .016, .016, .018, .003); mus(l, WH, [0, -.11, -.01], [0, -.18, .01], .024, .022);
        E(l, PK, 0, -.21, .03, .028, .02, .035, .004); for (var t = -1; t <= 1; t++) E(l, WH, t * .015, -.212, .056, .012, .011, .014, 0); P(rig, 'arm', l, s, i);
        var h = grp(bd, s * .08, .32, -.16); h.rotation.x = 1.0; tubeR(h, WH, [[0, 0, 0], [0, -.08, .04], [0, -.15, -.02]], [.045, .025, .02], .006); mus(h, WH, [0, .02, .01], [0, -.07, .04], .055, .05); mus(h, WH, [0, -.08, .035], [0, -.14, -.01], .028, .026); E(h, WH, 0, -.09, .05, .015, .016, .016, .003); P(rig, 'leg', h, s, i); });
      // corps de félin élégant : poitrail, épaules, taille fine, hanches, cou
      mus(bd, WH, [0, .45, .12], [0, .33, .07], .1, .085); [-1, 1].forEach(function (s) { mus(bd, WH, [s * .075, .47, .05], [s * .075, .35, .08], .05, .05); mus(bd, WH, [s * .07, .4, -.12], [s * .08, .29, -.17], .075, .08); mus(bd, WH, [s * .1, .42, -.02], [s * .09, .36, -.08], .045, .05); });
      mus(bd, WH, [0, .46, .06], [0, .62, .08], .075, .068); mus(bd, WH, [0, .52, -.02], [0, .5, -.22], .05, .055);
      for (var q = 0; q < 14; q++) { var a = (q / 13 - .5) * 2.6; tuft(bd, toon('#ffffff'), Math.sin(a) * .1, .5 + Math.cos(a) * .02, .08 - Math.abs(Math.sin(a)) * .06, Math.sin(a) * .5, .3, .8, .1, .03, a, .004); }
      tufts(r.head.parent, toon('#ffffff'), 0, -.1, .06, 0, -.3, 1, 8, .08, .025, .6, 320); return r; }; })();
  CUSB[56] = thunderB; CUSB[57] = iceLionQ; CUSB[58] = chaosQ;
  // ---- OLMÈQUES sculptés : vraie tête colossale (casque à bandeau, cache-oreilles, nez large, grosses lèvres tombantes, paupières lourdes) ----
  function olHead(par, ST, GD, DK, JD, r, o) { o = o || {}; var hd = grp(par, 0, 0, 0);
    var H = E(hd, ST, 0, 0, 0, r, r * 1.02, r * .92); // visage
    var helm = new T.Mesh(G('olmH', function () { return new T.SphereGeometry(1, 40, 20, 0, 6.283, 0, 1.6); }), o.hm || ST); helm.scale.set(r * 1.1, r * 1.08, r * 1.02); helm.position.set(0, r * .05, -r * .06); helm.rotation.x = -.95; hd.add(helm); outline(helm, .014);
    var band = new T.Mesh(G('olmB2', function () { return new T.TorusGeometry(1, .08, 10, 48); }), o.gold ? GD : DK); band.rotation.x = Math.PI / 2 + .12; band.scale.set(r * 1.06, r * .98, r * .9); band.position.set(0, r * .58, -r * .06); hd.add(band);
    for (var k = 0; k < 5; k++) { var a = Math.PI * .5 + (k - 2) * .28; E(hd, o.gold ? GD : DK, Math.cos(a) * r * 1.0, r * .6 + Math.sin(k) * .004, Math.sin(a) * r * .93, r * .07, r * .09, r * .05, 0); }
    [-1, 1].forEach(function (s) { var fl = E(hd, ST, s * r * 1.0, -r * .2, -r * .05, r * .2, r * .42, r * .3); E(hd, JD, s * r * 1.16, -r * .18, 0, r * .09, r * .09, r * .05, .008); E(hd, DK, s * r * 1.2, -r * .18, 0, r * .04, r * .04, r * .03, 0); });
    var brow = tube(hd, ST, [[-r * .62, r * .32, r * .7], [0, r * .4, r * .86], [r * .62, r * .32, r * .7]], r * .1, r * .1, .008);
    var nose = E(hd, ST, 0, -r * .08, r * .86, r * .3, r * .22, r * .18, .01); [-1, 1].forEach(function (s) { E(hd, DK, s * r * .14, -r * .16, r * .97, r * .06, r * .04, r * .04, 0); });
    tube(hd, ST, [[-r * .38, -r * .38, r * .72], [0, -r * .32, r * .9], [r * .38, -r * .38, r * .72]], r * .1, r * .1, .008);
    tube(hd, ST, [[-r * .34, -r * .44, r * .72], [0, -r * .54, r * .84], [r * .34, -r * .44, r * .72]], r * .12, r * .12, .008);
    E(hd, DK, 0, -r * .45, r * .82, r * .26, r * .03, r * .04, 0);
    if (o.moss) for (var m = 0; m < o.moss; m++) { var an = m * 2.3, mm = E(hd, toon('#6a9a40'), Math.cos(an) * r * .7, r * (.65 - (m % 3) * .25), -Math.abs(Math.sin(an)) * r * .7, r * .2, r * .07, r * .2, 0); mm.rotation.set(Math.sin(an) * .6, an, Math.cos(an) * .6); }
    if (o.crack) tube(hd, DK, [[r * .3, r * .9, r * .4], [r * .45, r * .55, r * .62], [r * .36, r * .25, r * .8]], r * .018, r * .01, 0);
    return { g: hd, H: H }; }
  function olmecQ(rig, root, id, c) { var HM = toon('#ffffff', { map: bodyTex(shade(c[0], -.14), shade(c[1], -.1), 'rock', null, false), bump: .25 }), ST = toon('#ffffff', { map: bodyTex(c[0], c[1], 'rock', null, false), bump: .2 }), DK = toon(shade(c[0], -.3)), GD = toon('#ffd040', { em: '#6a4a00', ei: .2 }), JD = toon('#30c890', { em: '#108060', ei: .3 });
    var bd = grp(root, 0, 0, 0); rig.body = bd;
    if (id === 88) { var h = olHead(bd, ST, GD, DK, JD, .26, { moss: 3, hm: HM }); h.g.position.set(0, .38, 0); rig.head = h.g; rig.H = h.H; rig.B = h.H; rig.hop = .3;
      [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .12, .14, .02); tubeR(l, ST, [[0, 0, 0], [0, -.07, .02], [0, -.12, .06]], [.07, .065, .06], .008); E(l, ST, 0, -.13, .08, .08, .04, .1, .008); P(rig, 'leg', l, s, i);
        var a = grp(bd, s * .27, .3, .04); tubeR(a, ST, [[0, 0, 0], [s * .05, -.08, .03], [s * .06, -.15, .05]], [.045, .04, .045], .008); P(rig, 'arm', a, s, i); });
      return { head: h.H, body: h.H, ey: .17, gap: .36, es: .19, st: 'old', iris: '#3a2a20', mouth: 'none', blush: false }; }
    if (id === 89) { var sh = latheY(bd, toon('#ffffff', { map: hexTex(c[0], c[1]), bump: .25 }), 'olmShell', [[0, .62], [.2, .6], [.34, .52], [.42, .38], [.44, .26], [.4, .2], [0, .2]], 0, 0, 0, 0, -.06, 1, .016); sh.scale.set(1, 1, 1.12); rig.B = sh;
      latheY(bd, DK, 'olmRim', [[.42, .19], [.47, .24], [.46, .29], [.42, .3]], 0, 0, 0, 0, -.06, 1, 0).scale.set(1, 1, 1.12);
      for (var g = 0; g < 4; g++) { var an2 = g * 1.57 + .78; rockMesh(bd, ST, 300 + g, 0, Math.cos(an2) * .2, .6, Math.sin(an2) * .22 - .06, .06, .05, .06, .006); }
      [[-1, .2], [1, .2], [-1, -.3], [1, -.3]].forEach(function (q, i) { var l = grp(bd, q[0] * .3, .24, q[1]); tubeR(l, ST, [[0, 0, 0], [q[0] * .04, -.12, 0], [q[0] * .05, -.22, .02]], [.1, .09, .1], .01); for (var t = -1; t <= 1; t++) E(l, DK, q[0] * .05 + t * .045, -.27, .09, .03, .025, .03, 0); P(rig, 'leg', l, q[0], i); });
      var nk = grp(bd, 0, .32, .36); tubeR(nk, ST, [[0, 0, -.1], [0, .06, .04], [0, .12, .12]], [.11, .1, .1], .01); var h2 = olHead(nk, ST, GD, DK, JD, .2, { gold: 1, moss: 2, hm: HM }); h2.g.position.set(0, .2, .2); rig.head = nk; rig.H = h2.H;
      var tl = grp(bd, 0, .26, -.55); rig.tail = chain(rig, tl, 3, .06, .06, .02, ST, 'tail', [0, -.3, -1]);
      return { head: h2.H, body: sh, ey: .15, gap: .36, es: .2, st: 'fierce', iris: '#ffb020', mouth: 'none', blush: false }; }
    // TITANOLMEC : la tête colossale EST le corps, sur des jambes de montagne
    var hip = rockMesh(bd, ST, 330, 1, 0, .42, -.02, .28, .14, .2, .012);
    [-1, 1].forEach(function (s, i) { var l = grp(bd, s * .17, .4, 0); tubeR(l, ST, [[0, 0, 0], [s * .05, -.16, .03], [s * .04, -.32, 0]], [.15, .13, .16], .012); rockMesh(l, ST, 340 + i, 1, s * .04, -.37, .06, .17, .07, .21, .01); for (var t2 = -1; t2 <= 1; t2++) E(l, DK, s * .04 + t2 * .07, -.4, .25, .035, .03, .03, 0); P(rig, 'leg', l, s, i);
      var a = grp(bd, s * .48, 1.0, 0); tubeR(a, ST, [[0, 0, 0], [s * .1, -.22, .04], [s * .12, -.42, .1]], [.13, .11, .12], .012); var fist = rockMesh(a, ST, 350 + i, 1, s * .12, -.52, .12, .15, .14, .15, .012); for (var f = 0; f < 3; f++) E(a, DK, s * .12 + (f - 1) * .06, -.5, .26, .03, .045, .02, 0);
      rockMesh(a, ST, 360 + i, 1, 0, .04, 0, .16, .11, .15, .01); E(a, toon('#6a9a40'), 0, .13, 0, .13, .04, .12, 0); P(rig, 'arm', a, s, i); });
    var h3 = olHead(bd, ST, GD, DK, JD, .46, { gold: 1, moss: 5, crack: 1, hm: HM }); h3.g.position.set(0, .98, .02); rig.head = h3.g; rig.H = h3.H; rig.B = h3.H;
    var crn = grp(h3.g, 0, .5, -.02); for (var q2 = 0; q2 < 5; q2++) cone(crn, GD, .045, .16, (q2 - 2) * .1, 0, 0, 0, (q2 - 2) * .18);
    return { head: h3.H, body: h3.H, ey: .17, gap: .36, es: .16, st: 'glow', iris: '#ffd040', mouth: 'none', blush: false };
  }
  CUSB[88] = olmecQ; CUSB[89] = olmecQ; CUSB[90] = olmecQ;
  // ---- COUCHE DE DÉTAILS PAR ESPÈCE (ajoutée après la construction) : griffes, bandes, mèches, nageoires à rayons, boulons, lamelles…
  var POST = {};
  function claws(par, mat, n, len, r, dz, spread, dy) { for (var i = 0; i < n; i++) { var a = (i - (n - 1) / 2) * (spread || .35); var cl = cone(par, mat, r || .012, len || .045, Math.sin(a) * .04, dy || -.03, (dz || .045) + Math.cos(a) * .005, Math.PI / 2 + .3, -a, .003); } }
  function stripesOn(host, mat, n, w, y0, y1, depth) { var sc = host.scale; for (var i = 0; i < n; i++) { var t = n === 1 ? .5 : i / (n - 1), y = y0 + (y1 - y0) * t; var st = new T.Mesh(G('strp', function () { return new T.SphereGeometry(1, 28, 6, Math.PI * .62, Math.PI * .76, Math.PI * .47, Math.PI * .06); }), mat); st.position.copy(host.position); st.scale.set(sc.x * 1.015, sc.y * 1.015, sc.z * 1.015); st.position.y += (y - .5) * sc.y * 1.6; st.rotation.y = Math.PI; host.parent.add(st); } }
  // Jimipix (suricate) : bandes sombres sur le dos, griffes, queue à bout noir, touffes aux joues et au poitrail, oreilles cernées
  [1, 2, 3].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var st = id - 1, DK = toon('#5a3a22'), CL = toon('#f4ecd8', { flat: 1 }), FUR = fo.body.material, CR = toon('#f4e0bc');
    var B = fo.body, bp = B.position, bs = B.scale; for (var k = 0; k < 5; k++) { var band = E(rig.body, DK, 0, bp.y + bs.y * (.55 - k * .22), bp.z - bs.z * .62, bs.x * .55, .016, bs.z * .25, 0); band.rotation.x = .35 - k * .12; }
    rig.hands.forEach(function (h) { claws(h, CL, 3, .04, .01, .05, .45, -.02); }); rig.parts.filter(function (p) { return p.k === 'leg'; }).forEach(function (p) { var ft = p.o.children[p.o.children.length - 1]; if (ft) claws(p.o, CL, 3, .035, .01, ft.position.z + .1, .4, ft.position.y); });
    if (rig.tail) { var tp = rig.tail[rig.tail.length - 1]; E(tp, DK, 0, -.02, 0, .035, .05, .035, .004); }
    var hd = rig.head, H = fo.head; [-1, 1].forEach(function (s) { tufts(hd, FUR, s * .2, .12, .08, s, -.2, .3, 4, .07, .022, .5, 90 + s); }); tufts(hd, FUR, 0, .44, -.02, 0, 1, -.2, 5, .07, .02, .5, 92);
    tufts(rig.body, CR, 0, bp.y + bs.y * .35, bp.z + bs.z * .85, 0, -.3, 1, 7, .07, .025, .6, 93); }; });
  // Gouttifrise : rebord de capuche-goutte, petites nageoires et gouttes brillantes sur la capuche ; Frisoulot / Daymondes : fourrure sur l'arrière du crâne (plus de crâne chauve vu de dos)
  POST[4] = function (rig, fo, c, id) { var hd = rig.head || fo.head.parent, H = fo.head; if (!hd) return; var hood = null; hd.traverse(function (q) { if (!hood && q.isMesh && q !== H && !q.userData.outline && q.scale.x > H.scale.x * .95) hood = q; }); if (!hood) return;
    var hp = hood.position, hs = hood.scale, HM = hood.material, SH = toon('#e8faff', { em: '#a0e0ff', ei: .5, flat: 1 });
    for (var k = 0; k < 9; k++) { var a = .6 + k * .55, y = Math.sin(k * 1.9) * .5; var d = E(hd, SH, hp.x + Math.cos(a) * hs.x * .9, hp.y + y * hs.y * .7 + hs.y * .2, hp.z - Math.abs(Math.sin(a)) * hs.z * .85 - .01, .018, .026, .012, 0); }
    [-1, 1].forEach(function (s) { var fn = grp(hd, hp.x + s * hs.x * .55, hp.y + hs.y * .45, hp.z - hs.z * .7); fn.rotation.set(-.6, 0, -s * .5); flat(fn, HM, 'gfin', [[0, 0], [.06, .03, .08, .1], [.02, .12], [-.03, .04, 0, 0]], .012, .005); }); };
  [5, 6].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var H = fo.head, hd = H.parent, hp = H.position, hs = H.scale; var FUR = fo.body.material;
    var cap = E(hd, FUR, hp.x, hp.y - hs.y * .02, hp.z - hs.z * .3, hs.x * .965, hs.y * .96, hs.z * .76, .012); }; });
  // Chatouille / Chaminette : touffes de poils derrière la tête et au poitrail
  [7, 8].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var H = fo.head, hd = H.parent, hp = H.position, hs = H.scale, FUR = fo.head.material, B = fo.body;
    if (B && B.parent) tufts(B.parent, FUR, B.position.x, B.position.y + B.scale.y * .3, B.position.z + B.scale.z * .9, 0, -.3, 1, 7, B.scale.x * .35, B.scale.x * .1, .6, 105 + id); }; });
  // Oiseaux : rangées de plumes sur le dos (comme le plastron devant)
  [10, 11, 12].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var B = fo.body, P0 = B.parent, bp = B.position, bs = B.scale, MA = B.material, MB = toon(shade(c[0], -.1));
    for (var r = 0; r < 4; r++) for (var k = 0; k < 7; k++) { var an = (k / 6 - .5) * 1.9 + (r % 2 ? .13 : 0), v = .55 - r * .26, cr = Math.sqrt(Math.max(.05, 1 - v * v)); if (Math.abs(an) > 1.05 && r === 3) continue;
      var fg = grp(P0, bp.x + Math.sin(an) * bs.x * cr * 1.0, bp.y + v * bs.y, bp.z - Math.cos(an) * bs.z * cr * 1.0); fg.rotation.order = 'YXZ'; fg.rotation.set(Math.PI - .25, Math.PI - an, 0); featherG(fg, r % 2 ? MB : MA, bs.y * .34, bs.x * .17); } }; });
  // Zappy / Zapzap : bande sombre sur le dos (comme un vrai hamster) + éclair peint ; décalque si le dos est une ellipsoïde
  function backTex(kind, col) { var key = 'bk' + kind + col; if (TX[key]) return TX[key]; var c2 = cv(128), x = c2.getContext('2d');
    if (kind === 'stripe') { var g = x.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.3, col); g.addColorStop(.7, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(30, 0, 68, 128); }
    else { x.fillStyle = col; x.beginPath(); [[70, 4], [34, 66], [60, 66], [44, 124], [96, 50], [68, 50], [86, 4]].forEach(function (q, i) { i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.fill(); x.lineWidth = 6; x.strokeStyle = '#1a1020'; x.stroke(); }
    return (TX[key] = tex(c2)); }
  [13, 14].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var B = fo.body; if (!B || !B.isMesh || !(B.geometry.type === 'SphereGeometry' || B.userData.def != null)) return; decal(B, [0, .2, -1], .28, .9, backTex('stripe', 'rgba(30,20,20,.35)')); }; });
  [18, 19].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var B = fo.body; if (!B || !B.isMesh || !(B.geometry.type === 'SphereGeometry' || B.userData.def != null)) return;
    decal(B, [0, .15, -1], .3, .9, backTex('stripe', 'rgba(20,70,90,.55)'));
    if (id === 19) decal(B, [0, .05, -1], .4, .5, backTex('bolt', '#ffd838')).renderOrder = 3; }; });
  // Cailloux / Rocard / Montagnor : cailloux incrustés et touffes de mousse sur le dos
  [20, 21, 22].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var B = fo.body, P0 = B.parent, bp = B.position, bs = B.scale, RK = toon(shade(c[0], -.12)); RK.flatShading = true; var MS = toon('#5f9a40'); MS.flatShading = true;
    var R = mulb(id * 13); for (var k = 0; k < 7; k++) { var a = (R() - .5) * 2.2, v = R() * .9 - .2, cr = Math.sqrt(Math.max(.1, 1 - v * v)) * .93, m = new T.Mesh(G('pebI', function () { return new T.DodecahedronGeometry(1, 0); }), k % 3 ? RK : MS); m.position.set(bp.x + Math.sin(a) * bs.x * cr, bp.y + v * bs.y, bp.z - Math.cos(a) * bs.z * cr); var ss = (k % 3 ? .03 : .045) + R() * .025; m.scale.set(ss, ss * (k % 3 ? .8 : .45), ss); m.rotation.set(R() * 3, R() * 3, 0); m.castShadow = true; P0.add(m); outline(m, .005); } }; });
  // outil : trouve la surface du modèle par un rayon (depuis le dos par défaut) → {p (local à par), n}
  function surf(top, par, y, a, x0) { top.updateMatrixWorld(true); var o = new T.Vector3(Math.sin(a || 0) * 4 + (x0 || 0), y, -Math.cos(a || 0) * 4), d = new T.Vector3(-Math.sin(a || 0), 0, Math.cos(a || 0)); var rc = new T.Raycaster(top.localToWorld(o.clone()), d.transformDirection(top.matrixWorld)); var ms = []; top.traverse(function (q) { if (q.isMesh && q.visible && !q.userData.outline && !q.userData.nobb && !(q.material && (q.material.side === T.BackSide || q.material.transparent))) ms.push(q); }); var h = rc.intersectObjects(ms, false)[0]; if (!h) return null; var n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : d.clone().negate(); return { p: par.worldToLocal(h.point.clone()), n: n, o: h.object }; }
  function topOf(o) { while (o.parent) o = o.parent; return o; }
  // Cactoupi / Cactorro : petites fleurs et aréoles dans le dos
  [23, 24].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var bd = rig.body, top = topOf(bd); var spots = id === 23 ? [[.36, -.5, .7], [.48, .45, .6], [.3, .15, .9]] : [[.55, -.4, .7], [.72, .3, .6], [.3, .2, .8]];
    spots.forEach(function (sp, k) { var h = surf(top, bd, sp[0], sp[1]); if (!h) return; var f = flower5(bd, k === 2 ? '#fff0a0' : c[2], h.p.x, h.p.y, h.p.z, sp[2] * (id === 24 ? 1.3 : 1)); f.lookAt(bd.localToWorld(h.p.clone().add(new T.Vector3(0, .5, -1))) ); f.rotateX(Math.PI / 2); }); }; });
  // colle un objet plat sur la surface (orienté selon la normale)
  function stick(top, par, m, y, a, push) { var h = surf(top, par, y, a); if (!h) return null; par.add(m); var n = h.n.clone(); var q = new T.Quaternion(); par.getWorldQuaternion(q); n.applyQuaternion(q.invert()); m.position.copy(h.p).addScaledVector(n, push || .004); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n.normalize()); return m; }
  function flakeGeo() { return G('flake6', function () { var sh = new T.Shape(); for (var i = 0; i < 12; i++) { var r = i % 2 ? .3 : 1, a = i * Math.PI / 6; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(r, 0); } return new T.ExtrudeGeometry(sh, { depth: .15, bevelEnabled: false }); }); }
  // Flocon : flocons de givre collés sur le dos
  POST[27] = function (rig, fo, c, id) { var bd = rig.body, top = topOf(bd), M = toon('#6cc0f0', { em: '#58b8ff', ei: .5 });
    [[.32, -.45, .05], [.42, .3, .04], [.2, .05, .035], [.33, .02, .045], [.25, .55, .03]].forEach(function (s) { var m = new T.Mesh(flakeGeo(), M); m.scale.setScalar(s[2]); stick(top, bd, m, s[0], s[1], .002); }); };
  // Taupix : mottes de terre collées sur le dos + petite queue
  POST[35] = function (rig, fo, c, id) { var bd = rig.body, top = topOf(bd), D = toon('#5a3a1e'); D.flatShading = true;
    [[.35, -.35, .06], [.22, .4, .07], [.5, .15, .05], [.28, -.05, .045], [.45, -.6, .04]].forEach(function (s, k) { var m = new T.Mesh(G('clod', function () { return new T.DodecahedronGeometry(1, 0); }), D); m.scale.set(s[2], s[2] * .8, s[2] * .45); m.rotation.z = k; stick(top, bd, m, s[0], s[1], s[2] * .2); });
    // queue : rayon seulement contre le CORPS (avant il touchait une patte arrière → queue qui flottait)
    top.updateMatrixWorld(true); var B = fo.body, o = bd.localToWorld(new T.Vector3(0, .22, -4)), dr = new T.Vector3(0, 0, 1).transformDirection(bd.matrixWorld), hit = new T.Raycaster(o, dr).intersectObject(B, false)[0];
    if (hit) { var p = bd.worldToLocal(hit.point.clone()); var t = E(bd, B.material, p.x, p.y - .01, p.z + .035, .045, .045, .075, .01); t.rotation.x = .7; } };
  // Glouglou / Sardinou (poissons) : nageoires à rayons, opercules, reflets d'écailles
  [25, 86].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var B = fo.body, bs = B.scale, bp = B.position, FIN = toon(shade(c[0], -.12)), SH = toon('#ffffff', { em: '#a8e0ff', ei: .5 });
    [-1, 1].forEach(function (s) { var op = E(B.parent, toon(shade(c[0], -.2)), s * bs.x * .78, bp.y + bs.y * .05, bp.z + bs.z * .35, .012, bs.y * .55, bs.z * .22, .004); op.rotation.y = s * .6; });
    for (var k = 0; k < 14; k++) { var a = k / 14 * 6.283, sp = E(B.parent, SH, Math.cos(a) * bs.x * .98, bp.y + Math.sin(a * 2) * bs.y * .5, bp.z + Math.sin(a) * bs.z * .6, .012, .012, .006, 0); }
  }; });
  // Champichou / Champimage : lamelles sous le chapeau, pois en relief, petites racines
  [40, 41].forEach(function (i) { POST[i] = function (rig, fo, c, id) { var bd = rig.body, k = id === 41 ? 1.15 : 1, GL = toon('#f4e6d0'), RT = toon('#d8c4a0');
    var cap = null; bd.traverse(function (q) { if (!cap && q.isMesh && q.scale.x > .2 && q.position.y > .3 && !q.userData.outline) cap = q; }); var cy = cap ? cap.position.y : .5 * k, cr = cap ? cap.scale.x : .3 * k;
    for (var g = 0; g < 28; g++) { var a = g / 28 * 6.283, gl = grp(bd, 0, cy - .02, 0); gl.rotation.y = a; var m = E(gl, GL, cr * .55, 0, 0, cr * .4, .006, .006, 0); }  }; });
  // Xoloto : rides, taches de peau, crête plus fournie, collier de fleurs déjà là → bracelets dorés aux pattes
  POST[82] = function (rig, fo, c, id) { var GD = toon('#f8c838', { em: '#6a4a00', ei: .3 }); rig.parts.filter(function (p) { return p.k === 'leg'; }).forEach(function (p) { var rg = new T.Mesh(G('xring', function () { return new T.TorusGeometry(1, .25, 6, 18); }), GD); rg.rotation.x = Math.PI / 2; rg.scale.setScalar(.045); rg.position.y = -.12; p.o.add(rg); });
    var hd = rig.head; if (hd) for (var w = 0; w < 3; w++) { var wr = E(hd, toon(shade(c[0], -.18)), 0, .1 + w * .03, .12, .07 - w * .01, .006, .02, 0); } };

  // ================================================================== SCULPTURE
  // Toutes les pièces d'une même matière (boules, capsules, tubes, torses tournés, queues) sont FONDUES en une seule peau lisse :
  // champ de distance (union douce entre pièces voisines = vraies jointures, pas de boule + barre), maillage par « surface nets »,
  // puis peau à os (chaque pièce d'origine = un os) : les animations marchent comme avant.
  var HIDEM = new T0.MeshBasicMaterial({ visible: false }), SCC = {}, SCULPT = !/[?&]nosculpt/.test(location.search);
  function scPrims(o, inv) { var g = o.geometry, sd = g && g.userData && g.userData.sdf; if (!sd) return null; var M = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), out = [];
    var e = M.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]), mi = new T.Matrix4().copy(M).invert().elements;
    function pt(x, y, z) { return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; }
    if (sd.t === 'e') { var rmax = Math.max(sx, sy, sz) * 1.1; out.push({ t: 'e', mi: mi, r: [sx, sy, sz], d: sd.d, c: pt(0, 0, 0), R: rmax, rc: Math.min(sx, sy, sz), o: o }); }
    else if (sd.t === 'l') { var s = (sx + sy + sz) / 3, ymin = 1e9, ymax = -1e9, rm = 0; sd.p.forEach(function (q) { ymin = Math.min(ymin, q[1]); ymax = Math.max(ymax, q[1]); rm = Math.max(rm, q[0]); });
      var poly = [[0, sd.p[0][1]]].concat(sd.p, [[0, sd.p[sd.p.length - 1][1]]]), cy = (ymin + ymax) / 2; out.push({ t: 'l', mi: mi, s: s, poly: poly, np: sd.p.length, c: pt(0, cy, 0), R: Math.hypot(rm, (ymax - ymin) / 2) * Math.max(sx, sy, sz) * 1.05, rc: rm * s * .7, o: o }); }
    else if (sd.t === 'p') { var s2 = (sx + sy + sz) / 3, P = sd.p; for (var i = 0; i < P.length - 1; i++) { var a = pt(P[i][0], P[i][1], P[i][2]), b = pt(P[i + 1][0], P[i + 1][1], P[i + 1][2]), ra = P[i][3] * s2, rb = P[i + 1][3] * s2;
        out.push({ t: 'c', a: a, b: b, ra: ra, rb: rb, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 + Math.max(ra, rb), rc: Math.min(ra, rb) || Math.max(ra, rb), o: o, v0: i / (P.length - 1), v1: (i + 1) / (P.length - 1) }); } }
    else if (sd.t === 'ch' && o.isSkinnedMesh && o.skeleton) { var bs = o.skeleton.bones, n = sd.n; for (var j = 0; j < n; j++) { var A = new T.Vector3().setFromMatrixPosition(bs[j].matrixWorld).applyMatrix4(new T.Matrix4().copy(inv)), Bv;
        if (j < n - 1) Bv = new T.Vector3().setFromMatrixPosition(bs[j + 1].matrixWorld).applyMatrix4(inv); else { Bv = new T.Vector3(0, -sd.L, 0).applyMatrix4(bs[j].matrixWorld).applyMatrix4(inv); }
        var sc = new T.Vector3().setFromMatrixScale(new T.Matrix4().multiplyMatrices(inv, bs[j].matrixWorld)), s3 = (sc.x + sc.y + sc.z) / 3, ra2 = (sd.r0 + (sd.r1 - sd.r0) * j / n) * s3, rb2 = (sd.r0 + (sd.r1 - sd.r0) * (j + 1) / n) * s3;
        if (j === n - 1) rb2 = Math.max(rb2 * .9, .002);
        out.push({ t: 'c', a: [A.x, A.y, A.z], b: [Bv.x, Bv.y, Bv.z], ra: ra2, rb: rb2, c: [(A.x + Bv.x) / 2, (A.y + Bv.y) / 2, (A.z + Bv.z) / 2], R: A.distanceTo(Bv) / 2 + Math.max(ra2, rb2), rc: Math.min(ra2, rb2), o: bs[j], v0: j / n, v1: (j + 1) / n }); } }
    return out.length ? out : null; }
  function scDist(P, x, y, z) { var m = P.mi; if (P.t === 'e') { var qx = m[0] * x + m[4] * y + m[8] * z + m[12], qy = m[1] * x + m[5] * y + m[9] * z + m[13], qz = m[2] * x + m[6] * y + m[10] * z + m[14], k0 = Math.sqrt(qx * qx + qy * qy + qz * qz) + 1e-9, f = 1;
      if (P.d >= 0) f = DEF(P.d, qx / k0, qy / k0, qz / k0); var ux = qx / P.r[0], uy = qy / P.r[1], uz = qz / P.r[2], k1 = Math.sqrt(ux * ux + uy * uy + uz * uz) + 1e-9; return k0 * (k0 - f) / k1; }
    if (P.t === 'c') { var a = P.a, b = P.b, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], L2 = bx * bx + by * by + bz * bz + 1e-12, t = (px * bx + py * by + pz * bz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      var dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (P.ra + (P.rb - P.ra) * t); }
    var lx = m[0] * x + m[4] * y + m[8] * z + m[12], ly = m[1] * x + m[5] * y + m[9] * z + m[13], lz = m[2] * x + m[6] * y + m[10] * z + m[14], rx = Math.sqrt(lx * lx + lz * lz), V = P.poly, n = V.length, d = 1e9, sg = 1;
    for (var i = 0, j = n - 1; i < n; j = i, i++) { var ex = V[j][0] - V[i][0], ey = V[j][1] - V[i][1], wx = rx - V[i][0], wy = ly - V[i][1], h = (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12); h = h < 0 ? 0 : h > 1 ? 1 : h; var gx = wx - ex * h, gy = wy - ey * h, dd = gx * gx + gy * gy; if (dd < d) d = dd;
      var c1 = ly >= V[i][1], c2 = ly < V[j][1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) sg = -sg; }
    return sg * Math.sqrt(d) * P.s; }
  function scUV(P, x, y, z) { var m = P.mi; if (P.t === 'e') { var qx = m[0] * x + m[4] * y + m[8] * z + m[12], qy = m[1] * x + m[5] * y + m[9] * z + m[13], qz = m[2] * x + m[6] * y + m[10] * z + m[14], L = Math.sqrt(qx * qx + qy * qy + qz * qz) + 1e-9, ph = Math.atan2(qz, -qx); if (ph < 0) ph += 6.2831853; return [ph / 6.2831853, 1 - Math.acos(Math.max(-1, Math.min(1, qy / L))) / Math.PI]; }
    if (P.t === 'c') { var a = P.a, b = P.b, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-12); t = Math.max(0, Math.min(1, t));
      var ax = Math.abs(by) < .9 * Math.sqrt(bx * bx + by * by + bz * bz) ? [0, 1, 0] : [1, 0, 0], ux = by * ax[2] - bz * ax[1], uy = bz * ax[0] - bx * ax[2], uz = bx * ax[1] - by * ax[0], vx = by * uz - bz * uy, vy = bz * ux - bx * uz, vz = bx * uy - by * ux, an = Math.atan2(px * vx + py * vy + pz * vz, (px * ux + py * uy + pz * uz) * Math.hypot(vx, vy, vz) / (Math.hypot(ux, uy, uz) + 1e-9)); return [P.v0 + (P.v1 - P.v0) * t, an / 6.2831853 + .5]; }
    var lx = m[0] * x + m[4] * y + m[8] * z + m[12], ly = m[1] * x + m[5] * y + m[9] * z + m[13], lz = m[2] * x + m[6] * y + m[10] * z + m[14], u = Math.atan2(lx, lz) / 6.2831853; if (u < 0) u += 1; var V = P.poly, best = 1e9, bv = 0, rx = Math.sqrt(lx * lx + lz * lz);
    for (var i = 1; i < V.length - 2; i++) { var ex = V[i + 1][0] - V[i][0], ey = V[i + 1][1] - V[i][1], wx = rx - V[i][0], wy = ly - V[i][1], h = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12))), dd = Math.pow(wx - ex * h, 2) + Math.pow(wy - ey * h, 2); if (dd < best) { best = dd; bv = (i - 1 + h) / (P.np - 1); } }
    return [u, bv]; }
  function scField(C, x, y, z, out) { var bx = ((x - C.blo[0]) / C.bcs) | 0, by = ((y - C.blo[1]) / C.bcs) | 0, bz = ((z - C.blo[2]) / C.bcs) | 0, bn = C.bn;
    if (bx < 0 || by < 0 || bz < 0 || bx >= bn[0] || by >= bn[1] || bz >= bn[2]) return C.far; var L = C.bins[(bz * bn[1] + by) * bn[0] + bx]; if (!L) return C.far;
    var PR = C.PR, N = PR.length, d1 = 1e9, d2 = 1e9, i1 = -1, i2 = -1, km = C.km;
    for (var q = 0; q < L.length; q++) { var i = L[q], P = PR[i], cx = x - P.c[0], cy = y - P.c[1], cz = z - P.c[2], lb = Math.sqrt(cx * cx + cy * cy + cz * cz) - P.R; if (lb > d2 + km) continue; var d = scDist(P, x, y, z);
      if (d < d1) { d2 = d1; i2 = i1; d1 = d; i1 = i; } else if (d < d2) { d2 = d; i2 = i; } }
    if (i1 < 0) return C.far; var f = d1, bl = 0; if (i2 >= 0 && C.ADJ[i1 * N + i2]) { var k = C.KK[i1 * N + i2], h = Math.max(k - Math.abs(d1 - d2), 0) / k; f = d1 - h * h * k * .25; bl = .5 * h; }
    if (out) { out[0] = i1; out[1] = i2; out[2] = bl; } return f; }
  // cœur du calcul (nombres seulement : peut tourner dans un Worker)
  function scCore(PR, PAR, RES) { var N = PR.length, i, j, k, ADJ = new Uint8Array(N * N), KK = new Float32Array(N * N), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], km = 0;
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) { var ok = PAR[i][j]; ADJ[i * N + j] = ok; var kk = Math.max(.004, Math.min(.075, .72 * Math.min(PR[i].rc, PR[j].rc))); KK[i * N + j] = kk; if (ok) km = Math.max(km, kk); }
    PR.forEach(function (P) { for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P.c[a] - P.R); hi[a] = Math.max(hi[a], P.c[a] + P.R); } });
    var dim = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), cs = dim / RES; for (i = 0; i < 3; i++) { lo[i] -= cs * 3; hi[i] += cs * 3; }
    var nx = Math.ceil((hi[0] - lo[0]) / cs) + 1, ny = Math.ceil((hi[1] - lo[1]) / cs) + 1, nz = Math.ceil((hi[2] - lo[2]) / cs) + 1, S = 4, TH = S * cs * .95;
    // cases d'accélération : chaque case garde les pièces assez proches
    var bcs = cs * 8, bn = [Math.ceil((hi[0] - lo[0]) / bcs) + 1, Math.ceil((hi[1] - lo[1]) / bcs) + 1, Math.ceil((hi[2] - lo[2]) / bcs) + 1], bins = new Array(bn[0] * bn[1] * bn[2]), pad = TH + km * 2 + bcs * .87;
    PR.forEach(function (P, pi) { var r = P.R + pad, b0 = [], b1 = []; for (var a = 0; a < 3; a++) { b0[a] = Math.max(0, Math.floor((P.c[a] - r - lo[a]) / bcs)); b1[a] = Math.min(bn[a] - 1, Math.floor((P.c[a] + r - lo[a]) / bcs)); }
      for (var z = b0[2]; z <= b1[2]; z++) for (var y = b0[1]; y <= b1[1]; y++) for (var x = b0[0]; x <= b1[0]; x++) { var cx = lo[0] + (x + .5) * bcs - P.c[0], cy = lo[1] + (y + .5) * bcs - P.c[1], cz = lo[2] + (z + .5) * bcs - P.c[2]; if (Math.sqrt(cx * cx + cy * cy + cz * cz) > r) continue; var bi = (z * bn[1] + y) * bn[0] + x; (bins[bi] || (bins[bi] = [])).push(pi); } });
    var C = { PR: PR, ADJ: ADJ, KK: KK, km: km, bins: bins, blo: lo, bcs: bcs, bn: bn, far: TH * 2 };
    var TT = [performance.now()]; var cx = Math.ceil((nx - 1) / S) + 1, cy = Math.ceil((ny - 1) / S) + 1, cz = Math.ceil((nz - 1) / S) + 1, CF = new Float32Array(cx * cy * cz);
    for (k = 0; k < cz; k++) for (j = 0; j < cy; j++) for (i = 0; i < cx; i++) CF[(k * cy + j) * cx + i] = scField(C, lo[0] + i * S * cs, lo[1] + j * S * cs, lo[2] + k * S * cs);
    TT.push(performance.now()); var F = new Float32Array(nx * ny * nz), NEV = 0;
    for (k = 0; k < nz; k++) { var K0 = Math.min(cz - 2, (k / S) | 0); for (j = 0; j < ny; j++) { var J0 = Math.min(cy - 2, (j / S) | 0); for (i = 0; i < nx; i++) { var I0 = Math.min(cx - 2, (i / S) | 0), near = false, sgn = 0;
          for (var c = 0; c < 8 && !near; c++) { var v = CF[((K0 + (c >> 2)) * cy + J0 + ((c >> 1) & 1)) * cx + I0 + (c & 1)]; if (Math.abs(v) < TH) near = true; else if (!sgn) sgn = v < 0 ? -1 : 1; else if ((v < 0 ? -1 : 1) !== sgn) near = true; }
          if (near && !(sgn === 0 && false)) { var fx = i / S - I0, fy = j / S - J0, fz = k / S - K0, b0 = ((K0) * cy + J0) * cx + I0, i00 = CF[b0] + (CF[b0 + 1] - CF[b0]) * fx, i10 = CF[b0 + cx] + (CF[b0 + cx + 1] - CF[b0 + cx]) * fx, b1 = b0 + cx * cy, i01 = CF[b1] + (CF[b1 + 1] - CF[b1]) * fx, i11 = CF[b1 + cx] + (CF[b1 + cx + 1] - CF[b1 + cx]) * fx, iv = (i00 + (i10 - i00) * fy) * (1 - fz) + (i01 + (i11 - i01) * fy) * fz; if (Math.abs(iv) > cs * 3.2) { F[(k * ny + j) * nx + i] = iv; continue; } }
          F[(k * ny + j) * nx + i] = near ? (NEV++, scField(C, lo[0] + i * cs, lo[1] + j * cs, lo[2] + k * cs)) : sgn * TH; } } }
    TT.push(performance.now());
    var CI = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1), pos = [], idx = [], ex = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cv8 = new Float32Array(8);
    function fv(i, j, k) { return F[(k * ny + j) * nx + i]; }
    for (k = 0; k < nz - 1; k++) for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) { var m = 0; for (var c2 = 0; c2 < 8; c2++) { cv8[c2] = fv(i + (c2 & 1), j + ((c2 >> 1) & 1), k + (c2 >> 2)); if (cv8[c2] < 0) m |= 1 << c2; } if (m === 0 || m === 255) continue;
      var sx = 0, sy = 0, sz = 0, cn = 0; for (var e = 0; e < 12; e++) { var a = ex[e][0], b = ex[e][1]; if ((cv8[a] < 0) === (cv8[b] < 0)) continue; var tt = cv8[a] / (cv8[a] - cv8[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * tt; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * tt; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * tt; cn++; }
      CI[(k * (ny - 1) + j) * (nx - 1) + i] = pos.length / 3; pos.push(lo[0] + (i + sx / cn) * cs, lo[1] + (j + sy / cn) * cs, lo[2] + (k + sz / cn) * cs); }
    function ci(i, j, k) { return CI[(k * (ny - 1) + j) * (nx - 1) + i]; }
    function quad(a, b, c, d, flip) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); }
    for (k = 1; k < nz - 1; k++) for (j = 1; j < ny - 1; j++) for (i = 1; i < nx - 1; i++) { var f0 = fv(i, j, k) < 0;
      if (f0 !== (fv(i + 1, j, k) < 0)) quad(ci(i, j - 1, k - 1), ci(i, j, k - 1), ci(i, j, k), ci(i, j - 1, k), !f0);
      if (f0 !== (fv(i, j + 1, k) < 0)) quad(ci(i - 1, j, k - 1), ci(i - 1, j, k), ci(i, j, k), ci(i, j, k - 1), !f0);
      if (f0 !== (fv(i, j, k + 1) < 0)) quad(ci(i - 1, j - 1, k), ci(i, j - 1, k), ci(i, j, k), ci(i - 1, j, k), !f0); }
    TT.push(performance.now()); var nv = pos.length / 3, P3 = new Float32Array(pos), NR = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), UB = new Float32Array(nv * 2), BL = new Float32Array(nv), SI = new Uint16Array(nv * 4), SW = new Float32Array(nv * 4), eps = cs * .35, o3 = [0, 0, 0], dl = new Float32Array(N);
    for (var v2 = 0; v2 < nv; v2++) { var x = P3[v2 * 3], y = P3[v2 * 3 + 1], z = P3[v2 * 3 + 2], gx = 0, gy = 1, gz = 0;
      var f = scField(C, x, y, z); gx = scField(C, x + eps, y, z) - f; gy = scField(C, x, y + eps, z) - f; gz = scField(C, x, y, z + eps) - f; var gl0 = Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-12, st = Math.max(-cs, Math.min(cs, f)); x -= gx / gl0 * st; y -= gy / gl0 * st; z -= gz / gl0 * st;
      var gl = Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-12; P3[v2 * 3] = x; P3[v2 * 3 + 1] = y; P3[v2 * 3 + 2] = z; NR[v2 * 3] = gx / gl; NR[v2 * 3 + 1] = gy / gl; NR[v2 * 3 + 2] = gz / gl;
      scField(C, x, y, z, o3); var a1 = o3[0] < 0 ? 0 : o3[0], a2 = o3[1] >= 0 ? o3[1] : a1, u1 = scUV(PR[a1], x, y, z), u2 = scUV(PR[a2], x, y, z); UV[v2 * 2] = u1[0]; UV[v2 * 2 + 1] = u1[1]; UB[v2 * 2] = u2[0]; UB[v2 * 2 + 1] = u2[1]; BL[v2] = o3[2];
      var bx = ((x - lo[0]) / bcs) | 0, by = ((y - lo[1]) / bcs) | 0, bz = ((z - lo[2]) / bcs) | 0, LL = bins[(bz * bn[1] + by) * bn[0] + bx] || [a1], dmin = 1e9, q, wi = [a1, a1, a1, a1], wv = [0, 0, 0, 0];
      for (q = 0; q < LL.length; q++) { var Pz = PR[LL[q]], ddx = x - Pz.c[0], ddy = y - Pz.c[1], ddz = z - Pz.c[2]; dl[LL[q]] = Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz) - Pz.R > km * 3 ? 1e9 : scDist(Pz, x, y, z); if (dl[LL[q]] < dmin) dmin = dl[LL[q]]; }
      for (q = 0; q < LL.length; q++) { var pq = LL[q]; if (dl[pq] > dmin + km * 2) continue; if (pq !== a1 && !ADJ[a1 * N + pq]) continue; var kq = Math.max(cs, KK[a1 * N + pq] * .45), wq = Math.exp(-(dl[pq] - dmin) / kq);
        for (var s4 = 0; s4 < 4; s4++) if (wq > wv[s4]) { for (var t4 = 3; t4 > s4; t4--) { wv[t4] = wv[t4 - 1]; wi[t4] = wi[t4 - 1]; } wv[s4] = wq; wi[s4] = pq; break; } }
      var tw = wv[0] + wv[1] + wv[2] + wv[3]; if (tw <= 0) { wv[0] = 1; tw = 1; } for (var z4 = 0; z4 < 4; z4++) { SI[v2 * 4 + z4] = wi[z4]; SW[v2 * 4 + z4] = wv[z4] / tw; } }
    TT.push(performance.now()); if (typeof console !== 'undefined' && self.SCLOG) console.log('core', nx, ny, nz, NEV, TT.map(function (t, i) { return i ? Math.round(t - TT[i - 1]) : 0; }).join(','));
    var qN = new Int8Array(nv * 3), qU = new Uint16Array(nv * 2), qB = new Uint16Array(nv * 2), qL = new Uint8Array(nv), qW = new Uint8Array(nv * 4), cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    for (var qi = 0; qi < nv; qi++) { qN[qi * 3] = Math.round(NR[qi * 3] * 127); qN[qi * 3 + 1] = Math.round(NR[qi * 3 + 1] * 127); qN[qi * 3 + 2] = Math.round(NR[qi * 3 + 2] * 127); qU[qi * 2] = Math.round(cl(UV[qi * 2]) * 65535); qU[qi * 2 + 1] = Math.round(cl(UV[qi * 2 + 1]) * 65535); qB[qi * 2] = Math.round(cl(UB[qi * 2]) * 65535); qB[qi * 2 + 1] = Math.round(cl(UB[qi * 2 + 1]) * 65535); qL[qi] = Math.round(cl(BL[qi]) * 255);
      var w0 = Math.round(SW[qi * 4] * 255), w1 = Math.round(SW[qi * 4 + 1] * 255), w2 = Math.round(SW[qi * 4 + 2] * 255), w3 = Math.round(SW[qi * 4 + 3] * 255); w0 += 255 - (w0 + w1 + w2 + w3); qW[qi * 4] = w0; qW[qi * 4 + 1] = w1; qW[qi * 4 + 2] = w2; qW[qi * 4 + 3] = w3; }
    return { pos: P3, nor: qN, uv: qU, uvB: qB, bl: qL, si: SI, sw: qW, idx: nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) }; }
  function scGeo(R) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(R.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(R.nor, 3, true)); g.setAttribute('uv', new T.BufferAttribute(R.uv, 2, true)); g.setAttribute('uvB', new T.BufferAttribute(R.uvB, 2, true)); g.setAttribute('aBl', new T.BufferAttribute(R.bl, 1, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(R.si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(R.sw, 4, true)); g.setIndex(new T.BufferAttribute(R.idx, 1)); g.computeBoundingSphere(); return g; }
  function scMat(m) { var s = m.clone(); s.skinning = true; var u = m.userData; s.userData = { em0: u.em0 ? u.em0.clone() : s.emissive.clone(), ei0: u.ei0 !== undefined ? u.ei0 : s.emissiveIntensity, fur: u.fur, sculpt: 1 };
    s.onBeforeCompile = function (sh) { sh.vertexShader = 'attribute vec2 uvB;attribute float aBl;varying vec2 vUvB;varying float vBl;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_UV\nvUvB=(uvTransform*vec3(uvB,1.)).xy;\n#else\nvUvB=uvB;\n#endif\nvBl=aBl;');
      sh.fragmentShader = 'varying vec2 vUvB;varying float vBl;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\nvec4 texelColor=mix(texture2D(map,vUv),texture2D(map,vUvB),vBl);texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;\n#endif'); RIM(sh); };
    s.customProgramCacheKey = function () { return 'sculpt'; }; if (CUR) CUR.mats.push(s); return s; }
  function scAdj(PR) { var anc = PR.map(function (P) { var a = [], q = P.o.parent; while (q) { a.push(q); q = q.parent; } return a; });
    return PR.map(function (A, i) { return PR.map(function (B, j) { var a = A.o, b = B.o, pa = a.parent, pb = b.parent; return a === b || pa === pb || anc[i].indexOf(b) >= 0 || anc[j].indexOf(a) >= 0 || anc[i].indexOf(pb) >= 0 || anc[j].indexOf(pa) >= 0 ? 1 : 0; }); }); }
  // calcul en arrière-plan (Worker) : le monstro s'affiche tout de suite, la peau sculptée arrive dès qu'elle est prête
  var SCW = null, SCQ = {}, SCN = 0, SCP = {};
  function scWorker() { if (SCW !== null) return SCW; try { var src = 'var Math2=Math;' + DEF.toString() + scDist.toString() + scUV.toString() + scField.toString() + scCore.toString() + 'onmessage=function(e){var d=e.data;var r=scCore(d.PR,d.PAR,d.RES);var tr=[r.pos.buffer,r.nor.buffer,r.uv.buffer,r.uvB.buffer,r.bl.buffer,r.si.buffer,r.sw.buffer,r.idx.buffer];postMessage({id:d.id,r:r},tr);};';
      SCW = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); SCW.onmessage = function (e) { var cb = SCQ[e.data.id]; delete SCQ[e.data.id]; if (cb) cb(e.data.r); }; SCW.onerror = function () { SCW = false; }; } catch (e) { SCW = false; } return SCW; }
  // mémoire de l'appareil (IndexedDB) : une forme déjà calculée revient tout de suite à la partie suivante (25 formes gardées)
  var IDB = null; function idb(cb) { if (IDB !== null) return cb(IDB); try { var rq = indexedDB.open('monstro-sculpt', 1); rq.onupgradeneeded = function () { rq.result.createObjectStore('g'); }; rq.onsuccess = function () { IDB = rq.result; cb(IDB); }; rq.onerror = function () { IDB = false; cb(false); }; } catch (e) { IDB = false; cb(false); } }
  function idbGet(k, cb) { idb(function (db) { if (!db) return cb(null); try { var r = db.transaction('g').objectStore('g').get(k); r.onsuccess = function () { cb(r.result || null); }; r.onerror = function () { cb(null); }; } catch (e) { cb(null); } }); }
  function idbPut(k, v) { idb(function (db) { if (!db) return; try { var st = db.transaction('g', 'readwrite').objectStore('g'); st.put(v, k); var L = []; try { L = JSON.parse(localStorage.mm_sc || '[]'); } catch (e) { } L = L.filter(function (q) { return q !== k; }); L.push(k); while (L.length > 25) st.delete(L.shift()); localStorage.mm_sc = JSON.stringify(L); } catch (e) { } }); }
  function scHash(PR, RES) { var h = 2166136261 ^ RES; PR.forEach(function (P) { var a = [P.c[0], P.c[1], P.c[2], P.R, P.rc].concat(P.mi || [], P.r || [], P.a || [], P.b || [], [P.ra || 0, P.rb || 0, P.d || 0]); if (P.poly) P.poly.forEach(function (q) { a.push(q[0], q[1]); }); for (var i = 0; i < a.length; i++) { h ^= Math.round(a[i] * 1e4); h = Math.imul(h, 16777619); } }); return (h >>> 0).toString(36); }
  function scPlain(PR) { return PR.map(function (P) { var o = {}; for (var k in P) if (k !== 'o' && k !== 'rest') o[k] = P[k]; return o; }); }
  function scApply(G2, geo) { var root = G2.root, PR = G2.pr; if (!geo.index || geo.index.count < 3) return;
    var bones = PR.map(function (P) { return P.o; }), invs = PR.map(function (P) { return P.rest.clone().invert(); }), sm = new T.SkinnedMesh(geo, G2.mat); sm.castShadow = true; sm.frustumCulled = false; sm.userData.sculpt = 1; (G2.rig.root || G2.root).add(sm); sm.bind(new T.Skeleton(bones, invs), new T.Matrix4());
    outlineSk(sm, .011); if (G2.fur && G2.rig.furDone) { CUR = G2.rig; try { furShells(sm.parent, G2.rig, sm); } catch (e) { } CUR = null; }
    G2.ms.forEach(function (o) { o.material = HIDEM; o.castShadow = false; o.userData.fusedOff = 1; o.children.forEach(function (ch) { if (ch.userData.outline || ch.userData.fshell) ch.visible = false; }); if (o.isSkinnedMesh && o.parent) o.parent.children.forEach(function (ch) { if (ch.userData.fshell && ch.geometry === o.geometry) ch.visible = false; }); });
    G2.rig.sculptDone = (G2.rig.sculptDone || 0) + 1; if (G2.rig.onSculpt && G2.rig.sculptDone >= G2.rig.sculptN) G2.rig.onSculpt(); }
  function sculpt(root, rig, id) { if (!SCULPT) return; root.updateMatrixWorld(true); var inv = new T.Matrix4().copy(root.matrixWorld).invert(), groups = [], gk = {}, skip = rig.eyes.concat(rig.mouths);
    root.traverse(function (o) { if (!o.isMesh || o.userData.outline || o.userData.fshell || o.userData.nofuse || skip.indexOf(o) >= 0) return; var m = o.material; if (!m || Array.isArray(m) || !m.isMeshToonMaterial || m.transparent || m.visible === false) return;
      var pr = scPrims(o, inv); if (!pr) return; var key = (m.map ? m.map.uuid : 'c' + m.color.getHexString()) + '|' + m.emissive.getHexString() + '|' + (m.userData.fur || 0); if (!gk[key]) { gk[key] = { m: m, pr: [], ms: [] }; groups.push(gk[key]); } gk[key].ms.push({ o: o, pr: pr }); });
    rig.sculptN = 0;
    groups.forEach(function (G2, gi) { var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; G2.ms.forEach(function (q) { q.pr.forEach(function (P) { for (var a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P.c[a] - P.R); hi[a] = Math.max(hi[a], P.c[a] + P.R); } }); });
      var RES = HD ? 92 : 70, cs = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / RES; // les petites pièces (moustaches, poils, griffes) restent à part
      var keep = G2.ms.filter(function (q) { var r = 0; q.pr.forEach(function (P) { r = Math.max(r, P.rc); }); return r > cs * 2.3; }); if (keep.length < 2) return;
      var PR = []; keep.forEach(function (q) { PR = PR.concat(q.pr); }); PR.forEach(function (P) { P.rest = new T.Matrix4().multiplyMatrices(inv, P.o.matrixWorld); });
      var G3 = { root: root, host: root, pr: PR, ms: keep.map(function (q) { return q.o; }), mat: scMat(G2.m), fur: G2.m.userData.fur === 1, rig: rig }, ck = 'v1|' + id + '|' + scHash(PR, RES);
      rig.sculptN++; rig.sculpts = rig.sculpts || []; rig.sculpts.push(G3);
      if (SCC[ck]) { scApply(G3, SCC[ck]); return; }
      (SCP[ck] = SCP[ck] || []).push(G3); if (SCP[ck].length > 1) return;
      function done(r) { var geo = SCC[ck] = scGeo(r), L = SCP[ck]; delete SCP[ck]; L.forEach(function (g3) { try { scApply(g3, geo); } catch (e) { console.warn('sculptA', e); } }); }
      var W = !window.SCSYNC && scWorker(); if (W) { var PL = scPlain(PR), PA = scAdj(PR); idbGet(ck, function (r0) { if (r0) return done(r0); var n = ++SCN; SCQ[n] = function (r) { idbPut(ck, r); done(r); }; W.postMessage({ id: n, PR: PL, PAR: PA, RES: RES }); }); }
      else { var t0 = performance.now(), rr = scCore(scPlain(PR), scAdj(PR), RES); if (window.SCLOG) console.log('sculpt', id, gi, PR.length, rr.pos.length / 3, Math.round(performance.now() - t0)); done(rr); } }); }
  // VRAIE FOURRURE : plusieurs couches très fines autour des parties à poils (des milliers de poils qui s'affinent vers la pointe)
  var FURN = HD ? 9 : 5;
  function furMat(base, k, skin, w) {
    var m = new T.MeshToonMaterial({ map: base.map, color: base.color.clone(), gradientMap: grad() }); m.skinning = !!skin; m.userData.fur = 2; m.userData.em0 = m.emissive.clone(); m.userData.ei0 = m.emissiveIntensity; var h = (k + 1) / (FURN + 1);
    m.onBeforeCompile = function (sh) { sh.uniforms.uFH = { value: h }; sh.uniforms.uFO = { value: w };
      sh.vertexShader = 'uniform float uFH;uniform vec3 uFO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(objectNormal) * uFO * uFH;');
      sh.fragmentShader = 'uniform float uFH;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 g=vUv*vec2(' + (HD ? '520.,260.' : '360.,180.') + ');vec2 id=floor(g);float hh=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);vec2 f=fract(g)-.5+vec2(sin(id.y*1.7)*.18*uFH,0.);if(hh<uFH*1.1||length(f)>.48*(1.-uFH*.75))discard;diffuseColor.rgb*=mix(.62,1.1,uFH);}');
      RIM(sh); };
    if (CUR) CUR.mats.push(m); return m; }
  function furShells(root, rig, one) { var list = []; if (one) list.push(one); else root.traverse(function (o) { if (o.isMesh && !o.userData.outline && !o.userData.fshell && o.material && o.material.userData && o.material.userData.fur === 1 && o.visible) list.push(o); });
    list.forEach(function (o) { var s = o.scale, len = .016, w = new T.Vector3(len / s.x, len / s.y, len / s.z);
      for (var k = 0; k < FURN; k++) { var mt = furMat(o.material, k, o.isSkinnedMesh, w), sm; if (o.isSkinnedMesh) { sm = new T.SkinnedMesh(o.geometry, mt); sm.bind(o.skeleton, o.bindMatrix); } else sm = new T.Mesh(o.geometry, mt);
        sm.userData.fshell = 1; sm.raycast = function () { }; sm.castShadow = false; sm.frustumCulled = false; sm.renderOrder = 1; mt.depthWrite = false;
        if (o.isSkinnedMesh) { o.parent.add(sm); sm.position.copy(o.position); sm.quaternion.copy(o.quaternion); sm.scale.copy(o.scale); } else o.add(sm); } }); }
  for (var q = 66; q <= 75; q++) delete CUSB[q]; // n°66-75 = nouveaux monstros (modèles Blender), plus les anciens contaminés
  function build(id, shiny) {
    var id0 = id; if (window.CONT && CONT[id]) id = CONT[id]; // contaminé : en attendant son modèle, on montre le vrai monstro
    var d = (SP[id] && SP[id][7]) || {}, c = pal(id, shiny), f = d.f || [], root = new T.Group(), rig = { id: id, parts: [], eyes: [], mouths: [], hands: [], mats: [], fly: 0, hop: 0, M: null };
    LITE = window.MONGLB && MONGLB.HAS[id0] && !/[?&]noglb/.test(location.search) ? 1 : 0;
    CUR = rig; rig.M = mats(c, d.tx ? f.concat([d.tx]) : f, d.b);
    var stg = stageOf(id), o = { big: (1 + stg * .1) * (has(f, 'big') ? 1.08 : 1) }, fo = null;
    if (d.draw) fo = starter(rig, root, id, d, c);
    else if (CUSB[id]) fo = CUSB[id](rig, root, id, c);
    else if (id === 87 || (id >= 91 && id <= 93)) fo = serpent(rig, root, id, c);
    else if (id === 89 || id === 90) fo = olmec(rig, root, id, c);
    else if (d.b === 'legend' || d.b === 'ultra') fo = legend(rig, root, id, c);
    if (!fo) fo = (TPL[d.b] || TPL.quad)(rig, root, c, f, o);
    var CUS = id === 87 || (id >= 89 && id <= 93) || !!CUSB[id];
    if (CUS) { } else if (!d.draw && rig.head && d.b !== 'legend' && d.b !== 'ultra') headFeats(rig, rig.head, rig.H, f, c, rig.M);
    else if (!d.draw && rig.H && rig.H === rig.B && d.b !== 'legend' && d.b !== 'ultra') headFeats(rig, rig.body, rig.H, f.filter(function (q) { return ['ears', 'rears', 'lears', 'horns', 'crown', 'antenna', 'leaf', 'pointy', 'hat', 'tophat', 'lamp', 'flame', 'crest', 'tuft', 'moon', 'snout'].indexOf(q) >= 0; }), c, rig.M);
    if (!d.draw && !CUS && d.b !== 'legend' && d.b !== 'ultra') { bodyFeats(rig, rig.body, rig.B, f, c, rig.M, id);
      if (has(f, 'wings') && d.b !== 'dragon' && d.b !== 'bird') wings(rig, rig.body, 'bat', .2, .55, -.12, .5, rig.M, c);
      if (has(f, 'wings2')) wings(rig, rig.body, 'fairy', .16, .5, -.15, .5, rig.M, c);
      if (has(f, 'fwings')) wings(rig, rig.body, 'feather', d.b === 'worm' ? .12 : .22, d.b === 'worm' ? .35 : .6, -.08, d.b === 'worm' ? .45 : .75, rig.M, c);
      if (has(f, 'pincers')) [-1, 1].forEach(function (s, i) { var a = grp(rig.body, s * .2, .4, .35); a.rotation.x = -1.3; C(a, rig.M.acc, .15, .04, .04); var cl = grp(a, 0, -.15, 0); E(cl, rig.M.acc, s * .03, -.04, 0, .06, .09, .04); P(rig, 'arm', a, s, i); });
      if (has(f, 'stinger') && rig.tail) cone(rig.tail[rig.tail.length - 1], rig.M.acc, .04, .12, 0, -.12, 0, Math.PI, 0);
      if (has(f, 'plugtail') && rig.tail) { var pl = rig.tail[rig.tail.length - 1]; E(pl, rig.M.acc, 0, -.12, 0, .05, .06, .05); [-1, 1].forEach(function (s) { var pr = new T.Mesh(G('prong', function () { return new T.BoxGeometry(.015, .07, .025); }), toon('#e8e8f0')); pr.position.set(s * .025, -.19, 0); pl.add(pr); }); }
      if (has(f, 'wand') && rig.hands[1]) { var wd = grp(rig.hands[1], 0, 0, 0); C(wd, rig.M.dark, .25, .012, .012).rotation.x = Math.PI; E(wd, rig.M.gold, 0, .27, 0, .05, .05, .02); }
    }
    if (POST[id]) { try { POST[id](rig, fo, c, id); } catch (e) { console.warn('post', id, e); } }
    // visage
    var host = fo.head; if (host) face(rig, host, { gap: fo.gap, ey: fo.ey, es: fo.es, st: fo.st || (has(f, 'brows') ? 'fierce' : has(f, 'sneaky') ? 'sleepy' : SP[id][5] >= 0 && SP[id][5] <= 25 ? 'cute' : 'big'), iris: fo.iris || irisOf(c), mouth: fo.mouth || (has(f, 'teeth') || has(f, 'fangs') ? 'fang' : 'smile'), my: fo.my, blush: fo.blush, oneEye: fo.oneEye, ms: fo.ms });
    if (has(f, 'skull') && host) decal(host, [0, .05, 1], .7, .75, skullTex());
    var GLB = window.MONGLB && MONGLB.HAS[id0] && !/[?&]noglb/.test(location.search);
    if (!GLB) try { sculpt(root, rig, id); } catch (e) { console.warn('sculpt', id, e); }
    // normalisation : pieds au sol, centré, hauteur cible
    root.updateMatrixWorld(true); var bb = new T.Box3(); root.traverse(function (o) { if (o.isMesh && !o.userData.outline && !o.userData.nobb) bb.expandByObject(o); });
    var h = bb.max.y - bb.min.y, target = d.b === 'legend' || d.b === 'ultra' ? 1.25 : (d.draw ? [.62, .8, 1.02][d.st || 0] || .7 : .62 + stg * .14 + (has(f, 'big') ? .06 : 0));
    if (id === 60) target = .7; if (id === 999) target = 1.3;
    var k = target / Math.max(.2, h), cx = (bb.max.x + bb.min.x) / 2, cz = (bb.max.z + bb.min.z) / 2;
    var inner = new T.Group(); while (root.children.length) inner.add(root.children[0]); inner.scale.setScalar(k); inner.position.set(-cx * k, -bb.min.y * k + (rig.fly ? .12 : 0), -cz * k); root.add(inner);
    rig.root = inner; rig.h = target; rig.base = inner.position.clone(); rig.parts.forEach(function (p) { p.r0 = p.o.rotation.clone(); p.p0 = p.o.position.clone(); p.s0 = p.o.scale.clone(); });
    if (rig.body) { rig.b0 = rig.body.position.clone(); rig.bs0 = rig.body.scale.clone(); } if (rig.head) rig.h0 = rig.head.rotation.clone();
    rig.blinkT = 1 + Math.random() * 3; rig.blink = 0; if (!LITE) try { furShells(inner, rig); } catch (e) { console.warn('fur', e); } rig.furDone = 1; CUR = null; LITE = 0;
    root.userData.rig = rig; if (GLB) { if (window.MONGLB && MONGLB.HAS[id0]) rig.root.visible = false; glbSwap(root, rig, id0, shiny); } return root; // l'ancien modèle n'apparaît plus (même pas une seconde)
  }
  // modèle Blender : remplace le monstro dès qu'il est chargé
  function glbSwap(root, rig, id, shiny) { MONGLB.load(id, function (g) { if (!g) { rig.root.visible = true; return; } var m = MONGLB.make(id, g, shiny), o = m.obj, bb = m.bb, h = bb.max.y - bb.min.y, k = rig.h * (rig.fly ? .8 : .9) / Math.max(.1, h);
      o.scale.setScalar(k); o.position.set(-(bb.max.x + bb.min.x) / 2 * k, -bb.min.y * k, -(bb.max.z + bb.min.z) / 2 * k); var hold = new T.Group(); hold.add(o); root.add(hold); rig.root.visible = false; rig.gl = m; rig.glHold = hold;
      o.traverse(function (q) { if (q.isMesh && !q.userData.outline) [].concat(q.material).forEach(function (mt) { mt.userData.em0 = mt.emissive.clone(); mt.userData.ei0 = mt.emissiveIntensity; rig.mats.push(mt); }); });
      if (rig.onSculpt) try { rig.onSculpt(); } catch (e) { } }); }
  function skullTex() { if (TX.skull) return TX.skull; var c = cv(128), x = c.getContext('2d'); [-1, 1].forEach(function (s) { for (var p = 0; p < 8; p++) { x.fillStyle = ['#ff4fa8', '#ffd040', '#40c0ff', '#7ad850'][p % 4]; x.beginPath(); x.arc(64 + s * 30 + Math.cos(p * .785) * 18, 52 + Math.sin(p * .785) * 18, 6, 0, 7); x.fill(); } }); x.fillStyle = '#1a0f24'; x.beginPath(); x.moveTo(64, 70); x.lineTo(58, 82); x.lineTo(70, 82); x.fill(); x.fillStyle = '#ff4fa8'; x.beginPath(); x.arc(64, 16, 9, 0, 7); x.fill(); x.strokeStyle = '#1a0f24'; x.lineWidth = 3; x.beginPath(); x.moveTo(40, 96); x.quadraticCurveTo(64, 108, 88, 96); x.stroke(); for (var t = -3; t <= 3; t++) { x.beginPath(); x.moveTo(64 + t * 7, 96 + (3 - Math.abs(t))); x.lineTo(64 + t * 7, 106 + (3 - Math.abs(t))); x.stroke(); } return (TX.skull = tex(c)); }

  // ================================================================== ANIMATION
  // ex = excitation (0 au repos, jusqu'à ~1,5 pendant une attaque) ; act = 'atk' / 'hit' / null
  function animGL(rig, t, dt, ex, act) { var m = rig.gl, A = m.act; if (A.attack) { if ((ex > .35 || act === 'atk') && !m.atk) { m.atk = 1; A.attack.reset().setEffectiveWeight(1).fadeIn(.12).play(); A.idle.fadeOut(.15); }
      else if (m.atk && !A.attack.isRunning()) { m.atk = 0; A.idle.reset().fadeIn(.25).play(); } }
    if (A.idle) A.idle.timeScale = 1 + ex * .8; m.mixer.update(Math.min(.1, dt || .016)); if (rig.fly) rig.glHold.position.y = .1 + Math.sin(t * 1.6) * .05; }
  function anim(rig, t, dt, ex, act) { if (rig.gl) return animGL(rig, t, dt, ex || 0, act); ex = ex || 0; var sp = 1 + ex * 1.6, tt = t, br = Math.sin(tt * 2.3);
    // petit geste de temps en temps (il se secoue / rebondit), comme un vrai animal qui attend
    var FG = rig.fg || (rig.fg = { t: 3 + Math.random() * 5, u: -1 }); FG.t -= dt; if (FG.t < 0 && FG.u < 0 && ex < .2) { FG.u = 0; FG.t = 5 + Math.random() * 6; } var fv = 0; if (FG.u >= 0) { FG.u += dt / .75; if (FG.u >= 1) FG.u = -1; else fv = Math.sin(FG.u * Math.PI * 2) * (1 - FG.u); }
    var gust = 1 + .45 * Math.sin(tt * .37) * Math.sin(tt * .23 + 1);
    if (rig.body) { rig.body.position.y = rig.b0.y + br * .014 + Math.max(0, fv) * .035 + (rig.hop ? Math.max(0, Math.sin(tt * 3.4)) * .06 * rig.hop : 0); rig.body.scale.set(rig.bs0.x * (1 - br * .014 - fv * .035), rig.bs0.y * (1 + br * .024 + fv * .07), rig.bs0.z * (1 - br * .014 - fv * .035)); rig.body.rotation.z = Math.sin(tt * 1.15) * .03 + fv * .05; rig.body.rotation.y = Math.sin(tt * .6) * .045; }
    if (rig.fly) rig.root.position.y = rig.base.y + (Math.sin(tt * 1.9) * .06 + .05) * rig.fly;
    if (rig.head && rig.h0) { var LK = rig.lk || (rig.lk = { y: Math.sin(tt * .43) * .22, x: 0, ty: 0, tx: 0, t: 1 + Math.random() * 2 }); LK.t -= dt; if (LK.t < 0) { LK.t = 1.1 + Math.random() * 3.2; var bigL = Math.random() < .3; LK.ty = (Math.random() - .5) * (bigL ? .95 : .4); LK.tx = (Math.random() - .5) * .22; } var kk = 1 - Math.exp(-dt * (ex > .3 ? 9 : 4.5)); LK.y += ((ex > .3 ? 0 : LK.ty) - LK.y) * kk; LK.x += (LK.tx - LK.x) * kk;
      rig.head.rotation.set(rig.h0.x + Math.sin(tt * 2.3 - .6) * .04 - ex * .12 + LK.x - fv * .08, rig.h0.y + LK.y + Math.sin(tt * 1.7) * .03, rig.h0.z + Math.sin(tt * 1.15 - .7) * .06 - LK.y * .18 + fv * .12); }
    for (var i = 0; i < rig.parts.length; i++) { var p = rig.parts[i], o = p.o, r = p.r0, s = p.s, ph = p.i * .7;
      switch (p.k) {
        case 'arm': if (p.x.scratch) { o.rotation.set(r.x + Math.sin(tt * 6) * .08, r.y, r.z + Math.sin(tt * 6) * .1); break; } if (p.x.shy) { o.rotation.set(r.x + Math.sin(tt * 2.3) * .06, r.y, r.z + Math.sin(tt * 1.3 + s) * .04); break; } if (p.x.hold) { o.rotation.set(r.x + Math.sin(tt * 2.3) * .05, r.y, r.z); break; }
          o.rotation.set(r.x + Math.sin(tt * 1.9 * sp + s) * .18 - ex * 1.2, r.y, r.z + s * (Math.sin(tt * 2.3 + s * .5) * .12 + ex * .25)); break;
        case 'leg': o.rotation.set(r.x + Math.sin(tt * 2.3 + p.i) * .04 * (1 + ex * 3), r.y, r.z); break;
        case 'tail': case 'ant': case 'tent': var a1 = (p.k === 'tent' ? .3 : p.k === 'ant' ? .18 : .32) * gust * (1 + fv * .8); o.rotation.set(r.x + (p.k === 'tail' && p.i ? -.28 : 0) + Math.sin(tt * 1.8 * sp - ph) * a1 * .35, r.y + Math.sin(tt * 2.6 * sp - ph) * a1, r.z + Math.sin(tt * 2.1 * sp - ph + 1) * a1 * .5); break;
        case 'coil': o.rotation.set(r.x + Math.sin(tt * 1.6 * sp - ph) * .07, r.y + Math.sin(tt * 1.1 * sp - ph) * .12, r.z + Math.sin(tt * 1.3 - ph) * .05); break;
        case 'seg': o.position.set(p.p0.x + Math.sin(tt * 3 - p.i * .9) * .03, p.p0.y + Math.max(0, Math.sin(tt * 3 - p.i * .9)) * .04, p.p0.z); break;
        case 'wing': var fq = p.x.fq || (p.x.kind === 'fairy' || p.x.kind === 'monarch' ? 3.2 : p.x.kind === 'bat' ? 2.4 : 5); var am = rig.fly ? .55 : .25; o.rotation.set(r.x, r.y + s * (Math.sin(tt * fq * sp) * am + ex * .3), r.z + s * Math.sin(tt * fq * sp) * am * .5); break;
        case 'ear': var tw = Math.max(0, Math.sin(tt * .9 + s * 2) - .92) * 6; o.rotation.set(r.x + Math.sin(tt * 2.3 - .9) * .04 + (p.x.long ? Math.sin(tt * 1.6 + s) * .12 : 0), r.y, r.z + s * (Math.sin(tt * 1.7 + s) * .06 + tw * .25)); break;
        case 'jaw': o.rotation.set(r.x + Math.max(0, Math.sin(tt * .8)) * .05 + ex * .45, r.y, r.z); break;
        case 'gill': o.rotation.set(r.x, r.y, r.z + s * Math.sin(tt * 3 + p.i) * .15); break;
        case 'tailfan': o.rotation.set(r.x + Math.sin(tt * 2.3) * .08, r.y + Math.sin(tt * 1.5) * .2, r.z); break;
        case 'tailfin': o.rotation.set(r.x, r.y + Math.sin(tt * 4 * sp) * .45, r.z); break;
        case 'fin': o.rotation.set(r.x + Math.sin(tt * 4 + s) * .3, r.y, r.z); break;
        case 'flame': var fk = 1 + Math.sin(tt * 13 + p.i) * .1 + Math.sin(tt * 7.3) * .08; o.scale.set(p.s0.x * (2 - fk), p.s0.y * fk * (1 + ex * .3), p.s0.z * (2 - fk)); break;
        case 'spin': o.rotation.z += dt * .8 * s * sp; break;
        case 'cap': o.scale.set(p.s0.x * (1 + br * .02), p.s0.y * (1 - br * .03), p.s0.z * (1 + br * .02)); break;
        case 'skirt': o.rotation.y += dt * .4; break;
        case 'cape': o.rotation.set(r.x + .1 + Math.sin(tt * 2.1) * .1, r.y, r.z); break;
        case 'blink': o.scale.setScalar(p.s0.x * (Math.sin(tt * 6) > .3 ? 1.2 : .9)); break;
        case 'glitch': o.position.set(p.p0.x + (Math.random() < .05 ? (Math.random() - .5) * .08 : 0), p.p0.y + Math.sin(tt * 3 + p.i) * .02, p.p0.z); o.rotation.y += dt * (1 + p.i % 3); break;
      } }
    // clignement + bouche ouverte quand il attaque
    rig.blinkT -= dt; if (rig.blinkT < 0) { rig.blink = .15; rig.blinkT = 2 + Math.random() * 3.5; if (Math.random() < .2) rig.blinkT = .25; }
    var shut = false; if (rig.blink > 0) { rig.blink -= dt; shut = true; }
    rig.eyes.forEach(function (e) { var tx = (shut || e.userData.fixShut) ? e.userData.shut : e.userData.open; if (e.material.map !== tx) { e.material.map = tx; e.material.needsUpdate = true; } });
    var op = ex > .35 || act === 'atk'; rig.mouths.forEach(function (m) { var tx = op ? m.userData.openT : m.userData.closedT; if (m.material.map !== tx) { m.material.map = tx; m.material.needsUpdate = true; } });
  }
  // lueur (attaque, soin…) et transparence
  function glow(rig, v, col) { var C2 = new T.Color(col || 0xffffff); rig.mats.forEach(function (m) { if (m.userData.decal) return; if (!m.emissive) return; if (v > .01) { m.emissive.copy(C2); m.emissiveIntensity = v; } else { m.emissive.copy(m.userData.em0); m.emissiveIntensity = m.userData.ei0; } }); }
  function opacity(g, rig, v) { rig.mats.forEach(function (m) { m.transparent = v < .99 || !!m.userData.decal; m.opacity = v; }); g.traverse(function (o) { if (o.userData.outline) o.visible = v > .98 && !(o.parent && o.parent.userData.fusedOff); }); }
  // cadrage : vraie taille du monstro (ailes, queue, perchoir, vol, animations) pour que rien ne soit coupé
  var BV = new T.Vector3();
  function realBox(g) { var bb = new T.Box3(); g.updateMatrixWorld(true); var PI = new T.Matrix4(); if (g.parent) PI.copy(g.parent.matrixWorld).invert(); var MM = new T.Matrix4(); g.traverse(function (o) { if (!o.isMesh || o.userData.outline || o.userData.fshell || o.userData.fusedOff) return; for (var p = o; p; p = p.parent) if (!p.visible) return; var pos = o.geometry.attributes.position; if (!pos) return; MM.multiplyMatrices(PI, o.matrixWorld); var st = Math.max(1, Math.floor(pos.count / 900)); for (var i = 0; i < pos.count; i += st) { BV.fromBufferAttribute(pos, i); if (o.isSkinnedMesh) o.boneTransform(i, BV); BV.applyMatrix4(MM); bb.expandByPoint(BV); } }); return bb; }
  function animBox(g, rig, keep) { var ry = g.rotation.y, py = g.position.y; if (!keep) g.rotation.y = 0; var bb = new T.Box3();
    for (var k = 0; k < 6; k++) { var ex = k === 4 || k === 5 ? 1.2 : 0; anim(rig, k * .61, .05, ex, ex ? 'atk' : null); if (rig.gl) rig.gl.mixer.update(.12); bb.union(realBox(g)); }
    if (rig.gl) { var A = rig.gl.act; rig.gl.atk = 0; if (A.attack) A.attack.stop(); if (A.idle) A.idle.reset().play(); }
    g.rotation.y = ry; g.position.y = py; if (!isFinite(bb.min.y)) bb.set(new T.Vector3(-rig.h * .5, 0, -rig.h * .5), new T.Vector3(rig.h * .5, rig.h, rig.h * .5));
    var R = 0; [bb.min.x, bb.max.x].forEach(function (x) { [bb.min.z, bb.max.z].forEach(function (z) { R = Math.max(R, Math.hypot(x, z)); }); }); return { y0: bb.min.y, y1: bb.max.y, x: Math.max(-bb.min.x, bb.max.x), R: R, bb: bb }; }
  // place la caméra des photos pour que tout le monstro rentre (marge comprise, même s'il tourne)
  function fitCam(cam, g, rig, spin) { var F = rig.fb = animBox(g, rig, !spin), tn = Math.tan(cam.fov * Math.PI / 360), hy = (F.y1 - F.y0) / 2 * 1.1, hx = (spin ? F.R : F.x) * 1.1, cy = (F.y0 + F.y1) / 2, d = Math.max(hy, hx) / tn + (spin ? F.R : (F.bb.max.z)) ;
    cam.position.set(0, cy + d * .06, d); cam.lookAt(0, cy, 0); cam.near = Math.max(.02, d - F.R * 2 - 1); cam.far = d + F.R * 2 + 5; cam.updateProjectionMatrix(); return F; }
  // photo du monstro (menus, Monstrodex) : rendu 3D sur fond transparent
  var PIC = {};
  function pic(R3, id, back, shiny, sz, sil) { var key = id + '|' + (back ? 1 : 0) + '|' + (shiny ? 1 : 0) + '|' + (sz || 256) + '|' + (sil || ''); if (PIC[key]) return PIC[key];
    var w = sz || 256, h = w, sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 50);
    sc.add(new T.HemisphereLight(0xffffff, 0x9090b0, .85)); var dl = new T.DirectionalLight(0xffffff, .95); dl.position.set(2, 4, 5); sc.add(dl);
    var g = build(id, shiny), rig = g.userData.rig; anim(rig, .6, 0, 0); g.rotation.y = back ? Math.PI + .5 : -.45; sc.add(g);
    var c = cv(w, h);
    function draw() { fitCam(cam, g, rig, false); anim(rig, .6, 0, 0); if (sil) { var blk = new T.MeshBasicMaterial({ color: 0x05010a }), eyeM = new T.MeshBasicMaterial({ color: 0xffffff, map: eyeTex('glow', sil, false), transparent: true, alphaTest: .2, depthTest: false }); g.traverse(function (o) { if (!o.isMesh || o.userData.outline || o.userData.fusedOff || o.userData.fshell) return; if (rig.eyes.indexOf(o) >= 0) { if (o.material !== eyeM) { o.material = eyeM; o.renderOrder = 5; o.scale.multiplyScalar(1.02); } } else if (o.material && o.material.userData && o.material.userData.decal) o.visible = false; else if (o.isSkinnedMesh) { var bm = blk.clone(); bm.skinning = true; o.material = bm; } else o.material = blk; }); g.traverse(function (o) { if (o.userData.fshell) o.visible = false; }); }
      var rt = new T.WebGLRenderTarget(w, h), oc = R3.getClearColor(new T.Color()), oa = R3.getClearAlpha(); g.updateMatrixWorld(true); R3.setClearColor(0x000000, 0); R3.setRenderTarget(rt); R3.clear(); R3.render(sc, cam); R3.setRenderTarget(null); R3.setClearColor(oc, oa);
      var px = new Uint8Array(w * h * 4); R3.readRenderTargetPixels(rt, 0, 0, w, h, px); rt.dispose();
      var x = c.getContext('2d'), im = x.createImageData(w, h);
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var s0 = ((h - 1 - yy) * w + xx) * 4, d0 = (yy * w + xx) * 4; for (var k = 0; k < 3; k++) { var v = px[s0 + k] / 255; im.data[d0 + k] = Math.round(255 * (v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055)); } im.data[d0 + 3] = px[s0 + 3]; }
      x.putImageData(im, 0, 0); c.ver = (c.ver || 0) + 1; }
    var hasG = !/[?&]noglb/.test(location.search) && window.MONGLB && MONGLB.HAS[id]; // modèle Blender attendu : on n'affiche jamais l'ancien modèle (ex. vieux Champiroi), la photo arrive avec le vrai
    if (!hasG || rig.gl) draw(); rig.onSculpt = function () { try { if (!hasG || rig.gl) draw(); } catch (e) { } };
    return (PIC[key] = c); }
  var LIVE = null; // monstro animé pour les fiches (résumé, Monstrodex) : une seule scène réutilisée, rendue à chaque image
  var LIVEC = {};
  function live(R3, id, shiny, sz, t) { sz = sz || 256;
    var lk = id + '|' + (shiny ? 1 : 0); if (LIVE && LIVE.key !== lk && LIVEC[lk]) LIVE = LIVEC[lk];
    if (!LIVE || LIVE.key !== lk) { if (LIVE && !LIVEC[LIVE.key]) { LIVE.rt.dispose(); } var nk = Object.keys(LIVEC); if (nk.length > 3) { LIVEC[nk[0]].rt.dispose(); delete LIVEC[nk[0]]; } var sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 50); sc.add(new T.HemisphereLight(0xffffff, 0x9090b0, .85)); var dl = new T.DirectionalLight(0xffffff, .95); dl.position.set(2, 4, 5); sc.add(dl);
      var g = build(id, shiny), rig = g.userData.rig; sc.add(g); var hh = rig.h; fitCam(cam, g, rig, true); rig.onSculpt = function () { try { fitCam(cam, g, rig, true); } catch (e) { } };
      // légendaires : halo qui respire, anneau de runes et étincelles qui tournent autour
      var LGC = { 56: 0xffd840, 57: 0x90e8ff, 58: 0xff2848, 59: 0xffa8f0, 60: 0xc890ff, 103: 0x90ff50, 87: 0x40d8ff, 90: 0xffb050, 93: 0x40ffb0 }[id], aur = null;
      if (LGC) { aur = new T.Group(); var gc = cv(128, 128), gx = gc.getContext('2d'), col = new T.Color(LGC), cs = 'rgba(' + (col.r * 255 | 0) + ',' + (col.g * 255 | 0) + ',' + (col.b * 255 | 0) + ',';
        var rg = gx.createRadialGradient(64, 64, 4, 64, 64, 64); rg.addColorStop(0, cs + '.75)'); rg.addColorStop(.45, cs + '.28)'); rg.addColorStop(1, cs + '0)'); gx.fillStyle = rg; gx.fillRect(0, 0, 128, 128);
        var halo = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(gc), depthWrite: false, transparent: true })); halo.scale.setScalar(hh * 2.4); halo.position.set(0, hh * .5, -hh * .6); aur.add(halo); aur.userData.halo = halo;
        var rc = cv(256, 256), rx = rc.getContext('2d'); rx.translate(128, 128); rx.strokeStyle = cs + '.95)'; rx.lineWidth = 5; rx.beginPath(); rx.arc(0, 0, 112, 0, 7); rx.stroke(); rx.lineWidth = 2; rx.beginPath(); rx.arc(0, 0, 94, 0, 7); rx.stroke(); rx.fillStyle = cs + '.95)';
        for (var q = 0; q < 12; q++) { rx.save(); rx.rotate(q / 12 * 6.283); rx.fillRect(-4, -108, 8, 12); rx.beginPath(); rx.moveTo(0, -90); rx.lineTo(6, -80); rx.lineTo(0, -70); rx.lineTo(-6, -80); rx.fill(); rx.restore(); }
        var ring = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(rc), transparent: true, depthWrite: false, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.scale.setScalar(hh * 1.5); ring.position.y = .02; aur.add(ring); aur.userData.ring = ring;
        var N = 26, pg = new T.BufferGeometry(), pa = new Float32Array(N * 3); pg.setAttribute('position', new T.BufferAttribute(pa, 3)); var dots = new T.Points(pg, new T.PointsMaterial({ color: LGC, size: hh * .07, transparent: true, depthWrite: false })); aur.add(dots); aur.userData.dots = dots; sc.add(aur); }
      LIVE = { key: id + '|' + (shiny ? 1 : 0), sc: sc, cam: cam, g: g, rig: rig, rt: new T.WebGLRenderTarget(sz, sz), c: cv(sz, sz), px: new Uint8Array(sz * sz * 4), lt: t, sz: sz, t0: t, aur: aur, hh: hh, y0: g.position.y }; LIVEC[lk] = LIVE; }
    var L = LIVE, w = L.sz; var dtl = Math.min(.1, Math.max(0, t - L.lt)), lt0 = t - L.t0, ph = lt0 < 1.4 ? lt0 / 1.4 : ((lt0 - 1.4) % 4.5) / 1.3, exl = ph < 1 ? Math.sin(ph * Math.PI) : 0; anim(L.rig, t, dtl, exl, exl > .4 ? 'atk' : null); L.g.position.y = L.y0 + Math.abs(Math.sin(Math.min(1, ph) * Math.PI * 2)) * exl * L.hh * .08;
    if (L.aur) L.aur.visible = !window.MONLIVE_NOAURA;
    if (L.aur) { var A = L.aur.userData; A.halo.material.opacity = .7 + Math.sin(t * 2.4) * .2 + exl * .3; A.halo.scale.setScalar(L.hh * (2.3 + Math.sin(t * 2.4) * .12 + exl * .3)); A.ring.rotation.z = t * .5; var dp = A.dots.geometry.attributes.position; for (var di = 0; di < dp.count; di++) { var an = di / dp.count * 6.283 + t * (.6 + (di % 3) * .25), rr = L.hh * (.55 + (di % 4) * .08); dp.setXYZ(di, Math.cos(an) * rr, L.hh * (((di * .37 + t * .25) % 1) * 1.1), Math.sin(an) * rr); } dp.needsUpdate = true; } L.lt = t; var RT = window.MONROT || (window.MONROT = { r: 0, v: 0, iv: 0, t: 0 });
    RT.r += (RT.v * 2.6 + RT.iv) * dtl; RT.iv *= Math.pow(.04, dtl); var busy = RT.v || Math.abs(RT.iv) > .05 || performance.now() - RT.t < 1800; L.sw = (L.sw || 0) + ((busy ? 0 : 1) - (L.sw || 0)) * Math.min(1, dtl * 2); RT.live = performance.now();
    L.g.rotation.y = -.45 + RT.r + Math.sin(t * .6) * .35 * L.sw;
    var oc = R3.getClearColor(new T.Color()), oa = R3.getClearAlpha(); R3.setClearColor(0x000000, 0); R3.setRenderTarget(L.rt); R3.clear(); R3.render(L.sc, L.cam); R3.setRenderTarget(null); R3.setClearColor(oc, oa);
    try { var hb = L.rig.head || (L.rig.H && L.rig.H.parent) || null; if (hb) { var hp = new T.Vector3(); (L.rig.H || hb).getWorldPosition(hp); hp.project(L.cam); live.eye = [(hp.x + 1) / 2, (1 - hp.y) / 2]; } else live.eye = null; } catch (e) { live.eye = null; }
    R3.readRenderTargetPixels(L.rt, 0, 0, w, w, L.px); var x = L.c.getContext('2d'), im = x.createImageData(w, w), px = L.px, d = im.data;
    if (!GAM) { GAM = new Uint8Array(256); for (var i = 0; i < 256; i++) { var v = i / 255; GAM[i] = Math.round(255 * (v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055)); } }
    for (var yy = 0; yy < w; yy++) { var r0 = (w - 1 - yy) * w * 4, r1 = yy * w * 4; for (var xx = 0; xx < w * 4; xx += 4) { d[r1 + xx] = GAM[px[r0 + xx]]; d[r1 + xx + 1] = GAM[px[r0 + xx + 1]]; d[r1 + xx + 2] = GAM[px[r0 + xx + 2]]; d[r1 + xx + 3] = px[r0 + xx + 3]; } }
    x.putImageData(im, 0, 0); return L.c; }
  var GAM = null;
  return { build: build, anim: anim, glow: glow, opacity: opacity, pic: pic, live: live, animBox: animBox };
})();
