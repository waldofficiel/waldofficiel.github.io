/* WALD 3000 : tous les dessins (trait d'encre + aplats), 100 % en code.
   Origine d'un dessin = milieu du bas, y vers le haut est NÉGATIF (repère du canvas). */
(function () {
'use strict';
var INK = '#2a1840';
// 5 ambiances : ciel (haut, milieu, horizon), sable, ombre, terre des champs, murs, toits, plantes, accent, lune
var PAL = [
  { ciel: ['#0a4c93', '#1580bd', '#8fd3e0'], sable: '#f4c4cd', clair: '#fbdedd', omb: '#6d74bd', terre: '#d8556a', terreO: '#a83a5f', mur: '#f0a9b8', mur2: '#7f86c9', mur3: '#f7d9c4', toit: '#e8584f', toit2: '#4a5fb0', plante: '#5fa58d', planteO: '#36706f', acc: '#ff8a5c', lune: '#cfe8f3', luneO: '#6fb0d3', loin: '#c98fb4' },
  { ciel: ['#3d2a78', '#c2527f', '#ffc27a'], sable: '#ffcf9a', clair: '#ffe5bd', omb: '#a0588f', terre: '#c94a3f', terreO: '#8d2f45', mur: '#f8a566', mur2: '#9a5a9c', mur3: '#ffe0b0', toit: '#d43d52', toit2: '#5b3f8c', plante: '#7f9f58', planteO: '#4b6b49', acc: '#ffd166', lune: '#ffe9cf', luneO: '#e79a86', loin: '#b85a7c' },
  { ciel: ['#0c4f63', '#1c9a95', '#d8f0c4'], sable: '#d9ecc9', clair: '#eef7de', omb: '#3f8a96', terre: '#e0795c', terreO: '#a94e52', mur: '#8fd0bd', mur2: '#3f7f97', mur3: '#fdf0d2', toit: '#ef6a5b', toit2: '#2c5f80', plante: '#2f9a7d', planteO: '#1d6263', acc: '#ffb347', lune: '#f3fbe6', luneO: '#93cdbb', loin: '#6cb3a6' },
  { ciel: ['#1c1250', '#5a34a0', '#e88bd0'], sable: '#cfa6ea', clair: '#e5cbf6', omb: '#5a45a8', terre: '#a03f94', terreO: '#6c2a78', mur: '#b58be8', mur2: '#5552b8', mur3: '#f3cfe8', toit: '#ff5d8f', toit2: '#3b3c9a', plante: '#45b5a6', planteO: '#2b6f88', acc: '#7fe3ff', lune: '#f4e2ff', luneO: '#a98be0', loin: '#8a57bd' },
  { ciel: ['#0e3f86', '#e2694e', '#ffe08a'], sable: '#ffdf8e', clair: '#fff0bf', omb: '#c0714f', terre: '#b8452f', terreO: '#7f2c3a', mur: '#ffb45e', mur2: '#4577b5', mur3: '#fff0cf', toit: '#c7303f', toit2: '#24508f', plante: '#4d9a6a', planteO: '#2c6455', acc: '#ff6b5a', lune: '#fff6d6', luneO: '#f0b26a', loin: '#d2734f' }
];
var g, p, R;   // contexte, palette et hasard du dessin en cours
function rnd(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function F(d, col, lw) { var q = new Path2D(d); if (col) { g.fillStyle = col; g.fill(q); } if (lw !== 0) { g.lineWidth = lw || 3; g.strokeStyle = INK; g.stroke(q); } return q; }
function O(d, zone, a) { g.save(); g.clip(new Path2D(d)); g.globalAlpha = a || .55; g.fillStyle = p.omb; g.fill(new Path2D(zone)); g.restore(); }   // ombre bleue à l'intérieur d'une forme
function T(d, lw, col) { g.lineWidth = lw || 2; g.strokeStyle = col || INK; g.stroke(new Path2D(d)); }
function C(x, y, r, col, lw) { g.beginPath(); g.arc(x, y, r, 0, 7); if (col) { g.fillStyle = col; g.fill(); } if (lw !== 0) { g.lineWidth = lw || 3; g.strokeStyle = INK; g.stroke(); } }
function sol(x, w, l) { g.save(); g.globalAlpha = .5; g.fillStyle = p.omb; g.beginPath(); g.moveTo(x - w / 2, -2); g.lineTo(x + w / 2, -4); g.lineTo(x + w / 2 + l, 20); g.quadraticCurveTo(x + l * .8, 27, x - w / 2 + l * .55, 24); g.closePath(); g.fill(); g.restore(); }
function rect(x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + -w + 'z'; }
function fen(x, y, w, h, on) {   // fenêtre à cadre avec intérieur
  F(rect(x - 4, y - 4, w + 8, h + 8), p.mur3, 2.5); F(rect(x, y, w, h), on ? '#3b1a3c' : '#24315f', 2);
  if (on) { F(rect(x + 2, y + h * .45, w * .5, h * .55 - 1), p.acc, 0); C(x + w * .3, y + h * .4, w * .15, '#ffe3b0', 0); F(rect(x + w * .62, y + 1, w * .36, h - 2), p.mur2, 0); }
  else { g.globalAlpha = .5; F('M' + (x + 2) + ' ' + (y + h * .7) + 'L' + (x + w * .7) + ' ' + (y + 1) + 'h' + w * .2 + 'L' + (x + 2) + ' ' + (y + h * .95) + 'z', '#bfe6ff', 0); g.globalAlpha = 1; }
}
function antenne(x, y, h) { T('M' + x + ' ' + y + 'v' + -h, 3); T('M' + (x - 9) + ' ' + (y - h * .7) + 'h18M' + (x - 6) + ' ' + (y - h * .85) + 'h12', 2.5); C(x, y - h, 3.5, p.acc, 2); }
function cactus(x, y, s, v) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (v === 0) { var a = 'M-8 0V-52a8 8 0 0 1 16 0V0z'; F('M-8 -20h-8a7 7 0 0 1-7-7v-10a5 5 0 0 1 10 0v7h5zM8 -28h7a7 7 0 0 0 7-7v-9a5 5 0 0 0-10 0v6h-4z', p.plante); F(a, p.plante); O(a, 'M1 5V-70h12V5z', .5); T('M-3 -8v-38M3 -10v-30', 1.4); C(0, -60, 4, p.toit, 2); }
  else if (v === 1) { var b = 'M0 0C-17 -8-14 -40 0 -58 14 -40 17 -8 0 0z'; F(b, p.plante); O(b, 'M2 5V-70h20V5z', .5); T('M0 -4V-50M-6 -8C-10 -24-6 -38-2 -48M6 -8C10 -24 6 -38 2 -48', 1.4); }
  else { var c = 'M-14 0C-24 -10-18 -28 0 -28S24 -10 14 0z'; F(c, p.plante); O(c, 'M4 5V-40h30V5z', .5); T('M-7 -3C-12 -12-8 -22-3 -27M7 -3C12 -12 8 -22 3 -27M0 -2V-27', 1.4); C(0, -31, 5, p.toit, 2); }
  g.restore();
}
function gens(x, y, s, v) {   // petits habitants
  g.save(); g.translate(x, y); g.scale(s, s); sol(0, 10, 26);
  var rob = [p.toit, p.toit2, p.acc, p.mur3, p.mur2][v % 5];
  T('M-4 0V-14M5 0V-14', 6); T('M-4 -1V-14M5 -1V-14', 3, p.mur2);
  var d = 'M-10 -12C-11 -32-7 -42 0 -42S11 -32 10 -12z'; F(d, rob, 2.5); O(d, 'M2 0V-50h20V0z', .45);
  C(0, -49, 7.5, ['#f6c9a8', '#a4664a', '#e6a77f'][v % 3], 2.5);
  if (v % 4 === 0) F('M-15 -52C-8 -55 8 -55 15 -52 8 -49-8 -49-15 -52zM-7 -53C-6 -63 6 -63 7 -53z', p.mur3, 2.5);
  else if (v % 4 === 1) F('M-8 -50C-9 -62 9 -62 8 -50 3 -55-3 -55-8 -50z', INK, 2);
  else if (v % 4 === 2) { C(0, -49, 11, 'rgba(210,240,255,.4)', 2.5); }
  else F('M-8 -51L2 -70 8 -51z', p.acc, 2.5);
  if (v % 5 === 3) { T('M10 -28L18 -34V0', 2.5); }
  if (v % 5 === 1) F(rect(8, -26, 14, 13), p.mur, 2.5);
  g.restore();
}
function robot(v, s) {   // vieux robots-chaudières
  g.save(); if (s) g.scale(s, s); sol(0, 60, 80);
  var c = [p.mur2, p.toit, p.plante][v % 3];
  if (v % 3 === 0) {
    T('M-46 -78C-74 -70-76 -34-60 -22M46 -78C74 -70 78 -40 64 -24', 17); T('M-46 -78C-74 -70-76 -34-60 -22M46 -78C74 -70 78 -40 64 -24', 11, c);
    for (var i = 0; i < 4; i++) { T('M' + (-68 + i * 1) + ' ' + (-60 + i * 11) + 'l12 3M' + (58 + i * 2) + ' ' + (-58 + i * 9) + 'l13 -2', 2); }
    F('M-30 0v-16h22v16zM10 0v-16h22v16z', p.toit2);
    var b = 'M-46 -14C-56 -50-50 -88-34 -102H34C50 -88 56 -50 46 -14z'; F(b, c); O(b, 'M10 0C24 -40 24 -80 8 -110H70V0z', .5);
    F('M-40 -102h80v-10h-80z', p.mur3); var h = 'M-24 -112v-26c0-14 48-14 48 0v26z'; F(h, c); O(h, 'M6 -112v-50h40v50z', .5);
    C(-9, -132, 7, '#ffe9a8'); C(12, -132, 7, '#ffe9a8'); C(-8, -131, 2.5, INK, 0); C(13, -131, 2.5, INK, 0);
    T('M-4 -120h12', 3); antenne(0, -148, 20);
    F(rect(-22, -88, 34, 26), '#3b1a3c'); F(rect(-18, -84, 26, 8), p.acc, 0); F(rect(-18, -73, 18, 7), p.toit, 0);
    C(26, -40, 12, p.mur3); T('M26 -40l5 -7', 2.5); T('M-40 -46h50M-38 -36h44', 2); C(-38, -26, 2, INK, 0); C(36, -88, 2, INK, 0);
    F('M36 -112v-22h10v22z', p.toit);
  } else if (v % 3 === 1) {   // robot jardinier à une roue
    C(0, -17, 17, p.toit2); C(0, -17, 6, p.mur3); T('M0 -34v-14', 9); T('M0 -34v-14', 4, p.mur3);
    var q = 'M-26 -48C-30 -84-20 -100 0 -100S30 -84 26 -48z'; F(q, c); O(q, 'M6 -40v-70h40v70z', .5);
    F('M-19 -92h38v18h-38z', '#24315f'); C(-8, -83, 4.5, '#ffe9a8', 0); C(9, -83, 4.5, '#ffe9a8', 0);
    T('M-26 -68L-46 -52-40 -30M26 -68L48 -76 60 -60', 9); T('M-26 -68L-46 -52-40 -30M26 -68L48 -76 60 -60', 4.5, p.mur3);
    F('M52 -62l20 6-4 18-20-5z', p.plante); T('M50 -60C40 -90 70 -84 66 -58', 2.5);
    F('M-24 -100C-14 -116 14 -116 24 -100l12 4h-72z', p.mur3); T('M-18 -60h36', 2);
  } else {   // robot-boîte sur échasses
    T('M-18 0L-10 -50M18 0L12 -50', 8); T('M-18 0L-10 -50M18 0L12 -50', 4, p.mur3); F('M-30 0h22v-7h-18zM8 0h22l-4-7H8z', INK);
    var k = 'M-30 -48h60v-52h-60z'; F(k, c); O(k, 'M8 -40v-70h40v70z', .5); C(0, -74, 17, p.mur3); C(3, -74, 9, '#24315f'); C(6, -77, 3, '#fff', 0);
    F('M-22 -100h44l-8 -12h-28z', p.toit); antenne(-10, -112, 24); T('M-30 -78h-16v24M30 -78h16l6 -18', 7); T('M-30 -78h-16v24M30 -78h16l6 -18', 3.5, p.mur3);
  }
  g.restore();
}
function tente(v) {
  sol(0, 190, 70); T('M-96 0V-78M96 0V-78M-40 0V-96M44 0V-96', 5);
  gens(-52, 0, .95, 2 + v); gens(6, 0, .9, 5 + v); F('M30 0v-24h50v24z', p.mur); F('M34 -24h42v-8h-42z', p.toit2);
  C(42, -39, 6, p.acc, 2.5); C(55, -39, 6, p.plante, 2.5); C(67, -39, 6, p.toit, 2.5);
  var d = 'M-112 -70C-70 -86-60 -122 0 -122S70 -86 112 -70C104 -58 92 -58 84 -68 76 -56 64 -56 56 -68 48 -56 36 -56 28 -68 20 -56 8 -56 0 -68-8 -56-20 -56-28 -68-36 -56-48 -56-56 -68-64 -56-76 -56-84 -68-92 -58-104 -58-112 -70z';
  F(d, p.mur3); g.save(); g.clip(new Path2D(d)); g.fillStyle = v % 2 ? p.toit2 : p.toit;
  for (var i = 0; i < 4; i++) { var x = -112 + i * 56 + 28, u = x * .32; g.beginPath(); g.moveTo(u, -124); g.lineTo(u + 14, -124); g.lineTo(x + 28, -50); g.lineTo(x, -50); g.fill(); }
  g.restore(); O(d, 'M20 -50C40 -90 20 -120 0 -124H130V-50z', .35); F(d, null, 3.5);
}
var OBJ = {
  // grande grange à toit rond et silo
  grange: [330, 300, function () {
    sol(0, 280, 60);
    var s = 'M40 -10V-232C40 -262 108 -262 108 -232V-10z'; F(s, p.mur); O(s, 'M78 0V-270h40V0z', .6); F('M36 -218C40 -262 108 -262 112 -218z', p.toit); T('M40 -160h68M40 -96h68', 2); fen(58, -204, 14, 16); antenne(74, -250, 34);
    F('M60 0v-70h84V0z', p.mur2); fen(84, -52, 26, 30, 1); F('M52 -68l14 -16h84l10 16z', p.toit2);
    var b = 'M-140 0V-92C-140 -190 50 -190 50 -92V0z'; F(b, p.mur); O(b, 'M-6 5V-200h70V5z', .55);
    var t = 'M-150 -92C-150 -204 62 -204 62 -92L44 -92C44 -176-128 -176-132 -92z'; F(t, p.toit); for (var i = 0; i < 9; i++) { var a = Math.PI * (i + .8) / 9.6; T('M' + (-44 - Math.cos(a) * 89) + ' ' + (-92 - Math.sin(a) * 65) + 'L' + (-44 - Math.cos(a) * 104) + ' ' + (-92 - Math.sin(a) * 83), 2); }
    fen(-76, -128, 44, 36, 1); fen(-124, -58, 26, 28); F('M-78 0v-54h62V0z', '#3b1a3c'); F('M-78 0v-54h22V0zM-38 0v-54h22V0z', p.toit); F('M-90 -54C-80 -76-14 -76-4 -54z', p.toit2); F('M-88 0v-7h82V0z', p.mur3); T('M-128 -78h32M14 -30h26M-20 -148h22M12 -100h14', 2); gens(-100, 0, .7, 1); }],
  // grosse maison-dôme bleue
  dome: [270, 230, function () {
    sol(0, 220, 60); var d = 'M-108 0V-62C-108 -196 108 -196 108 -62V0z'; F(d, p.mur2); O(d, 'M20 5C70 -60 50 -150 0 -190H140V5z', .55);
    F('M-116 -52h232v16h-232z', p.mur3); T('M-36 -150C-62 -120-66 -86-64 -54M34 -150C58 -120 62 -86 62 -54', 2.2); C(0, -112, 25, p.mur3); C(0, -112, 18, '#3b1a3c'); C(-5, -108, 8, p.acc, 0); T('M0 -130v36M-18 -112h36', 2);
    F('M-24 0v-32h48V0z', '#3b1a3c'); F('M-24 0v-32h15V0z', p.toit); fen(-86, -28, 34, 20, 1); fen(54, -28, 34, 20); F('M66 -118v-38h16v48z', p.toit); F('M62 -156h24v-8h-24z', p.mur3); antenne(-10, -162, 34); T('M-88 -70h20M40 -80h16M-50 -96h12', 2); }],
  // petite maison carrée à parabole
  case1: [190, 190, function () {
    sol(-10, 130, 50); var b = 'M-76 0V-84h110V0z'; F(b, p.mur3); O(b, 'M-6 5V-90h60V5z', .5); F('M-84 -82C-84 -122 42 -122 42 -82z', p.toit); T('M-62 -84C-60 -104-52 -110-40 -111M-22 -84v-28M18 -84C16 -104 8 -110-4 -111', 2);
    F('M34 0v-50h42V0z', p.mur); F('M30 -48h52v-8h-52z', p.toit2); fen(46, -38, 18, 18, 1); fen(-62, -62, 30, 26, 1); F('M-18 0v-48h30V0z', p.toit2); C(6, -23, 2.5, p.acc, 1.5); T('M-84 0v-6h30v6', 3);
    T('M54 -56v-18', 4); F('M36 -96C36 -74 72 -66 78 -80z', p.mur3); T('M56 -84l-4 -18', 2.5); C(52, -104, 3, p.acc, 2); cactus(-88, 0, .6, 2); }],
  // maison-fusée penchée
  fusee: [170, 290, function () {
    sol(0, 90, 90); g.save(); g.rotate(-.06); F('M-34 -30L-62 4h26l8 -22zM34 -30L62 4H36l-8 -22z', p.toit); var d = 'M-36 -14C-52 -110-36 -190 0 -244 36 -190 52 -110 36 -14z'; F(d, p.mur3); O(d, 'M6 0C26 -90 20 -180 0 -250H70V0z', .55);
    var n = 'M-24 -196C-16 -214-8 -230 0 -244 8 -230 16 -214 24 -196z'; F(n, p.toit); F('M-42 -70h84v14h-84z', p.toit2); C(0, -150, 17, p.mur); C(0, -150, 11, '#3b1a3c'); C(-2, -147, 5, p.acc, 0); F('M-14 -14v-36c0-12 28-12 28 0v36z', '#3b1a3c'); fen(-12, -108, 22, 18, 1); T('M-30 -170h18M10 -90h22', 2); g.restore(); antenne(14, -240, 26); T('M44 0v-58M58 0v-58M44 -12h14M44 -26h14M44 -40h14M44 -54h14', 3); }],
  tente0: [260, 150, function () { tente(0); }], tente1: [260, 150, function () { tente(1); }],
  robot0: [190, 190, function () { robot(0); }], robot1: [170, 140, function () { robot(1); }], robot2: [150, 160, function () { robot(2); }],
  // champ : terre rouge, sillons et rangées de cactus
  champ: [470, 150, function () {
    var d = 'M-215 -8L-150 -92C-40 -98 90 -98 190 -90L222 -10C80 2-80 2-215 -8z'; F(d, p.terre); g.save(); g.clip(new Path2D(d));
    for (var k = 0; k < 4; k++) { var y = -82 + k * 23; g.fillStyle = p.terreO; g.globalAlpha = .75; g.beginPath(); g.moveTo(-230, y + 9); for (var x = -230; x <= 230; x += 20) g.lineTo(x, y + 5 + R() * 4); g.lineTo(230, y + 12); g.lineTo(-230, y + 14); g.fill(); g.globalAlpha = 1; } g.restore();
    for (k = 0; k < 4; k++) { var n = 9, w = 300 + k * 34; for (var i = 0; i < n; i++) if (R() > .1) cactus(-w / 2 + w * i / (n - 1) + R() * 8 - (3 - k) * 2, -72 + k * 21, .42 + k * .11, (k + (R() * 1.5 | 0)) % 3); }
    T('M-215 -8L-150 -92M222 -10L190 -90', 3.5); for (i = 0; i < 6; i++) T('M' + (-215 + i * 87) + ' ' + (-6) + 'v-20', 4); T('M-215 -20C-80 -12 80 -12 222 -22', 2.5); }],
  // serre bombée pleine de plantes
  serre: [230, 130, function () { sol(0, 190, 40); for (var i = 0; i < 6; i++) cactus(-72 + i * 29, -6, .85, i % 3); var d = 'M-98 0V-34C-98 -112 98 -112 98 -34V0z'; g.globalAlpha = .38; F(d, '#cdf3ff', 0); g.globalAlpha = 1; F(d, null, 3.5); T('M-50 0V-82M0 0V-93M50 0V-82M-98 -34H98', 2.5); F('M-104 0v-9h208V0z', p.mur3); T('M-74 -60C-60 -78-44 -82-34 -84', 5, 'rgba(255,255,255,.8)'); }],
  // éolienne rouillée / tour de guet
  tour: [130, 300, function () { sol(0, 50, 90); T('M-28 0L-10 -210M28 0L10 -210M-24 -40L20 -84M24 -40L-20 -84M-18 -110L14 -150M18 -110L-14 -150', 4); var d = 'M-34 -200h68v-42h-68z'; F(d, p.mur); O(d, 'M4 -190v-60h40v60z', .55); fen(-22, -232, 20, 18, 1); F('M-44 -240L0 -276 44 -240z', p.toit); F('M-40 -200h80v8h-80z', p.mur2); antenne(0, -270, 22); }],
  eol: [190, 290, function () { sol(0, 20, 90); F('M-8 0L-4 -190h8L8 0z', p.mur3); C(0, -192, 10, p.toit); }],
  rocher: [170, 90, function () { sol(0, 110, 40); var d = 'M-64 0L-52 -40-18 -66 22 -58 56 -30 66 0z'; F(d, p.mur); O(d, 'M-4 5L10 -40 22 -70H90V5z', .6); T('M-52 -40L-14 -34-18 -66M-14 -34L10 -8M22 -58L30 -30', 2); }],
  cact0: [120, 110, function () { sol(0, 30, 40); cactus(-14, 0, 1.35, 0); cactus(24, 0, .8, 2); }], cact1: [120, 110, function () { sol(0, 40, 40); cactus(0, 0, 1.45, 1); cactus(-30, 0, .8, 1); cactus(30, 2, .7, 0); }],
  bidons: [130, 90, function () { sol(0, 80, 30); [[-34, 0], [2, 1], [34, 2]].forEach(function (q) { var x = q[0], d = 'M' + (x - 15) + ' 0v-42h30v42z'; F(d, [p.toit, p.mur3, p.toit2][q[1]]); O(d, 'M' + (x + 3) + ' 0v-50h20v50z', .5); T('M' + (x - 15) + ' -14h30M' + (x - 15) + ' -28h30', 2); }); }],
  // cabine-photo du futur ancien
  cabine: [110, 160, function () { sol(0, 60, 50); var d = 'M-32 0v-112h64V0z'; F(d, p.toit); O(d, 'M6 5v-130h40V5z', .5); F('M-38 -110C-30 -138 30 -138 38 -110z', p.mur3); F(rect(-22, -96, 44, 60), '#24315f'); F(rect(-14, -88, 28, 20), p.acc, 2); T('M-12 -52h24M-12 -46h24', 2, '#bfe6ff'); C(0, -128, 5, '#ffe9a8'); T('M-22 -20h44', 2); }],
  gens0: [80, 90, function () { gens(0, 0, 1, 0); }], gens1: [80, 90, function () { gens(0, 0, 1, 1); }], gens2: [80, 90, function () { gens(0, 0, 1, 7); }], gens3: [90, 90, function () { gens(0, 0, 1, 3); }], gens4: [80, 90, function () { gens(0, 0, 1, 9); }],
  // barque volante (obstacle, on peut rebondir dessus)
  barque: [230, 130, function () { gens(-38, -46, .95, 4); gens(22, -46, .95, 8); T('M66 -44v-52', 4); F('M66 -96l34 10-34 12z', p.acc, 2.5); var d = 'M-100 -58C-60 -46 60 -46 104 -62 96 -24 60 -12 0 -12S-90 -26-100 -58z'; F(d, p.toit); O(d, 'M-110 -30C-40 -20 60 -20 120 -40V0H-110z', .55); F('M-98 -50C-50 -38 50 -38 100 -52l-5 11C46 -28-46 -28-93 -40z', p.mur3); F('M-60 -14h26v10h-26zM30 -14h26v10H30z', p.toit2); }],
  // phare du village
  phare: [240, 470, function () {
    sol(0, 110, 110); F('M-92 0v-54h64V0z', p.mur3); F('M-98 -52C-92 -78-30 -78-24 -52z', p.toit); fen(-78, -38, 24, 20, 1);
    var d = 'M-46 0L-32 -330h64L46 0z'; F(d, p.mur3); g.save(); g.clip(new Path2D(d)); g.fillStyle = p.toit; g.fillRect(-60, -290, 120, 46); g.fillRect(-60, -198, 120, 46); g.fillRect(-60, -106, 120, 46); g.restore(); O(d, 'M8 5L6 -340H80V5z', .5); F(d, null, 3.5); T('M-36 -244h72M-38 -290h72M-40 -198h78M-40 -152h80M-43 -106h86M-44 -60h88', 2.5);
    F('M-16 0v-44c0-16 32-16 32 0V0z', '#3b1a3c'); fen(-9, -186, 18, 22, 1); F('M-50 -330h100v-12H-50z', p.toit2); F(rect(-30, -392, 60, 50), '#24315f'); T('M-10 -392v50M10 -392v50', 2.5); F('M-42 -390C-34 -430 34 -430 42 -390z', p.toit); antenne(0, -420, 26); T('M-50 -342v-14h100v14M-26 -356v14M26 -356v14', 2.5); }],
  // accroches du ciel
  sat: [150, 90, function () { g.translate(0, -45); F('M-70 -14h40v28h-40zM30 -14h40v28H30z', p.toit2); T('M-60 -14v28M-50 -14v28M-40 -14v28M40 -14v28M50 -14v28M60 -14v28M-70 0h40M30 0h40', 1.6, '#bfe6ff'); T('M-30 0h60', 5); var d = 'M-20 -20h40v40h-40z'; F(d, p.mur3); O(d, 'M2 -30h30v60H2z', .5); C(0, 0, 10, p.toit); F('M-12 -20C-12 -38 12 -38 12 -20z', p.acc); T('M0 -34v-8', 3); }],
  tele: [120, 110, function () { g.translate(0, -44); T('M-6 -28L-24 -52M6 -28L22 -50', 3); C(-24, -53, 3.5, p.acc, 2); C(22, -51, 3.5, p.acc, 2); var d = 'M-40 -28h80v52h-80z'; F(d, p.toit); O(d, 'M14 -40h40v80H14z', .5); F('M-32 -20h50c4 0 4 36 0 36h-50c-4 0-4-36 0-36z', '#24315f'); C(-16, -4, 4, '#ffe9a8', 0); C(3, -4, 4, '#ffe9a8', 0); T('M-16 6C-10 12-4 12 2 6', 2.5, '#ffe9a8'); C(30, -12, 4, p.mur3, 2); C(30, 2, 4, p.mur3, 2); F('M-24 24l-6 14h12l4 -14zM24 24l6 14H18l-4 -14z', p.mur3); }],
  // robot-fusée (turbo)
  turbo: [130, 150, function () { g.translate(0, -30); F('M-26 -10l-22 26 24 -4zM26 -10l22 26-24 -4z', p.toit); var d = 'M-28 8C-36 -50-24 -92 0 -112 24 -92 36 -50 28 8z'; F(d, '#ffd166'); O(d, 'M6 10C16 -40 14 -90 0 -115H60V10z', .4); F('M-19 -72h38v22h-38z', '#24315f'); C(-8, -61, 5, '#fff', 0); C(9, -61, 5, '#fff', 0); C(-7, -60, 2, INK, 0); C(10, -60, 2, INK, 0); F('M-12 -34h24c0 14-24 14-24 0z', '#fff', 2.5); F('M-14 8h28v10h-28z', p.toit2); }]
};
/* Astronaute vivant : dessiné à chaque image */
var TEN = [
  { n: 'Pionnier', p: 0, a: '#f4f7ff', b: '#a9c4ea', c: '#ff5d5d', v: '#1d2f66', t: '#ffffff' },
  { n: 'Rouille', p: 150, a: '#ff9a62', b: '#c4552f', c: '#ffe08a', v: '#3a1c2e', t: '#ffb37a' },
  { n: 'Cactus', p: 400, a: '#7ccf9f', b: '#3b8a78', c: '#ff6f91', v: '#17363a', t: '#8affc4' },
  { n: 'Bonbon', p: 900, a: '#ff9ecb', b: '#c65a9c', c: '#7fe3ff', v: '#3d1a57', t: '#ffb8e0' },
  { n: 'Abeille', p: 1800, a: '#ffd23f', b: '#d08a1c', c: '#2a1840', v: '#2a1840', t: '#ffe57a' },
  { n: 'Minuit', p: 3000, a: '#4a4796', b: '#2a2560', c: '#ff4fa0', v: '#ff9ad0', t: '#b58bff' },
  { n: 'Lave', p: 5000, a: '#43283f', b: '#24132b', c: '#ff7a2e', v: '#ffb12e', t: '#ff7a2e' },
  { n: 'Tout en or', p: 8000, a: '#ffe27a', b: '#c98f1f', c: '#ffffff', v: '#7a3b12', t: '#fff2b0' }
];
function membre(c, pts, w, col) { c.lineCap = c.lineJoin = 'round'; [[w + 6, INK], [w, col]].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke(); }); }
// o : {t temps, acc accroché, vx, vy, fel casque fêlé, stand debout}
function astro(c, T0, o) {
  var t = o.t, k = o.stand ? 0 : 1, s = Math.sin(t * 7) * 6 * k, u = Math.cos(t * 7) * 6 * k, F2 = function (d, col, lw) { var q = new Path2D(d); if (col) { c.fillStyle = col; c.fill(q); } if (lw !== 0) { c.lineWidth = lw || 3; c.strokeStyle = INK; c.stroke(q); } };
  c.lineCap = c.lineJoin = 'round';
  // tuyau qui flotte
  c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.moveTo(-20, 2); c.bezierCurveTo(-44, 14 + s, -50, 34 - s, -70 + u, 16 + s); c.stroke(); c.lineWidth = 3.4; c.strokeStyle = T0.b; c.stroke();
  // sac
  F2('M-32 -26h22v40h-22c-6 0-6-40 0-40z', T0.b); F2('M-32 -8h20M-32 4h20', null, 2); F2('M-30 14h9v9h-9z', T0.c, 2.5);
  // jambes
  if (o.stand) { membre(c, [-6, 14, -9, 26, -8, 42], 13, T0.b); membre(c, [8, 14, 9, 26, 9, 42], 13, T0.a); F2('M-18 38h18v10h-18zM0 38h19c3 5 2 10 0 10H0z', T0.b); }
  else { membre(c, [-6, 14, -18, 26, -26 - s, 36 + u], 13, T0.b); membre(c, [7, 14, 14 + u, 28, 2 + s, 42], 13, T0.a); c.save(); c.translate(-28 - s, 38 + u); c.rotate(.7); F2('M-8 -5h16v10h-19z', T0.b); c.restore(); c.save(); c.translate(3 + s, 45); c.rotate(.25); F2('M-8 -5h17v10H-8z', T0.a); c.restore(); }
  membre(c, o.stand ? [-12, -14, -22, -4, -18, 10] : [-10, -14, -26 + s, -8, -32, 6 + u], 11, T0.b);
  // corps
  F2('M-18 -22C-20 0-18 14-12 19H14C20 12 21 0 18 -22z', T0.a); c.save(); c.clip(new Path2D('M-18 -22C-20 0-18 14-12 19H14C20 12 21 0 18 -22z')); c.globalAlpha = .55; c.fillStyle = T0.b; c.fillRect(6, -30, 20, 60); c.restore(); F2('M-17 8H17', null, 2.5); F2('M-8 -10h15v11H-8z', T0.c, 2.5); c.fillStyle = '#fff'; c.fillRect(-5, -7, 4, 3); c.fillRect(1, -7, 4, 3);
  // casque
  c.beginPath(); c.arc(1, -43, 25, 0, 7); c.fillStyle = T0.a; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  F2('M-4 -60C14 -66 27 -56 27 -42S14 -21-4 -27C-14 -32-14 -56-4 -60z', T0.v); c.save(); c.globalAlpha = .9; F2('M4 -57C14 -58 21 -52 22 -45 16 -52 10 -54 2 -53z', '#fff', 0); c.globalAlpha = .4; F2('M-6 -34C2 -28 14 -28 20 -34 12 -24 0 -24-6 -34z', T0.c, 0); c.restore();
  if (o.fel) { c.lineWidth = 2.2; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(10, -60); c.lineTo(6, -48); c.lineTo(14, -42); c.lineTo(8, -30); c.moveTo(6, -48); c.lineTo(-5, -44); c.moveTo(14, -42); c.lineTo(24, -38); c.stroke(); }
  F2('M-23 -50h8v14h-8z', T0.c, 2.5); F2('M-10 -20H14v-5H-10z', T0.b, 2.5);
  // bras avant
  if (o.acc) { membre(c, [12, -14, 26, -40, 6, -78], 11, T0.a); c.beginPath(); c.arc(5, -82, 7.5, 0, 7); c.fillStyle = T0.c; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  else { var m = o.stand ? [12, -14, 26, -8, 18, 4] : [12, -14, 30, -16 + u, 38, -26 - s]; membre(c, m, 11, T0.a); c.beginPath(); c.arc(m[4] + 2, m[5], 7, 0, 7); c.fillStyle = T0.c; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
}
var cache = new Map(), Q = 1.5;
window.D3K = {
  PAL: PAL, INK: INK, TEN: TEN, astro: astro, rnd: rnd, robot: robot,
  qual: function (q) { if (Math.abs(q - Q) > .01) { Q = q; cache.clear(); } },
  oublie: function (b) { cache.forEach(function (v, k) { if (k.split('|')[0] !== String(b) && k.split('|')[0] !== String((b + 1) % 5)) cache.delete(k); }); },
  // renvoie {c, w, h} : image toute prête d'un objet dans une ambiance
  spr: function (nom, b, v) {
    var k = b + '|' + nom + '|' + (v || 0), s = cache.get(k); if (s) return s;
    var o = OBJ[nom], w = o[0], h = o[1] + 34, c = document.createElement('canvas'); c.width = Math.ceil(w * Q); c.height = Math.ceil(h * Q);
    g = c.getContext('2d'); p = PAL[b]; R = rnd((v || 0) * 977 + nom.length * 31); g.scale(Q, Q); g.translate(w / 2, h - 32); g.lineCap = g.lineJoin = 'round'; o[2](); s = { c: c, w: w, h: h }; cache.set(k, s); return s;
  }
};
})();
