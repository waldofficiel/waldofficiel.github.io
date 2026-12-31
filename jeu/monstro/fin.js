// ===================== MONSTRO : FIN DE JEU (v239) =====================
// objets à trouver partout, Ranime / Ranime Max, VRAIE LIGUE rejouable, événements, le monde qui va mieux après le Masque
(function () {
  function addNpc(map, d) { if (MAPS[map] && !(MAPS[map].npcs || []).some(function (q) { return q.id === d.id; })) (MAPS[map].npcs = MAPS[map].npcs || []).push(d); }

  // ---------- OBJETS ----------
  ITEMS.rappel[0] = 'Ranime';
  ITEMS.ranimemax = ['Ranime Max', 4000, 'Ranime un monstro K.O. avec TOUS ses PV.', { revive: 1 }];
  ITEMS.maxelixir = ['Max Élixir', 4500, 'Rend tous les PP d\'un monstro.', { pp: 1 }];
  ['ville6', 'ville7', 'ville8'].forEach(function (v) { if (SHOPS[v] && SHOPS[v].indexOf('ranimemax') < 0) SHOPS[v].push('ranimemax'); });

  // ---------- OBJETS À TROUVER SUR LA CARTE (Monstro-Balls posées par terre) ----------
  var LOOT = {
    route1: ['potion', 'ball', 'rappel'], route2: ['superpotion', 'rappel', 'superball'], route3: ['rappel', 'superball', 'totalsoin'],
    grotte: ['hyperpotion', 'rappel', 'elixir'], terres: ['hyperpotion', 'rappel', 'hyperball'],
    route4: ['hyperpotion', 'rappel', 'hyperball'], route5: ['totalsoin', 'ranimemax', 'elixir'], route6: ['maxpotion', 'rappel', 'menthe'],
    route7: ['ranimemax', 'hyperball', 'bonbon'], route8: ['maxpotion', 'ranimemax', 'maxelixir'], victoire: ['ranimemax', 'maxpotion', 'bonbon', 'maxelixir'],
    ville4: ['rappel'], ville5: ['hyperball'], ville6: ['elixir'], ville7: ['ranimemax'], ville8: ['bonbon']
  };
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var FREE = '.,=_gG;:';
  Object.keys(LOOT).forEach(function (mp, mi) { var m = MAPS[mp]; if (!m) return; var r = rng(9173 + mi * 131), taken = {};
    (m.npcs || []).forEach(function (d) { taken[d.x + ',' + d.y] = 1; });
    LOOT[mp].forEach(function (it, k) {
      for (var tries = 0; tries < 400; tries++) { var x = 2 + Math.floor(r() * (m.w - 4)), y = 2 + Math.floor(r() * (m.h - 4)), t = m.rows[y][x];
        if (FREE.indexOf(t) < 0 || taken[x + ',' + y]) continue;
        var bad = false; for (var dy = -1; dy <= 1 && !bad; dy++) for (var dx = -1; dx <= 1; dx++) { var q = (m.rows[y + dy] || '')[x + dx]; if (q === 'D' || q === 'O' || q === 'S' || q === 'U' || taken[(x + dx) + ',' + (y + dy)]) { bad = true; break; } }
        // ne jamais boucher un chemin : on laisse au moins 3 voisins libres
        var free = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var q = (m.rows[y + e[1]] || '')[x + e[0]]; if (q && BLOCK.indexOf(q) < 0) free++; });
        if (bad || free < 3) continue;
        taken[x + ',' + y] = 1; addNpc(mp, { id: 'loot' + k, x: x, y: y, obj: 'ball', item: it }); break; }
    }); });
  window.LOOTLEFT = function () { var n = 0, t = 0; Object.keys(LOOT).forEach(function (mp) { (MAPS[mp].npcs || []).forEach(function (d) { if (d.obj === 'ball' && /^loot/.test(d.id)) { t++; if (!F('item_' + mp + d.id)) n++; } }); }); return [n, t]; };

  // ---------- LA VRAIE LIGUE (rejouable comme dans les grands jeux de monstres) ----------
  MAPS.palais.name = 'Ligue Monstro';
  (MAPS.victoire.bld || []).forEach(function (b) { if (b.to === 'palais') b.label = 'LIGUE'; });
  var CS = ['c1', 'c2', 'c3', 'c4'];
  var e0 = enterMap; enterMap = function (id, x, y, dir) { var from = MAP && MAP.id;
    if (id === 'palais' && from !== 'palais' && F('roi')) { CS.concat(['lgRoi']).forEach(function (k) { delete S.flags[k]; }); S.lgRun = (S.lgRun || 0) + 1; }
    if (id === 'terres' && F('fin')) MAPS.terres.name = 'Terres Guéries';
    e0(id, x, y, dir);
    if (id === 'palais' && from !== 'palais') script(async function () { await waitMs(400); if (F('roi')) await UI.say('LIGUE MONSTRO · Défi n°' + (S.lgRun || 1) + ' ! Le Conseil des 4 s\'est entraîné : leurs monstros sont plus forts. Bats-les tous, puis le Roi, sans sortir du Palais.');
      else await UI.say('LIGUE MONSTRO. Bats le Conseil des 4 l\'un après l\'autre, puis le Roi. L\'infirmière près de l\'entrée soigne tes monstros.'); });
    evShow(); };
  // le Conseil frappe plus fort à chaque défi après la première victoire
  var cons0 = TALK.conseil; TALK.conseil = async function (n) { if (!F('roi')) return cons0(n);
    var b0 = boss, lv = Math.min(24, 12 + ((S.lgRun || 1) - 1) * 3);
    boss = function (nn, name, look, list, money, win, o) { list = list.map(function (q) { return [q[0], Math.min(95, q[1] + lv)]; }); return b0(nn, name, look, list, money * 1.5 | 0, win, o); };
    try { await cons0(n); } finally { boss = b0; } };
  // le Roi : il faut avoir battu tout le Conseil PENDANT ce défi
  var roi0 = TALK.roi; TALK.roi = async function (n) {
    if (!F('roi')) return roi0(n);
    if (!CS.every(F)) { await UI.say('Tu veux mon trône ? Bats d\'abord tout le Conseil des 4. Ils t\'attendent.', { who: 'LE ROI QUETZAL' }); return; }
    if (F('lgRoi')) { await UI.say('Tu as gagné ce défi. Sors du Palais et reviens pour un nouveau défi de la Ligue !', { who: 'LE ROI QUETZAL' }); return; }
    var g0 = give, ok = false; give = function () { ok = true; return g0.apply(this, arguments); };
    try { await roi0(n); } finally { give = g0; }
    if (ok) { setF('lgRoi'); S.lgWins = (S.lgWins || 1) + 1; give('ranimemax', 2); give('maxelixir'); S.money = (S.money || 0) + 15000; SND.music('evodone');
      await UI.say('Tu gagnes la Ligue pour la ' + S.lgWins + 'e fois ! Ton nom brille au PANTHÉON. Tu reçois 2 RANIME MAX, un MAX ÉLIXIR et 15 000 P.', { who: 'LE ROI QUETZAL' }); saveGame(); } };

  // ---------- ÉVÉNEMENTS (selon le vrai jour et la vraie heure) ----------
  var SPOT = [76, 78, 82, 84, 88, 91, 65, 50]; // un monstro rare par jour de la semaine (+ Pixelor le dimanche)
  function EVT() { var d = new Date(), wd = d.getDay(), h = d.getHours(), e = [];
    if (wd === 0 || wd === 6) e.push({ k: 'chroma', t: 'WEEK-END CHROMA', d: 'les monstros brillants sont 4 fois plus fréquents' });
    if (h >= 20 || h < 6) e.push({ k: 'nuit', t: 'NUIT DES ESPRITS', d: 'des monstros Spectre rôdent dans les hautes herbes' });
    e.push({ k: 'jour', t: 'MONSTRO DU JOUR : ' + SP[SPOT[wd]][0].toUpperCase(), d: 'il se cache dans les hautes herbes de toutes les routes', id: SPOT[wd] });
    return e; }
  window.MM_EVT = EVT;
  var shown = '';
  function evShow() { var key = new Date().toDateString() + new Date().getHours(); if (shown === key || !S.party.length || MAP.inside) return; shown = key; var e = EVT();
    script(async function () { await waitMs(700); await UI.say('ÉVÉNEMENT EN COURS : ' + e.map(function (q) { return q.t + ' (' + q.d + ')'; }).join(' · ')); }); }
  var GHOSTS = [29, 30, 79];
  wildBattle = (function (w0) { return async function (id, lvl, o) { if (!S.party.some(function (m) { return m.hp > 0; })) return;
    var ev = EVT(), sh = false, land = !P.surf && !MAP.inside;
    ev.forEach(function (q) { if (q.k === 'jour' && land && Math.random() < .07) { id = q.id; } if (q.k === 'nuit' && land && Math.random() < .2) id = GHOSTS[Math.floor(Math.random() * GHOSTS.length)]; if (q.k === 'chroma' && Math.random() < 3 / 512) sh = true; });
    if (!sh) return w0(id, lvl, o);
    // version brillante : même chose que wildBattle, avec un monstro chromatique
    var m = newMon(id, lvl, { shiny: true }); o = o || {};
    var r = await runBattle({ wild: m, bg: o.bg || MAP.battleBg || (P.surf ? 'water' : 'route'), music: o.music }); await afterBattle(r); return r; }; })(wildBattle);
  // cadeau du jour : le facteur des Centres Monstro donne un objet par vrai jour
  addNpc('centre', { id: 'facteur', x: 7, y: 4, dir: 0, look: 'hiker', talk: 'facteur' });
  var GIFT = ['superpotion', 'rappel', 'hyperball', 'elixir', 'totalsoin', 'hyperpotion', 'bonbon'];
  TALK.facteur = async function () { var who = 'FACTEUR FÉLIX', d = new Date().toDateString();
    if (S.facteur === d) { await UI.say('Le cadeau du jour, c\'est fait ! Reviens demain, je repasse tous les jours.', { who: who }); return; }
    S.facteur = d; var it = GIFT[new Date().getDay()]; give(it); SND.caught();
    await UI.say('Colis pour ' + S.name + ' ! C\'est le CADEAU DU JOUR de Mistro : ' + ITEMS[it][0].toUpperCase() + ' !', { who: who });
    var e = EVT(); await UI.say('Et en ce moment : ' + e.map(function (q) { return q.t; }).join(' · ') + '. Profites-en !', { who: who }); };

  // ---------- APRÈS LE MASQUE : LE MONDE VA MIEUX ----------
  var HAPPY = ['Depuis que les Brouilleurs sont partis, l\'air sent de nouveau les fleurs !', 'La brume violette a disparu. Mes monstros dorment enfin la nuit.', 'On dit que c\'est TOI qui as battu le Masque ! Merci, vraiment.',
    'Les Terres Contaminées guérissent. L\'herbe repousse, petit à petit.', 'Mon petit frère veut devenir dresseur comme toi maintenant.', 'Ce soir, il y a la Fête de la Lumière au Bourg-Mistro ! Tu viens ?',
    'Les monstros sauvages ne sont plus agressifs comme avant. Ils ont retrouvé le sourire.', 'La Ligue Monstro est ouverte ! Le Palais est au bout de la Route Victoire.'];
  var t0 = talk; talk = async function (n) { var d = n.def || {};
    if (F('fin') && d.text && !d.talk && !d.obj && !d.trainer) { var h = 0; for (var i = 0; i < d.id.length; i++) h += d.id.charCodeAt(i); if (h % 2 === 0) { n.dir = [1, 0, 3, 2][P.dir]; await UI.say(HAPPY[h % HAPPY.length]); return; } }
    return t0(n); };
  // FÊTE DE LA LUMIÈRE au Bourg (après la fin)
  addNpc('bourg', { id: 'fete1', x: 9, y: 14, dir: 0, look: 'mariachi', after58: 1, talk: 'fete1' });
  addNpc('bourg', { id: 'fete2', x: 14, y: 14, dir: 0, look: 'kid', after58: 1, text: 'C\'est la Fête de la Lumière ! Pour fêter la fin des Brouilleurs. Regarde comme tout brille !' });
  addNpc('bourg', { id: 'tresor', x: 12, y: 18, dir: 0, look: 'hiker', after58: 1, talk: 'tresor' });
  TALK.fete1 = async function () { var who = 'MARIACHI PACO';
    await UI.say('¡Viva Mistro! Les Brouilleurs sont partis, alors on joue toute la nuit !', { who: who });
    if (!F('feteCadeau')) { setF('feteCadeau'); give('ranimemax', 3); give('maxpotion', 3); SND.caught(); await UI.say('Pour le héros de Mistro : 3 RANIME MAX et 3 POTIONS MAX ! La Ligue va être dure, prépare-toi !', { who: who }); } };
  TALK.tresor = async function () { var who = 'CHASSEUR DE TRÉSORS', L = LOOTLEFT();
    if (L[0] === 0) { await UI.say('Tu as trouvé TOUS les objets cachés de Mistro ! Respect. Tiens, mon trésor perso.', { who: who }); if (!F('tresorFin')) { setF('tresorFin'); give('bonbon', 3); give('masterball'); SND.caught(); await UI.say(S.name + ' reçoit 3 SUPER BONBONS et une MASTER BALL !'); } return; }
    await UI.say('Il reste encore ' + L[0] + ' objets sur ' + L[1] + ' cachés dans Mistro. Cherche les Monstro-Balls par terre, surtout sur les routes 4 à 8 et la Route Victoire. Trouve-les tous et je te donne mon trésor !', { who: who }); };
})();

