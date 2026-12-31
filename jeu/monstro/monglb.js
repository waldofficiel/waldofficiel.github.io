// MONGLB : monstros modelés dans Blender (.glb à os + animations) affichés en cartoon (dégradé toon + liseré + contour noir)
(function () {
  var T = THREE, CACHE = {}, WAIT = {}, LD = null, BASE = (window.MM_MODELS || 'monstro/models/');
  function grad() { if (grad.t) return grad.t; var d = new Uint8Array([70, 70, 70, 255, 140, 135, 150, 255, 205, 200, 210, 255, 255, 255, 255, 255]), t = new T.DataTexture(d, 4, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return (grad.t = t); }
  function rim(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <output_fragment>', 'float rimK=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);outgoingLight+=vec3(1.,.92,1.)*rimK*.35;float sssA=dot(diffuseColor.rgb,vec3(.3,.59,.11));float sssS=clamp(dot(outgoingLight,vec3(.3,.59,.11))/max(sssA,.001),0.,1.);outgoingLight+=diffuseColor.rgb*vec3(.95,.38,.3)*sssS*(1.-sssS)*.5;\n#include <output_fragment>'); }
  function eyeTex(iris, pupil, round) { var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d');
    x.fillStyle = '#fff6d8'; x.fillRect(0, 0, 128, 128); var g = x.createRadialGradient(64, 64, 4, 64, 64, 46); g.addColorStop(0, '#fff2a0'); g.addColorStop(.45, iris); g.addColorStop(1, '#300008');
    x.fillStyle = g; x.beginPath(); x.ellipse(64, 64, 38, 44, 0, 0, 7); x.fill(); x.fillStyle = '#080006'; x.beginPath(); if (round) x.arc(64, 66, round > 1 ? round : 17, 0, 7); else x.ellipse(64, 64, pupil || 7, 32, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(50, 44, round ? 13 : 10, round ? 11 : 8, -.4, 0, 7); x.fill(); x.beginPath(); x.arc(78, 82, 4, 0, 7); x.fill();
    x.strokeStyle = '#100010'; x.lineWidth = 10; x.beginPath(); x.ellipse(64, 64, 60, 62, 0, 0, 7); x.stroke(); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  var GLV = (function () { var cs = document.currentScript, m = cs && /[?&]v=(\d+)/.exec(cs.src); return m ? '?v=' + m[1] : ''; })();
  var SPEC = { 71: { iris: '#ffb020', round: 1 }, 73: { iris: '#2a1a10', round: 1 }, // réglages par monstro : couleur des yeux, lueurs
    8: { iris: '#6ab030', round: 1 }, 41: { iris: '#3a2a20', round: 1, glow: { orb: ['#ffb030', 1.4], spore: ['#f8e070', .9], star: ['#ffe070', 1] } },
    58: { iris: '#ff2030', glow: { core: ['#ff3020', 1.6] } }, 1: { iris: '#7a4210', round: 1, glow: { flame: ['#ff8020', .9] } }, 2: { iris: '#7a4210', round: 1, glow: { flame: ['#ff8020', .9] } }, 3: { iris: '#5a3010', round: 1, glow: { flame: ['#ff8020', .9] } }, 39: { iris: '#ffb020', round: 1, glow: { flame: ['#ff8020', .9] } }, 72: { iris: '#2a1a10', round: 1 }, 42: { iris: '#ffa020', round: 1, glow: { flame: ['#ff8020', .9] } }, 43: { iris: '#ff8020', round: 1, glow: { flame: ['#ff6010', .9] } }, 74: { iris: '#3a7aff', round: 1, glow: { glow: ['#fff060', 1.3], tip: ['#fff060', 1] } }, 44: { iris: '#3a8ae8', round: 1, glow: { glow: ['#80ffe0', 1.2] } }, 45: { iris: '#3a8ae8', round: 1, glow: { glow: ['#80ffe0', 1.2] } }, 68: { iris: '#2a1a14', round: 1 }, 46: { iris: '#ffc030', round: 1, glow: { glow: ['#ffd040', .8] } }, 47: { iris: '#5a2a8a', round: 1, glow: { glow: ['#80ffe0', 1] } }, 48: { iris: '#ffc830', round: 1, glow: { glow: ['#c0e0ff', 1] } }, 84: { iris: '#e0c020', round: 1 }, 52: { iris: '#ffa020', round: 1, glow: { flame: ['#ff8020', .9] } }, 55: { iris: '#4a90ff', round: 1, glow: { spark: ['#ffe040', .8] } }, 66: { iris: '#3a2410', round: 1 }, 67: { iris: '#3a2410', round: 1 }, 19: { iris: '#6a3a18', round: 1, glow: { bolt: ['#ffd020', .7] } }, 56: { iris: '#40e0ff' }, 57: { iris: '#40c8ff' }, 59: { iris: '#b070ff' }, 60: { iris: '#ffd040', round: 1, glow: { light: ['#fff0b0', 1.2], crys: ['#a0e0ff', .7], eyeC: ['#ffe060', 1.5] } }, 75: { iris: '#ffb020', round: 1 }, 69: { iris: '#2a1a14', round: 1 }, 70: { iris: '#2a90ff', round: 1 } };
  // monstros contaminés : réglages du vrai monstro, mais yeux verts qui brillent et lueurs vertes
  Object.keys(window.CONT || {}).map(function (k) { return [+k, CONT[k]]; }).forEach(function (q) { var o = Object.assign({}, SPEC[q[1]] || { round: 1 }); o.iris = '#8cff30'; o.eg = 1;
    if (o.glow) { var g = {}; Object.keys(o.glow).forEach(function (k) { g[k] = ['#70ff30', o.glow[k][1]]; }); o.glow = g; } SPEC[q[0]] = o; });
  function prep(id, gl, shiny) { var sp = SPEC[id] || { iris: '#7a4a20', round: 1 }, scene = gl.scene, meshes = [];
    scene.traverse(function (o) { if (o.isMesh) meshes.push(o); });
    meshes.forEach(function (o) { var geo = o.geometry, mats = Array.isArray(o.material) ? o.material : [o.material], hasCol = !!geo.attributes.color;
      var nm = mats.map(function (m) { var n = m.name || '', isEye = /^eye/.test(n), gl2 = sp.glow && sp.glow[n];
        var t = new T.MeshToonMaterial({ color: 0xffffff, vertexColors: hasCol && !isEye, gradientMap: grad(), skinning: !!o.isSkinnedMesh, side: /memb/.test(n) ? T.DoubleSide : T.FrontSide });
        if (isEye || /^(lid|brow|mouth|smile|nose|cheek|pupil)/.test(n)) { t.polygonOffset = true; t.polygonOffsetFactor = -3; t.polygonOffsetUnits = -24; } // les yeux restent devant la peau même quand la tête bouge
        if (isEye) { t.map = eyeTex(sp.iris || '#ff2030', sp.pupil, sp.round); t.emissive = new T.Color(0x000000); t.color.set(0xffffff); t.vertexColors = false; }
        if (gl2) { t.emissive = new T.Color(gl2[0]); t.emissiveIntensity = gl2[1]; }
        if (sp.eg && /^brow/.test(n)) { t.vertexColors = false; t.color.set('#1a0c22'); }
        if (sp.eg && /^horn/.test(n)) { t.vertexColors = false; t.color.set('#3a2048'); t.emissive = new T.Color('#2a0840'); t.emissiveIntensity = .3; }
        if (/^toxg/.test(n)) { t.emissive = new T.Color('#50ff10'); t.emissiveIntensity = 1.1; t.vertexColors = false; t.color.set('#a8ff60'); }
        if (isEye && sp.eg) { t.emissive = new T.Color(0xffffff); t.emissiveMap = t.map; t.emissiveIntensity = .55; }
        t.onBeforeCompile = shiny && t.vertexColors ? function (sh) { rim(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'vec3 hc=vColor;float hA=2.2;vec3 hk=vec3(.57735);hc=hc*cos(hA)+cross(hk,hc)*sin(hA)+hk*dot(hk,hc)*(1.-cos(hA));diffuseColor.rgb*=max(hc,0.);'); } : rim; t.userData.mm = n; return t; });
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
    LD.load(BASE + id + '.glb' + GLV, function (g) { CACHE[id] = g; var L = WAIT[id]; delete WAIT[id]; L.forEach(function (f) { f(g); }); }, null, function () { var L = WAIT[id]; delete WAIT[id]; L.forEach(function (f) { f(null); }); }); }
  // instance prête à jouer : { obj, mixer, act: {idle, attack}, h }
  function make(id, gl, shiny) { var sc = T.SkeletonUtils ? T.SkeletonUtils.clone(gl.scene) : gl.scene.clone(true); prep(id, { scene: sc }, shiny); var mx = new T.AnimationMixer(sc), A = {};
    gl.animations.forEach(function (a) { A[a.name] = mx.clipAction(a); }); if (A.idle) A.idle.play(); if (A.attack) { A.attack.setLoop(T.LoopOnce); A.attack.clampWhenFinished = false; }
    var bb = new T.Box3().setFromObject(sc); return { obj: sc, mixer: mx, act: A, bb: bb }; }
  window.MONGLB = { load: load, make: make, prep: prep, HAS: {94: 1, 95: 1, 96: 1, 97: 1, 98: 1, 99: 1, 100: 1, 101: 1, 102: 1, 103: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 24: 1, 25: 1, 26: 1, 27: 1, 28: 1, 29: 1, 30: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 39: 1, 40: 1, 41: 1, 42: 1, 43: 1, 44: 1, 45: 1, 46: 1, 47: 1, 48: 1, 49: 1, 50: 1, 51: 1, 52: 1, 53: 1, 54: 1, 55: 1, 56: 1, 57: 1, 58: 1, 59: 1, 60: 1, 61: 1, 62: 1, 63: 1, 64: 1, 65: 1, 66: 1, 67: 1, 68: 1, 69: 1, 70: 1, 71: 1, 72: 1, 73: 1, 74: 1, 75: 1, 76: 1, 77: 1, 78: 1, 79: 1, 80: 1, 81: 1, 82: 1, 83: 1, 84: 1, 85: 1, 86: 1, 87: 1, 88: 1, 89: 1, 90: 1, 91: 1, 92: 1, 93: 1} };
})();
