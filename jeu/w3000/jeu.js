/* WALD 3000 : maintiens = tu t'accroches, relâche = tu t'envoles. Fuis la Grande Nuit, rallume les 10 phares. */
(function () {
'use strict';
var D = window.D3K, PAL = D.PAL, INK = D.INK, TEN = D.TEN, $ = function (i) { return document.getElementById(i); };
var cv = $('c'), c = cv.getContext('2d'), TEST = /[?&]test/.test(location.search);
var VIL = 7000, NOMS = ['Pont-Rose', 'Rouille-sur-Sable', 'Cactoville', 'La Chaudière', 'Tôle-les-Bains', 'Vis-en-Bosse', 'Grand-Bidon', 'Radio-Vieille', 'Les Boulons', 'Le Dernier Phare'];
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; } function lerp(a, b, t) { return a + (b - a) * t; }
function fmt(n) { return Math.floor(n).toLocaleString('fr-FR'); }

/* ---------- sauvegarde ---------- */
var SV = { best: 0, sh: 0, own: [0], ten: 0, vil: 0, tuto: 0, mute: 0, runs: 0, mis: null, niv: 0 };
try { var o0 = JSON.parse(localStorage.getItem('wr_3000') || '{}'); for (var k0 in o0) SV[k0] = o0[k0]; } catch (e) {}
function save() { if (TEST) return; try { localStorage.setItem('wr_3000', JSON.stringify(SV)); } catch (e) {} }
var MT = {   // missions : texte, cible selon le niveau, « u » = en une seule partie
  dist: ['Parcours {n} m en une partie', function (l) { return 500 + l * 250; }, 1], hook: ['Accroche-toi {n} fois', function (l) { return 25 + l * 10; }],
  parf: ['Fais {n} envols parfaits', function (l) { return 5 + l * 4; }], boucle: ['Fais {n} loopings', function (l) { return 2 + l * 2; }],
  ecl: ['Ramasse {n} éclats', function (l) { return 40 + l * 25; }], reb: ['Rebondis {n} fois (tentes, barques)', function (l) { return 2 + l; }], turbo: ['Attrape {n} robots-fusées', function (l) { return 1 + Math.floor(l / 2); }],
  combo: ['Atteins le combo ×{n}', function (l) { return Math.min(4 + Math.floor(l / 2), 10); }, 1]
};
function newMis(no) { var K = Object.keys(MT).filter(function (k) { return (no || []).indexOf(k) < 0; }), k = K[Math.random() * K.length | 0]; return { k: k, n: MT[k][1](SV.niv), v: 0, g: 15 + SV.niv * 5 }; }
if (!SV.mis) SV.mis = [{ k: 'dist', n: 300, v: 0, g: 15 }, { k: 'parf', n: 3, v: 0, g: 15 }, { k: 'ecl', n: 20, v: 0, g: 15 }];
function mis(k, v) { SV.mis.forEach(function (m) { if (m.k !== k || m.ok) return; m.v = MT[k][2] ? Math.max(m.v, v) : m.v + v; if (m.v >= m.n) { m.v = m.n; m.ok = 1; SV.sh += m.g; cri('MISSION RÉUSSIE +' + m.g); S.fanf(3); } }); }

/* ---------- son (synthé maison) ---------- */
var AC = null, MG, SG, LP, mT = 0, mI = 0;
var S = {
  on: function () { if (AC) { if (AC.state === 'suspended') AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); SG = AC.createGain(); SG.gain.value = SV.mute ? 0 : .5; SG.connect(AC.destination); LP = AC.createBiquadFilter(); LP.type = 'lowpass'; LP.frequency.value = 900; MG = AC.createGain(); MG.gain.value = .3; LP.connect(MG); MG.connect(SG); mT = AC.currentTime + .1; } catch (e) { AC = null; } },
  n: function (f, d, ty, v, at, f2, out) { if (!AC || SV.mute) return; var t = at || AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = ty || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v || .2, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out || SG); o.start(t); o.stop(t + d + .02); },
  br: function (d, v, f, f2) { if (!AC || SV.mute) return; var n = AC.sampleRate * d | 0, b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); q.type = 'bandpass'; q.frequency.value = f; q.frequency.exponentialRampToValueAtTime(f2 || f, AC.currentTime + d); g.gain.value = v; s.buffer = b; s.connect(q); q.connect(g); g.connect(SG); s.start(); },
  note: function (i) { var P = [0, 3, 5, 7, 10]; return 220 * Math.pow(2, (P[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12); },
  hook: function (k) { S.n(S.note(3 + Math.min(k, 9)), .22, 'triangle', .3); S.n(S.note(8 + Math.min(k, 9)), .12, 'square', .05); },
  lance: function (k) { S.br(.25, .3, 500, 2200); if (k) S.n(S.note(5 + Math.min(k, 9)), .25, 'triangle', .22, 0, S.note(8 + Math.min(k, 9))); },
  ecl: function (k) { S.n(S.note(10 + k % 10), .16, 'sine', .22); S.n(S.note(15 + k % 10), .1, 'sine', .08); },
  boing: function () { S.n(140, .35, 'sine', .5, 0, 480); }, casse: function () { S.br(.35, .7, 1800, 300); S.n(180, .3, 'sawtooth', .2, 0, 50); }, mort: function () { S.n(330, .8, 'triangle', .35, 0, 55); S.br(.7, .5, 700, 80); },
  fanf: function (n) { if (!AC) return; for (var i = 0; i < (n || 5); i++) S.n(S.note(5 + i * 2), .3, 'triangle', .25, AC.currentTime + i * .09); }, fusee: function () { S.br(1.2, .5, 200, 1800); },
  mus: function () { if (!AC || SV.mute) { return; } if (mT < AC.currentTime - .5) mT = AC.currentTime + .05; var pas = 60 / (112 + Math.min(G.combo, 8) * 3) / 4; LP.frequency.value = ST === 'jeu' ? 1100 + Math.min(G.combo, 8) * 350 : 700;
    while (mT < AC.currentTime + .18) { var A = [0, -2, 3, -4][(mI >> 4) % 4], i = mI % 16, ba = 55 * Math.pow(2, A / 12); if (i % 4 === 0 || i === 7 || i === 14) S.n(ba * (i === 7 ? 2 : 1), pas * 2.2, 'sawtooth', .5, mT, 0, LP); if ([0, 3, 6, 8, 11, 13].indexOf(i) >= 0) S.n(ba * 4 * Math.pow(2, [0, 7, 12, 15, 12, 7][mI % 6] / 12), pas * 1.6, 'square', .16, mT, 0, LP); if (ST === 'jeu') { if (i % 8 === 0) S.n(120, .16, 'sine', .9, mT, 42, MG); if (i % 4 === 2) S.n(5200, .03, 'square', .05, mT, 0, MG); } mT += pas; mI++; } }
};
function vib(n) { try { if (navigator.vibrate && !SV.mute) navigator.vibrate(n); } catch (e) {} }

/* ---------- écran ---------- */
var W, H, Z, DPR, VW, VH, BAS, GX;
function taille() { W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2); cv.width = W * DPR; cv.height = H * DPR; Z = Math.min(H / 790, W / 800); VW = W / Z; VH = H / Z; BAS = -clamp(VH * .2, 130, 400); GX = W > H ? .3 : .2; D.qual(clamp(Z * DPR * 1.05, .8, 2)); }
addEventListener('resize', taille); taille();