/* ---------- passages entre cartes : une sortie ne peut pas être plus large que l'entrée en face ---------- */
(function () {
  function ok(m, x, y) { var r = m.rows[y]; if (!r) return 0; var t = r[x]; return t !== undefined && BLOCK.indexOf(t) < 0; }
  function setT(m, x, y, c) { var r = m.rows[y]; m.rows[y] = r.slice(0, x) + c + r.slice(x + 1); }
  Object.keys(MAPS).forEach(function (id) { var m = MAPS[id]; if (!m.edge) return; Object.keys(m.edge).forEach(function (s) { var e = m.edge[s], T = MAPS[e.to]; if (!T) return;
    var L = (s === 'n' || s === 's') ? m.w : m.h;
    function at(i) { if (s === 'n') return [i, 0, i + (e.dx || 0), T.h - 1]; if (s === 's') return [i, m.h - 1, i + (e.dx || 0), 0]; if (s === 'w') return [0, i, T.w - 1, i + (e.dy || 0)]; return [m.w - 1, i, 0, i + (e.dy || 0)]; }
    for (var i = 0; i < L; i++) { var a = at(i); if (!ok(m, a[0], a[1]) || ok(T, a[2], a[3])) continue;
      var c = null; for (var k = 1; k < 6 && !c; k++) [i - k, i + k].forEach(function (j) { if (c || j < 0 || j >= L) return; var b = at(j), t = m.rows[b[1]][b[0]]; if (BLOCK.indexOf(t) >= 0) c = t; });
      var p0 = m.rows[a[1]][a[0]]; setT(m, a[0], a[1], c || 'T');
      /* le chemin en trop devient de l'herbe : le passage fait 1 case du début à la fin */
      var ix = s === 'w' ? 1 : s === 'e' ? -1 : 0, iy = s === 'n' ? 1 : s === 's' ? -1 : 0, x = a[0] + ix, y = a[1] + iy;
      if ('=,_:'.indexOf(p0) >= 0) for (var n = 0; n < 14 && m.rows[y] && m.rows[y][x] === p0; n++) { setT(m, x, y, '.'); x += ix; y += iy; } } }); });
})();
// v253 : préchargement des modèles Blender des légendaires et des starters (révélation des légendaires, écran titre, ouverture)
(function () { if (!window.MONGLB) return; [58, 59, 56, 57, 60, 103, 1, 4, 7].forEach(function (id, i) { setTimeout(function () { MONGLB.load(id, function () { }); }, 400 + i * 250); }); })();
// Champimage (ex-Champiroi) : nouvelle vitesse de base → on recalcule les stats des sauvegardes
(function () { var L0 = window.loadGame; if (!L0) return; window.loadGame = function () { var d = L0.apply(this, arguments); try { if (d) [].concat(d.party || [], d.box || [], (d.pen && d.pen.m) || []).forEach(function (m) { if (m && m.id === 41) refresh(m); }); } catch (e) { } return d; }; })();
// v274 : les anciens contaminés (n°66-75) deviennent des FORMES contaminées (n°94-103) ; les n°66-75 sont 10 nouveaux monstros
(function () { var L0 = window.loadGame; if (!L0) return; window.loadGame = function () { var d = L0.apply(this, arguments); try { if (d && !d.cfv) { d.cfv = 1;
  var all = []; (function walk(a) { if (!a) return; if (Array.isArray(a)) a.forEach(walk); else if (typeof a === 'object' && a.id) all.push(a); })([d.party, d.box, d.pen && d.pen.m]);
  all.forEach(function (m) { if (CF_OLD[m.id]) { m.id = CF_OLD[m.id]; try { m.s = calcStats(m); m.hp = Math.min(m.hp, m.s[0]); } catch (e) { } } });
  ['seen', 'caught'].forEach(function (k) { var o = d[k]; if (!o) return; for (var a in CF_OLD) if (o[a]) { o[CF_OLD[a]] = o[a]; delete o[a]; } });
} } catch (e) { } return d; }; })();

