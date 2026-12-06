/* Wald Royal : objets du décor en VRAIS modèles 3D (CC0 : Quaternius, Kenney) au lieu de formes faites main.
   D3.load(THREE) lance le chargement. D3.make(clé, opts) renvoie TOUT DE SUITE un groupe : le modèle y est ajouté dès qu'il est chargé
   (posé au sol en y = 0, centré en x/z, à la bonne taille). opts.h / opts.l remplacent la hauteur / la longueur prévues.
   D3.has(clé) dit si la clé existe. Licences : models/deco/LICENSE.txt, models/trees, models/nature, models/loot. */
(function () {
  var T = null, TPL = {}, WAIT = {}, BUSY = {};
  var DEFS = {
    banc: { f: 'loot/Bench_1.glb', l: 1.9 },
    poubelle: { f: 'trashcan.glb', h: .95 },
    tonneau: { f: 'deco/q_Barrel.glb', h: 1.05 },
    baril: { f: 'deco/q_Barrel.glb', h: 1.15 },
    caisse: { f: 'deco/q_Crate.glb', h: 1.2 },
    cone: { f: 'deco/q_TrafficCone.glb', h: .8, pal: { Orange: '#ff6a1a', White: '#f4f4f4' } },
    buisson: { f: 'trees/Bush_Flowers.glb', h: 1.1, tx: { leaves: 'Bush_Leaves.png#b6d68e', flowers: 'Flowers.png' } },
    sapin: { f: 'trees/PineTree_2.glb', h: 3.2, tx: { leaves: 'PineTree_Leaves.png#a9c98f', bark: 'PineTree_Bark.jpg' } },
    rocher: { f: 'trees/Rock_2.glb', h: 1.2, tx: { bark: 'Rocks.jpg' } },
    rochergrand: { f: 'trees/Rock_4.glb', h: 10, tx: { bark: 'Rocks.jpg#e0b890' } },
    fleurs: { f: 'trees/Flower_3_Clump.glb', h: .7, tx: { flowers: 'Flowers.png' } },
    cactus: { f: 'nature/q_Cactus_2.glb', h: 2.6 },
    palmier: { f: 'trees/PalmTree_1.glb', h: 7, tx: { leaves: 'PalmTree_Leaves.png#b8e07a', bark: 'PalmTree_Trunk.jpg' } },
    cloture: { f: 'deco/k_fence.glb', l: 2.6 },
    arbre: { f: 'trees/NormalTree_2.glb', h: 7.6, tx: { leaves: 'NormalTree_Leaves.png#c4dc9c', bark: 'NormalTree_Bark.jpg' } },
    champi: { f: 'nature/mushroom_redTall.glb', h: 4 },
    lampadaire: { f: 'deco/q_Streetlight_Single.glb', h: 4.6 },
    feux: { f: 'deco/q_TrafficLight.glb', h: 3.4, pal: { TrafficLight: '#2a2d33', Green: '#3dff6a', Yellow: '#ffd23d', Red: '#ff3a2a' } },
    stop: { f: 'deco/q_Sign_Stop.glb', h: 2.6 },
    feucamp: { f: 'deco/q_Woodfire.glb', h: .9 },
    moto: { f: 'deco/k_moto.glb', l: 2.1, r: 1 },
    f_barn: { f: 'ferme/q_BigBarn.glb', l: 17 }, f_fence: { f: 'ferme/q_Fence.glb', l: 2.15 }, f_silo: { f: 'ferme/q_Silo.glb', h: 9 }, f_well: { f: 'ferme/q_Well.glb', h: 2.3 },
    f_mill: { f: 'ferme/q_Windmill.glb', h: 10 }, f_tower: { f: 'ferme/q_WaterTower.glb', h: 8 }, f_coop: { f: 'ferme/q_ChickenCoop.glb', l: 4 },
    f_cow: { f: 'ferme/q_Cow.glb', l: 2.3 }, f_horse: { f: 'ferme/q_Horse.glb', l: 2.4 }, f_sheep: { f: 'ferme/q_Sheep.glb', l: 1.4 }, f_pig: { f: 'ferme/q_Pig.glb', l: 1.5 },
    f_cloud1: { f: 'ferme/q_Cloud1.glb', l: 20, pal: { White: '#ffc8dc' } }, f_cloud3: { f: 'ferme/q_Cloud3.glb', l: 22, pal: { White: '#ffd6c0' } },
    bus: { f: 'deco/q_SchoolBus.glb', l: 10, r: 2, pal: { Yellow: '#ffc21a', Windows: '#1c2a3a', Details: '#2a2a2e', Bumper: '#3a3a3e', Lights: '#fff2b0', Wheel: '#1e1e22', Material: '#1e1e22' } }
  };
  var TXC = {};
  function ttex(n) { if (TXC[n]) return TXC[n]; var t = new T.TextureLoader().load('models/trees/' + n); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (/Bark|Trunk|Rocks/.test(n)) t.wrapS = t.wrapT = T.RepeatWrapping; return (TXC[n] = t); }
  function tmat(spec, soft) { var q = spec.split('#'); return new T.MeshLambertMaterial({ map: ttex(q[0]), color: q[1] ? '#' + q[1] : '#ffffff', alphaTest: soft ? .42 : 0, side: soft ? T.DoubleSide : T.FrontSide }); }
  function prep(sc, D) { var w = new T.Group(), o = sc; if (D.r) o.rotation.y = D.r * Math.PI / 2; w.add(o);
    o.traverse(function (m) { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true;
      var ms = Array.isArray(m.material) ? m.material : [m.material];
      if (D.tx) { var nm = /flowers/.test(m.material.name || m.name) ? 'flowers' : /leaves/.test(m.material.name || m.name) ? 'leaves' : 'bark'; if (D.tx[nm]) { m.material = tmat(D.tx[nm], nm !== 'bark'); if (nm !== 'bark') m.castShadow = false; return; } }
      ms.forEach(function (q) { if (D.pal && D.pal[q.name] && q.color) q.color.set(D.pal[q.name]); if (q.map) q.map.encoding = T.sRGBEncoding; }); });
    w.updateMatrixWorld(true); var bb = new T.Box3().setFromObject(w), sz = bb.getSize(new T.Vector3());
    var s = D.h ? D.h / Math.max(.001, sz.y) : D.l / Math.max(.001, sz.x, sz.z); o.scale.multiplyScalar(s); w.updateMatrixWorld(true); bb.setFromObject(w);
    o.position.x -= (bb.min.x + bb.max.x) / 2; o.position.z -= (bb.min.z + bb.max.z) / 2; o.position.y -= bb.min.y; w.userData.size = bb.getSize(new T.Vector3()); return w; }
  function fill(g, k, op) { var t = TPL[k], c = t.clone(true); if (op && (op.h || op.l)) { var sz = t.userData.size, f = op.h ? op.h / sz.y : op.l / Math.max(sz.x, sz.z); c.scale.setScalar(f); } g.add(c); g.userData.d3 = c; if (op && op.done) op.done(g, c); }
  function load(k) { var D = DEFS[k]; if (TPL[k] || BUSY[k] || !T || !T.GLTFLoader) return; BUSY[k] = 1;
    new T.GLTFLoader().load('models/' + D.f, function (gl) { TPL[k] = prep(gl.scene, D); (WAIT[k] || []).forEach(function (q) { fill(q[0], k, q[1]); }); WAIT[k] = []; },
      null, function () { BUSY[k] = 0; }); }
  window.D3 = {
    has: function (k) { return !!DEFS[k]; },
    ready: function (k) { return !!TPL[k]; },
    load: function (THREE, keys) { T = THREE; (keys || Object.keys(DEFS).filter(function (k) { return !/^f_/.test(k); })).forEach(load); },
    make: function (k, op) { var g = new (T || window.THREE).Group(); if (!T) T = window.THREE; if (!DEFS[k]) return g;
      if (TPL[k]) fill(g, k, op); else { (WAIT[k] = WAIT[k] || []).push([g, op]); load(k); } return g; }
  };
})();
