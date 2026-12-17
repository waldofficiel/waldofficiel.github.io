// ===================== MONSTRO-MISTRO : CARTES =====================
// Légende : . herbe  , hautes herbes  # arbre  = chemin  s sable  f fleurs  ~ eau  F clôture  r rocher  K rocher fissuré (Éclate-Roc)
// k petit arbre (Coupe)  X falaise  C sol de grotte  c paroi de grotte  x sol contaminé (rencontres)  p flaque toxique  n neige  a cendres
// H bâtiment  D porte  S panneau  — intérieurs : w mur  _ parquet  t carrelage  g sol d'arène  T comptoir/table  B étagère  b lit  P plante  M machine  O sortie  v sol de tour  V mur de tour
var MAPS = {};
function M(id, o) { o.id = id; o.h = o.rows.length; o.w = o.rows[0].length; MAPS[id] = o; }

M('maison', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town', rows: [
  'wwwwwwwwww',
  'wBBM__TTbw',
  'w______TPw',
  'w_______bw',
  'wP_TT____w',
  'w__TT____w',
  'w________w',
  'wwwwOwwwww'],
  exitTo: ['bourg', 5, 8],
  npcs: [{ id: 'maman', x: 4, y: 3, dir: 0, look: 'mom', talk: 'maman' }]
});

M('bourg', { name: 'Bourg-Mistro', music: 'town', rows: [
  '##########==############',
  '#.........==...........#',
  '#..f......==......f....#',
  '#..HHHHH..==..HHHHHHH..#',
  '#..HHHHH..==..HHHHHHH..#',
  '#..HHHHH..==..HHHHHHH..#',
  '#..HHDHH..==..HHHHDHH..#',
  '#....=....==......=....#',
  '#....==============....#',
  '#.f.......==.......f...#',
  '#..HHHH...==...HHHH....#',
  '#..HHHH...==...HHHH....#',
  '#..HHDH...==...HDHH....#',
  '#....=....==....=......#',
  '#....======S======.....#',
  '#ff.......==.......ff..#',
  'sssssssssssssssssssssss#',
  'ssssssssssssssssssssss##',
  '~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~sssss~~~~~~~~~~',
  '~~~~~~~~ssfffss~~~~~~~~~',
  '~~~~~~~~sffSffs~~~~~~~~~',
  '~~~~~~~~~sssss~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~'],
  bld: [
    { x: 3, y: 3, w: 5, h: 4, kind: 'house', roof: '#d04848', to: 'maison', tx: 4, ty: 6 },
    { x: 14, y: 3, w: 7, h: 4, kind: 'lab', roof: '#4870c8', to: 'labo', tx: 6, ty: 8, label: 'LABO' },
    { x: 3, y: 10, w: 4, h: 3, kind: 'house', roof: '#58a048', to: 'maisonB', tx: 4, ty: 6 },
    { x: 15, y: 10, w: 4, h: 3, kind: 'house', roof: '#c08840', to: 'maisonC', tx: 4, ty: 6 }],
  edge: { n: { to: 'route1', dx: 0 } },
  signs: { '11,14': 'BOURG-MISTRO\nLà où les légendes commencent.', '11,22': 'Un vieux sanctuaire. On y lit :\n« Quand les quatre auront été vus, l\'Ancien descendra. »' },
  npcs: [
    { id: 'garde0', x: 10, y: 1, dir: 0, look: 'girl', talk: 'garde0', hideIf: 'starter' },
    { id: 'pecheur', x: 6, y: 16, dir: 0, look: 'old', text: 'Au loin, il y a un îlot avec un sanctuaire.\nIl faudrait savoir nager pour y aller…' },
    { id: 'gamin', x: 19, y: 9, dir: 2, look: 'kid', walk: 1, text: 'Le Prof Pistache garde une orbe noire dans son labo.\nIl dit qu\'elle peut réveiller un titan !' },
    { id: 'omnistro', x: 11, y: 21, dir: 0, mon: 60, lvl: 70, legend: 1, showIf: 'quatre', hideIf: 'got60' }]
});
M('maisonB', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['bourg', 5, 13],
  npcs: [{ id: 'mamie', x: 6, y: 3, dir: 0, look: 'old', text: 'Mon petit-fils dit que les monstres de départ\nfinissent à moitié humains. Ha ! Quelle époque…' }] });
M('maisonC', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['bourg', 16, 13],
  npcs: [{ id: 'rivalmaison', x: 3, y: 2, dir: 0, look: 'girl', text: 'Mon frère Dylan est parti s\'entraîner.\nIl veut devenir plus fort que toi !' }] });