// ================= MUSIQUES EN PLUS (v277) : un thème par type de combat, routes et villes =================
(function () {
  var NS = {
    trainer: [168, '69 0 72 69 76 0 74 72 71 0 74 71 79 0 77 76 74 0 77 74 81 0 79 77 76 74 72 71 69 0 0 0', '45 45 45 45 43 43 43 43 41 41 41 41 40 40 44 44', 'k h s h k h s k'],
    wild2: [176, '74 0 77 0 79 81 0 79 77 0 74 0 72 74 0 0 74 0 77 0 79 81 0 84 83 81 79 0 77 0 76 0', '38 38 50 38 36 36 48 36 34 34 46 34 36 36 48 36', 'k h s h k k s h'],
    gymbattle: [184, '76 0 79 81 0 79 76 0 74 76 0 79 0 74 71 0 72 0 76 79 0 84 83 0 81 79 0 76 0 79 0 0', '40 40 52 40 40 40 52 40 36 36 48 36 38 38 50 38', 'k h s h k k s s'],
    grunt: [160, '62 63 62 0 65 0 62 0 60 61 60 0 63 0 60 0 62 63 62 0 66 0 65 63 62 0 61 0 62 0 0 0', '38 38 38 38 37 37 37 37 38 38 38 38 36 36 37 37', 'k h s h k k s h'],
    masque: [176, '74 0 73 74 77 0 76 74 73 0 70 0 69 0 0 0 74 0 73 74 79 0 78 77 76 0 73 0 74 0 0 0', '26 26 38 26 25 25 37 25 22 22 34 22 25 25 37 25', 'k h s h k k s s'],
    council: [170, '72 0 75 79 0 77 75 0 74 0 77 80 0 79 77 0 75 0 79 82 0 84 82 80 79 0 77 75 74 0 0 0', '36 36 48 36 41 41 53 41 43 43 55 43 39 39 51 43', 'k h s h k k s h'],
    roi: [188, '79 0 79 82 84 0 82 79 77 0 79 0 75 0 74 0 79 0 79 82 86 0 84 82 84 0 87 0 86 84 82 0', '43 43 55 43 39 39 51 39 41 41 53 41 38 38 50 38', 'k h s s k k s s'],
    toxbattle: [166, '63 0 66 63 0 70 0 69 66 0 63 0 62 0 0 0 63 0 66 63 0 71 0 70 69 0 66 0 63 0 0 0', '39 39 51 39 38 38 50 38 37 37 49 37 38 38 50 38', 'k h s h k h s s'],
    cote: [120, '76 0 79 0 83 81 79 0 76 0 74 0 76 0 0 0 79 0 81 83 0 84 83 81 79 0 76 0 74 0 0 0', '52 52 59 59 57 57 52 52 55 55 50 50 52 52 59 59', 'k 0 h s 0 h s h', 1],
    pinata: [150, '67 69 71 0 72 0 71 69 67 0 64 0 67 0 0 0 69 71 72 0 74 0 72 71 69 0 67 0 66 67 0 0', '43 50 43 50 48 55 48 55 50 57 50 57 43 50 43 50', 'k h s h k h s h', 1],
    col: [110, '74 0 0 76 78 0 0 81 79 0 78 0 76 0 0 0 74 0 0 76 78 0 81 83 81 0 79 0 78 0 0 0', '38 38 45 45 43 43 47 47 38 38 45 45 43 43 45 45', 'k 0 h 0 s 0 h 0', 1],
    mirage: [104, '62 0 63 0 66 0 67 66 63 0 62 0 0 0 0 0 62 0 63 0 66 0 69 67 66 0 63 0 62 0 0 0', '38 38 38 45 39 39 39 46 38 38 38 45 36 36 43 43', 'k 0 h 0 s 0 h h', 1],
    victoire: [132, '72 0 76 79 0 84 0 79 81 0 77 0 72 0 0 0 74 0 77 81 0 86 0 84 83 0 79 0 76 0 0 0', '48 48 55 55 53 53 57 57 50 50 57 57 55 55 59 59', 'k h s h k h s h', 1],
    gym2: [142, '69 0 72 0 76 0 77 76 74 0 72 0 71 0 0 0 69 0 72 0 76 0 79 77 76 0 74 0 72 0 0 0', '45 45 57 45 41 41 53 41 43 43 55 43 40 40 52 40', 'k h s h k h s s'],
    base: [100, '57 0 58 0 57 0 0 61 60 0 0 0 0 0 0 0 57 0 58 0 62 0 61 0 60 0 58 0 57 0 0 0', '33 33 33 33 34 34 34 34 33 33 33 33 32 32 32 32', 'k 0 0 h s 0 h 0'],
    nuit: [76, '72 0 0 76 0 0 79 0 77 0 0 74 0 0 72 0 71 0 0 74 0 0 77 0 76 0 0 72 0 0 0 0', '48 48 45 45 41 41 43 43', '0 0 h 0 0 0 h 0', 1],
    route1b: [126, '67 0 71 74 0 72 71 0 69 0 67 69 71 0 0 0 67 0 71 74 0 79 78 76 74 0 72 0 71 0 0 0', '43 43 50 50 48 48 52 52 45 45 52 52 50 50 54 54', 'k h s h k h s h', 1]
  };
  for (var k in NS) SND.addSong(k, NS[k]);
  var MS = { route4: 'cote', route6: 'pinata', route7: 'col', route8: 'mirage', victoire: 'victoire', base: 'base', route1: 'route1b' };
  for (var mk in MS) if (MAPS[mk]) MAPS[mk].music = MS[mk];
  for (var g = 4; g <= 8; g++) if (MAPS['arene' + g]) MAPS['arene' + g].music = 'gym2';
  var R2 = /^(route[4-8]|victoire|ville[4-8])$/;
  window.BMUS = function (o, wild, team, tr) { o = o || {}; tr = tr || {}; var nm = tr.name || '', mid = (window.MAP && MAP.id) || '';
    if (o.music && o.music !== 'boss' && o.music !== 'battle') return o.music;
    if (wild) { var f = team && team[0]; if (f && (isLegend(f.id) || f.id === 103)) return 'legend'; if (f && window.isCont && isCont(f.id)) return 'toxbattle'; return R2.test(mid) ? 'wild2' : 'battle'; }
    if (/Roi/.test(nm)) return 'roi'; if (/Masque/.test(nm)) return 'masque'; if (/Dylan|Rival/.test(nm)) return 'rival';
    if (mid === 'palais' || /Conseil/.test(nm)) return 'council';
    if (/Brouilleur|Vip[eè]re|Admin|Sbire|Scientifique/.test(nm)) return 'grunt';
    if (/^arene/.test(mid) && (tr.boss || o.boss)) return 'gymbattle';
    if (tr.boss || o.boss) return 'boss'; return 'trainer'; };
  // la nuit (vraie heure), les villes passent sur une musique douce
  var TOWNS = { bourg: 1, frisette: 1, town: 1, town2: 1, town3: 1, playa: 1, ruinas: 1, fiesta: 1, nieve: 1, oasis: 1 };
  var m0 = SND.music; SND.music = function (n) { try { if (TOWNS[n] && window.MAP && !MAP.inside && window.MM_TOD && MM_TOD().phase === 2) n = 'nuit'; } catch (e) { } return m0(n); };
})();

