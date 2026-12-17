// ===================== MONSTRO-MISTRO : MUSIQUES ET SONS (synthé maison, 100 % original) =====================
var SND = (function () {
  var ac = null, master, mus = null, cur = '', vol = .5, muted = false, nextT = 0, step = 0, timer = null;
  function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = vol; master.connect(ac.destination); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function note(f, t, d, type, v, dest) { var o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .05); }
  function noise(t, d, v) { var n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = v; s.connect(g); g.connect(master); s.start(t); }
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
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
    credits: [104, '72 0 76 79 84 0 83 0 81 0 79 0 77 0 76 0 77 0 81 84 86 0 84 0 83 0 81 0 79 0 0 0', '48 55 52 55 53 57 60 57 50 57 53 57 55 59 62 59', 'k 0 h 0 s 0 h 0']
  };
  S.lab = S.town; S.center = S.town2;
  function tick() {
    if (!ac || !mus) return;
    var sp = 60 / mus[0] / 2;
    while (nextT < ac.currentTime + .15) {
      var mel = mus[1].split(' '), bas = mus[2].split(' '), dr = mus[3].split(' ');
      var m = +mel[step % mel.length], b = +bas[Math.floor(step / 2) % bas.length], d = dr[step % dr.length];
      if (m) { note(hz(m), nextT, sp * 1.6, 'square', .05); note(hz(m + 12), nextT, sp * .8, 'triangle', .015); }
      if (step % 2 === 0 && b) note(hz(b), nextT, sp * 1.8, 'triangle', .11);
      if (d === 'k') note(70, nextT, .12, 'sine', .25); else if (d === 's') noise(nextT, .08, .06); else if (d === 'h') noise(nextT, .03, .025);
      nextT += sp; step++;
      if (cur === 'victory' && step >= 16) { mus = null; return; }
    }
  }
  function music(name) {
    if (name === cur) return; cur = name; ctx(); if (!ac) return;
    mus = S[name] || null; step = 0; nextT = ac.currentTime + .05;
    if (!timer) timer = setInterval(tick, 40);
  }
  function sfx(fn) { if (!ctx() || muted) return; fn(ac.currentTime); }
  return {
    music: music, cur: function () { return cur; }, ctx: ctx,
    setVol: function (v) { vol = v; if (master) master.gain.value = v; },
    blip: function () { sfx(function (t) { note(1320, t, .05, 'square', .04); }); },
    tick: function () { sfx(function (t) { note(990, t, .03, 'square', .03); }); },
    back: function () { sfx(function (t) { note(660, t, .05, 'square', .04); note(440, t + .05, .05, 'square', .04); }); },
    bump: function () { sfx(function (t) { note(110, t, .08, 'square', .06); }); },
    hit: function (k) { sfx(function (t) { noise(t, .18 + (k || 0) * .1, .25); note(180, t, .15, 'sawtooth', .08); }); },
    heal: function () { sfx(function (t) { [72, 76, 79, 84, 79, 84].forEach(function (n, i) { note(hz(n), t + i * .11, .2, 'square', .05); }); }); },
    level: function () { sfx(function (t) { [72, 76, 79, 84].forEach(function (n, i) { note(hz(n), t + i * .08, .25, 'square', .06); }); }); },
    ball: function () { sfx(function (t) { note(500, t, .3, 'triangle', .1); note(900, t + .05, .2, 'square', .03); }); },
    click: function () { sfx(function (t) { note(300, t, .06, 'square', .06); }); },
    caught: function () { sfx(function (t) { [79, 84, 88, 91].forEach(function (n, i) { note(hz(n), t + i * .1, .3, 'square', .06); }); }); },
    cry: function (id) { sfx(function (t) { var b = 300 + (id * 37) % 500; var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(b, t); o.frequency.exponentialRampToValueAtTime(b * (1.5 + (id % 5) * .2), t + .12); o.frequency.exponentialRampToValueAtTime(b * .6, t + .45); g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g); g.connect(master); o.start(t); o.stop(t + .55); }); },
    excl: function () { sfx(function (t) { note(880, t, .08, 'square', .06); note(1320, t + .08, .12, 'square', .06); }); },
    door: function () { sfx(function (t) { noise(t, .12, .08); note(220, t, .1, 'triangle', .08); }); },
    cut: function () { sfx(function (t) { noise(t, .25, .2); }); },
    evo: function () { sfx(function (t) { for (var i = 0; i < 12; i++) note(hz(60 + i * 2), t + i * .12, .15, 'square', .04); }); }
  };
})();