M('labo', { name: 'Labo du Prof Pistache', inside: 1, floor: 't', wall: 'lab', music: 'lab', rows: [
  'wwwwwwwwwwww',
  'wBBBMMMMBBBw',
  'w__________w',
  'wP___TTT__Pw',
  'w__________w',
  'wTT______TTw',
  'w__________w',
  'wBB______BBw',
  'w__________w',
  'wwwwwwOwwwww'],
  exitTo: ['bourg', 18, 7],
  npcs: [
    { id: 'prof', x: 6, y: 2, dir: 0, look: 'prof', talk: 'prof', hideIf: 'profgone' },
    { id: 'rival', x: 4, y: 4, dir: 1, look: 'rival', talk: 'rivalLab', hideIf: 'rival1' },
    { id: 'aide', x: 10, y: 6, dir: 2, look: 'clerk', talk: 'aide' }],
  balls: [[5, 3, 1], [6, 3, 4], [7, 3, 7]]
});

M('route1', { name: 'Route 1', music: 'route', enc: { grass: [[10, 2, 4, 30], [13, 2, 4, 30], [15, 3, 4, 20], [9, 3, 5, 15], [61, 3, 5, 5], [65, 4, 5, 2]] }, rows: [
  '########==##########',
  '#,,,,...==.....,,,,#',
  '#,,,,...==.....,,,,#',
  '#.......==.........#',
  '#..##...======.....#',
  '#..##........=..rr.#',
  '#,,,,,.......=.....#',
  '#,,,,,.......=..,,,#',
  '#,,,,,..f....=..,,,#',
  '#.......=====...,,,#',
  '#.......=..........#',
  '#.,,,,..=...###....#',
  '#.,,,,..=...###..f.#',
  '#.,,,,..=..........#',
  '#.......=====......#',
  '#..S........=..,,,,#',
  '#...........=..,,,,#',
  '#..,,,,,....=..,,,,#',
  '#..,,,,,....=......#',
  '#..,,,,,....=..##..#',
  '#...........=..##..#',
  '#.....=======......#',
  '#.....=............#',
  '#..f..=....,,,,,,..#',
  '#.....=....,,,,,,..#',
  '#.....=....,,,,,,..#',
  '#.....=............#',
  '#.....======.......#',
  '#..........=....f..#',
  '#..##......=.......#',
  '#..##......=.......#',
  '##########==########',
  '##########==########'],
  edge: { s: { to: 'bourg', dx: 0 }, n: { to: 'ville1', dx: 4 } },
  signs: { '3,15': 'ROUTE 1\n↑ Ville Frisette   ↓ Bourg-Mistro' },
  npcs: [
    { id: 'd1', x: 15, y: 5, dir: 2, look: 'kid', trainer: { name: 'Gamin Léo', team: [[13, 4], [10, 4]], money: 80, sight: 4 }, text: 'J\'ai attrapé mon Ratouille ici !', win: 'Mon Ratouille… il a mangé mon goûter.' },
    { id: 'd2', x: 8, y: 22, dir: 3, look: 'girl', trainer: { name: 'Fillette Zoé', team: [[15, 4], [61, 5]], money: 90, sight: 3 }, text: 'Mon Lapinou fait des saltos !', win: 'Il a raté son salto…' }]
});

M('ville1', { name: 'Ville Frisette', music: 'town', rows: [
  '############==##############',
  '#...........==.............#',
  '#..HHHHH....==....HHHHHHH..#',
  '#..HHHHH....==....HHHHHHH..#',
  '#..HHHHH....==....HHHHHHH..#',
  '#..HHDHH....==....HHHDHHH..#',
  '#....=......==.......=.....#',
  '#....=================.....#',
  '#..f........==.........f...#',
  '#..HHHHHH...==...HHHHH.....#',
  '#..HHHHHH...==...HHHHH.....#',
  '#..HHHHHH...==...HHHHH.....#',
  '#..HHHDHH...==...HHDHH.....#',
  '#.....=.....==.....=.......#',
  '#.....=====================.',
  '#...........==...S.........#',
  '#..ff.......==.......ff....#',
  '#...........==.............#',
  '#####.......==.......#######',
  '#####.......==.......#######',
  '############==##############'],
  bld: [
    { x: 3, y: 2, w: 5, h: 4, kind: 'house', roof: '#a05060', to: 'maisonV1', tx: 4, ty: 6 },
    { x: 18, y: 2, w: 7, h: 4, kind: 'gym', roof: '#906040', to: 'arene1', tx: 5, ty: 12, label: 'ARÈNE' },
    { x: 3, y: 9, w: 6, h: 4, kind: 'center', roof: '#e05090', to: 'centre', tx: 6, ty: 7, label: 'CENTRE' },
    { x: 17, y: 9, w: 5, h: 4, kind: 'house', roof: '#5070b0', to: 'maisonV1b', tx: 4, ty: 6 }],
  edge: { s: { to: 'route1', dx: -4 }, e: { to: 'route2', dy: -9 } },
  heal: 'centre', shop: 'ville1',
  signs: { '17,15': 'VILLE FRISETTE\nLa ville où les cheveux frisent avec le vent.' },
  npcs: [
    { id: 'garde1', x: 27, y: 14, dir: 2, look: 'grunt', talk: 'garde1', hideIf: 'badge1' },
    { id: 'v1a', x: 14, y: 16, dir: 0, look: 'old', walk: 1, text: 'Le champion Rocco utilise des monstres Roche.\nL\'Eau et la Plante les font fondre !' },
    { id: 'v1b', x: 9, y: 7, dir: 3, look: 'girl', text: 'Tu as vu ? Des types en violet traînent vers la Route 2.\nIls disent qu\'ils sont… les Brouilleurs.' }]
});
M('maisonV1', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['ville1', 5, 6],
  npcs: [{ id: 'cadeau1', x: 5, y: 3, dir: 0, look: 'old', talk: 'cadeauEvolix' }] });
