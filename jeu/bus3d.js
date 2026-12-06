/* Wald Royal : le BUS VOLANT façon Mad Max, v2 (window.buildBus(THREE)), fait main en haute qualité.
   Vieux bus scolaire blindé : carrosserie à coins arrondis peinte (peinture jaune écaillée, rouille, crasse, tags néon WALD),
   vraies vitres en retrait (barreaux soudés, tôles rivetées), capot moteur avec énorme compresseur chromé (courroie, poulies,
   2 écopes, papillons), 8 collecteurs d'échappement qui sortent du capot, 2 cheminées, soc d'attaque en lames d'acier + pointes,
   phares grillagés, rampe de projecteurs, 6 roues tout-terrain à crampons (moyeux à pointe), ailes rouillées, plaques de blindage
   rivetées avec pointes, galerie de toit (pneus, jerricans, caisse), ailes d'avion rivetées avec moteurs à hélice, 2 réacteurs
   (tuyère à pétales + flammes animées), drapeau aux couleurs Wald, néons roses sous la caisse.
   Avant = +x. Les enfants directs avec userData.prop (hélices, tournent sur x) et userData.flame (s'allongent sur y) sont animés
   par le jeu ; le reste est fusionné par OPT.mergeLocal. Matériaux PBR (MeshStandard) avec un reflet de ciel couchant peint. */
