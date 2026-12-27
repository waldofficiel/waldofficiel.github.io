// ===== Secrets, raccourcis, guide et petites histoires en plus =====
(function () {
  function addNpc(map, d) { if (MAPS[map] && !(MAPS[map].npcs || []).some(function (q) { return q.id === d.id; })) (MAPS[map].npcs = MAPS[map].npcs || []).push(d); }
  function has(id) { return S.party.some(function (m) { return m.id === id; }); }

  // ---------- RACCOURCI DU BÛCHERON (Route 1) ----------
  // Un sentier sans herbes le long de la forêt, côté est. On y entre librement par le haut (depuis Frisette),
  // mais en venant du Bourg un petit arbre le bloque : avec COUPE, on comprend qu'on peut passer par là.
  var r1 = MAPS.route1;
  if (r1 && !r1.lane) {
    r1.lane = 1;
    r1.rows = r1.rows.map(function (row, y) {
      var a = row.split('');
      if (y >= 3 && y <= 28) { a[16] = '#'; a[17] = '='; a[18] = '='; }
      if (y === 3 || y === 28) a[18] = 'S';
      if (y === 29) { a[16] = '#'; a[17] = 'k'; a[18] = '#'; }
      return a.join('');
    });
    r1.signs = r1.signs || {};
    r1.signs['18,3'] = 'SENTIER DU BÛCHERON\n« Le chemin le plus court pour rentrer au Bourg.\nFermé par un petit arbre. Les malins savent quoi faire. »';
    r1.signs['18,28'] = 'SENTIER DU BÛCHERON\nIci, pas d\'herbes hautes : on rentre à la maison tranquille.';
    (r1.balls = r1.balls || []);
    addNpc('route1', { id: 'laneBall', x: 18, y: 16, obj: 'ball', item: 'bonbon' });
    addNpc('route1', { id: 'buch', x: 17, y: 9, dir: 2, look: 'hiker', talk: 'bucheron' });
  }

  // ---------- GUIDE dans chaque Centre : si on est perdu ----------
  addNpc('centre', { id: 'guide', x: 3, y: 4, dir: 2, look: 'girl', talk: 'guide' });
  function goal() {
    var b = S.badges || 0;
    if (!F('starter')) return 'Va au LABO du Prof Pistache, le grand bâtiment bleu du Bourg. Ton premier monstro t\'attend !';
    if (b < 1) return 'Monte au nord par la Route 1 jusqu\'à VILLE FRISETTE. Le champion ROCCO utilise des monstros Roche : l\'Eau et la Plante leur font très mal.';
    if (!S.bag.cs01) return 'Le vieux JARDINIER ANSELME de Ville Frisette a un cadeau pour ceux qui ont le Badge Galet. Va le voir !';
    if (b < 2) return 'À l\'est de Frisette, la Route 2 (Bois Murmure) mène à VILLE LAGUNE. MARINE y attend avec ses monstros Eau : pense à l\'Électrik et à la Plante.';
    if (!F('vipere')) return 'Au nord de Lagune, le Mont Zébulon cache la GROTTE MISTRO. Avec ÉCLATE-ROC, casse les rochers fissurés. Les Brouilleurs y creusent…';
    if (b < 3) return 'Traverse les Terres Contaminées jusqu\'à CENDREVILLE. BRAISE et ses monstros Feu : l\'Eau et la Roche, c\'est ton ami.';
    var T = ['PLAYA SOL (Volta, type Électrik)', 'RUINAS DEL SOL (Itzel, type Fée/Psy)', 'MERCADO FIESTA (Don Ramón, lutteurs)', 'PICO NEVADO (Nieve, type Glace)', 'OASIS DORADA (Sol, type Dragon)'];
    if (b < 8) return 'À l\'est de Cendreville, de nouvelles terres ! Prochaine arène : ' + T[Math.max(0, b - 3)] + '. Le TAXI VOLANT du Centre t\'emmène dans les villes déjà visitées.';
    if (!F('masque')) return 'Tu as les 8 badges : la TOUR MISTRO des Terres Contaminées t\'est ouverte ! Le Masque, le chef des Brouilleurs, t\'attend au sommet. Fais le plein de RANIME et de potions !';
    if (!F('fin')) return 'Le Masque est tombé, mais MASTRO s\'est réveillé au sommet de la Tour. Calme-le pour sauver Mistro !';
    if (!F('roi')) return 'Mistro est sauvé ! Prends la ROUTE VICTOIRE après Oasis Dorada : la LIGUE MONSTRO t\'attend au bout (Conseil des 4 puis le Roi). Le Mariachi du Bourg a un cadeau pour toi.';
    if (!F('got56') || !F('got57')) return 'Depuis que le Masque est tombé, deux légendaires sont revenus : TEMPESTOR au sommet du Mont Zébulon (Route 3, casse le rocher avec Éclate-Roc) et GLACIOR au fond de la Grotte Mistro. Ils sont niveau 56 : prépare-toi !';
    var n = 0; for (var k in S.caught) if (S.caught[k]) n++;
    if (n < NDEX) return 'Tu es une légende ! Il te manque ' + (NDEX - n) + ' monstros au Monstrodex. La LIGUE se rejoue autant que tu veux (sors du Palais et reviens). Les champions veulent une revanche, le Chasseur de Trésors du Bourg cache un trésor… et on dit que quelqu\'un attend au Palais.';
    return 'Tu as TOUT fait. Tous les monstros, tous les badges… Il ne te reste qu\'une chose : recommencer avec une autre équipe. Ou trouver le code secret. ↑↑↓↓…';
  }
  window.MM_GOAL = goal;
  TALK.guide = async function () {
    await UI.say('Tu es perdu ? Pas de panique, je suis là pour ça !', { who: 'GUIDE LUNA' });
    await UI.say(goal(), { who: 'GUIDE LUNA' });
    if (S.badges >= 1 && !F('cut_route1' + '17,29') && S.bag.cs01) await UI.say('Petit secret : sur la Route 1, un petit arbre cache un sentier sans herbes qui ramène direct au Bourg !', { who: 'GUIDE LUNA' });
  };
  TALK.bucheron = async function () {
    if (F('buchK')) { await UI.say('Ce sentier, c\'est moi qui l\'ai tracé. Quarante ans de hache. Maintenant, les monstros font ça en deux secondes. Je suis au chômage.', { who: 'BÛCHERON GASTON' }); return; }
    setF('buchK');
    await UI.say('Chut ! Tu as trouvé mon sentier secret. En bas, il y a un petit arbre : je l\'ai planté pour que les gamins du Bourg ne viennent pas me déranger.', { who: 'BÛCHERON GASTON' });
    await UI.say('Mais toi, tu as l\'air réglo. Tiens, prends ça. Et si tu te perds un jour, les GUIDES des Centres Monstro t\'aideront.', { who: 'BÛCHERON GASTON' });
    give('superpotion', 2); SND.caught(); await UI.say(S.name + ' reçoit 2 ' + (ITEMS.superpotion ? ITEMS.superpotion[0].toUpperCase() : 'SUPER POTIONS') + ' !');
  };

  // ---------- EASTER EGGS ----------
  // 1) Le fantôme du dresseur oublié : la nuit (heure réelle 22 h – 5 h), sur le sentier du bûcheron
  addNpc('route1', { id: 'ghostTr', x: 17, y: 20, dir: 2, look: 'old', talk: 'ghostTr', showIf: 'badge3', hideIf: 'ghostW' });
  TALK.ghostTr = async function (n) {
    var h = new Date().getHours();
    if (h >= 6 && h < 22) { await UI.say('Un vieux monsieur regarde la forêt sans bouger. Il ne répond pas… Reviens peut-être la nuit ?'); return; }
    await UI.say('… Tu me vois ? Personne ne me voit, d\'habitude.', { who: '???' });
    await UI.say('J\'étais le premier dresseur de Mistro. Avant les Centres, avant les badges. Le monde nous a oubliés… moi le premier.', { who: 'DRESSEUR OUBLIÉ' });
    if (await boss(n, 'Dresseur Oublié', 'old', [[31, 50], [30, 52], [32, 54]], 3000, 'Merci… Quelqu\'un se souviendra de moi, maintenant.', { bg: 'forest', boss: 1 })) {
      setF('ghostW'); n.vis = false; give('charmechroma'); SND.caught();
      await UI.say('Le vieux monsieur disparaît dans la brume… Il a laissé un CHARME CHROMA par terre.');
    }
  };
  // 2) Maman après le Roi
  var mam = TALK.maman;
  TALK.maman = async function () { await mam.apply(this, arguments); if (F('roi') && !F('mamRoi')) { setF('mamRoi'); await UI.say('… Attends. Mon enfant est le nouveau MAÎTRE de Mistro ?! Je le savais. Enfin non, je l\'espérais. Enfin… je t\'aime !', { who: 'MAMAN' }); give('bonbon', 2); await UI.say(S.name + ' reçoit 2 SUPER BONBONS de Maman !'); } };
  // 3) Starter dans l'équipe : réactions des habitants
  addNpc('bourg', { id: 'voisinStar', x: 7, y: 9, dir: 1, look: 'old', talk: 'voisinStar', showIf: 'starter' });
  TALK.voisinStar = async function () {
    var who = 'VOISIN RENÉ';
    if (has(3)) return UI.say('Ce JIMIPIX… ces taches autour des yeux, on dirait des lunettes. Il me rappelle le fils Gomez. Il portait des lunettes, lui aussi. Il a disparu l\'an dernier…', { who: who });
    if (has(6)) return UI.say('Ton DAYMONDES se gratte la tête exactement comme le petit Daniel du port. Le pauvre, il avait peur de tout. On ne l\'a plus revu…', { who: who });
    if (has(9)) return UI.say('Ce vieux CHACHA… UNE dent. Mon vieux chat Charly avait une seule dent. Il est parti un soir et n\'est jamais revenu. Coïncidence ?', { who: who });
    if (F('masque')) return UI.say('Le Prof Pistache… on lui faisait confiance. On lui prêtait nos outils, nos chats, nos enfants pour ses « études »… Brrr.', { who: who });
    return UI.say('Ton monstro a l\'air de bien t\'aimer. Prends soin de lui, hein. Au Bourg, on dit que les starters ont une âme.', { who: who });
  };

  // 5) Une histoire racontée de ville en ville (région 2) : la légende du Roi Quetzal et des deux titans
  var LORE = {
    maisonV4: ['marin', 'VIEUX MARIN TOMÁS', ['Il y a mille ans, Mistro et Mastro étaient UN seul monstro. Un soleil et une lune dans le même corps.', 'Un jour, il s\'est déchiré en deux. Depuis, quand l\'un dort, l\'autre veille. Et quand les deux se réveillent… la mer devient violette.']],
    maisonV5: ['old', 'ANCIENNE XOCHI', ['Les têtes de pierre de la jungle ne sont pas des statues. Ce sont des Titanolmec endormis.', 'Le premier Roi les a apaisés avec un chant. Personne ne connaît plus les paroles… sauf peut-être le Roi Quetzal.']],
    maisonV6: null,
    maisonV7: ['old', 'MONTAGNARDE INÉS', ['Là-haut, sur le Col des Neiges, on entend parfois un rugissement. Les jeunes disent que c\'est le vent.', 'Moi j\'ai vu Glacior, une fois. Il m\'a regardée. Puis il a soufflé et j\'ai eu un rhume pendant six ans.']],
    maisonV8: ['kid', 'PETIT RAÚL', ['Mon papa dit que le Roi Quetzal était un dresseur comme toi, avant. Un gamin d\'un petit bourg du bord de mer.', 'Il dit aussi que le Roi attend quelqu\'un depuis très longtemps. Quelqu\'un avec un starter « pas comme les autres ».']]
  };
  Object.keys(LORE).forEach(function (mp) { var L = LORE[mp]; if (!L) return; addNpc(mp, { id: 'lore' + mp, x: 2, y: 3, dir: 3, look: L[0], talk: 'lore_' + mp });
    TALK['lore_' + mp] = async function () { for (var i = 0; i < L[2].length; i++) await UI.say(L[2][i], { who: L[1] }); if (!F('lore' + mp)) { setF('lore' + mp); var n = 0; for (var k in LORE) if (LORE[k] && F('lore' + k)) n++; if (n === 4) { await UI.say('Tu as entendu toute la légende… Tiens, un vieux souvenir de famille.', { who: L[1] }); give('bonbon', 3); SND.caught(); await UI.say(S.name + ' reçoit 3 SUPER BONBONS !'); } } }; });
  // 7) Le Centre : un PNJ qui se plaint du Wi-Fi, un autre qui parle d'un célèbre jeu
  addNpc('centre', { id: 'ados', x: 3, y: 7, dir: 1, look: 'punk', talk: 'ados' });
  TALK.ados = async function () {
    var l = ['Le Wi-Fi du Centre, c\'est « MONSTRO_GRATUIT ». Le mot de passe c\'est « mistro123 ». Je dis ça, je dis rien.',
      'Tu sais qu\'il existe un gars qui fait des vidéos sur TikTok avec un bob noir et des lunettes de ski ? Il paraît qu\'il a fait un jeu de monstres…',
      'J\'ai battu le Roi avec un seul Sardinou. Non je mens. Mais j\'y ai cru très fort.',
      'Si tu appuies sur START au bon moment pendant l\'écran titre… non rien. Laisse tomber.'];
    await UI.say(l[(S.steps / 11 | 0) % l.length], { who: 'ADO BLASÉ' });
  };
  // 4) Les livres : plus de secrets
  var BOOKS = ['« Journal du Prof Pistache, page 12 : Le sérum fonctionne. Le chat a perdu toutes ses dents sauf une. Effet secondaire acceptable. »',
    '« Les Brouilleurs : guide du parfait sbire. Chapitre 1 : toujours ricaner. Chapitre 2 : ricaner plus fort. »',
    '« On dit qu\'en tapant une suite de flèches au titre… non, ce livre est trop abîmé pour lire la suite. »',
    '« Recettes de la région : le taco au Nopalou. Attention, enlever les épines AVANT. »',
    '« Il était une fois un créateur, Wald, qui voulait faire un jeu de monstres. Il a demandé à une machine de l\'aider. Elle n\'a jamais dormi. »'];
  var ia = interact;
  window.interact = interact = function () {
    var fx = P.x + DX[P.dir], fy = P.y + DY[P.dir];
    if (tileAt(fx, fy) === 'B' && !npcAt(fx, fy) && Math.random() < .5) { script(async function () { await UI.say(BOOKS[(fx * 7 + fy * 3 + S.steps) % BOOKS.length]); }); return; }
    return ia.apply(this, arguments);
  };
})();
// ---------------------------------------------------------------- les méchants qui bloquent partent EN COURANT
(function () {
  function free(x, y) { if (blocked(x, y)) return false; if (x === P.x && y === P.y) return false; for (var k in NPC) { var q = NPC[k]; if (q.vis && q.x === x && q.y === y) return false; } return true; }
  // chemin de fuite : marche en largeur jusqu'à une case loin du joueur (au moins 6 cases)
  function fleePath(n) { var key = function (x, y) { return x + ',' + y; }, seen = {}, Q = [[n.x, n.y, []]], best = null, bd = -1; seen[key(n.x, n.y)] = 1;
    while (Q.length) { var c = Q.shift(); var dp = Math.abs(c[0] - P.x) + Math.abs(c[1] - P.y); if (c[2].length && dp > bd) { bd = dp; best = c[2]; } if (c[2].length >= 9 || dp >= 9) continue;
      for (var d = 0; d < 4; d++) { var x = c[0] + DX[d], y = c[1] + DY[d]; if (seen[key(x, y)] || !free(x, y)) continue; seen[key(x, y)] = 1; Q.push([x, y, c[2].concat([d])]); } }
    return best || []; }
  function run(n, path, spd) { n.spd = spd || 2.1; return path.reduce(function (p, d) { return p.then(function () { n.dir = d; n.px = n.x; n.py = n.y; n.x += DX[d]; n.y += DY[d]; n.mv = 1; n.mk = 0; return waitMs(330 / n.spd); }); }, Promise.resolve()); }
  window.runAway = async function (n, flag) { if (!n || !n.vis) return; var p = fleePath(n); if (SND.sfx) try { SND.sfx('run'); } catch (e) { }
    await run(n, p, 2.2); n.vis = false; n.spd = 1; GFX.hideChar(n.def.id); if (flag) setF(flag); };
  var FLEE = {
    garde1: ['badge1', 'BROUILLEUR', ['Q-quoi ?! Le badge de Rocco ?!', 'Je… je file prévenir le Masque ! Tu vas voir ce que tu vas voir !']],
    gardeTour: ['badge3', 'BROUILLEUR', ['Trois badges ?! C\'est pas possible…', 'Sauve qui peut ! Je n\'ai rien vu, rien entendu !']],
    garde2: ['badge2', 'GUIDE TONIO', ['Oh ! Le BADGE VAGUE ! Bravo, tu le mérites.', 'La route du Mont Zébulon est à toi. Je retourne au refuge !'], 1.2]
  };
  // les gardes ne disparaissent plus d'un coup : ils restent jusqu'à ce qu'on les voie partir
  Object.keys(MAPS).forEach(function (m) { (MAPS[m].npcs || []).forEach(function (d) { if (FLEE[d.id]) d.hideIf = 'fled_' + d.id; }); });
  var em = window.enterMap;
  window.enterMap = enterMap = function () { var r = em.apply(this, arguments);
    try { var LK = ['hero']; Object.keys(NPC).forEach(function (k) { var d = NPC[k].def || {}; if (d.look) LK.push(d.look); if (d.trainer && d.trainer.look) LK.push(d.trainer.look); if (d.trainer && d.trainer.look2) LK.push(d.trainer.look2); }); GFX.trainerPreload(LK); } catch (e) { }
    Object.keys(FLEE).forEach(function (id) { var n = NPC[id], f = FLEE[id]; if (!n || !n.vis || !F(f[0]) || F('fled_' + id)) return;
      script(async function () { await waitMs(500); n.dir = (P.x < n.x ? 2 : P.x > n.x ? 3 : P.y < n.y ? 1 : 0); if (f[0] !== 'badge2') await bubble(n);
        for (var i = 0; i < f[2].length; i++) await UI.say(f[2][i], { who: f[1] });
        var p = fleePath(n); await run(n, p, f[3] || 2.2); n.vis = false; n.spd = 1; GFX.hideChar(id); setF('fled_' + id); }); });
    return r; };
})();