M('maisonV1b', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['ville1', 19, 13],
  npcs: [{ id: 'v1c', x: 3, y: 3, dir: 3, look: 'kid', text: 'Les CT apprennent des attaques à tes monstres.\nLes CS servent aussi en dehors des combats !' }] });

// Centre Monstro (soins + boutique + PC) : même intérieur pour toutes les villes
M('centre', { name: 'Centre Monstro', inside: 1, floor: 't', wall: 'center', music: 'center', rows: [
  'wwwwwwwwwwwww',
  'wPB_______BPw',
  'w___TTTTTTT_w',
  'w_M_________w',
  'w___________w',
  'wP___TT_____w',
  'w___________w',
  'w___________w',
  'wwwwwwOwwwwww'],
  npcs: [
    { id: 'infirmiere', x: 6, y: 1, dir: 0, look: 'nurse', talk: 'soin', fixed: 1 },
    { id: 'vendeur', x: 9, y: 1, dir: 0, look: 'clerk', talk: 'boutique', fixed: 1 },
    { id: 'pc', x: 2, y: 3, dir: 0, obj: 'pc', talk: 'pc' },
    { id: 'centreNpc', x: 8, y: 6, dir: 2, look: 'hiker', talk: 'centreNpc' }]
});

M('arene1', { name: 'Arène de Frisette', inside: 1, floor: 'g', floorV: 0, wall: 'gym', music: 'gym', rows: [
  'wwwwwwwwwww',
  'wr___g___rw',
  'w_________w',
  'wrr_____rrw',
  'w_________w',
  'w___r_r___w',
  'w_________w',
  'wrr_____rrw',
  'w_________w',
  'w___r_r___w',
  'w_________w',
  'w_________w',
  'w_________w',
  'wwwwwOwwwww'],
  exitTo: ['ville1', 21, 6],
  npcs: [
    { id: 'rocco', x: 5, y: 1, dir: 0, look: 'gym1', talk: 'rocco' },
    { id: 'a1a', x: 3, y: 6, dir: 3, look: 'hiker', trainer: { name: 'Montagnard Gégé', team: [[20, 9], [49, 10]], money: 200, sight: 3 }, text: 'Tu n\'iras pas plus loin que ce caillou !', win: 'Je me suis pris un rocher.' },
    { id: 'a1b', x: 7, y: 10, dir: 2, look: 'hiker', trainer: { name: 'Montagnard Momo', team: [[20, 10], [35, 10]], money: 200, sight: 3 }, text: 'Rocco est le plus dur de tous !', win: 'Bon… vas-y, il t\'attend.' }]
});

