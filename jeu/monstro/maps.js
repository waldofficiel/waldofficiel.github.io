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

M('bourg', { name: 'Bourg-Mistro', music: 'town', biome: 'tropical', rows: [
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
  npcs: [{ id: 'mamie', x: 6, y: 3, dir: 0, look: 'old', text: 'Mon petit-fils dit que les monstros de départ\nfinissent à moitié humains. Ha ! Quelle époque…' }] });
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

M('route1', { name: 'Route 1 · Forêt des Pins', music: 'route', biome: 'pine', enc: { grass: [[10, 2, 4, 30], [13, 2, 4, 30], [15, 3, 4, 20], [16, 3, 5, 15], [61, 3, 5, 5], [65, 4, 5, 2], [35, 3, 5, 12]] }, rows: [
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

M('ville1', { name: 'Ville Frisette', music: 'town', biome: 'tropical', rows: [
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
    { id: 'v1a', x: 14, y: 16, dir: 0, look: 'old', walk: 1, talk: 'jardinier' },
    { id: 'v1b', x: 9, y: 7, dir: 3, look: 'girl', text: 'Tu as vu ? Des types en violet traînent vers la Route 2.\nIls disent qu\'ils sont… les Brouilleurs.' }]
});
M('maisonV1', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['ville1', 5, 6],
  npcs: [{ id: 'cadeau1', x: 5, y: 3, dir: 0, look: 'old', talk: 'cadeauEvolix' }] });
M('maisonV1b', { name: 'Maison', inside: 1, floor: '_', wall: 'house', music: 'town', rows: ['wwwwwwwwww', 'wBB___TT_w', 'w______TPw', 'w________w', 'w__TT____w', 'w__TT____w', 'w________w', 'wwwwOwwwww'], exitTo: ['ville1', 19, 13],
  npcs: [{ id: 'v1c', x: 3, y: 3, dir: 3, look: 'kid', text: 'Les CT apprennent des attaques à tes monstros.\nLes CS servent aussi en dehors des combats !' }] });

// Centre Monstro (soins + boutique + PC) : même intérieur pour toutes les villes
M('boutique', { name: 'Boutique', inside: 1, floor: 't', wall: 'shop', music: 'shop', rows: [
  'wwwwwwwwwww',
  'w@@@___%%&w',
  'w__TTTTT__w',
  'w_________w',
  'w_QQ___QQ_w',
  'w!________w',
  'wP_^_____Pw',
  'wwwwwOwwwww'],
  npcs: [
    { id: 'vendeur2', x: 5, y: 1, dir: 0, look: 'clerk', talk: 'boutique', fixed: 1 },
    { id: 'client', x: 8, y: 5, dir: 3, look: 'girl', walk: 1, text: 'Ici on trouve tout : potions, Monstro-Balls, herbes… et même des pierres qui font évoluer !' }]
});
M('centre', { name: 'Centre Monstro', inside: 1, floor: 't', wall: 'center', music: 'center', rows: [
  'wwwwwwwwwwwww',
  'wPB_______BPw',
  'w___TTTTTTT_w',
  'w_M_________w',
  'w___________w',
  'wPTT________w',
  'w!!________&w',
  'w__________%w',
  'wwwwwwOwwwwww'],
  npcs: [
    { id: 'infirmiere', x: 6, y: 1, dir: 0, look: 'nurse', talk: 'soin', fixed: 1 },
    { id: 'vendeur', x: 9, y: 1, dir: 0, look: 'clerk', talk: 'boutique', fixed: 1 },
    { id: 'pc', x: 2, y: 3, dir: 0, obj: 'pc', talk: 'pc' },
    { id: 'centreNpc', x: 8, y: 6, dir: 2, look: 'hiker', talk: 'centreNpc' },
    { id: 'voyageur', x: 5, y: 5, dir: 0, look: 'tourist', talk: 'voyageur' }]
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

M('route2', { name: 'Route 2 · Bois Murmure', music: 'jungle', biome: 'jungle', battleBg: 'forest', enc: { grass: [[66, 8, 11, 14], [74, 9, 11, 5], [78, 8, 11, 10], [84, 10, 12, 4], [91, 10, 12, 2], [10, 7, 10, 20], [15, 6, 9, 15], [16, 8, 10, 10], [18, 8, 11, 15], [40, 8, 11, 15], [35, 8, 11, 15], [64, 8, 11, 10], [65, 9, 11, 3]], forest: [[17, 10, 13, 15], [29, 10, 13, 15], [46, 11, 13, 10], [40, 10, 13, 20], [16, 10, 12, 20], [31, 10, 12, 10], [48, 12, 14, 8]] }, rows: [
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
    { id: 'g1', x: 21, y: 7, dir: 2, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[94, 11], [23, 11]], money: 300, sight: 4, grunt: 1 }, text: 'Hé ! Ici c\'est le territoire des BROUILLEURS !\nTu as vu nos monstros contaminés ?', win: 'Grr… Le Masque va me tuer…', after: 'Le Masque savait exactement où le vieux rangeait l\'Orbe.\nComme s\'il avait la clé du labo… Oups, j\'ai rien dit !' },
    { id: 'g2', x: 31, y: 11, dir: 1, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[97, 12], [94, 12]], money: 300, sight: 3, grunt: 1 }, text: 'On empoisonne la forêt pour le Projet Brouillard !', win: 'Les arbres… ils murmurent encore…' },
    { id: 'r2b', x: 35, y: 4, dir: 2, look: 'girl', trainer: { name: 'Fille Lina', team: [[31, 12], [17, 12]], money: 180, sight: 3 }, text: 'Mon Lutinou sème des étoiles !', win: 'Plus d\'étoiles…' },
    { id: 'rival2', x: 38, y: 12, dir: 2, look: 'rival', talk: 'rival2', hideIf: 'rival2' }]
});

M('ville2', { name: 'Ville Lagune', music: 'town2', biome: 'tropical', rows: [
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
  '=..........==......HHHHHHHu#',
  '#..~~~~~~..==......HHHHHHHu#',
  '#.~~~~~~~~.==......HHHDHHHu#',
  '#.~~~~~~~~.============...u#',
  '#.~~~pp~~~.==FFFFFFFFFFFFFu#',
  '#..~~~~~~..==FGGGGGGGGGGGGG#',
  '#..........==FGGGGGGGGGGGGG#',
  '############################'],
  bld: [
    { x: 3, y: 2, w: 6, h: 4, kind: 'center', roof: '#e05090', to: 'centre', tx: 6, ty: 7, label: 'CENTRE' },
    { x: 15, y: 2, w: 7, h: 4, kind: 'gym', roof: '#3080c0', to: 'arene2', tx: 5, ty: 12, label: 'ARÈNE' },
    { x: 19, y: 10, w: 7, h: 3, kind: 'house', pension: 1, roof: '#c84848', wallc: '#f4e0b0', to: 'maisonV2', tx: 4, ty: 6, label: 'PENSION' }],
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

M('route3', { name: 'Route 3 · Mont Zébulon', music: 'desert', biome: 'desert', enc: { grass: [[72, 15, 18, 14], [80, 15, 18, 12], [85, 16, 19, 10], [83, 16, 19, 6], [79, 17, 19, 3], [11, 15, 18, 15], [18, 15, 18, 10], [20, 16, 19, 15], [27, 16, 19, 15], [33, 16, 19, 15], [42, 16, 19, 10], [23, 16, 18, 15], [24, 18, 20, 4], [63, 16, 19, 12], [64, 17, 19, 6]], snow: [[27, 18, 21, 40], [28, 20, 22, 10], [20, 18, 21, 25], [46, 18, 21, 25]] }, rows: [
  'XXXXXXXXXXXXXXXXXXXXXX',
  'X.........XXXXXXXXXXXX',
  'X.........XXXXXXXXXXXX',
  'X....,,...XXXXXCCXXXXX',
  'X..K,,,...XXXXXCCXXXXX',
  'XXXK......X....==....X',
  'XXX............==....X',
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
  signs: { '2,12': 'MONT ZÉBULON\n↑ Grotte Mistro   ↖ Sommet du Zébulon\n« On dit qu\'un oiseau-tonnerre s\'y posera quand la région sera sauvée. »' },
  npcs: [
    { id: 'r3a', x: 12, y: 13, dir: 2, look: 'hiker', trainer: { name: 'Montagnard Bob', team: [[21, 19], [20, 18], [36, 19]], money: 380, sight: 4 }, text: 'Ce mont est à moi !', win: 'Je redescends…' },
    { id: 'r3b', x: 18, y: 8, dir: 2, look: 'kid', trainer: { name: 'Karatéka Kenzo', team: [[33, 19], [34, 21]], money: 420, sight: 4 }, text: 'HAAA ! Mes poings sont prêts !', win: 'Aïe… mes poings…' },
    { id: 'tempestor', x: 5, y: 2, dir: 0, mon: 56, lvl: 56, legend: 1, showIf: 'masque', hideIf: 'got56' }]
});

M('grotte', { name: 'Grotte Mistro', music: 'cave', battleBg: 'cave', dark: 1, enc: { cave: [[82, 21, 24, 6], [88, 20, 23, 4], [20, 20, 23, 25], [35, 20, 23, 15], [29, 21, 23, 15], [48, 21, 24, 15], [44, 21, 23, 10], [21, 22, 24, 10], [37, 21, 23, 4], [50, 20, 24, 1], [30, 22, 24, 5]] }, rows: [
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
    { id: 'g3', x: 14, y: 18, dir: 2, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[94, 21], [96, 22]], money: 500, sight: 4, grunt: 1 }, text: 'On creuse pour trouver la Mère-Orbe !', win: 'Ma pioche est cassée…' },
    { id: 'vipere', x: 21, y: 10, dir: 2, look: 'vipere', talk: 'vipere', hideIf: 'vipere' },
    { id: 'g4', x: 26, y: 6, dir: 2, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[97, 23], [98, 23]], money: 500, sight: 4, grunt: 1 }, text: 'Derrière moi : les Terres Contaminées. Notre maison !', win: 'Vas-y… tu vas respirer la brume.' },
    { id: 'glacior', x: 3, y: 2, dir: 0, mon: 57, lvl: 56, legend: 1, showIf: 'masque', hideIf: 'got57' },
    { id: 'ctball', x: 27, y: 2, dir: 0, obj: 'ball', item: 'ct22' }]
});

