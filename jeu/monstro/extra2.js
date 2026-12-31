// ===================== MONSTRO-MISTRO : MÉTÉO À L'ÉCRAN, MUSIQUES DES VILLES, PENSION, QUÊTES, REVANCHES, SECRETS =====================
(function () {
  // ---------- météo dessinée par-dessus le combat ----------
  var WXL = null, WXK = '', drops = [];
  for (var i = 0; i < 160; i++) drops.push([Math.random(), Math.random(), .5 + Math.random() * .5]);
  GFX.weather = function (k) {
    WXK = k || '';
    if (!WXK) { if (WXL) { UI.remove(WXL); WXL = null; } return; }
    if (WXL) return; var t = 0, bolt = 0, bx = 0;
    WXL = UI.push({ draw: function (c, dt) { t += dt; c.save(); var X0 = -107, W = 854, H = 480, k = WXK, j, d;
      if (k === 'pluie' || k === 'orage') {
        c.fillStyle = k === 'orage' ? 'rgba(30,10,60,.32)' : 'rgba(20,40,90,.16)'; c.fillRect(X0, 0, W, H);
        c.strokeStyle = 'rgba(180,210,255,.55)'; c.lineWidth = 1.5; c.beginPath();
        for (j = 0; j < drops.length; j++) { d = drops[j]; var y = ((d[1] + t * 1.6 * d[2]) % 1) * (H + 40) - 20, x = X0 + ((d[0] + t * .25 * d[2]) % 1) * W; c.moveTo(x, y); c.lineTo(x - 6, y + 18 * d[2]); } c.stroke();
        if (k === 'orage') { bolt -= dt; if (bolt < -2.5 + Math.random()) { bolt = .18; bx = X0 + Math.random() * W; SND.hit && SND.hit(1); }
          if (bolt > 0) { c.fillStyle = 'rgba(255,255,230,' + bolt * 2.5 + ')'; c.fillRect(X0, 0, W, H); c.strokeStyle = '#fffbd0'; c.lineWidth = 4; c.shadowColor = '#ffe860'; c.shadowBlur = 25; c.beginPath(); var yy = 0, xx = bx; c.moveTo(xx, 0); while (yy < 300) { yy += 30; xx += (Math.random() - .5) * 50; c.lineTo(xx, yy); } c.stroke(); } }
      } else if (k === 'soleil') {
        var g = c.createRadialGradient(640, -20, 10, 640, -20, 520); g.addColorStop(0, 'rgba(255,240,170,.55)'); g.addColorStop(.4, 'rgba(255,190,90,.18)'); g.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = g; c.fillRect(X0, 0, W, H);
        c.globalCompositeOperation = 'lighter'; for (j = 0; j < 9; j++) { var a = t * .08 + j * .7; c.fillStyle = 'rgba(255,220,140,.05)'; c.beginPath(); c.moveTo(640, -20); c.lineTo(640 + Math.cos(a) * 900, -20 + Math.sin(a) * 900 + 450); c.lineTo(640 + Math.cos(a + .12) * 900, -20 + Math.sin(a + .12) * 900 + 450); c.fill(); }
      } else if (k === 'sable') {
        c.fillStyle = 'rgba(190,140,70,.22)'; c.fillRect(X0, 0, W, H); c.fillStyle = 'rgba(230,190,120,.7)';
        for (j = 0; j < drops.length; j++) { d = drops[j]; c.fillRect(X0 + ((d[0] + t * .9 * d[2]) % 1) * W, d[1] * H + Math.sin(t * 3 + j) * 6, 3 * d[2], 2); }
      } else if (k === 'grele') {
        c.fillStyle = 'rgba(200,230,255,.14)'; c.fillRect(X0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.9)';
        for (j = 0; j < drops.length; j += 2) { d = drops[j]; c.beginPath(); c.arc(X0 + ((d[0] + t * .1) % 1) * W, ((d[1] + t * 1.1 * d[2]) % 1) * H, 2.5 * d[2], 0, 7); c.fill(); }
      } else if (k === 'vent') {
        c.strokeStyle = 'rgba(120,255,210,.45)'; c.lineWidth = 2; for (j = 0; j < 26; j++) { d = drops[j]; var yv = d[1] * H, xv = X0 + ((d[0] + t * .7 * d[2]) % 1.3) * W - 100; c.beginPath(); c.moveTo(xv, yv); c.quadraticCurveTo(xv + 60, yv - 14, xv + 140, yv + Math.sin(t * 4 + j) * 8); c.stroke(); }
        c.fillStyle = 'rgba(255,240,140,.8)'; for (j = 30; j < 60; j++) { d = drops[j]; c.save(); c.translate(X0 + ((d[0] + t * .5) % 1) * W, ((d[1] + t * .2) % 1) * H); c.rotate(t * 3 + j); c.fillRect(-5, -1.5, 10, 3); c.restore(); }
      }
      c.restore(); } });
  };
  // ---------- combats : objets tenus des sauvages, objets des champions, Sardinou en or ----------
  var WILDIT = ['baiesitrus', 'baiesitrus', 'baiesoin', 'baiesoin', 'restes'];
  var rb0 = runBattle;
  runBattle = async function (o) {
    if (o.wild) { if (!o.wild.item && R() < .08) o.wild.item = WILDIT[ri(0, WILDIT.length - 1)]; if (o.wild.id === 86 && R() < .04) o.wild.shiny = true; }
    if (o.trainer && o.trainer.boss && o.trainer.team && o.trainer.team.length) { var ace = o.trainer.team[o.trainer.team.length - 1]; if (!ace.item) ace.item = ace.lvl >= 50 ? 'restes' : 'baiesitrus'; }
    try { return await rb0(o); } finally { GFX.weather(''); }
  };
  // ---------- musiques des villes ----------
  var SONG = {
    bourg: [104, '72 0 76 0 79 77 76 0 74 0 72 74 76 0 0 0 77 0 76 74 72 0 69 0 71 72 74 0 72 0 0 0', '48 48 52 52 53 53 55 55 48 48 45 45 53 55 48 48', 'k 0 h s 0 h k h'],
    frisette: [116, '79 0 76 77 79 0 81 79 77 0 74 76 77 0 0 0 76 0 72 74 76 0 77 76 74 72 71 72 74 0 0 0', '48 55 53 55 50 57 55 57 52 59 57 59 55 50 55 50', 'k h s h k k s h'],
    playa: [92, '67 0 0 71 0 74 0 71 72 0 0 76 0 74 72 0 71 0 0 74 0 79 0 76 74 0 72 0 71 0 0 0', '43 43 43 50 48 48 48 55 50 50 50 57 43 43 50 43', '0 h s h 0 h s h'],
    ruinas: [88, '69 0 72 0 76 0 74 72 71 0 69 0 68 0 0 0 69 0 72 0 77 0 76 74 72 0 71 0 69 0 0 0', '45 45 52 52 41 41 48 48 43 43 50 50 40 40 47 47', 'k 0 0 h s 0 h 0'],
    fiesta: [144, '72 76 79 0 79 77 76 74 72 0 76 0 79 0 0 0 77 76 74 0 74 72 71 69 67 0 71 0 74 0 0 0', '48 55 48 55 43 50 43 50 48 55 48 55 43 47 50 55', 'k h s h k h s s'],
    nieve: [84, '76 0 79 0 81 0 84 0 81 0 79 0 76 0 0 0 74 0 76 0 79 0 81 0 79 76 74 0 72 0 0 0', '45 45 52 52 48 48 55 55 43 43 50 50 45 45 52 52', 'k 0 0 0 h 0 0 0'],
    oasis: [100, '69 70 73 0 74 73 70 69 70 0 69 0 66 0 0 0 69 70 73 0 76 74 73 70 69 0 70 0 69 0 0 0', '45 45 45 45 46 46 46 46 45 45 45 45 42 42 45 45', 'k 0 h k s 0 h h'],
    palais: [120, '72 0 72 76 79 0 79 0 84 0 83 81 79 0 0 0 77 0 77 81 84 0 84 0 86 84 83 81 84 0 0 0', '48 48 55 55 53 53 48 48 50 50 55 55 48 55 48 48', 'k h s h k h s s'],
    pension: [108, '79 0 81 79 76 0 72 0 74 76 77 0 76 0 0 0 79 0 81 79 84 0 83 81 79 0 77 76 79 0 0 0', '48 52 55 52 50 53 57 53 48 52 55 52 43 47 50 55', 'k 0 h 0 s 0 h 0']
  };
  for (var sn in SONG) SND.addSong(sn, SONG[sn]);
  var MUS = { bourg: 'bourg', maisonB: 'bourg', maisonC: 'bourg', maison: 'bourg', ville1: 'frisette', maisonV1: 'frisette', maisonV1b: 'frisette', ville4: 'playa', maisonV4: 'playa', ville5: 'ruinas', maisonV5: 'ruinas', ville6: 'fiesta', maisonV6: 'fiesta', ville7: 'nieve', maisonV7: 'nieve', ville8: 'oasis', maisonV8: 'oasis', palais: 'palais', maisonV2: 'pension' };
  for (var mk in MUS) if (MAPS[mk]) MAPS[mk].music = MUS[mk];
  // ---------- nouveaux PNJ (dans les maisons : ils ne bloquent jamais un passage) ----------
  ART.LOOK.wald = { skin: '#e8b890', hair: '#1a1a1a', shirt: '#e02030', pants: '#2a2a3a', shorts: 1, sock: '#ffffff', shoe: '#f4f4f4', hatK: 'straw', hat: '#1a1a1a', hat2: '#2a2a2a', goggles: '#3060e0', beard: '#2a1a10', tall: 1.05 };
  ART.LOOK.eleveuse = { skin: '#f0c8a8', hair: '#e0a060', shirt: '#ff9ac8', pants: '#5a8a5a', fem: 1, old: 1, bun: 1, apron: '#ffffff', skirt: '#5a8a5a', flower: '#ffd040' };
  ART.LOOK.collec = { skin: '#d8a078', hair: '#2a1a14', shirt: '#30306a', pants: '#2a2a30', glasses: 1, coat: 1, acc: '#ffd040', hatK: 'beret', hat: '#c02040' };
  function addNpc(map, d) { if (MAPS[map] && !(MAPS[map].npcs || []).some(function (q) { return q.id === d.id; })) (MAPS[map].npcs = MAPS[map].npcs || []).push(d); }
  addNpc('maisonV2', { id: 'pension', x: 6, y: 3, dir: 0, look: 'eleveuse', talk: 'pension' });
  addNpc('maisonV6', { id: 'collec', x: 6, y: 3, dir: 0, look: 'collec', talk: 'collec' });
  addNpc('palais', { id: 'createur', x: 8, y: 21, dir: 3, look: 'wald', talk: 'createur', showIf: 'roi' });
  (MAPS.maisonB.npcs || []).forEach(function (d) { if (d.id === 'mamie') d.talk = 'mamieQ'; });
  (MAPS.bourg.npcs || []).forEach(function (d) { if (d.id === 'pecheur') d.talk = 'pecheurQ'; });
  // ---------- PENSION et ŒUFS ----------
  function baseOf(id) { for (var n = 0; n < 4; n++) { var par = 0; for (var j = 1; j < SP.length; j++) { var e = SP[j] && SP[j][4]; if (!e) continue; if (e.to === id || (e.stone && Object.keys(e.stone).some(function (k) { return e.stone[k] === id; }))) { par = j; break; } } if (!par) break; id = par; } return id; }
  function noEgg(id) { return isLegend(id) || isCont(id) || id === 60; }
  function compat(a, b) { if (!a || !b || noEgg(a.id) || noEgg(b.id)) return false; if (a.id === 50 || b.id === 50) return a.id !== b.id || a.id !== 50; return a.sex && b.sex && a.sex !== b.sex; }
  function penGain(m, steps) { m.exp += steps * 4; while (m.lvl < 100 && m.exp >= expFor(m.id, m.lvl + 1)) { m.lvl++; } if (m.lvl >= 100) m.exp = Math.min(m.exp, expFor(m.id, 100)); refresh(m); m.hp = m.s[0]; }
  async function hatch(id, shiny) {
    var t = 0, done = false; SND.music('pension');
    await new Promise(function (res) { var L = UI.push({ draw: function (c, dt) { t += dt; var X = 320, Y = 240; c.fillStyle = 'rgba(20,6,30,.92)'; c.fillRect(-107, 0, 854, 480);
      for (var r = 0; r < 14; r++) { var a = r / 14 * 6.283 + t * .3; c.fillStyle = 'rgba(255,170,220,' + (.05 + .03 * Math.sin(t * 3 + r)) + ')'; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * 700, Y + Math.sin(a) * 700); c.lineTo(X + Math.cos(a + .2) * 700, Y + Math.sin(a + .2) * 700); c.fill(); }
      if (t < 3) { var w = t > 1 ? Math.sin(t * (6 + t * 8)) * (.1 + t * .08) : 0; c.save(); c.translate(X, Y + 40); c.rotate(w); var g = c.createRadialGradient(-20, -50, 5, 0, -30, 90); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f0d8c0'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -40, 58, 74, 0, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#3a2040'; c.stroke();
        c.fillStyle = '#ff9ac8'; [[-25, -70, 11], [20, -30, 14], [-15, 0, 9], [28, -78, 8]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); c.fill(); });
        if (t > 1.8) { c.strokeStyle = '#3a2040'; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, -40); c.lineTo(-20, -55); c.lineTo(-5, -38); c.lineTo(12, -58); c.lineTo(30, -42); c.stroke(); } c.restore(); }
      else { var k = Math.min(1, (t - 3) * 2.5); if (t < 3.3) { c.fillStyle = 'rgba(255,255,255,' + (1 - (t - 3) / .3) + ')'; c.fillRect(-107, 0, 854, 480); } var pic = GFX.monPic(id, false, shiny); UI.img(pic, X - 110 * k, Y - 150 * k + 20, 220 * k, 220 * k, true);
        c.fillStyle = '#fff'; c.font = 'bold 22px sans-serif'; c.textAlign = 'center'; c.fillText(SP[id][0].toUpperCase() + (shiny ? ' ✨' : '') + ' est né !', X, 420); if (t > 4.2 && !done) { done = true; UI.remove(L); res(); } } } }); SND.whoosh && SND.whoosh(); setTimeout(function () { SND.cry(id); }, 3200); });
    SND.music(MAP.music || 'town');
  }
  TALK.pension = async function () {
    var P = S.pen || (S.pen = { m: [], t: 0, egg: 0 }), who = 'ÉLEVEUSE ROSA';
    if (P.egg) {
      await UI.say('Te voilà ! Pendant que tu marchais… un ŒUF est apparu ! Il bouge déjà !', { who: who });
      var a = P.m[0], b = P.m[1], mom = a.id === 50 ? b : b.id === 50 ? a : a.sex === 'f' ? a : b, id = baseOf(mom.id), sh = R() < (S.bag.charmechroma ? 3 : 1) / 64;
      var baby = newMon(id, 1, { ot: S.name, shiny: sh }); baby.iv = baby.iv.map(function (v, k) { return R() < .5 ? Math.max(v, (R() < .5 ? a : b).iv[k]) : v; }); refresh(baby); baby.hp = baby.s[0];
      await UI.say('Oh ! Il éclot !'); await hatch(id, baby.shiny); S.seen[id] = S.caught[id] = 1;
      if (S.party.length < 6) { S.party.push(baby); await UI.say(SP[id][0].toUpperCase() + ' rejoint ton équipe !'); } else { S.box.push(baby); await UI.say(SP[id][0].toUpperCase() + ' est envoyé dans la boîte du PC.'); }
      P.egg = 0; P.t = S.steps; if (typeof saveGame === "function") saveGame(); return;
    }
    if (P.m.length === 2 && compat(P.m[0], P.m[1]) && S.steps - P.t >= 200) { P.egg = 1; return TALK.pension(); }
    await UI.say(P.m.length ? 'Tes monstros jouent dans le jardin, juste devant ! ' + (P.m.length === 2 ? (compat(P.m[0], P.m[1]) ? 'Ils ont l\'air de bien s\'entendre… Marche un peu et reviens !' : 'Ils s\'ignorent un peu… Pas d\'œuf en vue.') : 'Il est tout seul… il s\'ennuie un peu.') : 'Bienvenue à la PENSION ! Laisse-moi deux monstros et, qui sait… un œuf apparaîtra peut-être !', { who: who });
    var opts = []; if (P.m.length < 2) opts.push('DÉPOSER'); if (P.m.length) opts.push('REPRENDRE'); opts.push('AU REVOIR');
    var c = opts[await UI.choose(opts, { x: 420, y: 260, w: 210 })];
    if (c === 'DÉPOSER') {
      var i = await partyScreen({ pickOnly: 1, title: 'QUI DÉPOSER ?' }); if (i < 0) return;
      if (S.party.filter(function (m, k) { return k !== i && m.hp > 0; }).length < 1) { await UI.say('Garde au moins un monstro en forme avec toi !', { who: who }); return; }
      var m = S.party.splice(i, 1)[0]; healMon(m); P.m.push(m); P.t = S.steps; SND.ball(); await UI.say('Je m\'occupe bien de ' + monName(m).toUpperCase() + ' !', { who: who });
    } else if (c === 'REPRENDRE') {
      if (S.party.length >= 6) { await UI.say('Ton équipe est pleine !', { who: who }); return; }
      var j = P.m.length === 1 ? 0 : await UI.choose(P.m.map(function (q) { return monName(q).toUpperCase() + ' Nv' + q.lvl; }).concat(['ANNULER']), { x: 380, y: 240, w: 250 }); if (j < 0 || j >= P.m.length) return;
      var q = P.m.splice(j, 1)[0], l0 = q.lvl; penGain(q, Math.max(0, S.steps - P.t)); S.party.push(q); SND.ball();
      await UI.say('Voilà ' + monName(q).toUpperCase() + ' !' + (q.lvl > l0 ? ' Il a pris ' + (q.lvl - l0) + ' niveau' + (q.lvl - l0 > 1 ? 'x' : '') + ' à la pension !' : ''), { who: who }); P.t = S.steps;
    }
  };
  // ---------- QUÊTES ----------
  function has(id) { return S.party.some(function (m) { return m.id === id; }); }
  TALK.mamieQ = async function () { var who = 'MAMIE LOUISE';
    if (F('qMamie')) { await UI.say('Je repense encore à ta petite Pupuce… Mon cœur a rajeuni de 50 ans !', { who: who }); return; }
    if (has(65)) { setF('qMamie'); await UI.say('Oh… OH ! Une PUPUCE ! Comme celle que j\'avais quand j\'étais petite !', { who: who }); await UI.say('Tiens, prends ça. Mon vieux Lapinou ne s\'en sert plus.', { who: who }); give('restes'); SND.caught(); await UI.say(S.name + ' reçoit des RESTES !'); return; }
    await UI.say('Mon petit-fils dit que les monstros de départ finissent à moitié humains. Ha ! Quelle époque…', { who: who });
    await UI.say('Tu sais ce qui me ferait plaisir ? Revoir une PUPUCE avant de mourir. On dit qu\'elles vivent dans les endroits les plus doux…', { who: who }); };
  TALK.pecheurQ = async function () { var who = 'PÊCHEUR MARCEL';
    if (F('qPeche')) { await UI.say('Un Maréviathan… J\'en rêve encore la nuit. Merci, petit.', { who: who }); return; }
    if (has(87)) { setF('qPeche'); await UI.say('C\'EST… UNE SARDINOU QUI A ÉVOLUÉ ?! Trente ans que je dis que c\'est possible et personne ne me croit !', { who: who }); give('bonbon', 3); give('eaumyst'); SND.caught(); await UI.say(S.name + ' reçoit 3 SUPER BONBONS et une EAU MYSTIQUE !'); return; }
    await UI.say('Au loin, il y a un îlot avec un sanctuaire. Il faudrait savoir nager pour y aller…', { who: who });
    await UI.say('Et tu sais quoi ? Les Sardinou… tout le monde s\'en moque. Mais moi je sais qu\'un jour, l\'une d\'elles deviendra un monstro des légendes. Montre-m\'en une, et je te récompense !', { who: who }); };
  TALK.collec = async function () { var who = 'COLLECTIONNEUR HUGO', n = Object.keys(S.caught).length;
    await UI.say('Je suis le plus grand fan de monstros de tout Mistro. Montre-moi ton Monstrodex ! Tu en as capturé ' + n + '.', { who: who });
    if (n >= 40 && !F('qCollec1')) { setF('qCollec1'); give('charmechroma'); SND.caught(); await UI.say('QUARANTE ?! Tu mérites ça : le CHARME CHROMA ! Les monstros qui brillent vont te suivre partout.', { who: who }); await UI.say(S.name + ' reçoit le CHARME CHROMA !'); }
    else if (n >= NDEX && !F('qCollec2')) { setF('qCollec2'); await UI.say('TOUS ?! Les ' + NDEX + ' ?! … Je ne peux pas garder ça pour moi.', { who: who }); var m = newMon(50, 50, { ot: S.name, shiny: true }); S.caught[50] = 1; if (S.party.length < 6) S.party.push(m); else S.box.push(m); SND.caught(); await UI.say(S.name + ' reçoit un PIXELOR DORÉ ✨ ! Il a un bug… en or.'); }
    else if (n < 40) await UI.say('Reviens quand tu en auras 40. J\'ai un cadeau qui brille…', { who: who });
    else await UI.say(n >= NDEX ? 'Tu as TOUT. Tu es une légende.' : 'Le jour où tu auras les ' + NDEX + '… reviens me voir. Vraiment.', { who: who }); };
  // ---------- REVANCHES DES CHAMPIONS (après être devenu Roi) ----------
  var RM = { rocco: ['ROCCO', 'Champion Rocco', 'gym1', [[22, 72], [49, 72], [89, 73], [43, 73], [21, 72], [90, 75]]],
    marine: ['MARINE', 'Championne Marine', 'gym2', [[47, 72], [26, 72], [77, 73], [53, 73], [6, 74], [87, 75]]],
    braise: ['BRAISE', 'Championne Braise', 'gym3', [[42, 72], [2, 73], [52, 74], [39, 74], [3, 75], [43, 76]]] };
  [4, 5, 6, 7, 8].forEach(function (k) { var G = GYM2[k]; RM['gym' + k] = [G.who, G.name, G.look, { 4: [[18, 74], [74, 75], [45, 76], [55, 76], [19, 77]], 5: [[30, 76], [46, 76], [79, 77], [32, 77], [65, 78]], 6: [[24, 77], [83, 77], [34, 78], [6, 78], [84, 79]], 7: [[27, 77], [47, 78], [26, 78], [77, 78], [28, 80]], 8: [[38, 79], [72, 79], [92, 79], [87, 80], [39, 80], [93, 82]] }[k]]; });
  async function rematch(key) { var r = RM[key]; await UI.say('Le nouveau Roi de Mistro dans mon arène… Tu viens pour une REVANCHE ? Mes monstros se sont entraînés tous les jours !', { who: r[0] });
    if (!await UI.yesno('Accepter la revanche ?')) { await UI.say('Quand tu veux. Je serai prêt.', { who: r[0] }); return; }
    if (await boss(null, r[1], r[2], r[3], 12000, 'Toujours aussi fort… Reviens quand tu veux !', { boss: 1, music: 'boss' })) { give('bonbon'); await UI.say('Tiens, un SUPER BONBON pour la peine.', { who: r[0] }); } }
  ['rocco', 'marine', 'braise'].forEach(function (k) { var f0 = TALK[k]; TALK[k] = async function (n) { if (F('roi')) return rematch(k); return f0(n); }; });
  var g0 = gymTalk; gymTalk = async function (n) { if (F('roi') && F('badge' + n)) return rematch('gym' + n); return g0(n); };
  // le Roi : revanche de la Ligue
  var roi0 = TALK.roi; TALK.roi = async function (n) {
    if (!F('roi')) return roi0(n);
    await UI.say('Revenu me défier sur mon ancien trône ? Ha ! Mes monstros attendaient ça.', { who: 'LE ROI QUETZAL' });
    if (!await UI.yesno('Revanche contre le Roi ?')) return;
    if (await boss(n, 'Le Roi Quetzal', 'roi', [[90, 80], [87, 80], [39, 81], [45, 79], [32, 79], [93, 82]], 30000, 'Tu restes le Roi. Et de loin.', { boss: 1, music: 'boss', bg: 'legend' })) { give('bonbon', 2); await UI.say('Prends 2 SUPER BONBONS. Un roi doit nourrir ses troupes.', { who: 'LE ROI QUETZAL' }); }
  };
  // le créateur (secret de fin)
  TALK.createur = async function (n) { var who = 'WALD';
    if (F('qWald')) { await UI.say('Merci d\'avoir joué à Monstro-Mistro jusqu\'au bout. Sans toi, ces monstros seraient encore oubliés. 💜', { who: who }); return; }
    await UI.say('Eh… tu m\'as trouvé. Moi c\'est WALD. C\'est moi qui ai créé Mistro et tous ces monstros.', { who: who });
    await UI.say('Tu as tout fini. Le Masque, le Conseil, le Roi… Il reste juste une chose : MOI.', { who: who });
    if (!await UI.yesno('Affronter le créateur ?')) { await UI.say('Je comprends. Reviens quand tu es prêt.', { who: who }); return; }
    if (await boss(n, 'Wald, le créateur', 'wald', [[3, 85], [6, 85], [9, 85], [65, 82], [90, 84], [93, 86]], 50000, 'GG. Vraiment GG. Tu as battu le créateur du jeu.', { boss: 1, music: 'boss', bg: 'legend' })) {
      setF('qWald'); SND.caught(); await UI.say('Prends ce CHARME CHROMA… et 5 SUPER BONBONS. Tu les mérites.', { who: who }); give('charmechroma'); give('bonbon', 5); await UI.say('Et si tu veux me suivre : @wald_off. À la prochaine, Roi de Mistro !', { who: who }); } };
  // ---------- CODE SECRET (↑ ↑ ↓ ↓ ← → ← → B A) ----------
  window.KONAMI = 0; var seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'], kp = 0;
  window.addEventListener('keydown', function (e) { kp = e.code === seq[kp] ? kp + 1 : (e.code === seq[0] ? 1 : 0); if (kp === seq.length) { kp = 0; window.KONAMI = 1; SND.level && SND.level(); var t = 0, L = UI.push({ draw: function (c, dt) { t += dt; c.save(); c.globalAlpha = Math.min(1, 3 - t); c.fillStyle = 'rgba(10,0,20,.8)'; c.fillRect(70, 200, 500, 70); c.strokeStyle = '#ffd040'; c.lineWidth = 3; c.strokeRect(70, 200, 500, 70); c.fillStyle = '#ffd040'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.fillText('✨ CODE SECRET ✨', 320, 228); c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.fillText('Les monstros chromatiques sont 32× plus fréquents !', 320, 254); c.restore(); if (t > 3) UI.remove(L); } }); } });
})();
// ---------- ÉCHANGES ENTRE POTES (code secret, relais public, rien à installer) ----------
(function () {
  function addNpc(map, d) { if (MAPS[map] && !(MAPS[map].npcs || []).some(function (q) { return q.id === d.id; })) (MAPS[map].npcs = MAPS[map].npcs || []).push(d); }
  ART.LOOK.troc = { skin: '#c88a60', hair: '#40e0c0', shirt: '#7038f8', pants: '#2a2a3a', zip: 1, acc: '#40e0c0', fem: 1, pony: 1, goggles: '#ff3f8e' };
  addNpc('centre', { id: 'echange', x: 10, y: 5, dir: 2, look: 'troc', talk: 'echange' });
  function clean(o) { // un monstro reçu est reconstruit proprement : rien de bizarre ne peut entrer dans la sauvegarde
    if (!o || typeof o !== 'object') return null; var id = o.id | 0, lv = Math.max(1, Math.min(100, o.lvl | 0)); if (!(id >= 1 && id <= NDEX && SP[id])) return null;
    var m = newMon(id, lv, { nat: (o.nat | 0) % 25, shiny: !!o.shiny }); if (Array.isArray(o.iv) && o.iv.length === 6) m.iv = o.iv.map(function (v) { return Math.max(0, Math.min(31, v | 0)); });
    if (Array.isArray(o.ev) && o.ev.length === 6) m.ev = o.ev.map(function (v) { return Math.max(0, Math.min(252, v | 0)); });
    if (o.sex === 'm' || o.sex === 'f') m.sex = SP[id][5] < 0 ? '' : o.sex; if (typeof o.nick === 'string') m.nick = o.nick.slice(0, 12); m.ot = typeof o.ot === 'string' ? o.ot.slice(0, 12) : '???';
    if (Array.isArray(o.moves)) { var mv = o.moves.filter(function (q) { return q && MOVES[q.m]; }).slice(0, 4).map(function (q) { return { m: q.m, pp: MOVES[q.m][5] }; }); if (mv.length) m.moves = mv; }
    if (o.item && ITEMS[o.item] && ITEMS[o.item][3].hold) m.item = o.item; m.exp = expFor(id, lv); refresh(m); m.hp = m.s[0]; m.st = null; return m; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function fetchP(k) { return new Promise(function (r) { if (!window.NET) return r(null); NET.fetch(k, function (o) { r(o); }); }); }
  function storeP(k, o) { return new Promise(function (r) { if (!window.NET) return r(false); NET.store(k, o, function (ok) { r(ok); }); }); }
  TALK.echange = async function () { var who = 'TROQUEUSE LUNA';
    if (!window.NET) { await UI.say('Le relais d\'échange ne répond pas. Vérifie ta connexion internet !', { who: who }); return; }
    await UI.say('Salut ! Ici on ÉCHANGE des monstros entre potes. Choisis un code secret à 4 chiffres, ton pote met le même, et c\'est parti !', { who: who });
    if (S.party.length < 2) { await UI.say('Il te faut au moins 2 monstros dans ton équipe pour échanger.', { who: who }); return; }
    var code = ''; for (var d = 0; d < 4; d++) { var c = await UI.choose(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], { x: 520, y: 60, w: 100 }); if (c < 0) return; code += c; }
    var i = await partyScreen({ pickOnly: 1, title: 'QUEL MONSTRO ÉCHANGER ?' }); if (i < 0) return;
    if (S.party.filter(function (m, k) { return k !== i && m.hp > 0; }).length < 1) { await UI.say('Garde au moins un monstro en forme !', { who: who }); return; }
    var mine = S.party[i], me = S.tid || (S.tid = Math.random().toString(36).slice(2, 10)), K = 'mmx1/' + code + '/', now = Date.now();
    var a = await fetchP(K + 'A'), role = (!a || a.done || a.cancel || now - (a.t || 0) > 600000 || a.who === me) ? 'A' : 'B', other = role === 'A' ? 'B' : 'A';
    await storeP(K + role, { who: me, t: now, name: S.name, mon: mine, ok: 0 });
    await UI.say('Code ' + code + '. On attend ton pote… (jusqu\'à 2 minutes)', { who: who, auto: 1.2 });
    var o = null; for (var w = 0; w < 40 && !o; w++) { var r = await fetchP(K + other); if (r && r.mon && !r.done && !r.cancel && r.who !== me && Date.now() - (r.t || 0) < 600000) o = r; else await wait(3000); }
    if (!o) { await storeP(K + role, { cancel: 1, t: Date.now() }); await UI.say('Personne n\'est venu… Réessaie avec le même code en même temps que ton pote !', { who: who }); return; }
    var got = clean(o.mon); if (!got) { await storeP(K + role, { cancel: 1, t: Date.now() }); await UI.say('Le monstro reçu est abîmé… Échange annulé.', { who: who }); return; }
    if (!await UI.yesno((o.name || 'Ton pote') + ' propose ' + SP[got.id][0].toUpperCase() + ' Nv' + got.lvl + (got.shiny ? ' ✨' : '') + '. Échanger contre ' + monName(mine).toUpperCase() + ' ?')) { await storeP(K + role, { cancel: 1, t: Date.now() }); await UI.say('Échange annulé.', { who: who }); return; }
    await storeP(K + role, { who: me, t: Date.now(), name: S.name, mon: mine, ok: 1 });
    var okk = false; for (var w2 = 0; w2 < 30 && !okk; w2++) { var r2 = await fetchP(K + other); if (r2 && (r2.ok || r2.done)) okk = true; else if (r2 && r2.cancel) break; else await wait(2500); }
    if (!okk) { await storeP(K + role, { cancel: 1, t: Date.now() }); await UI.say('Ton pote n\'a pas confirmé. Échange annulé, tu gardes ton monstro.', { who: who }); return; }
    var k2 = S.party.indexOf(mine); if (k2 < 0) return; S.party[k2] = got; S.seen[got.id] = S.caught[got.id] = 1; SND.caught();
    await UI.say(monName(mine).toUpperCase() + ' part chez ' + (o.name || 'ton pote') + '… et ' + SP[got.id][0].toUpperCase() + ' arrive !');
    setTimeout(function () { storeP(K + role, { done: 1, t: Date.now() }); }, 4000);
    if (typeof saveGame === 'function') saveGame();
    var to = evoOf(got); if (to) { BB = { evo: [] }; await evolve(got, to); BB = null; } };
})();
// ---------- objets du décor qu'on peut utiliser (A devant) : café, frigo, distributeur, étagère, canapé ----------
var TILEACT = {
  '&': async function () {
    if (S.money < 50) { await UI.say('Un café coûte 50 P… Tu n\'as pas assez.'); return; }
    if (!await UI.yesno('Une machine à café. Un café bien chaud pour 50 P ?')) return;
    S.money -= 50; SND.heal && SND.heal();
    S.party.forEach(function (m) { if (m.hp > 0) m.hp = Math.min(m.s[0], m.hp + Math.ceil(m.s[0] * .15)); });
    var l = ['Bzzz… blub blub… Un café noir comme une nuit à la Grotte Mistro. Ton équipe se sent requinquée !', 'Tu bois ton café. Ton premier monstro renifle la tasse… et éternue. Tout le monde se réveille !', 'Le café est brûlant. Tes monstros regardent la vapeur, fascinés. Ils récupèrent un peu de forces.', 'La machine fait un bruit de dragon. Le café est parfait. +15 % de PV pour ton équipe !'];
    await UI.say(l[(S.steps + S.money) % l.length]); S.coffee = (S.coffee || 0) + 1;
    if (S.coffee === 10) { give('bonbon'); await UI.say('C\'est ton 10e café ! La machine te donne un SUPER BONBON en cadeau de fidélité. ☕'); }
  },
  '%': async function () {
    var c = await UI.choose(['Soda Mistro · 300 P', 'Limonade Fiesta · 500 P', 'Rien'], { x: 360, y: 230, w: 270 });
    var it = c === 0 ? 'soda' : c === 1 ? 'limonade' : null; if (!it) return; var pr = ITEMS[it][1];
    if (S.money < pr) { await UI.say('Pas assez d\'argent…'); return; }
    S.money -= pr; give(it); SND.ball && SND.ball(); await UI.say('Clonk ! Une ' + ITEMS[it][0].toUpperCase() + ' tombe dans le bac. Elle est glacée !');
  },
  '^': async function () {
    if (S.money < 300) { await UI.say('Le distributeur à surprises coûte 300 P. Tu n\'as pas assez.'); return; }
    if (!await UI.yesno('Un distributeur à surprises ! Tourner la manivelle pour 300 P ?')) return;
    S.money -= 300; SND.whoosh && SND.whoosh();
    var r = R(), it = r < .04 ? 'bonbon' : r < .1 ? 'hyperball' : r < .25 ? 'baiesitrus' : r < .4 ? 'superball' : r < .55 ? 'superpotion' : r < .7 ? 'baiesoin' : r < .85 ? 'soda' : 'ball';
    if (!ITEMS[it]) it = 'potion'; give(it); SND.caught && SND.caught(); await UI.say('Crrr… crrr… POP ! Une boule roule jusqu\'à toi : ' + ITEMS[it][0].toUpperCase() + (it === 'bonbon' ? ' !!! LE GROS LOT !' : ' !'));
  },
  '@': async function () { var l = ['Des étagères pleines de flacons : Potions, Super Potions, Total Soin… Ça sent le désinfectant à la fraise.', 'Une petite étiquette : « Ne pas donner de Super Bonbon à un Sardinou. Il ne le mérite pas. »', 'Des boîtes de « Poudre Énergie »… Le vendeur dit que c\'est très amer.', 'Un flacon rose avec écrit « Parfum de Pupuce ». Il est vide. Quelqu\'un l\'a tout utilisé.']; await UI.say(l[(P.x * 3 + P.y + S.steps) % l.length]); },
  '!': async function () { var l = ['Tu t\'assois sur le canapé. Il est trop moelleux. Tu as failli t\'endormir.', 'Il y a une pièce coincée entre deux coussins… 10 P !', 'Le canapé a gardé la forme d\'un gros Champiboxe. Quelqu\'un s\'est beaucoup reposé ici.']; var k = (S.steps + P.x) % l.length; if (k === 1) { if (!S.sofa) { S.sofa = 1; S.money += 10; } else k = 0; } await UI.say(l[k]); }
};
// ---------- INTROS DE COMBAT, DÉCORS PAR ZONE, CINÉMATIQUES DES GROSSES ATTAQUES ----------
(function () {
  var TYCOL = { roche: '#b09060', eau: '#3a90e0', feu: '#ff6020', elec: '#ffd020', psy: '#c060f0', combat: '#e03030', glace: '#9ae0ff', dragon: '#7038f8', roi: '#ffd040' };
  var ARTY = { arene1: 'roche', arene2: 'eau', arene3: 'feu', arene4: 'elec', arene5: 'psy', arene6: 'combat', arene7: 'glace', arene8: 'dragon', palais: 'roi' };
  var TYN = { roche: 'ARÈNE ROCHE', eau: 'ARÈNE EAU', feu: 'ARÈNE FEU', elec: 'ARÈNE ÉLECTRIQUE', psy: 'ARÈNE DES ÉTOILES', combat: 'ARÈNE DE CATCH', glace: 'ARÈNE GLACE', dragon: 'ARÈNE DRAGON', roi: 'PALAIS DU ROI' };
  // décor de combat selon la zone
  var rb1 = runBattle;
  runBattle = function (o) {
    if (!o.bg || o.bg === 'route') { var b = MAP.biome, id = MAP.id || ''; o.bg = b === 'desert' ? 'desert' : (MAP.ground === 'n' || id === 'ville7' || id === 'route7') ? 'snow' : b === 'jungle' ? 'forest' : (/route4|ville4/.test(id) ? 'beach' : 'route'); if (P.surf) o.bg = 'water'; }
    if (ARTY[MAP.id] && o.trainer) o.bg = 'gym';
    return rb1(o);
  };
  // intro « VS » des champions, du Conseil, du rival et des boss
  function vsIntro(tr, short) { var TO = short ? 1.15 : 2.25;
    var ty = ARTY[MAP.id] || (/Dylan/.test(tr.name) ? 'rival' : /Masque|Brouill/.test(tr.name) ? 'nox' : tr.boss ? 'boss' : 'dresseur'), col = TYCOL[ty] || (ty === 'rival' ? '#3a7ae0' : ty === 'nox' ? '#9a40ff' : ty === 'dresseur' ? ((ZPAL[zoneKind()] || ZPAL.route)[0]) : '#ff3f8e');
    var me = GFX.trainerArt('hero'), him = GFX.trainerArt(tr.look), him2 = tr.look2 ? GFX.trainerArt(tr.look2) : null, t = 0, hit = 0, lab = TYN[ty] || (ty === 'rival' ? 'RIVAL' : ty === 'nox' ? 'BROUILLEURS' : ty === 'dresseur' ? 'DRESSEUR' : 'BOSS');
    function sil(img, colr) { var k2 = '_s' + colr; if (img[k2]) return img[k2]; var o = document.createElement('canvas'); o.width = img.width; o.height = img.height; var x = o.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = colr; x.fillRect(0, 0, o.width, o.height); return (img[k2] = o); }
    SND.whoosh && SND.whoosh();
    return new Promise(function (res) { var L = UI.push({ draw: function (c, dt) { t += dt; var X0 = -107, W = 854, H = 480, k = Math.min(1, t * 2.6), e = 1 - Math.pow(1 - k, 3), out = t > TO ? Math.min(1, (t - TO) * 4) : 0, i;
      c.save(); c.fillStyle = '#0a0410'; c.fillRect(X0, 0, W, H);
      // deux moitiés en biais : bleu (toi) / couleur de l'adversaire, séparées par un éclair blanc
      var sp = (1 - e) * 500, mx = 320 + Math.sin(t * 2) * 4;
      c.save(); c.translate(-sp, 0); var g1 = c.createLinearGradient(X0, 0, mx, 0); g1.addColorStop(0, '#0a1a60'); g1.addColorStop(1, '#2f7ae8'); c.fillStyle = g1; c.beginPath(); c.moveTo(X0, 0); c.lineTo(mx + 70, 0); c.lineTo(mx - 70, H); c.lineTo(X0, H); c.fill(); c.restore();
      c.save(); c.translate(sp, 0); var g2 = c.createLinearGradient(mx, 0, X0 + W, 0); g2.addColorStop(0, col); g2.addColorStop(1, '#200a30'); c.fillStyle = g2; c.beginPath(); c.moveTo(mx + 70, 0); c.lineTo(X0 + W, 0); c.lineTo(X0 + W, H); c.lineTo(mx - 70, H); c.fill(); c.restore();
      // lignes de vitesse qui partent du centre
      c.save(); c.translate(mx, 240); for (i = 0; i < 40; i++) { var an = i / 40 * 6.283 + t * .3, r0 = 60 + ((i * 53 + t * 900) % 500); c.strokeStyle = 'rgba(255,255,255,' + (.06 + (i % 3) * .04) + ')'; c.lineWidth = 2 + (i % 3) * 2; c.beginPath(); c.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); c.lineTo(Math.cos(an) * (r0 + 120), Math.sin(an) * (r0 + 120)); c.stroke(); } c.restore();
      // éclair central
      c.save(); c.shadowColor = '#fff'; c.shadowBlur = 24; c.fillStyle = '#fff'; c.beginPath(); var zz = [[70, 0], [20, 150], [50, 160], [-10, 330], [20, 335], [-70, 480], [-60, 480], [-30, 340], [-60, 330], [0, 170], [-30, 160], [80, 0]]; zz.forEach(function (q, n) { var yy2 = q[1] * Math.min(1, e * 1.4); n ? c.lineTo(mx + q[0] * .5, yy2) : c.moveTo(mx + q[0] * .5, yy2); }); c.fill(); c.restore();
      // artworks : silhouette blanche puis couleur (comme les vieux jeux), ombre décalée de la couleur de l'équipe
      var rev = Math.min(1, Math.max(0, (t - .45) * 3));
      function art(img, x, y, hh, flip, tc, dx) { var ww = hh * img.width / img.height; c.save(); c.translate(x + dx, y); if (flip) c.scale(-1, 1);
        c.globalAlpha = .55; c.drawImage(sil(img, tc), -ww / 2 + 14, -hh + 8, ww, hh); c.globalAlpha = 1;
        c.drawImage(img, -ww / 2, -hh, ww, hh); if (rev < 1) { c.globalAlpha = 1 - rev; c.drawImage(sil(img, '#ffffff'), -ww / 2, -hh, ww, hh); } c.restore(); }
      var bob = Math.sin(t * 3) * 3;
      art(me, 120, 520 + bob, 470, false, '#60b0ff', -(1 - e) * 420);
      if (him2) { art(him2, 640, 520 - bob, 430, true, col, (1 - e) * 460); art(him, 500, 512 - bob, 455, true, col, (1 - e) * 420); } else art(him, 560, 512 - bob, 470, true, col, (1 - e) * 420);
      // bandeaux des noms
      function band(x, y, wdt, txt, sub, cl, dir) { c.save(); c.translate(x + dir * (1 - e) * 600, y); c.transform(1, 0, -.25, 1, 0, 0); c.fillStyle = 'rgba(10,4,20,.85)'; c.fillRect(0, 0, wdt, 46); c.fillStyle = cl; c.fillRect(0, 0, 7, 46); c.fillRect(0, 42, wdt, 4); c.restore();
        c.save(); c.translate(x + dir * (1 - e) * 600 + 18, y); c.fillStyle = '#fff'; c.font = 'italic 900 26px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top'; c.shadowColor = cl; c.shadowBlur = 10; c.fillText(txt, 0, 7); if (sub) { c.font = 'bold 12px sans-serif'; c.fillStyle = cl; c.shadowBlur = 0; c.fillText(sub, 4, -14); } c.restore(); }
      band(-80, 400, 290, S.name || 'Toi', '', '#60b0ff', -1); band(470, 40, 290, tr.name, lab, col, 1);
      if (t > .35) { if (!hit) { hit = 1; SND.hit && SND.hit(1); GFX.shake && 0; } var vk = Math.min(1, (t - .35) * 6), sc = 1 + (1 - vk) * 2.5 + Math.sin(t * 20) * .02; c.save(); c.translate(mx, 240); c.scale(sc, sc); c.rotate(-.12); c.font = 'italic 900 104px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 14; c.strokeStyle = '#140a1c'; c.strokeText('VS', 0, 0); var gv = c.createLinearGradient(0, -50, 0, 50); gv.addColorStop(0, '#fff8c0'); gv.addColorStop(.5, '#ffc020'); gv.addColorStop(1, '#ff5020'); c.fillStyle = gv; c.shadowColor = '#ffb020'; c.shadowBlur = 30; c.fillText('VS', 0, 0); c.restore();
        if (t < .55) { c.fillStyle = 'rgba(255,255,255,' + (1 - (t - .35) * 5) + ')'; c.fillRect(X0, 0, W, H); } }
      if (out) { c.fillStyle = 'rgba(255,255,255,' + out + ')'; c.fillRect(X0, 0, W, H); }
      c.restore(); if (t > TO + .25) { UI.remove(L); res(); } } }); });
  }

  // intro des combats sauvages : couleurs et formes selon la zone (feuilles, vagues, sable, flocons, éclats de roche)
  var ZPAL = { route: ['#3fae4a', '#0e2a12', '#c8ff8a', 'leaf'], forest: ['#2f8a3a', '#08200c', '#9cff6a', 'leaf'], water: ['#2a7ae0', '#061c3a', '#bfe8ff', 'wave'], beach: ['#20b8c8', '#05283a', '#fff0b0', 'wave'], desert: ['#e09a30', '#3a1c06', '#fff0a0', 'sand'], snow: ['#9ad8ff', '#16304a', '#ffffff', 'snow'], cave: ['#8a6a50', '#140c08', '#ffd8a0', 'rock'], ash: ['#c05030', '#1a0806', '#ffb060', 'rock'], nox: ['#9a40ff', '#12041e', '#c0ff60', 'rock'], tower: ['#7a50d0', '#0c061a', '#e0d0ff', 'rock'] };
  function zoneKind() { var b = MAP.biome, id = MAP.id || ''; if (P.surf) return 'water'; if (/grotte|mine/.test(id)) return 'cave'; if (/cendre|volcan/.test(id) || b === 'volcan') return 'ash'; if (/terres|nox/.test(id)) return 'nox'; if (/tour/.test(id)) return 'tower'; return b === 'desert' ? 'desert' : (MAP.ground === 'n' || /ville7|route7/.test(id)) ? 'snow' : b === 'jungle' || b === 'pine' ? 'forest' : (/route4|ville4|lagune/.test(id) ? 'beach' : 'route'); }
  function shape(c, k, s, t) { c.beginPath();
    if (k === 'leaf') { c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .7, s, 0); c.quadraticCurveTo(0, s * .7, -s, 0); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-s * .9, 0); c.lineTo(s * .9, 0); c.stroke(); }
    else if (k === 'snow') { c.lineWidth = s * .18; c.lineCap = 'round'; c.strokeStyle = c.fillStyle; for (var i = 0; i < 6; i++) { var a = i * 1.047; c.moveTo(0, 0); c.lineTo(Math.cos(a) * s, Math.sin(a) * s); c.moveTo(Math.cos(a) * s * .55, Math.sin(a) * s * .55); c.lineTo(Math.cos(a + .5) * s * .8, Math.sin(a + .5) * s * .8); } c.stroke(); }
    else if (k === 'sand') { c.ellipse(0, 0, s * 1.4, s * .22, 0, 0, 7); c.fill(); }
    else if (k === 'wave') { c.arc(0, 0, s * .55, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-s * .18, -s * .18, s * .16, 0, 7); c.fill(); }
    else { c.moveTo(0, -s); c.lineTo(s * .7, -s * .2); c.lineTo(s * .4, s * .8); c.lineTo(-s * .6, s * .6); c.lineTo(-s * .8, -s * .3); c.closePath(); c.fill(); } }
  function wildIntro() { var z = ZPAL[zoneKind()] || ZPAL.route, col = z[0], dark = z[1], lite = z[2], sk = z[3], t = 0, P0 = [];
    for (var i = 0; i < 70; i++) P0.push({ a: Math.random() * 6.283, r: 420 + Math.random() * 300, s: 10 + Math.random() * 20, sp: .8 + Math.random() * .6, rot: Math.random() * 6 });
    SND.whoosh && SND.whoosh();
    return new Promise(function (res) { var L = UI.push({ draw: function (c, dt) { t += dt; var X0 = -107, W = 854, H = 480, i;
      c.save();
      if (t < .42) { var on = Math.sin(t * 24) > 0; c.fillStyle = on ? lite : col; c.globalAlpha = on ? .85 : .45; c.fillRect(X0, 0, W, H); c.globalAlpha = 1; }
      else {
        var k = Math.min(1, (t - .42) / .62), e = k * k * (3 - 2 * k);
        // bandes de couleur de la zone qui balaient l'écran en biais
        c.save(); c.translate(320, 240); c.rotate(sk === 'wave' ? 0 : -.35);
        for (i = 0; i < 14; i++) { var y = -360 + i * 52, dir = i % 2 ? 1 : -1, w = 1300 * Math.min(1, e * 1.3 - i * .02);
          var g = c.createLinearGradient(-650, 0, 650, 0); g.addColorStop(0, dark); g.addColorStop(.5, i % 3 ? dark : col); g.addColorStop(1, dark); c.fillStyle = g;
          if (sk === 'wave') { c.beginPath(); var x0 = dir > 0 ? -650 : 650 - w; c.moveTo(x0, y); for (var xx = 0; xx <= w; xx += 26) c.lineTo(x0 + xx, y + Math.sin((x0 + xx) * .03 + t * 9) * 8); c.lineTo(x0 + w, y + 54); c.lineTo(x0, y + 54); c.fill(); }
          else c.fillRect(dir > 0 ? -650 : 650 - w, y, w, 54);
          c.fillStyle = lite; c.globalAlpha = .55; c.fillRect(dir > 0 ? -650 + w - 5 : 650 - w, y, 5, 54); c.globalAlpha = 1; }
        c.restore();
        // formes de la zone aspirées en spirale vers le centre
        c.fillStyle = lite; for (i = 0; i < P0.length; i++) { var q = P0[i], r = q.r * (1 - Math.min(1, e * q.sp)), a = q.a + e * 3; if (r < 8) continue; c.save(); c.translate(320 + Math.cos(a) * r, 240 + Math.sin(a) * r * .8); c.rotate(q.rot + t * 5); c.globalAlpha = .9; c.fillStyle = i % 4 ? lite : col; shape(c, sk, q.s, t); c.restore(); }
        // iris qui se referme + lueur au centre
        var rr = Math.max(0, 560 * (1 - e)); c.fillStyle = dark; c.beginPath(); c.rect(X0, 0, W, H); c.arc(320, 240, rr, 0, 7, true); c.globalAlpha = Math.min(1, e * 1.4); c.fill('evenodd'); c.globalAlpha = 1;
        c.strokeStyle = lite; c.lineWidth = 6; c.shadowColor = lite; c.shadowBlur = 20; c.beginPath(); c.arc(320, 240, rr + 2, 0, 7); c.stroke(); c.shadowBlur = 0;
        if (k >= 1) { c.fillStyle = dark; c.fillRect(X0, 0, W, H); var g2 = c.createRadialGradient(320, 240, 0, 320, 240, 200); g2.addColorStop(0, lite); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = Math.max(0, 1 - (t - 1.04) * 5); c.fillStyle = g2; c.fillRect(X0, 0, W, H); c.globalAlpha = 1; }
      }
      c.restore(); if (t > 1.2) { UI.remove(L); res(); } } }); }); }
  var tr0 = transition;

  // ÉCRAN VS SUR LA CARTE (comme les jeux de monstres récents) : traits de lumière, bande au milieu de l'écran, ta tête et la sienne, VS
  function mapVS(tr) { var A = null, Bp = null, B2 = null; try { A = GFX.bustArt('hero', 'L'); Bp = GFX.bustArt(tr.look, 'R'); if (tr.look2) B2 = GFX.bustArt(tr.look2, 'R'); } catch (e) { console.warn(e); }
    var boss = !!tr.boss, mean = ART.LOOK[tr.look] && ART.LOOK[tr.look].mean, TO = boss ? 2.6 : 2.05, col = boss ? ['#ff9a3a', '#ffe28a'] : mean ? ['#ff3a5a', '#ffb0b8'] : ['#40a8ff', '#c8ecff'];
    var sil = null; if (Bp) { sil = ART.cv(Bp.width, Bp.height); var sx = sil.getContext('2d'); sx.drawImage(Bp, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#0c0614'; sx.fillRect(0, 0, sil.width, sil.height); }
    var streaks = []; for (var i = 0; i < 16; i++) streaks.push({ y: 30 + Math.random() * 420, h: 3 + Math.random() * 14, sp: 1600 + Math.random() * 2200, d: Math.random() * .35, l: 120 + Math.random() * 360 });
    SND.whoosh && SND.whoosh(); setTimeout(function () { SND.slam && SND.slam(); }, boss ? 900 : 650);
    return new Promise(function (res) { var t = 0, L = UI.push({ draw: function (c, dt) { t += dt; var X0 = -107, W = 854, i;
      // 1) traits de lumière qui traversent l'écran par-dessus la carte
      c.save(); c.globalCompositeOperation = 'lighter'; streaks.forEach(function (s) { var x = X0 + (t - s.d) * s.sp - s.l; if (x > X0 + W || t < s.d) return; var g = c.createLinearGradient(x, 0, x + s.l, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(255,245,220,.85)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(x, s.y, s.l, s.h); }); c.restore();
      // 2) la bande du milieu s'ouvre
      var ko = Math.min(1, Math.max(0, (t - .18) / .22)), eo = 1 - Math.pow(1 - ko, 3), bh = 190 * eo, by = 240 - bh / 2; if (ko <= 0) { if (t > TO) { UI.remove(L); res(); } return; }
      var gb = c.createLinearGradient(0, by, 0, by + bh); gb.addColorStop(0, '#12061e'); gb.addColorStop(.5, '#2a1240'); gb.addColorStop(1, '#12061e'); c.fillStyle = gb; c.fillRect(X0, by, W, bh);
      c.save(); c.beginPath(); c.rect(X0, by, W, bh); c.clip();
      var gl = c.createRadialGradient(320, 240, 10, 320, 240, 420); gl.addColorStop(0, col[0] + '88'); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(X0, by, W, bh);
      for (i = 0; i < 30; i++) { var yy = by + ((i * 53) % 190) * eo, xx = ((i * 131 + t * (900 + (i % 5) * 300)) % (W + 400)) + X0 - 200; c.fillStyle = 'rgba(255,255,255,' + (.08 + (i % 4) * .06) + ')'; c.fillRect(xx, yy, 80 + (i % 5) * 50, 2 + (i % 3)); }
      // 3) les têtes : toi à gauche, lui à droite (d'abord en ombre, puis en couleur dans un éclair)
      var ka = Math.min(1, Math.max(0, (t - .3) / .35)), ea = 1 - Math.pow(1 - ka, 3), sz = 205;
      if (A) c.drawImage(A, X0 + 50 - (1 - ea) * 420 + t * 6, 240 - sz / 2 + 4, sz, sz);
      var kb = Math.min(1, Math.max(0, (t - .38) / .35)), eb = 1 - Math.pow(1 - kb, 3), rev = t > (boss ? .95 : .72);
      if (B2) c.drawImage(rev ? B2 : sil, 747 - 40 - sz - 150 + (1 - eb) * 420 - t * 6, 240 - sz / 2 + 14, sz * .9, sz * .9);
      if (Bp) c.drawImage(rev || !sil ? Bp : sil, 747 - 50 - sz + (1 - eb) * 420 - t * 6, 240 - sz / 2 + 4, sz, sz);
      c.restore();
      c.fillStyle = col[1]; c.fillRect(X0, by - 3, W, 3); c.fillRect(X0, by + bh, W, 3);
      // noms
      if (ka > .6) { c.save(); c.font = 'italic 900 17px sans-serif'; c.lineWidth = 5; c.strokeStyle = '#12061e'; c.textAlign = 'left'; c.strokeText(String(S.name || 'TOI').toUpperCase(), X0 + 60, by + bh - 14); c.fillStyle = '#fff'; c.fillText(String(S.name || 'TOI').toUpperCase(), X0 + 60, by + bh - 14);
        c.textAlign = 'right'; c.strokeText(tr.name.toUpperCase(), 747 - 60, by + bh - 14); c.fillStyle = col[1]; c.fillText(tr.name.toUpperCase(), 747 - 60, by + bh - 14); c.restore(); }
      // 4) VS au centre avec éclair
      var kv = Math.max(0, t - .55); if (kv > 0) { var sc = kv < .18 ? 2.4 - kv / .18 * 1.4 : 1 + Math.sin(t * 9) * .03; c.save(); c.translate(320, 240); c.rotate(-.08); c.scale(sc, sc);
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -95); c.lineTo(16, -8); c.lineTo(-8, -4); c.lineTo(18, 95); c.stroke();
        c.font = 'italic 900 92px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 14; c.strokeStyle = '#12061e'; c.strokeText('VS', 0, 0);
        var gv = c.createLinearGradient(0, -46, 0, 46); gv.addColorStop(0, '#fffbe0'); gv.addColorStop(.5, '#ffc828'); gv.addColorStop(1, '#ff5a20'); c.fillStyle = gv; c.shadowColor = col[0]; c.shadowBlur = 34; c.fillText('VS', 0, 0); c.restore(); }
      if (rev && t < (boss ? 1.05 : .82)) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(X0, by, W, bh); }
      // 5) éclair blanc et on part au combat
      if (t > TO - .25) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, (t - TO + .25) / .25) + ')'; c.fillRect(X0, 0, W, 480); }
      if (t > TO) { UI.remove(L); res(); } } }); }); }
  function quickFlash() { SND.whoosh && SND.whoosh(); return new Promise(function (res) { var t = 0, L = UI.push({ draw: function (c, dt) { t += dt; var k = Math.min(1, t / .35); for (var i = 0; i < 14; i++) { var y = i * 35, w = 854 * Math.min(1, k * 1.4 - (i % 3) * .12); c.fillStyle = i % 2 ? 'rgba(255,255,255,.95)' : 'rgba(255,230,200,.9)'; c.fillRect(i % 2 ? -107 : 747 - Math.max(0, w), y, Math.max(0, w), 36); } if (t > .45) { UI.remove(L); res(); } } }); }); }
  transition = function (kind) { try { if (kind === 'trainer' && BB && BB.tr) { var trr = BB.tr; return GFX.trainerWait(['hero', trr.look, trr.look2], 9000).then(function () { return mapVS(trr); }); } if (!kind || kind === 'wild') return wildIntro(); } catch (e) { console.warn(e); } return tr0(kind); };
  // cinématique des attaques signatures / très puissantes
  var SIG = { pyrolunettes: 1, moustachefouet: 1, dentunique: 1, dentdor: 1, chaosmonstro: 2, harmonie: 2, omnirayon: 2, plumesacree: 2, teteolmec: 2, calin: 1, luchador: 1, coulee: 1, dracometeore: 1, raidrats: 1, chantancetres: 1, afrosplash: 1, regardceleste: 1 };
  var TCOL = { normal: '#d8d0c0', feu: '#ff6a20', eau: '#3a90ff', plante: '#50d040', elec: '#ffd820', glace: '#90e8ff', combat: '#e03a2a', poison: '#b040e0', sol: '#d0a050', vol: '#a0b0ff', psy: '#ff50b0', insecte: '#a0c020', roche: '#b09a60', spectre: '#7a50d0', dragon: '#7038f8', tenebres: '#5a4060', acier: '#c0c8d8', fee: '#ff90d0' };
  function cutIn(side, mv, lvl) {
    var M = MOVES[mv], b = side === 'me' ? BB.P : BB.F, col = TCOL[M[1]] || '#ff3f8e', pic = GFX.monPic(b.m.id, false, b.m.shiny), t = 0, dur = lvl === 2 ? 1.7 : 1.15;
    SND.whoosh && SND.whoosh(); if (lvl === 2 && SND.roar) SND.roar(b.m.id);
    return new Promise(function (res) { var L = UI.push({ draw: function (c, dt) { t += dt; var X0 = -107, W = 854, k = Math.min(1, t * 5), out = t > dur - .2 ? Math.min(1, (t - dur + .2) * 5) : 0, e = 1 - Math.pow(1 - k, 3);
      c.save(); c.globalAlpha = 1 - out; c.fillStyle = 'rgba(5,0,12,' + (.55 * e) + ')'; c.fillRect(X0, 0, W, 480);
      c.translate(320, 230); c.rotate(-.12); var bw = W * 1.4 * e; var g = c.createLinearGradient(-bw / 2, 0, bw / 2, 0); g.addColorStop(0, '#120418'); g.addColorStop(.5, col); g.addColorStop(1, '#120418'); c.fillStyle = g; c.fillRect(-bw / 2, -78, bw, 156);
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-bw / 2, -82, bw, 4); c.fillRect(-bw / 2, 78, bw, 4);
      for (var i = 0; i < 26; i++) { var yy = -74 + (i * 47) % 148, xx = ((i * 97 + t * 2200) % (W + 300)) - W / 2 - 150; c.fillStyle = 'rgba(255,255,255,' + (.15 + (i % 3) * .1) + ')'; c.fillRect(xx, yy, 60 + (i % 4) * 40, 2); }
      var px = side === 'me' ? -260 + (1 - e) * -300 + t * 20 : 120 + (1 - e) * 300 - t * 20; c.save(); c.translate(px + 70, 0); if (side !== 'me') c.scale(-1, 1); c.drawImage(pic, -125, -150, 250, 250); c.restore();
      c.textAlign = side === 'me' ? 'left' : 'right'; var tx = side === 'me' ? -80 : 80; c.font = 'italic 900 40px sans-serif'; c.lineWidth = 8; c.strokeStyle = '#120418'; c.strokeText(M[0].toUpperCase(), tx, 18); c.shadowColor = col; c.shadowBlur = 24; var gt = c.createLinearGradient(0, -14, 0, 22); gt.addColorStop(0, '#ffffff'); gt.addColorStop(1, '#ffe0f4'); c.fillStyle = gt; c.fillText(M[0].toUpperCase(), tx, 18); c.shadowBlur = 0;
      c.font = 'bold 13px sans-serif'; c.fillStyle = '#ffe070'; c.fillText(SIG[mv] ? (lvl === 2 ? '★ ATTAQUE LÉGENDAIRE ★' : '★ ATTAQUE SIGNATURE ★') : 'ATTAQUE PUISSANTE', tx, -30);
      c.restore(); if (t > dur) { UI.remove(L); res(); } } }); });
  }
  function aura(col, dur) { var t = 0, L = UI.push({ draw: function (c, dt) { t += dt; var a = Math.sin(Math.min(1, t / dur) * Math.PI); c.save(); var g = c.createRadialGradient(320, 240, 80, 320, 240, 520); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col); c.globalAlpha = .55 * a; c.fillStyle = g; c.fillRect(-107, 0, 854, 480); c.restore(); if (t > dur) UI.remove(L); } }); }
  var LCIN = { chaosmonstro: 'chaos', harmonie: 'harmony', omnirayon: 'omni', plumesacree: 'plume', teteolmec: 'olmec' };
  var at0 = GFX.attack;
  GFX.attack = async function (side, mv) {
    var M = MOVES[mv]; if (!M || !BB || !BB.P || !BB.F) return at0(side, mv);
    if (BB.hitN > 0 && GFX.attackQuick) return GFX.attackQuick(side, mv); // attaque à coups multiples : bandeau et mise en scène une seule fois, puis coups rapides
    var lvl = SIG[mv] || (M[3] >= 100 ? 1 : 0);
    if (lvl && !(BB.cin && BB.cin[side + mv] > 2)) { BB.cin = BB.cin || {}; BB.cin[side + mv] = (BB.cin[side + mv] || 0) + 1; await cutIn(side, mv, lvl); if (lvl === 2) { aura(TCOL[M[1]] || '#ff3f8e', 2.2); GFX.flash(.4); } }
    var lk = LCIN[mv]; if (lk && GFX.legendFx) { try { return await GFX.legendFx(lk, side); } catch (e) { console.warn(e); } }
    return at0(side, mv);
  };
})();