M('route2', { name: 'Route 2 · Bois Murmure', music: 'route', battleBg: 'forest', enc: { grass: [[10, 7, 10, 20], [15, 6, 9, 15], [16, 8, 10, 10], [18, 8, 11, 15], [40, 8, 11, 15], [35, 8, 11, 15], [25, 8, 11, 10], [65, 9, 11, 3]], forest: [[17, 10, 13, 15], [29, 10, 13, 15], [46, 11, 13, 10], [40, 10, 13, 20], [16, 10, 12, 20], [31, 10, 12, 10], [47, 12, 14, 10]] }, rows: [
  '########################################',
  '#....,,,,,......########################',
  '#....,,,,,......#,,,,##,,,,,##,,,,.....#',
  '#..S.,,,,,......#,,,,##,,,,,##,,,,.....#',
  '#...............k......................#',
  '=================k..##....##....,,,,...#',
  '#........,,,,...#,,,##....##....,,,,...#',
  '#........,,,,...#,,,,,,.........,,,,...#',
  '#..ff....,,,,...#####,,,,.......##.....#',
  '#...............#####...........##.....#',
  '#..,,,,,,,......#,,,,,,,,,,....,,,,,...#',
  '#..,,,,,,,......#,,,,,,,,,,....,,,,,...#',
  '#..,,,,,,,.....=#............=========.=',
  '#..............=#............=.........=',
  '#.....=========k===============........=',
  '#.....=.......~~~~.......,,,,,.........#',
  '#.....=.....~~~~~~~~.....,,,,,.........#',
  '#.,,,,=.....~~~~~~~~...................#',
  '#.,,,,=......~~~~~~....................#',
  '########################################'],
  edge: { w: { to: 'ville1', dy: 9 }, e: { to: 'ville2', dy: -4 } },
  forestZone: [17, 2, 38, 13],
  signs: { '3,3': 'ROUTE 2 · BOIS MURMURE\n→ Ville Lagune\nLes arbres murmurent quand on passe…' },
  npcs: [
    { id: 'r2a', x: 10, y: 9, dir: 3, look: 'kid', trainer: { name: 'Gamin Hugo', team: [[15, 8], [16, 9], [18, 10]], money: 160, sight: 4 }, text: 'J\'ai un Zappy, il fait des étincelles !', win: 'Il est tout déchargé…' },
    { id: 'g1', x: 21, y: 7, dir: 2, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[66, 11], [23, 11]], money: 300, sight: 4, grunt: 1 }, text: 'Hé ! Ici c\'est le territoire des BROUILLEURS !\nTu as vu nos monstres contaminés ?', win: 'Grr… Le Masque va me tuer…', after: 'Le Masque savait exactement où le vieux rangeait l\'Orbe.\nComme s\'il avait la clé du labo… Oups, j\'ai rien dit !' },
    { id: 'g2', x: 31, y: 11, dir: 1, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[69, 12], [66, 12]], money: 300, sight: 3, grunt: 1 }, text: 'On empoisonne la forêt pour le Projet Brouillard !', win: 'Les arbres… ils murmurent encore…' },
    { id: 'r2b', x: 35, y: 4, dir: 2, look: 'girl', trainer: { name: 'Fille Lina', team: [[31, 12], [17, 12]], money: 180, sight: 3 }, text: 'Mon Lutinou sème des étoiles !', win: 'Plus d\'étoiles…' },
    { id: 'rival2', x: 38, y: 12, dir: 2, look: 'rival', talk: 'rival2', hideIf: 'rival2' }]
});

M('ville2', { name: 'Ville Lagune', music: 'town2', rows: [
  '###########==###############',
  '#..........==..............#',
  '#..HHHHHH..==..HHHHHHH.....#',
  '#..HHHHHH..==..HHHHHHH.....#',
  '#..HHHHHH..==..HHHHHHH.....#',
  '#..HHDHHH..==..HHHDHHH.....#',
  '#....=.....==.....=........#',
  '#....======================.',
  '=..........==...............',
  '=..f.......==.....S........=',
  '=..........==.......HHHHH..#',
  '#..~~~~~~..==.......HHHHH..#',
  '#.~~~~~~~~.==.......HHDHH..#',
  '#.~~~~~~~~.==.........=....#',
  '#.~~~pp~~~.=============...#',
  '#..~~~~~~..==..............#',
  '#..........==....ff........#',
  '############################'],
  bld: [
    { x: 3, y: 2, w: 6, h: 4, kind: 'center', roof: '#e05090', to: 'centre', tx: 6, ty: 7, label: 'CENTRE' },
    { x: 15, y: 2, w: 7, h: 4, kind: 'gym', roof: '#3080c0', to: 'arene2', tx: 5, ty: 12, label: 'ARÈNE' },
    { x: 20, y: 10, w: 5, h: 3, kind: 'house', roof: '#40a0a0', to: 'maisonV2', tx: 4, ty: 6 }],
  edge: { w: { to: 'route2', dy: 4 }, n: { to: 'route3', dx: -5 } },
  heal: 'centre', shop: 'ville2',
  signs: { '18,9': 'VILLE LAGUNE\nSon lac était si clair… avant.' },
  npcs: [
    { id: 'garde2', x: 11, y: 1, dir: 0, look: 'hiker', talk: 'garde2', hideIf: 'badge2' },
    { id: 'v2a', x: 8, y: 9, dir: 2, look: 'girl', text: 'Le lac devient vert… On dit que la pollution\nvient des Terres Contaminées, derrière la grotte.' },
    { id: 'v2b', x: 24, y: 6, dir: 0, look: 'old', walk: 1, text: 'Les pierres d\'évolution sont vendues au Centre.\nÉvolix peut évoluer de quatre façons !' }]
});
M('maisonV2', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town2', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['ville2', 22, 13],
  npcs: [{ id: 'ctgift', x: 6, y: 2, dir: 0, look: 'swim', talk: 'ctDraco' }] });