M('terres', { name: 'Terres Contaminées', music: 'nox', battleBg: 'nox', tox: 1, enc: { tox: [[94, 24, 27, 22], [96, 25, 27, 12], [97, 25, 27, 12], [98, 25, 27, 12], [99, 26, 28, 6], [100, 26, 28, 8], [101, 26, 28, 8], [102, 26, 28, 8], [95, 28, 29, 3], [94, 25, 27, 9]] }, rows: [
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
    { id: 'g5', x: 6, y: 12, dir: 3, look: 'grunt', hideIf: 'fin', trainer: { name: 'Sbire Brouilleur', team: [[95, 26], [100, 26]], money: 600, sight: 4, grunt: 1 }, text: 'Respire la brume, petit. Elle rend les monstros PLUS FORTS.', win: 'Plus forts… mais plus méchants aussi…' },
    { id: 'g6', x: 22, y: 9, dir: 2, look: 'grunt', hideIf: 'fin', trainer: { name: 'Sbire Brouilleur', team: [[101, 27], [102, 27]], money: 600, sight: 4, grunt: 1 }, text: 'Le Masque va réveiller Mastro. Et après, plus rien ne l\'arrêtera !', win: 'Tu… tu ne comprends rien…' },
    { id: 'rescape', x: 26, y: 16, dir: 2, look: 'kid', text: 'Mon Pioupiou est devenu tout noir dans la brume…\nIl paraît que le Masque a créé un dragon avec une écaille de Mastro.' }]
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
    { id: 'g7', x: 4, y: 7, dir: 3, look: 'grunt', trainer: { name: 'Scientifique Brouilleur', team: [[96, 27], [99, 28]], money: 800, sight: 3, grunt: 1 }, text: 'Tu n\'as rien à faire dans notre labo !', win: 'Mes données… mes précieuses données !' },
    { id: 'ordi', x: 7, y: 1, obj: 'pc', talk: 'ordiBase' },
    { id: 'ctbase', x: 13, y: 2, obj: 'ball', item: 'ct02' },
    { id: 'master', x: 1, y: 9, obj: 'ball', item: 'masterball' }]
});