(function () {
  var T, ENV = null;
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function cv(w, h, f, srgb) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); if (srgb !== false) t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
  function env() { if (ENV) return ENV; ENV = cv(512, 256, function (g, W, H) {   // ciel de couchant + sol sombre : ce que reflètent le chrome et la peinture
      var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(.32, '#ff9a6a'); gr.addColorStop(.48, '#ffe0b0'); gr.addColorStop(.52, '#5a4038'); gr.addColorStop(1, '#1a1412'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,240,.9)'; g.beginPath(); g.arc(W * .3, H * .42, 14, 0, 6.283); g.fill();
      for (var i = 0; i < 18; i++) { g.fillStyle = 'rgba(255,255,255,' + (.05 + rnd(i) * .1) + ')'; g.fillRect(rnd(i * 3) * W, H * (.08 + rnd(i * 5) * .3), 30 + rnd(i * 7) * 120, 4 + rnd(i * 9) * 8); } });
    ENV.mapping = T.EquirectangularReflectionMapping; return ENV; }
  /* --- textures peintes --- */
  function rustSpot(g, x, y, r, k, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(62,26,10,' + a + ')'); gr.addColorStop(.4, 'rgba(128,52,18,' + a * .9 + ')'); gr.addColorStop(.75, 'rgba(168,86,30,' + a * .45 + ')'); gr.addColorStop(1, 'rgba(168,86,30,0)');
    g.fillStyle = gr; g.beginPath(); for (var i = 0; i <= 20; i++) { var an = i / 20 * 6.283, rr = r * (.65 + rnd(k + i) * .5); g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * .75); } g.fill(); }
  function chips(g, W, H, n, k, col) { for (var i = 0; i < n; i++) { var x = rnd(k + i * 3) * W, y = rnd(k + i * 5) * H, r = 2 + rnd(k + i * 7) * 9; g.fillStyle = col; g.beginPath();
    for (var j = 0; j <= 7; j++) { var an = j / 7 * 6.283, rr = r * (.5 + rnd(k + i + j * 11) * .8); g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill(); } }
  function grime(g, W, H, k) { var gr = g.createLinearGradient(0, H * .55, 0, H); gr.addColorStop(0, 'rgba(60,40,22,0)'); gr.addColorStop(1, 'rgba(60,40,22,.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (var i = 0; i < 40; i++) { var x = rnd(k + i) * W, l = 30 + rnd(k + i * 3) * 120; g.strokeStyle = 'rgba(70,42,20,' + (.15 + rnd(i) * .25) + ')'; g.lineWidth = 2 + rnd(i * 5) * 5; g.beginPath(); g.moveTo(x, H * .45 + rnd(i * 9) * H * .2); g.lineTo(x + (rnd(i * 7) - .5) * 6, H * .45 + l); g.stroke(); } }
  function rivRow(g, x0, y0, x1, y1, n) { for (var i = 0; i <= n; i++) { var x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x + 1.2, y + 1.4, 3.4, 0, 6.283); g.fill(); g.fillStyle = '#8a7a66'; g.beginPath(); g.arc(x, y, 3, 0, 6.283); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - .8, y - .9, 1.2, 0, 6.283); g.fill(); } }
  /* flanc du bus : la texture couvre toute la forme (x -5..2.6 => 0..W, y -0.9..1.55 => H..0) */
  var BX0 = -5, BX1 = 2.6, BY0 = -.9, BY1 = 1.55;
  function sideTex(rough) {
    return cv(2048, 660, function (g, W, H) {
      var px = function (x) { return (x - BX0) / (BX1 - BX0) * W; }, py = function (y) { return (BY1 - y) / (BY1 - BY0) * H; };
      if (rough) { g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, W, H); } else {
        var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f0b52c'); gr.addColorStop(.55, '#e09a1c'); gr.addColorStop(1, '#a86a18'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        for (var i = 0; i < 900; i++) { g.fillStyle = 'rgba(' + (rnd(i) > .5 ? '255,230,170' : '90,50,10') + ',' + rnd(i * 3) * .1 + ')'; g.fillRect(rnd(i * 5) * W, rnd(i * 7) * H, 2 + rnd(i * 9) * 40, 1 + rnd(i * 11) * 2); } }
      // bandes noires de bus scolaire (poignées de « ceinture »)
      g.fillStyle = rough ? '#555' : '#17151a'; g.fillRect(0, py(-.12), W, 14); g.fillRect(0, py(-.38), W, 10); g.fillRect(0, py(.02), W, 6);
      // peinture écaillée : on voit l'apprêt gris puis la rouille
      chips(g, W, H, 260, 11, rough ? '#c8c8c8' : '#7d776c'); chips(g, W, H, 160, 77, rough ? '#e8e8e8' : '#8a4a1c');
      for (i = 0; i < 30; i++) rustSpot(g, rnd(i * 13) * W, H * (.55 + rnd(i * 17) * .45), 20 + rnd(i * 19) * 70, i * 3, rough ? 0 : .9);
      for (i = 0; i < 10; i++) rustSpot(g, rnd(i * 23 + 5) * W, rnd(i * 29) * H * .3, 12 + rnd(i) * 30, i + 50, rough ? 0 : .8);
      if (rough) { g.fillStyle = 'rgba(255,255,255,.35)'; for (i = 0; i < 40; i++) { g.beginPath(); g.arc(rnd(i * 13) * W, H * (.55 + rnd(i * 17) * .45), 20 + rnd(i * 19) * 60, 0, 6.283); g.fill(); } return; }
      // tag néon « WALD » à la bombe, entre les roues
      g.save(); g.translate(px(-1.0), py(-.5)); g.rotate(-.05); g.font = '900 120px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.shadowColor = '#ff2bd6'; g.shadowBlur = 26; g.lineWidth = 12; g.strokeStyle = '#1a0a1e'; g.strokeText('WALD', 0, 0); g.fillStyle = '#ff2bd6'; g.fillText('WALD', 0, 0);
      g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText('WALD', -3, -3); g.fillStyle = '#ff2bd6'; g.fillText('WALD', 0, 0);
      for (i = 0; i < 9; i++) { g.fillStyle = '#ff2bd6'; g.fillRect(-150 + rnd(i * 3) * 300, 40 + rnd(i) * 10, 3, 20 + rnd(i * 5) * 50); }   // coulures
      g.restore();
      g.save(); g.translate(px(-3.9), py(-.5)); g.rotate(.12); g.font = '900 64px Impact, sans-serif'; g.textAlign = 'center'; g.shadowColor = '#b44dff'; g.shadowBlur = 18; g.fillStyle = '#b44dff'; g.fillText('ROYAL', 0, 0); g.restore();
      // éclair néon
      g.save(); g.translate(px(1.4), py(-.5)); g.shadowColor = '#3ae8ff'; g.shadowBlur = 20; g.fillStyle = '#3ae8ff'; g.beginPath(); [[0, -50], [26, -50], [8, -8], [30, -8], [-14, 52], [0, 6], [-22, 6]].forEach(function (p, j) { j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.fill(); g.restore();
      grime(g, W, H, 3);
      // soudures et rivets des panneaux
      for (var x = -4.6; x < 2.5; x += .9) { rivRow(g, px(x), py(1.4), px(x), py(-.8), 18); }
      rivRow(g, 8, py(-.75), W - 8, py(-.75), 80);
    });
  }
  function metalTex(base, k, riv, nr) {
    return cv(512, 512, function (g, W, H) { g.fillStyle = base; g.fillRect(0, 0, W, H);
      for (var i = 0; i < 600; i++) { g.fillStyle = 'rgba(' + (rnd(k + i) > .5 ? '255,255,255' : '0,0,0') + ',' + rnd(k + i * 3) * .09 + ')'; g.fillRect(rnd(k + i * 5) * W, rnd(k + i * 7) * H, 1 + rnd(i * 9) * 40, 1 + rnd(i * 2) * 2); }
      for (i = 0; i < (nr == null ? 14 : nr); i++) rustSpot(g, rnd(k + i * 13) * W, rnd(k + i * 17) * H, 14 + rnd(k + i * 19) * 70, k + i * 7, .85);
      chips(g, W, H, 60, k + 5, 'rgba(40,20,10,.5)');
      if (riv) { rivRow(g, 10, 10, W - 10, 10, 14); rivRow(g, 10, H - 10, W - 10, H - 10, 14); rivRow(g, 10, 10, 10, H - 10, 14); rivRow(g, W - 10, 10, W - 10, H - 10, 14); } });
  }
  function flagTex() { return cv(512, 256, function (g, W, H) { ['#ff2b4a', '#b44dff', '#ff2bd6', '#141016'].forEach(function (c, i) { g.fillStyle = c; g.fillRect(0, i * 64, W, 64); });
    g.fillStyle = '#fff'; g.font = '900 120px Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#141016'; g.strokeText('W', W * .35, H / 2); g.fillText('W', W * .35, H / 2);
    for (var i = 0; i < 10; i++) rustSpot(g, rnd(i * 31) * W, rnd(i * 37) * H, 30, i + 90, .6);
    g.globalCompositeOperation = 'destination-out'; for (i = 0; i < 12; i++) { g.beginPath(); g.moveTo(W, rnd(i) * H); g.lineTo(W - 40 - rnd(i * 3) * 160, rnd(i * 5) * H); g.lineTo(W, rnd(i * 7) * H + 16); g.fill(); }
    for (i = 0; i < 8; i++) { g.beginPath(); g.arc(rnd(i * 41) * W * .8, rnd(i * 43) * H, 4 + rnd(i) * 12, 0, 6.283); g.fill(); } }); }

  /* --- géométries --- */
  function roundRect(w, h, r) { var s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  function rbox(w, h, d, r) { r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); var g = new T.ExtrudeGeometry(roundRect(w - 2 * r, h - 2 * r, Math.max(.001, r * .2)), { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; }

  window.buildBus = function (THREE) {
    T = THREE; var b = new T.Group(), E = env();
    function SM(o) { return new T.MeshStandardMaterial(Object.assign({ envMap: E, envMapIntensity: .9 }, o)); }
    function add(geo, m, x, y, z, rx, ry, rz, par) { var o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = true; (par || b).add(o); return o; }
    function cyl(r1, r2, h, m, x, y, z, rx, ry, rz, seg, par) { return add(new T.CylinderGeometry(r1, r2, h, seg || 20), m, x, y, z, rx, ry, rz, par); }
    function tube(pts, r, m, seg) { return add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })), seg || 24, r, 10, false), m); }

    var rustT = metalTex('#6e5a48', 3, true), rustT2 = metalTex('#4e4a46', 9, true);
    var paint = SM({ map: sideTex(false), roughnessMap: sideTex(true), roughness: .75, metalness: .35 }),
      roofM = SM({ map: rustT, roughness: .8, metalness: .45 }), armor = SM({ map: rustT2, roughness: .7, metalness: .6 }),
      steel = SM({ color: '#8a9098', roughness: .32, metalness: .9, envMapIntensity: 1.2 }), dark = SM({ color: '#1d1d20', roughness: .6, metalness: .5 }),
      chrome = SM({ color: '#f2f2f6', roughness: .1, metalness: 1, envMapIntensity: 1.4 }), heat = SM({ color: '#b0a090', roughness: .25, metalness: 1, emissive: '#3a1408', envMapIntensity: 1.2 }),
      rubber = SM({ color: '#141416', roughness: .92, metalness: 0 }), glass = SM({ color: '#0e161e', roughness: .06, metalness: .5, envMapIntensity: 1.6 }),
      red = SM({ color: '#b02a22', roughness: .5, metalness: .3 }), wood = SM({ color: '#6e4a2c', roughness: .85, metalness: 0 }),
      lamp = new T.MeshBasicMaterial({ color: '#fff4c8' }), neon = new T.MeshBasicMaterial({ color: '#ff2bd6' }), neonV = new T.MeshBasicMaterial({ color: '#b44dff' });
    roofM.map.wrapS = roofM.map.wrapT = T.RepeatWrapping; roofM.map.repeat.set(.5, .5);
    var hoodM = SM({ map: metalTex('#e3a222', 21, false, 5), roughness: .6, metalness: .35 }); hoodM.map.wrapS = hoodM.map.wrapT = T.RepeatWrapping; hoodM.map.repeat.set(.6, .6);

    /* 1. CARROSSERIE : profil de bus scolaire (toit arrondi) extrudé, peinture sur les flancs, tôle rouillée sur le toit / l'arrière */
    var sh = new T.Shape(); sh.moveTo(BX0, BY0); sh.lineTo(BX1, BY0); sh.lineTo(BX1, BY1 - .55); sh.quadraticCurveTo(BX1, BY1, BX1 - .55, BY1); sh.lineTo(BX0 + .5, BY1); sh.quadraticCurveTo(BX0, BY1, BX0, BY1 - .5); sh.lineTo(BX0, BY0);
    var bg = new T.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 2, curveSegments: 10 }); bg.translate(0, 0, -1.2);
    var uv = bg.attributes.uv, P = bg.attributes.position, nrm; bg.computeVertexNormals(); nrm = bg.attributes.normal;
    for (var i = 0; i < uv.count; i++) { if (Math.abs(nrm.getZ(i)) > .7) uv.setXY(i, (P.getX(i) - BX0) / (BX1 - BX0), (P.getY(i) - BY0) / (BY1 - BY0)); }   // flancs = toute la texture peinte
    add(bg, [paint, roofM], 0, 0, 0);
    /* vitres en retrait : verre sombre + cadre + barreaux soudés ou tôles rivetées (vraies pièces 3D) */
    var WX = [-4.35, -3.5, -2.65, -1.8, -.95, -.1, .75, 1.6];
    [-1, 1].forEach(function (s) {
      WX.forEach(function (x, k) { var z = s * 1.265, y = .78;
        add(new T.BoxGeometry(.72, .78, .02), glass, x, y, z);
        add(new T.BoxGeometry(.8, .06, .05), steel, x, y + .42, z); add(new T.BoxGeometry(.8, .06, .05), steel, x, y - .42, z); add(new T.BoxGeometry(.06, .84, .05), steel, x - .38, y, z); add(new T.BoxGeometry(.06, .84, .05), steel, x + .38, y, z);
        var t = (k * 7 + (s > 0 ? 3 : 0)) % 4;
        if (t === 0 || t === 2) { for (var j = 0; j < 4; j++) cyl(.018, .018, .8, dark, x - .27 + j * .18, y, z + s * .05, 0, 0, 0, 6); add(new T.BoxGeometry(.78, .03, .03), dark, x, y + .05, z + s * .05); }
        else if (t === 1) { var pl = add(rbox(.86, .9, .04, .015), armor, x + .02, y - .02, z + s * .06, 0, 0, (rnd(k + s) - .5) * .12); }
        else { add(rbox(.86, .46, .04, .015), armor, x, y - .22, z + s * .06, 0, 0, (rnd(k * 3) - .5) * .1); for (j = 0; j < 4; j++) cyl(.016, .016, .38, dark, x - .27 + j * .18, y + .2, z + s * .05, 0, 0, 0, 6); }
      });
      /* plaques de blindage du bas de caisse (entre les roues) + rangée de pointes */
      [[-2.0, .7], [1.25, .9]].forEach(function (q, k) { add(rbox(q[1], .5, .06, .02), armor, q[0], -.45, s * 1.31, 0, 0, 0);
        for (var j = 0; j < q[1] / .3; j++) cyl(0, .05, .24, steel, q[0] - q[1] / 2 + .15 + j * .3, -.62, s * 1.42, s * Math.PI / 2, 0, 0, 8); });
      /* néon rose sous la caisse */
      add(new T.BoxGeometry(6.6, .04, .04), neon, -1.2, -.93, s * 1.08);
    });
    /* pare-brise (pente) avec 2 fentes blindées, montants */
    add(new T.BoxGeometry(.05, .95, 2.2), glass, BX1 + .04, .85, 0, 0, 0, -.12);
    add(rbox(.07, .42, 2.3, .02), armor, BX1 + .09, 1.12, 0, 0, 0, -.12); add(rbox(.07, .3, 2.3, .02), armor, BX1 + .06, .5, 0, 0, 0, -.12);
    add(new T.BoxGeometry(.08, .06, 2.3), dark, BX1 + .07, .82, 0, 0, 0, -.12);
    /* arrière : porte de secours rivetée, feux */
    add(rbox(.06, 1.7, 1, .02), armor, BX0 - .07, .35, 0); [-1, 1].forEach(function (s) { add(new T.CylinderGeometry(.11, .11, .06, 16), red, BX0 - .08, .9, s * .95, 0, 0, Math.PI / 2); });

    /* 2. CAPOT + MOTEUR + COMPRESSEUR */
    add(rbox(2.1, 1.25, 2.2, .22), hoodM, 3.6, -.3, 0);
    add(rbox(1.3, .06, 1.0, .03), armor, 3.15, .32, 0, 0, .08, 0);   // plaque de capot rivetée
    var blw = new T.Group(); blw.position.set(3.7, .4, 0); b.add(blw);
    add(rbox(.9, .5, .62, .08), chrome, 0, .25, 0, 0, 0, 0, blw);   // carter du compresseur
    for (i = 0; i < 9; i++) add(new T.BoxGeometry(.92, .02, .66), steel, 0, .06 + i * .045, 0, 0, 0, 0, blw);   // ailettes
    add(rbox(.6, .2, .5, .05), chrome, -.05, .58, 0, 0, 0, 0, blw);
    [-1, 1].forEach(function (s) { var sc2 = add(new T.CylinderGeometry(.14, .17, .42, 20, 1, true), chrome, .05, .88, s * .13, 0, 0, -.25, blw);   // écopes
      add(new T.TorusGeometry(.14, .025, 8, 20), chrome, .1, 1.08, s * .13, Math.PI / 2, 0, -.25, blw); add(new T.CircleGeometry(.13, 16), dark, .1, 1.075, s * .13, -Math.PI / 2, 0, 0, blw); });
    cyl(.12, .12, .05, steel, .55, .25, .2, Math.PI / 2, 0, 0, 20, blw); cyl(.16, .16, .05, steel, .55, -.1, .2, Math.PI / 2, 0, 0, 20, blw);
    add(new T.BoxGeometry(.04, .45, .04), rubber, .55, .07, .22, 0, 0, .15, blw);   // courroie
    /* collecteurs d'échappement chromés qui sortent des flancs du capot (zoomies) */
    [-1, 1].forEach(function (s) { for (var j = 0; j < 4; j++) { var x = 2.95 + j * .38; tube([[x, .05, s * .95], [x - .05, .02, s * 1.18], [x - .2, -.08, s * 1.32], [x - .55, -.12, s * 1.42]], .055, j % 2 ? heat : chrome, 20);
      add(new T.TorusGeometry(.055, .012, 6, 12), steel, x - .55, -.12, s * 1.42, 0, Math.PI / 2, 0); } });
    /* cheminées verticales derrière la cabine */
    [-1, 1].forEach(function (s) { tube([[2.2, -.2, s * 1.33], [2.25, .6, s * 1.4], [2.25, 2.4, s * 1.4]], .09, chrome, 16); add(new T.CylinderGeometry(.12, .1, .2, 16, 1, true), dark, 2.25, 2.45, s * 1.4); cyl(.15, .15, .02, steel, 2.32, 2.62, s * 1.4, 0, 0, .5, 16); });
    /* calandre + phares grillagés */
    add(rbox(.08, .7, 1.4, .03), dark, 4.67, -.25, 0); for (i = 0; i < 7; i++) add(new T.BoxGeometry(.04, .66, .04), chrome, 4.72, -.25, -.6 + i * .2);
    [-1, 1].forEach(function (s) { cyl(.2, .2, .14, steel, 4.66, .05, s * .82, 0, 0, Math.PI / 2, 20); add(new T.CircleGeometry(.17, 20), lamp, 4.74, .05, s * .82, 0, Math.PI / 2, 0);
      for (var j = 0; j < 3; j++) add(new T.BoxGeometry(.02, .38, .025), dark, 4.76, .05, s * .82 - .12 + j * .12); add(new T.TorusGeometry(.2, .025, 8, 20), chrome, 4.74, .05, s * .82, 0, Math.PI / 2, 0); });

    /* 3. SOC D'ATTAQUE : lames d'acier en coin + pointes */
    var plow = new T.Group(); plow.position.set(5.05, -.55, 0); b.add(plow);
    [-1, 1].forEach(function (s) { for (var j = 0; j < 5; j++) add(rbox(1.3, .09, .12, .02), steel, .12 - j * .02, -.18 + j * .13, s * .55, 0, s * -.5, 0, plow);
      add(rbox(.12, .75, .12, .02), dark, -.1, .05, s * 1.05, 0, 0, .15, plow); });
    for (i = 0; i < 7; i++) { var zz = -.9 + i * .3; cyl(0, .06, .42, chrome, .62 - Math.abs(zz) * .45, .18, zz, 0, 0, -Math.PI / 2, 10, plow); }
    /* rampe de projecteurs sur le toit avant */
    add(new T.BoxGeometry(.12, .1, 2.2), dark, BX1 - .2, BY1 + .12, 0);
    for (i = 0; i < 5; i++) { var z0 = -.9 + i * .45; cyl(.11, .11, .14, steel, BX1 - .18, BY1 + .28, z0, 0, 0, Math.PI / 2, 16); add(new T.CircleGeometry(.09, 16), lamp, BX1 - .1, BY1 + .28, z0, 0, Math.PI / 2, 0); }

    /* 4. ROUES tout-terrain à crampons, moyeu à pointe, ailes rouillées */
    var tireG = new T.LatheGeometry([[.28, -.26], [.5, -.27], [.6, -.22], [.64, -.1], [.64, .1], [.6, .22], [.5, .27], [.28, .26]].map(function (p) { return new T.Vector2(p[0], p[1]); }), 28); tireG.rotateX(Math.PI / 2);
    var lugG = new T.BoxGeometry(.14, .1, .2), rimG = new T.CylinderGeometry(.32, .32, .44, 18); rimG.rotateX(Math.PI / 2);
    [[3.65, 1], [-2.7, 1], [-3.95, 1], [3.65, -1], [-2.7, -1], [-3.95, -1]].forEach(function (q) { var w = new T.Group(); w.position.set(q[0], -.88, q[1] * 1.15); b.add(w);
      add(tireG, rubber, 0, 0, 0, 0, 0, 0, w);
      for (var j = 0; j < 22; j++) { var an = j / 22 * 6.283, l = add(lugG, rubber, Math.cos(an) * .66, Math.sin(an) * .66, (j % 2 ? .1 : -.1), 0, 0, an, w); }
      add(rimG, steel, 0, 0, 0, 0, 0, 0, w); for (j = 0; j < 6; j++) { var a2 = j / 6 * 6.283; cyl(.03, .03, .06, chrome, Math.cos(a2) * .2, Math.sin(a2) * .2, q[1] * .23, Math.PI / 2, 0, 0, 8, w); }
      cyl(0, .09, .32, chrome, 0, 0, q[1] * .36, q[1] * Math.PI / 2, 0, 0, 12, w);   // pointe de moyeu
      var arch = new T.TorusGeometry(.78, .07, 6, 18, Math.PI); add(arch, armor, q[0], -.75, q[1] * 1.27, 0, 0, 0); });

    /* 5. GALERIE DE TOIT : cadre en tubes, pneus, jerricans, caisse */
    [-1, 1].forEach(function (s) { tube([[-4.4, BY1 + .05, s * 1.05], [-4.4, BY1 + .4, s * 1.05], [1.6, BY1 + .4, s * 1.05], [1.6, BY1 + .05, s * 1.05]], .035, dark, 30); });
    for (i = 0; i < 6; i++) add(new T.BoxGeometry(.05, .05, 2.1), dark, -4.4 + i * 1.2, BY1 + .4, 0);
    var spareG = new T.TorusGeometry(.42, .16, 10, 22); [[-3.6, 0], [-2.6, .3]].forEach(function (q, k) { add(spareG, rubber, q[0], BY1 + .2 + k * .3, q[1], Math.PI / 2, 0, 0); });
    [[-1.2, -.6], [-1.2, -.15], [-.75, -.6]].forEach(function (q) { add(rbox(.32, .45, .16, .03), red, q[0], BY1 + .27, q[1]); cyl(.03, .03, .08, steel, q[0] + .08, BY1 + .53, q[1], 0, 0, 0, 8); });
    add(rbox(.8, .5, .7, .04), wood, -.4, BY1 + .3, .45, 0, .2, 0);
    /* drapeau à l'arrière */
    cyl(.025, .025, 1.8, steel, -4.7, BY1 + .9, -.9, 0, 0, 0, 8);
    var fgG = new T.PlaneGeometry(1.1, .55, 12, 4), fp = fgG.attributes.position; for (i = 0; i < fp.count; i++) { var fx = fp.getX(i) + .55; fp.setZ(i, Math.sin(fx * 5) * .1 * fx); } fgG.computeVertexNormals();
    var fl = add(fgG, new T.MeshStandardMaterial({ map: flagTex(), side: T.DoubleSide, transparent: true, alphaTest: .4, roughness: .9 }), -5.27, BY1 + 1.5, -.9); fl.castShadow = false;

    /* 6. AILES rivetées + moteurs à hélice (hélices animées) */
    [-1, 1].forEach(function (s) {
      var wg = new T.Shape(); wg.moveTo(0, 0); wg.lineTo(1.6, 0); wg.lineTo(.9, 3.1); wg.lineTo(.1, 3.1); wg.lineTo(0, 0);
      var wgeo = new T.ExtrudeGeometry(wg, { depth: .1, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }); wgeo.rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2);
      var w = add(wgeo, armor, -1.9, .35, s * 1.25); w.rotation.z = -.04;
      for (var j = 0; j < 9; j++) cyl(.02, .02, .02, steel, -1.75 + j * .14, .42, s * (1.4 + j * .3), 0, 0, 0, 6);
      var nx = -.9, nz = s * 3.3; cyl(.3, .26, 1.6, armor, nx, .2, nz, 0, 0, Math.PI / 2, 20); add(new T.TorusGeometry(.3, .05, 8, 22), chrome, nx + .8, .2, nz, 0, Math.PI / 2, 0);
      cyl(.12, .2, .4, steel, nx - .95, .2, nz, 0, 0, Math.PI / 2, 16); add(new T.CircleGeometry(.24, 18), dark, nx + .81, .2, nz, 0, Math.PI / 2, 0);
      var pr = new T.Group(); pr.position.set(nx + .95, .2, nz); pr.userData.prop = 1; pr.userData.dyn = true; b.add(pr);
      add(new T.ConeGeometry(.12, .3, 14), chrome, .1, 0, 0, 0, 0, -Math.PI / 2, pr);
      for (j = 0; j < 4; j++) { var bl = add(rbox(.05, 1.05, .16, .02), dark, 0, 0, 0, j * Math.PI / 2, 0, 0, pr); bl.geometry.translate(0, .55, 0); bl.rotation.y = .25; }
    });

    var FGR = cv(8, 128, function (g, W, H) { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#000'); gr.addColorStop(.6, '#888'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, false);   // flamme : forte à la tuyère, s'éteint au bout
    /* 7. RÉACTEURS arrière : tuyère à pétales + flammes animées (cônes additifs) */
    [-1, 1].forEach(function (s) { var x = BX0 - .2, y = .25, z = s * .72;
      cyl(.42, .42, .9, armor, x + .2, y, z, 0, 0, Math.PI / 2, 22); add(new T.TorusGeometry(.42, .05, 8, 22), chrome, x + .65, y, z, 0, Math.PI / 2, 0);
      for (var j = 0; j < 12; j++) { var an = j / 12 * 6.283, p = add(new T.BoxGeometry(.38, .03, .17), steel, x - .38, y + Math.sin(an) * .36, z + Math.cos(an) * .36); p.rotation.set(an, 0, 0); p.rotateZ(-.25); }
      add(new T.CircleGeometry(.3, 20), new T.MeshBasicMaterial({ color: '#ffe8b0' }), x - .3, y, z, 0, -Math.PI / 2, 0);
      [['#ff3a08', .33, 2.4, .32], ['#ff9a1a', .22, 1.7, .42], ['#7ac8ff', .11, .9, .55]].forEach(function (f) {
        var fm = new T.Mesh(new T.ConeGeometry(f[1], f[2], 18, 1, true), new T.MeshBasicMaterial({ color: f[0], alphaMap: FGR, transparent: true, opacity: f[3], blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
        fm.geometry.translate(0, -f[2] / 2, 0); fm.position.set(x - .32, y, z); fm.rotation.set(0, 0, -Math.PI / 2); fm.userData.dyn = true; fm.userData.flame = 1; b.add(fm); }); });
    /* neons violets sur le compresseur et les réacteurs */
    add(new T.BoxGeometry(.04, .04, .66), neonV, 3.7, .38, .33); add(new T.BoxGeometry(.04, .04, .66), neonV, 3.7, .38, -.33);
    return b;
  };
})();
