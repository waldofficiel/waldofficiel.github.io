// MONGLB : monstros modelés dans Blender (.glb à os + animations) affichés en cartoon (dégradé toon + liseré + contour noir)
(function () {
  var T = THREE, CACHE = {}, WAIT = {}, LD = null, BASE = (window.MM_MODELS || 'monstro/models/');
  function grad() { if (grad.t) return grad.t; var d = new Uint8Array([70, 70, 70, 255, 140, 135, 150, 255, 205, 200, 210, 255, 255, 255, 255, 255]), t = new T.DataTexture(d, 4, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return (grad.t = t); }
  function rim(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <output_fragment>', 'float rimK=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);outgoingLight+=vec3(1.,.92,1.)*rimK*.35;\n#include <output_fragment>'); }
  function eyeTex(iris, pupil) { var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d');
    x.fillStyle = '#fff6d8'; x.fillRect(0, 0, 128, 128); var g = x.createRadialGradient(64, 64, 4, 64, 64, 46); g.addColorStop(0, '#fff2a0'); g.addColorStop(.45, iris); g.addColorStop(1, '#300008');
    x.fillStyle = g; x.beginPath(); x.ellipse(64, 64, 38, 44, 0, 0, 7); x.fill(); x.fillStyle = '#080006'; x.beginPath(); x.ellipse(64, 64, pupil || 7, 32, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(50, 44, 10, 8, -.4, 0, 7); x.fill(); x.beginPath(); x.arc(78, 82, 4, 0, 7); x.fill();
    x.strokeStyle = '#100010'; x.lineWidth = 10; x.beginPath(); x.ellipse(64, 64, 60, 62, 0, 0, 7); x.stroke(); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  var SPEC = { // réglages par monstro : couleur des yeux, lueurs
    58: { iris: '#ff2030', glow: { core: ['#ff3020', 1.6] } }, 56: { iris: '#40e0ff' }, 57: { iris: '#40c8ff' }, 59: { iris: '#b070ff' }, 60: { iris: '#ffd040' }, 75: { iris: '#80ff40' } };
  function prep(id, gl) { var sp = SPEC[id] || {}, scene = gl.scene, meshes = [];
    scene.traverse(function (o) { if (o.isMesh) meshes.push(o); });
    meshes.forEach(function (o) { var geo = o.geometry, mats = Array.isArray(o.material) ? o.material : [o.material], hasCol = !!geo.attributes.color;
      var nm = mats.map(function (m) { var n = m.name || '', isEye = /^eye/.test(n), gl2 = sp.glow && sp.glow[n];
        var t = new T.MeshToonMaterial({ color: 0xffffff, vertexColors: hasCol && !isEye, gradientMap: grad(), skinning: !!o.isSkinnedMesh, side: /memb/.test(n) ? T.DoubleSide : T.FrontSide });
        if (isEye) { t.map = eyeTex(sp.iris || '#ff2030'); t.emissive = new T.Color(0x000000); t.color.set(0xffffff); t.vertexColors = false; }
        if (gl2) { t.emissive = new T.Color(gl2[0]); t.emissiveIntensity = gl2[1]; }
        t.onBeforeCompile = rim; t.userData.mm = n; return t; });
      // UV des yeux (projection de face)
      mats.forEach(function (m, i) { if (!/^eye/.test(m.name || '')) return; var gp = geo.groups.length ? geo.groups.filter(function (q) { return q.materialIndex === i; })[0] : { start: 0, count: geo.index ? geo.index.count : geo.attributes.position.count }; if (!gp) return;
        if (!geo.attributes.uv) geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
        var ix = geo.index || { getX: function (k) { return k; } }, P = geo.attributes.position, U = geo.attributes.uv, vs = {}, mn = [1e9, 1e9], mx = [-1e9, -1e9]; for (var k = gp.start; k < gp.start + gp.count; k++) vs[ix.getX(k)] = 1;
        var keys = Object.keys(vs).map(Number), cx = 0; keys.forEach(function (v) { cx += P.getX(v); }); cx /= keys.length;
        keys.forEach(function (v) { var a = P.getX(v), b = P.getY(v); mn[0] = Math.min(mn[0], a); mx[0] = Math.max(mx[0], a); mn[1] = Math.min(mn[1], b); mx[1] = Math.max(mx[1], b); });
        keys.forEach(function (v) { U.setXY(v, (P.getX(v) - mn[0]) / (mx[0] - mn[0] + 1e-6), (P.getY(v) - mn[1]) / (mx[1] - mn[1] + 1e-6)); }); U.needsUpdate = true; });
      o.material = Array.isArray(o.material) ? nm : nm[0]; o.castShadow = true; o.frustumCulled = false;
      if (mats.every(function (m) { return /^fea/.test(m.name || ''); })) return;
      // contour noir : coque inversée (suit les os)
      var om = new T.MeshBasicMaterial({ color: 0x0a0410, side: T.BackSide, skinning: !!o.isSkinnedMesh }); om.onBeforeCompile = function (sh) { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=normalize(normal)*' + (/^fea/.test(mats[0].name || '') ? .005 : (o.userData.ow || .012)).toFixed(4) + ';'); };
      var ol = o.isSkinnedMesh ? new T.SkinnedMesh(geo, om) : new T.Mesh(geo, om); if (o.isSkinnedMesh) { ol.bind(o.skeleton, o.bindMatrix); ol.bindMode = o.bindMode; } ol.userData.outline = 1; ol.frustumCulled = false; o.parent.add(ol); ol.position.copy(o.position); ol.quaternion.copy(o.quaternion); ol.scale.copy(o.scale); });
    return scene; }
  function load(id, cb) { if (CACHE[id]) return cb(CACHE[id]); (WAIT[id] = WAIT[id] || []).push(cb); if (WAIT[id].length > 1) return; LD = LD || new T.GLTFLoader();
    LD.load(BASE + id + '.glb', function (g) { CACHE[id] = g; var L = WAIT[id]; delete WAIT[id]; L.forEach(function (f) { f(g); }); }, null, function () { var L = WAIT[id]; delete WAIT[id]; L.forEach(function (f) { f(null); }); }); }
  // instance prête à jouer : { obj, mixer, act: {idle, attack}, h }
  function make(id, gl) { var sc = T.SkeletonUtils ? T.SkeletonUtils.clone(gl.scene) : gl.scene.clone(true); prep(id, { scene: sc }); var mx = new T.AnimationMixer(sc), A = {};
    gl.animations.forEach(function (a) { A[a.name] = mx.clipAction(a); }); if (A.idle) A.idle.play(); if (A.attack) { A.attack.setLoop(T.LoopOnce); A.attack.clampWhenFinished = false; }
    var bb = new T.Box3().setFromObject(sc); return { obj: sc, mixer: mx, act: A, bb: bb }; }
  window.MONGLB = { load: load, make: make, prep: prep, HAS: { 56: 1, 57: 1, 58: 1, 59: 1, 75: 1 } };
})();
