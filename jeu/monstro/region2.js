// ===================== MONSTRO-MISTRO : RÉGION 2 (5 villes, badges 4 à 8, Route Victoire, Palais du Roi) =====================
(function () {
  // ---------------- petit générateur déterministe ----------------
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return (s & 0xffff) / 65536; }; }
  function grid(w, h, c) { var g = []; for (var y = 0; y < h; y++) { g.push([]); for (var x = 0; x < w; x++) g[y].push(c); } return g; }
  function str(g) { return g.map(function (r) { return r.join(''); }); }
  function rect(g, x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) g[y + j][x + i] = c; }

  // ---------------- VILLE : Centre + Arène en haut, Boutique + maison en bas, route qui traverse ----------------
  var TOWNS2 = [
    { id: 'ville4', name: 'Playa Sol', music: 'town2', biome: 'tropical', ground: '.', deco: 'L', sea: 1, roofs: ['#f8a040', '#40c0d0'], sign: 'PLAYA SOL\nLe soleil ne se couche jamais vraiment ici.' },
    { id: 'ville5', name: 'Ruinas del Sol', music: 'jungle', biome: 'jungle', ground: '.', deco: 'J', roofs: ['#8a9a40', '#a07040'], sign: 'RUINAS DEL SOL\nUne cité ancienne, mangée par la jungle.' },
    { id: 'ville6', name: 'Mercado Fiesta', music: 'town', biome: 'tropical', ground: '.', deco: 'J', roofs: ['#e04080', '#f8c838'], sign: 'MERCADO FIESTA\nTacos, piñatas et lucha libre tous les soirs !' },
    { id: 'ville7', name: 'Pico Nevado', music: 'town3', biome: 'pine', ground: 'n', deco: '#', roofs: ['#5a6a90', '#904040'], sign: 'PICO NEVADO\nLe village le plus haut de Mistro.' },
    { id: 'ville8', name: 'Oasis Dorada', music: 'desert', biome: 'desert', ground: 's', deco: 'Y', roofs: ['#d0a040', '#c06030'], sign: 'OASIS DORADA\nDernière ville avant la Route Victoire.' }
  ];
  function townMap(T, k) {
    var W = 30, H = 20, g = grid(W, H, T.ground), r = rnd(91 + k * 13);
    for (var x = 0; x < W; x++) { g[0][x] = '#'; g[H - 1][x] = '#'; } for (var y = 0; y < H; y++) { g[y][0] = '#'; g[y][W - 1] = '#'; }
    if (T.sea) for (var x2 = 1; x2 < W - 1; x2++) { g[H - 2][x2] = '~'; g[H - 3][x2] = 's'; }
    for (var x3 = 0; x3 < W; x3++) g[10][x3] = '='; // la grande rue (sorties ouest et est)
    var B = [
      { x: 3, y: 2, w: 6, h: 4, kind: 'center', roof: '#e05090', to: 'centre', tx: 6, ty: 7, label: 'CENTRE' },
      { x: 19, y: 2, w: 7, h: 4, kind: 'gym', roof: T.roofs[0], to: 'arene' + (k + 4), tx: 5, ty: 12, label: 'ARÈNE' },
      { x: 4, y: 12, w: 4, h: 3, kind: 'shop', roof: '#2f6fd8', to: 'boutique', tx: 5, ty: 6, label: 'BOUTIQUE' },
      { x: 20, y: 12, w: 5, h: 3, kind: 'house', roof: T.roofs[1], to: 'maisonV' + (k + 4), tx: 4, ty: 6 }];
    B.forEach(function (b) { rect(g, b.x, b.y, b.w, b.h, 'H'); var dx = b.x + (b.w >> 1); g[b.y + b.h - 1][dx] = 'D'; b.dx = dx; });
    [B[0].dx, B[1].dx].forEach(function (px) { for (var y4 = 6; y4 <= 9; y4++) g[y4][px] = '='; });
    for (var x5 = 6; x5 <= 22; x5++) g[15][x5] = '='; for (var y5 = 11; y5 <= 15; y5++) g[y5][14] = '=';
    g[15][B[2].dx] = '='; g[15][B[3].dx] = '=';
    g[9][14] = 'S';
    // décor : plantes du climat, loin des chemins et des portes
    for (var y6 = 1; y6 < H - 1; y6++) for (var x6 = 1; x6 < W - 1; x6++) { if (g[y6][x6] !== T.ground) continue; var near = false;
      for (var dy = -1; dy <= 1; dy++) for (var dx2 = -1; dx2 <= 1; dx2++) { var q = g[y6 + dy][x6 + dx2]; if (q === '=' || q === 'D' || q === 'S') near = true; }
      if (!near && r() < .1) g[y6][x6] = r() < .3 ? 'f' : T.deco; }
    var signs = {}; signs['14,9'] = T.sign;
    M(T.id, { name: T.name, music: T.music, biome: T.biome, battleBg: T.biome === 'desert' ? 'route' : T.biome === 'jungle' ? 'forest' : 'route', rows: str(g), bld: B, heal: 'centre', shop: T.id, signs: signs, edge: {}, npcs: [], hasShop: 1 });
    // maison et arène
    M('maisonV' + (k + 4), { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: T.music, rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: [T.id, B[3].dx, 15], npcs: [] });
    M('arene' + (k + 4), { name: 'Arène de ' + T.name, inside: 1, floor: 'g', floorV: k % 3, wall: 'gym', music: 'gym', rows: ['wwwwwwwwwww', 'wr___g___rw', 'w_________w', 'wrr_____rrw', 'w_________w', 'w___r_r___w', 'w_________w', 'wrr_____rrw', 'w_________w', 'w___r_r___w', 'w_________w', 'w_________w', 'w_________w', 'wwwwwOwwwww'], exitTo: [T.id, B[1].dx, 6], npcs: [] });
  }
  TOWNS2.forEach(townMap);

  // ---------------- ROUTES : herbes hautes, arbres, dresseurs sur le bord du chemin ----------------
  // dresseurs en plus (routes plus longues) et maisons isolées avec une petite scène
  var XTR = {
    route4: [['tourist', 'Touriste Brigitte', [[61, 32], [78, 33]], 'Une photo avec mon monstro ? D\'abord un combat !', 'Bon, je garde la photo pour moi…'], ['swim', 'Surfeur Chuy', [[86, 32], [47, 33], [25, 33]], 'La vague parfaite, c\'est un combat parfait !', 'Wipe-out total…']],
    route5: [['hiker', 'Botaniste Lupita', [[79, 37], [40, 37]], 'Chut ! Les plantes écoutent. Elles veulent un combat.', 'Les plantes sont déçues…'], ['kid', 'Gamin Toño', [[84, 36], [17, 37]], 'J\'ai trouvé une plume dorée ! Enfin… jaune.', 'C\'était une plume de Piafou…']],
    route6: [['girl', 'Danseuse Rocío', [[83, 41], [33, 41]], 'Un, deux, trois… combat !', 'J\'ai raté mon pas…'], ['kid', 'Gamine Lola', [[82, 41], [85, 41]], 'Tu as vu ma piñata ? Elle a des dents !', 'Ma piñata pleure…']],
    route7: [['hiker', 'Moine Tenzin', [[27, 45], [88, 46]], 'Le froid calme l\'esprit. Le combat le réveille.', 'Mon esprit est très réveillé maintenant.'], ['girl', 'Skieuse Paz', [[28, 46], [46, 45]], 'Attention, je descends tout schuss !', 'Chute dans la poudreuse…']],
    route8: [['hiker', 'Chercheur d\'or Ruben', [[63, 49], [91, 48]], 'Tu marches sur MON filon !', 'Bon… il n\'y avait pas d\'or de toute façon.'], ['old', 'Vieux Nomade Sabri', [[85, 49], [23, 50], [88, 49]], 'Le désert m\'a tout appris. Toi, il va te tester.', 'Le désert t\'a choisi.']],
    victoire: [['hiker', 'As Rafael', [[92, 56], [36, 57], [21, 57]], 'Ici, chaque combat compte double.', 'Tu mérites d\'aller plus loin.']]
  };
  var HOUSES = {
    route5: { to: 'cabaneJ', name: 'Cabane de l\'explorateur', roof: '#6a8a3a', rows: ['wwwwwwwwww', 'wBB_TT_@_w', 'w________w', 'w_!____&_w', 'w________w', 'w__TT____w', 'w________w', 'wwwwOwwwww'],
      npcs: [{ id: 'explorJ', x: 4, y: 4, dir: 0, look: 'hiker', talk: 'explorJ' }] },
    route8: { to: 'maisonDes', name: 'Maison du désert', roof: '#c8703a', rows: ['wwwwwwwwww', 'wBB___@@_w', 'w________w', 'w_TT___%_w', 'w_TT_____w', 'w________w', 'w______!_w', 'wwwwOwwwww'],
      npcs: [{ id: 'abuelaR', x: 4, y: 3, dir: 0, look: 'old', talk: 'abuelaR' }, { id: 'nietoR', x: 6, y: 5, dir: 2, look: 'kid', talk: 'nietoR', showIf: 'abuelaOK' }] },
    route7: { to: 'refugeN', name: 'Refuge du col', roof: '#5a4a8a', rows: ['wwwwwwwwww', 'wBB___BB_w', 'w________w', 'w__TT__&_w', 'w__TT____w', 'w________w', 'w_!______w', 'wwwwOwwwww'],
      npcs: [{ id: 'refugeN', x: 6, y: 4, dir: 0, look: 'hiker', talk: 'refugeN' }] }
  };
  function routeMap(id, name, o, seed) {
    var W = 46, H = 15, g = grid(W, H, o.ground || '.'), r = rnd(seed);
    for (var x = 0; x < W; x++) { g[0][x] = '#'; g[H - 1][x] = '#'; } for (var y = 0; y < H; y++) { g[y][0] = '#'; g[y][W - 1] = '#'; }
    var py = 7; for (var x1 = 0; x1 < W; x1++) { g[py][x1] = '='; if (x1 > 3 && x1 < W - 5 && x1 % 7 === 3) { var ny = Math.max(3, Math.min(11, py + (r() < .5 ? -2 : 2))); for (var yy = Math.min(py, ny); yy <= Math.max(py, ny); yy++) g[yy][x1] = '='; py = ny; } }
    g[7][0] = '='; g[7][W - 1] = '='; for (var x2 = W - 4; x2 < W; x2++) g[7][x2] = '='; for (var yy2 = Math.min(py, 7); yy2 <= Math.max(py, 7); yy2++) g[yy2][W - 4] = '='; for (var x3 = 0; x3 < 4; x3++) g[7][x3] = '=';
    for (var yb = 0; yb < H; yb++) { g[yb][0] = yb === 7 ? '=' : '#'; g[yb][W - 1] = yb === 7 ? '=' : '#'; }
    for (var p = 0; p < 10; p++) { var gx = 2 + Math.floor(r() * (W - 8)), gy = 1 + Math.floor(r() * (H - 5)), gw = 3 + Math.floor(r() * 4), gh = 2 + Math.floor(r() * 3);
      for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) { var cx = gx + i, cy = gy + j; if (cx < W - 1 && cy < H - 1 && g[cy][cx] !== '=') g[cy][cx] = ','; } }
    for (var y3 = 1; y3 < H - 1; y3++) for (var x4 = 1; x4 < W - 1; x4++) { if (g[y3][x4] !== (o.ground || '.')) continue; var near = false; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) if (g[y3 + a][x4 + b] === '=') near = true; if (!near && r() < .12) g[y3][x4] = r() < .5 ? '#' : o.deco || 'r'; }
    // dresseurs : posés à côté du chemin, ils regardent le chemin
    var npcs = [], tr = (o.trainers || []).concat(XTR[id] || []), placed = 0;
    // maison isolée : clairière en haut, petit chemin jusqu'à la route
    var hb = null; if (HOUSES[id]) { var hx = W - 15, hy = 1; for (var j0 = 0; j0 < 5; j0++) for (var i0 = -1; i0 < 6; i0++) { var cc = g[hy + j0] && g[hy + j0][hx + i0]; if (cc && cc !== '#' && cc !== '=') g[hy + j0][hx + i0] = o.ground || '.'; }
      hb = { x: hx, y: hy, w: 5, h: 3, kind: 'house', roof: HOUSES[id].roof, to: HOUSES[id].to, tx: 4, ty: 6 }; rect(g, hb.x, hb.y, hb.w, hb.h, 'H'); hb.dx = hb.x + 2; g[hb.y + 2][hb.dx] = 'D';
      for (var yh = hb.y + 3; yh < H - 1 && g[yh][hb.dx] !== '='; yh++) g[yh][hb.dx] = '='; }
    for (var x5 = 6; x5 < W - 6 && placed < tr.length; x5 += 8) { for (var y5 = 3; y5 < H - 2; y5++) { if (g[y5][x5] === '=' && g[y5 - 2][x5] !== '#' && g[y5 - 2][x5] !== '=') { var t = tr[placed]; g[y5 - 2][x5] = o.ground || '.'; g[y5 - 1][x5] = g[y5 - 1][x5] === '#' ? (o.ground || '.') : g[y5 - 1][x5];
      npcs.push({ id: id + '_t' + placed, x: x5, y: y5 - 2, dir: 0, look: t[0], trainer: { name: t[1], team: t[2], money: 60 * t[2][0][1], sight: 5 }, text: t[3], win: t[4] }); placed++; break; } } }
    M(id, { name: name, music: o.music, biome: o.biome, battleBg: o.bg || 'route', enc: { grass: o.enc }, rows: str(g), edge: {}, bld: hb ? [hb] : undefined, npcs: npcs.concat(o.npcs || []) });
    if (hb) M(hb.to, { name: HOUSES[id].name, inside: 1, floor: '_', wall: 'house', music: o.music, rows: HOUSES[id].rows || ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: [id, hb.dx, hb.y + 3], npcs: HOUSES[id].npcs });
  }
  routeMap('route4', 'Route 4 · Côte des Coraux', { biome: 'tropical', music: 'route', deco: 'L', enc: [[75, 30, 33, 14], [68, 30, 33, 14], [61, 30, 33, 20], [78, 30, 33, 20], [11, 30, 33, 20], [18, 31, 34, 15], [83, 31, 34, 15], [19, 32, 34, 10]],
    trainers: [['swim', 'Nageuse Paloma', [[25, 32], [47, 33]], 'Tu sens l\'air de la mer ? Moi je sens un combat !', 'Je retourne bronzer…'], ['kid', 'Gamin Pepe', [[18, 33], [61, 33]], 'Mon Zappy court plus vite que les vagues !', 'Mes vagues… mes étincelles…'], ['hiker', 'Pêcheur Lalo', [[86, 30], [86, 31], [87, 34]], 'Hé ! Tu veux voir un truc incroyable ?', 'Ma Sardinou a évolué… et j\'ai quand même perdu.']] }, 701);
  routeMap('route5', 'Route 5 · Jungle des Ancêtres', { biome: 'jungle', music: 'jungle', bg: 'forest', deco: 'J', enc: [[68, 34, 37, 12], [70, 34, 37, 4], [84, 34, 37, 18], [40, 34, 37, 18], [17, 34, 37, 15], [79, 35, 38, 15], [82, 35, 38, 12], [91, 34, 36, 4], [24, 35, 37, 10]],
    trainers: [['girl', 'Exploratrice Xochi', [[79, 37], [17, 37]], 'Ces ruines cachent un secret ! Je te le dis si tu gagnes. Non.', 'Bon d\'accord : il n\'y a pas de secret.'], ['hiker', 'Archéologue Tomás', [[20, 37], [36, 38], [49, 38]], 'Ne marche pas sur mes fouilles !', 'Mes cailloux… pardon, mes artefacts.'], ['kid', 'Gamin Chuy', [[84, 38]], 'Mon Jaguaru est le roi de la jungle !', 'Le roi a perdu sa couronne…']] }, 702);
  routeMap('route6', 'Route 6 · Chemin des Piñatas', { biome: 'tropical', music: 'route', deco: 'J', enc: [[67, 38, 41, 8], [66, 38, 41, 12], [82, 38, 41, 18], [83, 38, 41, 18], [85, 38, 41, 16], [62, 39, 42, 14], [33, 38, 41, 14], [34, 40, 42, 6]],
    trainers: [['old', 'Mariachi Beto', [[83, 41], [62, 41]], '♪ Ay ay ay… un combat avant de chanter ! ♪', '♪ Canta y no llores… ♪'], ['hiker', 'Luchador Mano', [[34, 41], [24, 42]], '¡LUCHA! Personne ne passe sans un combat !', 'Mon masque… il est tombé…'], ['girl', 'Danseuse Lupita', [[62, 41], [65, 41]], 'Tu sais danser ? Moi, mes monstros oui.', 'Tu danses mieux que moi en combat !']] }, 703);
  routeMap('route7', 'Route 7 · Col des Neiges', { biome: 'pine', ground: 'n', music: 'route', deco: 'r', enc: [[69, 42, 45, 8], [70, 42, 45, 5], [27, 42, 45, 20], [28, 43, 46, 12], [46, 42, 45, 15], [88, 42, 45, 10], [35, 42, 45, 15], [22, 43, 46, 10]],
    trainers: [['hiker', 'Alpiniste Néstor', [[28, 45], [22, 46]], 'Le sommet se mérite, gamin !', 'Je redescends… en luge.'], ['girl', 'Skieuse Nieves', [[27, 45], [46, 45], [77, 46]], 'J\'ai froid aux mains mais chaud au cœur !', 'Brrr… je rentre au chalet.'], ['kid', 'Gamin Iglú', [[88, 46], [36, 46]], 'J\'ai trouvé un caillou qui parle !', 'Il dit qu\'il est déçu de moi.']] }, 704);
  routeMap('route8', 'Route 8 · Désert des Mirages', { biome: 'desert', ground: 's', music: 'desert', deco: 'Y', enc: [[73, 46, 49, 10], [72, 46, 49, 12], [63, 46, 49, 18], [80, 46, 49, 15], [23, 46, 49, 14], [85, 46, 49, 14], [88, 46, 48, 12], [91, 46, 48, 5], [81, 48, 50, 6]],
    trainers: [['hiker', 'Nomade Kaan', [[63, 49], [85, 49]], 'L\'eau est rare ici. Les victoires aussi.', 'Tu as soif de victoire, toi.'], ['girl', 'Mirage Azul', [[81, 49], [24, 50]], 'Suis-je vraiment là ? Combats-moi pour vérifier !', 'J\'étais bien réelle… et bien battue.'], ['old', 'Ermite Moctezuma', [[89, 49], [92, 49]], 'Mes monstros sont plus vieux que cette route.', 'Les anciens savent perdre avec le sourire.']] }, 705);
  routeMap('victoire', 'Route Victoire', { biome: 'volcan', music: 'tower', deco: 'r', bg: 'cave', enc: [[71, 52, 55, 4], [74, 52, 55, 10], [38, 52, 55, 18], [22, 52, 55, 18], [21, 52, 55, 14], [43, 52, 55, 14], [92, 52, 55, 6], [89, 52, 55, 6], [36, 52, 55, 12]],
    trainers: [['hiker', 'As Diego', [[22, 56], [43, 56], [38, 57]], 'Seuls les meilleurs arrivent jusqu\'ici.', 'Le Roi t\'attend. Bonne chance.'], ['girl', 'As Frida', [[32, 56], [77, 56], [26, 57]], 'Le Conseil des 4 va te broyer !', 'Je retire ce que j\'ai dit.'], ['boss', 'As Emiliano', [[92, 56], [89, 57]], 'Mes dragons ne perdent jamais.', 'Ils ont perdu. C\'est la première fois.']],
    npcs: [{ id: 'gardeVic', x: 2, y: 7, dir: 3, look: 'hiker', talk: 'gardeVic', hideIf: 'fin' }] }, 706);

  // ---------------- liaisons (ouest ↔ est) ----------------
  function link(a, b, ra, rb) { MAPS[a].edge.e = { to: b, dy: rb - ra }; MAPS[b].edge.w = { to: a, dy: ra - rb }; }
  // Cendreville : ouverture à l'est sur la rangée 7
  (function () { var m = MAPS.ville3, rows = m.rows.map(function (r) { return r.split(''); }); for (var x = 20; x < m.w; x++) if (rows[7][x] !== 'H') rows[7][x] = '='; m.rows = rows.map(function (r) { return r.join(''); }); })();
  link('ville3', 'route4', 7, 7); link('route4', 'ville4', 7, 10); link('ville4', 'route5', 10, 7); link('route5', 'ville5', 7, 10); link('ville5', 'route6', 10, 7);
  link('route6', 'ville6', 7, 10); link('ville6', 'route7', 10, 7); link('route7', 'ville7', 7, 10); link('ville7', 'route8', 10, 7); link('route8', 'ville8', 7, 10); link('ville8', 'victoire', 10, 7);
  // bout de la Route Victoire : on ferme l'est, palais au bout
  (function () { var m = MAPS.victoire, rows = m.rows.map(function (r) { return r.split(''); }); rows[7][m.w - 1] = '#'; rect(rows, m.w - 8, 1, 6, 4, 'H'); rows[4][m.w - 5] = 'D'; for (var y = 5; y <= 7; y++) rows[y][m.w - 5] = '='; m.rows = rows.map(function (r) { return r.join(''); });
    m.bld = [{ x: m.w - 8, y: 1, w: 6, h: 4, kind: 'gym', roof: '#f8c838', to: 'palais', tx: 5, ty: 24, label: 'PALAIS' }]; delete m.edge.e; })();
  MAPS.route4.npcs.push({ id: 'gardeR4', x: 1, y: 7, dir: 0, look: 'grunt', talk: 'gardeR4', hideIf: 'badge3' });

  // ---------------- PALAIS DU ROI : Conseil des 4 puis le Roi ----------------
  M('palais', { name: 'Palais du Roi', inside: 1, floor: 'g', floorV: 2, wall: 'gym', music: 'gym', rows: [
    'wwwwwwwwwww', 'wr___g___rw', 'w_________w', 'w_r_____r_w', 'wwwww_wwwww', 'w_________w', 'w_r_____r_w', 'w_________w', 'wwwww_wwwww', 'w_________w', 'w_r_____r_w', 'w_________w',
    'wwwww_wwwww', 'w_________w', 'w_r_____r_w', 'w_________w', 'wwwww_wwwww', 'w_________w', 'w_________w', 'w_r_____r_w', 'w_________w', 'w_________w', 'w_________w', 'w_________w', 'w_________w', 'wwwwwOwwwww'],
    exitTo: ['victoire', 27, 5], npcs: [
      { id: 'palSoin', x: 2, y: 22, dir: 3, look: 'nurse', talk: 'soin' },
      { id: 'c1', x: 5, y: 16, dir: 0, look: 'cons1', talk: 'conseil', hideIf: 'c1' },
      { id: 'c2', x: 5, y: 12, dir: 0, look: 'cons2', talk: 'conseil', hideIf: 'c2' },
      { id: 'c3', x: 5, y: 8, dir: 0, look: 'cons3', talk: 'conseil', hideIf: 'c3' },
      { id: 'c4', x: 5, y: 4, dir: 0, look: 'cons4', talk: 'conseil', hideIf: 'c4' },
      { id: 'roi', x: 5, y: 1, dir: 0, look: 'roi', talk: 'roi' }] });

  // magasins des nouvelles villes
  SHOPS.ville4 = ['superpotion', 'hyperpotion', 'totalsoin', 'rappel', 'superball', 'hyperball', 'repousse', 'pelec', 'peau', 'ct17', 'ct18', 'ct12'];
  SHOPS.ville5 = ['hyperpotion', 'maxpotion', 'totalsoin', 'rappel', 'superball', 'hyperball', 'repousse', 'pplante', 'ct22', 'ct29', 'ct03'];
  SHOPS.ville6 = ['hyperpotion', 'maxpotion', 'totalsoin', 'rappel', 'elixir', 'hyperball', 'repousse', 'pfeu', 'ct07', 'ct15', 'ct01'];
  SHOPS.ville7 = ['hyperpotion', 'maxpotion', 'totalsoin', 'rappel', 'elixir', 'hyperball', 'repousse', 'ct13', 'ct14', 'ct19'];
  SHOPS.ville8 = ['maxpotion', 'totalsoin', 'rappel', 'elixir', 'hyperball', 'repousse', 'bonbon', 'ct02', 'ct24', 'ct28', 'ct23'];
  // habitants
  MAPS.ville4.npcs.push({ id: 'v4a', x: 12, y: 11, dir: 0, look: 'swim', walk: 1, text: 'Volta, la championne, recharge ses monstros sur les éoliennes de la plage. Prends des monstros Sol !' });
  MAPS.ville5.npcs.push({ id: 'v5a', x: 16, y: 11, dir: 0, look: 'old', text: 'Itzel lit l\'avenir dans les étoiles. Elle a lu que tu allais perdre. Prouve-lui le contraire.' });
  MAPS.ville6.npcs.push({ id: 'v6a', x: 10, y: 11, dir: 0, look: 'hiker', walk: 1, text: 'Don Ramón, le champion, est un ancien luchador. Il n\'a jamais enlevé son masque. Même pour dormir.' });
  MAPS.ville7.npcs.push({ id: 'v7a', x: 17, y: 11, dir: 0, look: 'girl', text: 'Nieve garde le col depuis vingt ans. Ses monstros ne craignent ni le froid ni le feu… enfin, un peu le feu.' });
  MAPS.ville8.npcs.push({ id: 'v8a', x: 11, y: 11, dir: 0, look: 'old', text: 'Sol, la championne d\'Oasis Dorada, élève des dragons. Après elle, il ne reste que le Roi.' });
  MAPS.centre.npcs.push({ id: 'taxi', x: 10, y: 3, dir: 2, look: 'hiker', talk: 'taxi' });
  // garde de la Tour : il faut les 8 badges
  (MAPS.terres.npcs || []).forEach(function (d) { if (d.id === 'gardeTour') d.hideIf = 'badge8'; });
  // le Masque et ses alliés sont plus forts (fin de l'histoire)
  (MAPS.tour2.npcs || []).forEach(function (d) { if (d.id === 'monstro') d.lvl = 60; if (d.id === 'mistro') d.lvl = 65; });
})();