M('arene2', { name: 'Arène de Lagune', inside: 1, floor: 'g', floorV: 1, wall: 'gym', music: 'gym', rows: [
  'wwwwwwwwwww',
  'w~___g___~w',
  'w~_______~w',
  'w~~_____~~w',
  'w_________w',
  'w__~~_~~__w',
  'w_________w',
  'w~~_____~~w',
  'w_________w',
  'w__~~_~~__w',
  'w_________w',
  'w_________w',
  'w_________w',
  'wwwwwOwwwww'],
  exitTo: ['ville2', 18, 6],
  npcs: [
    { id: 'marine', x: 5, y: 1, dir: 0, look: 'gym2', talk: 'marine' },
    { id: 'a2a', x: 2, y: 6, dir: 3, look: 'swim', trainer: { name: 'Nageur Teddy', team: [[25, 15], [47, 16]], money: 320, sight: 3 }, text: 'Plouf ! Prêt à te faire mouiller ?', win: 'J\'ai bu la tasse…' },
    { id: 'a2b', x: 8, y: 10, dir: 2, look: 'swim', trainer: { name: 'Nageuse Inès', team: [[65, 16], [25, 16]], money: 320, sight: 3 }, text: 'Marine est la reine des vagues !', win: 'Elle va te noyer, tu vas voir.' }]
});

M('route3', { name: 'Route 3 · Mont Zébulon', music: 'route', enc: { grass: [[11, 15, 18, 15], [18, 15, 18, 10], [20, 16, 19, 15], [27, 16, 19, 15], [33, 16, 19, 15], [42, 16, 19, 10], [23, 16, 18, 10], [63, 16, 19, 10]], snow: [[27, 18, 21, 40], [28, 20, 22, 10], [20, 18, 21, 25], [46, 18, 21, 25]] }, rows: [
  'XXXXXXXXXXXXXXXXXXXXXX',
  'XnnnnnnnnnXXXXXXXXXXXX',
  'XnnnnnnnnnXXXXXXXXXXXX',
  'Xnnnn,,nnnXXXXXCCXXXXX',
  'XnnK,,,nnnXXXXXCCXXXXX',
  'XXXK.....nX....==....X',
  'XXX......n.....==....X',
  'X..,,,,..........,,,.X',
  'X..,,,,..r.......,,,.X',
  'X..,,,,..........,,,.X',
  'X.....=========......X',
  'X.....=.......=..rr..X',
  'X.S...=.......=......X',
  'X.....=..,,,,.=..,,,.X',
  'X..rr.=..,,,,.=..,,,.X',
  'X.....=..,,,,.=......X',
  'X.....=.......=......X',
  'X..,,,=,,,....=..f...X',
  'X..,,,=,,,....=......X',
  'X.....=.......=====..X',
  'X..f..=...........=..X',
  'X.....=...........=..X',
  'X.....=......,,,,.=..X',
  'X.....=......,,,,.=..X',
  'X.....=...........=..X',
  'XXXXXX=XXXXXXXXXXXXXXX'],
  edge: { s: { to: 'ville2', dx: 5 } },
  warps: [{ x: 15, y: 3, to: 'grotte', tx: 3, ty: 22 }, { x: 16, y: 3, to: 'grotte', tx: 4, ty: 22 }],
  signs: { '2,12': 'MONT ZÉBULON\n↑ Grotte Mistro   ↖ Sommet enneigé\n« L\'orage gronde là-haut. Ne montez pas. »' },
  npcs: [
    { id: 'r3a', x: 12, y: 13, dir: 2, look: 'hiker', trainer: { name: 'Montagnard Bob', team: [[21, 19], [20, 18], [36, 19]], money: 380, sight: 4 }, text: 'Ce mont est à moi !', win: 'Je redescends…' },
    { id: 'r3b', x: 18, y: 8, dir: 2, look: 'kid', trainer: { name: 'Karatéka Kenzo', team: [[33, 19], [34, 21]], money: 420, sight: 4 }, text: 'HAAA ! Mes poings sont prêts !', win: 'Aïe… mes poings…' },
    { id: 'tempestor', x: 5, y: 2, dir: 0, mon: 56, lvl: 45, legend: 1, hideIf: 'got56' }]
});

