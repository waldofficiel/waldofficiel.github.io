// ===================== MONSTRO-MISTRO : TALENTS, OBJETS TENUS, MÉTÉO =====================
var ABIL = {
  brasier: ['Brasier', 'Ses attaques Feu sont 50 % plus fortes quand il lui reste peu de PV.'],
  torrent: ['Torrent', 'Ses attaques Eau sont 50 % plus fortes quand il lui reste peu de PV.'],
  engrais: ['Engrais', 'Ses attaques Plante sont 50 % plus fortes quand il lui reste peu de PV.'],
  essaim: ['Essaim', 'Ses attaques Insecte sont 50 % plus fortes quand il lui reste peu de PV.'],
  intimidation: ['Intimidation', 'Baisse l\'Attaque de l\'ennemi dès son arrivée.'],
  statik: ['Statik', 'Peut paralyser celui qui le touche.'],
  corpsardent: ['Corps Ardent', 'Peut brûler celui qui le touche.'],
  pointpoison: ['Point Poison', 'Peut empoisonner celui qui le touche.'],
  peaudure: ['Peau Dure', 'Blesse celui qui le touche.'],
  levitation: ['Lévitation', 'Il flotte : les attaques Sol ne le touchent pas.'],
  absorbeau: ['Absorb Eau', 'Les attaques Eau le soignent au lieu de le blesser.'],
  paratonnerre: ['Paratonnerre', 'Attire la foudre : l\'Électrique ne le blesse pas et son Atq. Spé monte.'],
  torche: ['Torche', 'Les attaques Feu le renforcent au lieu de le blesser.'],
  fermete: ['Fermeté', 'Ne peut pas être mis K.O. d\'un seul coup quand ses PV sont pleins.'],
  sniper: ['Sniper', 'Ses coups critiques font encore plus mal.'],
  technicien: ['Technicien', 'Ses attaques faibles (60 ou moins) sont 50 % plus fortes.'],
  chlorophylle: ['Chlorophylle', 'Sa Vitesse double au soleil.'],
  glissade: ['Glissade', 'Sa Vitesse double sous la pluie.'],
  crachin: ['Crachin', 'Fait tomber la pluie à son arrivée.'],
  secheresse: ['Sécheresse', 'Fait briller un soleil de plomb à son arrivée.'],
  sablevolant: ['Sable Volant', 'Lève une tempête de sable à son arrivée.'],
  alerteneige: ['Alerte Neige', 'Fait tomber la grêle à son arrivée.'],
  cuvette: ['Cuvette', 'Récupère des PV sous la pluie.'],
  mue: ['Mue', 'Peut guérir de ses problèmes de statut à la fin de chaque tour.'],
  turbo: ['Turbo', 'Sa Vitesse monte à chaque tour.'],
  isograisse: ['Isograisse', 'Les attaques Feu et Glace lui font moitié moins mal.'],
  vaccin: ['Vaccin', 'Ne peut pas être empoisonné.'],
  insomnia: ['Insomnia', 'Ne peut pas s\'endormir.'],
  cran: ['Cran', 'Son Attaque augmente de 50 % quand il a un problème de statut.'],
  adaptabilite: ['Adaptabilité', 'Ses attaques de son propre type sont encore plus puissantes.'],
  filtre: ['Filtre', 'Les attaques super efficaces lui font moins mal.'],
  joli: ['Joli Sourire', 'Celui qui le touche peut tomber sous le charme : son Attaque baisse.'],
  pyrovision: ['Pyro-Vision', 'Il lit le ciel à travers ses lunettes : ses attaques ne ratent jamais.'],
  grandegueule: ['Grande Gueule', 'À son arrivée, il raconte une histoire tellement incroyable que l\'ennemi en perd sa Précision.'],
  unedent: ['Une Seule Dent', 'Ses morsures sont toujours des coups critiques.'],
  pasdechance: ['Pas de Chance', 'Ne fait rien de spécial… pour l\'instant.'],
  rancune: ['Rancune des Flots', 'Quand ses PV passent sous la moitié, son Attaque monte énormément (une fois).'],
  bug: ['Bug du Jeu', 'Son type change à chaque tour… et parfois l\'écran glitche.'],
  corruption: ['Corruption', 'Ses attaques peuvent faire baisser une stat au hasard.'],
  // légendaires
  oeilcyclone: ['Œil du Cyclone', 'Déclenche un ORAGE : Électrique +50 %, la foudre s\'abat sur l\'ennemi chaque tour.'],
  coeurglacier: ['Cœur de Glacier', 'Fait tomber la grêle. Les attaques super efficaces lui font 40 % de dégâts en moins.'],
  chaosabsolu: ['Chaos Absolu', 'À son arrivée, TOUTES les stats de l\'ennemi baissent. Ses attaques Ténèbres sont 30 % plus fortes.'],
  harmonie: ['Harmonie Parfaite', 'Rien ne peut lui donner de statut. Une lumière le soigne à chaque tour.'],
  createur: ['Créateur', 'Une de ses stats monte à chaque tour. Ses attaques ignorent les immunités.'],
  abysse: ['Abysse Contaminé', 'Empoisonne au contact et aspire les PV de l\'ennemi à chaque tour.'],
  ventsacre: ['Vent Sacré', 'Lève un vent sacré : sa Vitesse et ses coups critiques augmentent.'],
  colosse: ['Colosse de Pierre', 'Lève une tempête de sable et ne peut pas être mis K.O. d\'un seul coup.']
};
var SPAB = { 1: 'pyrovision', 2: 'pyrovision', 3: 'pyrovision', 4: 'torrent', 5: 'torrent', 6: 'grandegueule', 7: 'engrais', 8: 'engrais', 9: 'unedent',
  10: 'technicien', 11: 'technicien', 12: 'intimidation', 13: 'technicien', 14: 'intimidation', 15: 'essaim', 16: 'peaudure', 17: 'essaim', 18: 'statik', 19: 'paratonnerre',
  20: 'fermete', 21: 'fermete', 22: 'sablevolant', 23: 'peaudure', 24: 'cran', 25: 'glissade', 26: 'sniper', 27: 'alerteneige', 28: 'isograisse', 29: 'levitation', 30: 'levitation',
  31: 'joli', 32: 'filtre', 33: 'cran', 34: 'technicien', 35: 'sablevolant', 36: 'technicien', 37: 'turbo', 38: 'turbo', 39: 'intimidation', 40: 'pointpoison', 41: 'chlorophylle',
  42: 'corpsardent', 43: 'secheresse', 44: 'fermete', 45: 'statik', 46: 'insomnia', 47: 'absorbeau', 48: 'intimidation', 49: 'fermete', 50: 'bug', 51: 'adaptabilite',
  52: 'torche', 53: 'absorbeau', 54: 'chlorophylle', 55: 'paratonnerre', 56: 'oeilcyclone', 57: 'coeurglacier', 58: 'chaosabsolu', 59: 'harmonie', 60: 'createur',
  61: 'joli', 62: 'technicien', 63: 'pointpoison', 64: 'peaudure', 65: 'joli', 66: 'pointpoison', 67: 'intimidation', 68: 'vaccin', 69: 'levitation', 70: 'pointpoison',
  71: 'corruption', 72: 'secheresse', 73: 'crachin', 74: 'insomnia', 75: 'abysse', 76: 'cuvette', 77: 'crachin', 78: 'turbo', 79: 'levitation', 80: 'peaudure', 81: 'sablevolant',
  82: 'intimidation', 83: 'cran', 84: 'sniper', 85: 'intimidation', 86: 'pasdechance', 87: 'rancune', 88: 'fermete', 89: 'fermete', 90: 'colosse', 91: 'mue', 92: 'mue', 93: 'ventsacre' };