/* ---------- partie ---------- */
var PORTEE = 400, ST = 'menu', G, cam = { x: 0, y: BAS, s: 0 }, T = 0, tenir = false, PT = [], TR = [];
function neuf() {
  G = { p: { x: 0, y: 62, vx: 0, vy: 0, a: 0, va: 0 }, h: null, L: 0, st: [], ec: [], ob: [], ten: [], nx: -900, dmax: 0, combo: 0, mult: 1, fel: 0, turbo: 0, gen: 300, graine: Math.random() * 1e9 | 0, ecl: 0, vil: 0, tour: 0, cont: 0, t: 0, inv: 0, rec: 0, nec: 0, ral: 1, tut: SV.tuto > 1 ? 9 : 0, der: null, mort: '' };
  G.r = D.rnd(G.graine); PT.length = TR.length = 0; genere();
}
function diff() { return clamp(G.gen / 70000, 0, 1); }
function genere() {
  while (G.gen < cam.x + VW + 1500) {
    var r = G.r, d = diff(), y = (G.haut = !G.haut) ? 470 + r() * (130 + d * 50) : 330 + r() * 110, ty = r(), s = { x: G.gen, y: y, y0: y, ty: ty < .6 ? 0 : ty < .82 ? 1 : 2, am: G.gen > 14000 && r() < .15 + d * .3 ? 30 + r() * 40 : 0, ph: r() * 6 };
    if (G.gen < 1300) { s.y = s.y0 = 400; s.am = 0; } G.st.push(s);
    var pas = lerp(470, 590, d) + r() * lerp(70, 130, d);
    if (r() < .75) { var n = 4 + (r() * 4 | 0), ye = Math.min(y, 430) - 40 - r() * 130; for (var i = 0; i < n; i++) { var u = i / (n - 1); G.ec.push({ x: G.gen + 50 + u * (pas - 70), y: ye + Math.sin(u * Math.PI) * 90 }); } }
    if (G.gen > 900 && r() < .4 && Math.abs(G.gen + 100 - Math.round(G.gen / VIL) * VIL) > 420) G.ten.push({ x: G.gen + r() * 200, v: r() < .5 ? 0 : 1, sq: 0 });
    if (G.gen > 9000 && r() < .12 + d * .25) G.ob.push({ ty: 'barque', x: G.gen + 160, y: 150 + r() * 180, vx: -30 - r() * 60, ph: r() * 6, sq: 0 });
    else if (G.gen > 3500 && r() < .055) G.ob.push({ ty: 'turbo', x: G.gen + 140, y: 250 + r() * 160, vx: 0, ph: 0 });
    G.gen += pas;
  }
  var m = cam.x - 700, f = function (o) { return o.x > m; }; if (G.st[0] && G.st[0].x < m - 400) { G.st = G.st.filter(f); G.ec = G.ec.filter(f); G.ten = G.ten.filter(f); G.ob = G.ob.filter(f); }
}
function cible() { var p = G.p, b = null, bs = 1e9; G.st.forEach(function (s) { var dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy); if (d > PORTEE || dx < -40 || dy < 20 || s === G.der) return; var q = Math.abs(dx - 170) + d * .35; if (q < bs) { bs = q; b = s; } }); return b; }
function etinc(x, y, n, col, v, g) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, q = v * (.3 + Math.random()); PT.push({ x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, d: .4 + Math.random() * .5, r: 3 + Math.random() * 6, c: col, g: g === undefined ? 500 : g }); } if (PT.length > 260) PT.splice(0, PT.length - 260); }
function appui() { tenir = true; G.app = .13; G.rate = 0; }
function accroche(s) { var p = G.p; G.app = 0; G.h = s; G.der = s; G.bal = 0; G.or = 0; G.tendu = 0; G.L = Math.hypot(s.x - p.x, s.y - p.y); G.tour = 0; G.aa = Math.atan2(p.y - s.y, p.x - s.x); G.nh = (G.nh || 0) + 1; mis('hook', 1); S.hook(G.combo); vib(12); etinc(s.x, s.y, 8, '#fff', 200, 0); }
function lache() {
  var p = G.p, v = Math.hypot(p.vx, p.vy) || 1, z = zone(), q; G.h = null; G.pause = .16; if (G.tut === 2) { G.tut = 3; aide('Encore ! Vise la suivante'); }
  if (z === 2) {   // pile au bon moment : gros coup de vitesse, de plus en plus fort avec le combo
    G.combo++; G.mult = Math.min(1 + Math.floor(G.combo / 2), 6); mis('parf', 1); mis('combo', G.combo); q = Math.min(v * 1.12 + 70, VMAX()) / v; p.vx *= q; p.vy *= q; p.va = -9; G.eclat = 1; S.lance(G.combo + 1); vib(25); etinc(p.x, p.y, 22, '#ffd166', 380);
    cri(G.combo % 5 === 0 ? ['', 'ÇA VOLE !', 'EN ORBITE !', 'INTERSTELLAIRE !', 'LÉGENDE !'][Math.min(G.combo / 5, 4)] : 'PARFAIT !');
  } else if (z === 1) { q = Math.min(v * 1.02, VMAX()) / v; p.vx *= q; p.vy *= q; S.lance(0); p.va = -4; }
  else { G.combo = 0; G.mult = 1; p.vx *= .72; p.vy *= .72; S.n(150, .18, 'sawtooth', .12, 0, 80); p.va = -2; cri(p.vx > 0 && Math.atan2(p.vy, p.vx) < .5 ? 'TROP TÔT' : 'TROP TARD'); }
}
// vitesse max : monte avec le combo
function VMAX() { return 860 + Math.min(G.combo, 10) * 38; }
// 2 = moment parfait (la corde devient dorée), 1 = correct, 0 = raté
function zone() { var p = G.p, a = Math.atan2(p.vy, p.vx) * 57.3; if (!G.h || !G.tendu || G.bal < .5 || p.vx < 0 || p.x < G.h.x) return 0; return a > 27 && a < 53 ? 2 : a > 15 && a < 66 ? 1 : 0; }
function rebond(v, vy) { var p = G.p; p.vy = vy; p.vx = Math.max(p.vx * 1.05, 470); G.combo++; G.mult = Math.min(1 + Math.floor(G.combo / 2), 6); mis('reb', 1); mis('combo', G.combo); S.boing(); vib(30); p.va = -12; etinc(p.x, p.y - 30, 14, '#fff1e2', 300); cri('BOING !'); }
function choc(sol) {
  var p = G.p; if (G.inv > 0 && !sol) return; G.combo = 0; G.mult = 1; G.h = null; cam.s = 1; S.casse(); vib([40, 30, 60]);
  if (sol) etinc(p.x, 8, 18, PAL[bio()].clair, 300); etinc(p.x, p.y + 30, 10, '#dff4ff', 320);
  if (G.fel && G.inv <= 0) return meurt('sol'); if (G.inv <= 0) { G.fel = 1; cri('CASQUE FÊLÉ !'); } G.inv = 1.2;
  if (sol) { p.y = 50; p.vy = 560; p.vx = clamp(p.vx, 380, 620); } else { p.vx *= .55; p.vy = Math.max(p.vy, 160); } p.va = -10;
}
function meurt(q) { if (ST !== 'jeu') return; ST = 'mort'; G.mort = q; G.tm = 0; G.h = null; cam.s = 1.6; S.mort(); vib([80, 40, 160]); aide(''); }
function phare(n) { G.vil = n; G.eclair = 1; if (n > SV.vil && n <= 10) SV.vil = n; if (G.fel) { G.fel = 0; } gagne(10); etinc(G.p.x, G.p.y, 40, '#ffd166', 520); S.fanf(6); vib([30, 30, 30, 30, 60]); G.nx = Math.min(G.nx, G.p.x - 1100); cri(n === 10 ? 'LES 10 PHARES BRILLENT ! LA NUIT RECULE !' : n < 10 ? NOMS[n - 1].toUpperCase() + ' EST RALLUMÉ !' : 'PHARE ' + n + ' RALLUMÉ !'); D.oublie(n % 5); save(); }
function gagne(n) { G.ecl += n; SV.sh += n; mis('ecl', n); }
function bio() { return Math.floor(Math.max(G.p.x, 0) / VIL) % 5; }

