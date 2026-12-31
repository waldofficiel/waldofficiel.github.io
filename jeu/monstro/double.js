// ===================== MONSTRO : COMBATS DOUBLES (2 contre 2) =====================
// Sûr : si une erreur arrive, le combat se termine proprement (jamais bloqué).
(function () {
  function alive(b) { return b && b.m && b.m.hp > 0; }
  function onField(i) { return BB.Ps.some(function (b) { return b && b.idx === i; }); }
  function foeOnField(ti) { return BB.Fs.some(function (b) { return b && b.ti === ti; }); }
  function aliveP() { return BB.Ps.filter(alive); } function aliveF() { return BB.Fs.filter(alive); }
  // met en face A (attaquant) et D (cible) pour le moteur de combat simple et pour les animations
  function focus(A, D) {
    var me = A && A.side === 'me' ? A : D && D.side === 'me' ? D : aliveP()[0], fo = A && A.side === 'foe' ? A : D && D.side === 'foe' ? D : aliveF()[0];
    if (me) { BB.P = me; GFX.dslot('me', me.slot); } if (fo) { BB.F = fo; GFX.dslot('foe', fo.slot); }
  }
  function partner(b) { var L = b.side === 'me' ? BB.Fs : BB.Ps; return alive(L[b.slot]) ? L[b.slot] : (alive(L[1 - b.slot]) ? L[1 - b.slot] : null); }
  function hud() { return { draw: function (c, dt) { if (!BB || !BB.dbl) return;
    function box(b, x, y, me) { if (!b || !b.shown) return; var m = b.m, w = 300, h = me ? 62 : 52; b.dhp += (m.hp - b.dhp) * Math.min(1, dt * 6); if (Math.abs(m.hp - b.dhp) < .5) b.dhp = m.hp;
      UI.box(x, y, w, h, 'light'); UI.txt(monName(m).toUpperCase(), x + 14, y + 10, '#2a1a3a', 13); UI.txt('Nv' + m.lvl, x + w - 14, y + 10, '#2a1a3a', 12, 'right'); if (isCont(m.id)) UI.txt('☣', x + w - 62, y + 9, '#5a9a10', 13);
      if (!me && S.caught[m.id]) miniBall(c, x + w - 70, y + 16, 6, 1);
      UI.txt('PV', x + 14, y + 33, '#e0307a', 11); UI.hpBar(x + 46, y + 35, w - 70, Math.max(0, b.dhp) / m.s[0]);
      if (m.st) { c.fillStyle = STN[m.st][1]; UI.rr(x + w - 62, y + 44 - (me ? 0 : 6), 46, 14, 4); c.fill(); UI.txt(STN[m.st][0], x + w - 39, y + 46 - (me ? 0 : 6), '#fff', 9, 'center'); }
      if (me) UI.txt(Math.max(0, Math.round(b.dhp)) + ' / ' + m.s[0], x + 46, y + 46, '#2a1a3a', 11);
      if (BB.cur === b) { c.save(); c.strokeStyle = '#ff3f8e'; c.lineWidth = 3; c.shadowColor = '#ff3f8e'; c.shadowBlur = 10; UI.rr(x - 2, y - 2, w + 4, h + 4, 12); c.stroke(); c.restore(); } }
    box(BB.Fs[0], -96, 10, 0); box(BB.Fs[1], -96, 68, 0); box(BB.Ps[0], 430, 228, 1); box(BB.Ps[1], 430, 296, 1);
    if (BB.trainerParty) { var tp = BB.trainerParty; for (var i = 0; i < tp.length; i++) miniBall(c, 222 + i * 20, 22, 7, tp[i].hp > 0); }
  } }; }
  async function sendOutD(k, i) {
    var m = S.party[i]; var b = fighter(m, 'me'); b.idx = i; b.slot = k; BB.Ps[k] = b; BB.part[i] = 1;
    await bmsg('Vas-y, ' + monName(m).toUpperCase() + ' !');
    GFX.dslot('me', k); GFX.setMon('me', m.id, m.shiny); b.shown = true; SND.ball(); await GFX.enter('me'); SND.cry(m.id);
  }
  async function foeOutD(k, ti) {
    var m = BB.tr.team[ti]; S.seen[m.id] = 1; var b = fighter(m, 'foe'); b.ti = ti; b.slot = k; BB.Fs[k] = b;
    GFX.dslot('foe', k); GFX.setMon('foe', m.id, m.shiny); b.shown = true; await GFX.enter('foe'); SND.cry(m.id);
  }
  async function enterFx(b) { var o = partner(b); if (!o) return; focus(b, o); await XB.onEnter(b); }
  function targetMenu(mv) { var M = MOVES[mv], e = M[6] || {}, fs = aliveF();
    if (fs.length < 2 || (M[2] === 'X' && !e.st && !e.foe)) return Promise.resolve(fs[0] ? fs[0].slot : 0);
    return UI.choose(BB.Fs.map(function (b) { return b && alive(b) ? SP[b.m.id][0].toUpperCase() : '—'; }).concat(['RETOUR']), { x: 420, y: 250, w: 280 }).then(function (r) { if (r === 2 || r < 0) return -1; return alive(BB.Fs[r]) ? r : -1; }); }
  async function choose(k) {
    var P = BB.Ps[k]; BB.cur = P; focus(P, partner(P));
    while (true) {
      var c = await cmdMenu();
      if (c === 0) {
        if (!P.m.moves.some(function (o) { return o.pp > 0; })) { await bmsg(monName(P.m) + ' n\'a plus d\'attaques !'); return { t: 'move', a: P, mv: 'lutte', tg: aliveF()[0].slot }; }
        var i = await moveMenu(); if (i < 0) continue;
        if (!P.m.moves[i].pp) { await bmsg('Plus de PP pour cette attaque !'); continue; }
        var tg = await targetMenu(P.m.moves[i].m); if (tg < 0) continue;
        return { t: 'move', a: P, i: i, mv: P.m.moves[i].m, tg: tg };
      }
      if (c === 1) { var r = await bagScreen({ battle: 1 }); if (!r) continue; if (ITEMS[r.it] && ITEMS[r.it][3] && ITEMS[r.it][3].ball) { await bmsg('Le dresseur bloque la balle ! On ne vole pas !'); continue; } return { t: 'item', a: P, it: r.it, target: r.target }; }
      if (c === 2) { var p = await partyScreen({ battle: 1 }); if (p < 0) continue; if (onField(p) || BB.pend[p]) { await bmsg(monName(S.party[p]) + ' est déjà au combat !'); continue; } if (S.party[p].hp <= 0) continue; BB.pend[p] = 1; return { t: 'switch', a: P, i: p }; }
      if (c === 3) { await bmsg('Impossible de fuir un combat de dresseur !'); continue; }
    }
  }
  function foeAct(F) { var ps = aliveP(); if (!ps.length) return null; var best = null, bs = -1;
    ps.forEach(function (P) { var mv = aiMove(F, P), M = MOVES[mv], sc = M[2] === 'X' ? 30 : calcDamage(F, P, mv, { noRand: 1 }).dmg; sc *= .8 + R() * .4; if (sc > bs) { bs = sc; best = { t: 'move', a: F, mv: mv, tg: P.slot }; } });
    return best; }
  function speed(a) { var p = a.t === 'move' ? ((MOVES[a.mv][6] || {}).prio || 0) : 7; return p * 10000 + effStat(a.a, 'spe') + R() * .5; }
  async function faintD() {
    for (var k = 0; k < 2; k++) { var F = BB.Fs[k];
      if (F && F.m.hp <= 0 && F.shown) { focus(null, F); F.shown = false; SND.cry(F.m.id); await GFX.faint('foe'); await bmsg(nm(F) + ' est K.O. !');
        BB.part = {}; BB.Ps.forEach(function (b) { if (alive(b)) BB.part[b.idx] = 1; }); BB.P = aliveP()[0] || BB.P; await giveExp(F.m); if (BB.over) return;
        var ni = -1; for (var t = 0; t < BB.tr.team.length; t++) if (BB.tr.team[t].hp > 0 && !foeOnField(t)) { ni = t; break; }
        BB.Fs[k] = null;
        if (ni >= 0) { await bmsg(BB.tr.name + ' envoie ' + SP[BB.tr.team[ni].id][0].toUpperCase() + ' !'); await foeOutD(k, ni); await enterFx(BB.Fs[k]); }
        else if (!aliveF().length) { BB.over = 'win'; return; } } }
    for (var j = 0; j < 2; j++) { var P = BB.Ps[j];
      if (P && P.m.hp <= 0 && P.shown) { focus(P, null); P.shown = false; SND.cry(P.m.id); await GFX.faint('me'); await bmsg(monName(P.m).toUpperCase() + ' est K.O. !'); delete BB.part[P.idx]; BB.Ps[j] = null;
        var cand = S.party.filter(function (m, i) { return m.hp > 0 && !onField(i); });
        if (!cand.length) { if (!aliveP().length) { BB.over = 'lose'; return; } continue; }
        var pick = -1; while (pick < 0 || S.party[pick].hp <= 0 || onField(pick)) pick = await partyScreen({ battle: 1, forced: 1 });
        await sendOutD(j, pick); await enterFx(BB.Ps[j]); } }
  }
  async function endTurnD() {
    var all = BB.Ps.concat(BB.Fs);
    for (var b of all) { if (!alive(b)) continue;
      if (b.m.st === 'brn' || b.m.st === 'psn') { focus(b, partner(b)); b.m.hp = Math.max(0, b.m.hp - Math.max(1, Math.floor(b.m.s[0] / (b.m.st === 'brn' ? 16 : 8)))); await GFX.hitStatus(b.side, b.m.st === 'brn' ? 0xff6020 : 0xc040ff); await waitHP(b); await bmsg(nm(b) + (b.m.st === 'brn' ? ' souffre de sa brûlure !' : ' souffre du poison !')); } }
    await faintD(); if (BB.over) return;
    // talents, objets et météo : une fois par paire (la météo ne baisse qu'une fois par tour)
    var w = BB.wx;
    if (alive(BB.Ps[1]) || alive(BB.Fs[1])) { var p1 = alive(BB.Ps[1]) ? BB.Ps[1] : null, f1 = alive(BB.Fs[1]) ? BB.Fs[1] : null; if (p1 || f1) { BB.P = p1; BB.F = f1; if (p1) GFX.dslot('me', 1); if (f1) GFX.dslot('foe', 1); BB.wx = w ? { k: w.k, n: 99 } : null; await XB.endTurn(); BB.wx = w; } }
    var p0 = alive(BB.Ps[0]) ? BB.Ps[0] : null, f0 = alive(BB.Fs[0]) ? BB.Fs[0] : null; BB.P = p0; BB.F = f0; if (p0) GFX.dslot('me', 0); if (f0) GFX.dslot('foe', 0); await XB.endTurn();
    BB.P = aliveP()[0] || BB.Ps[0] || BB.P; BB.F = aliveF()[0] || BB.Fs[0] || BB.F;
    await faintD();
  }
  async function turn() {
    BB.pend = {}; var acts = [];
    for (var k = 0; k < 2; k++) if (alive(BB.Ps[k])) acts.push(await choose(k));
    BB.cur = null;
    BB.Fs.forEach(function (F) { if (alive(F)) { var a = foeAct(F); if (a) acts.push(a); } });
    BB.Ps.concat(BB.Fs).forEach(function (b) { if (b) { b.flinch = false; b.prot = 0; } });
    acts.forEach(function (a) { a.s = speed(a); }); acts.sort(function (x, y) { return y.s - x.s; });
    var done = {};
    for (var n = 0; n < acts.length; n++) { var a = acts[n], A = a.a;
      if (BB.over) return; if (!alive(A) || (A.side === 'me' ? BB.Ps[A.slot] : BB.Fs[A.slot]) !== A) continue;
      if (a.t === 'switch') { focus(A, null); await bmsg(monName(A.m) + ', reviens !'); await GFX.faint('me'); BB.Ps[A.slot] = null; await sendOutD(A.slot, a.i); await enterFx(BB.Ps[A.slot]); done[A.slot] = 1; continue; }
      if (a.t === 'item') { focus(A, partner(A)); BB.P = A; await useItemBattle(a.it, a.target); done['me' + A.slot] = 1; continue; }
      var L = A.side === 'me' ? BB.Fs : BB.Ps, D = alive(L[a.tg]) ? L[a.tg] : (alive(L[1 - a.tg]) ? L[1 - a.tg] : null); if (!D) continue;
      if (a.i !== undefined && A.m.moves[a.i] && A.m.moves[a.i].pp > 0) A.m.moves[a.i].pp--;
      focus(A, D); await useMove(A, D, a.mv, !done[D.side + D.slot]); done[A.side + A.slot] = 1;
      await faintD();
    }
    if (!BB.over) await endTurnD();
  }
  async function run(o) {
    var tr = o.trainer, foeTeam = tr.team; foeTeam.forEach(function (m) { S.seen[m.id] = 1; });
    BB = { dbl: 1, F: null, P: null, Ps: [null, null], Fs: [null, null], wild: false, tr: tr, part: {}, runs: 0, trainerParty: foeTeam, evo: [], over: null, pend: {} };
    var hd = UI.push(hud()); run.hud = hd;
    SND.music(window.BMUS ? BMUS(o, false, null, o.trainer || o.tr || {}) : (o.music || 'battle'));
    await transition('trainer');
    GFX.battleSetup(o.bg || 'route'); GFX.duo(true); GFX.setTrainer(tr.look, tr.look2);
    await GFX.battleIntro();
    await bmsg(tr.name + ' veulent se battre ! C\'est un COMBAT DOUBLE !'); await GFX.trainerOut();
    await bmsg(tr.name + ' envoient ' + SP[foeTeam[0].id][0].toUpperCase() + ' et ' + SP[foeTeam[1].id][0].toUpperCase() + ' !');
    await foeOutD(0, 0); await foeOutD(1, 1);
    var mine = []; S.party.forEach(function (m, i) { if (m.hp > 0 && mine.length < 2) mine.push(i); });
    await sendOutD(0, mine[0]); await sendOutD(1, mine[1]);
    if (GFX.weather) GFX.weather('');
    var order = BB.Ps.concat(BB.Fs).filter(alive).sort(function (x, y) { return effStat(y, 'spe') - effStat(x, 'spe'); });
    for (var b of order) await enterFx(b);
    var guard = 0;
    while (!BB.over && guard++ < 400) { await turn(); if (!aliveF().length) BB.over = 'win'; else if (!aliveP().length) BB.over = 'lose'; }
    var res = BB.over || 'win';
    UI.remove(hd); run.hud = null;
    if (res === 'win') { SND.music('victory'); try { await GFX.trainerBack(tr.look, tr.look2); } catch (e) { } await UI.say(tr.name + ' ont perdu !'); if (tr.win) await UI.say(tr.win, { who: tr.name }); S.money += tr.money; await UI.say('Tu gagnes ' + tr.money + ' P !'); }
    if (res === 'lose') { await UI.say('Tu n\'as plus de monstro en forme…'); var lost = Math.floor(S.money / 2); S.money -= lost; await UI.say('Tu perds ' + lost + ' P… et tout devient noir.'); }
    for (var k = 0; k < BB.evo.length; k++) { var m = S.party[BB.evo[k]]; var to = evoOf(m); if (to && m.hp > 0) await evolve(m, to); }
    BB = null; GFX.setMode('world');
    return res;
  }
  window.runDouble = async function (o) {
    var okP = S.party.filter(function (m) { return m.hp > 0; }).length >= 2, okF = o.trainer.team.length >= 2;
    if (!okP || !okF) { o.trainer.name = o.trainer.name; return runBattle(o); } // un seul monstro en forme : combat simple
    try { return await run(o); }
    catch (e) { console.warn('combat double', e); try { if (run.hud) UI.remove(run.hud); } catch (e2) { } BB = null; try { GFX.setMode('world'); } catch (e3) { } return 'win'; }
  };
  // dresseurs en duo : posés au bord du chemin (et leur partenaire juste à côté)
  var DUOS = [
    ['route2', 'kid', 'kid2', 'Jumeaux Léo et Léa', [[10, 11], [15, 11]], 'On est jumeaux ! On attaque toujours à deux !', 'Même à deux… tu es trop fort !'],
    ['route4', 'swim', 'lass', 'Sœurs Lina et Nina', [[25, 34], [61, 34], [18, 35]], 'Un combat double sur la plage, ça te dit ?', 'On retourne faire des châteaux de sable…'],
    ['route5', 'girl', 'hiker', 'Explorateurs Ana et Toño', [[79, 38], [84, 38], [49, 39]], 'Deux explorateurs valent mieux qu\'un !', 'Bon… on cherchera le trésor demain.'],
    ['route6', 'old', 'kid', 'Mariachi Pepe et son fils', [[83, 42], [62, 42], [41, 43]], '♪ Un, deux, trois… à deux voix ! ♪', '♪ On chante faux, mais on perd juste ! ♪'],
    ['route7', 'girl', 'kid2', 'Skieurs Inès et Iker', [[46, 46], [77, 46], [27, 47]], 'On descend la piste à deux et on te double !', 'Chute dans la poudreuse…'],
    ['route8', 'hiker', 'old', 'Nomades Sana et Zaid', [[81, 50], [63, 50], [85, 51]], 'Le désert se traverse à deux. Les combats aussi.', 'Le vent a tourné…']
  ];
  function placeDuos() {
    DUOS.forEach(function (d, n) { var mp = MAPS[d[0]]; if (!mp || mp.npcs && mp.npcs.some(function (q) { return q.id === 'duo' + n; })) return;
      var rows = mp.rows, H = rows.length, W = rows[0].length, used = {}; (mp.npcs || []).forEach(function (q) { used[q.x + ',' + q.y] = 1; });
      function walk(x, y) { var t = rows[y] && rows[y][x]; return t === '.' || t === '_' || t === 'n' || t === 's'; }
      var best = null;
      for (var y = 2; y < H - 3 && !best; y++) for (var x = Math.floor(W * .35); x < W - 3 && !best; x++) {
        if (walk(x, y) && walk(x + 1, y) && !used[x + ',' + y] && !used[(x + 1) + ',' + y] && !used[x + ',' + (y + 1)] && (rows[y + 1][x] === '=' || rows[y + 2] && rows[y + 2][x] === '=' && walk(x, y + 1))) best = [x, y]; }
      if (!best) return;
      mp.npcs = (mp.npcs || []).concat([
        { id: 'duo' + n, x: best[0], y: best[1], dir: 0, look: d[1], trainer: { name: d[3], team: d[4], money: 90 * d[4][0][1], sight: 4, dbl: 1 }, text: d[5], win: d[6] },
        { id: 'duo' + n + 'b', x: best[0] + 1, y: best[1], dir: 0, look: d[2], talk: 'duoP', of: 'duo' + n }
      ]); });
  }
  TALK.duoP = async function (n) { await UI.say(S.beat[MAP.id + n.def.of] ? 'Bien joué ! On s\'entraînera encore à deux.' : 'On se bat toujours à deux ! Parle à mon partenaire.'); };
  placeDuos();
  var tb0 = trainerBattle;
  trainerBattle = async function (n) {
    var d = n.def, tr = d.trainer; if (!tr || !tr.dbl) return tb0(n); if (!S.party.some(function (q) { return q.hp > 0; })) return tb0(n);
    if (d.text) await UI.say(d.text, { who: tr.name });
    var team = tr.team.map(function (e) { return newMon(e[0], e[1], { nat: 0 }); });
    var mt = NPC[d.id + 'b'], look2 = mt && mt.def ? mt.def.look : null;
    var r = await runDouble({ trainer: { name: tr.name, look: d.look, look2: look2, team: team, money: tr.money, win: d.win }, bg: MAP.battleBg || 'route' });
    if (r === 'win') { S.beat[MAP.id + d.id] = 1; if (d.after) await UI.say(d.after, { who: tr.name }); }
    await afterBattle(r); return r;
  };
})();