M('grotte', { name: 'Grotte Mistro', music: 'cave', battleBg: 'cave', dark: 1, enc: { cave: [[20, 20, 23, 25], [35, 20, 23, 15], [29, 21, 23, 15], [48, 21, 24, 15], [44, 21, 23, 10], [21, 22, 24, 10], [37, 21, 23, 4], [50, 20, 24, 1], [30, 22, 24, 5]] }, rows: [
  'cccccccccccccccccccccccccccccc',
  'cnnnnnnnccccccccccccccCCCCCCCc',
  'cnnnnnnnccccccccccccccCCCCCCCc',
  'cnnnnnnnKCCCCCCCCCCCCCCCCrCCCc',
  'cccccccccCCCCrCCCCCCcccCCCCCCc',
  'cccccccccCCCCCCCCCCCcccCCCCCCC',
  'cCCCCCCCCCCCCcccCCCCCCCCCCCCCC',
  'cCCrCCCCCCCCCcccCCCCCCCCCrCCCc',
  'cCCCCCCcccCCCCCCCCCCCCCCCCCCCc',
  'cCCCCCCcccCCCCCCCCrCCCCcccCCCc',
  'cCCCCCCCCCCCCCCCCCCCCCCcccCCCc',
  'cCCCrrCCCCCCCcccCCCCCCCCCCCCCc',
  'cCCCCCCCCCCCCcccCCCCCCCCCCCCCc',
  'cCCCCCCCrCCCCCCCCCCCCCrCCCCCCc',
  'cccCCCCCCCCCCCCCCCCCCCCCCCCCCc',
  'cccCCCCCCCCcccccccCCCCCCCCcccc',
  'cCCCCCCCCCCcccccccCCCCCCCCcccc',
  'cCCCCrCCCCCCCCCCCCCCCCCCCCCCCc',
  'cCCCCCCCCCCCCCCCCCCCCCCCCCCCCc',
  'cCCCCCCCCCCCrCCCCCCCCCCCrCCCCc',
  'cCCCCCCCCCCCCCCCCCCCCCCCCCCCCc',
  'cCCCCCCCCCCCCCCCCCCCCCCCCCCCCc',
  'cCCCCCCCCCCCCCCCCCCCCCCCCCCCCc',
  'cccOOccccccccccccccccccccccccc'],
  warps: [{ x: 3, y: 23, to: 'route3', tx: 15, ty: 4 }, { x: 4, y: 23, to: 'route3', tx: 16, ty: 4 }, { x: 29, y: 5, to: 'terres', tx: 1, ty: 13 }],
  npcs: [
    { id: 'g3', x: 14, y: 18, dir: 2, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[66, 21], [68, 22]], money: 500, sight: 4, grunt: 1 }, text: 'On creuse pour trouver la Mère-Orbe !', win: 'Ma pioche est cassée…' },
    { id: 'vipere', x: 21, y: 10, dir: 2, look: 'boss', talk: 'vipere', hideIf: 'vipere' },
    { id: 'g4', x: 26, y: 6, dir: 2, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[69, 23], [70, 23]], money: 500, sight: 4, grunt: 1 }, text: 'Derrière moi : les Terres Contaminées. Notre maison !', win: 'Vas-y… tu vas respirer la brume.' },
    { id: 'glacior', x: 3, y: 2, dir: 0, mon: 57, lvl: 45, legend: 1, hideIf: 'got57' },
    { id: 'ctball', x: 27, y: 2, dir: 0, obj: 'ball', item: 'ct22' }]
});