M('ville3', { name: 'Cendreville', music: 'town3', biome: 'volcan', battleBg: 'ash', enc: {}, rows: [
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
    { id: 'v3a', x: 12, y: 8, dir: 0, look: 'old', walk: 1, text: 'Braise, notre championne, est la plus forte des trois.\nPrends des monstros Eau ou Roche !' },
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
    { id: 'a3a', x: 3, y: 6, dir: 3, look: 'punk', trainer: { name: 'Cracheur Dino', team: [[42, 25], [43, 26]], money: 520, sight: 3 }, text: 'Ça chauffe ici !', win: 'Éteint…' },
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
    { id: 'g8', x: 3, y: 9, dir: 3, look: 'grunt', trainer: { name: 'Sbire Brouilleur', team: [[97, 29], [100, 30]], money: 700, sight: 3, grunt: 1 }, text: 'Personne ne monte !', win: '…Monte, alors.' }]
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

// ---------- habitants : anecdotes, complotistes, easter eggs ----------
function addN(id, list) { MAPS[id].npcs = (MAPS[id].npcs || []).concat(list); }
addN('bourg', [
  { id: 'b_plat', x: 20, y: 13, dir: 2, look: 'hiker', text: 'Le Prof dit que la Terre est ronde. Moi je dis : si elle était ronde, on verrait Mistro sur les cartes. RÉFLÉCHIS.' },
  { id: 'b_touriste', x: 6, y: 9, dir: 0, look: 'girl', walk: 1, text: 'Je viens de France. Mon avion n\'a jamais atterri ici… et pourtant, je suis là. Ma mère croit que je suis à Cancún.' },
  { id: 'b_wald', x: 12, y: 17, dir: 1, look: 'kid', text: 'Un certain Wald est passé ici dans une voiture bleue toute cabossée. Il cherchait un « TOP 1 ». Il est reparti en drift.' }]);
addN('route1', [
  { id: 'r1_carte', x: 17, y: 26, dir: 2, look: 'kid', trainer: { name: 'Gamin Théo', team: [[13, 4], [15, 5]], money: 70, sight: 4 }, text: 'Hé toi ! J\'ai échangé ma carte la plus rare contre un caillou. Le caillou a évolué. Viens voir !', win: 'Le caillou, lui, il aurait gagné.' },
  { id: 'r1_danger', x: 5, y: 16, dir: 3, look: 'hiker', trainer: { name: 'Randonneur Ramón', team: [[10, 5], [61, 5]], money: 110, sight: 4 }, text: 'Les sapins d\'ici, ils bougent la nuit. Si si ! Bon… on se bat ?', win: 'Ma tente est par là, si tu veux te reposer.' }]);
addN('ville1', [
  { id: 'v1_mariachi', x: 8, y: 16, dir: 0, look: 'hiker', text: '♪ Ay, ay, ay, ay… mi Chacha no tiene más que un diente ♪ … C\'est ma chanson. Elle a fait un carton en 1987.' },
  { id: 'v1_tacos', x: 24, y: 13, dir: 2, look: 'old', text: 'Tacos al pastor ! Les monstros adorent. Sauf les Glouglou. Ça leur rappelle la famille.' },
  { id: 'v1_complot', x: 15, y: 1, dir: 0, look: 'kid', text: 'Les monstres de poche qui ont conquis le monde ? Ce sont nos cousins ! Mais nous, on est la branche cachée de la famille. Et leur nom… interdit de le dire ici. Règle n°1 de Mistro.' },
  { id: 'v1_lucha', x: 4, y: 7, dir: 3, look: 'costaud', text: 'Mon Cactorro porte un masque de luchador. Personne n\'a jamais vu son vrai visage. Même pas lui.' }]);
addN('ville2', [
  { id: 'v2_baleine', x: 24, y: 9, dir: 2, look: 'swim', text: 'Le soir, au bord du lagon, une baleine noire chante en morse : M… O… N… S… T… R… O. J\'ai pas dormi depuis.' },
  { id: 'v2_peche', x: 10, y: 16, dir: 1, look: 'old', text: 'Avant la brume, mon mari pêchait des Glouglou tout bleus. Maintenant certains sont violets… et ils mordent.' },
  { id: 'v2_licence', x: 16, y: 1, dir: 0, look: 'girl', text: 'Psst… tu veux savoir LEUR nom ? Ça commence par « P »… — Non, non, je dis rien ! Le Prof m\'a dit que c\'était interdit.' }]);
addN('ville3', [
  { id: 'v3_pinata', x: 11, y: 8, dir: 0, look: 'kid', text: 'Avant, Cendreville c\'était la ville des piñatas. Maintenant, même les piñatas ont peur de sortir.' },
  { id: 'v3_casquette', x: 20, y: 10, dir: 2, look: 'hiker', text: 'Un gamin en casquette rouge m\'a demandé où était le Centre. Il avait un rat jaune électrique sur l\'épaule. Je te JURE.' },
  { id: 'v3_renait', x: 6, y: 12, dir: 3, look: 'girl', showIf: 'fin', text: 'Regarde : on a repeint la place, planté des fleurs entre les carcasses. C\'est pauvre, c\'est cabossé… mais c\'est chez nous. Et c\'est beau.' }]);
addN('route2', [
  { id: 'r2_danger', x: 14, y: 13, dir: 3, look: 'hiker', text: 'Deux chemins : le bord du lac, tranquille… ou le Bois Murmure. Là-bas, les monstros sont bien plus forts. Toi tu choisis.' }]);
addN('terres', [
  { id: 't_survivant', x: 2, y: 17, dir: 1, look: 'old', text: 'J\'ai vu les Brouilleurs vider des bidons violets dans la rivière. Le lendemain, les Ratouille étaient noirs… et leurs yeux brillaient vert.' },
  { id: 't_vie', x: 22, y: 16, dir: 2, look: 'kid', showIf: 'fin', text: 'La brume est partie ! On reconstruit tout. Ma mère dit que dans un an, il y aura un marché ici.' },
  { id: 't_musique', x: 9, y: 12, dir: 0, look: 'girl', showIf: 'fin', text: '♪ La la la… ♪ Avant, personne n\'osait chanter ici. Maintenant on fait une fête chaque samedi !' }]);
// la salle secrète du complotiste (sous la maison du gamin, à Ville Frisette)
(function () { var r = MAPS.maisonV1b.rows; r[1] = 'wBB___TTUw'; r[2] = 'w______T_w'; MAPS.maisonV1b.upTo = ['secret', 4, 6]; })();
M('secret', { name: 'Salle secrète', inside: 1, floor: '_', wall: 'house', music: 'cave', rows: [
  'wwwwwwwwww',
  'wBM_BB_MBw',
  'w________w',
  'wT______Tw',
  'w________w',
  'wP__TT__Pw',
  'w________w',
  'wwwwOwwwww'],
  exitTo: ['maisonV1b', 8, 2],
  npcs: [
    { id: 'tio', x: 4, y: 3, dir: 0, look: 'old', text: 'Chut ! Bienvenue dans ma salle secrète. Ici, je rassemble les PREUVES que nos monstros sont ceux des jeux de poche célèbres. Regarde partout.' },
    { id: 'n1', x: 2, y: 1, obj: 'note', text: 'Un croquis au crayon : une souris jaune aux joues rouges… mais avec des oreilles de lapin et une queue en tire-bouchon. En dessous : « Raté n°47 ».' },
    { id: 'n2', x: 1, y: 3, obj: 'note', text: 'Un bocal avec une écaille rouge grande comme une assiette. Étiquette : « Serpent de mer géant. Né d\'un poisson qui ne servait à rien. PREUVE N°1. »' },
    { id: 'n3', x: 8, y: 3, obj: 'note', text: 'Sous une cloche de verre : une plume aux couleurs de l\'arc-en-ciel. « Tombée d\'un grand oiseau de feu, au-dessus d\'une tour. PREUVE N°2. »' },
    { id: 'n4', x: 7, y: 1, obj: 'note', text: 'Une carte du monde. Une île est entourée au marqueur rouge : « ILS NOUS ONT EFFACÉS ». À côté, une photo floue d\'un dragon bleu avec des fleurs sur le dos.' },
    { id: 'n5', x: 4, y: 5, obj: 'note', text: 'Une lettre : « Chère grande entreprise japonaise de jeux vidéo, nos monstros existent. Merci de nous ajouter à la licence. Cordialement. » Réponse : aucune. Depuis 1998.' },
    { id: 'n6', x: 5, y: 5, obj: 'note', text: 'Un dessin d\'enfant : un monstro rose tout rond qui chante, et tout le monde s\'endort autour. Signé « Pupuce, ma préférée ».' }]
});


// ---------- ESPACER les villes : on insère des rangées entre les maisons (la porte se voit) ----------
(function () {
  function walkable(c) { return c && '#~FrKkXcHTBbPMwVSYLWRZJQ&%@!^'.indexOf(c) < 0; }
  function sideRows(mp, side) { var out = []; for (var y = 0; y < mp.rows.length; y++) { var c = mp.rows[y][side === 'e' ? mp.rows[y].length - 1 : 0]; if (walkable(c)) out.push(y); } return out; }
  function spread(id, at, n) {
    var mp = MAPS[id]; if (!mp) return;
    // bords est/ouest : on mémorise les ouvertures avant
    var own = {}; ['e', 'w'].forEach(function (s) { if (mp.edge && mp.edge[s]) own[s] = sideRows(mp, s); });
    var nb = []; Object.keys(MAPS).forEach(function (k) { var o = MAPS[k]; if (!o.edge || k === id) return; ['e', 'w'].forEach(function (s) { var e = o.edge[s]; if (e && e.to === id) { var r = sideRows(o, s); if (r.length && r[0] + (e.dy || 0) >= at) nb.push(e); } }); });
    var row = mp.rows[at], rows = mp.rows.slice(0, at); for (var i = 0; i < n; i++) rows.push(row); mp.rows = rows.concat(mp.rows.slice(at)); mp.h = mp.rows.length;
    (mp.bld || []).forEach(function (b) { if (b.y >= at) b.y += n; });
    (mp.npcs || []).forEach(function (d) { if (d.y >= at) d.y += n; });
    (mp.warps || []).forEach(function (w) { if (w.y >= at) w.y += n; });
    if (mp.signs) { var s2 = {}; Object.keys(mp.signs).forEach(function (k) { var p = k.split(','), y = +p[1]; s2[p[0] + ',' + (y >= at ? y + n : y)] = mp.signs[k]; }); mp.signs = s2; }
    ['e', 'w'].forEach(function (s) { var r = own[s]; if (r && r.length && r[0] >= at) mp.edge[s].dy = (mp.edge[s].dy || 0) - n; });
    nb.forEach(function (e) { e.dy = (e.dy || 0) + n; });
    Object.keys(MAPS).forEach(function (k) { var o = MAPS[k]; ['exitTo', 'upTo', 'downTo'].forEach(function (f) { var t = o[f]; if (t && t[0] === id && t[2] >= at) t[2] += n; }); });
  }
  spread('bourg', 9, 2);
  spread('ville1', 8, 2);
  spread('ville2', 8, 1);
  spread('ville3', 8, 2);

  // BOUTIQUES : un vrai magasin à part, toit bleu, dans chaque ville
  function shopAt(id, x, y, w, h, dx, path, moves) {
    var mp = MAPS[id], rows = mp.rows.map(function (r) { return r.split(''); });
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) rows[y + j][x + i] = 'H';
    rows[y + h - 1][x + dx] = 'D';
    (path || []).forEach(function (p) { rows[p[1]][p[0]] = '='; });
    mp.rows = rows.map(function (r) { return r.join(''); });
    mp.bld.push({ x: x, y: y, w: w, h: h, kind: 'shop', roof: '#2f6fd8', to: 'boutique', tx: 5, ty: 6, label: 'BOUTIQUE' });
    mp.hasShop = 1;
    (moves || []).forEach(function (mv) { (mp.npcs || []).forEach(function (d) { if (d.id === mv[0]) { d.x = mv[1]; d.y = mv[2]; } }); });
  }
  shopAt('ville1', 23, 11, 4, 3, 2, [[25, 14], [25, 15]]);
  shopAt('ville2', 23, 2, 4, 3, 1, [[24, 5], [24, 6]], [['v2b', 25, 9]]);
  shopAt('ville3', 19, 11, 4, 3, 1, [[16, 14], [17, 14], [18, 14], [19, 14], [20, 14]], [['v3_casquette', 23, 13], ['v3b', 12, 9]]);
})();

// ---------- décor automatique (cactus, palmiers, épaves…) sans jamais bloquer un passage ----------
(function () {
  var BLK = '#~FrKkXcHTBbPMwVSYLWRZJQ';
  function h(x, y, s) { var n = (x * 374761393 + y * 668265263 + s * 2654435761) >>> 0; n = (n ^ (n >>> 13)) * 1274126177 >>> 0; return (n % 1000) / 1000; }
  function deco(id, fn, seed) {
    var m = MAPS[id], rows = m.rows.map(function (r) { return r.split(''); }), W = m.w, H = m.h;
    var busy = {}; (m.npcs || []).forEach(function (n) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) busy[(n.x + dx) + ',' + (n.y + dy)] = 1; });
    Object.keys(m.signs || {}).forEach(function (k) { busy[k] = 1; }); (m.warps || []).forEach(function (w) { busy[w.x + ',' + w.y] = 1; });
    function walk(x, y) { return x >= 0 && y >= 0 && x < W && y < H && BLK.indexOf(rows[y][x]) < 0; }
    function count() { var st = null; for (var y = 0; y < H && !st; y++) for (var x = 0; x < W; x++) if (rows[y][x] === '=' || rows[y][x] === 'D') { st = [x, y]; break; } if (!st) return 0; var seen = {}, q = [st], n = 0; seen[st] = 1; while (q.length) { var c = q.pop(); n++; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = c[0] + d[0], ny = c[1] + d[1]; if (walk(nx, ny) && !seen[nx + ',' + ny]) { seen[nx + ',' + ny] = 1; q.push([nx, ny]); } }); } return n; }
    var base = count();
    for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) {
      if (busy[x + ',' + y]) continue;
      var t = rows[y][x], near = false;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var q = rows[y + dy][x + dx]; if (q === '=' || q === 'D' || q === 'O' || q === 'S') near = true; }
      var r = fn(x, y, t, h(x, y, seed || 1), near); if (!r || r === t) continue;
      rows[y][x] = r;
      if (BLK.indexOf(r) >= 0) { var c2 = count(); if (c2 < base - 1) rows[y][x] = t; else base = c2; }
    }
    m.rows = rows.map(function (r) { return r.join(''); });
  }
  // Bourg : palmiers sur la plage, quelques cactus
  deco('bourg', function (x, y, t, r, near) { if (t === 's' && y === 18 && x % 4 === 1) return 'L'; if (t === '.' && !near && r < .09) return r < .03 ? 'L' : 'J'; });
  // Route 1 : terre sèche, cactus, petites oasis de fleurs
  deco('route1', function (x, y, t, r, near) { if (t === '.' && !near && r < .08) return r < .05 ? '#' : 'r'; }, 2);
  deco('ville1', function (x, y, t, r, near) { if (t === '.' && !near && r < .09) return r < .04 ? 'L' : 'J'; }, 3);
  // Route 2 : jungle tropicale
  deco('route2', function (x, y, t, r, near) { if (t === '.' && !near && r < .1) return r < .05 ? 'L' : 'J'; }, 4);
  deco('ville2', function (x, y, t, r, near) { if (t === '.' && !near && r < .12) return 'L'; }, 5);
  // Route 3 : désert des murmures en bas, montagne en haut
  deco('route3', function (x, y, t, r, near) { if (y > 9 && t === '.') return !near && r < .14 ? 'Y' : 's'; }, 6);
  // Terres Contaminées : épaves, barils en feu, ferraille (Mad Max)
  deco('terres', function (x, y, t, r, near) { if ((t === '.' || t === 'x') && !near && r < .2) return r < .08 ? 'W' : r < .14 ? 'R' : 'Z'; }, 7);
  // Cendreville : ville contaminée elle aussi (un peu moins)
  deco('ville3', function (x, y, t, r, near) { if ((t === '.' || t === 'a') && !near && r < .1) return r < .04 ? 'W' : r < .07 ? 'R' : 'Z'; }, 8);
})();