// objets à tenir
var HOLD = { restes: 'Restes', baiesitrus: 'Baie Sitrus', baiesoin: 'Baie Soin', charbon: 'Charbon', eaumyst: 'Eau Mystique', graine: 'Graine Miracle', aimant: 'Aimant',
  glace: 'Glace Éternelle', ceinture: 'Ceinture Noire', ruban: 'Ruban Féerique', crocsom: 'Croc Sombre', ceinturef: 'Ceinture Force', orbevie: 'Orbe Vie',
  bandeau: 'Bandeau Muscle', lunettes: 'Lunettes Sages', griffe: 'Griffe Rasoir', multiexp: 'Multi Exp' };
var HTYPE = { charbon: 'feu', eaumyst: 'eau', graine: 'plante', aimant: 'elec', glace: 'glace', ceinture: 'combat', ruban: 'fee', crocsom: 'tenebres' };
(function () {
  var D = { restes: ['Restes', 2500, 'À tenir. Rend un peu de PV à chaque tour.'], baiesitrus: ['Baie Sitrus', 400, 'À tenir. Rend 25 % des PV quand ils passent sous la moitié.'],
    baiesoin: ['Baie Soin', 300, 'À tenir. Guérit tout seul d\'un problème de statut.'], ceinturef: ['Ceinture Force', 1800, 'À tenir. Survit une fois à un coup fatal avec 1 PV (PV pleins).'],
    orbevie: ['Orbe Vie', 3000, 'À tenir. Attaques 30 % plus fortes, mais coûte un peu de PV.'], bandeau: ['Bandeau Muscle', 1500, 'À tenir. Attaques physiques 10 % plus fortes.'],
    lunettes: ['Lunettes Sages', 1500, 'À tenir. Attaques spéciales 10 % plus fortes.'], griffe: ['Griffe Rasoir', 1500, 'À tenir. Plus de coups critiques.'],
    multiexp: ['Multi Exp', 3000, 'À tenir. Gagne de l\'EXP même sans combattre.'] };
  Object.keys(HTYPE).forEach(function (k) { D[k] = [HOLD[k], 1200, 'À tenir. Attaques ' + ({ feu: 'Feu', eau: 'Eau', plante: 'Plante', elec: 'Électrique', glace: 'Glace', combat: 'Combat', fee: 'Fée', tenebres: 'Ténèbres' })[HTYPE[k]] + ' 20 % plus fortes.']; });
  for (var k in D) ITEMS[k] = [D[k][0], D[k][1], D[k][2], { hold: k }];
  ITEMS.soda = ['Soda Mistro', 300, 'Une canette bien fraîche. Rend 60 PV.', { heal: 60 }]; ITEMS.limonade = ['Limonade Fiesta', 500, 'Pétillante et sucrée. Rend 100 PV.', { heal: 100 }];
  ITEMS.charmechroma = ['Charme Chroma', 0, 'Un charme qui brille. Les monstros chromatiques apparaissent 4 fois plus souvent.', { key: 1 }];
  // attaques de météo + CT
  MOVES.dansepluie = ['Danse Pluie', 'eau', 'X', 0, 100, 5, { wx: 'pluie' }]; MOVES.zenith = ['Zénith', 'feu', 'X', 0, 100, 5, { wx: 'soleil' }];
  MOVES.tempetesable = ['Tempête de Sable', 'roche', 'X', 0, 100, 10, { wx: 'sable' }]; MOVES.grele = ['Grêle', 'glace', 'X', 0, 100, 10, { wx: 'grele' }];
  if (typeof MFX !== 'undefined') { MFX.dansepluie = ['buff', 0x60a0ff, 1.2]; MFX.zenith = ['buff', 0xffc040, 1.2]; MFX.tempetesable = ['tornado', 0xd0b070, 1.3]; MFX.grele = ['blizzard', 0xe0f8ff, 1.2]; }
  [['CT31', 'dansepluie', 2000], ['CT32', 'zenith', 2000], ['CT33', 'tempetesable', 2000], ['CT34', 'grele', 2000]].forEach(function (c) { CT.push(c); ITEMS[c[0].toLowerCase()] = [c[0] + ' ' + MOVES[c[1]][0], c[2], 'Apprend ' + MOVES[c[1]][0] + ' à un monstro compatible.', { tm: c[1] }]; });
  if (typeof SHOPS !== 'undefined') { SHOPS.ville1 = SHOPS.ville1.concat(['baiesitrus', 'baiesoin']); SHOPS.ville2 = SHOPS.ville2.concat(['baiesitrus', 'baiesoin', 'bandeau', 'lunettes', 'ct31', 'ct32']); SHOPS.ville3 = SHOPS.ville3.concat(['baiesitrus', 'baiesoin', 'restes', 'griffe', 'ceinturef', 'multiexp', 'charbon', 'eaumyst', 'graine', 'aimant', 'glace', 'ceinture', 'ruban', 'crocsom', 'orbevie', 'ct33', 'ct34']); }
})();
var WXN = { pluie: ['La pluie tombe !', 'La pluie s\'arrête.'], soleil: ['Le soleil brille très fort !', 'Le soleil redevient normal.'], sable: ['Une tempête de sable se lève !', 'La tempête de sable se calme.'],
  grele: ['Il commence à grêler !', 'La grêle s\'arrête.'], orage: ['UN ORAGE DÉCHIRE LE CIEL !', 'L\'orage s\'éloigne…'], vent: ['Un VENT SACRÉ se lève !', 'Le vent sacré retombe.'] };
