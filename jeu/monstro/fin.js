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