M('terres', { name: 'Terres Contaminées', music: 'nox', battleBg: 'nox', tox: 1, enc: { tox: [[66, 24, 27, 22], [68, 25, 27, 12], [69, 25, 27, 12], [70, 25, 27, 12], [71, 26, 28, 6], [72, 26, 28, 8], [73, 26, 28, 8], [74, 26, 28, 8], [67, 28, 29, 3], [23, 24, 27, 9]] }, rows: [
  'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
  'XxxxxxxXXXXXXX==XXXXXXXxxxxxxX',
  'XxxxxxxXX.....==.....XXxxxxxxX',
  'Xxxpxxx...HHHHHHHHH...xxxxpxxX',
  'XxxxxxxF..HHHHHHHHH..FxxxxxxxX',
  'XXxxxx.F..HHHHHHHHH..F.xxxxxxX',
  'XXxxxx.F..HHHHDHHHH..F.xxxxxxX',
  'XX.....FFFF...=...FFFF.....xxX',
  'Xxxxx.........=..........xxxxX',
  'Xxxxx...pp....=....pp....xxxxX',
  'Xxpxx...pp....=....pp....xpxxX',
  'Xxxxx.........=..........xxxxX',
  'X.............=...............',
  '=.............=.........S.....',
  'X.....xxxx....=....xxxx......X',
  'X..x..xpxx....=....xxpx...xx.X',
  'X..x..xxxx....=....xxxx...xx.X',
  'X............................X',
  'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
  'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX'],
  bld: [{ x: 10, y: 3, w: 9, h: 4, kind: 'base', roof: '#3a2a50', to: 'base', tx: 7, ty: 10, label: 'BROUILLEURS' }],
  edge: { e: { to: 'ville3', dy: -8 } },
  warps: [{ x: 0, y: 13, to: 'grotte', tx: 28, ty: 5 }, { x: 14, y: 1, to: 'tour1', tx: 7, ty: 10 }, { x: 15, y: 1, to: 'tour1', tx: 7, ty: 10 }],
  signs: { '24,13': 'TERRES CONTAMINÉES\nAvant, c\'était la Prairie Dorée.\n→ Cendreville   ↑ Tour Mistro' },
  npcs: [
    { id: 'gardeTour', x: 14, y: 2, dir: 0, look: 'grunt', talk: 'gardeTour', hideIf: 'badge3' },
    { id: 'g5', x: 6, y: 12, dir: 3, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[67, 26], [72, 26]], money: 600, sight: 4, grunt: 1 }, text: 'Respire la brume, petit. Elle rend les monstres PLUS FORTS.', win: 'Plus forts… mais plus méchants aussi…' },
    { id: 'g6', x: 22, y: 9, dir: 2, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[73, 27], [74, 27]], money: 600, sight: 4, grunt: 1 }, text: 'Le Masque va réveiller Monstro. Et après, plus rien ne l\'arrêtera !', win: 'Tu… tu ne comprends rien…' },
    { id: 'rescape', x: 26, y: 16, dir: 2, look: 'kid', text: 'Mon Pioupiou est devenu tout noir dans la brume…\nIl paraît que le Masque a créé un dragon avec une écaille de Monstro.' }]
});
M('base', { name: 'QG des Brouilleurs', inside: 1, floor: 'v', wall: 'tower', music: 'nox', battleBg: 'nox', rows: [
  'wwwwwwwwwwwwwww',
  'wMMMwMMMMMwMMMw',
  'w_____________w',
  'wTT___B_B___TTw',
  'w_____________w',
  'wMM_________MMw',
  'w______P______w',
  'w_____________w',
  'wBB_________BBw',
  'w_____________w',
  'w_____________w',
  'wwwwwwwOwwwwwww'],
  exitTo: ['terres', 14, 7],
  npcs: [
    { id: 'g7', x: 4, y: 7, dir: 3, look: 'grunt', trainer: { name: 'Scientifique Brouilleur', team: [[68, 27], [71, 28]], money: 800, sight: 3, grunt: 1 }, text: 'Tu n\'as rien à faire dans notre labo !', win: 'Mes données… mes précieuses données !' },
    { id: 'ordi', x: 7, y: 1, obj: 'pc', talk: 'ordiBase' },
    { id: 'ctbase', x: 13, y: 2, obj: 'ball', item: 'ct02' },
    { id: 'master', x: 1, y: 9, obj: 'ball', item: 'masterball' }]
});

