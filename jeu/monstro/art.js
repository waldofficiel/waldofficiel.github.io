// ===================== MONSTRO-MISTRO : DESSINS (tout est dessiné en code, aucune image) =====================
var ART = (function () {
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }
  function hx(c) { if (c.indexOf('rgb') === 0) return c.replace(/[^0-9,]/g, '').split(',').slice(0, 3).map(Number); c = c.replace('#', ''); if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function sh(c, k) { var a = hx(c); return 'rgb(' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); }).join(',') + ')'; }
  var g;           // contexte courant
  var BACK = false; // vue de dos
  function P() { g.beginPath(); }
  function E(x, y, rx, ry, r) { g.beginPath(); g.ellipse(x, y, rx, ry || rx, r || 0, 0, 7); }
  function vol(col, x, y, r, k) { // remplissage avec volume (lumière en haut à gauche)
    k = k || 1; var gr = g.createRadialGradient(x - r * .4, y - r * .5, r * .05, x, y, r * 1.25);
    gr.addColorStop(0, sh(col, .38 * k)); gr.addColorStop(.5, col); gr.addColorStop(1, sh(col, -.42 * k)); g.fillStyle = gr; g.fill();
  }
  function flat(col) { g.fillStyle = col; g.fill(); }
  function line(col, w) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); }
  function poly(pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); }
  function eye(x, y, r, iris, lx, ly, lid) {
    if (BACK) return;
    E(x, y, r * .82, r * 1.02); flat('#fff');
    E(x + lx * r * .3, y + ly * r * .3, r * .6, r * .72); var ig = g.createLinearGradient(0, y - r * .7, 0, y + r * .8); ig.addColorStop(0, sh(iris === '#2a2a3a' ? '#3a3a6a' : iris, -.3)); ig.addColorStop(1, iris === '#2a2a3a' ? '#7a8ae0' : sh(iris, .3)); g.fillStyle = ig; g.fill();
    E(x + lx * r * .35, y + ly * r * .35, r * .3, r * .4); flat('#0c0a14');
    E(x + lx * r * .2 - r * .22, y + ly * r * .3 - r * .32, r * .22, r * .24); flat('#fff'); E(x + lx * r * .3 + r * .22, y + ly * r * .3 + r * .3, r * .1); flat('rgba(255,255,255,.85)');
    if (lid) { P(); g.rect(x - r, y - r * 1.1, r * 2, r * 2 * lid); g.save(); E(x, y, r * .82, r * 1.02); g.clip(); g.fillStyle = lid > .55 ? '#e3a98a' : 'rgba(0,0,0,0)'; g.restore(); }
    E(x, y, r * .8, r); line('#1a1018', 2);
  }
  function flame(x, y, s, a) { // petite flamme
    a = a || 0; g.save(); g.translate(x, y); g.rotate(a);
    P(); g.moveTo(0, -s * 1.6); g.bezierCurveTo(s * .9, -s * .6, s * .9, s * .5, 0, s * .6); g.bezierCurveTo(-s * .9, s * .5, -s * .9, -s * .6, 0, -s * 1.6); flat('#f05820');
    P(); g.moveTo(0, -s); g.bezierCurveTo(s * .55, -s * .3, s * .5, s * .45, 0, s * .45); g.bezierCurveTo(-s * .5, s * .45, -s * .55, -s * .3, 0, -s); flat('#f8b030');
    P(); g.moveTo(0, -s * .45); g.bezierCurveTo(s * .3, -s * .1, s * .25, s * .35, 0, s * .35); g.bezierCurveTo(-s * .25, s * .35, -s * .3, -s * .1, 0, -s * .45); flat('#fff0a0');
    g.restore();
  }
  function curls(cx, cy, rx, ry, col, n, cr) { // masse de boucles (afro)
    for (var i = 0; i < n; i++) {
      var a = i * 2.399, d = Math.sqrt((i + .5) / n);
      var x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
      E(x, y, cr, cr); vol(col, x, y, cr, 1.6);
      g.beginPath(); g.arc(x - cr * .15, y - cr * .1, cr * .45, 3.6, 6.4); line('rgba(255,255,255,.22)', 1.2);
    }
  }
  function leaf(x, y, s, a, col) { g.save(); g.translate(x, y); g.rotate(a); P(); g.moveTo(0, 0); g.quadraticCurveTo(s * .6, -s * .5, s * 1.4, 0); g.quadraticCurveTo(s * .6, s * .5, 0, 0); vol(col || '#58b040', s * .7, 0, s); P(); g.moveTo(0, 0); g.lineTo(s * 1.2, 0); line(sh(col || '#58b040', -.4), 1.2); g.restore(); }
  function wisp(x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); P(); g.moveTo(0, 0); g.bezierCurveTo(-s * .5, -s * .6, s * .4, -s, 0, -s * 1.8); g.bezierCurveTo(s * .9, -s, s * .7, -s * .2, 0, 0); g.fillStyle = 'rgba(90,40,140,.75)'; g.fill(); g.restore(); }

  // ---------------- STARTERS FEU : Pixou → Pixflam → JIMIPIX ----------------
  var SKIN = '#ebb796', HAIRJ = '#3b2a1f', HOOD = '#f26a1b';
  function glassesJ(x, y, w, h, gap) { // lunettes rectangulaires foncées
    if (BACK) return;
    g.lineWidth = Math.max(2.5, h * .22); g.strokeStyle = '#38363d';
    g.strokeRect(x - gap / 2 - w, y - h / 2, w, h); g.strokeRect(x + gap / 2, y - h / 2, w, h);
    P(); g.moveTo(x - gap / 2, y - h * .2); g.lineTo(x + gap / 2, y - h * .2); line('#38363d', 2.5);
    g.fillStyle = 'rgba(200,230,255,.18)'; g.fillRect(x - gap / 2 - w, y - h / 2, w, h); g.fillRect(x + gap / 2, y - h / 2, w, h);
    P(); g.moveTo(x - gap / 2 - w + 3, y + h / 2 - 3); g.lineTo(x - gap / 2 - w + 9, y - h / 2 + 3); line('rgba(255,255,255,.5)', 1.5);
  }
  function eyesUp(x, y, gap, r) { // les yeux qui regardent vers le haut (le regard de Jimipix)
    if (BACK) return;
    [-1, 1].forEach(function (s) {
      var ex = x + s * gap; E(ex, y, r * 1.05, r * .8); flat('#fff');
      E(ex + .5, y - r * .32, r * .55, r * .5); flat('#4a3424'); E(ex + .5, y - r * .38, r * .27); flat('#0e0a08'); E(ex - r * .15, y - r * .55, r * .14); flat('#fff');
      P(); g.ellipse(ex, y, r * 1.05, r * .8, 0, 3.3, 6.1); line('#2a1a14', 1.6);
    });
  }
  function jimiHead(x, y, r, beard, age) {
    // oreilles
    E(x - r * .98, y + r * .1, r * .16, r * .24); vol(SKIN, x - r, y, r * .3); E(x + r * .98, y + r * .1, r * .16, r * .24); vol(SKIN, x + r, y, r * .3);
    // visage
    P(); g.moveTo(x - r * .92, y - r * .2); g.quadraticCurveTo(x - r * .95, y + r * .75, x - r * .3, y + r * 1.02); g.quadraticCurveTo(x, y + r * 1.12, x + r * .3, y + r * 1.02);
    g.quadraticCurveTo(x + r * .95, y + r * .75, x + r * .92, y - r * .2); g.quadraticCurveTo(x, y - r * 1.15, x - r * .92, y - r * .2); vol(SKIN, x, y, r);
    if (BACK) { // cheveux de dos
      P(); g.ellipse(x, y - r * .15, r * .98, r * .95, 0, 3.0, 6.43); g.lineTo(x + r * .9, y + r * .55); g.quadraticCurveTo(x, y + r * .75, x - r * .9, y + r * .55); g.closePath(); vol(HAIRJ, x, y - r * .3, r, 1.2); return;
    }
    // barbe
    if (beard) {
      var bc = 'rgba(48,32,24,' + (beard > 1 ? .95 : .55) + ')';
      P(); g.moveTo(x - r * .9, y + r * .1); g.quadraticCurveTo(x - r * .9, y + r * .8, x - r * .3, y + r * 1.06); g.quadraticCurveTo(x, y + r * 1.18, x + r * .3, y + r * 1.06);
      g.quadraticCurveTo(x + r * .9, y + r * .8, x + r * .9, y + r * .1); g.quadraticCurveTo(x + r * .7, y + r * .55, x + r * .35, y + r * .55);
      g.quadraticCurveTo(x, y + r * .38, x - r * .35, y + r * .55); g.quadraticCurveTo(x - r * .7, y + r * .55, x - r * .9, y + r * .1); g.fillStyle = bc; g.fill();
      P(); g.moveTo(x - r * .34, y + r * .52); g.quadraticCurveTo(x, y + r * .4, x + r * .34, y + r * .52); line(bc, r * .14);
    }
    // bouche sérieuse
    P(); g.moveTo(x - r * .2, y + r * .66); g.quadraticCurveTo(x, y + r * .62, x + r * .2, y + r * .66); line('#8a4a40', 2.2);
    // nez
    P(); g.moveTo(x - r * .02, y + r * .05); g.quadraticCurveTo(x - r * .16, y + r * .36, x - r * .02, y + r * .4); line('rgba(150,80,60,.7)', 1.8);
    eyesUp(x, y - r * .05, r * .38, r * .2);
    // sourcils
    P(); g.moveTo(x - r * .6, y - r * .32); g.quadraticCurveTo(x - r * .38, y - r * .45, x - r * .14, y - r * .34); line(HAIRJ, r * .1);
    P(); g.moveTo(x + r * .6, y - r * .32); g.quadraticCurveTo(x + r * .38, y - r * .45, x + r * .14, y - r * .34); line(HAIRJ, r * .1);
    glassesJ(x, y - r * .05, r * .62, r * .42, r * .14);
    // cheveux courts plaqués sur le côté, front dégagé (golfes)
    P(); g.moveTo(x - r * .95, y - r * .05); g.quadraticCurveTo(x - r * 1.05, y - r * .9, x - r * .4, y - r * 1.08); g.quadraticCurveTo(x + r * .4, y - r * 1.25, x + r * .95, y - r * .7);
    g.quadraticCurveTo(x + r * 1.02, y - r * .35, x + r * .93, y - r * .05); g.lineTo(x + r * .8, y - r * .45);
    g.quadraticCurveTo(x + r * .62, y - r * .62, x + r * .38, y - r * .55);   // golfe droit
    g.quadraticCurveTo(x + r * .2, y - r * .75, x - r * .1, y - r * .7);       // mèche du dessus
    g.quadraticCurveTo(x - r * .45, y - r * .72, x - r * .55, y - r * .55);    // golfe gauche
    g.quadraticCurveTo(x - r * .78, y - r * .52, x - r * .82, y - r * .3); g.closePath(); vol(HAIRJ, x, y - r * .7, r, 1.1);
    P(); g.moveTo(x - r * .5, y - r * .95); g.quadraticCurveTo(x + r * .1, y - r * 1.08, x + r * .7, y - r * .78); line('rgba(255,230,200,.18)', 2);
  }
  // Jimipix = SURICATE : pas de lunettes, ce sont les taches de son pelage qui en ont la forme
  var MK = '#d8a466', MKD = '#8a5a30', MKB = '#f2dcb4', PATCH = '#2e2018';
  function mkHead(x, y, r, st) {
    // petites oreilles rondes et sombres, basses sur la tête
    E(x - r * .86, y - r * .28, r * .14, r * .17); vol(MKD, x - r * .86, y - r * .3, r * .2); E(x + r * .86, y - r * .28, r * .14, r * .17); vol(MKD, x + r * .86, y - r * .3, r * .2);
    // tête en poire, museau pointu vers le bas
    P(); g.moveTo(x, y - r * .95); g.bezierCurveTo(x + r * .95, y - r * .95, x + r * .98, y + r * .2, x + r * .55, y + r * .55);
    g.quadraticCurveTo(x + r * .2, y + r * 1.05, x, y + r * 1.12); g.quadraticCurveTo(x - r * .2, y + r * 1.05, x - r * .55, y + r * .55);
    g.bezierCurveTo(x - r * .98, y + r * .2, x - r * .95, y - r * .95, x, y - r * .95); vol(MK, x, y, r);
    if (BACK) { P(); g.ellipse(x, y - r * .5, r * .7, r * .45, 0, 0, 7); vol(MKD, x, y - r * .6, r * .7); return; }
    // museau clair
    P(); g.moveTo(x - r * .42, y + r * .35); g.quadraticCurveTo(x, y + r * .2, x + r * .42, y + r * .35); g.quadraticCurveTo(x + r * .3, y + r * .95, x, y + r * 1.08); g.quadraticCurveTo(x - r * .3, y + r * .95, x - r * .42, y + r * .35); vol(MKB, x, y + r * .55, r * .5);
    // "BARBE" : pelage sombre le long de la mâchoire et du menton
    if (st > 0) {
      var bk = st === 2 ? 1 : .6;
      P(); g.moveTo(x - r * .62, y + r * .42); g.quadraticCurveTo(x - r * .45, y + r * .95, x, y + r * 1.13); g.quadraticCurveTo(x + r * .45, y + r * .95, x + r * .62, y + r * .42);
      g.quadraticCurveTo(x + r * .4, y + r * .85, x, y + r * .92); g.quadraticCurveTo(x - r * .4, y + r * .85, x - r * .62, y + r * .42); g.fillStyle = 'rgba(56,36,24,' + bk + ')'; g.fill();
      for (var i = -3; i <= 3; i++) { P(); g.moveTo(x + i * r * .12, y + r * (.92 + Math.abs(i) * -.04)); g.lineTo(x + i * r * .13, y + r * (1.04 - Math.abs(i) * .05)); line('rgba(30,20,14,' + bk + ')', 1.4); }
    }
    // TACHES-LUNETTES : deux rectangles arrondis sombres reliés par un pont sur le museau
    var gy = y - r * .08, gw = r * .56, gh = r * .4, gx = r * .08;
    P(); g.roundRect ? g.roundRect(x - gx - gw, gy - gh / 2, gw, gh, r * .1) : g.rect(x - gx - gw, gy - gh / 2, gw, gh); vol(PATCH, x - gx - gw / 2, gy, gw * .7);
    P(); g.roundRect ? g.roundRect(x + gx, gy - gh / 2, gw, gh, r * .1) : g.rect(x + gx, gy - gh / 2, gw, gh); vol(PATCH, x + gx + gw / 2, gy, gw * .7);
    P(); g.moveTo(x - gx - 1, gy - gh * .2); g.quadraticCurveTo(x, gy - gh * .32, x + gx + 1, gy - gh * .2); line(PATCH, r * .1);
    P(); g.moveTo(x - gx - gw, gy - gh * .1); g.lineTo(x - r * .95, gy - gh * .25); g.moveTo(x + gx + gw, gy - gh * .1); g.lineTo(x + r * .95, gy - gh * .25); line(PATCH, r * .07);
    // yeux qui regardent vers le haut, dans les taches
    [-1, 1].forEach(function (s2) {
      var ex = x + s2 * (gx + gw / 2), ey = gy + gh * .02, er = r * .15;
      var pp0 = PART; PART = 'e'; E(ex, ey, er * 1.25, er); flat('#f8f0e0');
      E(ex, ey - er * .38, er * .68, er * .62); var ig = g.createRadialGradient(ex, ey - er * .5, 1, ex, ey - er * .4, er * .7); ig.addColorStop(0, '#c08040'); ig.addColorStop(1, '#4a2a14'); g.fillStyle = ig; g.fill();
      E(ex, ey - er * .46, er * .34); flat('#0a0604'); E(ex - er * .28, ey - er * .7, er * .17); flat('#fff'); E(ex + er * .2, ey - er * .25, er * .08); flat('#fff'); PART = pp0;
      P(); g.ellipse(ex, ey, er * 1.25, er, 0, 3.4, 6.0); line('#120a06', 1.4);
    });
    // nez + bouche
    E(x, y + r * .72, r * .13, r * .09); vol('#2a1a14', x, y + r * .7, r * .12);
    P(); g.moveTo(x, y + r * .8); g.lineTo(x, y + r * .88); g.moveTo(x - r * .12, y + r * .93); g.quadraticCurveTo(x, y + r * .88, x + r * .12, y + r * .93); line('#2a1810', 1.6);
    // sourcils sombres
    P(); g.moveTo(x - gx - gw, gy - gh * .85); g.quadraticCurveTo(x - gx - gw / 2, gy - gh * 1.15, x - gx, gy - gh * .8); g.moveTo(x + gx + gw, gy - gh * .85); g.quadraticCurveTo(x + gx + gw / 2, gy - gh * 1.15, x + gx, gy - gh * .8); line(PATCH, r * .08);
  }
  function mkHair(x, y, r, st) { // touffe sombre plaquée sur le côté, front dégagé (comme sur la photo)
    if (st === 0) { P(); g.moveTo(x - r * .2, y - r * .9); g.quadraticCurveTo(x + r * .1, y - r * 1.3, x + r * .45, y - r * 1.05); g.quadraticCurveTo(x + r * .2, y - r * 1.0, x + r * .1, y - r * .85); g.closePath(); vol(HAIRJ, x, y - r, r * .4); return; }
    P(); g.moveTo(x - r * .75, y - r * .55); g.quadraticCurveTo(x - r * .8, y - r * 1.12, x - r * .1, y - r * 1.18); g.quadraticCurveTo(x + r * .6, y - r * 1.22, x + r * .9, y - r * .75);
    g.quadraticCurveTo(x + r * .7, y - r * .78, x + r * .5, y - r * .66); g.quadraticCurveTo(x + r * .25, y - r * .88, x - r * .05, y - r * .82);
    g.quadraticCurveTo(x - r * .4, y - r * .82, x - r * .5, y - r * .7); g.quadraticCurveTo(x - r * .66, y - r * .66, x - r * .75, y - r * .55); vol(HAIRJ, x, y - r, r * .8, 1.2);
    for (var i = 0; i < 6; i++) { P(); g.moveTo(x - r * .6 + i * r * .22, y - r * 1.05); g.quadraticCurveTo(x - r * .45 + i * r * .25, y - r * 1.12, x - r * .3 + i * r * .25, y - r * .9); line('rgba(255,220,190,.16)', 1.3); }
  }
  function hoodRuff(x, y, w, col) { // col de fourrure orange en forme de capuche de sweat, avec les 2 cordons
    P(); g.moveTo(x - w, y - w * .1); g.quadraticCurveTo(x - w * 1.1, y + w * .5, x - w * .35, y + w * .55); g.quadraticCurveTo(x, y + w * .35, x + w * .35, y + w * .55);
    g.quadraticCurveTo(x + w * 1.1, y + w * .5, x + w, y - w * .1); g.quadraticCurveTo(x, y + w * .2, x - w, y - w * .1); vol(col, x, y + w * .2, w);
    for (var i = 0; i < 7; i++) { P(); g.moveTo(x - w * .9 + i * w * .3, y + w * .05 + Math.abs(i - 3) * -w * .03); g.lineTo(x - w * .85 + i * w * .3, y + w * .3); line(sh(col, -.25), 1.3); }
    if (!BACK) { P(); g.moveTo(x - w * .2, y + w * .4); g.lineTo(x - w * .24, y + w * .85); g.moveTo(x + w * .2, y + w * .4); g.lineTo(x + w * .24, y + w * .85); line('#f8f0e0', 2.4); E(x - w * .24, y + w * .88, 2.4); flat('#f8f0e0'); E(x + w * .24, y + w * .88, 2.4); flat('#f8f0e0'); }
  }
  function mkTail(x, y, s, fl) { P(); g.moveTo(x, y); g.bezierCurveTo(x + s * 30, y + 6, x + s * 44, y - 20, x + s * 40, y - 48); line(MK, 7); P(); g.moveTo(x + s * 36, y - 30); g.lineTo(x + s * 40, y - 48); line(PATCH, 6); flame(x + s * 40, y - 54, fl, s * .3); }
  function drawJimi(st) {
    if (st === 0) { // Pixou : bébé suricate assis
      mkTail(98, 146, 1, 9);
      E(80, 128, 30, 28); vol(MK, 80, 124, 32); if (!BACK) { E(80, 134, 18, 18); vol(MKB, 80, 132, 20); }
      E(62, 152, 11, 6); vol(MKD, 62, 152, 11); E(98, 152, 11, 6); vol(MKD, 98, 152, 11);
      E(70, 120, 6, 9); vol(MK, 70, 118, 8); E(90, 120, 6, 9); vol(MK, 90, 118, 8);
      mkHead(80, 76, 34, 0); mkHair(80, 76, 34, 0);
      return;
    }
    if (st === 1) { // Pixflam : jeune suricate debout, col-capuche orange
      mkTail(100, 140, 1, 13);
      P(); g.moveTo(80, 82); g.bezierCurveTo(112, 88, 110, 146, 80, 148); g.bezierCurveTo(50, 146, 48, 88, 80, 82); vol(MK, 80, 112, 36);
      if (!BACK) { P(); g.moveTo(80, 98); g.bezierCurveTo(98, 104, 96, 142, 80, 144); g.bezierCurveTo(64, 142, 62, 104, 80, 98); vol(MKB, 80, 120, 24); }
      E(66, 152, 12, 6); vol(MKD, 66, 152, 12); E(94, 152, 12, 6); vol(MKD, 94, 152, 12);
      P(); g.moveTo(62, 104); g.quadraticCurveTo(60, 116, 70, 118); line(MK, 8); P(); g.moveTo(98, 104); g.quadraticCurveTo(100, 116, 90, 118); line(MK, 8);
      flame(70, 116, 5, 0); flame(90, 116, 5, 0);
      hoodRuff(80, 84, 26, HOOD);
      mkHead(80, 54, 30, 1); mkHair(80, 54, 30, 1);
      return;
    }
    // JIMIPIX : suricate sentinelle debout, mi-homme mi-monstro
    g.save(); g.globalAlpha = .5; for (var i = 0; i < 8; i++) flame(80 + Math.cos(i * .8) * 64, 104 + Math.sin(i * 1.3) * 40, 6 + i % 3 * 3, 0); g.restore();
    mkTail(98, 146, 1, 15);
    // jambes de suricate
    P(); g.moveTo(64, 126); g.quadraticCurveTo(58, 140, 62, 152); line(MKD, 12); P(); g.moveTo(96, 126); g.quadraticCurveTo(102, 140, 98, 152); line(MKD, 12);
    E(60, 154, 13, 5); vol(PATCH, 60, 154, 12); E(100, 154, 13, 5); vol(PATCH, 100, 154, 12);
    // corps long et fin, rayures sombres sur le dos (visibles sur les côtés)
    P(); g.moveTo(80, 70); g.bezierCurveTo(116, 76, 116, 140, 80, 140); g.bezierCurveTo(44, 140, 44, 76, 80, 70); vol(MK, 80, 104, 42);
    for (var k = 0; k < 4; k++) { P(); g.moveTo(52 + k * 2, 92 + k * 11); g.quadraticCurveTo(58, 96 + k * 11, 60, 100 + k * 11); g.moveTo(108 - k * 2, 92 + k * 11); g.quadraticCurveTo(102, 96 + k * 11, 100, 100 + k * 11); line(MKD, 2.2); }
    if (!BACK) { P(); g.moveTo(80, 86); g.bezierCurveTo(100, 92, 98, 136, 80, 138); g.bezierCurveTo(62, 136, 60, 92, 80, 86); vol(MKB, 80, 112, 26); }
    // bras pliés devant, mains de feu (pose de guetteur)
    P(); g.moveTo(58, 92); g.quadraticCurveTo(50, 108, 66, 112); line(MK, 10); P(); g.moveTo(102, 92); g.quadraticCurveTo(110, 108, 94, 112); line(MK, 10);
    E(68, 112, 6); vol(MKD, 68, 112, 6); E(92, 112, 6); vol(MKD, 92, 112, 6);
    flame(68, 106, 8, -.15); flame(92, 106, 8, .15);
    hoodRuff(80, 74, 34, HOOD);
    mkHead(80, 42, 32, 2); mkHair(80, 42, 32, 2);
    // deux petites cornes de feu (le côté monstro)
    flame(58, 14, 6, -.5); flame(102, 14, 6, .5);
  }
  // ---------------- STARTERS EAU : Gouttifrise → Frisoulot → DAYMONDES ----------------
  var AFRO = '#17131a', SKIND = '#e4b090', TEE = '#6c6a48', WATER = '#3d8ee8';
  function stache(x, y, w, k) { // grosse moustache en guidon
    if (BACK) return;
    P(); g.moveTo(x, y - w * .05);
    g.bezierCurveTo(x - w * .35, y - w * .28, x - w * .75, y - w * .1, x - w * .9, y + w * .15);
    g.bezierCurveTo(x - w * 1.02, y + w * .35, x - w * 1.1, y + w * .05, x - w * 1.0, y - w * .08);
    g.bezierCurveTo(x - w * 1.0, y + w * .3, x - w * .7, y + w * .32, x - w * .5, y + w * .2);
    g.quadraticCurveTo(x - w * .2, y + w * .12, x, y + w * .16);
    g.quadraticCurveTo(x + w * .2, y + w * .12, x + w * .5, y + w * .2);
    g.bezierCurveTo(x + w * .7, y + w * .32, x + w * 1.0, y + w * .3, x + w * 1.0, y - w * .08);
    g.bezierCurveTo(x + w * 1.1, y + w * .05, x + w * 1.02, y + w * .35, x + w * .9, y + w * .15);
    g.bezierCurveTo(x + w * .75, y - w * .1, x + w * .35, y - w * .28, x, y - w * .05);
    vol(AFRO, x, y, w * .8, 1.5);
    for (var i = -4; i <= 4; i++) { if (!i) continue; P(); g.moveTo(x + i * w * .1, y); g.lineTo(x + i * w * .13, y + w * .14); line('rgba(255,255,255,.13)', 1); }
  }
  function sleepyEyes(x, y, gap, r) {
    if (BACK) return;
    [-1, 1].forEach(function (s) {
      var ex = x + s * gap; E(ex, y, r * 1.1, r * .75); flat('#fff');
      E(ex, y + r * .15, r * .55); flat('#5a3a22'); E(ex, y + r * .15, r * .28); flat('#0d0907');
      // paupière lourde (regard posé)
      P(); g.ellipse(ex, y, r * 1.14, r * .8, 0, 3.14, 6.29); g.lineTo(ex + r * 1.14, y - r * .02); g.closePath(); flat(sh(SKIND, -.1));
      P(); g.moveTo(ex - r * 1.12, y + r * .02); g.quadraticCurveTo(ex, y - r * .25, ex + r * 1.12, y + r * .02); line('#2a1810', 2);
      P(); g.moveTo(ex - r * 1.0, y + r * .7); g.quadraticCurveTo(ex, y + r * .95, ex + r * .9, y + r * .65); line('rgba(120,70,50,.45)', 1.3);
    });
  }
  // DAYMONDES (d'après la photo) : visage fin et allongé, cheveux courts, barbe légère, yeux bruns au regard posé,
  // nez droit un peu long, lèvres fines et PETIT SOURIRE TIMIDE ; côté monstro : oreilles-nageoires, écailles aux tempes, ouïes au cou
  var DSK = '#e2b090', DHR = '#2a1d17';
  function desEyes(x, y, gap, r, look) {
    if (BACK) return;
    part('e', function () { [-1, 1].forEach(function (s) {
      var ex = x + s * gap, ey = y + (s > 0 ? r * .05 : 0);
      P(); g.moveTo(ex - r * 1.15, ey + r * .1); g.quadraticCurveTo(ex - r * .2, ey - r * .95, ex + r * 1.1, ey + r * .05 + (s > 0 ? r * .12 : r * .05)); g.quadraticCurveTo(ex, ey + r * .78, ex - r * 1.15, ey + r * .1); flat('#fbf4ee');
      g.save(); P(); g.moveTo(ex - r * 1.15, ey + r * .1); g.quadraticCurveTo(ex - r * .2, ey - r * .95, ex + r * 1.1, ey + r * .05 + (s > 0 ? r * .12 : r * .05)); g.quadraticCurveTo(ex, ey + r * .78, ex - r * 1.15, ey + r * .1); g.clip();
      var ix = ex + (look || 0) * r * .25, iy = ey + r * .08;
      E(ix, iy, r * .62); var ig = g.createRadialGradient(ix, iy, r * .1, ix, iy, r * .62); ig.addColorStop(0, '#8a5a34'); ig.addColorStop(.7, '#5a3820'); ig.addColorStop(1, '#2e1c10'); g.fillStyle = ig; g.fill();
      E(ix, iy, r * .3); flat('#0e0805'); E(ix - r * .22, iy - r * .22, r * .18); flat('#fff'); E(ix + r * .2, iy + r * .2, r * .07); flat('rgba(255,255,255,.8)');
      // paupière du haut un peu tombante (regard posé, l'air timide)
      P(); g.moveTo(ex - r * 1.3, ey - r * .7); g.lineTo(ex + r * 1.3, ey - r * .7); g.lineTo(ex + r * 1.3, ey - r * .12 + (s > 0 ? r * .1 : r * .04)); g.quadraticCurveTo(ex, ey - r * .58, ex - r * 1.3, ey - r * .1); g.closePath(); flat(sh(DSK, -.06));
      g.restore();
      P(); g.moveTo(ex - r * 1.15, ey + r * .05); g.quadraticCurveTo(ex - r * .1, ey - r * .52, ex + r * 1.12, ey - r * .05 + (s > 0 ? r * .14 : r * .07)); line('#2a1810', r * .28);
      P(); g.moveTo(ex - r * .9, ey + r * .55); g.quadraticCurveTo(ex, ey + r * .82, ex + r * .9, ey + r * .48); line('rgba(150,90,70,.4)', r * .16); // cernes
    }); });
  }
  function desHead(x, y, r, st, tilt) {
    st = st === undefined ? 2 : st; tilt = tilt || 0;
    g.save(); g.translate(x, y); g.rotate(tilt); g.translate(-x, -y);
    // oreilles-nageoires (le côté monstro)
    [-1, 1].forEach(function (s) { P(); g.moveTo(x + s * r * .74, y - r * .05); g.quadraticCurveTo(x + s * r * 1.32, y - r * .42, x + s * r * 1.28, y + r * .05); g.quadraticCurveTo(x + s * r * 1.14, y + r * .26, x + s * r * .76, y + r * .32); g.closePath(); vol('#5cb8f0', x + s * r, y, r * .4); line('#1e5aa8', 1.2); for (var k = 0; k < 3; k++) { P(); g.moveTo(x + s * r * .8, y + r * (.02 + k * .1)); g.lineTo(x + s * r * (1.2 - k * .04), y - r * (.3 - k * .14)); line('rgba(20,80,160,.5)', 1); } });
    // visage fin, allongé, menton étroit
    var fp = function () { P(); g.moveTo(x - r * .74, y - r * .4); g.bezierCurveTo(x - r * .82, y + r * .3, x - r * .62, y + r * .86, x - r * .26, y + r * 1.12); g.quadraticCurveTo(x, y + r * 1.24, x + r * .26, y + r * 1.12); g.bezierCurveTo(x + r * .62, y + r * .86, x + r * .82, y + r * .3, x + r * .74, y - r * .4); g.quadraticCurveTo(x, y - r * 1.12, x - r * .74, y - r * .4); };
    if (BACK) { E(x, y + r * .55, r * .5, r * .5); vol(DSK, x, y + r * .5, r * .6); E(x, y - r * .1, r * .84, r * .92); vol(DHR, x - r * .1, y - r * .5, r * 1.0, 1.1); texIn('fur', DHR, x, y - r * .1, r * .84, r * .92, 3, function () { E(x, y - r * .1, r * .84, r * .92); }); E(x, y - r * .1, r * .84, r * .92); line('#140c08', 1); P(); g.moveTo(x - r * .5, y + r * .7); g.quadraticCurveTo(x, y + r * .86, x + r * .5, y + r * .7); line('rgba(20,12,8,.5)', 2); g.restore(); return; }
    fp(); vol(DSK, x - r * .1, y + r * .05, r * 1.05);
    // joues un peu creuses (il est fin)
    [-1, 1].forEach(function (s) { E(x + s * r * .5, y + r * .55, r * .16, r * .3, s * .2); g.fillStyle = 'rgba(150,90,70,.16)'; g.fill(); });
    // écailles bleues aux tempes
    if (!BACK) [-1, 1].forEach(function (s) { for (var k = 0; k < 2; k++) { P(); g.arc(x + s * r * .7, y + r * (.02 + k * .1), r * .05, .3, 2.8); line('rgba(40,130,220,.45)', .9); } });
    // barbe légère (menton, mâchoire, au-dessus de la lèvre) : sur la photo elle est courte et douce
    if (!BACK && st > 0) { g.save(); fp(); g.clip(); var bA = st === 2 ? .42 : .18;
      P(); g.moveTo(x - r * .72, y + r * .35); g.bezierCurveTo(x - r * .6, y + r * .9, x - r * .3, y + r * 1.2, x, y + r * 1.22); g.bezierCurveTo(x + r * .3, y + r * 1.2, x + r * .6, y + r * .9, x + r * .72, y + r * .35); g.quadraticCurveTo(x + r * .5, y + r * .72, x + r * .24, y + r * .74); g.quadraticCurveTo(x, y + r * .7, x - r * .24, y + r * .74); g.quadraticCurveTo(x - r * .5, y + r * .72, x - r * .72, y + r * .35); g.fillStyle = 'rgba(60,40,30,' + bA + ')'; g.fill();
      P(); g.moveTo(x - r * .3, y + r * .62); g.quadraticCurveTo(x, y + r * .54, x + r * .3, y + r * .62); g.quadraticCurveTo(x, y + r * .64, x - r * .3, y + r * .62); g.fillStyle = 'rgba(60,40,30,' + (bA * .9) + ')'; g.fill();
      var rr = rng(91); for (var d = 0; d < 70; d++) { var a = rr() * Math.PI, rad = r * (.62 + rr() * .5), dx = x + Math.cos(a) * rad * .78, dy = y + r * .35 + Math.sin(a) * rad * .85; E(dx, dy, .55); flat('rgba(40,26,20,' + (bA * 1.2) + ')'); }
      g.restore(); }
    // cheveux courts, châtain foncé, petite frange, les côtés courts
    var hp = function () { P(); g.moveTo(x - r * .76, y - r * .22); g.quadraticCurveTo(x - r * .9, y - r * .98, x - r * .1, y - r * 1.08); g.quadraticCurveTo(x + r * .72, y - r * 1.1, x + r * .8, y - r * .3); g.quadraticCurveTo(x + r * .74, y - r * .5, x + r * .5, y - r * .58); g.quadraticCurveTo(x + r * .2, y - r * .46, x - r * .1, y - r * .6); g.quadraticCurveTo(x - r * .34, y - r * .48, x - r * .52, y - r * .56); g.quadraticCurveTo(x - r * .7, y - r * .45, x - r * .76, y - r * .22); };
    if (BACK) { E(x, y - r * .2, r * .8, r * .85); vol(DHR, x, y - r * .5, r * .9, 1.2); texIn('fur', DHR, x, y - r * .3, r * .8, r * .8, 3, function () { E(x, y - r * .2, r * .8, r * .85); }); g.restore(); return; }
    hp(); vol(DHR, x - r * .1, y - r * .8, r * .9, 1.1); texIn('fur', DHR, x, y - r * .8, r * .8, r * .4, 5, hp); hp(); line('#140c08', 1);
    // sourcils droits, un peu épais, à peine relevés au milieu (air gentil, un peu gêné)
    [-1, 1].forEach(function (s) { P(); g.moveTo(x + s * r * .62, y - r * .3 + (s > 0 ? r * .04 : 0)); g.quadraticCurveTo(x + s * r * .4, y - r * .4, x + s * r * .12, y - r * .36); line(DHR, r * .11); });
    desEyes(x, y - r * .1, r * .36, r * .17, .05);
    // nez droit, un peu long, bout arrondi
    P(); g.moveTo(x - r * .04, y - r * .08); g.quadraticCurveTo(x - r * .1, y + r * .3, x - r * .12, y + r * .4); g.quadraticCurveTo(x - r * .1, y + r * .5, x, y + r * .5); g.quadraticCurveTo(x + r * .12, y + r * .5, x + r * .13, y + r * .4); g.quadraticCurveTo(x + r * .08, y + r * .28, x + r * .05, y - r * .08); vol(sh(DSK, -.04), x + r * .02, y + r * .3, r * .3);
    E(x - r * .07, y + r * .45, r * .045, r * .025); flat('rgba(110,60,50,.6)'); E(x + r * .08, y + r * .45, r * .045, r * .025); flat('rgba(110,60,50,.6)');
    P(); g.moveTo(x + r * .06, y + r * .05); g.quadraticCurveTo(x + r * .1, y + r * .3, x + r * .11, y + r * .38); line('rgba(255,235,220,.5)', 1.1);
    // PETIT SOURIRE TIMIDE : bouche fermée, un coin qui remonte, petite fossette
    P(); g.moveTo(x - r * .2, y + r * .76); g.quadraticCurveTo(x - r * .02, y + r * .84, x + r * .2, y + r * .7); line('#8a4a40', r * .07);
    P(); g.moveTo(x - r * .15, y + r * .8); g.quadraticCurveTo(x, y + r * .88, x + r * .13, y + r * .79); line('rgba(200,110,100,.5)', r * .05);
    P(); g.arc(x + r * .25, y + r * .68, r * .05, -.3, 1.7); line('rgba(120,60,50,.55)', 1);
    // petites joues roses (il est gêné)
    [-1, 1].forEach(function (s) { E(x + s * r * .48, y + r * .38, r * .15, r * .08); g.fillStyle = 'rgba(240,110,120,.35)'; g.fill(); });
    g.restore();
  }
  function drawDes(st) {
    if (st === 0) { // Gouttifrise : une goutte d'eau, sa petite mèche, ses yeux posés et son sourire timide
      P(); g.moveTo(80, 40); g.bezierCurveTo(124, 90, 124, 152, 80, 152); g.bezierCurveTo(36, 152, 36, 90, 80, 40); vol(WATER, 80, 110, 52);
      texIn('gloss', WATER, 80, 110, 40, 44, 3, function () { P(); g.moveTo(80, 40); g.bezierCurveTo(124, 90, 124, 152, 80, 152); g.bezierCurveTo(36, 152, 36, 90, 80, 40); });
      part('h', function () { P(); g.moveTo(70, 54); g.quadraticCurveTo(76, 34, 94, 42); g.quadraticCurveTo(84, 44, 84, 58); g.closePath(); vol(DHR, 82, 46, 12); });
      if (!BACK) { var SK0 = DSK; DSK = '#4f9ef0'; desEyes(80, 102, 15, 7.5, .05); DSK = SK0;
        P(); g.moveTo(72, 126); g.quadraticCurveTo(80, 131, 90, 123); line('#123a80', 2.6); P(); g.arc(92, 122, 2, -.3, 1.7); line('#123a80', 1.2);
        [-1, 1].forEach(function (s) { E(80 + s * 20, 118, 6, 3); g.fillStyle = 'rgba(255,140,170,.45)'; g.fill(); }); }
      return;
    }
    if (st === 1) { // Frisoulot : un ado têtard, tout fin, qui se tient les mains devant lui, gêné
      tailFin(96, 140, 1, 18);
      [-1, 1].forEach(function (s) { P(); g.moveTo(80 + s * 7, 124); g.quadraticCurveTo(80 + s * 4, 138, 80 + s * 12, 152); line('#1e5aa8', 7.5); P(); g.moveTo(80 + s * 7, 124); g.quadraticCurveTo(80 + s * 4, 138, 80 + s * 12, 152); line('#3a9ae8', 5); P(); g.moveTo(80 + s * 2, 155); g.lineTo(80 + s * 22, 155); g.lineTo(80 + s * 13, 147); g.closePath(); vol('#64c8ff', 80 + s * 13, 152, 9); });
      var bp = function () { P(); g.moveTo(69, 92); g.quadraticCurveTo(80, 88, 91, 92); g.quadraticCurveTo(95, 112, 89, 126); g.quadraticCurveTo(80, 130, 71, 126); g.quadraticCurveTo(65, 112, 69, 92); };
      bp(); vol('#3a9ae8', 80, 108, 22); texIn('scale', '#3a9ae8', 80, 110, 14, 20, 4, bp); bp(); line('#1e5aa8', 1.2);
      if (!BACK) { E(80, 112, 7, 11); vol('#c4ecff', 80, 110, 9); }
      if (BACK) part('t', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(80 + s * 10, 96); g.quadraticCurveTo(80 + s * 17, 106, 80 + s * 15, 118); line('#1e5aa8', 6.5); P(); g.moveTo(80 + s * 10, 96); g.quadraticCurveTo(80 + s * 17, 106, 80 + s * 15, 118); line('#3a9ae8', 4.4); }); });
      else part('t', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(80 + s * 10, 96); g.quadraticCurveTo(80 + s * 18, 108, 80 + s * 4, 116); line('#1e5aa8', 6.5); P(); g.moveTo(80 + s * 10, 96); g.quadraticCurveTo(80 + s * 18, 108, 80 + s * 4, 116); line('#3a9ae8', 4.4); }); E(80, 117, 6, 4.5); vol('#2a7ad0', 80, 117, 6); });
      P(); g.moveTo(76, 84); g.lineTo(76, 92); g.moveTo(84, 84); g.lineTo(84, 92); line(DSK, 6);
      part('h', function () { desHead(80, 62, 25, 1, -.1); });
      return;
    }
    // DAYMONDES : grand, TOUT FIN, un peu voûté, une main derrière la tête (il est gêné) et ce petit sourire timide
    tailFin(94, 146, 1, 24);
    // jambes longues et fines, genoux un peu rentrés (rigolo)
    [-1, 1].forEach(function (s) { P(); g.moveTo(80 + s * 7, 116); g.quadraticCurveTo(80 + s * 3, 134, 80 + s * 11, 152); line('#1e5aa8', 8); P(); g.moveTo(80 + s * 7, 116); g.quadraticCurveTo(80 + s * 3, 134, 80 + s * 11, 152); line('#3a9ae8', 5.5); E(80 + s * 4, 133, 3.6, 3); vol('#3a9ae8', 80 + s * 4, 133, 4); P(); g.moveTo(80 + s * 1, 156); g.lineTo(80 + s * 24, 156); g.lineTo(80 + s * 12, 147); g.closePath(); vol('#64c8ff', 80 + s * 12, 153, 11); line('#1e5aa8', 1); });
    // bras levé : la main palmée derrière la tête (dessiné avant la tête)
    part('t', function () { P(); g.moveTo(92, 80); g.quadraticCurveTo(114, 76, 112, 58); g.quadraticCurveTo(110, 44, 98, 38); line('#1e5aa8', 7.5); P(); g.moveTo(92, 80); g.quadraticCurveTo(114, 76, 112, 58); g.quadraticCurveTo(110, 44, 98, 38); line('#3a9ae8', 5.2); E(97, 36, 7, 6); vol('#2a7ad0', 97, 36, 7); });
    // torse mince et voûté
    var tp = function () { P(); g.moveTo(66, 80); g.quadraticCurveTo(80, 74, 94, 80); g.quadraticCurveTo(95, 100, 88, 118); g.quadraticCurveTo(80, 122, 72, 118); g.quadraticCurveTo(65, 100, 66, 80); };
    tp(); vol('#3a9ae8', 80, 98, 26); texIn('scale', '#3a9ae8', 80, 100, 15, 22, 8, tp); tp(); line('#1e5aa8', 1.3);
    if (!BACK) { P(); g.moveTo(74, 86); g.quadraticCurveTo(80, 83, 86, 86); g.quadraticCurveTo(87, 106, 80, 116); g.quadraticCurveTo(73, 106, 74, 86); vol('#c4ecff', 80, 100, 14); for (var pl = 0; pl < 4; pl++) { P(); g.moveTo(75, 92 + pl * 6); g.quadraticCurveTo(80, 94 + pl * 6, 85, 92 + pl * 6); line('rgba(40,110,190,.4)', 1); } }
    else crest(80, 80, 5, 9);
    // l'autre bras qui pend, la main qui tient le coude (posture timide)
    if (BACK) part('t', function () { P(); g.moveTo(68, 82); g.quadraticCurveTo(58, 98, 62, 114); line('#1e5aa8', 7.5); P(); g.moveTo(68, 82); g.quadraticCurveTo(58, 98, 62, 114); line('#3a9ae8', 5.2); E(62, 116, 5.5, 5); vol('#2a7ad0', 62, 116, 6); });
    else part('t', function () { P(); g.moveTo(68, 82); g.quadraticCurveTo(58, 96, 66, 110); g.quadraticCurveTo(74, 112, 84, 104); line('#1e5aa8', 7.5); P(); g.moveTo(68, 82); g.quadraticCurveTo(58, 96, 66, 110); g.quadraticCurveTo(74, 112, 84, 104); line('#3a9ae8', 5.2); E(85, 103, 6, 5); vol('#2a7ad0', 85, 103, 6); });
    // petite nageoire dans le dos + ouïes au cou
    part('t', function () { P(); g.moveTo(66, 84); g.quadraticCurveTo(52, 80, 50, 92); g.quadraticCurveTo(58, 92, 66, 96); g.closePath(); vol('#64c8ff', 58, 88, 9); });
    // cou fin
    P(); g.moveTo(76, 70); g.lineTo(76, 80); g.moveTo(84, 70); g.lineTo(84, 80); line(DSK, 8);
    if (!BACK) for (var gi = 0; gi < 3; gi++) { P(); g.moveTo(76.5, 72 + gi * 2.6); g.lineTo(79, 73.5 + gi * 2.6); line('rgba(60,120,190,.7)', 1); }
    part('h', function () { desHead(80, 48, 26, 2, -.12); });
    // les doigts qui grattent la tête, par-dessus les cheveux
    if (!BACK) part('t', function () { for (var f = 0; f < 3; f++) { P(); g.moveTo(96 + f * 1.5, 34 + f * 2.5); g.lineTo(89 + f * 1.5, 30 + f * 3); line('#1e5aa8', 4); P(); g.moveTo(96 + f * 1.5, 34 + f * 2.5); g.lineTo(89 + f * 1.5, 30 + f * 3); line('#3a9ae8', 2.6); } });
  }
  function scales(x, y, rx, ry) { for (var j = 0; j < 4; j++) for (var i = 0; i < 4; i++) { P(); g.arc(x - rx * .6 + i * rx * .4 + (j % 2) * rx * .2, y - ry * .6 + j * ry * .38, rx * .18, .2, 2.9); line('rgba(60,140,200,.35)', 1.2); } }
  function crest(x, y, n, s) { for (var i = 0; i < n; i++) { var yy = y - i * s * .55; poly([x - 5, yy + s * .3, x + 2, yy - s * .7, x + 6, yy + s * .3]); vol('#64c8ff', x, yy, s * .6); } }
  function bigFin(x, y, s) { P(); g.moveTo(x + s * 4, y - 16); g.quadraticCurveTo(x - s * 16, y - 6, x - s * 12, y + 18); g.quadraticCurveTo(x - s * 4, y + 8, x + s * 6, y + 14); g.closePath(); vol('#64c8ff', x, y, 16); for (var i = 0; i < 3; i++) { P(); g.moveTo(x + s * 2, y - 8 + i * 8); g.lineTo(x - s * 10, y - 4 + i * 9); line('rgba(30,100,170,.5)', 1.3); } }
  function webHand(x, y, s) { E(x, y, 10, 9); vol('#2a7ad0', x, y, 10); for (var i = -1; i <= 1; i++) { E(x + i * 6, y + 9, 3.5, 5); vol('#2a7ad0', x + i * 6, y + 9, 4); } P(); g.moveTo(x - 8, y + 6); g.quadraticCurveTo(x, y + 13, x + 8, y + 6); g.fillStyle = 'rgba(140,210,255,.6)'; g.fill(); }
  function tailFin(x, y, s, w) { P(); g.moveTo(x, y); g.bezierCurveTo(x + s * w, y + 4, x + s * w * 1.3, y - w * .6, x + s * w * 1.1, y - w * 1.2); line('#2a7ad0', w * .4); P(); g.moveTo(x + s * w * 1.1, y - w * 1.2); g.quadraticCurveTo(x + s * w * 1.7, y - w * 1.6, x + s * w * 1.8, y - w * .9); g.quadraticCurveTo(x + s * w * 1.4, y - w * 1.1, x + s * w * 1.25, y - w * .7); g.closePath(); vol('#64c8ff', x + s * w * 1.4, y - w * 1.1, w * .5); }
  function leafFin(x, y, s) { P(); g.moveTo(x, y - 10); g.quadraticCurveTo(x + s * 14, y - 4, x + s * 12, y + 10); g.quadraticCurveTo(x + s * 6, y + 4, x, y + 8); g.closePath(); vol('#58b8f8', x, y, 12); }

  // ---------------- STARTERS PLANTE/TÉNÈBRES : Chatouille → Chaminette → CHACHA ----------------
  var FUR = '#f4f2f0', GREY = '#8c919b';
  function catHead(x, y, r, st) {
    // oreilles : gauche blanche, droite grise (comme Chacha)
    poly([x - r * .95, y - r * .25, x - r * .78, y - r * 1.25, x - r * .2, y - r * .78]); vol(FUR, x - r * .6, y - r * .8, r * .6);
    poly([x - r * .82, y - r * .4, x - r * .72, y - r * 1.02, x - r * .38, y - r * .74]); flat(BACK ? sh(FUR, -.1) : '#f2a8b0');
    poly([x + r * .95, y - r * .25, x + r * .78, y - r * 1.25, x + r * .2, y - r * .78]); vol(GREY, x + r * .6, y - r * .8, r * .6);
    poly([x + r * .82, y - r * .4, x + r * .72, y - r * 1.02, x + r * .38, y - r * .74]); flat(BACK ? sh(GREY, -.1) : '#e098a4');
    // grosses joues duveteuses (bouille large comme sur la photo)
    [-1, 1].forEach(function (s3) { for (var t = 0; t < 4; t++) { poly([x + s3 * r * .85, y + r * (.05 + t * .16), x + s3 * r * (1.28 - t * .04), y + r * (.18 + t * .15), x + s3 * r * .85, y + r * (.26 + t * .16)]); flat(s3 < 0 ? FUR : (t < 2 ? GREY : FUR)); } });
    E(x, y + r * .06, r * 1.1, r * .95); vol(FUR, x, y, r * 1.1);
    // taches grises : dessus de la tête et autour de l'œil gauche, joue droite
    g.save(); E(x, y, r * 1.05, r * .92); g.clip();
    P(); g.moveTo(x - r * 1.1, y - r * .1); g.quadraticCurveTo(x - r * .8, y - r * 1.1, x - r * .1, y - r * .95); g.quadraticCurveTo(x - r * .05, y - r * .5, x - r * .1, y - r * .25);
    g.quadraticCurveTo(x - r * .25, y + r * .2, x - r * .6, y + r * .15); g.quadraticCurveTo(x - r * .95, y + r * .2, x - r * 1.1, y - r * .1); vol(GREY, x - r * .5, y - r * .4, r * .7);
    P(); g.ellipse(x + r * .1, y - r * .85, r * .35, r * .22, -.2, 0, 7); flat(GREY);
    P(); g.moveTo(x + r * 1.1, y - r * .35); g.quadraticCurveTo(x + r * .75, y - r * .2, x + r * .7, y + r * .35); g.quadraticCurveTo(x + r * .9, y + r * .6, x + r * 1.1, y + r * .45); g.closePath(); vol(GREY, x + r * .9, y, r * .4);
    if (BACK) { E(x, y - r * .2, r, r * .7); vol(GREY, x, y - r * .4, r); }
    g.restore();
    if (BACK) return;
    // YEUX : chaton = 2 grands yeux brillants ; Chaminette = un peu plus âgé (paupière gauche à peine tombante, petite griffure) ; Chacha (vieux) = l'œil gauche plissé
    var catEye = function (ex, ey, er, c1, c2, lid) {
      var pp = PART; PART = 'e';
      E(ex, ey, er * 1.02, er * 1.06); flat('#f4f4f4');
      E(ex, ey + er * .04, er * .88, er * .92); var gr = g.createRadialGradient(ex, ey, 1, ex, ey, er * .9); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fill();
      E(ex, ey + er * .04, er * (st === 0 ? .42 : .22), er * .66); flat('#140c08');
      E(ex - er * .3, ey - er * .34, er * (st === 0 ? .3 : .22)); flat('#fff'); E(ex + er * .32, ey + er * .36, er * .12); flat('rgba(255,255,255,.85)');
      if (lid) { g.save(); E(ex, ey, er * 1.02, er * 1.06); g.clip(); P(); g.rect(ex - er * 1.2, ey - er * 1.2, er * 2.4, er * 2.4 * lid * .5); flat(FUR); P(); g.moveTo(ex - er * 1.1, ey - er * 1.06 + er * 2.12 * lid * .5); g.quadraticCurveTo(ex, ey - er * 1.1 + er * 2.12 * lid * .5 + er * .1, ex + er * 1.1, ey - er * 1.06 + er * 2.12 * lid * .5); line('#2a2228', 1.8); g.restore(); }
      E(ex, ey, er * 1.02, er * 1.06); line('#2a2228', 2); PART = pp;
    };
    if (st === 2) {
      P(); g.moveTo(x - r * .66, y - r * .08); g.quadraticCurveTo(x - r * .44, y - r * .26, x - r * .2, y - r * .1); g.quadraticCurveTo(x - r * .42, y + r * .04, x - r * .66, y - r * .08); flat('#3a2a20');
      P(); g.moveTo(x - r * .6, y - r * .1); g.quadraticCurveTo(x - r * .44, y - r * .18, x - r * .28, y - r * .1); line('#c07a30', 1.6);
      P(); g.moveTo(x - r * .66, y - r * .08); g.quadraticCurveTo(x - r * .44, y - r * .26, x - r * .2, y - r * .1); line('#1a1418', 2.4);
      P(); g.moveTo(x - r * .62, y + r * .02); g.quadraticCurveTo(x - r * .44, y + r * .1, x - r * .26, y + r * .03); line('rgba(60,50,60,.5)', 1.4);
      catEye(x + r * .4, y - r * .1, r * .25, '#f8c060', '#b06a18', 0);
    } else if (st === 1) {
      catEye(x - r * .42, y - r * .1, r * .25, '#d8a050', '#8a5418', .3);
      catEye(x + r * .4, y - r * .1, r * .26, '#f8c060', '#b06a18', 0);
      P(); g.moveTo(x - r * .62, y - r * .5); g.lineTo(x - r * .5, y - r * .34); g.moveTo(x - r * .54, y - r * .52); g.lineTo(x - r * .42, y - r * .36); line('rgba(150,80,90,.6)', 1.3); // petite griffure
    } else {
      catEye(x - r * .42, y - r * .08, r * .32, '#e8b860', '#8a5a20', 0);
      catEye(x + r * .42, y - r * .08, r * .32, '#f8c868', '#b06a18', 0);
      [-1, 1].forEach(function (s3) { E(x + s3 * r * .62, y + r * .3, r * .15, r * .08); g.fillStyle = 'rgba(255,120,150,.45)'; g.fill(); });
    }
    // nez rose avec des petites taches
    P(); g.moveTo(x - r * .16, y + r * .2); g.quadraticCurveTo(x, y + r * .14, x + r * .16, y + r * .2); g.quadraticCurveTo(x + r * .06, y + r * .33, x, y + r * .36); g.quadraticCurveTo(x - r * .06, y + r * .33, x - r * .16, y + r * .2); vol('#f0a4b0', x, y + r * .25, r * .16);
    if (st > 0) { E(x - r * .07, y + r * .23, r * .025); flat('#a86a78'); E(x + r * .05, y + r * .26, r * .02); flat('#a86a78'); E(x + r * .09, y + r * .21, r * .018); flat('#a86a78'); }
    // museau blanc bombé
    E(x - r * .13, y + r * .44, r * .16, r * .11); vol('#fbfbfb', x - r * .13, y + r * .42, r * .16); E(x + r * .13, y + r * .44, r * .16, r * .11); vol('#fbfbfb', x + r * .13, y + r * .42, r * .16);
    var fang = function (fx, fy, fl, fw, col) { P(); g.moveTo(fx - fw, fy); g.lineTo(fx + fw, fy); g.lineTo(fx + fw * .15, fy + fl); g.closePath(); vol(col, fx, fy + fl * .4, fl); P(); g.moveTo(fx - fw, fy); g.lineTo(fx + fw * .15, fy + fl); g.lineTo(fx + fw, fy); line('#5a4048', 1); };
    if (st < 2) {
      // bouche « ω » avec les 2 petits crocs du haut (Chaminette : celui de gauche à l'écran un peu ébréché)
      P(); g.moveTo(x - r * .26, y + r * .48); g.quadraticCurveTo(x - r * .13, y + r * .66, x, y + r * .48); g.quadraticCurveTo(x + r * .13, y + r * .66, x + r * .26, y + r * .48); g.quadraticCurveTo(x, y + r * .78, x - r * .26, y + r * .48); flat('#8a3a48');
      E(x, y + r * .64, r * .1, r * .05); flat('#f07a90');
      P(); g.moveTo(x, y + r * .34); g.lineTo(x, y + r * .46); line('#5a4048', 2);
      fang(x - r * .14, y + r * .52, r * (st === 1 ? .08 : .13), r * .045, '#ffffff');
      fang(x + r * .14, y + r * .52, r * .13, r * .045, '#ffffff');
      P(); g.moveTo(x - r * .26, y + r * .48); g.quadraticCurveTo(x - r * .13, y + r * .58, x, y + r * .46); g.quadraticCurveTo(x + r * .13, y + r * .58, x + r * .26, y + r * .48); line('#5a4048', 2);
    } else {
      P(); g.moveTo(x, y + r * .34); g.lineTo(x, y + r * .44); g.moveTo(x - r * .22, y + r * .5); g.quadraticCurveTo(x - r * .1, y + r * .58, x, y + r * .44); g.quadraticCurveTo(x + r * .1, y + r * .58, x + r * .22, y + r * .5); line('#5a4048', 2);
      // lèvre du bas (sous la dent)
      P(); g.moveTo(x - r * .36, y + r * .6); g.quadraticCurveTo(x - r * .1, y + r * .72, x + r * .16, y + r * .6); line('#7a5060', 1.8);
      // LA DENT (le vieux Chacha n'en a plus qu'UNE) : canine côté droit du chat (à gauche à l'écran, sous l'œil fermé), qui MONTE par-dessus la lèvre du haut
      var tl = r * .37, tw = r * .098, tx0 = x - r * .19, ty0 = y + r * .66, tc = '#f4e6b8';
      var tooth = function () { P(); g.moveTo(tx0 - tw, ty0); g.quadraticCurveTo(tx0 - tw * 1.1, ty0 - tl * .55, tx0 - tw * .25, ty0 - tl); g.quadraticCurveTo(tx0 + tw * .2, ty0 - tl * 1.04, tx0 + tw * .35, ty0 - tl * .88); g.quadraticCurveTo(tx0 + tw * .9, ty0 - tl * .45, tx0 + tw, ty0); g.closePath(); };
      E(tx0, ty0 + r * .01, tw * 1.25, r * .045); flat('#d07888');
      tooth(); vol(tc, tx0 - tw * .3, ty0 - tl * .6, tl * .7); tooth(); line('#3a2a26', 1.6);
      P(); g.moveTo(tx0 - tw * .45, ty0 - tl * .15); g.quadraticCurveTo(tx0 - tw * .55, ty0 - tl * .6, tx0 - tw * .15, ty0 - tl * .85); line('rgba(255,255,255,.85)', 1.2);
      P(); g.moveTo(tx0 + tw * .2, ty0 - tl * .3); g.lineTo(tx0 + tw * .7, ty0 - tl * .2); line('rgba(150,120,60,.45)', 1);
    }
    // moustaches
    var dr = st === 2 ? .35 : 0; [-1, 1].forEach(function (s) { for (var i = 0; i < 3; i++) { P(); g.moveTo(x + s * r * .3, y + r * (.38 + i * .07)); g.quadraticCurveTo(x + s * r * .8, y + r * (.3 + i * .12 + dr * .5), x + s * r * 1.25, y + r * (.24 + i * .16 + dr)); line('rgba(255,255,255,.95)', 1.2); } });
  }
  function catTail(x, y, s, plant) {
    P(); g.moveTo(x, y); g.bezierCurveTo(x + s * 40, y + 10, x + s * 50, y - 40, x + s * 30, y - 60); line(GREY, 13);
    for (var i = 0; i < 4; i++) { var t = i / 4; P(); g.arc(x + s * (16 + t * 26), y - 4 - t * 48, 7, 0, 7); g.fillStyle = 'rgba(90,92,100,.5)'; g.fill(); }
    if (plant) { leaf(x + s * 30, y - 60, 12, s > 0 ? -1.2 : -1.9, '#58b040'); leaf(x + s * 30, y - 60, 10, s > 0 ? -.4 : -2.7, '#6ac850'); }
  }
  function drawCha(st) {
    if (st === 0) { // Chatouille : chaton-bourgeon
      catTail(104, 140, 1, 1);
      E(80, 132, 32, 24); vol(FUR, 80, 128, 32);
      E(66, 150, 9, 6); vol(FUR, 66, 150, 9); E(94, 150, 9, 6); vol(FUR, 94, 150, 9);
      catHead(80, 92, 34, 0);
      P(); g.moveTo(80, 58); g.lineTo(80, 48); line('#4a8a30', 3); leaf(80, 48, 11, -2.6, '#68c048'); leaf(80, 48, 11, -.5, '#58b040');
      return;
    }
    if (st === 1) { // Chaminette : jeune chat, collier de feuilles
      catTail(110, 132, 1, 1);
      E(84, 122, 40, 26); vol(FUR, 84, 118, 40); P(); g.ellipse(100, 112, 16, 10, .4, 0, 7); flat(GREY);
      [[56, 146], [72, 148], [98, 148], [112, 146]].forEach(function (p) { E(p[0], p[1], 8, 7); vol(FUR, p[0], p[1], 8); });
      for (var i = 0; i < 7; i++) leaf(52 + i * 9, 100 + Math.sin(i) * 3, 9, 1.4 + (i % 2) * .5, i % 2 ? '#58b040' : '#3f9a32');
      catHead(66, 78, 30, 1);
      return;
    }
    // CHACHA : le chat à une dent, plante + ténèbres
    for (var k = 0; k < 6; k++) wisp(80 + Math.cos(k) * 58, 140 - k * 4, 16 + k % 3 * 6, -.4 + k * .16);
    catTail(112, 140, 1, 1);
    P(); g.moveTo(44, 150); g.quadraticCurveTo(38, 96, 80, 86); g.quadraticCurveTo(122, 96, 116, 150); g.closePath(); vol(FUR, 80, 118, 46);
    if (!BACK) { for (var j = 0; j < 9; j++) { P(); g.moveTo(66 + j * 3.5, 100 + (j % 2) * 4); g.quadraticCurveTo(70 + j * 3.5, 116, 64 + j * 4, 126); line('rgba(220,220,225,.9)', 2); } }
    // pattes avant (une rayée grise)
    E(64, 146, 11, 9); vol(FUR, 64, 144, 11); E(96, 146, 11, 9); vol(FUR, 96, 144, 11);
    if (!BACK) { P(); g.moveTo(60, 132); g.lineTo(70, 132); g.moveTo(59, 138); g.lineTo(69, 139); line(GREY, 3); }
    // écharpe de lianes et feuilles
    P(); g.moveTo(46, 96); g.quadraticCurveTo(80, 116, 114, 96); line('#2e6a26', 6);
    for (var m = 0; m < 8; m++) leaf(48 + m * 9, 98 + Math.sin(m * .8) * 6 + (m > 3 ? (7 - m) : m) * 2, 10, 1.2 + (m % 2) * .6, m % 2 ? '#58b040' : '#3e9030');
    // canne en liane (c'est un vieux chat)
    P(); g.moveTo(40, 152); g.lineTo(46, 92); g.quadraticCurveTo(48, 80, 58, 82); line('#5a3a20', 5); leaf(56, 82, 9, -.6, '#58b040');
    catHead(80, 62, 40, 2);
    if (!BACK) {
      // gros sourcils blancs broussailleux, rides, barbiche : un vieux sage
      [-1, 1].forEach(function (s2) { for (var b2 = 0; b2 < 5; b2++) { P(); g.moveTo(80 + s2 * (8 + b2 * 4), 44 - b2 * .6); g.quadraticCurveTo(80 + s2 * (12 + b2 * 4), 36 - b2, 80 + s2 * (16 + b2 * 5), 40 + b2 * .4); line('#5a5a66', 4.2); P(); g.moveTo(80 + s2 * (8 + b2 * 4), 44 - b2 * .6); g.quadraticCurveTo(80 + s2 * (12 + b2 * 4), 36 - b2, 80 + s2 * (16 + b2 * 5), 40 + b2 * .4); line('#fbfbfb', 2.4); } });
      P(); g.moveTo(88, 60); g.quadraticCurveTo(96, 64, 104, 60); g.moveTo(90, 64); g.quadraticCurveTo(96, 67, 102, 64); line('rgba(90,80,90,.55)', 1.2);
      P(); g.moveTo(52, 52); g.quadraticCurveTo(60, 56, 66, 52); line('rgba(90,80,90,.5)', 1.2);
      P(); g.moveTo(74, 86); g.quadraticCurveTo(80, 100, 86, 86); g.quadraticCurveTo(80, 92, 74, 86); vol('#ececf0', 80, 90, 8);
    }
    // petite pousse sombre au-dessus de l'oreille
    leaf(110, 24, 10, -1.0, '#3e9030');
  }

  // ---------------- LÉGENDAIRES (majestueux) ----------------
  function glow(x, y, r, col, a) { var gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a || .7)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function bolt(x, y, l, a, w) { g.save(); g.translate(x, y); g.rotate(a); P(); g.moveTo(0, 0); for (var i = 1; i <= 5; i++) g.lineTo((i % 2 ? 1 : -1) * l * .12, l * i / 5); line('#fffbd0', w || 2.5); P(); g.moveTo(0, 0); for (var j = 1; j <= 5; j++) g.lineTo((j % 2 ? 1 : -1) * l * .12, l * j / 5); line('rgba(255,230,60,.5)', (w || 2.5) * 3); g.restore(); }
  function feather(x, y, l, a, c1, c2) { g.save(); g.translate(x, y); g.rotate(a); P(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * .16, l, 0); g.quadraticCurveTo(l * .5, l * .16, 0, 0); var gr = g.createLinearGradient(0, 0, l, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fill(); P(); g.moveTo(0, 0); g.lineTo(l * .95, 0); line('rgba(0,0,0,.25)', 1); g.restore(); }
  function legEye(x, y, r, col, angry) { E(x, y, r * 1.2, r * .75, angry ? .25 * (x < 80 ? 1 : -1) : 0); flat('#fff'); E(x, y, r * .55, r * .6); var gr = g.createRadialGradient(x, y, 0, x, y, r * .6); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, col); gr.addColorStop(1, sh(col, -.5)); g.fillStyle = gr; g.fill(); E(x, y, r * .16, r * .42); flat('#08040c'); E(x - r * .2, y - r * .2, r * .14); flat('#fff'); glow(x, y, r * 2.2, col.indexOf('#') === 0 ? 'rgba(255,255,255,A)' : col, .25); }
  function drawTempestor() {
    glow(80, 70, 80, 'rgba(255,230,80,A)', .35);
    bolt(18, 6, 50, -.3); bolt(142, 10, 46, .3); bolt(12, 90, 40, .2, 2); bolt(150, 84, 44, -.2, 2);
    // grandes ailes en éventail
    [-1, 1].forEach(function (s2) { for (var i = 0; i < 9; i++) { var a = (s2 < 0 ? Math.PI : 0) + s2 * (-.95 + i * .19); feather(80 + s2 * 18, 72, 70 - Math.abs(i - 3) * 4, a, i % 2 ? '#f8d030' : '#f0b010', i % 3 === 0 ? '#202040' : '#fff6a0'); } });
    // queue
    for (var t = 0; t < 5; t++) feather(80, 112, 44, Math.PI / 2 + (t - 2) * .22, '#f0c020', '#303060');
    // corps
    P(); g.moveTo(80, 50); g.bezierCurveTo(108, 60, 106, 118, 80, 126); g.bezierCurveTo(54, 118, 52, 60, 80, 50); vol('#f8d030', 80, 88, 40);
    P(); g.moveTo(80, 70); g.bezierCurveTo(96, 76, 94, 116, 80, 120); g.bezierCurveTo(66, 116, 64, 76, 80, 70); vol('#303060', 80, 96, 24);
    for (var z = 0; z < 4; z++) { P(); g.moveTo(70, 78 + z * 10); g.lineTo(80, 84 + z * 10); g.lineTo(90, 78 + z * 10); line('#80f0ff', 2); }
    // serres
    [-1, 1].forEach(function (s2) { for (var c = 0; c < 3; c++) { P(); g.moveTo(80 + s2 * 10, 124); g.quadraticCurveTo(80 + s2 * (10 + c * 4), 136, 80 + s2 * (8 + c * 6), 142); line('#202040', 3); } });
    // tête de rapace + crête électrique
    E(80, 40, 20, 18); vol('#f8d030', 80, 38, 22);
    for (var k = 0; k < 7; k++) { P(); g.moveTo(80, 26); g.lineTo(80 + (k - 3) * 9, 2 + Math.abs(k - 3) * 4); g.lineTo(80 + (k - 3) * 6, 24); vol(k % 2 ? '#303060' : '#f8d030', 80 + (k - 3) * 6, 14, 10); }
    if (!BACK) { legEye(71, 40, 6, '#40f0ff', 1); legEye(89, 40, 6, '#40f0ff', 1); poly([74, 48, 86, 48, 80, 62]); vol('#f0a020', 80, 52, 10); }
  }
  function drawGlacior() {
    glow(80, 90, 84, 'rgba(160,230,255,A)', .4);
    // bois de cristal
    function antler(x, y, s2) { var pts = [[0, 0], [s2 * 10, -18], [s2 * 6, -34], [s2 * 18, -50], [s2 * 30, -46], [s2 * 26, -62]]; for (var i = 1; i < pts.length; i++) { P(); g.moveTo(x + pts[i - 1][0], y + pts[i - 1][1]); g.lineTo(x + pts[i][0], y + pts[i][1]); line('#c8f4ff', 5); } [[s2 * 10, -18, s2 * 24, -22], [s2 * 6, -34, s2 * -6, -48], [s2 * 18, -50, s2 * 16, -66]].forEach(function (b2) { poly([x + b2[0] - 3, y + b2[1], x + b2[2], y + b2[3], x + b2[0] + 3, y + b2[1] + 2]); vol('#e8fcff', x + b2[2], y + b2[3], 8); }); }
    antler(68, 36, -1); antler(92, 36, 1);
    // pattes fines
    [[54, 120], [68, 126], [92, 126], [106, 120]].forEach(function (q) { P(); g.moveTo(q[0], q[1] - 20); g.lineTo(q[0], q[1] + 26); line('#8aa0c0', 7); poly([q[0] - 5, q[1] + 24, q[0] + 5, q[1] + 24, q[0], q[1] + 32]); flat('#506078'); });
    // corps blindé
    E(80, 104, 44, 28); vol('#a0e8f8', 80, 100, 46);
    for (var a = 0; a < 5; a++) { P(); g.moveTo(44 + a * 18, 88); g.lineTo(52 + a * 18, 80); g.lineTo(60 + a * 18, 88); g.lineTo(52 + a * 18, 112); g.closePath(); vol('#7a8aa8', 52 + a * 18, 92, 14); }
    for (var ic = 0; ic < 6; ic++) { poly([46 + ic * 14, 124, 52 + ic * 14, 124, 49 + ic * 14, 136 + (ic % 2) * 6]); vol('#e8fcff', 49 + ic * 14, 128, 6); }
    // cou + tête
    P(); g.moveTo(68, 90); g.lineTo(72, 58); g.lineTo(88, 58); g.lineTo(92, 90); g.closePath(); vol('#a0e8f8', 80, 72, 20);
    P(); g.moveTo(80, 34); g.bezierCurveTo(98, 34, 100, 54, 88, 70); g.lineTo(80, 78); g.lineTo(72, 70); g.bezierCurveTo(60, 54, 62, 34, 80, 34); vol('#c8f4ff', 80, 50, 22);
    poly([66, 44, 80, 30, 94, 44, 80, 50]); vol('#7a8aa8', 80, 40, 14);
    // couronne de glace
    for (var cr = 0; cr < 5; cr++) { poly([70 + cr * 5, 34, 72 + cr * 5, 18 - (cr === 2 ? 8 : cr % 2 ? 0 : 4), 74 + cr * 5, 34]); vol('#ffffff', 72 + cr * 5, 26, 8); }
    if (!BACK) { legEye(72, 52, 4.5, '#2080ff', 1); legEye(88, 52, 4.5, '#2080ff', 1); }
    for (var sn = 0; sn < 14; sn++) { var sx = (sn * 53) % 150 + 5, sy = (sn * 37) % 140 + 8; P(); g.moveTo(sx - 3, sy); g.lineTo(sx + 3, sy); g.moveTo(sx, sy - 3); g.lineTo(sx, sy + 3); line('rgba(255,255,255,.85)', 1.2); }
  }
  function drawMonstro() {
    glow(80, 80, 90, 'rgba(170,20,60,A)', .45);
    // ailes de chauve-souris immenses
    [-1, 1].forEach(function (s2) {
      P(); g.moveTo(80 + s2 * 20, 62); g.lineTo(80 + s2 * 78, 4); g.lineTo(80 + s2 * 74, 30); g.lineTo(80 + s2 * 80, 56); g.lineTo(80 + s2 * 66, 64); g.lineTo(80 + s2 * 72, 92); g.lineTo(80 + s2 * 52, 86); g.lineTo(80 + s2 * 50, 108); g.lineTo(80 + s2 * 26, 96); g.closePath();
      var gr = g.createLinearGradient(80, 0, 80 + s2 * 80, 60); gr.addColorStop(0, '#5a0a24'); gr.addColorStop(1, '#c02040'); g.fillStyle = gr; g.fill();
      [[78, 4], [80, 56], [72, 92], [50, 108]].forEach(function (q) { P(); g.moveTo(80 + s2 * 20, 62); g.lineTo(80 + s2 * q[0], q[1]); line('#1a0a14', 3); });
      P(); g.moveTo(80 + s2 * 20, 62); g.lineTo(80 + s2 * 78, 4); line('#302040', 5);
    });
    // queue à pointe
    P(); g.moveTo(96, 132); g.bezierCurveTo(140, 150, 150, 110, 138, 96); line('#302040', 10); poly([132, 96, 140, 80, 146, 100]); vol('#f8d030', 140, 92, 8);
    // corps massif
    P(); g.moveTo(56, 70); g.bezierCurveTo(46, 110, 52, 146, 80, 150); g.bezierCurveTo(108, 146, 114, 110, 104, 70); g.closePath(); vol('#302040', 80, 104, 48);
    if (!BACK) { for (var b2 = 0; b2 < 6; b2++) { E(80, 86 + b2 * 10, 16 - b2, 5); vol('#c02040', 80, 86 + b2 * 10, 16); } }
    // bras griffus
    [-1, 1].forEach(function (s2) { P(); g.moveTo(80 + s2 * 22, 82); g.quadraticCurveTo(80 + s2 * 42, 100, 80 + s2 * 38, 120); line('#302040', 12); for (var c = 0; c < 3; c++) { poly([80 + s2 * (32 + c * 5), 120, 80 + s2 * (36 + c * 5), 120, 80 + s2 * (34 + c * 5), 132]); flat('#f0e8d0'); } });
    // tête de dragon cornue
    P(); g.moveTo(80, 22); g.bezierCurveTo(104, 22, 108, 50, 96, 66); g.lineTo(80, 74); g.lineTo(64, 66); g.bezierCurveTo(52, 50, 56, 22, 80, 22); vol('#302040', 80, 44, 28);
    [-1, 1].forEach(function (s2) { P(); g.moveTo(80 + s2 * 12, 26); g.bezierCurveTo(80 + s2 * 24, 8, 80 + s2 * 34, 2, 80 + s2 * 44, -2); g.bezierCurveTo(80 + s2 * 32, 8, 80 + s2 * 24, 18, 80 + s2 * 20, 32); vol('#e0d0b0', 80 + s2 * 28, 12, 16); });
    for (var sp = 0; sp < 4; sp++) { poly([74 + sp * 4, 24, 76 + sp * 4, 12 - (sp % 2) * 4, 78 + sp * 4, 24]); flat('#c02040'); }
    if (!BACK) {
      legEye(70, 44, 5, '#ff2040', 1); legEye(90, 44, 5, '#ff2040', 1);
      P(); g.moveTo(66, 60); g.quadraticCurveTo(80, 70, 94, 60); g.lineTo(90, 68); g.quadraticCurveTo(80, 74, 70, 68); g.closePath(); flat('#1a0008');
      for (var f2 = 0; f2 < 5; f2++) { poly([69 + f2 * 5, 61, 72 + f2 * 5, 61, 70.5 + f2 * 5, 67]); flat('#fff'); }
    }
    for (var fl = 0; fl < 8; fl++) { g.save(); g.globalAlpha = .7; wisp(20 + fl * 17, 156, 14 + (fl % 3) * 5, (fl - 4) * .1); g.restore(); }
  }
  function drawMistro() {
    glow(80, 70, 90, 'rgba(255,200,255,A)', .55);
    // auréoles
    g.save(); g.globalAlpha = .8; P(); g.ellipse(80, 26, 30, 8, 0, 0, 7); line('#f8e070', 3); P(); g.ellipse(80, 70, 70, 20, -.1, 0, 7); line('rgba(255,180,240,.7)', 2); g.restore();
    // ailes à plumes (3 paires)
    [-1, 1].forEach(function (s2) { for (var pr = 0; pr < 3; pr++) for (var i = 0; i < 6; i++) feather(80 + s2 * 16, 64 + pr * 18, 64 - pr * 12 - i * 3, (s2 < 0 ? Math.PI : 0) + s2 * (-.75 + i * .22 + pr * .2), '#ffffff', pr === 1 ? '#f8a0d8' : '#c070f0'); });
    // long corps de serpent céleste qui s'enroule
    P(); g.moveTo(80, 90); g.bezierCurveTo(30, 110, 40, 150, 84, 146); g.bezierCurveTo(130, 142, 128, 112, 100, 118); line('#f8f0ff', 18);
    P(); g.moveTo(80, 90); g.bezierCurveTo(30, 110, 40, 150, 84, 146); g.bezierCurveTo(130, 142, 128, 112, 100, 118); line('rgba(200,120,240,.35)', 6);
    for (var d = 0; d < 9; d++) { var tt = d / 8, xx = 60 + Math.cos(tt * 5) * 30, yy = 110 + Math.sin(tt * 5) * 22; E(xx, yy, 3); flat('#f8a0d0'); }
    // buste
    P(); g.moveTo(80, 48); g.bezierCurveTo(100, 54, 98, 92, 80, 100); g.bezierCurveTo(62, 92, 60, 54, 80, 48); vol('#f8f0ff', 80, 72, 30);
    if (!BACK) { E(80, 76, 7, 9); vol('#c070f0', 80, 76, 8); glow(80, 76, 18, 'rgba(220,120,255,A)', .7); }
    // tête gracieuse
    E(80, 38, 17, 16); vol('#f8f0ff', 80, 36, 18);
    [-1, 1].forEach(function (s2) { P(); g.moveTo(80 + s2 * 10, 28); g.bezierCurveTo(80 + s2 * 24, 14, 80 + s2 * 34, 22, 80 + s2 * 40, 10); line('#f8a0d0', 4); });
    for (var c = 0; c < 5; c++) { poly([70 + c * 5, 24, 72.5 + c * 5, 10 - (c === 2 ? 6 : 0), 75 + c * 5, 24]); vol('#f8e070', 72 + c * 5, 18, 8); }
    if (!BACK) { legEye(73, 39, 4.5, '#f0a020'); legEye(87, 39, 4.5, '#f0a020'); P(); g.moveTo(76, 48); g.quadraticCurveTo(80, 51, 84, 48); line('#a05080', 1.5); }
    for (var st = 0; st < 12; st++) { var sx2 = (st * 61) % 150 + 5, sy2 = (st * 43) % 150 + 4; P(); g.moveTo(sx2, sy2 - 4); g.lineTo(sx2 + 1.2, sy2 - 1.2); g.lineTo(sx2 + 4, sy2); g.lineTo(sx2 + 1.2, sy2 + 1.2); g.lineTo(sx2, sy2 + 4); g.lineTo(sx2 - 1.2, sy2 + 1.2); g.lineTo(sx2 - 4, sy2); g.lineTo(sx2 - 1.2, sy2 - 1.2); g.closePath(); flat('#fff6c0'); }
  }
  function drawOmnistro() { // petit, mais une puissance cosmique
    glow(80, 96, 60, 'rgba(240,60,200,A)', .5);
    g.save(); g.globalAlpha = .85; [[26, 8, .3, '#40f0ff'], [34, 10, -.5, '#f040c0'], [42, 12, 1.1, '#f8e070']].forEach(function (r2) { P(); g.ellipse(80, 98, r2[0] * 1.3, r2[1] * 1.3, r2[2], 0, 7); line(r2[3], 2); }); g.restore();
    // queue en spirale avec orbe
    P(); g.moveTo(94, 112); g.bezierCurveTo(124, 120, 128, 92, 116, 86); g.bezierCurveTo(106, 82, 104, 96, 112, 96); line('#20203a', 5); E(112, 96, 6); vol('#40f0ff', 112, 96, 6); glow(112, 96, 14, 'rgba(64,240,255,A)', .8);
    // petites ailes
    [-1, 1].forEach(function (s2) { P(); g.moveTo(80 + s2 * 14, 88); g.quadraticCurveTo(80 + s2 * 36, 66, 80 + s2 * 40, 80); g.quadraticCurveTo(80 + s2 * 30, 86, 80 + s2 * 34, 96); g.quadraticCurveTo(80 + s2 * 24, 94, 80 + s2 * 14, 100); vol('#2a1a50', 80 + s2 * 28, 84, 18); });
    // corps : un morceau d'espace étoilé
    E(80, 100, 20, 22); var gr = g.createRadialGradient(74, 92, 2, 80, 100, 24); gr.addColorStop(0, '#5a3aa0'); gr.addColorStop(.6, '#1a1040'); gr.addColorStop(1, '#08041a'); g.fillStyle = gr; g.fill();
    for (var s3 = 0; s3 < 14; s3++) { E(66 + (s3 * 37) % 28, 84 + (s3 * 19) % 32, s3 % 4 ? .9 : 1.6); flat(s3 % 3 ? '#fff' : '#ffd0f0'); }
    // tête ronde, grands yeux
    E(80, 72, 17, 15); gr = g.createRadialGradient(74, 64, 2, 80, 72, 18); gr.addColorStop(0, '#6a4ab8'); gr.addColorStop(1, '#140a30'); g.fillStyle = gr; g.fill();
    [-1, 1].forEach(function (s2) { poly([80 + s2 * 8, 60, 80 + s2 * 14, 46, 80 + s2 * 16, 62]); vol('#2a1a50', 80 + s2 * 13, 56, 8); });
    poly([74, 58, 80, 48, 86, 58]); vol('#f8e070', 80, 54, 6);
    if (!BACK) { [-1, 1].forEach(function (s2) { E(80 + s2 * 7, 73, 5, 6.5); var eg = g.createLinearGradient(0, 67, 0, 80); eg.addColorStop(0, '#40f0ff'); eg.addColorStop(1, '#f040c0'); g.fillStyle = eg; g.fill(); E(80 + s2 * 7 - 1.5, 71, 1.8); flat('#fff'); }); }
    E(72, 120, 5, 4); vol('#2a1a50', 72, 120, 5); E(88, 120, 5, 4); vol('#2a1a50', 88, 120, 5);
  }
  // ---------------- PUPUCE : boule de poils ultra mignonne ----------------
  function heart(x, y, s, col) { P(); g.moveTo(x, y + s * .35); g.bezierCurveTo(x - s * 1.1, y - s * .3, x - s * .45, y - s * 1.0, x, y - s * .45); g.bezierCurveTo(x + s * .45, y - s * 1.0, x + s * 1.1, y - s * .3, x, y + s * .35); vol(col, x, y - s * .3, s); }
  function drawPupu() {
    var PK = '#ffc6dc', PK2 = '#ff9cc4';
    // étincelles et petits cœurs autour
    heart(30, 52, 7, '#ff7eb0'); heart(132, 40, 6, '#ff9cc8'); heart(138, 104, 5, '#ffb0d4');
    [[22, 92], [120, 20], [44, 24]].forEach(function (q) { P(); g.moveTo(q[0], q[1] - 6); g.lineTo(q[0] + 2, q[1] - 2); g.lineTo(q[0] + 6, q[1]); g.lineTo(q[0] + 2, q[1] + 2); g.lineTo(q[0], q[1] + 6); g.lineTo(q[0] - 2, q[1] + 2); g.lineTo(q[0] - 6, q[1]); g.lineTo(q[0] - 2, q[1] - 2); g.closePath(); flat('#fff6a0'); });
    // queue en cœur
    P(); g.moveTo(106, 132); g.quadraticCurveTo(132, 132, 132, 110); line(PK2, 6); heart(132, 104, 11, '#ff6fa8');
    // petites ailes
    fairyWings(80, 92, 30, '#ffb6d6');
    // corps boule duveteuse
    for (var i = 0; i < 22; i++) { var a = i / 22 * 6.283; E(80 + Math.cos(a) * 44, 104 + Math.sin(a) * 40, 12, 11); vol(PK, 80 + Math.cos(a) * 44, 104 + Math.sin(a) * 40, 12); }
    E(80, 104, 46, 42); vol(PK, 80, 98, 48);
    if (!BACK) { E(80, 122, 26, 18); vol('#fff0f6', 80, 120, 24); }
    // petites pattes
    E(62, 146, 10, 7); vol(PK2, 62, 146, 10); E(98, 146, 10, 7); vol(PK2, 98, 146, 10);
    E(44, 116, 8, 7); vol(PK2, 44, 116, 8); E(116, 116, 8, 7); vol(PK2, 116, 116, 8);
    // oreilles rondes
    E(48, 70, 14); vol(PK, 48, 70, 14); E(112, 70, 14); vol(PK, 112, 70, 14);
    if (!BACK) { E(48, 70, 7); flat('#ff9cc4'); E(112, 70, 7); flat('#ff9cc4'); }
    // gros nœud sur la tête
    P(); g.moveTo(98, 62); g.quadraticCurveTo(116, 44, 120, 66); g.quadraticCurveTo(110, 70, 98, 62); vol('#ff3f8e', 110, 60, 12);
    P(); g.moveTo(98, 62); g.quadraticCurveTo(84, 44, 80, 64); g.quadraticCurveTo(90, 70, 98, 62); vol('#ff3f8e', 88, 60, 12);
    E(98, 62, 5); vol('#ff6fa8', 98, 62, 5);
    if (BACK) return;
    // grands yeux brillants avec cils
    [-1, 1].forEach(function (s2) {
      var ex = 80 + s2 * 19, ey = 100;
      E(ex, ey, 12, 14); flat('#2a1630');
      E(ex, ey + 2, 10, 12); var gr = g.createLinearGradient(0, ey - 10, 0, ey + 14); gr.addColorStop(0, '#5a2a70'); gr.addColorStop(1, '#ff6fb8'); g.fillStyle = gr; g.fill();
      E(ex - 4, ey - 5, 4.5, 5); flat('#fff'); E(ex + 4, ey + 6, 2.2); flat('#fff'); E(ex + 5, ey - 2, 1.2); flat('#fff');
      for (var l = 0; l < 3; l++) { P(); g.moveTo(ex + s2 * (6 + l * 3), ey - 11 + l * 2); g.lineTo(ex + s2 * (11 + l * 3), ey - 16 + l * 3); line('#2a1630', 2); }
    });
    // joues roses + petit sourire
    E(52, 114, 8, 5); g.fillStyle = 'rgba(255,90,150,.55)'; g.fill(); E(108, 114, 8, 5); g.fill();
    P(); g.moveTo(74, 116); g.quadraticCurveTo(77, 121, 80, 117); g.quadraticCurveTo(83, 121, 86, 116); line('#7a2a50', 2);
  }
  // ---------------- GÉNÉRATEUR DÉTAILLÉ POUR LES AUTRES MONSTROS (v180) ----------------
  // PART = partie en cours de dessin (carte des parties pour les animations : ailes, queue, tête, yeux)
  var PART = 'b', MASK = false, STAND = [13, 14, 35, 36, 48, 63, 66, 67, 82, 83, 84, 85];
  function part(p, f) { var o = PART; PART = p; f(); PART = o; }
  function eye2(x, y, r, iris, o) { // grand œil brillant : iris en dégradé, pupille, 2 reflets, paupière
    if (BACK) return; o = o || {};
    part('e', function () {
      var ry = r * (o.sleepy ? .55 : 1.08), rx = r * .86;
      E(x, y, rx, ry); flat('#fff');
      g.save(); E(x, y, rx, ry); g.clip();
      var ix = x + (o.lx || 0) * r * .25, iy = y + (o.ly || .12) * r;
      E(ix, iy, r * .64, r * .78); var ig = g.createLinearGradient(0, iy - r * .78, 0, iy + r * .78); ig.addColorStop(0, sh(iris, -.55)); ig.addColorStop(.55, iris); ig.addColorStop(1, sh(iris, .55)); g.fillStyle = ig; g.fill();
      E(ix, iy + r * .3, r * .42, r * .3); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill();
      if (o.slit) { E(ix, iy, r * .12, r * .6); flat('#0a0812'); } else { E(ix, iy, r * .32, r * .4); flat('#0a0812'); }
      E(ix - r * .26, iy - r * .34, r * .24, r * .26); flat('#fff'); E(ix + r * .24, iy + r * .3, r * .1); flat('rgba(255,255,255,.9)');
      E(x, y - ry * .9, rx * 1.1, ry * .32); g.fillStyle = 'rgba(40,20,60,.18)'; g.fill(); // ombre de la paupière
      if (o.angry) { P(); g.moveTo(x - rx * 1.2 * (o.s || 1), y - ry * .2); g.lineTo(x + rx * 1.2 * (o.s || 1), y - ry * 1.2); g.lineTo(x + rx * 1.3 * (o.s || 1), y - ry * 1.4); g.lineTo(x - rx * 1.3 * (o.s || 1), y - ry * 1.4); g.closePath(); flat(o.skin || '#000'); }
      g.restore();
      P(); g.ellipse(x, y, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); line('#140c1c', r * .32); // trait de paupière épais
      E(x, y, rx, ry); line('#1a1018', 1.4);
      if (o.lash) [-1, 0, 1].forEach(function (k) { P(); g.moveTo(x + rx * (.45 + k * .28) * (o.s || 1), y - ry * (.85 - Math.abs(k) * .12)); g.lineTo(x + rx * (.75 + k * .3) * (o.s || 1), y - ry * (1.3 - Math.abs(k) * .1)); line('#140c1c', 1.6); });
    });
  }
  function TXK(a, id) { if (a.tx) return a.tx; var b = a.b; if (b === 'bird') return 'feather'; if (b === 'fish') return 'scale'; if (b === 'dragon') return 'scale'; if (b === 'rock') return 'rock'; if (b === 'blob' || b === 'jelly' || b === 'ghost' || b === 'glitch') return 'gloss'; if (b === 'robot') return 'panel'; if (b === 'worm') return 'ring'; if (b === 'cactus' || b === 'mush' || b === 'cocoon' || b === 'butterfly' || b === 'ultra') return ''; return 'fur'; }
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s % 10000) / 10000; }; }
  // texture peinte dans une zone (le chemin courant sert de masque)
  function texIn(kind, col, x, y, rx, ry, seed, path) {
    if (!kind) return; var r = rng(seed || 7); g.save(); path(); g.clip();
    if (kind === 'fur') { for (var i = 0; i < rx * ry * .09; i++) { var px = x + (r() * 2 - 1) * rx, py = y + (r() * 2 - 1) * ry, a = Math.atan2(py - (y - ry * 1.5), px - x) + (r() - .5) * .6, l = 3 + r() * 4; P(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a) * l * .5 + 1, py + Math.sin(a) * l * .5, px + Math.cos(a) * l, py + Math.sin(a) * l); line(r() < .55 ? sh(col, -.22) : sh(col, .22), .9); } }
    else if (kind === 'feather') { for (var fy = y - ry; fy < y + ry; fy += 7) for (var fx = x - rx + ((fy / 7) % 2) * 5; fx < x + rx; fx += 10) { P(); g.arc(fx, fy, 6, .15, Math.PI - .15); line(sh(col, -.25), 1.2); P(); g.arc(fx, fy - 1.5, 5, .4, Math.PI - .4); line(sh(col, .25), .8); } }
    else if (kind === 'scale') { for (var sy = y - ry; sy < y + ry; sy += 6) for (var sx = x - rx + ((sy / 6) % 2) * 4; sx < x + rx; sx += 8) { P(); g.arc(sx, sy, 4.6, .2, Math.PI - .2); line(sh(col, -.28), 1.1); E(sx - 1, sy + 1.5, 1.6, 1); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); } }
    else if (kind === 'rock') { for (var k = 0; k < 40; k++) { E(x + (r() * 2 - 1) * rx, y + (r() * 2 - 1) * ry, 1 + r() * 2.5, 1 + r() * 2); flat(r() < .5 ? sh(col, -.3) : sh(col, .25)); } for (var c2 = 0; c2 < 6; c2++) { var cx2 = x + (r() * 2 - 1) * rx * .8, cy2 = y + (r() * 2 - 1) * ry * .8; P(); g.moveTo(cx2, cy2); for (var s2 = 0; s2 < 4; s2++) { cx2 += (r() - .5) * 12; cy2 += 4 + r() * 5; g.lineTo(cx2, cy2); } line(sh(col, -.45), 1.4); } }
    else if (kind === 'ring') { for (var q = -3; q <= 3; q++) { P(); g.ellipse(x + q * rx * .3, y, rx * .06, ry, 0, -1.4, 1.4); line(sh(col, -.25), 1.4); } }
    else if (kind === 'panel') { g.strokeStyle = sh(col, -.35); g.lineWidth = 1.2; for (var pq = 0; pq < 3; pq++) { P(); g.moveTo(x - rx, y - ry * .4 + pq * ry * .45); g.lineTo(x + rx, y - ry * .4 + pq * ry * .45); g.stroke(); } for (var rv = 0; rv < 10; rv++) { E(x - rx * .85 + (rv % 5) * rx * .42, y - ry * .7 + ((rv / 5) | 0) * ry * 1.4, 1.4); flat(sh(col, .4)); } }
    else if (kind === 'plate') { for (var pl = 0; pl < 5; pl++) { P(); g.ellipse(x, y - ry + pl * ry * .45, rx * 1.1, ry * .3, 0, 0, Math.PI); line(sh(col, -.35), 1.6); } }
    if (kind === 'spots') { texIn('fur', col, x, y, rx, ry, seed, path); }
    if (kind === 'spots') { for (var sp = 0; sp < 16; sp++) { var spx = x + (r() * 2 - 1) * rx * .9, spy = y + (r() * 2 - 1) * ry * .9, sr = 2.2 + r() * 2.6; for (var q2 = 0; q2 < 5; q2++) { E(spx + Math.cos(q2 * 1.25) * sr, spy + Math.sin(q2 * 1.25) * sr * .8, sr * .42, sr * .34, q2); flat('rgba(40,22,10,.85)'); } E(spx, spy, sr * .55); flat(sh(col, -.12)); } }
    if (kind === 'pinata') { var PC = ['#ff5aa0', '#40c0ff', '#f8c838', '#7ad850', '#b070f0']; for (var bd = 0; bd < 12; bd++) { var by0 = y - ry + bd * ry * .2; g.fillStyle = PC[bd % 5]; g.fillRect(x - rx * 1.2, by0, rx * 2.4, ry * .2); P(); g.moveTo(x - rx * 1.2, by0 + ry * .2); for (var zz = 0; zz < 16; zz++) g.lineTo(x - rx * 1.2 + zz * rx * .15 + rx * .075, by0 + ry * (zz % 2 ? .2 : .27)); line(sh(PC[bd % 5], -.25), 1.2); } }
    if (kind === 'gloss' || kind === 'fur' || kind === 'feather' || kind === 'scale') { // reflet doux + ombre de contact en bas
      var gl = g.createRadialGradient(x - rx * .45, y - ry * .55, 0, x - rx * .45, y - ry * .55, rx * .7); gl.addColorStop(0, kind === 'gloss' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(x - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4);
      if (kind === 'gloss') { E(x - rx * .42, y - ry * .58, rx * .14, ry * .08, -.5); flat('rgba(255,255,255,.85)'); }
    }
    var ao = g.createLinearGradient(0, y + ry * .3, 0, y + ry); ao.addColorStop(0, 'rgba(20,10,40,0)'); ao.addColorStop(1, 'rgba(20,10,40,.22)'); g.fillStyle = ao; g.fillRect(x - rx * 1.2, y - ry, rx * 2.4, ry * 2.2);
    g.restore();
  }
  function ell(x, y, rx, ry, col, kind, seed, rot) { E(x, y, rx, ry, rot); vol(col, x, y, Math.max(rx, ry)); texIn(kind, col, x, y, rx, ry, seed, function () { E(x, y, rx, ry, rot); }); E(x, y, rx, ry, rot); line(sh(col, -.5), 1.2); }
  function paw(x, y, r, col, pad) { E(x, y, r * 1.1, r * .8); vol(col, x, y, r); E(x, y, r * 1.1, r * .8); line(sh(col, -.5), 1.1); if (!BACK) { for (var i = -1; i <= 1; i++) { P(); g.moveTo(x + i * r * .4, y + r * .2); g.lineTo(x + i * r * .42, y + r * .75); line(sh(col, -.45), 1.2); } if (pad) { E(x, y + r * .15, r * .35, r * .22); flat(pad); } } }
  function brows(x, y, r, angry) { if (BACK) return; [-1, 1].forEach(function (s) { P(); g.moveTo(x + s * r * .65, y - r * (angry ? .5 : .62)); g.quadraticCurveTo(x + s * r * .4, y - r * .66, x + s * r * .15, y - r * (angry ? .32 : .58)); line('#1a1018', r * .1); }); }
  function mouth(x, y, r, o) {
    if (BACK) return; o = o || {};
    if (o.beak) { P(); g.moveTo(x - r * .22, y - r * .02); g.quadraticCurveTo(x, y - r * .14, x + r * .22, y - r * .02); g.quadraticCurveTo(x + r * .06, y + r * .14, x, y + r * .34); g.quadraticCurveTo(x - r * .06, y + r * .14, x - r * .22, y - r * .02); vol(o.beak, x, y + r * .05, r * .25); P(); g.moveTo(x - r * .18, y + r * .06); g.quadraticCurveTo(x, y + r * .12, x + r * .18, y + r * .06); line(sh(o.beak, -.5), 1.2); if (o.hook) { P(); g.moveTo(x, y + r * .34); g.quadraticCurveTo(x + r * .1, y + r * .38, x + r * .04, y + r * .44); line(sh(o.beak, -.4), 2); } return; }
    if (o.open) { P(); g.moveTo(x - r * .3, y); g.quadraticCurveTo(x, y + r * .55, x + r * .3, y); g.quadraticCurveTo(x, y + r * .12, x - r * .3, y); flat('#5a1424'); E(x, y + r * .3, r * .14, r * .08); flat('#f06a80'); }
    else { P(); g.moveTo(x - r * .26, y); g.quadraticCurveTo(x - r * .13, y + r * .16, x, y + r * .04); g.quadraticCurveTo(x + r * .13, y + r * .16, x + r * .26, y); line('#3a1a20', r * .07); }
    if (o.teeth) { [-1, 1].forEach(function (s) { poly([x + s * r * .2, y + r * .02, x + s * r * .08, y + r * .04, x + s * r * .15, y + r * .22]); flat('#fff'); }); }
    if (o.fangs) { [-1, 1].forEach(function (s) { poly([x + s * r * .24, y - r * .02, x + s * r * .12, y, x + s * r * .2, y + r * .3]); flat('#fffbe8'); }); }
    if (o.blush !== false) { [-1, 1].forEach(function (s) { E(x + s * r * .62, y - r * .12, r * .15, r * .08); g.fillStyle = 'rgba(255,110,150,.38)'; g.fill(); }); }
  }
  function face2(x, y, r, c, a, o) {
    o = o || {}; if (BACK) return;
    var iris = o.iris || (c[2] === '#b0ff40' ? '#8cff20' : a.iris || '#3a3c78'), ang = o.angry, gap = o.gap || .4, er = r * (o.er || .25);
    [-1, 1].forEach(function (s) { eye2(x + s * r * gap, y, er, iris, { angry: ang, s: s, lx: -s * .05, slit: o.slit, sleepy: o.sleepy && s > 0, lash: o.lash, skin: o.skin || c[0] }); });
    if (o.brows) brows(x, y - er * .4, r, ang);
    if (!o.nomouth) mouth(x, y + r * (o.my || .42), r, { beak: o.beak, hook: o.hook, open: o.open, teeth: o.teeth, fangs: o.fangs, blush: !ang });
  }
  function has(a, f) { return a.f && a.f.indexOf(f) >= 0; }
  function star(x, y, r, col) { P(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); vol(col, x, y, r); }
  function feats(a, H, B, id) { // détails de tête et d'accessoires
    var c = a.c;
    if (has(a, 'horns')) part('h', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(H.x + s * H.r * .32, H.y - H.r * .7); g.quadraticCurveTo(H.x + s * H.r * .75, H.y - H.r * 1.35, H.x + s * H.r * 1.0, H.y - H.r * 1.5); g.quadraticCurveTo(H.x + s * H.r * .66, H.y - H.r * 1.0, H.x + s * H.r * .62, H.y - H.r * .52); vol('#f4ead0', H.x + s * H.r * .7, H.y - H.r, H.r * .5); for (var i = 1; i < 4; i++) { P(); g.moveTo(H.x + s * H.r * (.42 + i * .1), H.y - H.r * (.72 + i * .17)); g.lineTo(H.x + s * H.r * (.6 + i * .1), H.y - H.r * (.66 + i * .17)); line('rgba(120,90,60,.5)', 1); } }); });
    if (has(a, 'gills3')) part('t', function () { [-1, 1].forEach(function (s) { for (var gi = 0; gi < 3; gi++) { var ga = -.55 + gi * .45, gx0 = H.x + s * H.r * .8, gy0 = H.y - H.r * .2 + gi * H.r * .18, gx1 = gx0 + s * Math.cos(ga) * H.r * .85, gy1 = gy0 + Math.sin(ga) * H.r * .85; P(); g.moveTo(gx0, gy0); g.quadraticCurveTo((gx0 + gx1) / 2 + s * 3, (gy0 + gy1) / 2 - 6, gx1, gy1); line(sh(c[2], -.2), 4); for (var fq = 1; fq < 6; fq++) { var tt = fq / 6, fx = gx0 + (gx1 - gx0) * tt, fy = gy0 + (gy1 - gy0) * tt - Math.sin(tt * 3.14) * 3; P(); g.moveTo(fx, fy); g.lineTo(fx + s * 3, fy - 4); g.moveTo(fx, fy); g.lineTo(fx + s * 1, fy + 4); line(c[2], 1.8); } E(gx1, gy1, 2.6); flat(sh(c[2], .3)); } }); });
    if (has(a, 'ears')) part('h', function () { [-1, 1].forEach(function (s) { poly([H.x + s * H.r * .28, H.y - H.r * .72, H.x + s * H.r * 1.0, H.y - H.r * 1.42, H.x + s * H.r * .98, H.y - H.r * .3]); vol(c[0], H.x + s * H.r * .8, H.y - H.r * .9, H.r * .6); line(sh(c[0], -.5), 1.2); if (!BACK) { poly([H.x + s * H.r * .46, H.y - H.r * .7, H.x + s * H.r * .88, H.y - H.r * 1.14, H.x + s * H.r * .86, H.y - H.r * .48]); vol(sh(c[1] || '#f8c0d0', -.02), H.x + s * H.r * .75, H.y - H.r * .8, H.r * .3); for (var i = 0; i < 3; i++) { P(); g.moveTo(H.x + s * H.r * (.62 + i * .06), H.y - H.r * .62); g.lineTo(H.x + s * H.r * (.7 + i * .06), H.y - H.r * .86); line('rgba(255,255,255,.5)', .8); } } }); });
    if (has(a, 'lears')) part('t', function () { [-1, 1].forEach(function (s) { E(H.x + s * H.r * .45, H.y - H.r * 1.45, H.r * .26, H.r * .8, s * .22); vol(c[0], H.x + s * H.r * .45, H.y - H.r * 1.45, H.r * .7); line(sh(c[0], -.5), 1.2); if (!BACK) { E(H.x + s * H.r * .45, H.y - H.r * 1.4, H.r * .13, H.r * .58, s * .22); vol(c[1], H.x + s * H.r * .45, H.y - H.r * 1.4, H.r * .4); } }); });
    if (has(a, 'rears')) part('h', function () { [-1, 1].forEach(function (s) { E(H.x + s * H.r * .8, H.y - H.r * .72, H.r * .4); vol(c[0], H.x + s * H.r * .8, H.y - H.r * .8, H.r * .42); line(sh(c[0], -.5), 1.2); if (!BACK) { E(H.x + s * H.r * .8, H.y - H.r * .7, H.r * .24); vol('#f8a8b8', H.x + s * H.r * .8, H.y - H.r * .72, H.r * .24); } }); });
    if (has(a, 'crest')) part('h', function () { for (var i = 0; i < 4; i++) { P(); g.moveTo(H.x - 6 + i * 4, H.y - H.r * .8); g.quadraticCurveTo(H.x - 16 + i * 11, H.y - H.r * (1.7 + (i % 2) * .2), H.x - 8 + i * 9, H.y - H.r * (1.85 + (i % 2) * .15)); line(sh(c[2], -.15), 5); P(); g.moveTo(H.x - 6 + i * 4, H.y - H.r * .8); g.quadraticCurveTo(H.x - 16 + i * 11, H.y - H.r * (1.7 + (i % 2) * .2), H.x - 8 + i * 9, H.y - H.r * (1.85 + (i % 2) * .15)); line(sh(c[2], .35), 1.6); } });
    if (has(a, 'tuft')) part('h', function () { for (var i = -1; i <= 1; i++) { P(); g.moveTo(H.x + i * 3, H.y - H.r * .9); g.quadraticCurveTo(H.x + i * 9, H.y - H.r * 1.4, H.x + i * 6 + 3, H.y - H.r * 1.45); line(c[0], 3.5); } });
    if (has(a, 'mohawk')) part('h', function () { for (var i = 0; i < 5; i++) { poly([H.x - 12 + i * 6, H.y - H.r * .85, H.x - 10 + i * 6 + 6, H.y - H.r * (1.6 - Math.abs(i - 2) * .15), H.x - 6 + i * 6, H.y - H.r * .8]); vol(c[2] === '#303030' ? '#f8e040' : c[2], H.x, H.y - H.r * 1.2, 12); } });
    if (has(a, 'crown')) part('h', function () { poly([H.x - H.r * .5, H.y - H.r * .8, H.x - H.r * .55, H.y - H.r * 1.3, H.x - H.r * .27, H.y - H.r * 1.05, H.x, H.y - H.r * 1.45, H.x + H.r * .27, H.y - H.r * 1.05, H.x + H.r * .55, H.y - H.r * 1.3, H.x + H.r * .5, H.y - H.r * .8]); vol('#f8d040', H.x, H.y - H.r, H.r * .6); line('#a07010', 1.2); [[-.55, 1.3], [0, 1.45], [.55, 1.3]].forEach(function (q, i) { E(H.x + q[0] * H.r, H.y - q[1] * H.r, 3); flat(['#e03050', '#40b0f0', '#40d070'][i]); }); });
    if (has(a, 'antenna')) part('t', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(H.x + s * H.r * .3, H.y - H.r * .8); g.quadraticCurveTo(H.x + s * H.r * .45, H.y - H.r * 1.55, H.x + s * H.r * .85, H.y - H.r * 1.65); line(sh(c[0], -.45), 2.6); E(H.x + s * H.r * .85, H.y - H.r * 1.65, 5); vol(c[2], H.x + s * H.r * .85, H.y - H.r * 1.65, 5); }); });
    if (has(a, 'flame')) part('h', function () { flame(H.x, H.y - H.r * 1.1, H.r * .45, 0); });
    if (has(a, 'mane')) part('t', function () { for (var i = 0; i < 7; i++) flame(H.x + Math.cos(-2.6 + i * .53) * H.r * 1.05, H.y + Math.sin(-2.6 + i * .53) * H.r * 1.05, H.r * .28, (-2.6 + i * .53) + Math.PI / 2); });
    if (has(a, 'frill')) part('t', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(H.x + s * H.r * .7, H.y - H.r * .2); g.quadraticCurveTo(H.x + s * H.r * 1.6, H.y - H.r * .5, H.x + s * H.r * 1.5, H.y + H.r * .5); g.quadraticCurveTo(H.x + s * H.r * 1.1, H.y + H.r * .2, H.x + s * H.r * .75, H.y + H.r * .45); g.closePath(); vol(c[1], H.x + s * H.r * 1.1, H.y, H.r * .5); line(sh(c[0], -.4), 1.2); }); });
    if (has(a, 'leaf')) part('h', function () { leaf(H.x, H.y - H.r * .8, H.r * .6, -2.4, c[2] === '#407030' ? '#58b040' : c[2]); leaf(H.x, H.y - H.r * .8, H.r * .6, -.7, '#58b040'); });
    if (has(a, 'pointy')) part('h', function () { [-1, 1].forEach(function (s) { poly([H.x + s * H.r * .85, H.y - H.r * .2, H.x + s * H.r * 1.55, H.y - H.r * .55, H.x + s * H.r * .9, H.y + H.r * .15]); vol(c[0], H.x + s * H.r * 1.1, H.y - H.r * .2, H.r * .4); }); });
    if (has(a, 'hat')) part('h', function () { P(); g.moveTo(H.x - H.r * .95, H.y - H.r * .55); g.quadraticCurveTo(H.x - H.r * .1, H.y - H.r * 1.6, H.x + H.r * .9, H.y - H.r * 2.0); g.quadraticCurveTo(H.x + H.r * .4, H.y - H.r * 1.1, H.x + H.r * .95, H.y - H.r * .55); g.closePath(); vol('#40b070', H.x, H.y - H.r, H.r); E(H.x + H.r * .92, H.y - H.r * 2.0, 4.5); vol('#f8e060', H.x + H.r * .92, H.y - H.r * 2, 5); E(H.x, H.y - H.r * .6, H.r * .98, H.r * .2); vol('#2a8050', H.x, H.y - H.r * .6, H.r); });
    if (has(a, 'tophat')) part('h', function () { E(H.x, H.y - H.r * .7, H.r * 1.05, H.r * .2); vol('#201828', H.x, H.y - H.r * .7, H.r); P(); g.rect(H.x - H.r * .55, H.y - H.r * 1.7, H.r * 1.1, H.r); vol('#2a2034', H.x, H.y - H.r * 1.2, H.r * .6); g.fillStyle = '#c03060'; g.fillRect(H.x - H.r * .55, H.y - H.r * .95, H.r * 1.1, H.r * .18); });
    if (has(a, 'lamp')) part('h', function () { P(); g.ellipse(H.x, H.y - H.r * .45, H.r * 1.02, H.r * .78, 0, Math.PI, 0); vol('#f0c020', H.x, H.y - H.r * .8, H.r); E(H.x, H.y - H.r * .45, H.r * 1.1, H.r * .16); vol('#d0a010', H.x, H.y - H.r * .45, H.r); E(H.x, H.y - H.r * .95, H.r * .24); flat('#fff8c0'); glow(H.x, H.y - H.r * .95, H.r * .9, 'rgba(255,250,180,A)', .6); });
    if (has(a, 'band') && !BACK) part('h', function () { P(); g.rect(H.x - H.r, H.y - H.r * .55, H.r * 2, H.r * .26); flat('#e03030'); P(); g.moveTo(H.x + H.r * .9, H.y - H.r * .45); g.lineTo(H.x + H.r * 1.5, H.y - H.r * .2); g.lineTo(H.x + H.r * 1.4, H.y - H.r * .5); flat('#c02020'); });
    if (has(a, 'shades') && !BACK && a.post) part('h', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(H.x + s * H.r * .08, H.y - H.r * .12); g.lineTo(H.x + s * H.r * .75, H.y - H.r * .16); g.lineTo(H.x + s * H.r * .66, H.y + H.r * .2); g.quadraticCurveTo(H.x + s * H.r * .35, H.y + H.r * .3, H.x + s * H.r * .12, H.y + H.r * .14); g.closePath(); var sg = g.createLinearGradient(0, H.y - H.r * .2, 0, H.y + H.r * .3); sg.addColorStop(0, '#f040c0'); sg.addColorStop(1, '#201030'); g.fillStyle = sg; g.fill(); line('#101010', 2); }); });
    if (has(a, 'goggles') && a.post) part('h', function () { P(); g.moveTo(H.x - H.r * 1.02, H.y - H.r * .62); g.quadraticCurveTo(H.x, H.y - H.r * .8, H.x + H.r * 1.02, H.y - H.r * .62); line('#2a2a3a', 4); [-1, 1].forEach(function (s) { E(H.x + s * H.r * .3, H.y - H.r * .7, H.r * .24, H.r * .2); vol('#e8a030', H.x + s * H.r * .3, H.y - H.r * .7, H.r * .24); E(H.x + s * H.r * .3, H.y - H.r * .7, H.r * .16, H.r * .13); vol('#80e0ff', H.x + s * H.r * .3, H.y - H.r * .7, H.r * .16); E(H.x + s * H.r * .3 - 2, H.y - H.r * .74, 1.6); flat('#fff'); }); });
    if (has(a, 'patch') && !BACK && a.post) part('h', function () { E(H.x + H.r * .4, H.y, H.r * .3, H.r * .32); flat('#141018'); P(); g.moveTo(H.x - H.r * .9, H.y - H.r * .5); g.lineTo(H.x + H.r * .95, H.y - H.r * .1); line('#141018', 2); });
    if (has(a, 'scar') && !BACK && a.post) part('h', function () { P(); g.moveTo(H.x - H.r * .62, H.y - H.r * .42); g.lineTo(H.x - H.r * .22, H.y + H.r * .2); line('#902030', 2.2); for (var i = 0; i < 3; i++) { P(); g.moveTo(H.x - H.r * (.56 - i * .13) - 3, H.y - H.r * (.3 - i * .2)); g.lineTo(H.x - H.r * (.56 - i * .13) + 3, H.y - H.r * (.34 - i * .2)); line('#902030', 1.2); } });
    if (has(a, 'whisk') && !BACK) part('h', function () { [-1, 1].forEach(function (s) { for (var i = 0; i < 3; i++) { P(); g.moveTo(H.x + s * H.r * .3, H.y + H.r * (.32 + i * .07)); g.quadraticCurveTo(H.x + s * H.r * .8, H.y + H.r * (.22 + i * .12), H.x + s * H.r * 1.15, H.y + H.r * (.18 + i * .2)); line('rgba(30,20,30,.7)', 1); } }); });
    if (has(a, 'moon') && !BACK) part('h', function () { P(); g.arc(H.x, H.y - H.r * .55, H.r * .2, .6, 5.6); g.arc(H.x + H.r * .08, H.y - H.r * .55, H.r * .15, 5.4, .9, true); g.closePath(); flat('#f8e870'); glow(H.x, H.y - H.r * .55, H.r * .5, 'rgba(255,240,120,A)', .5); });
    if (has(a, 'cheeks') && !BACK) part('h', function () { [-1, 1].forEach(function (s) { E(H.x + s * H.r * .66, H.y + H.r * .3, H.r * .18); vol(c[2], H.x + s * H.r * .66, H.y + H.r * .3, H.r * .18); }); });
    if (has(a, 'owl') && !BACK) part('h', function () { [-1, 1].forEach(function (s) { E(H.x + s * H.r * .38, H.y, H.r * .38); vol(c[1], H.x + s * H.r * .38, H.y, H.r * .38); }); });
    if (has(a, 'fluff')) part('h', function () { for (var w = 0; w < 7; w++) { E(H.x - H.r * .72 + w * H.r * .24, H.y + H.r * .88, H.r * .2); vol(c[2], H.x, H.y + H.r, H.r * .3); } });
  }
  function bodyFeats(a, H, B, id) {
    var c = a.c;
    if (has(a, 'zig') && !BACK) { P(); g.moveTo(B.x - B.rx * .3, B.y - B.ry * .3); g.lineTo(B.x + B.rx * .05, B.y - B.ry * .05); g.lineTo(B.x - B.rx * .1, B.y + B.ry * .15); g.lineTo(B.x + B.rx * .3, B.y + B.ry * .45); line(sh(c[2], -.3), 5); P(); g.moveTo(B.x - B.rx * .3, B.y - B.ry * .3); g.lineTo(B.x + B.rx * .05, B.y - B.ry * .05); g.lineTo(B.x - B.rx * .1, B.y + B.ry * .15); g.lineTo(B.x + B.rx * .3, B.y + B.ry * .45); line(c[2], 2.5); }
    if (has(a, 'spikes')) for (var k = 0; k < 6; k++) { var aa = -2.7 + k * .36; poly([B.x + Math.cos(aa) * B.rx * .9, B.y + Math.sin(aa) * B.ry * .9, B.x + Math.cos(aa + .14) * B.rx * 1.42, B.y + Math.sin(aa + .14) * B.ry * 1.42, B.x + Math.cos(aa + .3) * B.rx * .9, B.y + Math.sin(aa + .3) * B.ry * .9]); vol(c[2] === '#ffffff' ? '#e0f0ff' : c[2] === '#f8f8f8' ? '#fff8c0' : sh(c[0], -.25), B.x + Math.cos(aa) * B.rx, B.y + Math.sin(aa) * B.ry - 4, B.rx * .25); line(sh(c[0], -.55), 1); }
    if (has(a, 'belt') && !BACK) { P(); g.rect(B.x - B.rx * .9, B.y + B.ry * .15, B.rx * 1.8, 9); vol('#e0a020', B.x, B.y + B.ry * .2, B.rx); P(); g.rect(B.x - 8, B.y + B.ry * .1, 16, 13); vol('#f8f0a0', B.x, B.y + B.ry * .2, 10); star(B.x, B.y + B.ry * .15 + 6, 4, '#e03050'); }
    if (has(a, 'rings') && !BACK) { [[B.x, B.y], [B.x - B.rx * .5, B.y - B.ry * .4], [B.x + B.rx * .5, B.y - B.ry * .4]].forEach(function (p, i) { E(p[0], p[1], 6 - i, 6 - i); line(c[1], 2.4); glow(p[0], p[1], 10, 'rgba(255,240,80,A)', .35); }); }
    if (has(a, 'moss')) for (var q = 0; q < 7; q++) { E(B.x - B.rx * .65 + q * B.rx * .22, B.y - B.ry * .72 + Math.sin(q * 1.7) * 4, 8, 4.5); vol(c[2] === '#40a040' ? '#58a848' : '#6aa040', B.x, B.y - B.ry, 8); }
    if (has(a, 'flowers')) for (var fl = 0; fl < 4; fl++) { var fx = B.x - B.rx * .5 + fl * B.rx * .33, fy = B.y - B.ry * .85 + (fl % 2) * 5; for (var pe = 0; pe < 5; pe++) { E(fx + Math.cos(pe * 1.26) * 3, fy + Math.sin(pe * 1.26) * 3, 2.6); flat(['#ff6a9a', '#f8e060', '#ffffff', '#c080f0'][fl]); } E(fx, fy, 1.8); flat('#f8c020'); }
    if (has(a, 'scarf') && !BACK) { P(); g.moveTo(H.x - H.r * .8, H.y + H.r * .78); g.quadraticCurveTo(H.x, H.y + H.r * 1.15, H.x + H.r * .8, H.y + H.r * .78); g.lineTo(H.x + H.r * .78, H.y + H.r * 1.02); g.quadraticCurveTo(H.x, H.y + H.r * 1.4, H.x - H.r * .78, H.y + H.r * 1.02); g.closePath(); vol('#e03050', H.x, H.y + H.r, H.r); P(); g.moveTo(H.x + H.r * .4, H.y + H.r * 1.1); g.lineTo(H.x + H.r * .55, H.y + H.r * 1.7); g.lineTo(H.x + H.r * .2, H.y + H.r * 1.65); g.closePath(); vol('#c02040', H.x + H.r * .4, H.y + H.r * 1.4, 8); for (var st = 0; st < 3; st++) { P(); g.moveTo(H.x - H.r * .6 + st * H.r * .6, H.y + H.r * .95); g.lineTo(H.x - H.r * .5 + st * H.r * .6, H.y + H.r * 1.15); line('rgba(255,255,255,.6)', 1.5); } }
    if (has(a, 'pouch') && !BACK) { P(); g.moveTo(B.x - B.rx * .45, B.y + B.ry * .2); g.quadraticCurveTo(B.x, B.y + B.ry * .95, B.x + B.rx * .45, B.y + B.ry * .2); line(sh(c[1], -.35), 2); }
    if (has(a, 'light') && !BACK) { E(B.x, B.y - B.ry * .1, 7); flat(c[2]); glow(B.x, B.y - B.ry * .1, 18, 'rgba(120,240,255,A)', .55); E(B.x - 2, B.y - B.ry * .1 - 2, 2); flat('#fff'); }
    if (has(a, 'glowdots')) for (var gd = 0; gd < 7; gd++) { var gx = B.x + Math.cos(gd * 2.2) * B.rx * .6, gy = B.y + Math.sin(gd * 1.7) * B.ry * .5; glow(gx, gy, 7, 'rgba(255,120,220,A)', .5); E(gx, gy, 1.8); flat('#fff0fa'); }
    if (has(a, 'lava') && !BACK) { var r = rng(43); for (var lv = 0; lv < 6; lv++) { var lx = B.x + (r() - .5) * B.rx * 1.4, ly = B.y + (r() - .5) * B.ry; P(); g.moveTo(lx, ly); for (var s = 0; s < 4; s++) { lx += (r() - .5) * 10; ly += 4 + r() * 4; g.lineTo(lx, ly); } line('rgba(255,120,20,.5)', 5); P(); g.moveTo(lx, ly); line('#ffd040', 1.6); } }
    if (has(a, 'embers')) for (var em = 0; em < 8; em++) { E(B.x + Math.cos(em * 1.9) * B.rx * 1.1, B.y - B.ry - 6 - (em * 7) % 26, 1.6); flat(em % 2 ? '#ffd040' : '#ff7020'); }
    if (has(a, 'stars')) for (var sr = 0; sr < 5; sr++) star(B.x + Math.cos(sr * 1.4) * (B.rx + 16), B.y - 20 + Math.sin(sr * 2.1) * 30, 4 + (sr % 2) * 2, '#f8e060');
    if (has(a, 'flakes')) for (var fk = 0; fk < 6; fk++) { var kx = B.x + Math.cos(fk * 1.1) * B.rx * .7, ky = B.y + Math.sin(fk * 1.9) * B.ry * .5; for (var ar = 0; ar < 3; ar++) { P(); g.moveTo(kx + Math.cos(ar * 1.05) * 4, ky + Math.sin(ar * 1.05) * 4); g.lineTo(kx - Math.cos(ar * 1.05) * 4, ky - Math.sin(ar * 1.05) * 4); line('rgba(255,255,255,.85)', 1.2); } }
    if (has(a, 'plates') && !BACK) for (var pl = 0; pl < 4; pl++) { E(B.x, B.y - B.ry * .3 + pl * B.ry * .28, B.rx * .38 - pl * 2, B.ry * .12); vol(sh(c[1], -.05), B.x, B.y, B.rx * .4); line(sh(c[1], -.4), 1); }
    if (has(a, 'stitches') && !BACK) { P(); g.moveTo(B.x - B.rx * .5, B.y - B.ry * .3); g.lineTo(B.x + B.rx * .3, B.y + B.ry * .2); line('#20101a', 1.6); for (var sc = 0; sc < 5; sc++) { var t = sc / 4, sx = B.x - B.rx * .5 + t * B.rx * .8, sy = B.y - B.ry * .3 + t * B.ry * .5; P(); g.moveTo(sx - 2, sy + 4); g.lineTo(sx + 2, sy - 4); line('#20101a', 1.2); } }
    if (has(a, 'bubbles')) for (var bb = 0; bb < 4; bb++) { var bx = B.x + B.rx + 4 + bb * 5, by = B.y - B.ry - bb * 12; E(bx, by, 3 + bb * 1.5); g.fillStyle = 'rgba(200,240,255,.35)'; g.fill(); line('rgba(255,255,255,.8)', 1); E(bx - 1, by - 1.5, 1); flat('#fff'); }
    if (has(a, 'wand')) { P(); g.moveTo(B.x + B.rx * 1.3, B.y + B.ry * .5); g.lineTo(B.x + B.rx * 1.8, B.y - B.ry * .6); line('#a06030', 3); star(B.x + B.rx * 1.85, B.y - B.ry * .7, 7, '#f8e060'); glow(B.x + B.rx * 1.85, B.y - B.ry * .7, 16, 'rgba(255,240,140,A)', .5); }
    if (has(a, 'cape')) { /* dessinée derrière dans le corps */ }
  }
  function wingPair(x, y, s, col, col2) { part('w', function () { [-1, 1].forEach(function (k) {
    P(); g.moveTo(x + k * s * .2, y); g.quadraticCurveTo(x + k * s * 1.2, y - s * 1.15, x + k * s * 1.7, y - s * .45); g.quadraticCurveTo(x + k * s * 1.3, y - s * .12, x + k * s * 1.45, y + s * .22); g.quadraticCurveTo(x + k * s * 1.05, y + s * .05, x + k * s * 1.12, y + s * .42); g.quadraticCurveTo(x + k * s * .7, y + s * .2, x + k * s * .2, y + s * .3); g.closePath(); vol(col, x + k * s, y - s * .3, s); line(sh(col, -.5), 1.2);
    for (var i = 0; i < 4; i++) { P(); g.moveTo(x + k * s * .3, y + s * .12); g.quadraticCurveTo(x + k * s * (.7 + i * .2), y - s * (.55 - i * .1), x + k * s * (.95 + i * .2), y - s * (.6 - i * .28)); line(col2 || sh(col, -.3), 1.6); }
    P(); g.moveTo(x + k * s * .25, y - s * .05); g.quadraticCurveTo(x + k * s * 1.0, y - s * .95, x + k * s * 1.6, y - s * .48); line(sh(col, .45), 1.6);
  }); }); }
  function featherWings(x, y, s, col, col2) { part('w', function () { [-1, 1].forEach(function (k) { for (var i = 0; i < 6; i++) { var an = (k < 0 ? Math.PI : 0) + k * (-.75 + i * .25); feather(x + k * s * .25, y, s * (1.25 - Math.abs(i - 2) * .1), an, i % 2 ? col : sh(col, -.12), col2 || sh(col, -.45)); } P(); g.moveTo(x + k * s * .2, y - 2); g.quadraticCurveTo(x + k * s * .8, y - s * .5, x + k * s * 1.05, y - s * .25); g.quadraticCurveTo(x + k * s * .7, y + s * .1, x + k * s * .2, y + s * .2); g.closePath(); vol(sh(col, .1), x + k * s * .6, y - s * .2, s * .5); }); }); }
  function fairyWings(x, y, s, col) { part('w', function () { [-1, 1].forEach(function (k) { [[.85, -.45, .75, .5, -.6], [.6, .32, .48, .32, .5]].forEach(function (w) { E(x + k * s * w[0], y + s * w[1], s * w[2], s * w[3], k * w[4]); var wg = g.createLinearGradient(x, y - s, x + k * s * 1.4, y + s * .5); wg.addColorStop(0, 'rgba(255,255,255,.75)'); wg.addColorStop(.6, 'rgba(255,200,240,.55)'); wg.addColorStop(1, 'rgba(180,220,255,.6)'); g.fillStyle = wg; g.fill(); line(col, 2); P(); g.moveTo(x, y); g.lineTo(x + k * s * w[0] * 1.3, y + s * w[1] * 1.2); line('rgba(255,255,255,.7)', 1); }); }); }); }
  function toxAura() { var gr = g.createRadialGradient(80, 100, 10, 80, 100, 78); gr.addColorStop(0, 'rgba(170,255,60,.35)'); gr.addColorStop(.6, 'rgba(120,40,200,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 160, 160); }
  function toxOver() { g.save(); g.globalCompositeOperation = 'source-atop'; for (var i = 0; i < 16; i++) { var x = (i * 47) % 140 + 10, y = (i * 31) % 120 + 20; E(x, y, 4 + i % 4, 3 + i % 3); g.fillStyle = i % 2 ? 'rgba(176,255,64,.45)' : 'rgba(150,60,220,.4)'; g.fill(); } for (var v = 0; v < 7; v++) { P(); var vx = (v * 59) % 130 + 15, vy = (v * 37) % 100 + 30; g.moveTo(vx, vy); for (var s = 0; s < 4; s++) { vx += ((v + s) % 3 - 1) * 6; vy += 6; g.lineTo(vx, vy); } line('rgba(180,255,80,.55)', 1.6); } g.restore(); for (var d = 0; d < 6; d++) { var dx = 40 + d * 16; E(dx, 150 + (d % 2) * 4, 3, 6); g.fillStyle = '#b0ff40'; g.fill(); } }
  function gen(id) {
    var a0 = SP[id][7]; if (has(a0, 'tox')) { toxAura(); gen0(id); toxOver(); } else gen0(id);
  }
  function tailCurve(x0, y0, pts, w, col) { part('t', function () { P(); g.moveTo(x0, y0); g.bezierCurveTo(pts[0], pts[1], pts[2], pts[3], pts[4], pts[5]); line(sh(col, -.5), w + 2.4); P(); g.moveTo(x0, y0); g.bezierCurveTo(pts[0], pts[1], pts[2], pts[3], pts[4], pts[5]); line(col, w); P(); g.moveTo(x0, y0 - w * .25); g.bezierCurveTo(pts[0], pts[1] - w * .3, pts[2], pts[3] - w * .3, pts[4], pts[5] - w * .3); line(sh(col, .3), w * .3); }); }
  function plugTail(x, y, c) { part('t', function () { P(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 14, x + 50, y - 30, x + 34, y - 44); line('#1a1a24', 7); P(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 14, x + 50, y - 30, x + 34, y - 44); line('#4a4a5a', 4); P(); g.moveTo(x + 2, y - 2); g.bezierCurveTo(x + 38, y + 8, x + 46, y - 30, x + 32, y - 42); line('rgba(255,255,255,.35)', 1.2);
    g.save(); g.translate(x + 34, y - 48); g.rotate(-.5); P(); if (g.roundRect) g.roundRect(-9, -8, 18, 16, 4); else g.rect(-9, -8, 18, 16); vol(c[2], 0, 0, 10); line('#6a5a10', 1.2); P(); g.rect(-6, -17, 3.4, 10); g.rect(2.6, -17, 3.4, 10); vol('#d8d8e8', 0, -12, 6); E(0, 1, 2.4); flat('#3a3010'); g.restore(); glow(x + 30, y - 60, 12, 'rgba(255,240,80,A)', .45);
    for (var k = 0; k < 3; k++) { P(); g.moveTo(x + 26 + k * 6, y - 64 - k * 2); g.lineTo(x + 30 + k * 6, y - 70 - k * 2); g.lineTo(x + 27 + k * 6, y - 72 - k * 2); line('#f8f080', 1.4); } }); }
  function skullFace(x, y, r, c) { // tête de mort en sucre (fête des ancêtres), mignonne et fleurie
    if (BACK) return;
    part('e', function () { [-1, 1].forEach(function (s) { var ex = x + s * r * .38, ey = y - r * .02; for (var pt = 0; pt < 8; pt++) { var an = pt * .785; E(ex + Math.cos(an) * r * .27, ey + Math.sin(an) * r * .27, r * .1); flat(['#ff4fa8', '#ffd040', '#40c0ff', '#7ad850'][pt % 4]); } E(ex, ey, r * .23, r * .25); flat('#1a0f24'); E(ex - r * .07, ey - r * .08, r * .07); flat('#fff'); E(ex + r * .06, ey + r * .06, r * .035); flat('#fff'); }); });
    P(); g.moveTo(x, y + r * .22); g.lineTo(x - r * .09, y + r * .36); g.lineTo(x + r * .09, y + r * .36); g.closePath(); flat('#1a0f24');
    P(); g.moveTo(x - r * .34, y + r * .52); g.quadraticCurveTo(x, y + r * .66, x + r * .34, y + r * .52); line('#1a0f24', 2); for (var st = -3; st <= 3; st++) { P(); g.moveTo(x + st * r * .1, y + r * (.5 + (3 - Math.abs(st)) * .02)); g.lineTo(x + st * r * .1, y + r * (.64 + (3 - Math.abs(st)) * .02)); line('#1a0f24', 1.4); }
    P(); g.arc(x, y - r * .55, r * .14, 0, 7); flat('#ff4fa8'); for (var vn = 0; vn < 5; vn++) { P(); g.arc(x - r * .6 + vn * r * .3, y - r * .82, r * .06, 0, 7); flat('#ffd040'); }
    [-1, 1].forEach(function (s) { E(x + s * r * .66, y + r * .3, r * .12, r * .07); g.fillStyle = 'rgba(255,90,160,.5)'; g.fill(); });
  }
  function gen0(id) {
    var a = SP[id][7], c = a.c, b = a.b, big = has(a, 'big') ? 1.13 : 1, H, B, cx = 80, TX = TXK(a, id), sd = id * 31;
    var angry = has(a, 'big') || has(a, 'tox') || has(a, 'brows') && has(a, 'big');
    if (b === 'quad' && STAND.indexOf(id) >= 0) { // à quatre pattes, de trois quarts
      var lb = big;
      if (has(a, 'stinger')) part('t', function () { tailCurve(cx + 40, 110, [cx + 76, 104, cx + 74, 50, cx + 46, 46], 9, c[0]); for (var sg = 0; sg < 5; sg++) { E(cx + 72 - sg * 1.5, 98 - sg * 11, 8 - sg * .6, 6); vol(sh(c[0], .05), cx + 72, 90 - sg * 10, 8); line(sh(c[0], -.5), 1); } poly([cx + 44, 38, cx + 34, 50, cx + 52, 52]); vol(c[2], cx + 44, 46, 8); glow(cx + 42, 46, 12, 'rgba(200,80,220,A)', .5); });
      else if (has(a, 'tail')) tailCurve(cx + 42, 114, [cx + 72, 118, cx + 76, 82, cx + 66, 70], 8 * lb, c[0]);
      B = { x: cx + 8, y: 112, rx: 44 * lb, ry: 25 * lb };
      [[30, 1], [-18, 1]].forEach(function (p) { P(); g.moveTo(B.x + p[0] * lb, B.y + 8); g.lineTo(B.x + p[0] * lb + 2, 146); line(sh(c[0], -.5), 13 * lb); P(); g.moveTo(B.x + p[0] * lb, B.y + 8); g.lineTo(B.x + p[0] * lb + 2, 146); line(sh(c[0], -.22), 10 * lb); paw(B.x + p[0] * lb + 2, 148, 7.5 * lb, sh(c[0], -.22)); });
      var bp2 = function () { P(); g.moveTo(B.x - B.rx, B.y); g.bezierCurveTo(B.x - B.rx, B.y - B.ry * 1.35, B.x + B.rx * 1.05, B.y - B.ry * 1.25, B.x + B.rx, B.y + 2); g.bezierCurveTo(B.x + B.rx * .95, B.y + B.ry * 1.05, B.x - B.rx * .95, B.y + B.ry * 1.05, B.x - B.rx, B.y); };
      bp2(); vol(c[0], B.x, B.y, B.rx); texIn(TX, c[0], B.x, B.y, B.rx, B.ry, sd, bp2); bp2(); line(sh(c[0], -.5), 1.3);
      if (!BACK) { E(B.x - 6, B.y + B.ry * .42, B.rx * .5, B.ry * .32); vol(c[1], B.x - 6, B.y + B.ry * .4, B.rx * .45); }
      [[38, 0], [-8, 0]].forEach(function (p) { P(); g.moveTo(B.x + p[0] * lb - 20, B.y + 10); g.lineTo(B.x + p[0] * lb - 22, 150); line(sh(c[0], -.5), 13 * lb); P(); g.moveTo(B.x + p[0] * lb - 20, B.y + 10); g.lineTo(B.x + p[0] * lb - 22, 150); line(c[0], 10 * lb); paw(B.x + p[0] * lb - 22, 152, 8 * lb, sh(c[0], -.05), has(a, 'claws') ? null : '#f8a8b8'); if (has(a, 'claws') && !BACK) for (var i = 0; i < 3; i++) { P(); g.moveTo(B.x + p[0] * lb - 22 + (i - 1) * 4, 156); g.lineTo(B.x + p[0] * lb - 22 + (i - 1) * 5, 162); line('#f8f4e8', 2.4); } });
      bodyFeats({ f: (a.f || []).filter(function (x) { return ['spikes', 'rings', 'stitches', 'glowdots'].indexOf(x) >= 0; }), c: c }, H || { x: 0, y: 0, r: 1 }, { x: B.x + 6, y: B.y - 4, rx: B.rx * .9, ry: B.ry }, id);
      if (has(a, 'pincers')) part('t', function () { [-1, 1].forEach(function (s) { var px = cx - 30 + s * 20, py = 128; P(); g.moveTo(px + 10, py - 8); g.quadraticCurveTo(px - 2, py + 4, px - 10, py + 14); line(sh(c[0], -.5), 9); P(); g.moveTo(px + 10, py - 8); g.quadraticCurveTo(px - 2, py + 4, px - 10, py + 14); line(c[0], 6.5); P(); g.moveTo(px - 10, py + 14); g.quadraticCurveTo(px - 30, py + 10, px - 26, py - 6); g.quadraticCurveTo(px - 20, py + 6, px - 12, py + 4); g.quadraticCurveTo(px - 22, py - 2, px - 14, py - 10); g.quadraticCurveTo(px - 4, py + 2, px - 10, py + 14); vol(c[0], px - 18, py + 4, 14); line(sh(c[0], -.5), 1.2); }); });
      H = { x: cx - 32, y: 86 - (lb - 1) * 14, r: 27 * lb };
    } else if (b === 'quad' || b === 'dragon') {
      var dr = b === 'dragon';
      if (has(a, 'cape')) { P(); g.moveTo(cx - 30, 92); g.quadraticCurveTo(cx - 62, 140, cx - 50, 156); g.lineTo(cx + 50, 156); g.quadraticCurveTo(cx + 62, 140, cx + 30, 92); g.closePath(); vol('#a01040', cx, 130, 50); }
      if (has(a, 'wings') || dr) wingPair(cx, 98, 36 * big, sh(c[0], -.08), c[2]);
      if (has(a, 'plugtail')) plugTail(cx + 22, 126, c);
      else if (has(a, 'stinger')) part('t', function () { tailCurve(cx + 20, 124, [cx + 60, 128, cx + 66, 66, cx + 40, 54], 9, c[0]); for (var sg = 0; sg < 4; sg++) { E(cx + 60 - sg * 2, 110 - sg * 16, 8 - sg, 6); vol(sh(c[0], .05), cx + 60, 100 - sg * 14, 8); } poly([cx + 40, 46, cx + 30, 56, cx + 46, 58]); vol(c[2], cx + 40, 52, 8); glow(cx + 38, 52, 12, 'rgba(200,80,220,A)', .5); });
      else if (has(a, 'bolttail')) part('t', function () { poly([cx + 22, 126, cx + 44, 112, cx + 36, 106, cx + 60, 86, cx + 52, 80, cx + 76, 54, cx + 46, 78, cx + 54, 84, cx + 32, 100, cx + 40, 106, cx + 18, 118]); vol(c[0], cx + 46, 92, 30); line(sh(c[0], -.5), 1.3); });
      else if (has(a, 'tail')) tailCurve(cx + 22, 126, [cx + 62, 134, cx + 64, 90, cx + 50, 76], 10 * big, c[0]);
      if (has(a, 'tail') && (has(a, 'fluff') || has(a, 'lears'))) part('t', function () { E(cx + 50, 74, 12, 11); vol(has(a, 'lears') ? '#ffffff' : c[2], cx + 50, 74, 12); texIn('fur', c[2], cx + 50, 74, 12, 11, 3, function () { E(cx + 50, 74, 12, 11); }); });
      if (has(a, 'tail') && dr || id === 47) part('t', function () { flame(cx + 50, 70, 8, .3); });
      if (has(a, 'tail') && has(a, 'leaf')) part('t', function () { leaf(cx + 50, 76, 16, -1.2, '#58b040'); leaf(cx + 50, 76, 14, -.4, '#3e9030'); });
      if (has(a, 'tail') && has(a, 'fin')) part('t', function () { P(); g.moveTo(cx + 48, 80); g.quadraticCurveTo(cx + 74, 60, cx + 70, 92); g.quadraticCurveTo(cx + 60, 82, cx + 48, 80); vol(c[1], cx + 64, 78, 14); });
      if (has(a, 'pincers')) part('t', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(cx + s * 30, 126); g.quadraticCurveTo(cx + s * 52, 120, cx + s * 54, 98); line(sh(c[0], -.1), 8); P(); g.moveTo(cx + s * 54, 98); g.quadraticCurveTo(cx + s * 70, 86, cx + s * 58, 76); g.quadraticCurveTo(cx + s * 56, 88, cx + s * 48, 92); g.closePath(); vol(c[0], cx + s * 58, 86, 12); P(); g.moveTo(cx + s * 50, 96); g.quadraticCurveTo(cx + s * 40, 84, cx + s * 46, 76); line(sh(c[0], -.1), 5); }); });
      B = { x: cx, y: 120, rx: 40 * big, ry: 26 * big };
      [[-27, 138], [27, 138]].forEach(function (p) { E(cx + p[0] * big, p[1], 10 * big, 14); vol(sh(c[0], -.2), cx + p[0], p[1], 12); paw(cx + p[0] * big * 1.05, 149, 8.5 * big, sh(c[0], -.2)); });
      P(); g.moveTo(cx - B.rx, B.y + 4); g.bezierCurveTo(cx - B.rx * 1.05, B.y - B.ry * 1.3, cx + B.rx * 1.05, B.y - B.ry * 1.3, cx + B.rx, B.y + 4); g.bezierCurveTo(cx + B.rx * .95, B.y + B.ry * 1.05, cx - B.rx * .95, B.y + B.ry * 1.05, cx - B.rx, B.y + 4); vol(c[0], B.x, B.y, B.rx);
      texIn(TX, c[0], B.x, B.y, B.rx, B.ry, sd, function () { E(B.x, B.y + 2, B.rx, B.ry * 1.05); });
      if (!BACK) { E(B.x, B.y + 8, B.rx * .52, B.ry * .62); vol(c[1], B.x, B.y + 6, B.rx * .55); if (dr || has(a, 'plates')) for (var pl = 0; pl < 3; pl++) { P(); g.moveTo(B.x - B.rx * .4, B.y + pl * 6); g.quadraticCurveTo(B.x, B.y + 4 + pl * 6, B.x + B.rx * .4, B.y + pl * 6); line(sh(c[1], -.3), 1.2); } }
      [[-14, 142], [14, 142]].forEach(function (p) { E(cx + p[0] * big, p[1], 9 * big, 13); vol(c[0], cx + p[0], p[1], 12); paw(cx + p[0] * big, 151, 9 * big, sh(c[0], -.05), has(a, 'claws') ? null : '#f8a8b8'); if (has(a, 'claws') && !BACK) for (var i = 0; i < 3; i++) { P(); g.moveTo(cx + p[0] * big + (i - 1) * 4, 156); g.lineTo(cx + p[0] * big + (i - 1) * 5, 162); line('#f8f4e8', 2.4); } });
      H = { x: cx, y: 80 - (big - 1) * 22, r: 30 * big };
    } else if (b === 'biped' || b === 'legend' || b === 'robot') {
      var hh = b === 'legend' ? 1.25 : big, rob = b === 'robot';
      if (has(a, 'cape')) { P(); g.moveTo(cx - 26, 84); g.quadraticCurveTo(cx - 60, 140, cx - 46, 156); g.lineTo(cx + 46, 156); g.quadraticCurveTo(cx + 60, 140, cx + 26, 84); g.closePath(); vol('#a01040', cx, 120, 50); }
      if (has(a, 'wings')) wingPair(cx, 88, 40 * hh, sh(c[0], -.05), c[2]);
      if (has(a, 'wings2')) fairyWings(cx, 90, 34 * hh, c[2]);
      if (has(a, 'plugtail')) plugTail(cx + 18, 130, c);
      else if (has(a, 'bolttail')) part('t', function () { poly([cx + 20, 130, cx + 42, 116, cx + 34, 110, cx + 58, 90, cx + 50, 84, cx + 74, 58, cx + 44, 82, cx + 52, 88, cx + 30, 104, cx + 38, 110, cx + 16, 122]); vol(c[0], cx + 46, 96, 30); line(sh(c[0], -.5), 1.3); });
      else if (has(a, 'tail')) tailCurve(cx + 18, 130, [cx + 62, 142, cx + 66, 100, cx + 54, 86], 11, c[0]);
      B = { x: cx, y: 113, rx: 30 * hh, ry: 31 * hh };
      if (has(a, 'treads')) { P(); g.rect(cx - 42, 136, 84, 22); vol('#303040', cx, 146, 40); for (var tr = 0; tr < 8; tr++) { E(cx - 36 + tr * 10.3, 147, 4.5); vol('#707088', cx - 36 + tr * 10.3, 147, 5); } }
      else [-1, 1].forEach(function (s) { P(); g.moveTo(cx + s * 12 * hh, 132); g.quadraticCurveTo(cx + s * 18 * hh, 142, cx + s * 16 * hh, 146); line(sh(c[0], -.5), 15 * hh); P(); g.moveTo(cx + s * 12 * hh, 132); g.quadraticCurveTo(cx + s * 18 * hh, 142, cx + s * 16 * hh, 146); line(sh(c[0], -.18), 12 * hh); if (rob) { P(); g.rect(cx + s * 16 * hh - 12, 144, 24, 12); vol(c[1], cx + s * 16, 150, 12); } else paw(cx + s * 17 * hh, 150, 11 * hh, sh(c[0], -.15)); });
      if (rob) { P(); if (g.roundRect) g.roundRect(B.x - B.rx, B.y - B.ry, B.rx * 2, B.ry * 2, 8); else g.rect(B.x - B.rx, B.y - B.ry, B.rx * 2, B.ry * 2); vol(c[0], B.x, B.y, B.rx); line(sh(c[0], -.5), 1.4); texIn('panel', c[0], B.x, B.y, B.rx, B.ry, sd, function () { P(); g.rect(B.x - B.rx, B.y - B.ry, B.rx * 2, B.ry * 2); }); if (!BACK) { P(); g.rect(B.x - 14, B.y - 12, 28, 18); vol(c[1], B.x, B.y, 14); for (var bt = 0; bt < 3; bt++) { E(B.x - 8 + bt * 8, B.y - 3, 2.6); flat([c[2], '#f04040', '#40f070'][bt]); } } }
      else { P(); g.moveTo(B.x, B.y - B.ry); g.bezierCurveTo(B.x + B.rx * 1.25, B.y - B.ry, B.x + B.rx * 1.15, B.y + B.ry * 1.1, B.x, B.y + B.ry); g.bezierCurveTo(B.x - B.rx * 1.15, B.y + B.ry * 1.1, B.x - B.rx * 1.25, B.y - B.ry, B.x, B.y - B.ry); vol(c[0], B.x, B.y, B.rx); line(sh(c[0], -.5), 1.2); texIn(TX, c[0], B.x, B.y, B.rx, B.ry, sd, function () { E(B.x, B.y, B.rx * 1.08, B.ry); }); if (!BACK) { E(B.x, B.y + 6, B.rx * .6, B.ry * .64); vol(c[1], B.x, B.y + 6, B.rx * .6); } }
      if (has(a, 'fur')) { for (var f = 0; f < 9; f++) { var fx0 = B.x - B.rx * .9 + f * B.rx * .225; P(); g.moveTo(fx0 - 6, B.y + B.ry * .6); g.quadraticCurveTo(fx0 - 4, B.y + B.ry * 1.05, fx0, B.y + B.ry * 1.12); g.quadraticCurveTo(fx0 + 4, B.y + B.ry * 1.05, fx0 + 6, B.y + B.ry * .6); vol(c[0], fx0, B.y + B.ry * .8, 9); } [-1, 1].forEach(function (s) { for (var t = 0; t < 4; t++) { P(); g.moveTo(B.x + s * B.rx * (.7 + t * .12), B.y - B.ry * (.6 - t * .25)); g.quadraticCurveTo(B.x + s * B.rx * (1.15 + t * .05), B.y - B.ry * (.5 - t * .25), B.x + s * B.rx * (1.05 + t * .06), B.y - B.ry * (.25 - t * .25)); line(sh(c[0], -.08), 4); } }); }
      part('t', function () { [-1, 1].forEach(function (s) { var ex = cx + s * B.rx * 1.38, ey = B.y + B.ry * .5; P(); g.moveTo(cx + s * B.rx * .8, B.y - B.ry * .5); g.quadraticCurveTo(cx + s * B.rx * 1.55, B.y - 4, ex, ey); line(sh(c[0], -.5), 14 * hh); P(); g.moveTo(cx + s * B.rx * .8, B.y - B.ry * .5); g.quadraticCurveTo(cx + s * B.rx * 1.55, B.y - 4, ex, ey); line(rob ? c[1] : c[0], 11 * hh); if (has(a, 'gloves')) { E(ex, ey + 4, 12 * hh, 11 * hh); vol(c[2], ex, ey + 2, 12); E(ex - s * 4, ey, 5, 4); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); P(); g.moveTo(ex - 9, ey - 5); g.lineTo(ex + 9, ey - 5); line('#fff', 2.4); } else if (rob) { E(ex, ey + 3, 7); vol(c[1], ex, ey + 3, 7); P(); g.moveTo(ex - 6, ey + 8); g.lineTo(ex - 8, ey + 14); g.moveTo(ex + 6, ey + 8); g.lineTo(ex + 8, ey + 14); line(c[1], 3); } else { E(ex, ey + 3, 7.5, 7); vol(sh(c[0], .05), ex, ey + 3, 7); for (var fi = -1; fi <= 1; fi++) { P(); g.moveTo(ex + fi * 3, ey + 6); g.lineTo(ex + fi * 3.4, ey + 9); line(sh(c[0], -.45), 1); } } }); });
      H = { x: cx, y: 64 - (hh - 1) * 22, r: 28 * hh };
      if (rob) {
        part('h', function () { P(); if (g.roundRect) g.roundRect(H.x - H.r, H.y - H.r * .85, H.r * 2, H.r * 1.7, 7); else g.rect(H.x - H.r, H.y - H.r * .85, H.r * 2, H.r * 1.7); vol(c[0], H.x, H.y, H.r); line(sh(c[0], -.5), 1.4); P(); g.moveTo(H.x, H.y - H.r * .85); g.lineTo(H.x, H.y - H.r * 1.45); line(c[1], 3); E(H.x, H.y - H.r * 1.5, 5); flat(c[2]); glow(H.x, H.y - H.r * 1.5, 12, 'rgba(120,240,255,A)', .6); [-1, 1].forEach(function (s) { E(H.x + s * H.r * 1.02, H.y, 5, 9); vol(c[1], H.x + s * H.r, H.y, 8); });
          if (!BACK) { P(); if (g.roundRect) g.roundRect(H.x - H.r * .78, H.y - H.r * .45, H.r * 1.56, H.r * .78, 5); else g.rect(H.x - H.r * .78, H.y - H.r * .45, H.r * 1.56, H.r * .78); flat('#101820'); part('e', function () { [-1, 1].forEach(function (s) { glow(H.x + s * H.r * .35, H.y - H.r * .06, 12, 'rgba(120,240,255,A)'.replace('120,240,255', c[2] === '#f0e030' ? '255,240,60' : c[2] === '#b0ff40' ? '170,255,60' : '120,240,255'), .7); P(); if (g.roundRect) g.roundRect(H.x + s * H.r * .35 - 6, H.y - H.r * .06 - 5, 12, 10, 3); else g.rect(H.x + s * H.r * .35 - 6, H.y - H.r * .06 - 5, 12, 10); flat(c[2]); E(H.x + s * H.r * .35 - 2, H.y - H.r * .06 - 2, 2); flat('#fff'); }); }); for (var gr2 = 0; gr2 < 5; gr2++) { g.fillStyle = sh(c[0], -.35); g.fillRect(H.x - 10 + gr2 * 4.5, H.y + H.r * .5, 2.5, 6); } } });
        feats(a, H, B, id); bodyFeats(a, H, B, id); return;
      }
    } else if (b === 'bird') {
      B = { x: cx, y: 112, rx: 36 * big, ry: 34 * big };
      part('t', function () { for (var tf = 0; tf < 5; tf++) feather(cx, 130, 26 * big + (2 - Math.abs(tf - 2)) * 6, Math.PI / 2 + (tf - 2) * .32, sh(c[0], -.18), sh(c[0], -.45)); });
      featherWings(cx, 104, 34 * big, sh(c[0], -.06), sh(c[0], -.45));
      [-1, 1].forEach(function (s) { P(); g.moveTo(cx + s * 10, 140); g.lineTo(cx + s * 13, 152); line(sh(c[2], -.2), 4); for (var tl = -1; tl <= 1; tl++) { P(); g.moveTo(cx + s * 13, 152); g.lineTo(cx + s * 13 + tl * 6, 158); line(sh(c[2], -.2), 3); if (has(a, 'talons')) { E(cx + s * 13 + tl * 6, 159, 1.6); flat('#fff'); } } });
      E(B.x, B.y, B.rx, B.ry); vol(c[0], B.x, B.y, B.rx); texIn('feather', c[0], B.x, B.y, B.rx, B.ry, sd, function () { E(B.x, B.y, B.rx, B.ry); }); E(B.x, B.y, B.rx, B.ry); line(sh(c[0], -.5), 1.2);
      if (!BACK) { E(B.x, B.y + 10, B.rx * .62, B.ry * .62); vol(c[1], B.x, B.y + 10, B.rx * .6); texIn('feather', c[1], B.x, B.y + 10, B.rx * .62, B.ry * .62, sd + 3, function () { E(B.x, B.y + 10, B.rx * .62, B.ry * .62); }); }
      H = { x: cx, y: 72, r: 27 * big };
      part('h', function () { E(H.x, H.y, H.r, H.r * .96); vol(c[0], H.x, H.y, H.r); texIn('feather', c[0], H.x, H.y, H.r, H.r, sd + 9, function () { E(H.x, H.y, H.r, H.r * .96); }); E(H.x, H.y, H.r, H.r * .96); line(sh(c[0], -.5), 1.2); if (!BACK && id === 12) { E(H.x, H.y - 4, H.r * .9, H.r * .7); vol('#f8f4e8', H.x, H.y - 6, H.r * .8); } feats(a, H, B, id); face2(H.x, H.y - 2, H.r, c, a, { beak: c[2], hook: has(a, 'big'), angry: has(a, 'big') || has(a, 'brows'), brows: has(a, 'brows'), er: has(a, 'owl') ? .3 : .25 }); });
      bodyFeats(a, H, B, id); return;
    } else if (b === 'worm') {
      part('t', function () { for (var s2 = 5; s2 >= 1; s2--) { var sx = 64 + s2 * 13, sy = 140 - s2 * 2 + Math.sin(s2 * 1.3) * 3; E(sx, sy, 17 - s2 * .8, 15 - s2 * .8); vol(s2 % 2 ? c[0] : sh(c[0], -.08), sx, sy, 17); line(sh(c[0], -.5), 1.1); if (has(a, 'spots') && !BACK) { E(sx, sy - 5, 4, 3); flat(c[2]); E(sx, sy - 5, 1.6); flat('#20101a'); } if (has(a, 'stripes')) { g.save(); E(sx, sy, 17 - s2 * .8, 15 - s2 * .8); g.clip(); g.fillStyle = c[2]; g.fillRect(sx - 4, sy - 20, 6, 40); g.fillStyle = '#ffffff'; g.fillRect(sx + 3, sy - 20, 2.4, 40); g.restore(); } E(sx - 4, sy + 13, 3, 3.5); vol(sh(c[1], -.1), sx - 4, sy + 13, 3); E(sx + 5, sy + 13, 3, 3.5); vol(sh(c[1], -.1), sx + 5, sy + 13, 3); } });
      H = { x: 60, y: 108, r: 27 }; B = { x: 80, y: 136, rx: 40, ry: 16 };
      part('h', function () { E(H.x, H.y, H.r, H.r * .95); vol(c[0], H.x, H.y, H.r); texIn('gloss', c[0], H.x, H.y, H.r, H.r, 1, function () { E(H.x, H.y, H.r, H.r * .95); }); E(H.x, H.y, H.r, H.r * .95); line(sh(c[0], -.5), 1.2); if (!BACK) { E(H.x, H.y + H.r * .4, H.r * .62, H.r * .42); vol(c[1], H.x, H.y + H.r * .4, H.r * .6); } feats(a, H, B, id); face2(H.x, H.y - 2, H.r, c, a, { er: .27 }); });
      return;
    } else if (b === 'cocoon') {
      if (has(a, 'silk')) part('t', function () { for (var sl = 0; sl < 3; sl++) { P(); g.moveTo(80 + (sl - 1) * 12, 40); g.lineTo(80 + (sl - 1) * 30, 0); line('rgba(255,255,240,.85)', 1.2); } });
      P(); g.moveTo(80, 36); g.bezierCurveTo(126, 66, 120, 142, 80, 158); g.bezierCurveTo(40, 142, 34, 66, 80, 36); vol(c[0], 80, 96, 56); line(sh(c[0], -.5), 1.3);
      g.save(); P(); g.moveTo(80, 36); g.bezierCurveTo(126, 66, 120, 142, 80, 158); g.bezierCurveTo(40, 142, 34, 66, 80, 36); g.clip(); for (var l = 0; l < 7; l++) { P(); g.moveTo(40, 58 + l * 15); g.quadraticCurveTo(80, 70 + l * 15 + (l % 2) * 6, 122, 54 + l * 15); line(sh(c[0], -.3), 3); P(); g.moveTo(40, 55 + l * 15); g.quadraticCurveTo(80, 67 + l * 15 + (l % 2) * 6, 122, 51 + l * 15); line(sh(c[0], .3), 1.2); } texIn('gloss', c[0], 80, 96, 40, 56, 2, function () { E(80, 96, 44, 62); }); g.restore();
      if (has(a, 'golddots')) { [[64, 60], [96, 62], [58, 120], [102, 118], [80, 136], [72, 50], [88, 50]].forEach(function (p) { E(p[0], p[1], 2.6); vol('#f8d040', p[0], p[1], 3); }); P(); g.moveTo(52, 70); g.quadraticCurveTo(80, 62, 108, 70); line('#20202a', 2.4); for (var gd2 = 0; gd2 < 7; gd2++) { E(56 + gd2 * 8, 68 - Math.sin(gd2 / 6 * 3.14) * 5, 1.5); flat('#f8d040'); } }
      if (!BACK) { H = { x: 80, y: 86, r: 26 }; part('h', function () { P(); g.moveTo(58, 78); g.quadraticCurveTo(80, 70, 102, 78); g.lineTo(102, 98); g.quadraticCurveTo(80, 106, 58, 98); g.closePath(); flat('#2a2010'); part('e', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(80 + s * 4, 86); g.quadraticCurveTo(80 + s * 12, 80, 80 + s * 18, 87); g.quadraticCurveTo(80 + s * 12, 91, 80 + s * 4, 86); flat('#f8e040'); E(80 + s * 11, 86, 1.6, 3); flat('#201000'); }); }); }); }
      return;
    } else if (b === 'butterfly') {
      part('w', function () { [-1, 1].forEach(function (k) {
        P(); g.moveTo(80, 86); g.bezierCurveTo(80 + k * 30, 30, 80 + k * 78, 22, 80 + k * 72, 70); g.bezierCurveTo(80 + k * 70, 92, 80 + k * 40, 96, 80, 96); vol(c[0], 80 + k * 40, 66, 40); line('#30284a', 2);
        P(); g.moveTo(80, 98); g.bezierCurveTo(80 + k * 54, 98, 80 + k * 60, 146, 80 + k * 30, 140); g.bezierCurveTo(80 + k * 16, 136, 80 + k * 6, 118, 80, 104); vol(sh(c[0], -.05), 80 + k * 32, 118, 26); line('#30284a', 2);
        g.save(); P(); g.moveTo(80, 86); g.bezierCurveTo(80 + k * 30, 30, 80 + k * 78, 22, 80 + k * 72, 70); g.bezierCurveTo(80 + k * 70, 92, 80 + k * 40, 96, 80, 96); g.clip(); for (var vn = 0; vn < 5; vn++) { P(); g.moveTo(80, 92); g.quadraticCurveTo(80 + k * (20 + vn * 8), 60 - vn * 4, 80 + k * (34 + vn * 9), 30 + vn * 9); line('rgba(40,30,70,.35)', 1.2); } P(); g.moveTo(80 + k * 74, 26); g.bezierCurveTo(80 + k * 80, 50, 80 + k * 80, 70, 80 + k * 70, 80); line(c[2], 7); g.restore();
        if (has(a, 'monarch')) { g.save(); P(); g.moveTo(80, 86); g.bezierCurveTo(80 + k * 30, 30, 80 + k * 78, 22, 80 + k * 72, 70); g.bezierCurveTo(80 + k * 70, 92, 80 + k * 40, 96, 80, 96); g.moveTo(80, 98); g.bezierCurveTo(80 + k * 54, 98, 80 + k * 60, 146, 80 + k * 30, 140); g.bezierCurveTo(80 + k * 16, 136, 80 + k * 6, 118, 80, 104); g.clip(); for (var mv = 0; mv < 6; mv++) { P(); g.moveTo(80, 96); g.quadraticCurveTo(80 + k * (14 + mv * 9), 70 - mv * 6 + (mv > 3 ? 50 : 0), 80 + k * (30 + mv * 9), 34 + mv * 14); line('#20182a', 2.6); } P(); g.moveTo(80, 86); g.bezierCurveTo(80 + k * 30, 30, 80 + k * 78, 22, 80 + k * 72, 70); g.bezierCurveTo(80 + k * 70, 92, 80 + k * 40, 96, 80, 96); line('#20182a', 9); P(); g.moveTo(80, 98); g.bezierCurveTo(80 + k * 54, 98, 80 + k * 60, 146, 80 + k * 30, 140); line('#20182a', 9); function bz(p, t) { var u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; }
          var W1 = [80, 86, 80 + k * 30, 30, 80 + k * 78, 22, 80 + k * 72, 70], W2 = [80, 98, 80 + k * 54, 98, 80 + k * 60, 146, 80 + k * 30, 140];
          for (var wd = 0; wd < 12; wd++) { var q1 = bz(W1, .3 + wd * .055), q2 = bz(W2, .25 + wd * .055); var cx1 = 80 + k * 45, cy1 = 62, cx2 = 80 + k * 34, cy2 = 120; var d1 = Math.hypot(q1[0] - cx1, q1[1] - cy1) || 1, d2 = Math.hypot(q2[0] - cx2, q2[1] - cy2) || 1; E(q1[0] + (cx1 - q1[0]) / d1 * 2.6, q1[1] + (cy1 - q1[1]) / d1 * 2.6, 1.5); flat('#fff'); if (wd < 10) { E(q2[0] + (cx2 - q2[0]) / d2 * 2.6, q2[1] + (cy2 - q2[1]) / d2 * 2.6, 1.3); flat('#fff'); } }
          g.restore(); }
        else if (has(a, 'eyespots')) { E(80 + k * 46, 62, 13); vol(c[1], 80 + k * 46, 62, 13); E(80 + k * 46, 62, 7); flat(c[2]); E(80 + k * 44, 60, 2.4); flat('#fff'); } else { E(80 + k * 44, 64, 12); flat(c[1]); }
        if (!has(a, 'monarch')) { E(80 + k * 30, 122, 7); flat(c[2]); E(80 + k * 30, 122, 3); flat(c[1]); }
        if (!has(a, 'monarch')) for (var dp = 0; dp < 6; dp++) { E(80 + k * (24 + dp * 9), 40 + (dp * 13) % 40, 1.4); flat('rgba(255,255,255,.9)'); }
      }); });
      P(); g.moveTo(80, 76); g.bezierCurveTo(90, 86, 90, 128, 80, 134); g.bezierCurveTo(70, 128, 70, 86, 80, 76); vol(c[2], 80, 104, 14); for (var rg = 0; rg < 4; rg++) { P(); g.moveTo(72, 96 + rg * 8); g.quadraticCurveTo(80, 100 + rg * 8, 88, 96 + rg * 8); line('rgba(0,0,0,.25)', 1.2); }
      H = { x: 80, y: 66, r: 17 }; B = { x: 80, y: 104, rx: 10, ry: 28 };
      part('h', function () { E(H.x, H.y, H.r); vol(c[2], H.x, H.y, H.r); texIn('fur', c[2], H.x, H.y, H.r, H.r, 5, function () { E(H.x, H.y, H.r); }); feats({ f: ['antenna'], c: c }, H, B, id); face2(H.x, H.y, H.r, c, a, { er: .34, gap: .44, nomouth: false, lash: true }); });
      return;
    } else if (b === 'rock') {
      B = { x: cx, y: 116, rx: 44 * big, ry: 36 * big };
      if (has(a, 'shell')) { B.ry *= .9; }
      if (has(a, 'arms')) part('t', function () { [-1, 1].forEach(function (s) { E(cx + s * B.rx * 1.12, 120, 14 * big, 19 * big, s * .3); vol(c[1], cx + s * B.rx * 1.12, 116, 17); texIn('rock', c[1], cx + s * B.rx * 1.12, 120, 14, 19, 7 + s, function () { E(cx + s * B.rx * 1.12, 120, 14 * big, 19 * big, s * .3); }); E(cx + s * B.rx * 1.12, 120, 14 * big, 19 * big, s * .3); line(sh(c[1], -.5), 1.2); for (var kn = 0; kn < 3; kn++) { E(cx + s * B.rx * 1.12 + (kn - 1) * 6, 136 * (big > 1 ? 1.02 : 1), 4.5, 4); vol(sh(c[1], -.1), cx + s * B.rx * 1.12 + (kn - 1) * 6, 136, 4); } }); });
      [-1, 1].forEach(function (s) { E(cx + s * 22 * big, 152, 13 * big, 7); vol(sh(c[0], -.25), cx + s * 22, 152, 12); });
      var rk = [cx - B.rx, 150, cx - B.rx * 1.08, 112, cx - B.rx * .72, 84 - (big - 1) * 30, cx - B.rx * .25, 70 - (big - 1) * 30, cx + B.rx * .3, 72 - (big - 1) * 30, cx + B.rx * .78, 86 - (big - 1) * 30, cx + B.rx * 1.08, 108, cx + B.rx, 150];
      poly(rk); vol(c[0], cx, 110, B.rx); texIn('rock', c[0], cx, 110, B.rx, B.ry * 1.2, sd, function () { poly(rk); });
      if (!BACK) { poly([cx - B.rx * .72, 84 - (big - 1) * 30, cx - B.rx * .25, 70 - (big - 1) * 30, cx + B.rx * .3, 72 - (big - 1) * 30, cx + B.rx * .1, 96, cx - B.rx * .45, 98]); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill(); }
      poly(rk); line(sh(c[0], -.55), 1.6);
      if (has(a, 'shell') && !BACK) { for (var hx2 = 0; hx2 < 5; hx2++) { var hxx = cx - 32 + hx2 * 16, hyy = 98 + (hx2 % 2) * 8; P(); for (var hk = 0; hk < 6; hk++) g.lineTo(hxx + Math.cos(hk * 1.047) * 8, hyy + Math.sin(hk * 1.047) * 7); g.closePath(); line(sh(c[0], -.4), 2); } }
      if (has(a, 'snowcap')) { P(); g.moveTo(cx - B.rx * .78, 88 - (big - 1) * 30); g.lineTo(cx - B.rx * .25, 70 - (big - 1) * 30); g.lineTo(cx + B.rx * .3, 72 - (big - 1) * 30); g.lineTo(cx + B.rx * .82, 88 - (big - 1) * 30); for (var sn = 0; sn < 6; sn++) g.lineTo(cx + B.rx * (.8 - sn * .32), 88 - (big - 1) * 30 + (sn % 2) * 9); g.closePath(); vol('#ffffff', cx, 74, 40); }
      if (has(a, 'flame')) part('t', function () { for (var fl = 0; fl < 3; fl++) flame(cx - 18 + fl * 18, 72 - (big - 1) * 30, 10, (fl - 1) * .2); });
      H = { x: cx, y: 106, r: 30 };
      bodyFeats({ f: (a.f || []).filter(function (x) { return ['spikes', 'moss', 'flowers', 'lava'].indexOf(x) >= 0; }), c: c }, H, B, id);
      part('h', function () { face2(H.x, H.y, H.r, c, a, { angry: !has(a, 'sneaky') && id !== 64, sleepy: has(a, 'sneaky'), brows: has(a, 'brows') || has(a, 'big'), gap: .38, skin: c[0], teeth: has(a, 'big') }); });
      return;
    } else if (b === 'blob') {
      B = { x: cx, y: 118, rx: 46 * big, ry: 38 * big };
      if (has(a, 'drip')) for (var d = 0; d < 5; d++) { P(); g.moveTo(cx - 40 + d * 20, 148); g.quadraticCurveTo(cx - 44 + d * 20, 158, cx - 40 + d * 20, 160); g.quadraticCurveTo(cx - 36 + d * 20, 158, cx - 38 + d * 20, 148); vol(c[0], cx - 40 + d * 20, 154, 8); }
      var bp = function () { P(); g.moveTo(cx - B.rx, 154); g.quadraticCurveTo(cx - B.rx * 1.12, B.y - B.ry * 1.25, cx, B.y - B.ry * 1.38); g.quadraticCurveTo(cx + B.rx * 1.12, B.y - B.ry * 1.25, cx + B.rx, 154); g.quadraticCurveTo(cx, 160, cx - B.rx, 154); };
      bp(); vol(c[0], cx, B.y - 10, B.rx); texIn('gloss', c[0], cx, B.y - 6, B.rx, B.ry, sd, bp); bp(); line(sh(c[0], -.5), 1.4);
      if (has(a, 'flame') || has(a, 'embers')) part('h', function () { for (var bf = 0; bf < 3; bf++) flame(cx - 16 + bf * 16, B.y - B.ry * 1.25 + Math.abs(bf - 1) * 6, 9 - Math.abs(bf - 1) * 2, (bf - 1) * .25); });
      if (has(a, 'ears')) part('h', function () { [-1, 1].forEach(function (s) { poly([cx + s * 16, B.y - B.ry * 1.15, cx + s * 34, B.y - B.ry * 1.65, cx + s * 38, B.y - B.ry * .9]); vol(c[0], cx + s * 30, B.y - B.ry * 1.2, 14); line(sh(c[0], -.5), 1.1); }); });
      H = { x: cx, y: 112, r: 34 };
      bodyFeats(a, H, B, id);
      part('h', function () { face2(H.x, H.y, H.r, c, a, { teeth: has(a, 'teeth'), fangs: has(a, 'teeth') && has(a, 'big'), open: has(a, 'big'), angry: has(a, 'tox'), er: .26, iris: c[2] === '#802010' ? '#802010' : undefined }); });
      return;
    } else if (b === 'fish') {
      var fb = big;
      part('t', function () { P(); g.moveTo(cx + 30, 112); g.quadraticCurveTo(cx + 56, 92, cx + 72, 76); g.quadraticCurveTo(cx + 64, 108, cx + 72, 146); g.quadraticCurveTo(cx + 54, 128, cx + 30, 116); g.closePath(); vol(sh(c[0], -.1), cx + 56, 112, 24); line(sh(c[0], -.5), 1.2); for (var fr = 0; fr < 5; fr++) { P(); g.moveTo(cx + 34, 113); g.lineTo(cx + 66, 80 + fr * 15); line('rgba(0,0,0,.16)', 1.2); } });
      if (has(a, 'fin')) part('w', function () { P(); g.moveTo(cx - 22, 86); g.quadraticCurveTo(cx + 2, 34, cx + 24, 40); g.quadraticCurveTo(cx + 14, 66, cx + 22, 86); g.closePath(); vol(c[0], cx, 66, 22); line(sh(c[0], -.5), 1.2); });
      else part('w', function () { P(); g.moveTo(cx - 14, 86); g.quadraticCurveTo(cx + 2, 60, cx + 20, 66); g.quadraticCurveTo(cx + 12, 78, cx + 16, 88); g.closePath(); vol(c[2], cx, 76, 14); line(sh(c[2], -.5), 1); });
      var fp = function () { E(cx - 6, 112, 48 * fb, 33 * fb); };
      fp(); vol(c[0], cx - 6, 108, 46); texIn('scale', c[0], cx - 6, 112, 48 * fb, 33 * fb, sd, fp); fp(); line(sh(c[0], -.5), 1.4);
      if (!BACK) { P(); g.ellipse(cx - 6, 116, 40 * fb, 22 * fb, 0, .1, Math.PI - .1); g.quadraticCurveTo(cx - 6, 108, cx + 33 * fb, 122); vol(c[1], cx - 6, 126, 30); if (has(a, 'gills')) for (var gl2 = 0; gl2 < 3; gl2++) { P(); g.arc(cx - 6 - gl2 * 5, 110, 14, -.9, .9); line(sh(c[0], -.45), 1.6); } }
      part('w', function () { P(); g.moveTo(cx - 6, 124); g.quadraticCurveTo(cx + 12, 140, cx + 2, 150); g.quadraticCurveTo(cx - 4, 140, cx - 14, 130); g.closePath(); vol(c[2] === '#f0f0f0' ? sh(c[0], .1) : c[2], cx, 136, 12); });
      H = { x: cx - 30, y: 104, r: 28 };
      if (!BACK) part('h', function () { eye2(cx - 30, 102, 10, '#202840', { angry: has(a, 'big'), s: -1, lx: -.2, skin: c[0] }); P(); g.moveTo(cx - 52, 118); g.quadraticCurveTo(cx - 40, 126, cx - 30, 119); line('#2a1a20', 2.6); if (has(a, 'teeth')) for (var t2 = 0; t2 < 4; t2++) { poly([cx - 50 + t2 * 5, 119, cx - 46 + t2 * 5, 119, cx - 48 + t2 * 5, 127]); flat('#fff'); } E(cx - 44, 112, 3, 2); g.fillStyle = 'rgba(255,110,150,.4)'; g.fill(); if (has(a, 'scar')) { P(); g.moveTo(cx - 20, 92); g.lineTo(cx - 8, 112); line('#c03040', 2.2); for (var sc0 = 0; sc0 < 3; sc0++) { P(); g.moveTo(cx - 20 + sc0 * 4 - 3, 96 + sc0 * 6); g.lineTo(cx - 20 + sc0 * 4 + 3, 94 + sc0 * 6); line('#c03040', 1.2); } } });
      bodyFeats(a, H, { x: cx - 6, y: 112, rx: 46, ry: 32 }, id);
      return;
    } else if (b === 'ghost' || b === 'jelly') {
      var gy = 92, gh = b === 'ghost';
      if (gh) part('t', function () { P(); g.moveTo(cx - 38, 118); g.lineTo(cx - 38, 136); for (var wv = 0; wv < 4; wv++) g.quadraticCurveTo(cx - 30 + wv * 20, 156 - (wv % 2) * 16, cx - 18 + wv * 20, 138); g.lineTo(cx + 38, 118); g.closePath(); g.globalAlpha = .9; vol(c[0], cx, 130, 40); g.globalAlpha = 1; });
      else part('t', function () { for (var tn = 0; tn < 6; tn++) { var tx2 = cx - 30 + tn * 12; P(); g.moveTo(tx2, gy + 8); g.bezierCurveTo(tx2 - 8, 116, tx2 + 8, 132, tx2 - 2, 158 - (tn % 2) * 8); line(sh(c[2], -.3), 5); P(); g.moveTo(tx2, gy + 8); g.bezierCurveTo(tx2 - 8, 116, tx2 + 8, 132, tx2 - 2, 158 - (tn % 2) * 8); line(c[2], 3); for (var dt = 0; dt < 3; dt++) { E(tx2 - 1 + (dt % 2) * 3, 118 + dt * 12, 1.4); flat('#fff'); } } });
      var gp = function () { P(); g.moveTo(cx - 42, gh ? 120 : gy + 4); g.bezierCurveTo(cx - 46, gy - 62, cx + 46, gy - 62, cx + 42, gh ? 120 : gy + 4); if (!gh) g.quadraticCurveTo(cx, gy + 22, cx - 42, gy + 4); else g.closePath(); };
      g.globalAlpha = gh ? .94 : .9; gp(); vol(c[0], cx, gy - 10, 46); g.globalAlpha = 1;
      if (!gh) { g.save(); gp(); g.clip(); E(cx, gy + 4, 28, 14); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill(); for (var ov = 0; ov < 4; ov++) { P(); g.arc(cx, gy + 10, 16 + ov * 8, Math.PI * 1.1, Math.PI * 1.9); line('rgba(255,255,255,.18)', 2); } g.restore(); }
      texIn('gloss', c[0], cx, gy - 14, 40, 36, sd, gp); gp(); line(sh(c[0], -.45), 1.3);
      if (gh) for (var sm = 0; sm < 4; sm++) wisp(cx + (sm - 1.5) * 22, 30 - (sm % 2) * 8, 6, (sm - 1.5) * .3);
      H = { x: cx, y: gy - 16, r: 30 }; B = { x: cx, y: gy + 10, rx: 40, ry: 34 };
      part('h', function () { feats(a, H, B, id); if (has(a, 'skull')) { skullFace(H.x, H.y + 4, H.r, c); return; } face2(H.x, H.y + 4, H.r, c, a, { teeth: has(a, 'teeth'), open: gh && has(a, 'big'), angry: has(a, 'big') || has(a, 'tox'), iris: c[2] === '#f8f040' ? '#e0d020' : c[2] === '#f04080' ? '#f03070' : undefined, slit: gh, er: .28 }); if (gh && !BACK) { [-1, 1].forEach(function (s) { P(); g.moveTo(cx + s * 30, gy + 6); g.quadraticCurveTo(cx + s * 50, gy + 2, cx + s * 54, gy - 10); line(c[0], 9); }); } });
      bodyFeats(a, H, B, id);
      return;
    } else if (b === 'mush') {
      if (has(a, 'cape')) { P(); g.moveTo(cx - 24, 104); g.quadraticCurveTo(cx - 50, 140, cx - 40, 158); g.lineTo(cx + 40, 158); g.quadraticCurveTo(cx + 50, 140, cx + 24, 104); g.closePath(); vol('#7a1040', cx, 130, 40); for (var cp = 0; cp < 6; cp++) { E(cx - 36 + cp * 14, 157, 4); flat('#fff'); } }
      part('t', function () { [-1, 1].forEach(function (s) { P(); g.moveTo(cx + s * 20, 120); g.quadraticCurveTo(cx + s * 36, 126, cx + s * 38, 138); line(sh(c[1], -.4), 9); P(); g.moveTo(cx + s * 20, 120); g.quadraticCurveTo(cx + s * 36, 126, cx + s * 38, 138); line(c[1], 6); }); });
      P(); g.moveTo(cx - 22, 156); g.quadraticCurveTo(cx - 28, 112, cx - 20, 96); g.lineTo(cx + 20, 96); g.quadraticCurveTo(cx + 28, 112, cx + 22, 156); g.closePath(); vol(c[1], cx, 126, 26); line(sh(c[1], -.5), 1.2);
      [-1, 1].forEach(function (s) { E(cx + s * 12, 156, 10, 5); vol(sh(c[1], -.25), cx + s * 12, 156, 10); });
      H = { x: cx, y: 124, r: 22 };
      part('h', function () { P(); g.moveTo(cx - 58 * big, 102); g.bezierCurveTo(cx - 60 * big, 26, cx + 60 * big, 26, cx + 58 * big, 102); g.quadraticCurveTo(cx, 116, cx - 58 * big, 102); vol(c[0], cx, 70, 58); line(sh(c[0], -.5), 1.4);
        if (!BACK) { P(); g.moveTo(cx - 54 * big, 102); g.quadraticCurveTo(cx, 116, cx + 54 * big, 102); g.quadraticCurveTo(cx, 108, cx - 54 * big, 102); flat(sh(c[1], -.25)); for (var gi = 0; gi < 12; gi++) { P(); g.moveTo(cx - 48 + gi * 8.6, 103 + Math.abs(gi - 5.5) * -.3); g.lineTo(cx - 40 + gi * 7, 108); line(sh(c[1], -.45), 1); } }
        [[-30, 70, 10], [6, 50, 12], [32, 76, 8], [-6, 84, 6], [-42, 92, 5], [44, 94, 5], [20, 60, 5]].forEach(function (p) { E(cx + p[0] * big, p[1], p[2], p[2] * .85); vol(c[2], cx + p[0], p[1], p[2]); });
        texIn('gloss', c[0], cx, 70, 56, 40, 3, function () { P(); g.moveTo(cx - 58 * big, 102); g.bezierCurveTo(cx - 60 * big, 26, cx + 60 * big, 26, cx + 58 * big, 102); g.closePath(); });
        if (has(a, 'crown')) feats({ f: ['crown'], c: c }, { x: cx, y: 46, r: 26 }, {}); });
      part('h', function () { face2(H.x, H.y, H.r, c, a, { er: .3, gap: .42, angry: has(a, 'big') || has(a, 'tox'), sleepy: !has(a, 'big') && !has(a, 'tox') }); });
      bodyFeats(a, H, { x: cx, y: 126, rx: 22, ry: 28 }, id);
      return;
    } else if (b === 'cactus') {
      var hb = big;
      if (has(a, 'arms')) part('t', function () { [-1, 1].forEach(function (s2) { P(); g.moveTo(cx + s2 * 24, 106); g.lineTo(cx + s2 * 46, 106); g.quadraticCurveTo(cx + s2 * 50, 106, cx + s2 * 48, 74); line(sh(c[0], -.45), 19); P(); g.moveTo(cx + s2 * 24, 106); g.lineTo(cx + s2 * 46, 106); g.quadraticCurveTo(cx + s2 * 50, 106, cx + s2 * 48, 74); line(c[0], 16); E(cx + s2 * 48, 72, 8); vol(c[0], cx + s2 * 48, 70, 8); for (var ap = 0; ap < 5; ap++) { P(); g.moveTo(cx + s2 * (30 + ap * 4), 100); g.lineTo(cx + s2 * (30 + ap * 4) + 2, 96); line('#fff8d0', 1.1); } }); });
      else part('t', function () { [-1, 1].forEach(function (s2) { E(cx + s2 * 34, 112, 10, 16, s2 * .3); vol(c[0], cx + s2 * 34, 108, 14); line(sh(c[0], -.5), 1); }); });
      var cp2 = function () { P(); g.moveTo(cx - 30 * hb, 152); g.bezierCurveTo(cx - 36 * hb, 70, cx - 26 * hb, 46, cx, 44); g.bezierCurveTo(cx + 26 * hb, 46, cx + 36 * hb, 70, cx + 30 * hb, 152); g.closePath(); };
      cp2(); vol(c[0], cx, 96, 44); g.save(); cp2(); g.clip(); for (var rb = -3; rb <= 3; rb++) { P(); g.moveTo(cx + rb * 9, 50); g.quadraticCurveTo(cx + rb * 12, 100, cx + rb * 10, 152); line(sh(c[0], -.3), 2.4); P(); g.moveTo(cx + rb * 9 + 2.5, 50); g.quadraticCurveTo(cx + rb * 12 + 2.5, 100, cx + rb * 10 + 2.5, 152); line(sh(c[0], .2), 1.2); } g.restore(); cp2(); line(sh(c[0], -.5), 1.4);
      for (var sp2 = 0; sp2 < 30; sp2++) { var sx3 = cx - 26 + (sp2 * 17) % 52, sy3 = 58 + (sp2 * 23) % 90; E(sx3, sy3, 1.4); flat('#f8f0c0'); P(); g.moveTo(sx3, sy3); g.lineTo(sx3 + ((sp2 % 2) ? 4 : -4), sy3 - 3); g.moveTo(sx3, sy3); g.lineTo(sx3, sy3 - 4.5); line('#fff8d0', 1.1); }
      P(); g.moveTo(cx - 40, 160); g.lineTo(cx - 34, 146); g.lineTo(cx + 34, 146); g.lineTo(cx + 40, 160); g.closePath(); vol('#c0603a', cx, 152, 30); P(); g.rect(cx - 38, 144, 76, 5); vol('#d87048', cx, 146, 38); for (var pd = 0; pd < 4; pd++) { P(); g.moveTo(cx - 26 + pd * 17, 150); g.lineTo(cx - 20 + pd * 17, 158); line('#f0e0a0', 2); }
      H = { x: cx, y: 84, r: 26 };
      if (has(a, 'lucha') && !BACK) part('h', function () { P(); g.moveTo(cx - 24, 72); g.quadraticCurveTo(cx, 58, cx + 24, 72); g.lineTo(cx + 22, 100); g.quadraticCurveTo(cx, 108, cx - 22, 100); g.closePath(); vol(c[2], cx, 84, 24); [-1, 1].forEach(function (s2) { P(); g.moveTo(cx + s2 * 6, 64); g.quadraticCurveTo(cx + s2 * 26, 70, cx + s2 * 20, 94); line('#f8d040', 2.5); P(); g.moveTo(cx + s2 * 3, 90); g.lineTo(cx + s2 * 16, 98); line('#f8d040', 2); E(cx + s2 * 11, 82, 8.5, 6.5); flat('#fff'); }); star(cx, 70, 5, '#f8d040'); });
      part('h', function () { face2(H.x, H.y, H.r, c, a, { angry: has(a, 'lucha'), brows: has(a, 'lucha'), gap: .42, er: has(a, 'lucha') ? .2 : .27, skin: has(a, 'lucha') ? c[2] : c[0] }); });
      if (has(a, 'tunas')) part('h', function () { [[-22, 62], [-8, 48], [10, 50], [24, 64], [32, 86]].forEach(function (q) { E(cx + q[0], q[1], 6, 8); vol('#e8306e', cx + q[0], q[1], 7); line('#8a1040', 1); E(cx + q[0] - 1.5, q[1] - 3, 1.6, 2.4); flat('rgba(255,255,255,.7)'); }); });
      if (has(a, 'flower')) part('h', function () { for (var pe = 0; pe < 6; pe++) { E(cx + Math.cos(pe) * 8, 42 + Math.sin(pe) * 8, 6.5, 5, pe); vol(c[2], cx + Math.cos(pe) * 8, 42 + Math.sin(pe) * 8, 6); } E(cx, 42, 5); vol('#f8e060', cx, 42, 5); });
      if (has(a, 'sombrero')) part('h', function () { E(cx, 46, 60, 13); vol('#e8b850', cx, 44, 58); P(); g.ellipse(cx, 46, 60, 13, 0, 0, Math.PI); line('#a07020', 2); P(); g.moveTo(cx - 24, 46); g.quadraticCurveTo(cx - 20, 12, cx, 10); g.quadraticCurveTo(cx + 20, 12, cx + 24, 46); g.closePath(); vol('#e8b850', cx, 30, 24); g.fillStyle = c[2]; g.fillRect(cx - 24, 34, 48, 7); for (var zz = 0; zz < 9; zz++) { poly([cx - 52 + zz * 13, 50, cx - 46 + zz * 13, 56, cx - 40 + zz * 13, 50]); flat(zz % 2 ? '#40a060' : '#e03050'); } for (var pom = 0; pom < 7; pom++) { E(cx - 54 + pom * 18, 59, 2.6); flat('#f8f0d0'); } });
      return;
    } else if (b === 'glitch') {
      part('t', function () { [-1, 1].forEach(function (s) { P(); g.rect(cx + s * 44 - 7, 104, 14, 22); vol(c[s > 0 ? 2 : 0], cx + s * 44, 114, 12); }); });
      P(); g.rect(cx - 38, 92, 76, 56); vol(c[0], cx, 118, 40); for (var px0 = 0; px0 < 12; px0++) { g.fillStyle = [c[0], c[1], c[2], '#ffffff'][px0 % 4]; g.globalAlpha = .45; g.fillRect(cx - 38 + (px0 * 19) % 70, 94 + (px0 * 13) % 48, 8, 8); g.globalAlpha = 1; }
      H = { x: cx, y: 70, r: 30 };
      part('h', function () { P(); g.rect(H.x - 30, H.y - 28, 60, 54); vol(c[1], H.x, H.y, H.r); if (!BACK) part('e', function () { [-1, 1].forEach(function (s) { g.fillStyle = '#fff'; g.fillRect(H.x + s * 12 - 7, H.y - 10, 14, 14); g.fillStyle = '#101018'; g.fillRect(H.x + s * 12 - 3 + s * 2, H.y - 6, 7, 7); g.fillStyle = '#fff'; g.fillRect(H.x + s * 12 - 3 + s * 2, H.y - 6, 2, 2); }); }); if (!BACK) { g.fillStyle = '#101018'; g.fillRect(H.x - 10, H.y + 12, 20, 4); g.fillRect(H.x - 14, H.y + 8, 4, 4); g.fillRect(H.x + 10, H.y + 8, 4, 4); } });
      if (!MASK) { var W0 = g.canvas.width, im = g.getImageData(0, 0, W0, W0), kk0 = W0 / 160; for (var gl = 0; gl < 10; gl++) { var yy = (25 + gl * 12.5) * kk0, off = ((gl * 37) % 11) - 5; g.putImageData(im, off * 1.5 * kk0, 0, 0, yy, W0, 4.5 * kk0); } g.globalCompositeOperation = 'source-atop'; for (var px = 0; px < 40; px++) { g.fillStyle = [c[0], c[1], c[2]][px % 3]; g.fillRect((px * 53) % 150, (px * 29) % 150, 6, 6); } g.globalCompositeOperation = 'source-over'; }
      return;
    } else if (b === 'ultra') {
      part('t', function () { for (var sg = 0; sg < 9; sg++) { var ang = sg * .7; var ux = cx + Math.cos(ang) * (54 - sg * 3), uy = 112 + Math.sin(ang) * 30 - sg * 2; E(ux, uy, 18 - sg, 16 - sg); vol(sg % 2 ? c[0] : sh(c[0], .15), ux, uy, 18); line(sh(c[0], -.5), 1); if (!BACK) { E(ux, uy - 3, 6 - sg * .4, 3); flat(c[2]); glow(ux, uy, 10, 'rgba(176,255,64,A)', .3); } } });
      wingPair(cx, 70, 48, '#202040', c[1]);
      B = { x: cx, y: 96, rx: 30, ry: 26 }; E(B.x, B.y, B.rx, B.ry); vol(c[0], B.x, B.y, B.rx); texIn('scale', c[0], B.x, B.y, B.rx, B.ry, 4, function () { E(B.x, B.y, B.rx, B.ry); }); E(B.x, B.y, B.rx, B.ry); line(sh(c[0], -.5), 1.3);
      H = { x: cx, y: 54, r: 26 };
      part('h', function () { E(H.x, H.y, H.r); vol(c[0], H.x, H.y, H.r); texIn('scale', c[0], H.x, H.y, H.r, H.r, 6, function () { E(H.x, H.y, H.r); }); g.save(); g.globalAlpha = .7; P(); g.arc(cx, 54, 40, 0, 7); line(c[2], 3); P(); g.arc(cx, 54, 46, 0, 7); line(c[1], 2); g.restore(); feats({ f: ['horns', 'crown'], c: c }, H, B, id); face2(H.x, H.y, H.r, ['#000', '#000', '#f040c0'], a, { angry: true, iris: c[1], slit: true, fangs: true, skin: c[0] }); });
      return;
    }
    if (!H) { H = { x: cx, y: 80, r: 30 }; B = { x: cx, y: 120, rx: 40, ry: 30 }; }
    // tête (quadrupèdes, bipèdes)
    part('h', function () {
      if (has(a, 'hairlong')) { P(); g.moveTo(H.x - H.r * 1.05, H.y); g.quadraticCurveTo(H.x - H.r * 1.3, H.y + H.r * 1.4, H.x - H.r * .6, H.y + H.r * 1.7); g.lineTo(H.x + H.r * .6, H.y + H.r * 1.7); g.quadraticCurveTo(H.x + H.r * 1.3, H.y + H.r * 1.4, H.x + H.r * 1.05, H.y); g.closePath(); vol('#f8e080', H.x, H.y + H.r, H.r); }
      var hp = function () { P(); g.moveTo(H.x, H.y - H.r * .95); g.bezierCurveTo(H.x + H.r * 1.2, H.y - H.r * .95, H.x + H.r * 1.15, H.y + H.r * .9, H.x, H.y + H.r * .9); g.bezierCurveTo(H.x - H.r * 1.15, H.y + H.r * .9, H.x - H.r * 1.2, H.y - H.r * .95, H.x, H.y - H.r * .95); };
      feats({ f: (a.f || []).filter(function (x) { return x === 'lears' || x === 'mane' || x === 'frill'; }), c: c }, H, B, id);
      hp(); vol(c[0], H.x, H.y, H.r); texIn(TX, c[0], H.x, H.y, H.r, H.r, sd + 5, hp); hp(); line(sh(c[0], -.5), 1.3);
      if (has(a, 'hairlong')) { P(); g.moveTo(H.x - H.r * .9, H.y - H.r * .3); g.quadraticCurveTo(H.x - H.r * .2, H.y - H.r * 1.2, H.x + H.r * .9, H.y - H.r * .3); g.quadraticCurveTo(H.x + H.r * .3, H.y - H.r * .7, H.x - H.r * .1, H.y - H.r * .4); g.quadraticCurveTo(H.x - H.r * .5, H.y - H.r * .7, H.x - H.r * .9, H.y - H.r * .3); vol('#f8e080', H.x, H.y - H.r * .7, H.r); }
      if (!BACK && b !== 'legend') { E(H.x, H.y + H.r * .34, H.r * .64, H.r * .48); vol(c[1], H.x, H.y + H.r * .3, H.r * .6); }
      feats({ f: (a.f || []).filter(function (x) { return x !== 'lears' && x !== 'mane' && x !== 'frill'; }), c: c }, H, B, id);
      var sn = has(a, 'snout');
      var dg = has(a, 'dog') ? 1.4 : 1; if (sn && !BACK) { E(H.x, H.y + H.r * .46 * dg, H.r * .52 * dg, H.r * .34 * dg); vol(c[1], H.x, H.y + H.r * .42 * dg, H.r * .5 * dg); line(sh(c[1], -.4), 1); E(H.x, H.y + H.r * .3 * dg, H.r * .17 * dg, H.r * .12 * dg); vol(has(a, 'claws') ? '#f07890' : '#2a1a20', H.x, H.y + H.r * .3 * dg, H.r * .15 * dg); if (dg > 1) { P(); g.moveTo(H.x, H.y + H.r * .42 * dg); g.lineTo(H.x, H.y + H.r * .55 * dg); g.moveTo(H.x - H.r * .25 * dg, H.y + H.r * .56 * dg); g.quadraticCurveTo(H.x, H.y + H.r * .66 * dg, H.x + H.r * .25 * dg, H.y + H.r * .56 * dg); line('#2a1a20', 1.6); E(H.x + H.r * .08, H.y + H.r * .7 * dg, H.r * .1, H.r * .14); flat('#f07890'); } }
      face2(H.x, H.y - (sn ? H.r * .12 : 0), H.r, c, a, { angry: angry || b === 'legend', brows: has(a, 'brows') || has(a, 'big'), teeth: has(a, 'teeth'), fangs: has(a, 'fangs'), nomouth: sn && !has(a, 'teeth'), my: sn ? .62 : .42, lash: SP[id][5] <= 25 && SP[id][5] >= 0, er: has(a, 'snout') ? .23 : .26, skin: c[0], iris: has(a, 'rings') ? '#e8c020' : undefined, slit: has(a, 'rings') || dr });
      if (sn && has(a, 'teeth') && !BACK) mouth(H.x, H.y + H.r * .62, H.r * .8, { teeth: true, blush: false });
      feats({ f: (a.f || []).filter(function (x) { return x === 'shades' || x === 'patch' || x === 'scar' || x === 'goggles'; }), c: c, post: 1 }, { x: H.x, y: H.y - (sn ? H.r * .12 : 0), r: H.r }, B, id);
    });
    bodyFeats(STAND.indexOf(id) >= 0 ? { f: (a.f || []).filter(function (x) { return ['spikes', 'rings', 'stitches', 'glowdots'].indexOf(x) < 0; }), c: c } : a, H, B, id);
    if (has(a, 'pouch') && !BACK) { E(B.x, B.y + B.ry * .7, 7, 6); vol(c[0], B.x, B.y + B.ry * .7, 7); }
  }

  // ---------------- PIXELISATION : 160 → 80 px, contour sombre ----------------
  function pixelate(src, n, outline) {
    var o = cv(n), x = o.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, n, n);
    var d = x.getImageData(0, 0, n, n), p = d.data, a = new Uint8Array(n * n);
    for (var i = 0; i < n * n; i++) { if (p[i * 4 + 3] > 90) { a[i] = 1; p[i * 4 + 3] = 255; } else p[i * 4 + 3] = 0; }
    var q = new Uint8ClampedArray(p);
    for (var yy = 1; yy < n - 1; yy++) for (var xq = 1; xq < n - 1; xq++) {
      var jj = yy * n + xq; if (!a[jj]) continue;
      var lt = !a[jj - n] || !a[jj - 1], rb = !a[jj + n] || !a[jj + 1];
      for (var kk = 0; kk < 3; kk++) { if (lt) q[jj * 4 + kk] = Math.min(255, p[jj * 4 + kk] * 1.06 + 14); else if (rb) q[jj * 4 + kk] = p[jj * 4 + kk] * .82; }
    }
    p.set(q);
    if (outline) for (var y = 0; y < n; y++) for (var xx = 0; xx < n; xx++) {
      var j = y * n + xx; if (a[j]) continue;
      var nb = (xx > 0 && a[j - 1]) || (xx < n - 1 && a[j + 1]) || (y > 0 && a[j - n]) || (y < n - 1 && a[j + n]);
      if (nb) { p[j * 4] = 26; p[j * 4 + 1] = 14; p[j * 4 + 2] = 32; p[j * 4 + 3] = 255; }
    }
    x.putImageData(d, 0, 0); return o;
  }

  // parties des dessins faits main (starters) pour les animations
  (function () {
    function W(f, p) { return function () { var a = arguments, r; part(p, function () { r = f.apply(null, a); }); return r; }; }
    mkTail = W(mkTail, 't'); tailFin = W(tailFin, 't'); catTail = W(catTail, 't');
    mkHead = W(mkHead, 'h'); mkHair = W(mkHair, 'h'); desHead = W(desHead, 'h'); catHead = W(catHead, 'h');
    var glow0 = glow; glow = function () { if (!MASK) glow0.apply(null, arguments); };
    eye = W(eye, 'e'); legEye = W(legEye, 'e'); eyesUp = W(eyesUp, 'e'); sleepyEyes = W(sleepyEyes, 'e');
  })();
  var cache = {}, RES = 480, OUT = 240;
  function drawAny(id) {
    var a = SP[id][7];
    if (a.draw === 'jimi') drawJimi(a.st); else if (a.draw === 'des') drawDes(a.st); else if (a.draw === 'cha') drawCha(a.st); else if (a.draw === 'pupu') drawPupu(); else if (id === 56) drawTempestor(); else if (id === 57) drawGlacior(); else if (id === 58) drawMonstro(); else if (id === 59) drawMistro(); else if (id === 60) drawOmnistro(); else gen(id);
  }
  function mon(id, back, shiny) {
    var k = id + (back ? 'b' : 'f') + (shiny ? 's' : '');
    if (cache[k]) return cache[k];
    var c = cv(RES); g = c.getContext('2d'); g.scale(RES / 160, RES / 160); if (back && FLIPB(id)) { g.translate(160, 0); g.scale(-1, 1); } BACK = !!back; PART = 'b';
    drawAny(id);
    if (back) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(20,10,40,.12)'; g.fillRect(0, 0, 160, 160); g.globalCompositeOperation = 'source-over'; }
    if (shiny) { g.globalCompositeOperation = 'hue'; g.fillStyle = '#e040ff'; g.fillRect(0, 0, 160, 160); g.globalCompositeOperation = 'source-over'; }
    BACK = false;
    return (cache[k] = pixelate(c, OUT, true));
  }
  // ---- CARTE DES PARTIES (pour les animations sur le terrain) : rouge = ailes, vert = queue/bras/tentacules, bleu = tête, blanc = yeux
  function FLIPB(id) { var a = SP[id][7]; return STAND.indexOf(id) >= 0 || a.b === 'fish' || a.b === 'worm'; }
  var MCOL = { b: '#000000', w: '#ff0000', t: '#00ff00', h: '#0000ff', e: '#ffffff' };
  function maskCtx(ctx) {
    var w = {}, proto = CanvasRenderingContext2D.prototype, skip = false, stack = [];
    var draws = { fill: 1, stroke: 1, fillRect: 1, strokeRect: 1, putImageData: 1, drawImage: 1, fillText: 1, strokeText: 1 };
    Object.getOwnPropertyNames(proto).forEach(function (k) {
      var d = Object.getOwnPropertyDescriptor(proto, k); if (!d || k === 'constructor') return;
      if (typeof d.value === 'function') w[k] = function () {
        if (k === 'save') stack.push(skip); else if (k === 'restore') skip = stack.length ? stack.pop() : false;
        if (k === 'getImageData') return ctx.getImageData.apply(ctx, arguments);
        if (skip && draws[k]) return; if (k === 'putImageData' || k === 'drawImage') return;
        if (k === 'fill' || k === 'fillRect' || k === 'fillText') ctx.fillStyle = MCOL[PART]; if (k === 'stroke' || k === 'strokeRect') ctx.strokeStyle = MCOL[PART];
        return ctx[k].apply(ctx, arguments);
      };
      else if (d.get) Object.defineProperty(w, k, { get: function () { return ctx[k]; }, set: function (v) {
        if (k === 'globalCompositeOperation') { skip = v !== 'source-over'; return; }
        if (k === 'globalAlpha') { skip = skip || v < .35; ctx.globalAlpha = 1; if (v >= .35 && stack.length === 0) skip = false; return; }
        if (k === 'fillStyle' || k === 'strokeStyle' || k === 'filter' || k === 'shadowBlur' || k === 'shadowColor') return;
        ctx[k] = v; } });
    });
    return w;
  }
  var pcache = {};
  function parts(id, back) { // { sharp: canvas OUT (yeux), soft: canvas 48 floue (déformations) }
    var k = id + (back ? 'b' : 'f'); if (pcache[k]) return pcache[k];
    var c = cv(RES), real = c.getContext('2d'); real.imageSmoothingEnabled = false; g = maskCtx(real); g.scale(RES / 160, RES / 160); if (back && FLIPB(id)) { g.translate(160, 0); g.scale(-1, 1); } BACK = !!back; MASK = true; PART = 'b';
    try { drawAny(id); } catch (e) { }
    MASK = false; BACK = false; PART = 'b';
    // pas de tête marquée (légendaires) : le haut de la silhouette sert de tête
    var dd = real.getImageData(0, 0, RES, RES).data, blue = 0, y0 = RES, y1 = 0;
    for (var i = 0; i < RES * RES; i += 7) { if (dd[i * 4 + 3] > 100) { var yy = (i / RES) | 0; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; if (dd[i * 4 + 2] > 200 && dd[i * 4] < 60) blue++; } }
    if (blue < 40 && y1 > y0) { var im0 = real.getImageData(0, 0, RES, RES), q0 = im0.data, hh0 = (y1 - y0) * .5; for (var pi = 0; pi < RES * RES; pi++) { var py = (pi / RES) | 0; if (q0[pi * 4 + 3] < 100 || py > y0 + hh0) continue; if (q0[pi * 4] > 200 && q0[pi * 4 + 1] > 200) continue; var wv = Math.min(1, (y0 + hh0 - py) / (hh0 * .45)); q0[pi * 4 + 2] = Math.max(q0[pi * 4 + 2], wv * 255); } real.putImageData(im0, 0, 0); }
    var sharp = cv(OUT), sx = sharp.getContext('2d'); sx.imageSmoothingEnabled = false; sx.drawImage(c, 0, 0, OUT, OUT);
    var soft = cv(48), so = soft.getContext('2d'); so.fillStyle = '#000'; so.fillRect(0, 0, 48, 48); so.filter = 'blur(1.6px)'; so.imageSmoothingEnabled = true; so.imageSmoothingQuality = 'high'; so.drawImage(c, 0, 0, 48, 48); so.filter = 'none';
    return (pcache[k] = { sharp: sharp, soft: soft });
  }
  // profil d'animation sur le terrain : ailes, queue, tête, vitesse, vol (flotte), saut
  function animOf(id) {
    var a = SP[id][7], b = a.b, f = a.f || [], P0 = { w: 0, t: .7, h: .8, s: 1, fly: 0, hop: 0, sq: .5 };
    var wingy = f.indexOf('wings') >= 0 || f.indexOf('wings2') >= 0;
    if (a.draw === 'jimi') return { w: 0, t: 1, h: 1, s: 1.1, fly: 0, hop: .2, sq: .4 };
    if (a.draw === 'des') return { w: 0, t: 1, h: .9, s: .9, fly: 0, hop: 0, sq: .5 };
    if (a.draw === 'cha') return { w: 0, t: 1.1, h: .8, s: .7, fly: 0, hop: 0, sq: .3 };
    if (a.draw === 'pupu') return { w: 1.1, t: .6, h: 1, s: 1.3, fly: .5, hop: 0, sq: .6 };
    if (id >= 56 && id <= 60) return { w: 0, t: .8, h: .6, s: .8, fly: 0, hop: 0, sq: .2 };
    if (b === 'bird') return { w: 1, t: .5, h: 1, s: 1.2, fly: .4, hop: 0, sq: .4 };
    if (b === 'butterfly') return { w: 1.7, t: .4, h: .6, s: 1.8, fly: 1, hop: 0, sq: .2 };
    if (b === 'ghost') return { w: 0, t: 1.1, h: .7, s: .8, fly: .9, hop: 0, sq: .7 };
    if (b === 'jelly') return { w: 0, t: 1.4, h: .4, s: .9, fly: .8, hop: 0, sq: 1.4 };
    if (b === 'fish') return { w: .5, t: 1.5, h: .5, s: 1.4, fly: .5, hop: 0, sq: .4 };
    if (b === 'worm') return { w: 0, t: 1.2, h: .9, s: 1.1, fly: 0, hop: 0, sq: .9 };
    if (b === 'blob') return { w: 0, t: .4, h: .6, s: 1, fly: 0, hop: .7, sq: 1.6 };
    if (b === 'rock') return { w: 0, t: .5, h: .4, s: .6, fly: 0, hop: 0, sq: .25 };
    if (b === 'mush') return { w: 0, t: .8, h: 1, s: .9, fly: 0, hop: .4, sq: .9 };
    if (b === 'cactus') return { w: 0, t: .7, h: .6, s: .7, fly: 0, hop: f.indexOf('lucha') >= 0 ? .6 : .2, sq: .5 };
    if (b === 'robot') return { w: 0, t: .5, h: .7, s: 1.6, fly: 0, hop: 0, sq: .15 };
    if (b === 'glitch') return { w: 0, t: .8, h: .8, s: 2, fly: .3, hop: 0, sq: .4 };
    if (b === 'ultra') return { w: 1, t: 1.2, h: .7, s: .9, fly: .8, hop: 0, sq: .3 };
    if (b === 'cocoon') return { w: 0, t: .6, h: .2, s: .5, fly: 0, hop: 0, sq: .3 };
    if (b === 'dragon') return { w: 1, t: 1, h: .8, s: 1, fly: .6, hop: 0, sq: .3 };
    if (b === 'biped') return { w: wingy ? .9 : 0, t: .9, h: .8, s: 1, fly: wingy ? .5 : 0, hop: f.indexOf('gloves') >= 0 ? 1 : .15, sq: .5 };
    if (b === 'quad') return { w: wingy ? .7 : 0, t: 1.2, h: .8, s: 1, fly: 0, hop: f.indexOf('lears') >= 0 ? .8 : 0, sq: .5 };
    return P0;
  }
  // ---------------- PERSONNAGES DU MONDE (16 × 24, pixel par pixel) ----------------
  var LOOK = {
    hero: { skin: '#f0c098', hair: '#3a2418', shirt: '#2a2a3a', pants: '#3a4a7a', hat: '#e0306a', cap: 1, acc: '#ffffff', logo: '#e0306a', zip: 1, pack: '#f0b030', shoe: '#e0306a', eye: '#3a6ad0' },
    rival: { skin: '#f0c098', hair: '#d8a030', shirt: '#3a7ae0', pants: '#2a2a30', spiky: 1, zip: 1, acc: '#f2f2f2', shoe: '#2a2a30', eye: '#3a9a5a', grumpy: 1 },
    prof: { skin: '#eec0a0', hair: '#c8c8c8', shirt: '#f4f4f4', pants: '#6a5a48', coat: 1, acc: '#7ab0e0', glasses: 1, must: '#c8c8c8', eye: '#5a4a3a' },
    mom: { skin: '#f0c4a0', hair: '#8a3a20', shirt: '#e86a5a', pants: '#5a3a6a', long: 1, fem: 1, skirt: '#5a3a6a', eye: '#6a3a2a', shoe: '#5a3a6a' },
    nurse: { skin: '#f8d0b0', hair: '#f070a8', shirt: '#ffffff', pants: '#f8b0c8', long: 1, bun: 1, fem: 1, skirt: '#f8b0c8', acc: '#f070a8', eye: '#c04080', shoe: '#ffffff' },
    clerk: { skin: '#e8b890', hair: '#3a2a20', shirt: '#4070d8', pants: '#303040', acc: '#f2f2f2', zip: 1, eye: '#3a2a1e' },
    grunt: { mean: 1, skin: '#e8b890', hair: '#404048', shirt: '#4a4a5a', pants: '#2a2a34', hat: '#2e2a3a', cap: 1, acc: '#a060f0', logo: '#1a1028', zip: 1, grumpy: 1, eye: '#5a2a8a' },
    boss: { mean: 1, skin: '#e0b090', hair: '#b0b0c0', shirt: '#2a1a40', pants: '#1a1028', coat: 1, acc: '#c040f0', boss: 1, eye: '#c040f0' },
    vipere: { mean: 1, fem: 1, long: 1, pony: 1, skin: '#f0c8a8', hair: '#7a30c0', shirt: '#2a1a40', skirt: '#3a1850', pants: '#1a1028', sock: '#1a1028', coat: 1, acc: '#c040f0', boss: 1, eye: '#c040f0', lipC: '#c02078' },
    kid: { skin: '#f0c098', hair: '#5a3a20', shirt: '#50b850', pants: '#3060a0', shorts: 1, hat: '#3060a0', cap: 1, logo: '#50b850', eye: '#3a2a1e' },
    girl: { skin: '#f4c8a8', hair: '#e8c060', shirt: '#f0a0c0', pants: '#5060c0', long: 1, fem: 1, skirt: '#5060c0', eye: '#4a7ad0', shoe: '#f070a8' },
    old: { skin: '#e8b898', hair: '#e8e8e8', shirt: '#8a6a4a', pants: '#4a4a40', old: 1, must: '#f0f0f0', eye: '#3a2a1e' },
    hiker: { skin: '#d8a070', hair: '#4a3020', shirt: '#c86a30', pants: '#5a4a30', hat: '#6a8a40', cap: 1, acc: '#f0e0b0', logo: '#6a8a40', pack: '#6a5a30', belt: '#3a2a18', must: '#4a3020', shorts: 1, sock: '#e8e0c8', eye: '#3a2a1e' },
    gym1: { skin: '#c89068', hair: '#3a3a3a', shirt: '#a08048', pants: '#4a3a2a', spiky: 1, belt: '#2a2018', eye: '#3a2a1e', grumpy: 1, beard: '#3a3a3a', hatK: 'band', hat: '#e07020', fat: 1.15, tall: 1.08 },
    gym2: { skin: '#f4c8a8', hair: '#40a0e8', shirt: '#30c0e0', pants: '#203a80', long: 1, fem: 1, skirt: '#203a80', eye: '#2060c0', shoe: '#30c0e0', pony: 1, flower: '#ffffff', scarf: '#ffffff', goggles: '#203a80' },
    gym3: { mean: 1, fem: 1, long: 1, pony: 1, skin: '#e0a880', hair: '#e04020', shirt: '#2a2020', pants: '#5a1a10', spiky: 1, zip: 1, acc: '#e04020', eye: '#c03010', grumpy: 1, cape: '#e04020', shades: 1 },
    swim: { skin: '#f0c098', hair: '#202040', shirt: '#30a0f0', pants: '#30a0f0', shorts: 1, sock: '#f0c098', eye: '#2050a0' },
    // --- PNJ en plus (3× plus de looks) ---
    mamie1: { skin: '#f0c8a8', hair: '#d8d8e0', shirt: '#9a5ab0', pants: '#5a3a6a', fem: 1, old: 1, bun: 1, glasses: 1, skirt: '#5a3a6a', scarf: '#e07090', shoe: '#5a3a3a' },
    mamie2: { skin: '#e8b898', hair: '#f4f4f4', shirt: '#4a9a8a', pants: '#3a5a6a', fem: 1, old: 1, long: 1, flower: '#ff6080', skirt: '#3a5a6a', cane: 1 },
    mamie3: { skin: '#d8a078', hair: '#b0b8e8', shirt: '#e8a040', pants: '#6a3a2a', fem: 1, old: 1, curly: 1, apron: '#ffffff', skirt: '#a04030', shoe: '#3a2a20' },
    mamie4: { skin: '#a87050', hair: '#e0e0e0', shirt: '#e05050', pants: '#3a2a50', fem: 1, old: 1, hatK: 'straw', hat: '#e8d090', hat2: '#e05050', skirt: '#f0c040', shades: 1 },
    papi1: { skin: '#e8b898', hair: '#f0f0f0', shirt: '#6a7a5a', pants: '#4a4a40', old: 1, bald: 1, must: '#f4f4f4', cane: 1, belly: 1, fat: 1.15 },
    papi2: { skin: '#c88a60', hair: '#d0d0d0', shirt: '#4060a0', pants: '#3a5a8a', old: 1, hatK: 'straw', hat: '#e0c070', hat2: '#a04030', must: '#e0e0e0', apron: '#3a5aa0' },
    papi3: { skin: '#d89870', hair: '#e8e8e8', shirt: '#1e2a50', pants: '#2a2a40', old: 1, hatK: 'sailor', beard: '#f0f0f0', scarf: '#c03030' },
    papi4: { skin: '#8a5a40', hair: '#2a2a2a', shirt: '#f0f0e8', pants: '#c0a070', old: 1, hatK: 'sombrero', hat: '#d8b060', hat2: '#c03050', must: '#e8e8e8', belly: 1 },
    papi5: { skin: '#f0c8a8', hair: '#c0c0c0', shirt: '#5a4a6a', pants: '#3a3a3a', old: 1, hatK: 'beret', hat: '#2a2a3a', glasses: 1, beard: '#d8d8d8', scarf: '#e0a040' },
    kid2: { skin: '#f4c8a8', hair: '#c04030', shirt: '#f0d040', pants: '#e05080', fem: 1, bun: 1, skirt: '#e05080', tall: .85, frk: 1, shoe: '#ffffff' },
    kid3: { skin: '#a87050', hair: '#1a1a1a', shirt: '#e04040', pants: '#2a3a6a', shorts: 1, hatK: 'beanie', hat: '#30a0e0', hat2: '#ffffff', tall: .85 },
    kid4: { skin: '#f0c098', hair: '#e8c060', shirt: '#40a0e0', pants: '#3a3a3a', shorts: 1, pack: '#e05050', goggles: '#f0a020', tall: .85, frk: 1 },
    kid5: { skin: '#d8a078', hair: '#3a2018', shirt: '#9060d0', pants: '#40c0a0', fem: 1, pony: 1, cap: 1, hat: '#ff6090', acc: '#ffffff', logo: '#ff6090', tall: .85 },
    sailor: { skin: '#e0a880', hair: '#3a2a18', shirt: '#ffffff', pants: '#1e2a50', hatK: 'sailor', scarf: '#2050c0', beard: '#3a2a18', tall: 1.05 },
    tourist: { skin: '#f8c8b0', hair: '#e0b070', shirt: '#f05a8a', pants: '#f0e0a0', shorts: 1, hatK: 'straw', hat: '#f0d890', hat2: '#30a0e0', shades: 1, frk: 1, belly: 1, fat: 1.1 },
    touriste2: { skin: '#f4d0b8', hair: '#a06040', shirt: '#60c0e0', pants: '#ffffff', fem: 1, long: 1, skirt: '#f0f0f0', hatK: 'straw', hat: '#e8c880', hat2: '#ff7090', shades: 1, pack: '#ff9040' },
    surfer: { skin: '#c88a60', hair: '#f0d060', shirt: '#30c0b0', pants: '#f08030', shorts: 1, curly: 1, shades: 1, sock: '#c88a60', shoe: '#40a0e0' },
    mariachi: { skin: '#c08860', hair: '#1a1a1a', shirt: '#1a1a24', pants: '#1a1a24', hatK: 'sombrero', hat: '#1a1a24', hat2: '#e0b040', must: '#1a1a1a', belt: '#e0b040', acc: '#e0b040', coat: 1, tall: 1.05 },
    vendeuse: { skin: '#b87850', hair: '#2a1a14', shirt: '#f06a3a', pants: '#2a5a8a', fem: 1, long: 1, pony: 1, apron: '#f0e0c0', skirt: '#2a8a6a', flower: '#ffd040' },
    chef: { skin: '#f0c098', hair: '#3a2a20', shirt: '#ffffff', pants: '#3a3a3a', hatK: 'chef', apron: '#ffffff', must: '#3a2a20', belly: 1, fat: 1.2 },
    mineur: { skin: '#d8a070', hair: '#3a2a20', shirt: '#4a5a6a', pants: '#3a3a40', hatK: 'helmet', hat: '#f0c020', beard: '#4a3020', belt: '#6a4020', tall: 1.05 },
    fermier: { skin: '#d89870', hair: '#c07030', shirt: '#e04030', pants: '#3a5aa0', hatK: 'straw', hat: '#e0c070', hat2: '#e04030', apron: '#3a5aa0', frk: 1 },
    sportive: { skin: '#a87050', hair: '#1a1014', shirt: '#ff4080', pants: '#2a2a3a', fem: 1, pony: 1, hatK: 'band', hat: '#40e0c0', shorts: 1, shoe: '#40e0c0' },
    punk: { skin: '#f0c8b0', hair: '#c040f0', shirt: '#1a1a20', pants: '#3a3a5a', spiky: 1, zip: 1, acc: '#e04060', grumpy: 1, shoe: '#1a1a20' },
    artiste: { skin: '#f0c8a8', hair: '#d04030', shirt: '#f0e040', pants: '#3050a0', fem: 1, curly: 1, hatK: 'beret', hat: '#c02040', scarf: '#30b0e0', frk: 1 },
    savant: { skin: '#e8c0a0', hair: '#606060', shirt: '#ffffff', pants: '#3a3a4a', coat: 1, acc: '#40a060', glasses: 1, curly: 1 },
    pilote: { skin: '#d8a078', hair: '#6a4028', shirt: '#7a5a3a', pants: '#3a3a2a', hatK: 'beanie', hat: '#6a4028', hat2: '#6a4028', goggles: '#a07040', scarf: '#ffffff', zip: 1 },
    danseuse: { skin: '#f4c8a8', hair: '#1a1014', shirt: '#e02050', pants: '#e02050', fem: 1, long: 1, bun: 1, flower: '#ffffff', skirt: '#ff3060', shoe: '#1a1014' },
    costaud: { skin: '#a06848', hair: '#1a1a1a', shirt: '#f0f0f0', pants: '#4a4a5a', bald: 1, beard: '#1a1a1a', belly: 1, fat: 1.3, tall: 1.1, grumpy: 1 },
    pecheuse: { skin: '#e0a880', hair: '#e8c060', shirt: '#f0e040', pants: '#3a6a5a', fem: 1, pony: 1, hatK: 'sailor', frk: 1, shoe: '#3a6a5a' },
    moine: { skin: '#c89068', hair: '#3a2a20', shirt: '#e08030', pants: '#e08030', bald: 1, coat: 1, acc: '#a05010', old: 1 },
    // --- CHAMPIONS (chacun unique : carte, portrait, combat) ---
    gym4: { skin: '#f0c8a8', hair: '#ffe040', shirt: '#1a1a24', pants: '#ffd020', fem: 1, spiky: 1, pony: 1, goggles: '#2a2a30', zip: 1, acc: '#ffe040', skirt: '#ffd020', shoe: '#ffe040', eye: '#e0a000' },
    gym5: { skin: '#a8704c', hair: '#1a1030', shirt: '#3a1a6a', pants: '#2a1040', fem: 1, long: 1, coat: 1, acc: '#ffd040', hatK: 'crown', cape: '#6030b0', eye: '#9060f0' },
    gym6: { skin: '#b07850', hair: '#1a1a1a', shirt: '#c02030', pants: '#1a1a30', bald: 1, mask: '#c02030', mask2: '#ffd040', cape: '#ffd040', belt: '#ffd040', belly: 1, fat: 1.25, tall: 1.12 },
    gym7: { skin: '#f8e0d0', hair: '#f4f8ff', shirt: '#80c8f0', pants: '#3a6aa0', fem: 1, long: 1, hatK: 'beanie', hat: '#ffffff', hat2: '#80c8f0', scarf: '#ffffff', coat: 1, acc: '#ffffff', eye: '#4aa0e0' },
    gym8: { skin: '#e0a880', hair: '#e03020', shirt: '#2a1010', pants: '#5a1010', fem: 1, long: 1, spiky: 1, cape: '#e8a020', belt: '#e8a020', coat: 1, acc: '#e8a020', eye: '#f0a020' },
    cons1: { skin: '#c88a60', hair: '#3ab0e0', shirt: '#2060c0', pants: '#103060', fem: 1, long: 1, flower: '#80e0ff', cape: '#30a0e0', eye: '#30c0e0' },
    cons2: { skin: '#8a5a40', hair: '#3a2a18', shirt: '#8a6a3a', pants: '#4a3a2a', beard: '#3a2a18', hatK: 'helmet', hat: '#a08048', belly: 1, fat: 1.25, tall: 1.12, grumpy: 1 },
    cons3: { mean: 1, skin: '#e8d0d8', hair: '#2a1a3a', shirt: '#1a1020', pants: '#1a1020', long: 1, coat: 1, acc: '#a040e0', cape: '#2a1040', shades: 1, boss: 1 },
    cons4: { mean: 1, skin: '#e0a070', hair: '#ff6020', shirt: '#e04010', pants: '#2a1a1a', spiky: 1, zip: 1, acc: '#ffd040', cape: '#ff8020', grumpy: 1, eye: '#ff6020' },
    roi: { skin: '#a8704c', hair: '#f0f0f0', shirt: '#2a7a3a', pants: '#1a3a20', hatK: 'crown', beard: '#f0f0f0', cape: '#e8b030', coat: 1, acc: '#e8b030', old: 1, tall: 1.12 },
    jimi: { skin: '#ebb796', hair: '#3b2a1f', shirt: '#f26a1b', pants: '#323a52', glasses: 1, must: '#3b2a1f', eye: '#3a2a1e' }
  };
  var LOOKV = { old: ['old', 'mamie1', 'mamie2', 'mamie3', 'mamie4', 'papi1', 'papi2', 'papi3', 'papi4', 'papi5', 'moine'], kid: ['kid', 'kid2', 'kid3', 'kid4', 'kid5'], girl: ['girl', 'touriste2', 'vendeuse', 'sportive', 'artiste', 'danseuse', 'pecheuse', 'kid2', 'kid5'], hiker: ['hiker', 'mineur', 'fermier', 'pilote', 'costaud', 'chef', 'mariachi', 'savant'], swim: ['swim', 'surfer', 'sailor', 'tourist', 'pecheuse'], clerk: ['clerk', 'vendeuse', 'chef'] };
  // sexe d'un dresseur d'après son nom (métier au féminin/masculin, puis prénom) : sert à choisir une variante de look du bon sexe
  function sexOf(nm) { if (!nm) return 0; var w = nm.split(' '), r = w[0], f = w[w.length - 1];
    if (/^(Gamine|Fille|Fillette|Nageuse|Skieuse|Danseuse|Exploratrice|Sœurs|Championne|Mamie|Dame)$/.test(r)) return 2;
    if (/^(Gamin|Nageur|Skieur|Surfeur|Montagnard|Pêcheur|Randonneur|Moine|Mariachi|Vieux|Ermite|Cracheur|Luchador|Chercheur|Champion|Papi|Monsieur|Alpiniste|Archéologue|Karatéka)$/.test(r) && !/ et /.test(nm)) return 1;
    if (/ et /.test(nm)) return 0;
    if (/^(Lupita|Inès|Paloma|Brigitte|Frida|Rosa|Léa|Lola|Lina|Nina|Ana|Zoé|Xochi|Rocío|Nieves|Sana|Azul|Maria|Lucia|Carmen|Elena|Sofia|Camila|Itzel|Marta|Clara|Julie|Emma|Chloé)$/.test(f)) return 2;
    return 1; }
  function lookFor(look, id, nm) { var v = LOOKV[look]; if (nm && /^(Gamin|Gamine|Fillette|Jumeaux|Écolière|Écolier)\b/.test(nm)) v = LOOKV.kid; if (!v || !id) return look; var sx = sexOf(nm); if (sx) { var vv = v.filter(function (k) { var L = LOOK[k] || {}; return sx === 2 ? !!L.fem : !L.fem; }); if (vv.length) v = vv; else { var alt = LOOKV[sx === 2 ? 'girl' : 'hiker'] || [sx === 2 ? 'girl' : 'hiker']; v = alt.filter(function (k) { var L = LOOK[k] || {}; return sx === 2 ? !!L.fem : !L.fem; }); if (!v.length) return sx === 2 ? 'girl' : 'hiker'; } } var h = 7; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return v[h % v.length]; }
  function drawChar(L, dir, fr) { // dir 0 bas 1 haut 2 gauche 3 droite ; fr 0..3
    var c = cv(16, 24), x = c.getContext('2d');
    function R(col, a, b, w, h) { x.fillStyle = col; x.fillRect(a, b, w, h); }
    var step = fr % 2 ? (fr === 1 ? 1 : -1) : 0, bob = fr % 2 ? 1 : 0;
    var O = '#1a1020';
    // ombre gérée en 3D. jambes
    if (dir < 2) { R(O, 4, 17, 8, 6); R(L.pants, 5, 17, 3, 5 - (step > 0 ? 1 : 0)); R(L.pants, 8, 17, 3, 5 - (step < 0 ? 1 : 0)); R('#2a2030', 5, 21 - (step > 0 ? 1 : 0), 3, 2); R('#2a2030', 8, 21 - (step < 0 ? 1 : 0), 3, 2); }
    else { R(O, 5, 17, 7, 6); R(L.pants, 6 + step, 17, 3, 5); R(L.pants, 8 - step, 17, 3, 5); R('#2a2030', 6 + step, 21, 3, 2); R('#2a2030', 8 - step, 21, 3, 2); }
    var y0 = bob;
    // corps
    R(O, 3, 10 + y0, 10, 8); R(L.shirt, 4, 11 + y0, 8, 7);
    if (L.coat) { R(L.shirt, 3, 11 + y0, 10, 8); R(L.pants, 7, 12 + y0, 2, 6); }
    if (L.acc) R(L.acc, 4, 16 + y0, 8, 1);
    // bras
    if (dir < 2) { R(L.shirt, 3, 11 + y0 + (step > 0 ? 1 : 0), 1, 5); R(L.shirt, 12, 11 + y0 + (step < 0 ? 1 : 0), 1, 5); R(L.skin, 3, 16 + y0, 1, 1); R(L.skin, 12, 16 + y0, 1, 1); }
    else { R(L.shirt, 7 + step * 2, 12 + y0, 2, 4); R(L.skin, 7 + step * 2, 16 + y0, 2, 1); }
    // tête
    R(O, 3, 1 + y0, 10, 10); R(L.skin, 4, 2 + y0, 8, 8);
    R(L.hair, 4, 1 + y0, 8, 3); R(O, 3, 1 + y0, 10, 1);
    if (dir === 1) R(L.hair, 4, 2 + y0, 8, 7);
    else if (dir === 0) { R(L.hair, 4, 2 + y0, 1, 3); R(L.hair, 11, 2 + y0, 1, 3); R('#1a1020', 5, 6 + y0, 2, 2); R('#1a1020', 9, 6 + y0, 2, 2); R('#ffffff', 5, 6 + y0, 1, 1); R('#ffffff', 9, 6 + y0, 1, 1); R('#e8908a', 7, 9 + y0, 2, 1); if (L.glasses) { R('#38363d', 4, 5 + y0, 8, 1); } }
    else { var f = dir === 2 ? 4 : 9; R(L.hair, dir === 2 ? 8 : 4, 2 + y0, 4, 5); R('#1a1020', f, 6 + y0, 2, 2); R('#ffffff', f + (dir === 2 ? 0 : 1), 6 + y0, 1, 1); }
    if (L.long) { R(L.hair, 3, 3 + y0, 1, 8); R(L.hair, 12, 3 + y0, 1, 8); if (dir === 1) R(L.hair, 4, 9 + y0, 8, 3); }
    if (L.spiky) { R(L.hair, 4, 0 + y0, 2, 1); R(L.hair, 8, 0 + y0, 2, 1); R(L.hair, 11, 1 + y0, 2, 1); }
    if (L.cap) { R(L.hat, 3, 0 + y0, 10, 3); if (dir === 0) R(L.hat, 2, 3 + y0, 12, 1); else if (dir === 2) R(L.hat, 1, 2 + y0, 5, 2); else if (dir === 3) R(L.hat, 10, 2 + y0, 5, 2); if (L.acc) R(L.acc, 6, 1 + y0, 4, 1); }
    return c;
  }
  var ccache = {};
  function charSheet(name) { // 4 directions × 4 images dans une texture 64 × 96
    if (ccache[name]) return ccache[name];
    var s = cv(64, 96), x = s.getContext('2d');
    for (var d = 0; d < 4; d++) for (var f = 0; f < 4; f++) x.drawImage(drawChar(LOOK[name] || LOOK.kid, d, f), f * 16, d * 24);
    return (ccache[name] = s);
  }
  function portrait(name) { // dresseur en grand pour l'intro des combats
    var s = drawChar(LOOK[name] || LOOK.kid, 0, 0), c = cv(64, 96), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, 64, 96); return c;
  }

  // ---------------- TEXTURES DU SOL (pixel art 32 px) ----------------
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return (s & 0xffff) / 65535; }; }
  var tcache = {};
  // sols peints en haute définition (256 px, raccord parfait quand ça se répète) : herbe en brins, terre et cailloux, sable ridé, terre morte craquelée…
  var HDK = { grass: 1, path: 1, sand: 1, ash: 1, cave: 1, snow: 1, flowers: 1 };
  function tileHD(kind, v) {
    var N = 256, c = cv(N), x = c.getContext('2d'), r = rnd(kind.length * 977 + (v || 0) * 31 + 11);
    function W(f) { for (var dx = -N; dx <= N; dx += N) for (var dy = -N; dy <= N; dy += N) f(dx, dy); }
    function blobs(cols, n, r0, r1, a) { for (var i = 0; i < n; i++) { var px = r() * N, py = r() * N, rr = r0 + r() * (r1 - r0), col = cols[(r() * cols.length) | 0]; x.globalAlpha = a; x.fillStyle = col; W(function (dx, dy) { x.beginPath(); x.ellipse(px + dx, py + dy, rr, rr * (.6 + r() * .5), r() * 3, 0, 7); x.fill(); }); } x.globalAlpha = 1; }
    function pebbles(n, cA, cB, s0, s1) { for (var i = 0; i < n; i++) { var px = r() * N, py = r() * N, rr = s0 + r() * (s1 - s0), ang = r() * 3; W(function (dx, dy) { x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(px + dx + 1, py + dy + 1.5, rr, rr * .7, ang, 0, 7); x.fill(); x.fillStyle = cA; x.beginPath(); x.ellipse(px + dx, py + dy, rr, rr * .7, ang, 0, 7); x.fill(); x.fillStyle = cB; x.beginPath(); x.ellipse(px + dx - rr * .25, py + dy - rr * .25, rr * .45, rr * .3, ang, 0, 7); x.fill(); }); } }
    function blades(n, cols, l0, l1) { x.lineCap = 'round'; for (var i = 0; i < n; i++) { var px = r() * N, py = r() * N, L = l0 + r() * (l1 - l0), a = -1.57 + (r() - .5) * .9, col = cols[(r() * cols.length) | 0]; x.strokeStyle = col; x.lineWidth = .8 + r() * 1.2; W(function (dx, dy) { x.beginPath(); x.moveTo(px + dx, py + dy); x.quadraticCurveTo(px + dx + Math.cos(a) * L * .5 + (r() - .5) * 2, py + dy + Math.sin(a) * L * .5, px + dx + Math.cos(a) * L, py + dy + Math.sin(a) * L); x.stroke(); }); } }
    function cracks(n, col, w) { x.strokeStyle = col; x.lineWidth = w; for (var i = 0; i < n; i++) { var px = r() * N, py = r() * N, a = r() * 6.28, pts = [[px, py]]; for (var k = 0; k < 6; k++) { a += (r() - .5) * 1.2; px += Math.cos(a) * (6 + r() * 10); py += Math.sin(a) * (6 + r() * 10); pts.push([px, py]); } W(function (dx, dy) { x.beginPath(); pts.forEach(function (q, j) { if (j) x.lineTo(q[0] + dx, q[1] + dy); else x.moveTo(q[0] + dx, q[1] + dy); }); x.stroke(); }); } }
    function grain(n, cols, s) { for (var i = 0; i < n; i++) { x.fillStyle = cols[(r() * cols.length) | 0]; x.fillRect(r() * N, r() * N, s, s); } }
    if (kind === 'grass' || kind === 'flowers') { x.fillStyle = '#4fae3e'; x.fillRect(0, 0, N, N); blobs(['#3f9a34', '#62c050', '#58b446', '#3a8e30', '#74c85a'], 70, 14, 46, .28); grain(1800, ['#4aa63a', '#5cba4a', '#3e9632'], 2);
      blades(2600, ['#3a9230', '#4caa3c', '#64c452', '#7ad262', '#2f8228'], 4, 9); blades(500, ['#8ce070', '#a8ec88'], 3, 6);
      if (kind === 'flowers') for (var f = 0; f < 22; f++) { var fx = r() * N, fy = r() * N, fc = ['#ffffff', '#ff6a8a', '#ffd84a', '#b088ff'][f % 4]; W(function (dx, dy) { for (var q = 0; q < 5; q++) { x.fillStyle = fc; x.beginPath(); x.arc(fx + dx + Math.cos(q * 1.26) * 2.6, fy + dy + Math.sin(q * 1.26) * 2.6, 2, 0, 7); x.fill(); } x.fillStyle = '#ffcf30'; x.beginPath(); x.arc(fx + dx, fy + dy, 1.5, 0, 7); x.fill(); }); } }
    else if (kind === 'path') { x.fillStyle = '#c9a26a'; x.fillRect(0, 0, N, N); blobs(['#b88e58', '#d8b47c', '#a8804c', '#e0c08c'], 80, 10, 40, .35); grain(3500, ['#b08650', '#dcbc88', '#9c7444', '#e8cc98'], 2); pebbles(46, '#a89a88', '#d8ccbc', 2, 5); pebbles(10, '#8a7a6a', '#c0b0a0', 5, 8); cracks(6, 'rgba(110,78,40,.35)', 1); }
    else if (kind === 'sand') { x.fillStyle = '#e6cf94'; x.fillRect(0, 0, N, N); blobs(['#dcc282', '#f0dca8', '#d4b674'], 60, 16, 50, .35); grain(5000, ['#d8be80', '#f4e2b4', '#c8aa6a', '#fff0cc'], 1.5);
      x.strokeStyle = 'rgba(170,130,70,.22)'; x.lineWidth = 2; for (var k2 = 0; k2 < 14; k2++) { var yy = k2 * N / 14; x.beginPath(); for (var xx = 0; xx <= N; xx += 8) x.lineTo(xx, yy + Math.sin(xx / N * 6.28 * 2 + k2) * 4); x.stroke(); } pebbles(12, '#c0a070', '#e8d0a0', 1.5, 3.5); }
    else if (kind === 'ash') { x.fillStyle = '#5e5560'; x.fillRect(0, 0, N, N); blobs(['#4e4652', '#6e6470', '#57505c', '#7a6a6e', '#4a5048'], 90, 12, 48, .35); grain(4500, ['#544c58', '#6a606c', '#463e4a', '#7c7280'], 2);
      cracks(26, 'rgba(25,18,30,.7)', 1.6); cracks(30, 'rgba(25,18,30,.4)', .8); pebbles(30, '#6a6266', '#8e868a', 2, 5);
      for (var t = 0; t < 7; t++) { var tx = r() * N, ty = r() * N, tr = 4 + r() * 9; W(function (dx, dy) { var gr = x.createRadialGradient(tx + dx, ty + dy, 0, tx + dx, ty + dy, tr * 1.6); gr.addColorStop(0, 'rgba(150,255,70,.55)'); gr.addColorStop(.6, 'rgba(90,200,40,.25)'); gr.addColorStop(1, 'rgba(90,200,40,0)'); x.fillStyle = gr; x.beginPath(); x.arc(tx + dx, ty + dy, tr * 1.6, 0, 7); x.fill(); }); }
      blades(180, ['#3a3040', '#4a3e4e', '#5a4a40'], 3, 7); }
    else if (kind === 'cave') { x.fillStyle = '#5e5048'; x.fillRect(0, 0, N, N); blobs(['#4e4038', '#6e5e54', '#544640'], 80, 12, 44, .4); grain(4000, ['#544640', '#6a5a50', '#463a34', '#7a6a60'], 2); cracks(18, 'rgba(20,14,10,.55)', 1.4); pebbles(26, '#6a5c54', '#8a7c72', 2, 6); }
    else if (kind === 'snow') { x.fillStyle = '#eef4fa'; x.fillRect(0, 0, N, N); blobs(['#dce8f4', '#ffffff', '#d0dfee'], 70, 16, 50, .45); grain(1500, ['#ffffff', '#d8e4f0'], 1.5); for (var sp = 0; sp < 80; sp++) { x.fillStyle = 'rgba(255,255,255,.95)'; x.fillRect(r() * N, r() * N, 1.5, 1.5); } }
    return c;
  }
  function tile(kind, v) {
    var key = kind + (v || 0); if (tcache[key]) return tcache[key];
    if (HDK[kind]) return (tcache[key] = tileHD(kind, v));
    var c = cv(32), x = c.getContext('2d'), r = rnd(kind.length * 977 + (v || 0) * 31 + 7);
    function noise(base, cols, n, w) { x.fillStyle = base; x.fillRect(0, 0, 32, 32); for (var i = 0; i < n; i++) { x.fillStyle = cols[(r() * cols.length) | 0]; x.fillRect((r() * 32) | 0, (r() * 32) | 0, w || 1, w || 1); } }
    if (kind === 'grass') { noise('#5cb848', ['#4ea83e', '#6cc858', '#78d062', '#46a038'], 120, 2); for (var i = 0; i < 10; i++) { var gx = (r() * 30) | 0, gy = (r() * 30) | 0; x.fillStyle = '#3e9632'; x.fillRect(gx, gy, 1, 2); x.fillRect(gx + 2, gy - 1, 1, 3); } }
    else if (kind === 'path') { noise('#d8b878', ['#c8a868', '#e4c890', '#bc9858'], 140, 2); for (var j = 0; j < 6; j++) { x.fillStyle = '#a88848'; x.fillRect((r() * 30) | 0, (r() * 30) | 0, 3, 2); } }
    else if (kind === 'sand') noise('#ecd8a0', ['#e0c888', '#f4e4b8', '#d8c080'], 160, 1);
    else if (kind === 'flowers') { x.drawImage(tile('grass'), 0, 0); for (var k = 0; k < 6; k++) { var fx = (r() * 28) | 0, fy = (r() * 28) | 0, fc = ['#f8f8f8', '#f85878', '#f8d040', '#a070f8'][k % 4]; x.fillStyle = fc; x.fillRect(fx, fy + 1, 3, 1); x.fillRect(fx + 1, fy, 1, 3); x.fillStyle = '#f8e070'; x.fillRect(fx + 1, fy + 1, 1, 1); } }
    else if (kind === 'floor') { noise('#d8b080', ['#c8a070', '#e0bc8c'], 50, 1); x.fillStyle = 'rgba(90,50,20,.35)'; for (var p = 0; p < 4; p++) x.fillRect(0, p * 8 + 7, 32, 1); x.fillRect(12, 0, 1, 8); x.fillRect(26, 8, 1, 8); x.fillRect(6, 16, 1, 8); x.fillRect(20, 24, 1, 8); }
    else if (kind === 'tilefloor') { x.fillStyle = '#e8e4f0'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#d0c8e0'; x.fillRect(0, 0, 16, 16); x.fillRect(16, 16, 16, 16); x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, 15, 32, 1); x.fillRect(15, 0, 1, 32); }
    else if (kind === 'gymfloor') { x.fillStyle = v === 1 ? '#3a4a80' : v === 2 ? '#702a20' : '#6a6050'; x.fillRect(0, 0, 32, 32); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(1, 1, 30, 1); x.fillRect(1, 1, 1, 30); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 31, 32, 1); x.fillRect(31, 0, 1, 32); }
    else if (kind === 'cave') noise('#6a5a50', ['#5a4a42', '#7a6a5e', '#4e4038'], 160, 2);
    else if (kind === 'tower') { x.fillStyle = '#3a2a50'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#4a3a68'; x.fillRect(2, 2, 12, 12); x.fillRect(18, 18, 12, 12); x.fillStyle = 'rgba(200,120,255,.25)'; x.fillRect(0, 15, 32, 2); x.fillRect(15, 0, 2, 32); }
    else if (kind === 'ash') noise('#8a7a74', ['#7a6a66', '#9a8a84', '#6a5a56'], 150, 2);
    else if (kind === 'snow') noise('#eef4fa', ['#dde8f2', '#ffffff', '#cfdcea'], 100, 2);
    else noise('#888', ['#777', '#999'], 60, 1);
    return (tcache[key] = c);
  }
  function wallTex(kind) { // murs des maisons
    var c = cv(64), x = c.getContext('2d');
    var base = { house: '#f0e4cc', lab: '#e8eef4', center: '#fbe8f0', gym: '#d8d0e8', shop: '#e4f0e8', tower: '#30244a', cave: '#5a4a42' }[kind] || '#eee';
    x.fillStyle = base; x.fillRect(0, 0, 64, 64);
    var r = rnd(kind.length * 31);
    for (var i = 0; i < 90; i++) { x.fillStyle = 'rgba(0,0,0,' + (r() * .06) + ')'; x.fillRect((r() * 64) | 0, (r() * 64) | 0, 2, 2); }
    if (kind === 'house' || kind === 'gym') { x.fillStyle = 'rgba(120,80,40,.18)'; for (var y = 0; y < 64; y += 8) x.fillRect(0, y, 64, 1); }
    if (kind === 'tower') { x.fillStyle = '#4a3a6a'; for (var yy = 0; yy < 64; yy += 16) for (var xx = (yy / 16 % 2) * 8; xx < 64; xx += 16) x.fillRect(xx, yy, 14, 14); }
    return c;
  }
  return { mon: mon, parts: parts, animOf: animOf, charSheet: charSheet, portrait: portrait, tile: tile, wallTex: wallTex, LOOK: LOOK, lookFor: lookFor, sexOf: sexOf, cv: cv, sh: sh, flameAt: function (ctx, x, y, s, a) { g = ctx; flame(x, y, s, a); } };
})();