function pas(dt) {
  var p = G.p, i; G.t += dt; G.inv -= dt;
  G.st.forEach(function (s) { if (s.am) s.y = s.y0 + Math.sin(T * 1.6 + s.ph) * s.am; });
  if (G.turbo > 0) { G.turbo -= dt; p.vx = lerp(p.vx, 1350, dt * 5); p.vy = (340 + Math.sin(T * 5) * 40 - p.y) * 4; p.a = -.9; p.x += p.vx * dt; p.y += p.vy * dt; G.inv = .6; if (Math.random() < .5) etinc(p.x - 40, p.y - 10, 1, '#ffb347', 120, -60); if (G.turbo <= 0) { p.vx = 820; p.vy = 330; } }
  else {
    G.pause = (G.pause || 0) - dt; G.app = (G.app || 0) - dt; if (tenir && !G.h && G.app > 0 && G.pause <= 0) { var s = cible(); if (s) { accroche(s); if (G.tut === 1) { G.tut = 2; aide('Relâche quand la corde est dorée !'); } } }
    if (G.h) {
      var h = G.h; p.vy -= 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      var max = Math.min(330, h.y - 95); if (G.L > max) G.L = Math.max(max, G.L - 620 * dt); else G.L = Math.max(120, G.L - 40 * dt);
      var dx = p.x - h.x, dy = p.y - h.y, d = Math.hypot(dx, dy) || 1;
      if (d > G.L) { var nx = dx / d, ny = dy / d; p.x = h.x + nx * G.L; p.y = h.y + ny * G.L; var vr = p.vx * nx + p.vy * ny; if (vr > 0) { var v0 = Math.hypot(p.vx, p.vy); p.vx -= vr * nx; p.vy -= vr * ny; var v1 = Math.hypot(p.vx, p.vy); if (!G.tendu && v1 > 1) { G.tendu = 1; var kk = Math.max(v0 * .97, 430) / v1; if (p.vx < 0 && ny < 0) kk = -kk; p.vx *= kk; p.vy *= kk; } } var tx = -ny, ty = nx; if (tx < 0 && ny < 0) { tx = -tx; ty = -ty; } var PO = Math.hypot(p.vx, p.vy) < 520 ? 620 : 200; p.vx += tx * PO * dt * (ny < .2 ? 1 : .3); p.vy += ty * PO * dt * (ny < .2 ? 1 : .3); }
      var a = Math.atan2(p.y - h.y, p.x - h.x), da = a - G.aa; if (da > 3.14) da -= 6.283; if (da < -3.14) da += 6.283; G.aa = a; G.tour += da; G.bal += Math.abs(da); var zz = zone(); if (zz === 2 && G.or !== 2) { S.n(S.note(12), .07, 'sine', .12); } G.or = zz; if (Math.abs(G.tour) > 6.28) { G.tour = 0; gagne(5); mis('boucle', 1); cri('LOOPING +5'); S.fanf(3); }
      var cv0 = Math.hypot(p.vx, p.vy); if (cv0 > 1250) { p.vx *= 1250 / cv0; p.vy *= 1250 / cv0; }
      var vise = Math.atan2(h.x - p.x, h.y - p.y); p.a += (vise - p.a) * Math.min(1, dt * 14);
    } else { p.vy -= 720 * dt; p.vx *= 1 - .05 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.va *= 1 - 1.5 * dt; p.a -= p.va * dt; if (Math.abs(p.va) < 1.2) p.a += Math.atan2(Math.sin(.25 - p.a), Math.cos(.25 - p.a)) * dt * 3; if (p.y > 900) p.vy -= 900 * dt; }
  }
  // éclats (aimantés de près)
  var ray = G.turbo > 0 ? 240 : 105; for (i = G.ec.length; i--;) { var e = G.ec[i], ex = p.x - e.x, ey = p.y - e.y, q = Math.hypot(ex, ey); if (q < ray) { e.x += ex * dt * 14; e.y += ey * dt * 14; } if (q < 46) { G.ec.splice(i, 1); G.nec++; gagne(G.mult); S.ecl(G.nec); etinc(e.x, e.y, 4, '#ffd166', 160); } }
  for (i = 0; i < G.ten.length; i++) { var t = G.ten[i]; t.sq *= 1 - 6 * dt; if (p.vy < 0 && Math.abs(p.x - t.x) < 120 && p.y < 165 && p.y > 90 && G.turbo <= 0) { t.sq = 1; if (G.h) G.h = null; rebond(1, 760); } }
  for (i = G.ob.length; i--;) { var b = G.ob[i]; b.x += b.vx * dt; b.sq *= 1 - 6 * dt; if (b.ty === 'turbo') { if (Math.hypot(p.x - b.x, p.y - b.y) < 82) { G.ob.splice(i, 1); G.turbo = 2; G.h = null; mis('turbo', 1); S.fusee(); vib(200); cri('ROBOT-FUSÉE !'); etinc(b.x, b.y, 24, '#ffd166', 420); } continue; }
    var by = b.y + Math.sin(T * 2 + b.ph) * 10; if (Math.abs(p.x - b.x) < 112) { if (p.vy < 0 && p.y > by + 40 && p.y < by + 100 && !G.h) { b.sq = 1; rebond(1, 640); } else if (Math.abs(p.y - by - 10) < 62 && G.inv <= 0 && p.vy >= -900 && p.y < by + 55) { choc(false); if (ST !== 'jeu') return; } } }
  if (p.y < 48 && G.turbo <= 0) { choc(true); if (ST !== 'jeu') return; }
  var m = p.x / 10; if (m > G.dmax) { G.dmax = m; } if (!G.rec && SV.best > 100 && m > SV.best) { G.rec = 1; cri('NOUVEAU RECORD !'); S.fanf(7); etinc(p.x, p.y, 40, '#ff5d7d', 520); }
  var v = Math.floor(p.x / VIL); if (v > G.vil) phare(v);
  // la Grande Nuit
  if (G.tut > 2 || G.tut === 9) { G.nx += lerp(280, 640, clamp(p.x / 60000, 0, 1)) * Math.min(1, G.t / 4) * dt; G.nx = Math.max(G.nx, p.x - 1250); if (p.x < G.nx + 20 && G.turbo <= 0) return meurt('nuit'); }
}