// ---------------- ARÈNES 4 à 8 + Conseil + Roi ----------------
var GYM2 = {
  4: { who: 'VOLTA', look: 'gym4', name: 'Championne Volta', badge: 'BADGE ÉCLAIR', team: [[19, 35], [45, 36], [55, 37]], money: 4000, intro: 'Je suis Volta. Mes monstros tournent à l\'énergie solaire. Et au café.', win: 'Court-circuit total… BADGE ÉCLAIR pour toi !', gift: 'ct17' },
  5: { who: 'ITZEL', look: 'gym5', name: 'Championne Itzel', badge: 'BADGE ÉTOILE', team: [[46, 39], [30, 40], [32, 41], [79, 42]], money: 4600, intro: 'Les étoiles m\'ont parlé de toi. Elles ont dit… « il va perdre ».', win: 'Les étoiles se sont trompées. BADGE ÉTOILE !', gift: 'ct29' },
  6: { who: 'DON RAMÓN', look: 'gym6', name: 'Champion Don Ramón', badge: 'BADGE MASQUE D\'OR', team: [[83, 44], [34, 45], [24, 45], [84, 47]], money: 5200, intro: '¡BIENVENIDO! Ici, on se bat avec le cœur… et avec les poings !', win: 'Tu as du courage, petit. BADGE MASQUE D\'OR !', gift: 'ct07' },
  7: { who: 'NIEVE', look: 'gym7', name: 'Championne Nieve', badge: 'BADGE FLOCON', team: [[28, 49], [26, 50], [77, 50], [28, 52]], money: 5800, intro: 'Le froid rend fort. Montre-moi si ton cœur gèle.', win: 'Ton cœur est brûlant… BADGE FLOCON.', gift: 'ct14' },
  8: { who: 'SOL', look: 'gym8', name: 'Championne Sol', badge: 'BADGE DRAGON', team: [[92, 52], [89, 53], [39, 53], [93, 55]], money: 7000, intro: 'Je suis la dernière championne. Mes dragons ont vu passer mille dresseurs. Aucun n\'est arrivé au Roi.', win: 'Tu as les 8 badges… Va affronter le Masque à la Tour Mistro, puis le Roi au bout de la Route Victoire.', gift: 'ct02' }
};
var COUNCIL = {
  c1: { name: 'Conseil Marea', who: 'MAREA', team: [[87, 60], [53, 59], [77, 59], [26, 61]], intro: 'Bienvenue au Palais. Je suis Marea, la première du Conseil des 4. Mes vagues vont t\'emporter.', win: 'La marée descend… Continue.' },
  c2: { name: 'Conseil Tierra', who: 'TIERRA', team: [[90, 61], [22, 60], [36, 60], [81, 62]], intro: 'Tierra. Je suis la montagne. Tu ne me feras pas bouger.', win: 'La terre a tremblé… pour toi.' },
  c3: { name: 'Conseil Sombra', who: 'SOMBRA', team: [[48, 61], [30, 62], [82, 62], [69, 63]], intro: 'Chhh… Je suis Sombra. Dans le noir, personne ne gagne contre moi.', win: 'Tu as allumé la lumière. Bravo.' },
  c4: { name: 'Conseil Fuego', who: 'FUEGO', team: [[43, 62], [52, 63], [2, 63], [12, 63]], intro: 'Fuego, le dernier du Conseil ! Derrière moi, il n\'y a que le Roi. Brûle !', win: 'Mon feu s\'éteint… Le Roi t\'attend.' }
};
TALK.gym4 = TALK.gym5 = TALK.gym6 = TALK.gym7 = TALK.gym8 = null;
async function gymTalk(n) {
  var G = GYM2[n], f = 'badge' + n;
  if (F(f)) { await UI.say(n === 8 ? 'La Tour Mistro, puis la Route Victoire. Je crois en toi.' : 'Continue vers l\'est. Les autres champions t\'attendent !', { who: G.who }); return; }
  if (S.badges < n - 1) { await UI.say('Reviens quand tu auras les ' + (n - 1) + ' premiers badges.', { who: G.who }); return; }
  await UI.say(G.intro, { who: G.who });
  if (await boss(null, G.name, G.look, G.team, G.money, G.win, { boss: 1 })) {
    S.badges = Math.max(S.badges, n); setF(f); SND.music('evodone'); await UI.say(S.name + ' reçoit le ' + G.badge + ' !');
    if (G.gift) { give(G.gift); await UI.say('Prends aussi cette CT. Elle te servira.', { who: G.who }); }
  }
}
TALK.conseil = async function (n) {
  var C = COUNCIL[n.def.id];
  await UI.say(C.intro, { who: C.who });
  if (await boss(n, C.name, n.def.look, C.team, 9000, C.win, { boss: 1, music: 'boss' })) { setF(n.def.id); n.vis = false; GFX.hideChar(n.def.id); }
};
TALK.roi = async function (n) {
  if (F('roi')) { await UI.say('Tu es le nouveau Roi de Mistro. Moi, je vais enfin prendre des vacances.', { who: 'LE ROI QUETZAL' }); return; }
  if (!(F('c1') && F('c2') && F('c3') && F('c4'))) { await UI.say('Bats d\'abord tout le Conseil des 4.', { who: 'LE ROI QUETZAL' }); return; }
  await UI.say('Tu as vaincu le Masque, le Conseil… et tu montes jusqu\'à mon trône.', { who: 'LE ROI QUETZAL' });
  await UI.say('Le monde nous a oubliés, ' + S.name + '. Mais ce combat, lui, tout Mistro s\'en souviendra.', { who: 'LE ROI QUETZAL' });
  if (!await boss(n, 'Le Roi Quetzal', ART.LOOK.roi ? 'roi' : 'old', [[90, 68], [87, 68], [39, 69], [45, 67], [32, 67], [93, 70]], 20000, 'Incroyable… Tu es le nouveau ROI de Mistro !', { boss: 1, music: 'boss', bg: 'legend' })) return;
  setF('roi');
  var st0 = S.party.find(function (m) { return [3, 6, 9, 2, 5, 8, 1, 4, 7].indexOf(m.id) >= 0; });
  if (st0) await UI.say(({ 1: 'Ton petit Pixou', 2: 'Ton Pixflam', 3: 'Ton JIMIPIX', 4: 'Ta Gouttifrise', 5: 'Ton Frisoulot', 6: 'Ton DAYMONDES', 7: 'Ta Chatouille', 8: 'Ta Chaminette', 9: 'Ton vieux CHACHA' })[st0.id] + '… Je connais son secret. Le Prof Pistache n\'est pas le premier à avoir essayé. Moi aussi, autrefois, j\'avais un starter « pas comme les autres ». C\'est pour ça que je t\'attendais.', { who: 'LE ROI QUETZAL' });
  SND.music('evodone'); await UI.say('Le Roi Quetzal pose sa couronne de plumes sur ta tête.');
  await UI.say('Félicitations, ' + S.name + ' ! Tu entres au PANTHÉON de Mistro, avec tes monstros.', { who: 'LE ROI QUETZAL' });
  S.party.forEach(healMon);
  await credits();
  fadeTo('bourg', 11, 8); await waitMs(900);
  await UI.say('Quelques jours plus tard, au Bourg-Mistro…');
  await UI.say('Le Roi de Mistro ! Mon pote est ROI ! Bon… revanche demain ?', { who: rn() });
  saveGame();
};
TALK.gardeTour = async function () { await UI.say('La Tour Mistro est au Masque. Personne ne monte… sauf celui qui a les HUIT badges de Mistro. Et ça, ça n\'arrivera pas.', { who: 'BROUILLEUR' }); };
TALK.gardeR4 = async function () { await UI.say('Les Brouilleurs ont barré la Côte des Coraux. Gagne d\'abord le badge de Cendreville !', { who: 'BROUILLEUR' }); };
TALK.gardeVic = async function () { await UI.say('La Route Victoire est fermée tant que le Masque n\'est pas vaincu. Va d\'abord à la Tour Mistro !', { who: 'GARDE DU PALAIS' }); };
// TAXI VOLANT : revenir dans une ville déjà visitée
var TAXI = ['bourg', 'ville1', 'ville2', 'ville3', 'ville4', 'ville5', 'ville6', 'ville7', 'ville8'];
function townSpot(id) { var m = MAPS[id], b = (m.bld || []).find(function (q) { return q.kind === 'center'; }) || (m.bld || [])[0]; if (!b) return [5, 5]; for (var i = 0; i < b.w; i++) if (m.rows[b.y + b.h - 1][b.x + i] === 'D') return [b.x + i, b.y + b.h]; return [b.x, b.y + b.h]; }
TALK.taxi = async function () {
  var list = TAXI.filter(function (id) { return F('vis_' + id); });
  if (list.length < 2) { await UI.say('Je suis le Taxi Volant ! Je t\'emmène dans les villes que tu as déjà visitées. Reviens quand tu en connaîtras plus.', { who: 'PILOTE CHENCHO' }); return; }
  var c = await UI.pick('Où veux-tu aller ?', list.map(function (id) { return MAPS[id].name.toUpperCase(); }).concat(['ANNULER']), { x: 330, y: 40, w: 300 });
  if (c < 0 || c >= list.length) return;
  var id = list[c], p = townSpot(id); SND.door();
  await new Promise(function (res) { fade(function () { enterMap(id, p[0], p[1], 0); res(); }); });
};
// les villes visitées s'enregistrent toutes seules
(function () { var e0 = enterMap; enterMap = function (id, x, y, dir) { e0(id, x, y, dir); if (TAXI.indexOf(id) >= 0) setF('vis_' + id); }; })();
// Braise envoie vers l'est ; le générique attend maintenant la victoire contre le Roi
(function () {
  var b0 = TALK.braise; TALK.braise = async function (n) { var had = F('badge3'); await b0(n); if (!had && F('badge3')) await UI.say('Mais le garde de la Tour ne laisse monter que ceux qui ont les 8 badges. Va vers l\'est : cinq champions t\'attendent !', { who: 'BRAISE' }); };
  for (var k = 4; k <= 8; k++) (function (n) { TALK['gym' + n] = function () { return gymTalk(n); }; })(k);
  // fin du Masque : plus de générique tout de suite, la Ligue ouvre
  ending = async function () {
    setF('fin');
    await UI.say('Mastro se calme. Une lumière blanche descend du ciel…');
    SND.cry(59); GFX.flash(1);
    await UI.say('MISTRO, la gardienne de l\'harmonie, apparaît. Elle souffle sur la région… La brume violette s\'envole.');
    await UI.say('Pardon, ' + S.name + '. Je voulais qu\'on se souvienne de nous… J\'ai juste oublié de me souvenir des autres.', { who: 'PROF PISTACHE' });
    await UI.say('La police de Cendreville emmène le Prof. Dylan arrive en courant.');
    await UI.say('C\'est fini pour les Brouilleurs ! Et tu sais quoi ? La Route Victoire est ouverte. Le ROI de Mistro t\'attend au Palais, après Oasis Dorada !', { who: rn() });
    give('cs03'); SND.caught(); await UI.say(S.name + ' reçoit la CS03 SURF !');
    saveGame();
  };
  // le Masque et le rival de la tour, au niveau de la fin du jeu
  var m0 = TALK.masque; TALK.masque = async function (n) { var b0 = boss; boss = function (nn, name, look, list, money, win, o) { if (name === 'Le Masque') list = [[95, 56], [97, 56], [100, 57], [99, 57], [103, 60]]; return b0(nn, name, look, list, money, win, o); }; try { await m0(n); } finally { boss = b0; } };
  var r3 = TALK.rival3; TALK.rival3 = async function (n) { var b0 = boss; boss = function (nn, name, look, list, money, win, o) { var s = rivalStarter(); list = [[14, 52], [12, 53], [47, 53], [92, 54], [s + 2, 56]]; return b0(nn, name, look, list, money, win, o); }; try { await r3(n); } finally { boss = b0; } };
})();
// ajoute les champions dans les arènes
[4, 5, 6, 7, 8].forEach(function (n) {
  var G = GYM2[n], m = MAPS['arene' + n], lv = G.team[0][1] - 3;
  m.npcs.push({ id: 'champ' + n, x: 5, y: 1, dir: 0, look: G.look, talk: 'gym' + n });
  m.npcs.push({ id: 'a' + n + 'a', x: 3, y: 6, dir: 3, look: 'hiker', trainer: { name: 'Élève Paco', team: [[G.team[0][0], lv], [G.team[1][0], lv]], money: 900, sight: 3 }, text: 'Le champion est trop fort pour toi !', win: 'Bon… vas-y.' });
  m.npcs.push({ id: 'a' + n + 'b', x: 7, y: 10, dir: 2, look: 'girl', trainer: { name: 'Élève Rosa', team: [[G.team[1][0], lv + 1]], money: 900, sight: 3 }, text: 'Tu ne passeras pas !', win: 'Tu es passé.' });
});

