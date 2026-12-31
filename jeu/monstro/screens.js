// ===================== MONSTRO-MISTRO : MENUS (équipe, sac, Monstrodex, boutique, PC, titre) =====================
function layerP(draw, key) { return new Promise(function (res) { var L = UI.push({ draw: draw, key: function (b) { var r = key(b); if (r !== undefined) { UI.remove(L); res(r); } } }); }); }
function bg(c, a, b) { var g = c.createLinearGradient(0, 0, 640, 480); g.addColorStop(0, a || '#2a0f3e'); g.addColorStop(1, b || '#120618'); c.fillStyle = g; c.fillRect(-107, 0, 854, 480); c.fillStyle = 'rgba(255,79,168,.07)'; for (var i = 0; i < 12; i++) c.fillRect(-107, i * 40 + ((LASTT / 30) % 40), 854, 14); }
// ------------------------------------------------ équipe
// logo du jeu : MONSTRO + les deux versions opposées, MISTRO (soleil, lumière) et MASTRO (lune, chaos)
function gameLogo(c, x, y, sc, t) { t = t || 0; c.save(); c.translate(x, y); c.scale(sc, sc); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.font = '80px "LG", "PS", sans-serif'; var lg = c.createLinearGradient(0, -66, 0, 6); lg.addColorStop(0, '#fff6ff'); lg.addColorStop(.5, '#ff9ad8'); lg.addColorStop(1, '#b040ff');
  c.lineWidth = 13; c.strokeStyle = '#1a0630'; c.strokeText('MONSTRO', 0, 0); c.shadowColor = '#ff4fa8'; c.shadowBlur = 26; c.fillStyle = lg; c.fillText('MONSTRO', 0, 0); c.shadowBlur = 0;
  var ph = (t % 4) / 1.1; if (ph < 1) { var sx = -190 + ph * 380; c.save(); c.globalCompositeOperation = 'lighter'; var sg = c.createLinearGradient(sx - 30, 0, sx + 30, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,230,250,.38)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.beginPath(); c.moveTo(sx - 18, -64); c.lineTo(sx + 30, -64); c.lineTo(sx + 18, 8); c.lineTo(sx - 30, 8); c.fill(); c.restore(); }
  [[-112, 'MISTRO', 1], [112, 'MASTRO', -1]].forEach(function (q) { var X = q[0], L = q[2] > 0; c.save(); c.translate(X, 46);
    // emblème : soleil rayonnant pour Mistro, lune rouge entourée de flammes noires pour Mastro
    c.save(); c.translate(0, -6); c.rotate(L ? t * .4 : -t * .3);
    for (var r = 0; r < 12; r++) { c.rotate(Math.PI / 6); c.fillStyle = L ? 'rgba(255,220,120,.9)' : 'rgba(255,40,80,.85)'; c.beginPath(); c.moveTo(-5, -26); c.lineTo(0, L ? -44 : -40 - (r % 2) * 8); c.lineTo(5, -26); c.fill(); }
    c.restore(); var gg = c.createRadialGradient(-6, -12, 2, 0, -6, 28); if (L) { gg.addColorStop(0, '#ffffff'); gg.addColorStop(.6, '#ffe070'); gg.addColorStop(1, '#ff9a30'); } else { gg.addColorStop(0, '#ff6a8a'); gg.addColorStop(.6, '#c01838'); gg.addColorStop(1, '#3a0614'); }
    c.shadowColor = L ? '#ffe070' : '#ff2050'; c.shadowBlur = 22; c.fillStyle = gg; c.beginPath(); c.arc(0, -6, 26, 0, 7); c.fill(); c.shadowBlur = 0;
    if (!L) { c.fillStyle = '#12020a'; c.beginPath(); c.arc(9, -12, 22, 0, 7); c.fill(); }
    c.font = '34px "LG", "PS", sans-serif'; c.lineWidth = 8; c.strokeStyle = '#1a0630'; c.strokeText(q[1], 0, 44); var tg = c.createLinearGradient(0, 18, 0, 46); if (L) { tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#5ad8ff'); } else { tg.addColorStop(0, '#ffb0c0'); tg.addColorStop(1, '#e01840'); }
    c.shadowColor = L ? '#40e0ff' : '#ff2050'; c.shadowBlur = 16; c.fillStyle = tg; c.fillText(q[1], 0, 44); c.restore(); });
  c.fillStyle = '#fff'; c.shadowColor = '#ff9ad8'; c.shadowBlur = 14; c.font = '22px "LG", "PS", sans-serif'; c.fillText('✦', 0, 74); c.restore(); }
async function partyScreen(o) {
  o = o || {};
  var i = 0, swap = -1;
  while (true) {
    var r = await layerP(function (c) {
      bg(c); UI.txt(swap >= 0 ? 'ÉCHANGER AVEC… ?' : o.title || (o.battle ? 'CHOISIS UN MONSTRO' : 'ÉQUIPE'), 24, 16, '#ffd0f0', 16);
      S.party.forEach(function (m, k) {
        var x = 16 + (k % 2) * 310, y = 50 + (k >> 1) * 128, sel = k === i;
        UI.box(x, y, 300, 118, sel ? 'light' : 'dark');
        if (k === swap) { c.strokeStyle = '#40f0ff'; c.lineWidth = 4; UI.rr(x + 3, y + 3, 294, 112, 10); c.stroke(); }
        UI.img(GFX.monPic(m.id, false, m.shiny), x + 8, y + 10, 96, 96, true);
        var tc = sel ? '#2a1a3a' : '#fff';
        UI.txt(monName(m).toUpperCase().substr(0, 11), x + 110, y + 18, tc, 13);
        UI.txt('Nv' + m.lvl + (m.sex ? (m.sex === 'm' ? ' ♂' : ' ♀') : ''), x + 110, y + 40, tc, 12);
        UI.hpBar(x + 110, y + 66, 170, m.hp / m.s[0]);
        UI.txt(m.hp + '/' + m.s[0], x + 282, y + 84, tc, 11, 'right');
        if (m.hp <= 0) UI.txt('K.O.', x + 110, y + 84, '#f04040', 11); else if (m.st) UI.txt(STN[m.st][0], x + 110, y + 84, STN[m.st][1], 11);
        if (o.item) { var ok = itemUsable(o.item, m); UI.txt(ok ? 'OK !' : '—', x + 282, y + 18, ok ? '#40c060' : '#a08090', 11, 'right'); }
      });
      UI.txt('A : choisir   B : retour', 320, 450, '#c0a0e0', 11, 'center');
    }, function (b) {
      var n = S.party.length;
      if (b === 'left' || b === 'right') { i = i ^ 1; if (i >= n) i = n - 1; SND.tick(); }
      else if (b === 'up') { i = (i - 2 + 6) % 6; if (i >= n) i = i % 2; SND.tick(); } else if (b === 'down') { i = i + 2; if (i >= n) i = i % 2; SND.tick(); }
      else if (b === 'a') { SND.blip(); return i; } else if (b === 'b' && !o.forced) { SND.back(); return -1; }
    });
    if (r < 0) { if (swap >= 0) { swap = -1; continue; } return -1; }
    if (swap >= 0) { var t = S.party[swap]; S.party[swap] = S.party[r]; S.party[r] = t; swap = -1; continue; }
    if (o.item !== undefined || o.pickOnly) return r;
    var opts = o.battle ? ['ENVOYER', 'RÉSUMÉ', 'RETOUR'] : (S.party[r].item ? ['RÉSUMÉ', 'ÉCHANGER', 'PRENDRE OBJET', 'RETOUR'] : ['RÉSUMÉ', 'ÉCHANGER', 'RETOUR']);
    var c2 = await UI.choose(opts, { x: 420, y: 300, w: 210 });
    var a = opts[c2];
    if (a === 'ENVOYER') { if (S.party[r].hp <= 0) { await UI.say(monName(S.party[r]) + ' n\'a plus de forces !'); continue; } return r; }
    if (a === 'RÉSUMÉ') await summary(r);
    if (a === 'ÉCHANGER') swap = r;
    if (a === 'PRENDRE OBJET') { var pm = S.party[r], po = pm.item; pm.item = null; S.bag[po] = (S.bag[po] || 0) + 1; await UI.say('Tu reprends ' + ITEMS[po][0] + ' à ' + monName(pm) + '.'); }
  }
}
async function summary(i) {
  var page = 0;
  await layerP(function (c) {
    var m = S.party[i], sp = SP[m.id], N = NATURES[m.nat];
    bg(c, '#3a1050', '#14061e');
    UI.box(14, 14, 250, 300, 'light');
    UI.img(GFX.monLive(m.id, m.shiny), 34, 60, 210, 210, true);
    UI.txt('N°' + ('00' + m.id).slice(-3), 30, 30, '#7a3aa0', 12);
    UI.txt(monName(m).toUpperCase(), 30, 276, '#2a1a3a', 14); UI.txt('Nv' + m.lvl, 248, 276, '#2a1a3a', 13, 'right');
    if (m.shiny) UI.txt('✨', 236, 28, '#f0c000', 16);
    sp[1].forEach(function (t, k) { UI.typeTag(t, 24 + k * 116, 326, 108); });
    UI.txt((m.sex === 'm' ? '♂ Mâle' : m.sex === 'f' ? '♀ Femelle' : 'Asexué'), 24, 360, m.sex === 'f' ? '#ff80b0' : '#80b0ff', 12);
    var ABn = ABIL[SPAB[m.id]]; if (ABn) { UI.txt('Talent : ' + ABn[0], 24, 386, '#ffd070', 10); UI.wrap(ABn[1], 30).slice(0, 2).forEach(function (l, k) { UI.txt(l, 24, 404 + k * 16, '#d8c8e8', 8); }); }
    UI.txt('Objet : ' + (m.item && ITEMS[m.item] ? ITEMS[m.item][0] : 'aucun'), 24, 444, '#9fe0ff', 10);
    UI.box(276, 14, 350, 452, 'dark');
    UI.txt(page ? 'ATTAQUES' : 'STATS', 296, 32, '#ffd0f0', 15); UI.txt('◀ ▶', 606, 32, '#c0a0e0', 12, 'right');
    if (!page) {
      UI.txt('Nature : ' + N[0], 296, 62, '#fff', 12);
      STATN.forEach(function (n, k) {
        var y = 96 + k * 40, col = k && N[1] === k ? '#ff7070' : k && N[2] === k ? '#70a0ff' : '#fff';
        UI.txt(n, 296, y, col, 12); UI.txt(k === 0 ? m.hp + '/' + m.s[0] : String(m.s[k]), 606, y, '#fff', 12, 'right');
        c.fillStyle = '#3a2a4a'; c.fillRect(296, y + 20, 310, 6); c.fillStyle = col === '#fff' ? '#c070ff' : col; c.fillRect(296, y + 20, Math.min(310, m.s[k] / (k ? 300 : 400) * 310), 6);
      });
      var e1 = expFor(m.id, m.lvl + 1);
      UI.txt('EXP : ' + m.exp, 296, 346, '#c0e0ff', 11); UI.txt('Prochain Nv : ' + Math.max(0, e1 - m.exp), 296, 368, '#c0e0ff', 11);
      UI.txt('Base : ' + sp[2].join('/'), 296, 396, '#a090b8', 10);
      UI.txt('Gènes : ' + m.iv.join(' '), 296, 418, '#a090b8', 10);
      if (m.st) UI.txt('Statut : ' + STN[m.st][0], 296, 440, STN[m.st][1], 11);
    } else {
      m.moves.forEach(function (o2, k) {
        var M = MOVES[o2.m], y = 66 + k * 92;
        UI.box(290, y, 322, 82, 'light'); UI.txt(M[0], 306, y + 14, '#2a1a3a', 13);
        UI.typeTag(M[1], 306, y + 42, 96); UI.txt(M[2] === 'P' ? 'Physique' : M[2] === 'S' ? 'Spéciale' : 'Statut', 412, y + 46, '#7a3aa0', 10);
        UI.txt('PP ' + o2.pp + '/' + M[5], 598, y + 14, '#2a1a3a', 11, 'right'); UI.txt(M[3] ? 'Puiss ' + M[3] : '', 598, y + 46, '#2a1a3a', 10, 'right');
      });
    }
  }, function (b) {
    if (b === 'left' || b === 'right') { page ^= 1; SND.tick(); }
    else if (b === 'up') { i = (i + S.party.length - 1) % S.party.length; SND.tick(); } else if (b === 'down') { i = (i + 1) % S.party.length; SND.tick(); }
    else if (b === 'b' || b === 'a') { SND.back(); return 1; }
  });
}
// ------------------------------------------------ sac
var POCKETS = [['OBJETS', function (k) { var e = ITEMS[k][3]; return !e.ball && !e.tm && !e.key; }], ['BALLS', function (k) { return !!ITEMS[k][3].ball; }], ['CT / CS', function (k) { return !!ITEMS[k][3].tm; }], ['RARES', function (k) { return !!ITEMS[k][3].key; }]];
function bagList(p) { return Object.keys(S.bag).filter(function (k) { return S.bag[k] > 0 && ITEMS[k] && POCKETS[p][1](k); }).sort(); }
async function bagScreen(o) {
  o = o || {};
  var p = o.battle ? 0 : 0, i = 0, sc = 0;
  while (true) {
    var r = await layerP(function (c) {
      bg(c, '#401a10', '#180808');
      var list = bagList(p);
      POCKETS.forEach(function (q, k) { UI.box(14 + k * 154, 12, 146, 44, k === p ? 'light' : 'dark'); UI.txt(q[0], 87 + k * 154, 28, k === p ? '#2a1a3a' : '#fff', 11, 'center'); });
      UI.box(14, 64, 612, 300, 'light');
      if (!list.length) UI.txt('Rien ici…', 320, 200, '#a08090', 14, 'center');
      if (i >= list.length) i = Math.max(0, list.length - 1);
      if (i < sc) sc = i; if (i > sc + 6) sc = i - 6;
      list.slice(sc, sc + 7).forEach(function (k, j) { var y = 84 + j * 39; UI.txt(ITEMS[k][0], 60, y, '#2a1a3a', 13); UI.txt('×' + S.bag[k], 600, y, '#2a1a3a', 13, 'right'); });
      if (list.length) UI.arrow(36, 84 + (i - sc) * 39, '#e0307a');
      UI.box(14, 372, 612, 96, 'dark'); if (list[i]) UI.wrap(ITEMS[list[i]][2], 38).forEach(function (l, k) { UI.txt(l, 34, 392 + k * 26, '#fff', 12); });
      UI.txt(S.money + ' P', 612, 448, '#ffd060', 11, 'right');
    }, function (b) {
      var list = bagList(p);
      if (b === 'left') { p = (p + 3) % 4; i = 0; SND.tick(); } else if (b === 'right') { p = (p + 1) % 4; i = 0; SND.tick(); }
      else if (b === 'up') { if (list.length) i = (i + list.length - 1) % list.length; SND.tick(); } else if (b === 'down') { if (list.length) i = (i + 1) % list.length; SND.tick(); }
      else if (b === 'a') { if (list[i]) { SND.blip(); return list[i]; } } else if (b === 'b') { SND.back(); return null; }
    });
    if (!r) return null;
    var e = ITEMS[r][3];
    if (o.battle) {
      if (e.ball) return { it: r };
      if (e.tm || e.key || e.repel || e.stone || e.rare || e.hold || e.nat) { await UI.say('Pas maintenant !'); continue; }
      var t = await partyScreen({ item: r, title: 'UTILISER SUR… ?' }); if (t < 0) continue;
      if (!itemUsable(r, S.party[t])) { await UI.say('Ça n\'aura aucun effet.'); continue; }
      return { it: r, target: t };
    }
    if (o.sell) return r;
    // hors combat
    if (e.key) { await UI.say(r === 'orbe' ? 'L\'Orbe Mastro pulse doucement… On entend un cœur battre dedans.' : 'C\'est important.'); continue; }
    if (e.ball) { await UI.say('À utiliser en combat contre un monstro sauvage.'); continue; }
    if (e.hold) { var hg = await partyScreen({ item: r, title: 'DONNER À… ?' }); if (hg < 0) continue; var hm = S.party[hg], old = hm.item; S.bag[r]--; hm.item = r; if (old) { S.bag[old] = (S.bag[old] || 0) + 1; await UI.say(monName(hm) + ' lâche ' + ITEMS[old][0] + ' et prend ' + ITEMS[r][0] + '.'); } else await UI.say(monName(hm) + ' tient maintenant ' + ITEMS[r][0] + '.'); continue; }
    if (e.nat) { var nt = await partyScreen({ item: r, title: 'CHANGER LA NATURE DE… ?' }); if (nt < 0) continue; var nm = S.party[nt], nn = await natPick(nm); if (nn < 0 || nn === nm.nat) continue;
      S.bag[r]--; nm.nat = nn; var hr = nm.s ? nm.s[0] - nm.hp : 0; nm.s = calcStats(nm); nm.hp = Math.max(1, Math.min(nm.s[0], nm.s[0] - hr)); SND.heal(); await UI.say(monName(nm).toUpperCase() + ' est maintenant de nature ' + NATURES[nn][0].toUpperCase() + ' ' + natInfo(nn) + ' !'); continue; }
    if (e.repel) { S.bag[r]--; S.repel = e.repel; await UI.say('Les monstros faibles vont t\'éviter pendant ' + e.repel + ' pas.'); continue; }
    var tg = await partyScreen({ item: r, title: 'UTILISER SUR… ?' }); if (tg < 0) continue;
    var m = S.party[tg];
    if (!itemUsable(r, m)) { await UI.say(e.tm ? (m.moves.some(function (q) { return q.m === e.tm; }) ? monName(m) + ' connaît déjà cette attaque.' : monName(m) + ' ne peut pas apprendre ça.') : 'Ça n\'aura aucun effet.'); continue; }
    if (e.tm) { await learnMove(m, e.tm); continue; }
    S.bag[r]--;
    if (e.rare) { BB = { evo: [] }; await levelUp(m, tg); BB = null; var to = evoOf(m); if (to) await evolve(m, to); continue; }
    if (e.stone) { await evolve(m, SP[m.id][4].stone[e.stone]); continue; }
    await applyItem(r, m, false);
  }
}
// ------------------------------------------------ boutique
async function shop(id) {
  var list = SHOPS[id], i = 0;
  var c0 = await UI.pick('Bienvenue ! Qu\'est-ce que tu veux ?', ['ACHETER', 'VENDRE', 'RIEN']);
  if (c0 === 1) {
    while (true) {
      var it = await bagScreen({ sell: 1 }); if (!it) break;
      var price = Math.floor(ITEMS[it][1] / 2);
      if (!price) { await UI.say('Je ne peux pas acheter ça !'); continue; }
      if (await UI.yesno('Je te le reprends pour ' + price + ' P. D\'accord ?')) { S.bag[it]--; S.money += price; SND.caught(); }
    }
    return;
  }
  if (c0 !== 0) return;
  while (true) {
    var sc = 0;
    var r = await layerP(function (c) {
      bg(c, '#0f2a3e', '#061218');
      UI.box(14, 14, 612, 44, 'dark'); UI.txt('BOUTIQUE', 34, 28, '#ffd0f0', 14); UI.txt(S.money + ' P', 606, 28, '#ffd060', 14, 'right');
      UI.box(14, 64, 612, 300, 'light');
      if (i < sc) sc = i; if (i > sc + 6) sc = i - 6;
      list.slice(sc, sc + 7).forEach(function (k, j) { var y = 84 + j * 39; UI.txt(ITEMS[k][0], 60, y, '#2a1a3a', 13); UI.txt(ITEMS[k][1] + ' P', 600, y, ITEMS[k][1] > S.money ? '#c04050' : '#2a1a3a', 13, 'right'); });
      UI.arrow(36, 84 + (i - sc) * 39, '#e0307a');
      UI.box(14, 372, 612, 96, 'dark'); UI.wrap(ITEMS[list[i]][2], 38).forEach(function (l, k) { UI.txt(l, 34, 392 + k * 26, '#fff', 12); });
      UI.txt('Tu en as : ' + (S.bag[list[i]] || 0), 612, 448, '#c0a0e0', 11, 'right');
    }, function (b) {
      if (b === 'up') { i = (i + list.length - 1) % list.length; SND.tick(); } else if (b === 'down') { i = (i + 1) % list.length; SND.tick(); }
      else if (b === 'a') { SND.blip(); return i; } else if (b === 'b') { SND.back(); return -1; }
    });
    if (r < 0) return;
    var k = list[r], pr = ITEMS[k][1], q = 1, max = Math.min(99, Math.floor(S.money / pr));
    if (max < 1) { await UI.say('Tu n\'as pas assez d\'argent !'); continue; }
    if (!ITEMS[k][3].tm) {
      q = await layerP(function (c) { UI.box(330, 250, 296, 100, 'light'); UI.txt('Combien ?', 350, 268, '#2a1a3a', 13); UI.txt('◀  ×' + q + '  ▶', 350, 304, '#e0307a', 16); UI.txt((pr * q) + ' P', 610, 304, '#2a1a3a', 13, 'right'); },
        function (b) { if (b === 'up' || b === 'right') { q = q >= max ? 1 : q + 1; SND.tick(); } else if (b === 'down' || b === 'left') { q = q <= 1 ? max : q - 1; SND.tick(); } else if (b === 'a') return q; else if (b === 'b') return 0; });
      if (!q) continue;
    } else if (S.bag[k]) { await UI.say('Tu as déjà cette CT !'); continue; }
    if (await UI.yesno(ITEMS[k][0] + ' ×' + q + ' pour ' + (pr * q) + ' P ?')) {
      S.money -= pr * q; give(k, q); SND.caught();
      if (k === 'ball' && q >= 10) { give('superball'); await UI.say('Tiens, une Super Ball en cadeau, caballero !'); }
      else await UI.say('Merci beaucoup ! ¡Gracias!');
    }
  }
}
// ------------------------------------------------ PC
// monstro attrapé avec une équipe pleine : on choisit qui part au PC
async function toBox(m, say) { say = say || UI.say;
  if (S.party.length < 6) { S.party.push(m); return; }
  var k = await UI.choose(['ENVOYER ' + SP[m.id][0].toUpperCase() + ' AU PC', 'LE GARDER, EN ENVOYER UN AUTRE'], { x: 290, y: 200, w: 440 });
  if (k === 1) { var j = await partyScreen({ pickOnly: 1, title: 'QUI VA DANS LA BOÎTE DU PC ?' }); if (j >= 0) { var o = S.party.splice(j, 1)[0]; healMon(o); S.box.push(o); S.party.push(m); await say(SP[o.id][0].toUpperCase() + ' est envoyé dans la boîte du PC. ' + SP[m.id][0].toUpperCase() + ' rejoint l\'équipe !'); return; } }
  S.box.push(m); await say(SP[m.id][0].toUpperCase() + ' est envoyé dans la boîte du PC. (Menu START › BOÎTE PC)'); }
async function pcMenu() {
  SND.blip(); await UI.say('Tu allumes le PC… Boîte de stockage des monstros.');
  while (true) {
    var c = await UI.choose(['RETIRER', 'DÉPOSER', 'ÉCHANGER', 'ÉTEINDRE'], { x: 400, y: 160, w: 230 });
    if (c === 2) { if (!S.box.length) { await UI.say('La boîte est vide.'); continue; } var e1 = await boxPick('PRENDRE QUEL MONSTRO ?'); if (e1 < 0) continue; var e2 = await partyScreen({ pickOnly: 1, title: 'À LA PLACE DE QUI ?' }); if (e2 < 0) continue; var a1 = S.box[e1], a2 = S.party[e2]; healMon(a2); S.box[e1] = a2; S.party[e2] = a1; SND.ball(); if (!S.party.some(function (q) { return q.hp > 0; })) healMon(a1); continue; }
    if (c === 3) return;
    if (c === 0) {
      if (!S.box.length) { await UI.say('La boîte est vide.'); continue; }
      if (S.party.length >= 6) { await UI.say('Ton équipe est pleine (6 monstros).'); continue; }
      var i = await boxPick('RETIRER QUEL MONSTRO ?'); if (i < 0) continue;
      S.party.push(S.box.splice(i, 1)[0]); SND.ball();
    } else if (c === 1) {
      if (S.party.length <= 1) { await UI.say('Il te faut au moins un monstro avec toi !'); continue; }
      var j = await partyScreen({ pickOnly: 1, title: 'DÉPOSER QUEL MONSTRO ?' }); if (j < 0) continue;
      if (S.party.filter(function (m, k) { return k !== j && m.hp > 0; }).length < 1) { await UI.say('Il te faut au moins un monstro en forme !'); continue; }
      var m = S.party.splice(j, 1)[0]; healMon(m); S.box.push(m); SND.ball();
    } else return;
  }
}
function boxPick(title) {
  var i = 0;
  return layerP(function (c) {
    bg(c, '#0a2a2a', '#041010'); UI.txt(title, 24, 16, '#ffd0f0', 14);
    S.box.forEach(function (m, k) { var x = 16 + (k % 6) * 102, y = 44 + Math.floor(k / 6) * 96 - Math.max(0, Math.floor(i / 6) - 3) * 96; if (y < 40 || y > 400) return; UI.box(x, y, 96, 90, k === i ? 'light' : 'dark'); UI.img(GFX.monPic(m.id), x + 14, y + 4, 68, 68, true); UI.txt('Nv' + m.lvl, x + 48, y + 72, k === i ? '#2a1a3a' : '#fff', 10, 'center'); });
    var m = S.box[i]; if (m) { UI.box(14, 424, 612, 46, 'dark'); UI.txt(SP[m.id][0] + '  Nv' + m.lvl + '  ' + NATURES[m.nat][0], 30, 440, '#fff', 12); }
  }, function (b) {
    var n = S.box.length;
    if (b === 'left') i = (i + n - 1) % n; else if (b === 'right') i = (i + 1) % n; else if (b === 'up') i = Math.max(0, i - 6); else if (b === 'down') i = Math.min(n - 1, i + 6);
    else if (b === 'a') return i; else if (b === 'b') return -1; SND.tick();
  });
}
// ------------------------------------------------ fiche Monstrodex après une capture (comme les jeux d'origine)
async function dexNew(id) {
  var t = 0, s = SP[id], pic = GFX.monPic(id), lines = UI.wrap(s[6], 21).slice(0, 9);
  var hh = (0.3 + ((id * 37) % 23) / 10).toFixed(1), ww = (2 + ((id * 53) % 97) * .9).toFixed(1);
  SND.cry(id);
  await layerP(function (c, dt) {
    t += dt || .016;
    bg(c, '#0c2a4a', '#06101e');
    var k = Math.min(1, t * 2.2), e = 1 - Math.pow(1 - k, 3);
    // bandeau du haut
    UI.box(14, 12, 612, 46, 'dark'); UI.txt('MONSTRODEX', 32, 27, '#7fd0ff', 14); UI.txt('NOUVELLE FICHE !', 606, 27, '#ffd040', 12, 'right');
    // photo qui tourne doucement sur un socle lumineux
    c.save(); c.globalAlpha = e;
    var gx = 170, gy = 250, gr = c.createRadialGradient(gx, gy + 40, 10, gx, gy + 40, 150); gr.addColorStop(0, 'rgba(120,210,255,.55)'); gr.addColorStop(1, 'rgba(120,210,255,0)'); c.fillStyle = gr; c.fillRect(gx - 170, gy - 150, 340, 340);
    for (var i = 0; i < 12; i++) { var a = t * .6 + i * .52; c.fillStyle = 'rgba(160,230,255,' + (.25 + .2 * Math.sin(t * 3 + i)) + ')'; c.fillRect(gx + Math.cos(a) * 130, gy + Math.sin(a) * 60 + 40, 3, 3); }
    var sc = .7 + .3 * e; pic = GFX.monLive(id, false); UI.img(pic, gx - 145 * sc, gy - 175 * sc + Math.sin(t * 2) * 4, 290 * sc, 290 * sc, true);
    c.restore();
    // fiche
    UI.box(330, 70, 296, 392, 'light');
    if (isCont(id)) contBand(c, 330, 70, 296, t);
    UI.txt('N° ' + dexNo(id), 350, 90, '#2a6ac0', 13); if (isCont(id)) UI.txt('Forme contaminée', 600, 90, '#5a9a10', 11, 'right');
    UI.txt(s[0].toUpperCase(), 350, 116, '#1a1a2e', 18);
    s[1].forEach(function (ty, j) { UI.typeTag(ty, 350 + j * 116, 150, 108); });
    UI.txt('Taille : ' + hh + ' m', 350, 182, '#3a3a50', 11); UI.txt('Poids : ' + ww + ' kg', 350, 202, '#3a3a50', 11);
    c.fillStyle = 'rgba(40,90,170,.25)'; c.fillRect(346, 222, 264, 2);
    var shown = Math.floor(Math.max(0, t - .5) * 50);
    var left = shown; lines.forEach(function (l, j) { var part = left > 0 ? l.slice(0, left) : ''; left -= l.length; UI.txt(part, 350, 236 + j * 22, '#26263a', 11); });
    if (t > 1.2) UI.txt('A : continuer', 606, 440, '#2a6ac0', 10, 'right');
  }, function (b) { if (t > 1 && (b === 'a' || b === 'b')) return 1; });
}
// bandeau des monstros contaminés (créés par les Brouilleurs)
function contBand(c, x, y, w, t) {
  c.save(); c.fillStyle = '#1a0a24'; UI.rr(x + 6, y - 14, w - 12, 24, 8); c.fill(); c.strokeStyle = '#b0ff40'; c.lineWidth = 2; c.globalAlpha = .7 + .3 * Math.sin((t || performance.now() / 1000) * 5); c.stroke(); c.globalAlpha = 1;
  for (var i = 0; i < 4; i++) { var xx = i < 2 ? x + 16 + i * 11 : x + w - 38 + (i - 2) * 11; c.fillStyle = '#b0ff40'; c.beginPath(); c.moveTo(xx, y - 10); c.lineTo(xx + 6, y - 10); c.lineTo(xx + 2, y + 6); c.lineTo(xx - 4, y + 6); c.fill(); }
  UI.txt(CONT_TAG, x + w / 2, y - 7, '#b0ff40', 10, 'center'); c.restore();
}
// ------------------------------------------------ Monstrodex
async function dex() {
  var DL = []; for (var q = 1; q <= NDEX; q++) { DL.push(q); for (var cid in CONT) if (CONT[cid] === q) DL.push(+cid); }
  var N = DL.length, j = 0, i = 1;
  while (true) {
    var r = await layerP(function (c) {
      bg(c, '#3a0a1a', '#12040a');
      var seen = Object.keys(S.seen).filter(function (k) { return k <= NDEX; }).length, got = Object.keys(S.caught).filter(function (k) { return k <= NDEX; }).length;
      UI.box(14, 12, 612, 44, 'dark'); UI.txt('MONSTRODEX', 32, 26, '#ff6fb0', 14); UI.txt('Vus ' + seen + '   Pris ' + got + ' / ' + NDEX, 606, 26, '#fff', 12, 'right');
      UI.box(14, 64, 300, 404, 'light');
      i = DL[j]; for (var k = -4; k <= 4; k++) { var jj = j + k; if (jj < 0 || jj >= N) continue; var id = DL[jj]; var y = 250 + k * 44; var vis = S.seen[id]; UI.txt(dexNo(id) + ' ' + (vis ? SP[id][0] : '?????'), 50, y, k === 0 ? '#e0307a' : (isCont(id) ? '#3a6a10' : '#2a1a3a'), 12); if (vis && isCont(id)) UI.txt('☣', 262, y, '#5a9a10', 13); if (S.caught[id]) miniBall(c, 292, y + 6, 6, 1); }
      UI.arrow(28, 250, '#e0307a');
      UI.box(322, 64, 304, 404, 'dark');
      var s = SP[i];
      if (S.seen[i]) {
        c.save(); if (!S.caught[i]) c.filter = 'brightness(0)'; UI.img(S.caught[i] ? GFX.monLive(i, false) : GFX.monPic(i), 374, 76, 200, 200, true); c.restore();
        if (isCont(i)) contBand(c, 322, 64, 304, 0);
        UI.txt(s[0], 474, 282, '#fff', 14, 'center'); if (isCont(i)) UI.txt('Forme contaminée', 474, 298, '#b0ff40', 10, 'center');
        s[1].forEach(function (t, k) { UI.typeTag(t, 360 + k * 116, isCont(i) ? 312 : 306, 108); });
        if (S.caught[i]) UI.wrap(s[6], 24).slice(0, 7).forEach(function (l, k) { UI.txt(l, 336, 336 + k * 18, isCont(i) ? '#d8ffb0' : '#e8d8f8', 10); });
        else UI.txt('Attrape-le pour en savoir plus !', 474, 360, '#c0a0e0', 10, 'center');
      } else UI.txt('???', 474, 200, '#806090', 30, 'center');
    }, function (b) {
      if (b === 'up') j = j > 0 ? j - 1 : N - 1; else if (b === 'down') j = j < N - 1 ? j + 1 : 0; else if (b === 'left') j = Math.max(0, j - 8); else if (b === 'right') j = Math.min(N - 1, j + 8);
      else if (b === 'b' || b === 'a') { SND.back(); return 1; } SND.tick();
    });
    return;
  }
}
// ------------------------------------------------ carte de la région (en forme de Mexique)
var REGION = { bourg: [148, 382, 'Bourg-Mistro'], route1: [168, 340], ville1: [190, 300, 'Ville Frisette'], route2: [250, 298], ville2: [310, 300, 'Ville Lagune'], route3: [330, 250], grotte: [352, 214, 'Grotte Mistro'], terres: [410, 232, 'Terres Contaminées'], ville3: [470, 250, 'Cendreville'], tour1: [404, 186, 'Tour Mistro'], tour2: [404, 186] };
async function regionMap() {
  await layerP(function (c) {
    bg(c, '#06243a', '#020a14');
    c.save(); c.translate(0, 0);
    // silhouette inspirée du Mexique : grand corps + péninsule à l'ouest + péninsule à l'est
    c.fillStyle = '#d8b878'; c.strokeStyle = '#6a4a20'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(70, 60); c.lineTo(250, 70); c.lineTo(300, 110); c.lineTo(380, 120); c.lineTo(440, 170); c.lineTo(470, 230); c.lineTo(500, 290); c.lineTo(560, 300); c.lineTo(600, 262); c.lineTo(620, 300); c.lineTo(580, 360); c.lineTo(520, 380); c.lineTo(470, 410); c.lineTo(400, 420); c.lineTo(330, 380); c.lineTo(270, 340); c.lineTo(220, 280); c.lineTo(170, 200); c.lineTo(130, 130); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(60, 80); c.lineTo(84, 90); c.lineTo(110, 170); c.lineTo(150, 260); c.lineTo(160, 300); c.lineTo(140, 300); c.lineTo(110, 230); c.lineTo(76, 150); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#7ac050'; [[380, 360, 50], [520, 330, 40], [290, 300, 30]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); });
    c.fillStyle = '#a06040'; [[300, 200], [330, 230], [360, 260]].forEach(function (q) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + 20, q[1] - 34); c.lineTo(q[0] + 40, q[1]); c.fill(); });
    c.restore();
    var pts = [['Bourg-Mistro', 150, 286], ['Ville Frisette', 210, 250], ['Ville Lagune', 300, 300], ['Grotte Mistro', 340, 214], ['Terres Contaminées', 410, 300], ['Cendreville', 480, 330], ['Tour Mistro', 420, 250]];
    c.strokeStyle = 'rgba(120,60,20,.6)'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); pts.forEach(function (p, k) { if (k) c.lineTo(p[1], p[2]); else c.moveTo(p[1], p[2]); }); c.stroke(); c.setLineDash([]);
    var cur = { bourg: 0, maison: 0, maisonB: 0, maisonC: 0, labo: 0, route1: 0, ville1: 1, maisonV1: 1, maisonV1b: 1, arene1: 1, route2: 1, ville2: 2, maisonV2: 2, arene2: 2, route3: 2, grotte: 3, terres: 4, base: 4, ville3: 5, maisonV3: 5, arene3: 5, tour1: 6, tour2: 6 }[S.map];
    if (S.map === 'centre' && S.retour) cur = { ville1: 1, ville2: 2, ville3: 5 }[S.retour[0]];
    pts.forEach(function (p, k) { c.fillStyle = k === cur ? '#ff4fa8' : '#fff'; c.beginPath(); c.arc(p[1], p[2], k === cur ? 9 + Math.sin(LASTT / 150) * 2 : 6, 0, 7); c.fill(); c.strokeStyle = '#2a1a3a'; c.lineWidth = 2; c.stroke(); UI.txt(p[0], p[1] + 12, p[2] - 18, k === cur ? '#ffd0f0' : '#fff', 10); });
    UI.box(14, 426, 612, 44, 'dark'); UI.txt('RÉGION DE MISTRO · la région oubliée', 320, 440, '#ffd0f0', 12, 'center');
  }, function (b) { if (b === 'a' || b === 'b') { SND.back(); return 1; } });
}
// ------------------------------------------------ menu START
async function startMenu() {
  var i = 0;
  while (true) {
    var opts = ['MONSTRODEX', 'MONSTROS', 'SAC', 'BOÎTE PC', 'CARTE', S.name, 'SAUVER', 'OPTIONS', 'RETOUR'];
    var c = await UI.choose(opts, { x: 525, y: 8, w: 210, style: 'dark', start: i, lh: 36 });
    if (c < 0 || c === 8) return; i = c;
    if (c === 3) { if (!S.party.length) { await UI.say('Tu n\'as pas encore de monstro.'); continue; } await pcMenu(); continue; }
    if (c > 3) c--;
    if (c === 0) { if (!F('dex')) { await UI.say('Tu n\'as pas encore de Monstrodex.'); continue; } await dex(); }
    if (c === 1) { if (!S.party.length) { await UI.say('Tu n\'as pas encore de monstro.'); continue; } await partyScreen(); }
    if (c === 2) await bagScreen();
    if (c === 3) await regionMap();
    if (c === 4) await card();
    if (c === 5) { if (await UI.yesno('Sauvegarder la partie ?')) { await UI.say(saveGame() ? S.name + ' sauvegarde la partie… C\'est fait !' : 'La sauvegarde a échoué.'); } }
    if (c === 6) await optionsMenu();
  }
}
async function optionsMenu() {
  while (true) {
    var q = GFX.getQ(), ct = MMCTL.get();
    var o = await UI.choose(['GRAPHISMES : ' + ['MINIMUM', 'ÉLEVÉ', 'MAX'][q], 'COMMANDES : ' + (ct ? 'TACTILE' : 'CONSOLE'), 'MUSIQUE', 'RETOUR'], { x: 330, y: 8, w: 405, style: 'dark', lh: 36 });
    if (o < 0 || o === 3) return;
    if (o === 0) { var g = await UI.pick('Graphismes ? (Max = plus beau, plus lourd)', ['MINIMUM', 'ÉLEVÉ', 'MAX']); if (g >= 0 && g !== q) { GFX.setQ(g); try { enterMap(S.map, P.x, P.y, P.dir); } catch (e) { } await UI.say(['Graphismes MINIMUM : le plus fluide, pour les petits téléphones.', 'Graphismes ÉLEVÉ : ombres plus fines, ombrage dans les coins, plus d\'herbe et de détails.', 'Graphismes MAX : image suréchantillonnée, ombres très fines, ombrage poussé, halo de lumière et herbe très dense.'][g]); } }
    if (o === 1) { var m = await UI.pick('Commandes ?', ['CONSOLE (manettes sur les côtés)', 'TACTILE (boutons sur l\'écran)']); if (m >= 0) MMCTL.set(m); }
    if (o === 2) { var v = await UI.pick('Volume de la musique ?', ['FORT', 'NORMAL', 'DOUX', 'COUPÉ']); if (v >= 0) { S.opt.vol = [.8, .5, .25, 0][v]; SND.setVol(S.opt.vol); } }
  }
}
async function card() {
  await layerP(function (c) {
    bg(c, '#3a1a08', '#140604');
    UI.box(40, 60, 560, 340, 'light');
    UI.txt('CARTE DE DRESSEUR', 320, 84, '#7a3aa0', 14, 'center');
    UI.img(GFX.portrait3d('hero'), 70, 122, 100, 150, true);
    UI.txt('NOM : ' + S.name, 200, 140, '#2a1a3a', 14);
    UI.txt('ARGENT : ' + S.money + ' P', 200, 180, '#2a1a3a', 13);
    UI.txt('MONSTRODEX : ' + Object.keys(S.caught).length, 200, 216, '#2a1a3a', 13);
    var t = PLAYT | 0; UI.txt('TEMPS : ' + Math.floor(t / 3600) + 'h' + ('0' + Math.floor(t / 60) % 60).slice(-2), 200, 252, '#2a1a3a', 13);
    UI.txt('BADGES :', 200, 300, '#2a1a3a', 13);
    ['#b0a070', '#40a0e0', '#f05020', '#f8d030', '#a070f0', '#ff6aa0', '#a0e0ff', '#7038f8'].forEach(function (col, k) { c.fillStyle = S.badges > k ? col : '#d0c8d8'; c.beginPath(); for (var j = 0; j < 10; j++) { var a = j / 10 * 6.283 - 1.57, r = j % 2 ? 9 : 19; c.lineTo(330 + (k % 4) * 52 + Math.cos(a) * r, 330 + (k >> 2) * 46 + Math.sin(a) * r); } c.fill(); c.strokeStyle = '#2a1a3a'; c.lineWidth = 2; c.stroke(); });
  }, function (b) { if (b === 'a' || b === 'b') return 1; });
}
// ------------------------------------------------ saisie du nom
function nameEntry() {
  var L1 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈ-!'.split(''), name = '', i = 0;
  var keys = L1.concat(['<-', 'OK']);
  return layerP(function (c) {
    bg(c); UI.txt('QUEL EST TON NOM ?', 320, 40, '#ffd0f0', 16, 'center');
    UI.box(170, 80, 300, 60, 'light'); UI.txt(name + (Math.sin(LASTT / 200) > 0 ? '_' : ''), 320, 100, '#2a1a3a', 20, 'center');
    keys.forEach(function (k, j) { var x = 60 + (j % 8) * 66, y = 170 + Math.floor(j / 8) * 62; UI.box(x, y, 58, 52, j === i ? 'light' : 'dark'); UI.txt(k, x + 29, y + 17, j === i ? '#e0307a' : '#fff', k.length > 1 ? 13 : 17, 'center'); });
  }, function (b) {
    var n = keys.length;
    if (b === 'left') i = (i + n - 1) % n; else if (b === 'right') i = (i + 1) % n; else if (b === 'up') i = (i - 8 + n) % n; else if (b === 'down') i = (i + 8) % n;
    else if (b === 'a') { var k = keys[i]; if (k === 'OK') { SND.blip(); return name || 'WALD'; } if (k === '<-') name = name.slice(0, -1); else if (name.length < 8) name += k; SND.blip(); }
    else if (b === 'b') name = name.slice(0, -1); else if (b === 'start') return name || 'WALD';
    SND.tick();
  });
}
// ------------------------------------------------ écran titre
var TT = 0;
function drawTitle(dt) {
  TT += dt;
}