/* ---------- interface ---------- */
var criT; function cri(t) { var e = $('cri'); e.textContent = t; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
function aide(t) { $('aide').textContent = t; $('aide').hidden = !t; }
function ecran(n) { document.body.className = n; }
function menu() { ST = 'menu'; cam.x = W > H ? -VW * .82 : -VW * .56; cam.y = BAS; neuf(); ecran('menu'); aide(''); $('mE').textContent = fmt(SV.sh); var h = ''; for (var i = 0; i < 10; i++) h += '<li class="' + (i < SV.vil ? 'on' : '') + '"></li>'; $('lamp').innerHTML = h; $('bS').textContent = 'Son : ' + (SV.mute ? 'non' : 'oui'); }
function lance() {
  S.on(); cam.x = -VW * GX; cam.y = BAS; neuf(); ST = 'jeu'; ecran('jeu'); tenir = false; var p = G.p; p.vx = 560; p.vy = 560; p.va = -8; S.boing(); S.fusee(); vib(40); etinc(0, 40, 24, '#fff1e2', 360); SV.runs++; hud(1);
  if (G.tut === 0) aide(''); else cri('FUIS LA NUIT !');
}
function montre() {
  var m = Math.floor(G.dmax), nv = m > SV.best, reste = Math.ceil(SV.best - m), pv = (G.vil + 1) * VIL / 10 - m; mis('dist', m); if (nv) { SV.best = m; envoi(); } SV.tuto = 2; save(); ST = 'fin'; ecran('fin');
  $('fD').textContent = fmt(m) + ' m'; $('fM').textContent = nv ? 'Nouveau record !' : pv < 130 ? 'Plus que ' + Math.ceil(pv) + ' m et tu rallumais ' + (NOMS[G.vil] || 'le phare suivant') + ' !' : reste < 250 ? 'Plus que ' + reste + ' m pour battre ton record !' : (G.mort === 'nuit' ? 'La Grande Nuit t\'a avalé. ' : 'Ton casque a lâché. ') + 'Record : ' + fmt(SV.best) + ' m';
  $('fE').textContent = '+' + G.ecl + '  (total ' + fmt(SV.sh) + ')'; var pr = 60; $('bC').hidden = G.cont || m < 150; $('bC').disabled = SV.sh < pr; $('bC').textContent = 'Continuer (' + pr + ' éclats)';
  $('mis').innerHTML = SV.mis.map(function (q) { return '<li class="' + (q.ok ? 'ok' : '') + '"><span><span>' + MT[q.k][0].replace('{n}', q.n) + '</span><span>' + (q.ok ? 'Réussi +' + q.g : Math.min(q.v, q.n) + ' / ' + q.n) + '</span></span><u><b style="width:' + 100 * q.v / q.n + '%"></b></u></li>'; }).join('');
  if (SV.mis.every(function (q) { return q.ok; })) SV.niv++; SV.mis = SV.mis.map(function (q) { return q.ok ? newMis(SV.mis.map(function (z) { return z.k; })) : q; }); save(); classe();
}
function suite() { if (SV.sh < 60 || G.cont) return; SV.sh -= 60; save(); G.cont = 1; G.fel = 0; var p = G.p; p.x = Math.max(p.x, G.dmax * 10 - 100); p.y = 300; p.a = 0; G.turbo = 1.6; G.nx = p.x - 1200; ST = 'jeu'; ecran('jeu'); S.fusee(); cri('C\'EST REPARTI !'); }
function pid() { try { var i = localStorage.getItem('wr_fid') || localStorage.getItem('wr_envol_pid'); if (!i) { i = Math.random().toString(36).slice(2, 10); localStorage.setItem('wr_envol_pid', i); } return i; } catch (e) { return 'anon'; } }
function pname() { try { return (localStorage.getItem('wr_name') || 'Pionnier').slice(0, 16); } catch (e) { return 'Pionnier'; } }
function envoi() { if (!TEST && window.NET && NET.store) try { NET.store('w3000/' + pid(), { i: pid(), n: pname(), m: SV.best, d: Date.now() }, function () {}); } catch (e) {} }
var LST = [], LT = 0;
function ligne(L) { var e = $('cla'), me = pid(), vu = {}, M = [{ i: me, n: pname(), m: SV.best }].concat(L).filter(function (o) { if (!o || typeof o.m !== 'number' || o.m < 1 || vu[o.i]) return false; vu[o.i] = 1; return true; }).sort(function (a, b) { return b.m - a.m; }), r = M.findIndex(function (o) { return o.i === me; }); e.textContent = ''; M.forEach(function (o, i) { if (i > 4 && i !== r) return; var li = document.createElement('li'); li.value = i + 1; li.textContent = String(o.n || '?').slice(0, 16) + ' : ' + fmt(o.m) + ' m'; if (i === r) li.style.fontWeight = 700; e.appendChild(li); }); }
function classe() { ligne(LST); if (TEST || !window.NET || !NET.list || Date.now() - LT < 45000) return; LT = Date.now(); try { NET.list('w3000/', function (L) { if (L && L.length) { L.sort(function (a, b) { return (b && b.d || 0) - (a && a.d || 0); }); LST = L; ligne(L); } }); } catch (e) {} }
var retB = 'menu';
function boutique() { retB = ST; ecran('bout'); $('bE').textContent = fmt(SV.sh); var t = $('ten'); t.textContent = ''; TEN.forEach(function (q, i) { var b = document.createElement('button'), k = document.createElement('canvas'), n = document.createElement('span'), s = document.createElement('small'), own = SV.own.indexOf(i) >= 0; k.width = 192; k.height = 208; var x = k.getContext('2d'); x.scale(1.55, 1.55); x.translate(62, 78); D.astro(x, q, { t: 0, stand: 1 }); n.textContent = q.n; s.textContent = SV.ten === i ? 'Portée' : own ? 'Mettre' : fmt(q.p) + ' éclats'; if (SV.ten === i) b.className = 'eq'; b.disabled = !own && SV.sh < q.p; b.append(k, n, s); b.onclick = function () { if (!own) { SV.sh -= q.p; SV.own.push(i); S.on(); S.fanf(6); } SV.ten = i; save(); var r = retB; boutique(); retB = r; }; t.appendChild(b); }); }
function hud(f) { var m = Math.floor(G.dmax); if (hud.m !== m || f) { hud.m = m; $('dN').textContent = fmt(m); $('vB').style.transform = 'scaleX(' + ((G.p.x / VIL) % 1).toFixed(3) + ')'; } if (hud.e !== SV.sh || f) { hud.e = SV.sh; $('ecl').textContent = fmt(SV.sh); } if (hud.c !== G.combo || f) { hud.c = G.combo; $('combo').classList.toggle('on', G.mult > 1); if (G.mult > 1) $('cN').textContent = '×' + G.mult; } if (hud.v !== G.vil || f) { hud.v = G.vil; $('vN').textContent = 'Prochain phare : ' + (NOMS[G.vil] || 'n° ' + (G.vil + 1)); } }
function pause() { if (ST === 'jeu') { ST = 'pause'; ecran('pause'); tenir = false; } }
function clic(i, f) { $(i).addEventListener('click', function (e) { e.stopPropagation(); f(); }); }
clic('bJ', lance); clic('bR', lance); clic('bC', suite); clic('bM', menu); clic('pM', menu); clic('bP', pause); clic('pR', function () { ST = 'jeu'; ecran('jeu'); }); clic('bT', boutique); clic('bT2', boutique);
clic('bX', function () { if (retB === 'fin') { ecran('fin'); $('fE').textContent = 'Total ' + fmt(SV.sh); $('bC').disabled = SV.sh < 60; } else menu(); });
clic('bS', function () { SV.mute = SV.mute ? 0 : 1; S.on(); if (SG) SG.gain.value = SV.mute ? 0 : .5; $('bS').textContent = 'Son : ' + (SV.mute ? 'non' : 'oui'); save(); }); clic('bQ', function () { save(); location.href = '../launcher/?from=w3000'; });
addEventListener('pointerdown', function (e) { if (e.target.closest('button,.car')) return; S.on(); if (ST === 'jeu') appui(); else if (ST === 'menu' && document.body.className === 'menu') lance(); });
['pointerup', 'pointercancel', 'blur'].forEach(function (n) { addEventListener(n, function () { if (tenir) { tenir = false; if (ST === 'jeu' && G.h) lache(); } }); });
addEventListener('keydown', function (e) { if (e.repeat) return; if (e.code === 'Escape') { if (ST === 'jeu') pause(); else if (ST === 'pause') { ST = 'jeu'; ecran('jeu'); } return; } if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { if (document.body.className === 'bout') return; e.preventDefault(); S.on(); if (ST === 'jeu') appui(); else if (ST === 'menu' || (ST === 'fin' && Date.now() - FT > 500)) lance(); } });
addEventListener('keyup', function (e) { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { if (tenir) { tenir = false; if (ST === 'jeu' && G.h) lache(); } } });
addEventListener('contextmenu', function (e) { e.preventDefault(); }); document.addEventListener('visibilitychange', function () { if (document.hidden) { pause(); if (AC) AC.suspend(); } else if (AC) AC.resume(); });

/* ---------- dessin ---------- */
function X(x) { return (x - cam.x); } function Y(y) { return VH - (y - cam.y); }
function hx(a) { return [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)]; }
function mel(a, b, t) { var p = hx(a), q = hx(b); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(lerp(p[i], q[i], t)); }).join() + ')'; }
function pose(nom, b, x, y, s, v, sy, sx) { var q = D.spr(nom, b, v); if (x + q.w * s / 2 < -60 || x - q.w * s / 2 > VW + 60) return; c.save(); c.translate(x, y); c.scale(s * (sx || 1), s * (sy || 1)); c.drawImage(q.c, -q.w / 2, -(q.h - 32), q.w, q.h); c.restore(); }
// rangées du décor : [vitesse, hauteur, taille, écart, objets]
var RG = [
  [.3, 158, .36, 150, ['case1', 'dome', 'tour', 'grange', 'fusee', 'champ', 'eol', 'case1', 'serre', 'cact0', 'champ']],
  [.55, 92, .62, 300, ['grange', 'champ', 'case1', 'robot0', 'dome', 'champ', 'serre', 'fusee', 'tour', 'case1', 'champ', 'eol', 'robot2']],
  [1, 0, .92, 330, ['champ', 'cact0', 'robot1', 'rocher', 'cabine', 'cact1', 'champ', 'bidons', 'robot0', 'case1', 'champ', 'gens3', 'robot2']]
];
function eole(x, y, s, t) { c.save(); c.translate(x, y - 192 * s); c.scale(s, s); c.rotate(t); c.lineWidth = 3; c.strokeStyle = INK; c.fillStyle = '#fff1e2'; for (var i = 0; i < 6; i++) { c.rotate(1.047); c.beginPath(); c.moveTo(0, 0); c.lineTo(-7, -56); c.lineTo(11, -52); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
function etoile(x, y, r, col, a) { c.save(); c.translate(x, y); c.rotate(a || 0); c.beginPath(); for (var i = 0; i < 8; i++) { var q = i % 2 ? r * .2 : r, u = i * Math.PI / 4; c.lineTo(Math.cos(u) * q, Math.sin(u) * q); } c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }
function decor() {
  var f = Math.max(cam.x + VW * .4, 0) / VIL, b = Math.floor(f) % 5, n = (b + 1) % 5, m = clamp((f % 1 - .93) / .07, 0, 1), A = PAL[b], B = PAL[n], hz = Y(172), g = c.createLinearGradient(0, 0, 0, hz);
  g.addColorStop(0, mel(A.ciel[0], B.ciel[0], m)); g.addColorStop(.52, mel(A.ciel[1], B.ciel[1], m)); g.addColorStop(1, mel(A.ciel[2], B.ciel[2], m)); c.fillStyle = g; c.fillRect(0, 0, VW, Math.max(hz, 0) + 4);
  // étoiles du fond, arcs, étoile rose géante
  for (var i = 0; i < 46; i++) { var sx = ((i * 197.3 - cam.x * .015) % (VW + 40) + VW + 40) % (VW + 40) - 20, sy = (i * 83.7) % (hz * .75), r = i % 7 === 0 ? 7 : 1.6 + i % 3 * .6; c.globalAlpha = .55 + .45 * Math.sin(T * 2 + i); if (i % 7 === 0) etoile(sx, sy, r, '#fff'); else { c.fillStyle = '#fff'; c.fillRect(sx, sy, r, r); } }
  c.globalAlpha = .4; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(VW * .9, -60, VW * .34, 1.2, 2.7); c.stroke(); c.beginPath(); c.moveTo(-10, hz * .42); c.lineTo(VW * .75, hz * .66); c.stroke(); c.globalAlpha = 1;
  // la lune, posée au fond
  var lr = Math.min(VH * .27, 360), lx = VW * .24 - (cam.x * .004) % 60, ly = hz * .44 + (cam.y - BAS) * .1; c.save(); c.beginPath(); c.arc(lx, ly, lr, 0, 7); c.clip(); c.fillStyle = mel(A.lune, B.lune, m); c.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); c.fillStyle = mel(A.luneO, B.luneO, m);
  [[-.35, -.45, .2], [.12, -.3, .27], [-.5, .1, .24], [-.05, .28, .17], [.42, .12, .12], [.35, -.62, .1], [-.25, .62, .16], [.2, .6, .09], [-.72, -.25, .09]].forEach(function (q, i) { c.globalAlpha = .75; c.beginPath(); c.ellipse(lx + q[0] * lr, ly + q[1] * lr, q[2] * lr, q[2] * lr * .8, i, 0, 7); c.fill(); c.globalAlpha = .9; c.lineWidth = 2.5; c.strokeStyle = mel(A.ciel[1], B.ciel[1], m); c.beginPath(); c.ellipse(lx + q[0] * lr, ly + q[1] * lr, q[2] * lr, q[2] * lr * .8, i, 2.6, 5.6); c.stroke(); });
  var gl = c.createLinearGradient(lx - lr, ly + lr * .4, lx + lr * .7, ly - lr * .5); gl.addColorStop(0, mel(A.ciel[1], B.ciel[1], m)); gl.addColorStop(.55, 'rgba(255,255,255,0)'); c.globalAlpha = .9; c.fillStyle = gl; c.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); c.restore(); c.globalAlpha = 1;
  var es = VW * .83, ey = hz * .3; c.globalAlpha = .35 + .1 * Math.sin(T * 2); var hg = c.createRadialGradient(es, ey, 4, es, ey, 95); hg.addColorStop(0, '#ffb3c4'); hg.addColorStop(1, 'rgba(255,120,150,0)'); c.fillStyle = hg; c.fillRect(es - 100, ey - 100, 200, 200); c.globalAlpha = 1; c.globalAlpha = .6; etoile(es, ey, 50, '#ffd0da', .78); etoile(es, ey, 22, '#fff', 0); c.globalAlpha = 1;
  // étoile filante
  var ft = (T % 7) / 1.1; if (ft < 1) { c.strokeStyle = 'rgba(255,255,255,' + (1 - ft) + ')'; c.lineWidth = 4; c.beginPath(); c.moveTo(VW * (1 - ft * .6), hz * (.1 + ft * .3)); c.lineTo(VW * (1 - ft * .6) + 130, hz * (.1 + ft * .3) - 50); c.stroke(); }
  // montagnes et usines au loin
  c.fillStyle = mel(A.loin, B.loin, m); c.strokeStyle = INK; c.lineWidth = 2.5; var o = cam.x * .12, st = Math.floor(o / 170) - 1; c.beginPath(); c.moveTo(-20, hz + 6); for (i = st; i < st + VW / 170 + 4; i++) { var ax = i * 170 - o, h = 18 + Math.abs(Math.sin(i * 12.9)) * 52; c.lineTo(ax, hz - h * .4); c.lineTo(ax + 40, hz - h); c.lineTo(ax + 84, hz - h * .92); c.lineTo(ax + 112, hz - h * .3); if (i % 3 === 0) { c.lineTo(ax + 118, hz - 74); c.lineTo(ax + 130, hz - 74); c.lineTo(ax + 134, hz - 16); } } c.lineTo(VW + 30, hz + 6); c.fill(); c.stroke();
  // sol
  g = c.createLinearGradient(0, hz, 0, VH); g.addColorStop(0, mel(A.clair, B.clair, m)); g.addColorStop(.5, mel(A.sable, B.sable, m)); g.addColorStop(1, mel(A.sable, B.sable, m)); c.fillStyle = g; c.fillRect(0, hz, VW, VH - hz + 2); c.beginPath(); c.moveTo(0, hz); c.lineTo(VW, hz); c.stroke();
  // grandes ombres bleues et petits traits d'encre qui défilent avec la profondeur
  c.fillStyle = mel(A.omb, B.omb, m); for (i = 0; i < 26; i++) { var u = ((i * 37) % 26) / 26, y = Y(150 - u * u * (150 - BAS)), v = lerp(.32, 1.25, u), wd = 90 + (i * 61) % 170, x = ((i * 331 - cam.x * v) % (VW + 700) + VW + 700) % (VW + 700) - 350; if (i % 3 === 0) { c.globalAlpha = .28; c.beginPath(); c.ellipse(x, y, wd * (.4 + u), 4 + u * 12, 0, 0, 7); c.fill(); } c.globalAlpha = .7; c.lineWidth = 1.4 + u * 1.4; c.beginPath(); c.moveTo(x + 60, y + 5); c.lineTo(x + 60 + 10 + u * 26, y + 3); c.moveTo(x - 80, y - 6); c.lineTo(x - 80 + 8 + u * 12, y - 7); c.stroke(); } c.globalAlpha = 1;
  RG.forEach(function (R, ri) {
    var o = cam.x * R[0], k0 = Math.floor((o - 260) / R[3]), k1 = Math.ceil((o + VW + 260) / R[3]), sy = Y(R[1]);
    for (var k = k0; k <= k1; k++) {
      var z = D.rnd(k * 7919 + ri * 104729 + 5), q = z(), x = k * R[3] + z() * R[3] * .4 - o, mx = (k * R[3] - o - VW * .3) + cam.x + VW * .3, bi = ((Math.floor(Math.max(mx, 0) / VIL) % 5) + 5) % 5, nm = R[4][q * R[4].length | 0], yy = sy + z() * 26 * R[2];
      if (ri === 2 && (Math.abs(mx) < 260 || Math.abs((mx / VIL) - Math.round(mx / VIL)) * VIL < 300)) continue;
      var rob = nm.indexOf('robot') === 0, bob = rob ? Math.abs(Math.sin(T * 3 + k)) * 5 : 0, dx = rob ? Math.sin(T * .5 + k) * 40 : 0;
      pose(nm, bi, x + dx, yy - bob, R[2], nm === 'champ' ? Math.abs(k) % 3 : 0);
      if (nm === 'eol') eole(x, yy, R[2], T * 1.2 + k);
      if (nm === 'robot0') for (var i = 0; i < 3; i++) { var u = (T * .5 + i / 3 + k * .3) % 1; c.globalAlpha = .7 * (1 - u); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + dx + (41 + u * 26) * R[2], yy - (140 + u * 70) * R[2], (5 + u * 14) * R[2], 0, 7); c.fill(); c.globalAlpha = 1; }
      if (z() < .55) { var gx = ((T * 14 * (k % 2 ? 1 : -1) + z() * 260) % 260 + 260) % 260 - 130, gn = 'gens' + (z() * 5 | 0); pose(gn, bi, x + gx * R[2], yy + 14 * R[2] - Math.abs(Math.sin(T * 5 + k)) * 3 * R[2], R[2] * .95, 0, 1, k % 2 ? 1 : -1); }
    }
  });
}
// premier plan : passe devant, plus vite que le reste
var DV = [[1.22, -92, 1.02, 430, ['cact0', 'rocher', 'gens0', 'champ', 'cact1', 'gens3', 'bidons', 'gens2', 'robot1']], [1.5, -205, 1.3, 520, ['cact1', 'rocher', 'champ', 'gens1', 'cact0', 'robot2', 'gens4']]];
function devant() {
  DV.forEach(function (R, ri) { if (R[1] < BAS - 40) return; var o = cam.x * R[0]; for (var k = Math.floor((o - 300) / R[3]); k <= Math.ceil((o + VW + 300) / R[3]); k++) { var z = D.rnd(k * 6271 + ri * 7307 + 11), nm = R[4][z() * R[4].length | 0], x = k * R[3] + z() * 160 - o, bi = Math.floor(Math.max(cam.x + VW * .4, 0) / VIL) % 5; if (ST === 'menu' && ri === 0 && x > X(-260) && x < X(140)) continue; pose(nm, bi, x, Y(R[1]) + z() * 20, R[2], nm === 'champ' ? Math.abs(k) % 3 : 0); } });
}
function nuit() {
  var x = X(G.nx) + 10; if (x < -260) return; var L = [[70, '#4b1f8a', .45], [34, '#2f1266', .75], [0, '#160a38', 1]];
  L.forEach(function (l, j) { c.globalAlpha = l[2]; c.fillStyle = l[1]; c.beginPath(); c.moveTo(-60, -10); for (var y = -10; y <= VH + 30; y += 30) { var w = Math.sin(y * .018 + T * 2.4 + j) * 26 + Math.sin(y * .047 - T * 3.6 + j * 2) * 16 + (Math.sin(y * .011 + T * 1.3) > .55 ? 46 : 0); c.lineTo(x + l[0] + w, y); } c.lineTo(-60, VH + 30); c.fill(); }); c.globalAlpha = 1;
  for (var i = 0; i < 7; i++) { var ex = x - 50 - (i * 71) % 150, ey = VH * (.12 + i * .13), cl = Math.sin(T * 1.7 + i * 2.1) > .93 ? .1 : 1, s = 1 + (i % 3) * .35; if (ex < -40) continue; c.save(); c.translate(ex + Math.sin(T + i) * 8, ey + Math.cos(T * 1.3 + i) * 12); c.scale(s, s * cl); [-15, 15].forEach(function (q, n) { c.fillStyle = i % 2 ? '#ffd166' : '#ff5d7d'; c.beginPath(); c.moveTo(q - 11, n ? 3 : -6); c.quadraticCurveTo(q, 14, q + 11, n ? -6 : 3); c.quadraticCurveTo(q, -6, q - 11, n ? 3 : -6); c.fill(); c.fillStyle = '#160a38'; c.beginPath(); c.arc(q + 3, 3, 3, 0, 7); c.fill(); }); c.restore(); }
}
function dessine() {
  c.setTransform(DPR * Z, 0, 0, DPR * Z, 0, 0); if (cam.s > .02) c.translate((Math.random() - .5) * 26 * cam.s, (Math.random() - .5) * 26 * cam.s);
  decor(); var p = G.p, i, b, TT = TEN[SV.ten], sy0 = Y(0);
  // phares
  for (i = Math.max(1, Math.floor(cam.x / VIL)); i <= (cam.x + VW + 400) / VIL + 1; i++) { var px = X(i * VIL); if (px < -500 || px > VW + 700) continue; var al = i <= G.vil; if (al) { c.globalAlpha = .4; c.fillStyle = '#fff3b0'; var ra = Math.sin(T * 1.2) * .22; [0, Math.PI].forEach(function (q) { c.save(); c.translate(px, sy0 - 366); c.rotate(q + ra); c.beginPath(); c.moveTo(0, -8); c.lineTo(620, -110); c.lineTo(620, 110); c.lineTo(0, 8); c.fill(); c.restore(); }); c.globalAlpha = 1; } pose('phare', (i - 1) % 5, px, sy0 + 6, 1); if (al) { var gg = c.createRadialGradient(px, sy0 - 366, 4, px, sy0 - 366, 80); gg.addColorStop(0, '#fffbe0'); gg.addColorStop(.35, 'rgba(255,214,102,.9)'); gg.addColorStop(1, 'rgba(255,214,102,0)'); c.fillStyle = gg; c.fillRect(px - 80, sy0 - 446, 160, 160); }
    c.font = '400 26px RG'; c.textAlign = 'center'; var nm = NOMS[i - 1] || 'Phare ' + i, tw = c.measureText(nm).width + 30; c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(px - 130, sy0 + 6); c.lineTo(px - 130, sy0 - 70); c.stroke(); c.lineWidth = 3; c.fillStyle = '#fff1e2'; c.beginPath(); c.rect(px - 130 - tw / 2, sy0 - 112, tw, 44); c.fill(); c.stroke(); c.fillStyle = INK; c.fillText(nm, px - 130, sy0 - 81); }
  // drapeau du record
  if (SV.best > 100) { var rx = X(SV.best * 10); if (rx > -80 && rx < VW + 80) { c.lineWidth = 5; c.strokeStyle = INK; c.beginPath(); c.moveTo(rx, sy0); c.lineTo(rx, sy0 - 190); c.stroke(); c.fillStyle = '#ff5d7d'; c.lineWidth = 3; c.beginPath(); c.moveTo(rx, sy0 - 190); c.quadraticCurveTo(rx + 40, sy0 - 206 + Math.sin(T * 6) * 7, rx + 96, sy0 - 184); c.lineTo(rx + 92, sy0 - 146); c.quadraticCurveTo(rx + 40, sy0 - 164 + Math.sin(T * 6) * 7, rx, sy0 - 146); c.closePath(); c.fill(); c.stroke(); c.font = '400 20px RG'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('RECORD', rx + 47, sy0 - 164); } }
  G.ten.forEach(function (t) { pose('tente' + t.v, Math.floor(Math.max(t.x, 0) / VIL) % 5, X(t.x), sy0 + 4, 1, 0, 1 - t.sq * .28 * Math.cos(t.sq * 9), 1 + t.sq * .1); });
  // cible visée
  var ci = ST === 'jeu' && !G.h && G.turbo <= 0 ? cible() : null;
  G.st.forEach(function (s) { var x = X(s.x), y = Y(s.y); if (x < -120 || x > VW + 120) return; var on = s === G.h || s === ci, pu = 1 + Math.sin(T * 5 + s.x) * .06 + (s === G.h ? .15 : 0);
    if (on) { c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.setLineDash([12, 9]); c.lineDashOffset = -T * 40; c.beginPath(); c.arc(x, y, 58, 0, 7); c.stroke(); c.setLineDash([]); }
    c.globalAlpha = on ? .55 : .32; var q = c.createRadialGradient(x, y, 3, x, y, 74); q.addColorStop(0, '#ffc4d0'); q.addColorStop(1, 'rgba(255,140,170,0)'); c.fillStyle = q; c.fillRect(x - 74, y - 74, 148, 148); c.globalAlpha = 1;
    if (s.ty === 0) { etoile(x, y, 50 * pu, INK, .785); etoile(x, y, 42 * pu, '#ffd9e0', .785); etoile(x, y, 38 * pu, INK, 0); etoile(x, y, 30 * pu, '#fff', 0); c.beginPath(); c.arc(x, y, 9, 0, 7); c.fillStyle = '#fff'; c.fill(); }
    else pose(s.ty === 1 ? 'sat' : 'tele', Math.floor(Math.max(s.x, 0) / VIL) % 5, x, y + 45, pu, 0); });
  G.ec.forEach(function (e, i) { var x = X(e.x), y = Y(e.y) + Math.sin(T * 4 + e.x * .02) * 5; if (x < -30 || x > VW + 30) return; var w = Math.abs(Math.cos(T * 2.6 + e.x * .01)) * 9 + 4; c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x + w, y - 4); c.lineTo(x + w * .7, y + 13); c.lineTo(x - w * .7, y + 13); c.lineTo(x - w, y - 4); c.closePath(); c.fillStyle = '#ffd166'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#fff6d0'; c.beginPath(); c.moveTo(x, y - 13); c.lineTo(x - w * .6, y - 3); c.lineTo(x - w * .2, y + 8); c.fill(); });
  G.ob.forEach(function (o) { var y = Y(o.y), bi = Math.floor(Math.max(o.x, 0) / VIL) % 5; if (o.ty === 'barque') { y -= Math.sin(T * 2 + o.ph) * 10; c.globalAlpha = .35; c.fillStyle = PAL[bi].omb; c.beginPath(); c.ellipse(X(o.x) + 30, sy0 + 4, 80, 9, 0, 0, 7); c.fill(); c.globalAlpha = 1; pose('barque', bi, X(o.x), y + 40 + o.sq * 14, 1, 0, 1 - o.sq * .15); } else { flamme(X(o.x), y + 34, 0, .8); pose('turbo', bi, X(o.x), y + 40 + Math.sin(T * 4) * 8, 1.05); } });
  if (ST === 'menu') { pose('robot0', 0, X(-105), sy0 + 8, 1.05); }
  devant();
  // traînée
  if (ST === 'jeu' || ST === 'mort') { for (i = 1; i < TR.length; i++) { var a = TR[i - 1], z = TR[i], u = i / TR.length; c.globalAlpha = u * (G.mult > 1 || G.turbo > 0 ? .85 : .4); c.strokeStyle = G.turbo > 0 ? '#ffb347' : TT.t; c.lineWidth = u * (12 + G.mult * 3); c.lineCap = 'round'; c.beginPath(); c.moveTo(X(a.x), Y(a.y)); c.lineTo(X(z.x), Y(z.y)); c.stroke(); } c.globalAlpha = 1; }
  // ombre au sol
  c.globalAlpha = clamp(.55 - p.y / 1400, .12, .5); c.fillStyle = PAL[bio()].omb; c.beginPath(); c.ellipse(X(p.x) + 8 + p.y * .06, sy0 + 5, clamp(46 - p.y * .03, 18, 46), 8, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  var ax = X(p.x), ay = Y(p.y);
  if (G.h) { var hx0 = X(G.h.x), hy0 = Y(G.h.y), ux = hx0 - ax, uy = hy0 - ay, ul = Math.hypot(ux, uy) || 1, mx = ax + ux / ul * 78, my = ay + uy / ul * 78; var orr = zone() === 2; if (orr) { c.globalAlpha = .5; c.lineWidth = 22; c.strokeStyle = '#ffd166'; c.beginPath(); c.moveTo(mx, my); c.lineTo(hx0, hy0); c.stroke(); c.globalAlpha = 1; } [[orr ? 13 : 9, INK], [orr ? 7.5 : 4.5, orr ? '#ffe27a' : TT.c]].forEach(function (q) { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.lineCap = 'round'; c.beginPath(); c.moveTo(mx, my); for (var i = 1; i <= 10; i++) { var u = i / 10, w = Math.sin(u * 14 + T * 26) * 5 * Math.sin(u * 3.14); c.lineTo(lerp(mx, hx0, u) - uy / ul * w, lerp(my, hy0, u) + ux / ul * w); } c.stroke(); }); }
  if (!(ST === 'mort' && G.mort === 'nuit' && G.tm > .25) && !(G.inv > 0 && G.turbo <= 0 && ST === 'jeu' && Math.sin(T * 40) > .3)) { c.save(); c.translate(ax, ay); if (G.turbo > 0) { c.rotate(1.45); flamme(0, 34, 0, 1.6); pose('turbo', bio(), 0, 44, 1.05); c.rotate(-1.45); c.translate(-6, -48); c.rotate(1.2); } else c.rotate(p.a); c.scale(1.14, 1.14); D.astro(c, TT, { t: ST === 'menu' ? 0 : T, acc: !!G.h, stand: ST === 'menu', fel: G.fel }); c.restore(); }
  PT.forEach(function (q) { var u = 1 - q.t / q.d; c.globalAlpha = u; c.fillStyle = q.c; c.beginPath(); c.arc(X(q.x), Y(q.y), q.r * u, 0, 7); c.fill(); }); c.globalAlpha = 1;
  if (ST !== 'menu') nuit();
  // danger : bord gauche qui bat quand la nuit arrive
  if (ST === 'jeu') { var ec = p.x - G.nx, dg = clamp(1 - (ec - 200) / 500, 0, 1); if (dg > 0) { var g = c.createLinearGradient(0, 0, VW * .35, 0); g.addColorStop(0, 'rgba(90,20,150,' + dg * (.5 + .2 * Math.sin(T * 9)) + ')'); g.addColorStop(1, 'rgba(90,20,150,0)'); c.fillStyle = g; c.fillRect(0, 0, VW * .35, VH); } if (Math.hypot(p.vx, p.vy) > 800) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (i = 0; i < 9; i++) { var lx = VW - ((T * 2600 + i * 377) % (VW + 300)), ly = (i * 131 + Math.floor((T * 2600 + i * 377) / (VW + 300)) * 57) % VH; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + 120, ly); c.stroke(); } } }
  if (G.eclair > 0) { c.fillStyle = 'rgba(255,240,180,' + G.eclair * .8 + ')'; c.fillRect(-20, -20, VW + 40, VH + 40); }
}
function flamme(x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); var f = 40 + Math.sin(T * 50) * 12; [['#ff5d3a', 15, f * 1.3], ['#ffd166', 9, f * .85], ['#fff', 4, f * .5]].forEach(function (q) { c.fillStyle = q[0]; c.beginPath(); c.moveTo(-q[1] * s, 0); c.quadraticCurveTo(-q[1] * s, q[2] * .5 * s, 0, q[2] * s); c.quadraticCurveTo(q[1] * s, q[2] * .5 * s, q[1] * s, 0); c.fill(); }); c.restore(); }