// ================= ROUTES 2× PLUS LONGUES (v279) : chaque rangée (ou colonne) est doublée dans le sens de la route,
// sauf celles qui portent un bâtiment ou un passage ; tout ce qui a une position est recalé (PNJ, objets, panneaux, bords, passages, zones, sauvegardes)
(function () {
  var LIST = { route1: 'y', route2: 'x', route3: 'y', route4: 'x', route5: 'x', route6: 'x', route7: 'x', route8: 'x', victoire: 'x' }, MAPF = {};
  function stretch(id, ax) { var mp = MAPS[id]; if (!mp || mp.str2) return; mp.str2 = 1;
    var N = ax === 'y' ? mp.h : mp.w, keep = [];
    for (var i = 0; i < N; i++) keep[i] = 1;
    (mp.bld || []).forEach(function (b) { var a = ax === 'y' ? b.y : b.x, l = ax === 'y' ? b.h : b.w; for (var k = a - 1; k <= a + l; k++) if (k >= 0 && k < N) keep[k] = 0; });
    (mp.warps || []).forEach(function (w) { var a = ax === 'y' ? w.y : w.x; for (var k = a - 1; k <= a + 1; k++) if (k >= 0 && k < N) keep[k] = 0; });
    var map = [], c = 0; for (i = 0; i < N; i++) { map[i] = c; c += keep[i] ? 2 : 1; } var N2 = c;
    function F(v) { return v < 0 ? v : v >= N ? N2 + (v - N) : map[v]; } function Finv(v) { for (var i = N - 1; i >= 0; i--) if (map[i] <= v) return i; return 0; }
    MAPF[id] = { ax: ax, F: F, Finv: Finv };
    if (ax === 'y') { var rows = []; mp.rows.forEach(function (r, y) { rows.push(r); if (keep[y]) rows.push(r); }); mp.rows = rows; mp.h = rows.length; }
    else { mp.rows = mp.rows.map(function (r) { var o = ''; for (var x = 0; x < r.length; x++) { o += r[x]; if (keep[x]) o += r[x]; } return o; }); mp.w = mp.rows[0].length; }
    var K = ax === 'y' ? 'y' : 'x';
    (mp.bld || []).forEach(function (b) { b[K] = F(b[K]); });
    (mp.npcs || []).forEach(function (d) { d[K] = F(d[K]); });
    (mp.warps || []).forEach(function (w) { w[K] = F(w[K]); });
    if (mp.signs) { var s2 = {}; Object.keys(mp.signs).forEach(function (k) { var p = k.split(','), x = +p[0], y = +p[1]; if (ax === 'y') y = F(y); else x = F(x); s2[x + ',' + y] = mp.signs[k]; }); mp.signs = s2; }
    // bords : décalage du passage
    function openOn(m, s) { var o = []; var W = m.w, H = m.h; if (s === 'e' || s === 'w') { var xx = s === 'e' ? W - 1 : 0; for (var y = 0; y < H; y++) if ('X#~F'.indexOf(m.rows[y][xx]) < 0) o.push(y); } else { var yy = s === 'n' ? 0 : H - 1; for (var x = 0; x < W; x++) if ('X#~F'.indexOf(m.rows[yy][x]) < 0) o.push(x); } return o; }
    if (mp.edge) Object.keys(mp.edge).forEach(function (s) { var e = mp.edge[s]; if (!e) return; var cross = (ax === 'y' && (s === 'e' || s === 'w')) || (ax === 'x' && (s === 'n' || s === 's')); if (!cross) return;
      var f = s === 'e' || s === 'w' ? 'dy' : 'dx', o = openOn(mp, s); if (!o.length) return; var a2 = o[0], a1 = Finv(a2); e[f] = (e[f] || 0) - (a2 - a1); });
    Object.keys(MAPS).forEach(function (k) { var o = MAPS[k]; if (k === id) return;
      if (o.edge) Object.keys(o.edge).forEach(function (s) { var e = o.edge[s]; if (!e || e.to !== id) return; var cross = (ax === 'y' && (s === 'e' || s === 'w')) || (ax === 'x' && (s === 'n' || s === 's')); if (!cross) return;
        var f = s === 'e' || s === 'w' ? 'dy' : 'dx', op = openOn(o, s); if (!op.length) return; var b = op[0], t = b + (e[f] || 0); e[f] = F(t) - b; });
      (o.warps || []).forEach(function (w) { if (w.to === id) { if (ax === 'y') w.ty = F(w.ty); else w.tx = F(w.tx); } });
      ['exitTo', 'upTo', 'downTo'].forEach(function (f) { var t = o[f]; if (t && t[0] === id) { if (ax === 'y') t[2] = F(t[2]); else t[1] = F(t[1]); } }); });
  }
  for (var id in LIST) try { stretch(id, LIST[id]); } catch (e) { console.warn('route', id, e); }
  // zones gardées (main.js) : on raisonne en coordonnées d'avant
  try { (window.ZONES || ZONES).forEach(function (z) { var m = MAPF[z.map]; if (!m || z.t0) return; z.t0 = z.t; z.t = function (x, y) { return m.ax === 'y' ? z.t0(x, m.Finv(y)) : z.t0(m.Finv(x), y); }; }); } catch (e) { }
  // vieilles sauvegardes : la position du joueur sur une route est recalée
  var L0 = window.loadGame; if (L0) window.loadGame = function () { var d = L0.apply(this, arguments); try { if (d && !d.rt2) { d.rt2 = 1; var m = MAPF[d.map]; if (m) { if (m.ax === 'y') d.y = m.F(d.y); else d.x = m.F(d.x); }
    if (d.retour && MAPF[d.retour[0]]) { var r = MAPF[d.retour[0]]; if (r.ax === 'y') d.retour[2] = r.F(d.retour[2]); else d.retour[1] = r.F(d.retour[1]); } } } catch (e) { } return d; };
  window.MM_RT2 = MAPF;
})();