var XB = (function () {
  var BITE = /morsure|machouille|crocs|dent|raidrats|crochetvenin/;
  function ab(b) { return b && b.m ? (SPAB[b.m.id] || '') : ''; }
  function it(b) { return b && b.m ? b.m.item || '' : ''; }
  function types(b) { return b.ty || SP[b.m.id][1]; }
  function wx() { return BB && BB.wx ? BB.wx.k : ''; }
  function pop(b, txt) { // bandeau de talent qui glisse depuis le côté, avec halo
    var side = b.side, t = 0, L = UI.push({ draw: function (c, dt) { t += dt; var k = Math.min(1, t * 5), out = t > 1.5 ? Math.min(1, (t - 1.5) * 5) : 0, x = side === 'foe' ? -107 + 300 * (k - out) - 300 : 747 - 300 * (k - out), y = side === 'foe' ? (BB && BB.dbl ? 128 : 112) : (BB && BB.dbl ? 176 : 184);
      c.save(); c.globalAlpha = 1 - out; var g = c.createLinearGradient(x, 0, x + 300, 0); g.addColorStop(0, side === 'foe' ? '#ff3f8e' : '#7038f8'); g.addColorStop(1, side === 'foe' ? '#7038f8' : '#ff3f8e');
      c.shadowColor = '#ff9ad8'; c.shadowBlur = 20; c.fillStyle = g; c.beginPath(); c.moveTo(x + 14, y); c.lineTo(x + 300, y); c.lineTo(x + 286, y + 46); c.lineTo(x, y + 46); c.closePath(); c.fill(); c.shadowBlur = 0;
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 20 + ((t * 600) % 280), y + 2, 12, 42);
      c.fillStyle = '#ffe0f4'; c.font = 'bold 11px sans-serif'; c.textAlign = 'left'; c.fillText('TALENT · ' + monName(b.m).toUpperCase(), x + 24, y + 15); c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.fillText(txt, x + 24, y + 36); c.restore();
      if (t > 1.8) UI.remove(L); } });
    SND.blip && SND.blip(); return new Promise(function (r) { setTimeout(r, 650); });
  }
  async function popAb(b) { var a = ab(b); if (a && ABIL[a]) await pop(b, ABIL[a][0]); }
  async function setWx(k, n, by) { if (BB.wx && BB.wx.k === k) { if (by) await bmsg('Mais il fait déjà ce temps-là !'); return; } BB.wx = { k: k, n: n || 5 }; if (GFX.weather) GFX.weather(k); SND.whoosh && SND.whoosh(); await bmsg(WXN[k][0]); }
  function other(b) { return b === BB.P ? BB.F : BB.P; }
  async function onEnter(b) {
    if (!b || !b.m || b.m.hp <= 0) return; var a = ab(b), o = other(b);
    if (a === 'intimidation' && o && o.m.hp > 0) { await popAb(b); await stages(o, { atk: -1 }); }
    else if (a === 'grandegueule' && o && o.m.hp > 0) { await popAb(b); await bmsg(nm(b) + ' raconte qu\'il a battu un dragon avec une cuillère…'); await stages(o, { acc: -1 }); }
    else if (a === 'crachin') { await popAb(b); await setWx('pluie', 5); } else if (a === 'secheresse') { await popAb(b); await setWx('soleil', 5); }
    else if (a === 'sablevolant' || a === 'colosse') { await popAb(b); await setWx('sable', a === 'colosse' ? 8 : 5); } else if (a === 'alerteneige' || a === 'coeurglacier') { await popAb(b); await setWx('grele', a === 'coeurglacier' ? 8 : 5); }
    else if (a === 'oeilcyclone') { await popAb(b); await setWx('orage', 8); } else if (a === 'ventsacre') { await popAb(b); await setWx('vent', 8); }
    else if (a === 'chaosabsolu' && o && o.m.hp > 0) { await popAb(b); if (GFX.flash) GFX.flash(.55); await bmsg('Le CHAOS envahit le terrain…'); await stages(o, { atk: -1, def: -1, spa: -1, spd: -1, spe: -1 }); }
    else if (a === 'harmonie' || a === 'createur' || a === 'abysse' || a === 'bug' || a === 'unedent' || a === 'pyrovision' || a === 'levitation' || a === 'fermete') { await popAb(b); }
    if (b.side === 'foe' && b.m.shiny) { await bmsg('✨ Il brille !'); }
  }
  // multiplicateur de dégâts (attaquant + défenseur + météo + objet)
  function dmgMod(A, D, mv, M, eff, crit) {
    var k = 1, a = ab(A), d = ab(D), t = M[1], low = A.m.hp <= A.m.s[0] / 3, w = wx(), i = it(A);
    if (low && ((a === 'brasier' && t === 'feu') || (a === 'torrent' && t === 'eau') || (a === 'engrais' && t === 'plante') || (a === 'essaim' && t === 'insecte'))) k *= 1.5;
    if (a === 'technicien' && M[3] <= 60) k *= 1.5;
    if (a === 'cran' && A.m.st && M[2] === 'P') k *= 1.5;
    if (a === 'adaptabilite' && types(A).indexOf(t) >= 0) k *= 1.33;
    if (a === 'chaosabsolu' && t === 'tenebres') k *= 1.3;
    if (a === 'sniper' && crit) k *= 1.5;
    if (a === 'rancune' && A.rage) k *= 1;
    if (d === 'isograisse' && (t === 'feu' || t === 'glace')) k *= .5;
    if ((d === 'filtre' && eff > 1)) k *= .75; if (d === 'coeurglacier' && eff > 1) k *= .6;
    if (w === 'pluie') { if (t === 'eau') k *= 1.5; if (t === 'feu') k *= .5; } if (w === 'soleil') { if (t === 'feu') k *= 1.5; if (t === 'eau') k *= .5; }
    if (w === 'orage') { if (t === 'elec') k *= 1.5; if (t === 'eau') k *= 1.2; }
    if (HTYPE[i] === t) k *= 1.2; if (i === 'orbevie') k *= 1.3; if (i === 'bandeau' && M[2] === 'P') k *= 1.1; if (i === 'lunettes' && M[2] === 'S') k *= 1.1;
    return k;
  }
  function immune(A, D, M) { var d = ab(D), t = M[1]; if (ab(A) === 'createur') return ''; if (d === 'levitation' && t === 'sol') return 'lev'; if (d === 'absorbeau' && t === 'eau') return 'eau'; if (d === 'paratonnerre' && t === 'elec') return 'elec'; if (d === 'torche' && t === 'feu') return 'feu'; return ''; }
  async function absorb(A, D, kind) {
    await popAb(D);
    if (kind === 'lev') { await bmsg(nm(D) + ' flotte : l\'attaque passe en dessous !'); return; }
    if (kind === 'eau') { if (D.m.hp < D.m.s[0]) { D.m.hp = Math.min(D.m.s[0], D.m.hp + Math.floor(D.m.s[0] / 4)); await GFX.heal(D.side); await bmsg(nm(D) + ' boit l\'eau et récupère des PV !'); } else await bmsg('Ça n\'affecte pas ' + nm(D) + '…'); return; }
    if (kind === 'elec') { await bmsg(nm(D) + ' attire la foudre !'); await stages(D, { spa: 1 }); return; }
    if (kind === 'feu') { D.fire = 1; await bmsg('Les flammes renforcent ' + nm(D) + ' !'); }
  }
  function critBoost(A, mv) { var a = ab(A); return (a === 'unedent' && BITE.test(mv)) ? 'always' : (it(A) === 'griffe' || a === 'ventsacre' && wx() === 'vent') ? 'high' : ''; }
  function sureHit(A, mv, M) { var a = ab(A), w = wx(); if (a === 'pyrovision') return true; if ((w === 'pluie' || w === 'orage') && (mv === 'tonnerre' || mv === 'foudre')) return true; if (w === 'orage' && M[1] === 'elec') return true; if (w === 'grele' && mv === 'blizzard') return true; return false; }
  function survive(D, dmg) { if (dmg < D.m.hp || D.m.hp < D.m.s[0]) return 0; var a = ab(D); if (a === 'fermete' || a === 'colosse') return 'ab'; if (it(D) === 'ceinturef') return 'it'; return 0; }
  async function afterHit(A, D, mv, M, total) { // contact, objets
    if (!total) return; var a = ab(A), d = ab(D);
    // talents de CONTACT (Peau Dure, Statik, Corps Ardent…) : seulement les attaques physiques qui touchent vraiment l'ennemi (pas les rochers lancés, séismes, éclats…)
    var fam = (typeof MFX !== 'undefined' && MFX[mv]) ? MFX[mv][0] : 'punch', touche = M[2] === 'P' && ['punch', 'claw', 'slash', 'bite', 'spin', 'hearts'].indexOf(fam) >= 0;
    if (touche && A.m.hp > 0 && D.m.hp >= 0) {
      if (d === 'statik' && !A.m.st && R() < .3) { await popAb(D); await applySt(A, 'par', false); }
      else if (d === 'corpsardent' && !A.m.st && R() < .3) { await popAb(D); await applySt(A, 'brn', false); }
      else if ((d === 'pointpoison' || d === 'abysse') && !A.m.st && R() < .3) { await popAb(D); await applySt(A, 'psn', false); }
      else if (d === 'peaudure') { await popAb(D); A.m.hp = Math.max(0, A.m.hp - Math.max(1, Math.floor(A.m.s[0] / 8))); await waitHP(A); await bmsg(nm(A) + ' se pique !'); }
      else if (d === 'joli' && R() < .3) { await popAb(D); await bmsg(nm(A) + ' tombe sous le charme…'); await stages(A, { atk: -1 }); }
      if (a === 'abysse' && !D.m.st && D.m.hp > 0 && R() < .3) { await popAb(A); await applySt(D, 'psn', false); }
    }
    if (a === 'corruption' && D.m.hp > 0 && R() < .25) { var ks = ['atk', 'def', 'spa', 'spd', 'spe'], o = {}; o[ks[ri(0, 4)]] = -1; await popAb(A); await stages(D, o); }
    if (it(A) === 'orbevie' && A.m.hp > 0) { A.m.hp = Math.max(0, A.m.hp - Math.max(1, Math.floor(A.m.s[0] / 10))); await waitHP(A); await bmsg(nm(A) + ' perd des PV à cause de l\'Orbe Vie.'); }
    if (d === 'rancune' && !D.rage && D.m.hp > 0 && D.m.hp <= D.m.s[0] / 2) { D.rage = 1; await popAb(D); if (GFX.flash) GFX.flash(.55); await bmsg('La colère des flots monte en ' + nm(D) + ' !'); await stages(D, { atk: 2, spe: 1 }); }
    await berry(D);
  }
  async function berry(b) {
    if (!b || b.m.hp <= 0) return; var i = it(b);
    if (i === 'baiesitrus' && b.m.hp <= b.m.s[0] / 2) { b.m.item = null; b.m.hp = Math.min(b.m.s[0], b.m.hp + Math.floor(b.m.s[0] / 4)); await GFX.heal(b.side); await bmsg(nm(b) + ' mange sa Baie Sitrus et récupère des PV !'); }
    if (i === 'baiesoin' && b.m.st) { b.m.item = null; b.m.st = null; await GFX.heal(b.side); await bmsg(nm(b) + ' mange sa Baie Soin et va mieux !'); }
  }
  function stImmune(D, st) { var a = ab(D); return a === 'harmonie' || (a === 'vaccin' && st === 'psn') || (a === 'insomnia' && st === 'slp'); }
  function speMul(b) { var a = ab(b), w = wx(); return (a === 'chlorophylle' && w === 'soleil') || (a === 'glissade' && w === 'pluie') ? 2 : (a === 'ventsacre' && w === 'vent') ? 1.5 : 1; }
  async function endTurn() {
    var w = BB.wx;
    for (var b of [BB.P, BB.F]) {
      if (!b || b.m.hp <= 0) continue; var a = ab(b), ty = types(b), o = other(b);
      if (w && w.k === 'sable' && !ty.some(function (t) { return t === 'roche' || t === 'sol' || t === 'acier'; }) && a !== 'colosse') { b.m.hp = Math.max(0, b.m.hp - Math.max(1, Math.floor(b.m.s[0] / 16))); await waitHP(b); await bmsg(nm(b) + ' est fouetté par le sable !'); }
      if (w && w.k === 'grele' && ty.indexOf('glace') < 0) { b.m.hp = Math.max(0, b.m.hp - Math.max(1, Math.floor(b.m.s[0] / 16))); await waitHP(b); await bmsg(nm(b) + ' est frappé par la grêle !'); }
      if (w && w.k === 'orage' && ty.indexOf('elec') < 0 && ab(o) === 'oeilcyclone' && R() < .5) { if (GFX.flash) GFX.flash(.55); SND.hit && SND.hit(1); b.m.hp = Math.max(0, b.m.hp - Math.max(1, Math.floor(b.m.s[0] / 10))); await waitHP(b); await bmsg('La foudre s\'abat sur ' + nm(b) + ' !'); }
      if (b.m.hp <= 0) continue;
      if (a === 'cuvette' && w && w.k === 'pluie' && b.m.hp < b.m.s[0]) { await popAb(b); b.m.hp = Math.min(b.m.s[0], b.m.hp + Math.floor(b.m.s[0] / 16)); await bmsg(nm(b) + ' boit la pluie.'); }
      if (a === 'mue' && b.m.st && R() < .33) { await popAb(b); b.m.st = null; await bmsg(nm(b) + ' fait peau neuve !'); }
      if (a === 'turbo' && b.stg.spe < 6) { await popAb(b); await stages(b, { spe: 1 }); }
      if (a === 'harmonie' && b.m.hp < b.m.s[0]) { await popAb(b); b.m.hp = Math.min(b.m.s[0], b.m.hp + Math.floor(b.m.s[0] / 8)); await GFX.heal(b.side); await bmsg('Une lumière douce soigne ' + nm(b) + '.'); }
      if (a === 'createur') { var ks = ['atk', 'def', 'spa', 'spd', 'spe'], q = {}; q[ks[ri(0, 4)]] = 1; await popAb(b); await stages(b, q); }
      if (a === 'abysse' && o && o.m.hp > 0) { var dr = Math.max(1, Math.floor(o.m.s[0] / 16)); o.m.hp = Math.max(0, o.m.hp - dr); b.m.hp = Math.min(b.m.s[0], b.m.hp + dr); await waitHP(o); await bmsg(nm(b) + ' aspire les PV de ' + nm(o) + ' !'); }
      if (a === 'bug') { var all = Object.keys(TYPES); b.ty = [all[ri(0, all.length - 1)]]; if (GFX.flash) GFX.flash(.55); await popAb(b); await bmsg(nm(b) + ' bugue… il devient de type ' + TYPES[b.ty[0]][0].toUpperCase() + ' !'); }
      if (it(b) === 'restes' && b.m.hp < b.m.s[0]) { b.m.hp = Math.min(b.m.s[0], b.m.hp + Math.max(1, Math.floor(b.m.s[0] / 16))); await bmsg(nm(b) + ' grignote ses Restes.'); }
      await berry(b);
    }
    if (w) { w.n--; if (w.n <= 0) { await bmsg(WXN[w.k][1]); BB.wx = null; if (GFX.weather) GFX.weather(''); } }
  }
  return { ab: ab, it: it, types: types, pop: pop, popAb: popAb, onEnter: onEnter, dmgMod: dmgMod, immune: immune, absorb: absorb, critBoost: critBoost, sureHit: sureHit, survive: survive, afterHit: afterHit, berry: berry, stImmune: stImmune, speMul: speMul, endTurn: endTurn, setWx: setWx, wx: wx };
})();