M('ville3', { name: 'Cendreville', music: 'town3', battleBg: 'ash', enc: {}, rows: [
  'XXXXXXXXXXXXXXXXXXXXXXXXXX',
  'Xaaaaaaa...........aaaaaaX',
  'Xaa.HHHHHH....HHHHHHH...aX',
  'Xa..HHHHHH....HHHHHHH....X',
  '=...HHHHHH....HHHHHHH....X',
  '=a..HHDHHH....HHHDHHH...aX',
  'Xa....=..........=......aX',
  'Xa....=================..X',
  'Xa.......f......=.....f..X',
  'Xaa....HHHHH....=.......aX',
  'Xa.....HHHHH....=.S.....aX',
  'Xa.....HHDHH....=.......aX',
  'Xa.......=======........aX',
  'Xaaaa.........aaaaaaaaaaaX',
  'XXXXXXXXXXXXXXXXXXXXXXXXXX'],
  bld: [
    { x: 4, y: 2, w: 6, h: 4, kind: 'center', roof: '#e05090', to: 'centre', tx: 6, ty: 7, label: 'CENTRE' },
    { x: 14, y: 2, w: 7, h: 4, kind: 'gym', roof: '#c03020', to: 'arene3', tx: 5, ty: 12, label: 'ARÈNE' },
    { x: 7, y: 9, w: 5, h: 3, kind: 'house', roof: '#806060', to: 'maisonV3', tx: 4, ty: 6 }],
  edge: { w: { to: 'terres', dy: 8 } },
  heal: 'centre', shop: 'ville3',
  signs: { '18,10': 'CENDREVILLE\nAu pied du volcan qui dort.' },
  npcs: [
    { id: 'v3a', x: 12, y: 8, dir: 0, look: 'old', walk: 1, text: 'Braise, notre championne, est la plus forte des trois.\nPrends des monstres Eau ou Roche !' },
    { id: 'v3b', x: 21, y: 9, dir: 2, look: 'girl', text: 'La Tour Mistro… elle brille en violet la nuit.\nLes Brouilleurs y sont tous montés.' }]
});
M('maisonV3', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town3', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['ville3', 9, 12],
  npcs: [{ id: 'bonbon', x: 5, y: 3, dir: 0, look: 'old', talk: 'cadeauBonbon' }] });
M('arene3', { name: 'Arène de Cendreville', inside: 1, floor: 'g', floorV: 2, wall: 'gym', music: 'gym', rows: [
  'wwwwwwwwwww',
  'wP___g___Pw',
  'w_________w',
  'wMM_____MMw',
  'w_________w',
  'w___M_M___w',
  'w_________w',
  'wMM_____MMw',
  'w_________w',
  'w___M_M___w',
  'w_________w',
  'w_________w',
  'w_________w',
  'wwwwwOwwwww'],
  exitTo: ['ville3', 17, 6],
  npcs: [
    { id: 'braise', x: 5, y: 1, dir: 0, look: 'gym3', talk: 'braise' },
    { id: 'a3a', x: 3, y: 6, dir: 3, look: 'gym3', trainer: { name: 'Cracheur Dino', team: [[42, 25], [43, 26]], money: 520, sight: 3 }, text: 'Ça chauffe ici !', win: 'Éteint…' },
    { id: 'a3b', x: 7, y: 10, dir: 2, look: 'girl', trainer: { name: 'Pyro Léa', team: [[52, 26], [42, 26]], money: 520, sight: 3 }, text: 'Mon Flamévo va te griller !', win: 'Grillée, c\'est moi…' }]
});

M('tour1', { name: 'Tour Mistro · Hall', inside: 1, floor: 'v', wall: 'tower', music: 'tower', battleBg: 'tower', enc: { tower: [[30, 28, 31, 25], [29, 27, 30, 25], [46, 28, 31, 20], [45, 28, 31, 15], [28, 28, 31, 15]] }, rows: [
  'wwwwwwwwwwwwwww',
  'wv_____U_____vw',
  'w_____________w',
  'wM___V___V___Mw',
  'w_____________w',
  'w___V_____V___w',
  'w_____________w',
  'wM___________Mw',
  'w___V_____V___w',
  'w_____________w',
  'w_____________w',
  'wwwwwwwOwwwwwww'],
  exitTo: ['terres', 14, 2], upTo: ['tour2', 7, 10],
  npcs: [{ id: 'rival3', x: 7, y: 4, dir: 0, look: 'rival', talk: 'rival3', hideIf: 'rival3' },
    { id: 'g8', x: 3, y: 9, dir: 3, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[69, 29], [72, 30]], money: 700, sight: 3, grunt: 1 }, text: 'Personne ne monte !', win: '…Monte, alors.' }]
});
M('tour2', { name: 'Tour Mistro · Sommet', inside: 1, floor: 'v', wall: 'tower', music: 'tower', battleBg: 'tower', rows: [
  'wwwwwwwwwwwwwww',
  'w_____________w',
  'w___V_____V___w',
  'w_____________w',
  'w_____________w',
  'wV___________Vw',
  'w_____________w',
  'w_____________w',
  'w___V_____V___w',
  'w_____________w',
  'w_____________w',
  'wwwwwwwOwwwwwww'],
  downTo: ['tour1', 7, 2],
  npcs: [
    { id: 'masque', x: 7, y: 3, dir: 0, look: 'boss', talk: 'masque', hideIf: 'masque' },
    { id: 'monstro', x: 7, y: 1, dir: 0, mon: 58, lvl: 42, legend: 1, showIf: 'masque', hideIf: 'got58' },
    { id: 'mistro', x: 11, y: 1, dir: 0, mon: 59, lvl: 50, legend: 1, showIf: 'fin', hideIf: 'got59', after58: 1 }]
});