/* ---------- boucle ---------- */
var der = 0, acc = 0, FT = 0;
function avance(dt) {
  T += dt; cam.s = Math.max(0, cam.s - dt * 3); if (G.eclair > 0) G.eclair -= dt * 1.8; var p = G.p;
  if (ST === 'jeu') {
    var ral = 1;   // tutoriel : le temps ralentit au bon moment
    if (G.tut === 0 && p.x > 90 && cible()) { G.tut = 1; aide('Maintiens ton doigt appuyé'); }
    if (G.tut === 1) ral = .06; if (G.tut === 2 && G.h && zone() === 2) ral = .07; if (G.tut === 3 && G.p.x > 1600) { G.tut = 9; aide(''); G.t = 0; G.nx = p.x - 1100; cri('LA NUIT ARRIVE !'); }
    G.ral += (ral - G.ral) * Math.min(1, dt * 12); acc += dt * G.ral; var n = 0; while (acc > 1 / 120 && n++ < 12 && ST === 'jeu') { pas(1 / 120); acc -= 1 / 120; } if (n > 12) acc = 0; genere(); TR.push({ x: p.x, y: p.y }); if (TR.length > 22) TR.shift(); hud();
  } else if (ST === 'mort') { G.tm += dt; if (G.mort === 'sol') { p.vy -= 900 * dt; p.y += p.vy * dt; p.x += p.vx * dt * .5; p.a += dt * 8; if (p.y < 34) { p.y = 34; p.vy = Math.abs(p.vy) * .35; p.vx *= .5; } } else { p.x -= 160 * dt; p.a -= dt * 6; } G.nx += 620 * dt * (G.mort === 'nuit' ? 1 : .6); if (G.tm > 1) { FT = Date.now(); montre(); } }
  if (ST === 'jeu' || ST === 'mort') { var tx = p.x - VW * GX + clamp(p.vx * .08, 0, 90), ty = Math.max(BAS, p.y - (VH + BAS) * .9 - BAS * 0 + 0); ty = p.y > BAS + VH * .8 ? p.y - VH * .8 : BAS; cam.x += (tx - cam.x) * Math.min(1, dt * 9); cam.y += (ty - cam.y) * Math.min(1, dt * 6); }
  for (var i = PT.length; i--;) { var q = PT[i]; q.t += dt; if (q.t > q.d) { PT.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
}
function boucle(t) { requestAnimationFrame(boucle); var dt = Math.min(.05, (t - der) / 1000 || 0); der = t; try { if (ST !== 'pause') avance(dt); if (document.body.className !== 'bout') dessine(); S.mus(); } catch (e) { if (!boucle.e) { boucle.e = 1; console.error(e); } } }
menu(); window.W3 = { S: S, get G() { return G; }, get st() { return ST; }, set st(v) { ST = v; }, SV: SV, cam: cam, avance: avance, dessine: dessine, lance: lance, menu: menu, cible: cible, tenir: function (v) { if (v) return appui(); if (tenir && G.h) lache(); tenir = false; }, zone: zone, meurt: meurt, montre: montre };
if (!TEST) requestAnimationFrame(boucle); else document.fonts.load('20px RG').then(function () { dessine(); W3.pret = 1; });
})();