// ---- SILHOUETTES : on garde le suspense sur les légendaires (forme noire + yeux qui brillent)
var SILH = {};
var LPIC = {}; function legPic(id) { return LPIC[id] || (LPIC[id] = GFX.monPic(id)); }
function silh(id, col) {
  var k = id + col; if (SILH[k]) return SILH[k];
  var src = GFX.monSil ? GFX.monSil(id, col) : GFX.monPic(id), n = src.width, cv = document.createElement('canvas'); cv.width = cv.height = n; var x = cv.getContext('2d');
  x.save(); x.shadowColor = col; x.shadowBlur = 14; x.drawImage(src, 0, 0); x.restore(); x.drawImage(src, 0, 0);
  return (SILH[k] = cv);
}
function yinYang(c, x, y, r, t) { // plus de symbole : le fond est coupé par une courbe en S (clair côté Mistro, sombre côté Mastro) qui fait penser au yin-yang
  function bx(yy) { var k = yy / 480; return x + 120 * Math.sin((k - .5) * 6.283 + Math.sin(t * .4) * .25) * (1 - Math.abs(k - .5) * .3); }
  c.save(); var yy;
  c.beginPath(); c.moveTo(-107, 0); for (yy = 0; yy <= 480; yy += 8) c.lineTo(bx(yy), yy); c.lineTo(-107, 480); c.closePath();
  var g1 = c.createLinearGradient(0, 0, 0, 480); g1.addColorStop(0, 'rgba(236,222,255,.30)'); g1.addColorStop(1, 'rgba(170,140,230,.16)'); c.fillStyle = g1; c.fill();
  c.beginPath(); c.moveTo(747, 0); for (yy = 0; yy <= 480; yy += 8) c.lineTo(bx(yy), yy); c.lineTo(747, 480); c.closePath();
  var g2 = c.createLinearGradient(0, 0, 0, 480); g2.addColorStop(0, 'rgba(10,2,16,.5)'); g2.addColorStop(1, 'rgba(70,6,26,.4)'); c.fillStyle = g2; c.fill();
  c.beginPath(); for (yy = 0; yy <= 480; yy += 8) { if (yy) c.lineTo(bx(yy), yy); else c.moveTo(bx(0), 0); }
  c.strokeStyle = 'rgba(255,214,140,.22)'; c.lineWidth = 14; c.stroke(); c.strokeStyle = 'rgba(255,224,170,.75)'; c.lineWidth = 2.5; c.stroke();
  c.restore(); }
