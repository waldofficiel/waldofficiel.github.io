// ===================== MONSTRO-MISTRO : MUSIQUES ET SONS (synthé maison, 100 % original) =====================
var SND = (function () {
  var ac = null, master, mus = null, cur = '', vol = .5, muted = false, nextT = 0, step = 0, timer = null;
  function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = vol; master.connect(ac.destination); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function note(f, t, d, type, v, dest) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .05); }
  function noise(t, d, v) { var n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(master); s.start(t); }
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  // ---- cri de chaque monstro : fabriqué à partir de son numéro, de sa taille et de son type ----
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return (s & 0xffff) / 65535; }; }
  var VOW = [[800, 1200], [400, 2000], [300, 2300], [500, 900], [350, 800]];
  function cry(id, t0) {
    var sp = (typeof SP !== 'undefined' && SP[id]) || null, r = rnd(id * 7919 + 13), tot = sp ? sp[2].reduce(function (a, b) { return a + b; }, 0) : 400;
    var ty = sp ? sp[1][0] : 'normal', legend = id >= 56 && id <= 60 || id === 75;
    var base = legend ? 110 + r() * 60 : Math.max(140, 900 - tot * 1.2 + r() * 220), n = legend ? 3 : 1 + Math.floor(r() * 3), t = t0;
    if (id === 65) base = 900; if (id === 9 || id === 7 || id === 8) base = 520 + (9 - id) * 90; // Chacha : miaou
    var out = ac.createGain(); out.gain.value = .9; out.connect(master);
    if (legend) { var dl = ac.createDelay(1), fb = ac.createGain(); dl.delayTime.value = .19; fb.gain.value = .42; out.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(master); }
    for (var k = 0; k < n; k++) {
      var d = (legend ? .5 : .14 + r() * .22) * (k === n - 1 ? 1.5 : 1), f0 = base * (1 + (r() - .5) * .3), shape = Math.floor(r() * 4);
      var o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter(), bp2 = ac.createBiquadFilter(), mix = ac.createGain();
      o1.type = r() < .5 ? 'sawtooth' : 'square'; o2.type = 'sawtooth'; o2.detune.value = 8 + r() * 14;
      var vw = VOW[(id + k) % VOW.length]; if (id >= 7 && id <= 9) vw = k ? VOW[3] : VOW[2];
      bp.type = 'bandpass'; bp.frequency.value = vw[0] * (base / 400 > 1.3 ? 1.4 : 1); bp.Q.value = 5; bp2.type = 'bandpass'; bp2.frequency.value = vw[1]; bp2.Q.value = 7;
      [o1, o2].forEach(function (o) { var fr = o.frequency; fr.setValueAtTime(f0, t);
        if (shape === 0) { fr.exponentialRampToValueAtTime(f0 * 1.6, t + d * .35); fr.exponentialRampToValueAtTime(f0 * .7, t + d); }
        else if (shape === 1) { fr.exponentialRampToValueAtTime(f0 * .55, t + d); }
        else if (shape === 2) { fr.exponentialRampToValueAtTime(f0 * 1.9, t + d); }
        else { fr.setValueAtTime(f0, t); fr.exponentialRampToValueAtTime(f0 * 1.25, t + d * .2); fr.exponentialRampToValueAtTime(f0 * 1.05, t + d * .5); fr.exponentialRampToValueAtTime(f0 * .8, t + d); } });
      var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = ty === 'spectre' || ty === 'psy' ? 9 : 5 + r() * 18; lg.gain.value = f0 * (ty === 'spectre' || ty === 'psy' || legend ? .06 : .02); lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
      o1.connect(mix); o2.connect(mix); mix.connect(bp); mix.connect(bp2); var dry = ac.createGain(); dry.gain.value = .25; mix.connect(dry); dry.connect(g); bp.connect(g); bp2.connect(g);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(legend ? .16 : .12, t + .02); g.gain.setValueAtTime(legend ? .14 : .1, t + d * .7); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      g.connect(out); [o1, o2, lfo].forEach(function (o) { o.start(t); o.stop(t + d + .05); });
      if ('roche sol dragon tenebres combat acier'.indexOf(ty) >= 0 || legend) { var nn = ac.sampleRate * d | 0, bf = ac.createBuffer(1, nn, ac.sampleRate), ar = bf.getChannelData(0); for (var i = 0; i < nn; i++) ar[i] = (Math.random() * 2 - 1) * (1 - i / nn); var sn = ac.createBufferSource(), ng = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = legend ? 700 : 1400; sn.buffer = bf; ng.gain.value = legend ? .22 : .08; sn.connect(lp); lp.connect(ng); ng.connect(out); sn.start(t); }
      t += d + .03 + r() * .05;
    }
  }
  // morceaux : [tempo, mélodie, basse, batterie] — notes MIDI, 0 = silence, une case = une croche
  var S = {
    title: [132, '72 0 76 79 84 0 83 79 81 0 79 76 77 76 74 0 72 0 76 79 84 0 86 84 83 0 81 79 77 79 81 0', '48 48 55 55 53 53 55 55 48 48 55 55 50 50 55 55', 'k h s h k h s h'],
    town: [112, '67 0 72 74 76 0 74 72 69 0 72 0 74 0 0 0 67 0 72 74 76 0 79 77 76 74 72 0 72 0 0 0', '48 55 52 55 45 52 48 52 41 48 45 48 43 50 47 50', 'k 0 h 0 s 0 h 0'],
    town2: [100, '76 0 74 72 74 0 67 0 69 72 74 0 76 0 0 0 79 0 76 74 72 0 69 72 74 0 72 0 0 0 0 0', '45 52 48 52 41 48 45 48 43 50 47 50 48 55 52 55', 'k 0 h 0 s 0 h h'],
    town3: [96, '69 0 72 0 76 0 75 76 72 0 69 0 71 0 0 0 69 0 72 0 76 0 79 77 76 0 72 0 69 0 0 0', '45 45 52 52 44 44 52 52 41 41 48 48 40 40 47 47', 'k 0 0 h s 0 h 0'],
    route: [138, '72 74 76 0 79 0 76 74 72 0 69 0 72 0 0 0 74 76 77 0 81 0 79 77 76 74 72 74 76 0 0 0', '48 48 55 55 53 53 48 48 50 50 57 57 55 55 50 50', 'k h s h k k s h'],
    gym: [150, '64 0 64 67 0 69 70 0 69 67 64 0 62 64 0 0 64 0 64 67 0 69 72 71 70 69 67 0 64 0 0 0', '40 40 52 40 43 43 55 43 45 45 57 45 43 43 55 43', 'k h s h k h s s'],
    cave: [84, '57 0 0 60 0 0 59 0 55 0 0 0 0 0 0 0 57 0 0 60 0 0 63 0 62 0 0 0 0 0 0 0', '33 33 33 33 31 31 31 31 29 29 29 29 28 28 28 28', 'k 0 0 0 0 0 h 0'],
    nox: [92, '62 0 65 0 68 0 67 0 63 0 62 0 0 0 0 0 62 0 65 0 70 0 68 67 65 0 63 0 62 0 0 0', '38 38 38 38 37 37 37 37 35 35 35 35 37 37 37 37', 'k 0 h 0 s 0 h k'],
    tower: [108, '74 0 77 0 81 0 80 0 77 0 74 0 73 0 0 0 74 0 77 0 82 0 81 80 77 0 74 0 73 0 0 0', '38 50 38 50 41 53 41 53 37 49 37 49 40 52 40 52', 'k h s h k h s h'],
    battle: [172, '76 0 76 79 0 76 74 72 74 0 74 77 0 74 72 71 72 0 72 76 0 79 81 83 84 0 83 81 79 77 76 74', '45 45 57 45 45 45 57 45 43 43 55 43 43 43 55 43 41 41 53 41 41 41 53 41 43 43 55 43 44 44 56 44', 'k h s h k k s h'],
    boss: [180, '69 72 76 0 75 76 72 0 69 72 77 0 76 77 74 0 69 72 76 0 81 0 79 77 76 0 74 72 71 0 68 0', '33 33 45 33 33 33 45 33 34 34 46 34 32 32 44 32', 'k h s h k k s s'],
    legend: [150, '62 0 65 69 0 74 0 72 70 0 69 0 65 0 0 0 62 0 65 69 0 77 0 76 74 0 73 0 74 0 0 0', '26 26 38 26 26 26 38 26 22 22 34 22 25 25 37 25', 'k 0 s h k k s s'],
    victory: [140, '72 76 79 84 0 0 79 84 0 0 0 0 0 0 0 0', '48 55 48 55 53 55 48 0', 'k h s h k h s h'],
    evolve: [96, '60 63 67 72 75 72 67 63 61 65 68 73 77 73 68 65 63 67 70 75 79 75 70 67 65 68 72 77 80 77 72 68', '36 36 37 37 39 39 41 41', 'k 0 0 h k 0 h h', 1],
    evodone: [150, '72 0 76 0 79 0 84 0 83 84 86 0 88 0 0 0 84 0 88 0 91 0 96 0 0 0 0 0 0 0 0 0', '48 55 53 55 48 55 48 48', 'k h s h k h s s', 1, 32],
    catch: [150, '79 0 79 0 79 0 76 79 84 0 0 0 0 0 0 0', '48 55 53 55 48 48 48 48', 'k h s h k k s 0', 1, 16],
    shop: [118, '76 79 81 0 79 76 74 0 72 74 76 0 74 72 69 0 76 79 81 0 84 83 81 79 76 0 74 0 72 0 0 0', '48 52 55 52 53 57 60 57 50 53 57 53 55 59 62 59', 'k 0 h s 0 h s h', 1],
    sanct: [72, '74 0 0 0 81 0 0 0 79 0 77 0 76 0 0 0 74 0 0 0 82 0 0 0 81 0 79 0 77 0 0 0', '38 38 38 38 34 34 34 34 36 36 36 36 33 33 33 33', '0 0 0 0 h 0 0 0', 1],
    credits: [104, '72 0 76 79 84 0 83 0 81 0 79 0 77 0 76 0 77 0 81 84 86 0 84 0 83 0 81 0 79 0 0 0', '48 55 52 55 53 57 60 57 50 57 53 57 55 59 62 59', 'k 0 h 0 s 0 h 0']
  };
  S.jungle = [126, '74 0 77 79 0 81 79 77 74 0 72 74 0 0 0 0 74 0 77 79 0 84 83 81 79 0 77 0 79 0 0 0', '38 38 45 45 43 43 38 38 41 41 48 48 43 43 50 50', 'k h s h k k s h', 1];
  S.desert = [96, '64 0 65 68 0 69 0 68 65 0 64 0 0 0 61 0 64 0 65 68 0 71 0 69 68 0 65 0 64 0 0 0', '40 40 40 47 45 45 45 52 44 44 44 51 40 40 47 47', 'k 0 h 0 s 0 h h', 1];
  S.rival = [164, '71 0 74 76 0 74 71 0 69 71 74 0 76 79 76 74 71 0 74 76 0 79 81 0 83 0 81 79 76 0 74 0', '35 35 47 35 38 38 50 38 40 40 52 40 42 42 54 42', 'k h s h k k s h', 1];
  S.center = [104, '79 0 76 0 72 0 76 79 84 0 79 0 76 0 0 0 81 0 77 0 74 0 77 81 86 0 84 0 83 0 0 0', '48 55 52 55 53 57 60 57 50 57 53 57 55 59 62 59', 'k 0 h 0 s 0 h 0', 1];
  S.lab = [100, '72 0 74 76 0 79 0 76 74 0 72 0 69 0 0 0 72 0 74 76 0 79 81 79 76 0 74 0 72 0 0 0', '48 52 55 52 45 48 52 48 41 45 48 45 43 47 50 47', 'k 0 h 0 s 0 h 0', 1];
  function tick() {
    if (!ac || !mus) return;
    var sp = 60 / mus[0] / 2;
    while (nextT < ac.currentTime + .15) {
      var mel = mus[1].split(' '), bas = mus[2].split(' '), dr = mus[3].split(' ');
      var m = +mel[step % mel.length], b = +bas[Math.floor(step / 2) % bas.length], d = dr[step % dr.length];
      if (m) { note(hz(m), nextT, sp * 1.6, 'square', .045); note(hz(m + 12), nextT, sp * .8, 'triangle', .015); note(hz(m) * 1.004, nextT, sp * 1.4, 'sawtooth', .012); }
      if (mus[4] !== 0 && b && step % 2 === 1) { var ar = [0, 4, 7, 12][(step >> 1) % 4]; note(hz(b + 24 + ar), nextT, sp * .7, 'triangle', .022); }
      if (b && step % 8 === 0) { [0, 4, 7].forEach(function (iv) { note(hz(b + 12 + iv), nextT, sp * 7, 'sine', .018); }); }
      if (step % 2 === 0 && b) note(hz(b), nextT, sp * 1.8, 'triangle', .11);
      if (d === 'k') note(70, nextT, .12, 'sine', .25); else if (d === 's') noise(nextT, .08, .06); else if (d === 'h') noise(nextT, .03, .025);
      nextT += sp; step++;
      if ((cur === 'victory' && step >= 16) || (mus[5] && step >= mus[5])) { mus = null; return; }
    }
  }
  function music(name) {
    if (name === cur) return; cur = name; ctx(); if (!ac) return;
    mus = S[name] || null; step = 0; nextT = ac.currentTime + .05;
    if (!timer) timer = setInterval(tick, 40);
  }

  // moteur des sons d'attaque
  function hsh(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function bandNoise(t, d, v, f0, f1, q, type) { var n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = type || 'bandpass'; f.Q.value = q || 1.2; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.03, d * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(mvOut()); s.start(t); s.stop(t + d + .02); }
  function sweep(t, d, v, f0, f1, type, lfoF, lfoA) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    if (lfoF) { var l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = lfoF; lg.gain.value = lfoA; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .02); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(mvOut()); o.start(t); o.stop(t + d + .02); }
  var MVB = null; function mvOut() { if (!MVB) { MVB = ac.createGain(); MVB.gain.value = 2.6; var cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 4; MVB.connect(cp); cp.connect(master); } return MVB; }
  function MV_SND(id, t, ph, eff) {
    var M = (typeof MOVES !== 'undefined' && MOVES[id]) || ['', 'normal', 'P', 40], ty = M[1], cat = M[2], pw = M[3] || 40, H = hsh(String(id)), r = rnd(H % 2147483646 + 1);
    var P = .75 + r() * .6, D = .8 + r() * .5, n = 1 + (H % 3), big = Math.min(1.6, .7 + pw / 110), V = .9;
    if (ph === 1) { // impact : coup + couleur du type
      V = eff > 1 ? 1.25 : eff < 1 && eff > 0 ? .7 : 1;
      if (cat !== 'X') { bandNoise(t, .14 * big, .3 * V, 2400 * P, 300, .8, 'lowpass'); sweep(t, .16 * big, .22 * V, 160 * P, 45, 'sine'); }
      if (eff > 1) { sweep(t + .05, .2, .08, 880, 1760, 'square'); sweep(t + .12, .22, .06, 1320, 2640, 'square'); }
      // queue d'impact selon le type (chaque choc sonne différemment)
      var t2 = t + .03, h2 = H % 4;
      switch (ty) {
        case 'feu': bandNoise(t2, .35 * big, .18 * V, 1400 * P, 300, .6); for (var k1 = 0; k1 < 5; k1++) bandNoise(t2 + r() * .3, .03, .09, 3500 + r() * 2000, 2500, 4); break;
        case 'eau': bandNoise(t2, .3, .2 * V, 1800 * P, 600, .5); for (var k2 = 0; k2 < 4; k2++) sweep(t2 + k2 * .05, .08, .07, (700 + r() * 600) * P, 300, 'sine'); break;
        case 'plante': for (var k3 = 0; k3 < 5; k3++) bandNoise(t2 + k3 * .035, .06, .1, 4500 * P, 3000, 3); break;
        case 'elec': for (var k4 = 0; k4 < 6; k4++) sweep(t2 + k4 * .04, .05, .1 * V, 2400 + r() * 2400, 300 + r() * 400, 'square'); break;
        case 'glace': for (var k5 = 0; k5 < 6; k5++) sweep(t2 + r() * .15, .25, .06, (2400 + r() * 2400) * P, (3000 + r() * 1500) * P, 'triangle'); bandNoise(t2, .2, .12, 7000, 4000, 2, 'highpass'); break;
        case 'combat': bandNoise(t2, .1, .32 * V, 700 * P, 80, .6, 'lowpass'); sweep(t2, .18, .24 * V, 110 * P, 38, 'sine'); break;
        case 'roche': case 'sol': for (var k6 = 0; k6 < 3 + h2; k6++) bandNoise(t2 + k6 * .06, .1, .2 * V, 900 * P, 150, 1, 'lowpass'); sweep(t2, .4, .2 * V, 70 * P, 30, 'sine'); break;
        case 'acier': var fA = (1100 + r() * 400) * P; sweep(t2, .7, .1 * V, fA, fA * .97, 'triangle'); sweep(t2, .6, .05, fA * 2.7, fA * 2.6, 'sine'); break;
        case 'poison': for (var k7 = 0; k7 < 4; k7++) sweep(t2 + k7 * .06, .1, .07, (250 + r() * 200) * P, (600 + r() * 200) * P, 'sine'); break;
        case 'psy': sweep(t2, .4, .08, 1200 * P, 400 * P, 'sine', 9, 120); break;
        case 'spectre': sweep(t2, .5, .07, 900 * P, 200 * P, 'triangle', 6, 80); break;
        case 'dragon': sweep(t2, .4, .12 * V, 160 * P, 60, 'sawtooth', 20, 30); bandNoise(t2, .3, .14, 600 * P, 150, .8); break;
        case 'tenebres': sweep(t2, .3, .12, 120 * P, 50, 'sawtooth'); bandNoise(t2, .2, .1, 500 * P, 120, 2); break;
        case 'vol': bandNoise(t2, .3, .16, 2600 * P, 600, 1.2); break;
        case 'insecte': sweep(t2, .2, .07, 300 * P, 500 * P, 'sawtooth', 60, 50); break;
        case 'fee': [0, 4, 7, 12].forEach(function (q, i) { sweep(t2 + i * .04, .2, .045, hz(84 + q) * P * .9, hz(84 + q) * P * .9, 'triangle'); }); break;
        default: if (h2 === 0) sweep(t2, .12, .14 * V, 240 * P, 80, 'square'); else if (h2 === 1) bandNoise(t2, .12, .2 * V, 1200 * P, 200, 1, 'lowpass'); else if (h2 === 2) { sweep(t2, .08, .12, 320 * P, 120, 'square'); sweep(t2 + .07, .08, .1, 260 * P, 90, 'square'); } else bandNoise(t2, .2, .16 * V, 600 * P, 100, .8, 'lowpass');
      }
      return;
    }
    var T2 = t;
    switch (ty) {
      case 'feu': for (var i = 0; i < n + 1; i++) bandNoise(T2 + i * .09 * D, .45 * D * big, .22, 1800 * P, 220, .7); sweep(t, .5 * D, .07, 90 * P, 60, 'sawtooth'); for (var c = 0; c < 6; c++) bandNoise(t + r() * .5, .04, .1, 3000 + r() * 2000, 2000, 4); break;
      case 'eau': for (var i2 = 0; i2 < 3 + n; i2++) sweep(t + i2 * .07 * D, .12, .09, (500 + r() * 500) * P, (1200 + r() * 800) * P, 'sine'); bandNoise(t + .05, .5 * D * big, .2, 1400 * P, 500, .6); break;
      case 'plante': for (var i3 = 0; i3 < 4 + n; i3++) bandNoise(t + i3 * .06 * D, .12, .12, 4200 * P, 2600, 2); sweep(t, .4 * D, .05, 600 * P, 300, 'triangle'); break;
      case 'elec': sweep(t, .5 * D * big, .09, 220 * P, 1800 * P, 'square', 40 + r() * 40, 300); for (var i4 = 0; i4 < 5; i4++) bandNoise(t + r() * .4, .05, .14, 5000, 3000, 3, 'highpass'); break;
      case 'glace': for (var i5 = 0; i5 < 5 + n; i5++) sweep(t + i5 * .06 * D, .35, .05, (1800 + r() * 1800) * P, (2200 + r() * 1200) * P, 'triangle'); bandNoise(t, .4 * D, .1, 6000, 3000, 2, 'highpass'); break;
      case 'combat': for (var i6 = 0; i6 < n; i6++) { bandNoise(t + i6 * .12 * D, .12, .3, 900 * P, 120, .7, 'lowpass'); sweep(t + i6 * .12 * D, .12, .2, 140 * P, 50, 'sine'); } break;
      case 'poison': for (var i7 = 0; i7 < 4 + n; i7++) sweep(t + i7 * .08 * D, .14, .08, (180 + r() * 160) * P, (420 + r() * 200) * P, 'sine'); bandNoise(t, .5 * D, .08, 500 * P, 200, 3); break;
      case 'sol': bandNoise(t, .8 * D * big, .32, 260 * P, 60, .7, 'lowpass'); sweep(t, .8 * D, .2, 60 * P, 30, 'sine'); for (var i8 = 0; i8 < 4; i8++) bandNoise(t + .2 + r() * .4, .08, .12, 800, 300, 2); break;
      case 'roche': for (var i9 = 0; i9 < 2 + n; i9++) { bandNoise(t + i9 * .1 * D, .16, .26, 1200 * P, 200, 1, 'lowpass'); sweep(t + i9 * .1 * D, .1, .12, 120 * P, 60, 'square'); } break;
      case 'vol': bandNoise(t, .6 * D * big, .22, 400 * P, 2400 * P, 1.5); bandNoise(t + .15, .45 * D, .15, 2400 * P, 500, 1.5); break;
      case 'psy': sweep(t, .8 * D, .07, 300 * P, 900 * P, 'sine', 6 + r() * 6, 80); sweep(t, .8 * D, .05, 450 * P, 1350 * P, 'sine', 7, 100); break;
      case 'insecte': sweep(t, .55 * D, .06, 180 * P, 260 * P, 'sawtooth', 50 + r() * 30, 40); bandNoise(t, .4 * D, .08, 2000 * P, 1500, 6); break;
      case 'spectre': sweep(t, 1 * D, .07, 700 * P, 180 * P, 'sine', 5, 60); sweep(t + .1, .9 * D, .04, 1050 * P, 260 * P, 'triangle', 4.5, 50); break;
      case 'dragon': sweep(t, .7 * D * big, .12, 120 * P, 70, 'sawtooth', 22, 25); bandNoise(t, .7 * D, .14, 900 * P, 200, .8); sweep(t + .2, .4, .06, 240 * P, 160, 'square'); break;
      case 'tenebres': sweep(t, .7 * D, .1, 90 * P, 55, 'sawtooth'); bandNoise(t + .05, .5 * D, .12, 700 * P, 150, 2); sweep(t + .3, .25, .06, 400 * P, 200, 'square'); break;
      case 'acier': for (var ia = 0; ia < n; ia++) { var f = (900 + r() * 500) * P; sweep(t + ia * .14 * D, .6, .07, f, f * .98, 'triangle'); sweep(t + ia * .14 * D, .5, .04, f * 2.76, f * 2.7, 'sine'); bandNoise(t + ia * .14 * D, .05, .2, 5000, 3000, 2, 'highpass'); } break;
      case 'fee': var sc = [0, 4, 7, 12, 16, 19]; for (var ib = 0; ib < 6; ib++) sweep(t + ib * .055 * D, .28, .05, hz(76 + sc[(ib + n) % 6] + (H % 5)) * P * .9, hz(76 + sc[(ib + n) % 6] + (H % 5)) * P * .92, 'triangle'); break;
      default: if (cat === 'X') { sweep(t, .35 * D, .07, 400 * P, 800 * P, 'triangle'); sweep(t + .12, .3, .05, 600 * P, 1200 * P, 'triangle'); } else { bandNoise(t, .25 * D, .2, 1500 * P, 400, 1); sweep(t, .2, .1, 200 * P, 90, 'square'); }
    }
    if (cat === 'S' && ty !== 'fee' && ty !== 'psy') sweep(t, .45 * D, .035, 300 * P, 1200 * P, 'sine'); // montée d'énergie des attaques spéciales
    if (pw >= 100) bandNoise(t + .25, .6, .14, 300, 60, .7, 'lowpass');
  }
  function sfx(fn) { if (!ctx() || muted) return; fn(ac.currentTime); }
  return {
    music: music, cur: function () { return cur; }, ctx: ctx, addSong: function (n, d) { S[n] = d; },
    setVol: function (v) { vol = v; if (master) master.gain.value = v; },
    // RUGISSEMENT de légendaire : grondement grave + souffle + le cri de l'espèce par-dessus
    roar: function (id) { sfx(function (t) {
      var o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1400, t + .35); f.frequency.exponentialRampToValueAtTime(200, t + 2.2);
      o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(140, t + .3); o.frequency.exponentialRampToValueAtTime(45, t + 2.2); o2.frequency.setValueAtTime(72, t); o2.frequency.exponentialRampToValueAtTime(47, t + 2.2);
      var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 23; lg.gain.value = 18; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 2.4);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.32, t + .12); g.gain.setValueAtTime(.32, t + 1.2); g.gain.exponentialRampToValueAtTime(.001, t + 2.3);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + 2.4); o2.stop(t + 2.4);
      noise(t, 1.6, .18); noise(t + .1, 2.1, .1); cry(id, t + .25); }); },
    // les DEUX légendaires réunis (écran titre) : bête mystique grave (Mastro) + cri céleste qui résonne (Mistro), impact sourd et écho
    duoRoar: function () { sfx(function (t) {
      var dl = ac.createDelay(1.5), fb = ac.createGain(), wet = ac.createGain(), lp = ac.createBiquadFilter(); dl.delayTime.value = .27; fb.gain.value = .42; wet.gain.value = .55; lp.type = 'lowpass'; lp.frequency.value = 2600; dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(master);
      function out(n, v) { var g = ac.createGain(); g.gain.value = v; n.connect(g); g.connect(master); var g2 = ac.createGain(); g2.gain.value = v * .8; n.connect(g2); g2.connect(dl); }
      // impact sourd
      var bo = ac.createOscillator(), bg = ac.createGain(); bo.type = 'sine'; bo.frequency.setValueAtTime(90, t); bo.frequency.exponentialRampToValueAtTime(28, t + 1.4); bg.gain.setValueAtTime(.0001, t); bg.gain.exponentialRampToValueAtTime(.55, t + .03); bg.gain.exponentialRampToValueAtTime(.001, t + 1.6); bo.connect(bg); out(bg, 1); bo.start(t); bo.stop(t + 1.7);
      // MASTRO : grognement de bête, gorge qui vibre, formant qui s'ouvre puis se ferme
      [55, 82.5, 110].forEach(function (f0, k) { var o = ac.createOscillator(), g = ac.createGain(), bp = ac.createBiquadFilter(); o.type = 'sawtooth'; o.detune.value = k * 9 - 9; o.frequency.setValueAtTime(f0, t + .05); o.frequency.linearRampToValueAtTime(f0 * 1.55, t + .45); o.frequency.exponentialRampToValueAtTime(f0 * .7, t + 2.6);
        bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(260, t); bp.frequency.linearRampToValueAtTime(900, t + .5); bp.frequency.exponentialRampToValueAtTime(220, t + 2.6);
        var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 27 + k * 4; lg.gain.value = f0 * .3; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 2.8);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .18); g.gain.setValueAtTime(.22, t + 1.3); g.gain.exponentialRampToValueAtTime(.001, t + 2.7); o.connect(bp); bp.connect(g); out(g, 1); o.start(t); o.stop(t + 2.8); });
      // souffle rauque
      var n = ac.sampleRate * 2.4 | 0, bf = ac.createBuffer(1, n, ac.sampleRate), a = bf.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; var ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); ns.buffer = bf; nf.type = 'bandpass'; nf.Q.value = 1.2; nf.frequency.setValueAtTime(500, t); nf.frequency.linearRampToValueAtTime(1600, t + .5); nf.frequency.exponentialRampToValueAtTime(300, t + 2.3); ng.gain.setValueAtTime(.0001, t); ng.gain.exponentialRampToValueAtTime(.2, t + .2); ng.gain.exponentialRampToValueAtTime(.001, t + 2.4); ns.connect(nf); nf.connect(ng); out(ng, 1); ns.start(t); ns.stop(t + 2.4);
      // MISTRO : cri céleste aigu (voix qui monte, vibrato, harmoniques en chœur)
      [880, 1320, 1760, 1108].forEach(function (f0, k) { var o = ac.createOscillator(), g = ac.createGain(), st = t + .35 + k * .04; o.type = k === 3 ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f0 * .75, st); o.frequency.exponentialRampToValueAtTime(f0 * 1.12, st + .5); o.frequency.exponentialRampToValueAtTime(f0, st + 1.9);
        var vb = ac.createOscillator(), vg = ac.createGain(); vb.frequency.value = 6.2; vg.gain.value = f0 * .025; vb.connect(vg); vg.connect(o.frequency); vb.start(st); vb.stop(st + 2.4);
        g.gain.setValueAtTime(.0001, st); g.gain.exponentialRampToValueAtTime(.09 / (k + 1), st + .25); g.gain.setValueAtTime(.09 / (k + 1), st + 1.2); g.gain.exponentialRampToValueAtTime(.0005, st + 2.3); o.connect(g); out(g, 1); o.start(st); o.stop(st + 2.4); });
      try { cry(58, t + .2); cry(59, t + .5); } catch (e) { } }); },

    // ===== SONS DES ATTAQUES : chaque attaque a son propre son (type + famille + empreinte du nom) =====
    select: function () { sfx(function (t) { note(880, t, .07, 'square', .05); note(1320, t + .05, .1, 'square', .05); note(1760, t + .1, .12, 'triangle', .04); }); },
    move: function (id) { sfx(function (t) { MV_SND(id, t, 0); }); },
    impact: function (id, eff) { sfx(function (t) { MV_SND(id, t, 1, eff); }); },
    blip: function () { sfx(function (t) { note(1320, t, .05, 'square', .04); }); },
    tick: function () { sfx(function (t) { note(990, t, .03, 'square', .03); }); },
    back: function () { sfx(function (t) { note(660, t, .05, 'square', .04); note(440, t + .05, .05, 'square', .04); }); },
    bump: function () { sfx(function (t) { note(110, t, .08, 'square', .06); }); },
    hit: function (k) { sfx(function (t) { noise(t, .18 + (k || 0) * .1, .25); note(180, t, .15, 'sawtooth', .08); }); },
    // soin au Centre : bip à chaque ball posée, puis petit air ORIGINAL de la machine
    healTick: function (i) { sfx(function (t) { note(hz(79 + i * 2), t, .09, 'square', .05); note(hz(91 + i * 2), t + .05, .07, 'triangle', .04); }); },
    healJingle: function () { sfx(function (t) { var M = [[72, 0], [79, .18], [76, .36], [84, .54], [83, .9], [79, 1.08], [84, 1.26], [88, 1.62]];
      M.forEach(function (q) { note(hz(q[0]), t + q[1], .32, 'square', .055); note(hz(q[0] + 12), t + q[1], .2, 'triangle', .025); });
      [48, 55, 60, 64].forEach(function (b, i) { note(hz(b), t + i * .45, .5, 'triangle', .07); }); note(hz(60), t + 1.62, 1.1, 'triangle', .07); note(hz(67), t + 1.62, 1.1, 'triangle', .05); note(hz(76), t + 1.62, 1.1, 'sine', .05); }); },
    // barre de PV qui baisse (bip qui descend) / qui remonte (bip qui monte)
    hpTick: function (dir, frac) { sfx(function (t) { var f = dir < 0 ? 520 + frac * 700 : 700 + frac * 900; note(f, t, .045, 'square', dir < 0 ? .035 : .03); if (dir > 0) note(f * 1.5, t + .02, .04, 'triangle', .02); }); },
    // PV rendus par une attaque qui draine : petit scintillement qui monte
    drainHeal: function () { sfx(function (t) { [84, 88, 91, 96, 100].forEach(function (n, i) { note(hz(n), t + i * .06, .18, 'triangle', .045); note(hz(n + 12), t + i * .06 + .02, .1, 'sine', .02); }); }); },
    heal: function () { sfx(function (t) { [72, 76, 79, 84, 79, 84].forEach(function (n, i) { note(hz(n), t + i * .11, .2, 'square', .05); }); }); },
    level: function () { sfx(function (t) { [72, 76, 79, 84].forEach(function (n, i) { note(hz(n), t + i * .08, .25, 'square', .06); }); }); },
    ball: function () { sfx(function (t) { note(500, t, .3, 'triangle', .1); note(900, t + .05, .2, 'square', .03); }); },
    click: function () { sfx(function (t) { note(300, t, .06, 'square', .06); }); },
    caught: function () { sfx(function (t) { [79, 84, 88, 91].forEach(function (n, i) { note(hz(n), t + i * .1, .3, 'square', .06); }); }); },
    cry: function (id) { sfx(function (t) { cry(id, t); }); },
    excl: function () { sfx(function (t) { note(880, t, .08, 'square', .06); note(1320, t + .08, .12, 'square', .06); }); },
    door: function () { sfx(function (t) { noise(t, .12, .08); note(220, t, .1, 'triangle', .08); }); },
    cut: function () { sfx(function (t) { noise(t, .25, .2); }); },
    thunder: function () { sfx(function (t) { noise(t, 1.2, .5); note(55, t, .9, 'sawtooth', .12); note(41, t + .1, 1.1, 'triangle', .14); }); },
    whoosh: function () { sfx(function (t) { noise(t, .35, .18); note(220, t, .3, 'triangle', .05); note(660, t + .05, .2, 'triangle', .04); }); },
    beat: function () { sfx(function (t) { note(60, t, .12, 'sine', .3); note(52, t + .18, .14, 'sine', .25); }); },
    slam: function () { sfx(function (t) { noise(t, .5, .35); note(70, t, .6, 'square', .12); [72, 79, 84].forEach(function (n, i) { note(hz(n), t + .15 + i * .07, .4, 'square', .05); }); }); },
    evo: function () { sfx(function (t) { for (var i = 0; i < 12; i++) note(hz(60 + i * 2), t + i * .12, .15, 'square', .04); }); }
  };
})();