// ---------------- maisons isolées : Route 3 (désert du Zébulon), petit-fils perdu sur la Route 8, scènes ----------------
(function () {
  function setT(m, x, y, c) { var r = m.rows[y]; m.rows[y] = r.substr(0, x) + c + r.substr(x + 1); }
  var r3 = MAPS.route3;
  if (r3) { var b = { x: 8, y: 19, w: 4, h: 3, kind: 'house', roof: '#b0603a', to: 'cabaneZeb', tx: 4, ty: 6 };
    for (var j = 0; j < b.h; j++) for (var i = 0; i < b.w; i++) setT(r3, b.x + i, b.y + j, 'H'); b.dx = b.x + 2; setT(r3, b.dx, b.y + b.h - 1, 'D'); setT(r3, b.dx, b.y + b.h, '=');
    for (var x = b.dx + 1; x < 18; x++) if (r3.rows[22][x] !== ',') setT(r3, x, 22, '='); else setT(r3, x, 22, '=');
    (r3.bld = r3.bld || []).push(b);
    M('cabaneZeb', { name: 'Cabane de l\'ermite', inside: 1, floor: '_', wall: 'house', music: 'desert', rows: ['wwwwwwwwww', 'wB__@@___w', 'w________w', 'w_TT__!__w', 'w_TT_____w', 'w______%_w', 'w________w', 'wwwwOwwwww'], exitTo: ['route3', b.dx, b.y + b.h],
      npcs: [{ id: 'ermiteZ', x: 5, y: 4, dir: 0, look: 'old', talk: 'ermiteZ' }] }); }
  // le petit-fils d'Abuela Rosa, perdu dans le désert de la Route 8
  var r8 = MAPS.route8; if (r8) { var done = false; for (var x2 = 7; x2 < 16 && !done; x2++) for (var y2 = 10; y2 < 13 && !done; y2++) if (r8.rows[y2][x2] === 's' && r8.rows[y2 - 1][x2] === 's') { r8.npcs.push({ id: 'nietoPerdu', x: x2, y: y2, dir: 2, look: 'kid', talk: 'nietoPerdu', showIf: 'abuelaQ', hideIf: 'abuelaOK' }); done = true; } }
  TALK.ermiteZ = async function () { var who = 'ERMITE ZÉBULON';
    if (F('ermiteG')) { await UI.say('Le vent souffle du nord… L\'oiseau-tonnerre n\'est pas loin. Reviens me voir quand la région sera sauvée.', { who: who }); return; }
    await UI.say('Hein ? Un visiteur ? Ça fait trois ans que personne n\'est venu jusqu\'à ma cabane…', { who: who });
    await UI.say('Je vis ici pour écouter le ciel. Les nuits d\'orage, je vois une silhouette dorée sur le sommet du Zébulon.', { who: who });
    await UI.say('On l\'appelle TEMPESTOR. Il ne descendra que lorsque les Terres seront guéries. Moi, je l\'attends.', { who: who });
    await UI.say('Tiens, prends ça. Moi, je n\'en ai plus besoin : je bois l\'eau du ciel.', { who: who });
    setF('ermiteG'); give('hyperpotion', 3); give('pelec', 1); SND.caught(); await UI.say(S.name + ' reçoit 3 HYPER POTIONS et une PIERRE FOUDRE !'); };
  TALK.explorJ = async function () { var who = 'EXPLORATEUR IGNACIO';
    if (F('explorG')) { await UI.say('Un jour, je trouverai la Cité d\'Or. Ou au moins mes lunettes. Tu les as vues ?', { who: who }); return; }
    await UI.say('Bienvenue dans ma cabane ! Attention à la carte sur la table, elle n\'est pas sèche.', { who: who });
    await UI.say('Je cartographie la jungle depuis vingt ans. Les ruines des ancêtres sont pleines de monstros rares… et de moustiques.', { who: who });
    await UI.say('Prends ça, aventurier. Un explorateur doit toujours avoir de quoi tenir.', { who: who });
    setF('explorG'); give('elixir', 2); give('superball', 5); SND.caught(); await UI.say(S.name + ' reçoit 2 ÉLIXIRS et 5 SUPER BALLS !'); };
  TALK.refugeN = async function () { var who = 'GARDIEN DU REFUGE';
    await UI.say('Brrr ! Entre vite, la porte laisse passer la neige. Ici, on se réchauffe.', { who: who });
    if (await UI.yesno('Tu veux te reposer près du poêle ?')) { S.party.forEach(healMon); SND.caught(); await UI.say('Tes monstros se réchauffent… Ils sont en pleine forme !'); }
    else await UI.say('Comme tu veux. Mais le col est glacé, fais attention.', { who: who }); };
  TALK.abuelaR = async function () { var who = 'ABUELA ROSA';
    if (F('abuelaG')) { await UI.say('Mon Tito ne quitte plus la maison. Enfin… il essaie. Merci encore, mon enfant.', { who: who }); return; }
    if (F('abuelaOK')) { await UI.say('MON TITO ! Tu me l\'as ramené ! Ay, Dios mío, viens que je t\'embrasse !', { who: who });
      await UI.say('Je n\'ai pas grand-chose… mais ceci appartenait à mon mari. Il disait que ça porte chance aux voyageurs.', { who: who });
      setF('abuelaG'); give('bonbon', 2); give('pfeu', 1); give('maxpotion', 2); SND.caught(); await UI.say(S.name + ' reçoit 2 SUPER BONBONS, une PIERRE FEU et 2 POTIONS MAX !'); return; }
    await UI.say('Oh… un voyageur. Pardon, j\'ai les yeux rouges. Ce n\'est pas le sable.', { who: who });
    await UI.say('Mon petit-fils Tito est parti ce matin chercher de l\'eau pour le puits… Il n\'est jamais revenu.', { who: who });
    await UI.say('Le désert fait voir des mirages. Il a dû se perdre sur la route. Tu veux bien le chercher ?', { who: who });
    setF('abuelaQ'); };
  TALK.nietoPerdu = async function () { var who = 'TITO';
    await UI.say('Snif… Je suivais un lac, mais à chaque pas il s\'éloignait…', { who: who });
    await UI.say('C\'est ma Abuela qui t\'envoie ? Elle va me gronder… Bon, tant pis, je rentre avec toi !', { who: who });
    setF('abuelaOK'); await UI.say('Tito rentre à la maison en courant.'); fade(function () { enterMap(MAP.id, P.x, P.y, P.dir); }); };
  TALK.nietoR = async function () { await UI.say('Le lac du désert, c\'était un mirage ! Je savais pas. La prochaine fois je prends une gourde.', { who: 'TITO' }); };
})();