// ombre d'un légendaire pour l'écran titre (vraie 3D animée passée en noir)
var SHC = {};
function shadowLeg(c, L, i, TT) {
  window.MONLIVE_NOAURA = 1; var lp = GFX.monLive ? GFX.monLive(L[0]) : GFX.monPic(L[0]); window.MONLIVE_NOAURA = 0; var n = 256, o = SHC[L[0]] || (SHC[L[0]] = { cv: document.createElement('canvas'), t: -9, eye: null });
  o.cv.width = o.cv.height = n; var x = o.cv.getContext('2d'); x.clearRect(0, 0, n, n);
  if (i) { x.translate(n, 0); x.scale(-1, 1); } x.drawImage(lp, 0, 0, n, n); x.setTransform(1, 0, 0, 1, 0, 0);
  var ey0 = MON3D.live && MON3D.live.eye; if (ey0) o.eye = [(i ? 1 - ey0[0] : ey0[0]) * n, ey0[1] * n];
  x.globalCompositeOperation = 'source-in'; x.fillStyle = i ? '#06020c' : '#fbf8ff'; x.fillRect(0, 0, n, n); x.globalCompositeOperation = 'source-over';
  var sc = L[5] / n, br = 1 + Math.sin(TT * 1.3 + i * 2) * .018, X = L[3], Y = L[4];
  // halo sombre + brume colorée derrière
  var cx = X + L[5] / 2, cy = Y + L[5] / 2, ag = c.createRadialGradient(cx, cy, 10, cx, cy, L[5] * .6); ag.addColorStop(0, L[2] + '.22)'); ag.addColorStop(1, L[2] + '0)'); c.fillStyle = ag; c.fillRect(cx - L[5], cy - L[5], L[5] * 2, L[5] * 2);
  // éclair de temps en temps : le liseré s'allume
  var fl = Math.max(0, Math.sin(TT * .9 + i * 3) - .93) * 14, pul = .45 + .25 * Math.sin(TT * 2.4 + i);
  c.save(); c.translate(cx, Y + L[5]); c.scale(br, br); c.translate(-cx, -(Y + L[5]));
  c.shadowColor = L[1]; c.shadowBlur = 10 + 22 * (pul + fl); c.globalAlpha = .96; c.drawImage(o.cv, X, Y, L[5], L[5]);
  c.shadowBlur = 0; c.globalAlpha = .9; c.drawImage(o.cv, X, Y, L[5], L[5]);
  // yeux qui s'ouvrent et brillent (clignent parfois)
  if (o.eye) { var blink = (TT * .37 + i * .5) % 4 > 3.85 ? .15 : 1, ex = X + o.eye[0] * sc, ey = Y + o.eye[1] * sc, sp = 9 * sc * 2.2;
    c.globalCompositeOperation = i ? 'lighter' : 'source-over'; [-1, 1].forEach(function (s) { var g = c.createRadialGradient(ex + s * sp, ey, 0, ex + s * sp, ey, 13); g.addColorStop(0, i ? 'rgba(255,255,255,' + .95 * blink + ')' : 'rgba(20,60,200,' + .95 * blink + ')'); g.addColorStop(.25, L[2] + (.9 * blink) + ')'); g.addColorStop(1, L[2] + '0)'); c.fillStyle = g; c.save(); c.translate(ex + s * sp, ey); c.scale(1, .45 * blink + .1); c.translate(-(ex + s * sp), -ey); c.fillRect(ex + s * sp - 14, ey - 14, 28, 28); c.restore(); }); }
  c.restore();
  // fumée sombre qui s'échappe de l'ombre
  for (var k = 0; k < 10; k++) { var ph = (TT * .25 + k * .1 + i * .05) % 1, px = X + L[5] * (.25 + ((k * 37) % 50) / 100), py = Y + L[5] * (.95 - ph * .8); c.fillStyle = (i ? 'rgba(10,4,18,' : 'rgba(240,246,255,') + (.35 * (1 - ph)) + ')'; c.beginPath(); c.arc(px + Math.sin(TT + k) * 10, py, 10 + ph * 26, 0, 6.29); c.fill(); }
}
// ---- OUVERTURE DU JEU (comme les grands jeux de monstros) : on la passe avec A / START
function openingLayer() {
  var T = 0, done = false, hits = {}, stars = []; for (var i = 0; i < 120; i++) stars.push([Math.random() * 854 - 107, Math.random() * 300, Math.random() * 1.6 + .4, Math.random() * 6]);
  function once(k, f) { if (!hits[k]) { hits[k] = 1; f(); } }
  function fade(a, b, t) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }
  function text(s, y, a, size, col) { var c = UI.ctx(); c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.font = (size || 16) + 'px "PS", monospace'; c.shadowColor = col || '#ff4fa8'; c.shadowBlur = 14; c.fillStyle = '#fff'; c.fillText(s, 320, y); c.restore(); }
  var FL = [[6.3, 56, '#ffe860', 40, 30, 230], [7.6, 57, '#a0f0ff', 400, 40, 220], [8.9, 58, '#ff2050', -60, 130, 330], [10.2, 59, '#ff8ae0', 360, 130, 330]];
  return layerP(function (c, dt) {
    T += Math.min(dt || 0, .05); SND.ctx(); if (SND.cur() !== 'legend' && T < 12.4) SND.music('legend');
    c.fillStyle = '#04010a'; c.fillRect(-107, 0, 854, 480);
    // ciel étoilé
    stars.forEach(function (s) { c.globalAlpha = (.4 + .6 * Math.abs(Math.sin(T * 1.5 + s[3]))) * (1 - fade(5, 6.5, T) * .5); c.fillStyle = '#fff'; c.fillRect(s[0], s[1], s[2], s[2]); }); c.globalAlpha = 1;
    if (T < 3.2) { var a1 = fade(.3, 1.2, T) * (1 - fade(2.5, 3.1, T)); text('Il existe une région', 210, a1, 16); text('que le monde a oubliée…', 245, a1, 16); }
    // aube sur le désert
    if (T > 2.8 && T < 6.6) { var a2 = fade(2.8, 3.8, T) * (1 - fade(5.9, 6.6, T)); c.globalAlpha = a2; var g = c.createLinearGradient(0, 150, 0, 480); g.addColorStop(0, 'rgba(60,10,80,0)'); g.addColorStop(.6, '#a02a6a'); g.addColorStop(1, '#ff9a5a'); c.fillStyle = g; c.fillRect(-107, 150, 854, 330);
      rays(c, T, 320, 420 - fade(2.8, 6, T) * 60, a2, 'rgba(255,190,120,');       c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(320, 420 - fade(2.8, 6, T) * 60, 70, 0, 7); c.fill(); flare(c, 320, 420 - fade(2.8, 6, T) * 60, a2 * .8); motes(c, T, a2);
      c.fillStyle = '#12050f'; c.beginPath(); c.moveTo(-107, 400); for (var k = 0; k <= 22; k++) c.lineTo(-107 + k * 40, 384 + Math.sin(k * 1.7) * 14); c.lineTo(747, 480); c.lineTo(-107, 480); c.fill();
      [[40, 400, 1.3], [580, 396, 1], [470, 412, .7], [160, 408, .6]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.scale(q[2], q[2]); c.fillRect(-9, -90, 18, 90); c.fillRect(-36, -60, 10, 30); c.fillRect(-36, -38, 30, 10); c.fillRect(26, -72, 10, 34); c.fillRect(6, -46, 30, 10); c.restore(); });
      c.globalAlpha = 1; text('MISTRO', 170, a2, 34, '#ff9a5a'); }
    if (T > 5.9 && T < 11.4) { var as = fade(5.9, 6.4, T) * (1 - fade(10.9, 11.4, T)); var sg = c.createLinearGradient(0, 0, 0, 480); sg.addColorStop(0, 'rgba(40,8,60,' + as + ')'); sg.addColorStop(.7, 'rgba(110,30,120,' + as + ')'); sg.addColorStop(1, 'rgba(30,6,40,' + as + ')'); c.fillStyle = sg; c.fillRect(-107, 0, 854, 480); for (var cl = 0; cl < 5; cl++) { c.fillStyle = 'rgba(20,4,30,' + as * .7 + ')'; c.beginPath(); c.ellipse(-60 + cl * 190 + Math.sin(T * .3 + cl) * 30, 40 + (cl % 2) * 20, 150, 40, 0, 0, 7); c.fill(); } }
    // l'orage : chaque éclair révèle une silhouette de légendaire (on ne les voit jamais en entier)
    var sh = 0;
    FL.forEach(function (f, i) { if (T > f[0]) { once('f' + i, function () { SND.thunder(); }); var dtf = T - f[0], fl = Math.max(0, 1 - dtf * 3.2); if (dtf < .35) sh = 10 * (1 - dtf / .35);
      if (T < 11.2) { var al = Math.max(.35, fl) * (1 - fade(10.9, 11.3, T)); c.save(); c.globalAlpha = al; var bob = Math.sin(T * 1.6 + i) * 6; c.drawImage(silh(f[1], f[2]), f[3] + (Math.random() - .5) * sh, f[4] + bob, f[5], f[5]); if (fl > .05) { c.globalAlpha = Math.min(1, fl * 1.6) * (1 - fade(10.9, 11.3, T)); c.drawImage(legPic(f[1]), f[3], f[4] + bob, f[5], f[5]); } c.restore(); }
      if (fl > 0) { c.fillStyle = 'rgba(220,210,255,' + fl * .55 + ')'; c.fillRect(-107, 0, 854, 480); if (dtf < .2) { c.strokeStyle = '#fff'; c.lineWidth = 3; c.shadowColor = '#a0c0ff'; c.shadowBlur = 20; c.beginPath(); var lx = 60 + i * 150, ly = 0; c.moveTo(lx, ly); for (var z = 0; z < 7; z++) { lx += (Math.random() - .5) * 60; ly += 40; c.lineTo(lx, ly); } c.stroke(); c.shadowBlur = 0; } } } });
    if (T > 6.1 && T < 11) text(T < 8.9 ? 'Des géants dorment là-bas…' : 'et ils se réveillent.', 455, fade(6.4, 7, T) * (1 - fade(10.4, 11, T)), 13, '#ff4fa8');
    // l'ultra-légendaire : un tout petit point qui pulse… et un « ? »
    if (T > 11 && T < 12.8) { var a3 = fade(11, 11.4, T) * (1 - fade(12.4, 12.8, T)), pul = 1 + Math.sin(T * 10) * .15; once('beat', function () { SND.beat(); setTimeout(function () { SND.beat(); }, 600); });
      c.save(); c.globalAlpha = a3; var gr = c.createRadialGradient(320, 230, 0, 320, 230, 90 * pul); gr.addColorStop(0, 'rgba(255,80,220,.9)'); gr.addColorStop(.3, 'rgba(120,60,255,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(160, 70, 320, 320); c.drawImage(silh(60, '#40f0ff'), 270, 180, 100, 100); c.restore(); text('?', 330, a3, 28, '#40f0ff'); }
    // les 3 starters arrivent en courant
    if (T > 12.6 && T < 15.2) { once('st', function () { SND.whoosh(); }); var k2 = T - 12.6;
      for (var ln = 0; ln < 26; ln++) { c.strokeStyle = 'rgba(255,' + (120 + ln * 4) + ',200,.35)'; c.lineWidth = 2; var yy = (ln * 37) % 480; c.beginPath(); c.moveTo(-107 + ((k2 * 1800 + ln * 97) % 960), yy); c.lineTo(-107 + ((k2 * 1800 + ln * 97) % 960) - 120, yy); c.stroke(); }
      var e = function (t0) { var u = Math.max(0, Math.min(1, (k2 - t0) / .35)); return 1 - Math.pow(1 - u, 3); };
      var b1 = Math.abs(Math.sin(k2 * 9)) * 8;
      UI.img(GFX.monPic(1), -260 + e(0) * 330, 170 - b1, 210, 210, true);
      UI.img(GFX.monPic(4), 760 - e(.3) * 330, 165 - b1, 210, 210, true);
      UI.img(GFX.monPic(7), 215, 520 - e(.6) * 300, 210, 210, true); }
    // le logo qui claque
    if (T > 15) { once('slam', function () { SND.slam(); }); var k3 = T - 15, sc = 1 + Math.max(0, 1 - k3 * 4) * 2.2;
      if (k3 < .25) { c.fillStyle = 'rgba(255,255,255,' + (1 - k3 * 4) + ')'; c.fillRect(-107, 0, 854, 480); }
      rays(c, T, 320, 200, Math.min(1, k3 * 2), 'rgba(255,140,220,', 18); motes(c, T, Math.min(1, k3));       gameLogo(c, 320, 210, sc * 1.05, k3);
      for (var sp = 0; sp < 14; sp++) { var an = sp * .45 + k3 * 2, rd = 60 + k3 * 260; c.fillStyle = sp % 2 ? '#ffe0f4' : '#9ae8ff'; c.globalAlpha = Math.max(0, 1 - k3 * .8); c.fillRect(320 + Math.cos(an) * rd * 1.6, 230 + Math.sin(an) * rd * .7, 4, 4); } c.globalAlpha = 1;
      if (k3 > 1.6 && !done) { done = true; setTimeout(function () { UI.press('start'); UI.release('start'); }, 0); } }
    if (sh) { /* tremblement */ }
  }, function (bt) { if (bt === 'a' || bt === 'start') return 1; if (done) return 1; });
}
// ---- LUMIÈRE des écrans d'ouverture : rayons qui tournent, reflets d'objectif, poussières lumineuses
var LMOTES = []; for (var lm = 0; lm < 60; lm++) LMOTES.push([Math.random() * 854 - 107, Math.random() * 480, Math.random() * 6.28, .4 + Math.random() * 1.4, Math.random()]);
function rays(c, t, x, y, a, col, n) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(t * .08); n = n || 14;
  for (var i = 0; i < n; i++) { c.rotate(6.283 / n); var w = .045 + .03 * Math.sin(t * 1.3 + i * 2.1), al = a * (.10 + .07 * Math.sin(t * 1.7 + i)); var g = c.createLinearGradient(0, 0, 0, -620); g.addColorStop(0, col + al + ')'); g.addColorStop(1, col + '0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.tan(w) * -620, -620); c.lineTo(Math.tan(w) * 620, -620); c.fill(); }
  var gl = c.createRadialGradient(0, 0, 0, 0, 0, 220); gl.addColorStop(0, col + (a * .35) + ')'); gl.addColorStop(1, col + '0)'); c.fillStyle = gl; c.fillRect(-220, -220, 440, 440); c.restore(); }
function flare(c, x, y, a) { c.save(); c.globalCompositeOperation = 'lighter'; var dx = 320 - x, dy = 240 - y;
  [[.4, 26, 'rgba(255,150,220,'], [.8, 14, 'rgba(150,220,255,'], [1.25, 40, 'rgba(255,220,140,'], [1.7, 18, 'rgba(200,140,255,']].forEach(function (f) { var px = x + dx * f[0] * 2, py = y + dy * f[0] * 2, g = c.createRadialGradient(px, py, 0, px, py, f[1]); g.addColorStop(0, f[2] + (a * .35) + ')'); g.addColorStop(.7, f[2] + (a * .12) + ')'); g.addColorStop(1, f[2] + '0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, f[1], 0, 7); c.fill(); });
  c.fillStyle = 'rgba(255,240,230,' + a * .25 + ')'; c.fillRect(x - 260, y - 1, 520, 2); c.restore(); }
function motes(c, t, a) { c.save(); c.globalCompositeOperation = 'lighter'; LMOTES.forEach(function (m, i) { var x = m[0] + Math.sin(t * .4 + m[2]) * 20, y = (m[1] - t * 14 * m[3]) % 480; if (y < 0) y += 480; var r = .6 + m[3] * .8, al = a * (.18 + .4 * Math.abs(Math.sin(t * 1.2 + m[2]))), g = c.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, i % 3 ? 'rgba(255,220,180,' + al + ')' : 'rgba(255,140,220,' + al + ')'); g.addColorStop(1, 'rgba(255,200,200,0)'); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); }); c.restore(); }
function titleLayer() {
  var sel = 0, has = !!loadGame();
  return layerP(function (c, dt) {
    TT += dt || 0;
    var g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#1a0630'); g.addColorStop(.6, '#6a1a5a'); g.addColorStop(1, '#ff6a6a'); c.fillStyle = g; c.fillRect(-107, 0, 854, 480);
    // soleil couchant et cactus (région inspirée du Mexique)
    rays(c, TT, 320, 340, 1, 'rgba(255,210,150,');     c.fillStyle = 'rgba(255,200,120,.9)'; c.beginPath(); c.arc(320, 360, 120, 3.14, 6.29); c.fill();
    for (var i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,120,160,' + (.25 - i * .03) + ')'; c.fillRect(-107, 300 + i * 14, 854, 6); }
    c.fillStyle = '#1a0a20'; c.beginPath(); c.moveTo(-107, 400); for (var k = 0; k <= 22; k++) c.lineTo(-107 + k * 40, 380 + Math.sin(k * 1.7) * 16); c.lineTo(747, 480); c.lineTo(-107, 480); c.fill();
    [[70, 400, 1.2], [560, 396, 1], [470, 410, .7]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.scale(q[2], q[2]); c.fillStyle = '#1a0a20'; c.fillRect(-9, -90, 18, 90); c.fillRect(-36, -60, 10, 30); c.fillRect(-36, -38, 30, 10); c.fillRect(26, -72, 10, 34); c.fillRect(6, -46, 30, 10); c.restore(); });
    // monstros du titre
    var b = Math.sin(TT * 2) * 6;
    yinYang(c, 320, 250, 150, TT);
    // les 2 légendaires = OMBRES animées qui font peur : silhouette noire qui respire, liseré qui pulse, yeux qui brillent, fumée
    [[59, '#7ae0ff', 'rgba(150,220,255,', -10, 95 + b, 260], [58, '#ff2050', 'rgba(255,40,70,', 390, 95 - b, 260]].forEach(function (L, i) { shadowLeg(c, L, i, TT); });
    UI.img(GFX.monPic(1), 160, 250 - b * .5, 130, 130, true); UI.img(GFX.monPic(7), 260, 262 + b * .5, 120, 120, true); UI.img(GFX.monPic(4), 350, 250 - b * .5, 130, 130, true); motes(c, TT, 1); flare(c, 320, 300, .55 + .2 * Math.sin(TT * 1.5));
    // logo
    gameLogo(c, 320, 96, .92, Date.now() / 1000);
    var opts = has ? ['CONTINUER', 'NOUVELLE PARTIE'] : ['NOUVELLE PARTIE'];
    opts.forEach(function (o, k) { UI.box(200, 382 + k * 46 - (has ? 20 : 0), 240, 40, k === sel ? 'light' : 'dark'); UI.txt(o, 320, 394 + k * 46 - (has ? 20 : 0), k === sel ? '#e0307a' : '#fff', 13, 'center'); });
    UI.txt('© Wald Off Games · accès anticipé', 320, 462, 'rgba(255,255,255,.6)', 9, 'center');
  }, function (bt) {
    var n = has ? 2 : 1;
    SND.ctx(); if (SND.cur() !== 'title') SND.music('title');
    if (bt === 'up' || bt === 'down') { sel = (sel + 1) % n; SND.tick(); }
    else if (bt === 'a' || bt === 'start') { if (SND.duoRoar) SND.duoRoar(); else SND.blip(); return has ? sel : 1; }
  });
}

// ------------------------------------------------ Change-Nature : liste des 25 natures avec leur effet
var NATS = ['', 'Atq', 'Déf', 'Atq Spé', 'Déf Spé', 'Vit'];
function natInfo(k) { var n = NATURES[k]; return n[1] ? '(+' + NATS[n[1]] + ' -' + NATS[n[2]] + ')' : '(neutre)'; }
function natPick(m) {
  return new Promise(function (res) { var i = m.nat || 0, sc = 0, N = NATURES.length, V = 8;
    var L = UI.push({ draw: function () { if (i < sc) sc = i; if (i >= sc + V) sc = i - V + 1;
        UI.box(40, 20, 560, 440, 'light'); UI.txt('NATURE DE ' + monName(m).toUpperCase() + ' ?', 320, 44, '#e0307a', 15, 'center');
        for (var j = 0; j < V; j++) { var k = sc + j; if (k >= N) break; var y = 92 + j * 42, n = NATURES[k];
          if (k === i) { UI.ctx().fillStyle = 'rgba(224,48,122,.14)'; UI.ctx().fillRect(56, y - 18, 528, 36); UI.arrow(70, y, '#e0307a'); }
          UI.txt(n[0] + (k === m.nat ? '  ★' : ''), 92, y, '#2a1a3a', 15); UI.txt(natInfo(k), 570, y, n[1] ? '#7a3ab0' : '#888', 13, 'right'); }
        UI.txt((i + 1) + ' / ' + N + '   ★ = nature actuelle', 320, 440, '#776', 11, 'center'); },
      key: function (b) { if (b === 'up') { i = (i + N - 1) % N; SND.tick(); } else if (b === 'down') { i = (i + 1) % N; SND.tick(); }
        else if (b === 'a') { UI.remove(L); SND.blip(); res(i); } else if (b === 'b') { UI.remove(L); SND.back(); res(-1); } } }); });
}
// ------------------------------------------------ mode des commandes : CONSOLE (manettes sur les côtés) ou TACTILE (plein écran, boutons sur l'image)
var MMCTL = (function () {
  var st = document.createElement('style');
  st.textContent = [
    'html.tm #con{left:0;top:0;transform:none;width:100vw;height:100vh;display:block}',
    'html.tm #body{position:absolute;inset:0;padding:0;border-radius:0;background:#000;box-shadow:none}',
    'html.tm #scr{border-radius:0;box-shadow:none;width:min(100vw,calc(100vh * 16 / 9));max-height:none}',
    'html.tm .jc{position:absolute;bottom:0;top:auto;height:70%;width:23%;padding:0 0 3% 0;background:none!important;box-shadow:none!important;z-index:5;justify-content:flex-end;gap:5%;opacity:.78}',
    'html.tm .jl{left:1%} html.tm .jr{right:1%}',
    'html.tm .jc::after,html.tm .home,html.tm .stick{display:none}',
    'html.tm .jl .dp{width:82%;max-width:200px}',
    'html.tm .jr .cross{width:74%;max-width:180px}',
    'html.tm .jc .sm{position:absolute;top:-12%;width:30%;max-width:56px;background:rgba(20,10,30,.55);box-shadow:0 0 0 2px rgba(255,140,220,.6)}',
    'html.tm .jl .sm{left:8%} html.tm .jr .sm{right:8%}',
    'html.tm .cross .k{background:radial-gradient(circle at 40% 30%,rgba(90,80,100,.85),rgba(26,20,32,.85) 75%);box-shadow:0 0 0 2px rgba(255,255,255,.35)}',
    'html.tm .cross.abxy .ri{background:radial-gradient(circle at 40% 30%,#ff9ad0,#c01860 75%)}',
    /* EN COMBAT (mode tactile) : l'écran se resserre au centre, croix et boutons rangés dans les marges, rien ne cache les attaques ni les PV */
    'html.tm.bat #scr{width:min(66vw,calc(100vh * 16 / 9))}',
    'html.tm.bat .jc{width:16.5%;height:58%;opacity:.62}',
    'html.tm.bat .jl .dp{max-width:150px} html.tm.bat .jr .cross{max-width:140px}'
  ].join('\n');
  document.head.appendChild(st);
  function get() { try { return +localStorage.getItem('mm_ctl') || 0; } catch (e) { return 0; } }
  function apply() { document.documentElement.classList.toggle('tm', get() === 1); setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60); }
  function set(v) { try { localStorage.setItem('mm_ctl', v); } catch (e) { } apply(); }
  apply();
  return { get: get, set: set };
})();
