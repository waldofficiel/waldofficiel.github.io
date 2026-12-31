// petite Monstro-Ball bleue et blanche (icônes)
function miniBall(c, x, y, r, on) { c.save(); c.fillStyle = on ? '#2f7ff0' : '#606070'; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); c.fillStyle = on ? '#ffffff' : '#9090a0'; c.beginPath(); c.arc(x, y, r, 0, Math.PI); c.fill(); c.fillStyle = '#1a2a40'; c.fillRect(x - r, y - 1, r * 2, 2); c.beginPath(); c.arc(x, y, r * .38, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * .22, 0, 7); c.fill(); c.strokeStyle = '#1a2a40'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.restore(); }
// ===================== MONSTRO-MISTRO : COMBATS =====================
MOVES.lutte = ['Lutte', 'normal', 'P', 50, 100, 1, { recoil: .25 }];
var STN = { brn: ['BRÛ', '#f07030'], psn: ['PSN', '#a040c0'], par: ['PAR', '#e0c020'], slp: ['SOM', '#8080a0'], frz: ['GEL', '#60c0e0'] };
var BB = null; // combat en cours
function hudLayer() {
  return {
    draw: function (c, dt) {
      if (!BB) return;
      [['foe', BB.F], ['me', BB.P]].forEach(function (e) {
        var side = e[0], b = e[1]; if (!b || !b.shown) return; var m = b.m;
        var pre = b.dhp; b.dhp += (m.hp - b.dhp) * Math.min(1, dt * 6); if (Math.abs(m.hp - b.dhp) < .5) b.dhp = m.hp;
        if (Math.abs(b.dhp - pre) > .02) { b._snd = (b._snd || 0) - dt; if (b._snd <= 0) { b._snd = .07; try { SND.hpTick(b.dhp < pre ? -1 : 1, b.dhp / m.s[0]); } catch (e2) { } } } // bruit de la barre de PV qui baisse / remonte
        var bx = side === 'foe' ? -90 : 408, by = side === 'foe' ? 16 : 252, w = 326, h = side === 'foe' ? 78 : 104;
        UI.box(bx, by, w, h, 'light');
        UI.txt(monName(m).toUpperCase(), bx + 18, by + 14, '#2a1a3a', 15);
        if (m.sex) UI.txt(m.sex === 'm' ? '♂' : '♀', bx + 26 + monName(m).length * 15, by + 12, m.sex === 'm' ? '#3070e0' : '#e04080', 16);
        UI.txt('Nv' + m.lvl, bx + w - 18, by + 14, '#2a1a3a', 14, 'right');
        if (isCont(m.id)) { c.fillStyle = '#2a0838'; UI.rr(bx + w - 132, by - 10, 120, 18, 6); c.fill(); c.strokeStyle = '#b0ff40'; c.lineWidth = 2; c.stroke(); UI.txt('☣ CONTAMINÉ', bx + w - 72, by - 7, '#b0ff40', 10, 'center'); }
        if (side === 'foe' && S.caught[m.id]) miniBall(c, bx + w - 100, by + 20, 7, 1);
        UI.txt('PV', bx + 18, by + 44, '#e0307a', 12);
        UI.hpBar(bx + 58, by + 46, w - 90, Math.max(0, b.dhp) / m.s[0]);
        if (m.st) { c.fillStyle = STN[m.st][1]; UI.rr(bx + 18, by + 58, 52, 16, 4); c.fill(); UI.txt(STN[m.st][0], bx + 44, by + 61, '#fff', 10, 'center'); }
        if (side === 'me') {
          UI.txt(Math.max(0, Math.round(b.dhp)) + ' / ' + m.s[0], bx + w - 18, by + 62, '#2a1a3a', 13, 'right');
          if (b.dexp === undefined || b.dexp > m.exp) b.dexp = m.exp; var e0 = expFor(m.id, m.lvl), e1 = expFor(m.id, m.lvl + 1), f = m.lvl >= 100 ? 0 : (b.dexp - e0) / (e1 - e0); f = Math.max(0, Math.min(1, f));
          c.fillStyle = '#3a2a4a'; c.fillRect(bx + 58, by + 86, w - 90, 6); var eg = c.createLinearGradient(bx + 58, 0, bx + w - 32, 0); eg.addColorStop(0, '#40b8f8'); eg.addColorStop(1, '#a0f0ff'); c.fillStyle = eg; c.fillRect(bx + 58, by + 86, (w - 90) * f, 6);
          if (b.efill) { c.fillStyle = 'rgba(255,255,255,' + (.5 + .5 * Math.sin(Date.now() / 60)) * .7 + ')'; c.fillRect(bx + 58 + (w - 90) * f - 6, by + 84, 8, 10); }
          if (b.lvlF > 0) { b.lvlF -= dt; var a = Math.min(1, b.lvlF * 2); c.save(); c.globalAlpha = a; c.shadowColor = '#ffe060'; c.shadowBlur = 18; c.strokeStyle = '#ffe060'; c.lineWidth = 3; UI.rr(bx - 2, by - 2, w + 4, h + 4, 12); c.stroke(); c.restore(); var yy = by - 8 - (1.6 - b.lvlF) * 26; c.save(); c.globalAlpha = a; UI.txt('NIVEAU ' + m.lvl + ' !', bx + w / 2, yy, '#ffd040', 20, 'center'); c.restore(); }
          UI.txt('EXP', bx + 18, by + 82, '#4080c0', 10);
        }
      });
      if (BB.trainerParty) { var tp = BB.trainerParty; for (var i = 0; i < tp.length; i++) { miniBall(c, -74 + i * 22, 108, 7, tp[i].hp > 0); } }
    }
  };
}
function bmsg(s) { return UI.say(s, { auto: 1.3, fast: 1 }); }
function fighter(m, side) { return { m: m, stg: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0 }, side: side, dhp: m.hp, shown: false, flinch: false, prot: 0, slp: 0 }; }
function firstAlive(team, not) { for (var i = 0; i < team.length; i++) if (team[i].hp > 0 && i !== not) return i; return -1; }

async function runBattle(o) {
  var wild = !!o.wild, tr = o.trainer;
  var foeTeam = wild ? [o.wild] : tr.team;
  foeTeam.forEach(function (m) { S.seen[m.id] = 1; });
  BB = { F: fighter(foeTeam[0], 'foe'), P: null, wild: wild, tr: tr, part: {}, runs: 0, trainerParty: wild ? null : foeTeam, evo: [], over: null };
  var hud = UI.push(hudLayer());
  if (window.BMUS) SND.music(BMUS(o, wild, foeTeam, tr)); else SND.music(o.music || (wild ? (isLegend(foeTeam[0].id) || foeTeam[0].id === 103 ? 'legend' : 'battle') : (tr.boss ? (/Dylan/.test(tr.name) ? 'rival' : 'boss') : 'battle')));
  var LG = wild && (isLegend(foeTeam[0].id) || foeTeam[0].id === 103);
  await transition(LG ? 'legend' : wild ? 'wild' : 'trainer');
  if (LG) await legendReveal(foeTeam[0].id);
  GFX.battleSetup(o.bg || 'route');
  GFX.setMon('foe', foeTeam[0].id, foeTeam[0].shiny);
  if (!wild) { GFX.hideMon('foe'); GFX.setTrainer(tr.look, tr.look2); }
  if (wild) { try { await GFX.trainerWait(['hero'], 2500); } catch (e) { } GFX.wildIntro(); await GFX.arrive('foe'); SND.cry(foeTeam[0].id); BB.F.shown = true; GFX.monClose('foe'); await bmsg((isLegend(foeTeam[0].id) ? 'Le légendaire ' : 'Un ') + SP[foeTeam[0].id][0].toUpperCase() + (isLegend(foeTeam[0].id) ? ' attaque !' : ' sauvage apparaît !')); if (isCont(foeTeam[0].id)) await bmsg('☣ C\'est la FORME CONTAMINÉE de ' + SP[foeTeam[0].id][0].toUpperCase() + ', fabriquée par les Brouilleurs !'); if (foeTeam[0].shiny) await bmsg('Il brille de mille feux ! ✨'); GFX.shotOff(); }
  else {
    await GFX.trainerIntro(tr, !!tr.boss); var tb = UI.push(teamBars(foeTeam.length, S.party.length)); await bmsg(tr.name + ' veut se battre !'); UI.remove(tb); await GFX.stageEnd();
    await GFX.trainerShow(); await bmsg(tr.name + ' envoie ' + SP[foeTeam[0].id][0].toUpperCase() + ' !'); await GFX.trainerOut();
    BB.F.shown = true; GFX.setMon('foe', foeTeam[0].id, foeTeam[0].shiny); GFX.monClose('foe'); await GFX.enter('foe'); SND.cry(foeTeam[0].id); await GFX.tw(.9, function () { }); GFX.shotOff(); }
  var pi = firstAlive(S.party);
  BB.first = 1; await sendOut(pi);
  if (GFX.weather) GFX.weather('');
  var sp1 = effStat(BB.P, 'spe') >= effStat(BB.F, 'spe'); await XB.onEnter(sp1 ? BB.P : BB.F); await XB.onEnter(sp1 ? BB.F : BB.P);
  var res;
  while (!(res = BB.over)) {
    var act = await chooseAction();
    if (!act) continue;
    await doTurn(act);
  }
  UI.remove(hud);
  // fin du combat
  if (res === 'win') {
    if (!wild) { SND.music('victory'); try { await GFX.trainerBack(tr.look, tr.look2); } catch (e) { } await UI.say(tr.name + ' a perdu !'); if (tr.win) await UI.say(tr.win, { who: tr.name }); S.money += tr.money; await UI.say('Tu gagnes ' + tr.money + ' P !'); }
  }
  if (res === 'lose') { await UI.say('Tu n\'as plus de monstro en forme…'); var lost = Math.floor(S.money / 2); S.money -= lost; await UI.say('Tu perds ' + lost + ' P… et tout devient noir.'); }
  // évolutions après le combat
  for (var k = 0; k < BB.evo.length; k++) { var m = S.party[BB.evo[k]]; var to = evoOf(m); if (to && m.hp > 0) await evolve(m, to); }
  var out = res; BB = null; GFX.setMode('world');
  return out;
}
// barres d'équipe (une balle par monstro) qui glissent pendant la présentation du dresseur
function teamBars(nf, nm) { var t = 0; function bar(c, y, n, right, k) { var w = 330 * k, x0 = right ? 747 - w : -107; c.fillStyle = 'rgba(20,10,30,.55)'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + w, y); c.lineTo(x0 + w + (right ? 0 : -14), y + 6); c.lineTo(x0, y + 6); c.fill();
    for (var i = 0; i < 6; i++) { var bx = right ? 747 - 30 - i * 30 : -77 + i * 30, sh = (right ? 747 - bx : bx + 107) < w; if (!sh) continue; var on = i < n; c.save(); c.translate(bx, y - 12); c.fillStyle = on ? '#2a7fff' : '#555'; c.beginPath(); c.arc(0, 0, 10, Math.PI, 0); c.fill(); c.fillStyle = on ? '#fff' : '#888'; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.moveTo(-10, 0); c.lineTo(10, 0); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 3.4, 0, 7); c.fill(); c.stroke(); c.restore(); } }
  return { draw: function (c, dt) { t += dt; var k = Math.min(1, t * 2.2); bar(c, 52, nf, false, k); bar(c, 330, nm, true, k); } }; }
function transition(kind) { // 3 styles : sauvage (flashs + bandes), dresseur (spirale + éclats), légendaire (fissures + éclairs)
  kind = kind || 'wild'; var dur = kind === 'legend' ? 1.9 : kind === 'trainer' ? 1.15 : 1.05;
  if (kind !== 'legend') SND.whoosh();
  return new Promise(function (res) { var t = 0, hit = 0, cr = []; for (var i = 0; i < 9; i++) { var pts = [[320, 240]], a = i / 9 * 6.283 + Math.random() * .4, x = 320, y = 240; for (var j = 0; j < 9; j++) { a += (Math.random() - .5) * .9; x += Math.cos(a) * 60; y += Math.sin(a) * 60; pts.push([x, y]); } cr.push(pts); }
    var L = UI.push({ draw: function (c, dt) { t += dt; var i;
      if (kind === 'wild') {
        if (t < .45) { c.fillStyle = 'rgba(255,255,255,' + (Math.sin(t * 21) > 0 ? .85 : 0) + ')'; c.fillRect(-107, 0, 854, 480); }
        else { var k = Math.min(1, (t - .45) / .5); for (i = 0; i < 12; i++) { var y = i * 40, dir = i % 2 ? 1 : -1, w = 854 * k; c.fillStyle = i % 3 === 0 ? '#ff4fa8' : '#12061e'; c.fillRect(dir > 0 ? -107 : 747 - w, y, w, 40); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(dir > 0 ? -107 + w - 6 : 747 - w, y, 6, 40); } }
      } else if (kind === 'trainer') {
        var r = Math.max(0, t - .1) * 820; c.save(); c.translate(320, 240); c.rotate(t * 4);
        for (i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#12061e' : (i % 4 ? '#a050ff' : '#ff4fa8'); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i / 16 * 6.283, (i + .55) / 16 * 6.283); c.fill(); }
        c.restore(); if (t > .8) { c.fillStyle = 'rgba(18,6,30,' + Math.min(1, (t - .8) * 4) + ')'; c.fillRect(-107, 0, 854, 480); }
        c.save(); c.globalAlpha = Math.max(0, 1 - t * 1.4); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(320, 240, t * 520, 0, 7); c.stroke(); c.restore();
      } else {
        c.fillStyle = 'rgba(5,1,10,' + Math.min(.92, t * 1.5) + ')'; c.fillRect(-107, 0, 854, 480);
        var n = Math.min(9, Math.floor(t * 9)); c.save(); c.shadowColor = '#c070ff'; c.shadowBlur = 16; c.strokeStyle = '#efe0ff'; c.lineWidth = 3;
        for (i = 0; i < n; i++) { var p = cr[i], m = Math.min(p.length, Math.floor((t * 9 - i) * 6) + 2); c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var j = 1; j < m; j++) c.lineTo(p[j][0], p[j][1]); c.stroke(); }
        c.restore(); if (t > .35 && !hit) { hit = 1; SND.thunder(); }
        if (t > 1.2 && t < 1.4) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-107, 0, 854, 480); if (hit === 1) { hit = 2; SND.slam(); } }
        if (t > 1.4) { c.fillStyle = '#05010a'; c.fillRect(-107, 0, 854, 480); }
      }
      if (t > dur) { UI.remove(L); res(); } } }); }); }
// rencontre d'un légendaire : sa silhouette, ses yeux, puis son nom (suspense)
function legendReveal(id) { var t = 0, done = 0, s = typeof silh === 'function' ? silh(id, '#ff3050') : null, im = GFX.monPic(id);
  SND.beat(); setTimeout(function () { SND.beat(); }, 650); setTimeout(function () { SND.thunder(); }, 1400);
  return new Promise(function (res) { var L = UI.push({ draw: function (c, dt) { t += dt;
    c.fillStyle = '#05010a'; c.fillRect(-107, 0, 854, 480); var sh = t > 1.4 && t < 2 ? (Math.random() - .5) * 14 : 0;
    var g = c.createRadialGradient(320, 250, 10, 320, 250, 330); g.addColorStop(0, 'rgba(150,40,200,' + Math.min(.55, t * .3) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-107, 0, 854, 480);
    var sc = .7 + Math.min(1, t / 1.4) * .5, sz = 300 * sc; c.save(); c.translate(sh, sh * .6);
    if (t < 1.4) { c.globalAlpha = Math.min(1, t * 1.2); if (s) UI.img(s, 320 - sz / 2, 250 - sz / 2, sz, sz, true); }
    else { if (t < 1.55) { c.fillStyle = '#fff'; c.fillRect(-107, 0, 854, 480); } UI.img(t < 2.1 && s ? s : im, 320 - sz / 2, 250 - sz / 2, sz, sz, true); }
    c.restore();
    if (t > 2) { var k = Math.min(1, (t - 2) * 3), y = 405; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(-107, y - 34, 854 * k, 62); c.fillStyle = '#ff4fa8'; c.fillRect(-107, y - 34, 854 * k, 4); c.fillRect(-107, y + 24, 854 * k, 4);
      c.save(); c.globalAlpha = k; c.font = 'bold 13px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffd040'; c.fillText(id === 60 ? '— ULTRA-LÉGENDAIRE —' : '— LÉGENDAIRE —', 320, y - 14); c.font = 'bold 30px sans-serif'; c.lineWidth = 6; c.strokeStyle = '#2a0838'; c.strokeText(SP[id][0].toUpperCase(), 320, y + 16); c.fillStyle = '#fff'; c.fillText(SP[id][0].toUpperCase(), 320, y + 16); c.restore(); }
    if (t > 3.6 && !done) { done = 1; UI.remove(L); res(); } }, key: function (b) { if ((b === 'a' || b === 'start') && t > 1 && !done) { done = 1; UI.remove(L); res(); } } }); }); }
async function sendOut(i) {
  var m = S.party[i]; BB.P = fighter(m, 'me'); BB.P.idx = i; BB.part[i] = 1;
  await bmsg('Vas-y, ' + monName(m).toUpperCase() + ' !');
  if (BB.first && GFX.playerThrow) { BB.first = 0; try { await GFX.playerThrow(); } catch (e) { } }
  GFX.setMon('me', m.id, m.shiny); BB.P.shown = true; SND.ball(); await GFX.enter('me'); SND.cry(m.id);
  if (BB.F && BB.F.shown) await XB.onEnter(BB.P);
}
// ------------------------------------------------ choix du joueur
function cmdMenu() {
  return new Promise(function (res) {
    var i = 0, opts = ['COMBAT', 'SAC', 'ÉQUIPE', 'FUITE'];
    var L = UI.push({ draw: function (c) {
      UI.box(-95, 366, 520, 104, 'dark'); UI.txt('Que doit faire', -70, 390, '#fff', 16); UI.txt(monName(BB.P.m).toUpperCase() + ' ?', -70, 422, '#ffd0f0', 16);
      UI.box(430, 366, 305, 104, 'light');
      opts.forEach(function (s, k) { UI.txt(s, 470 + (k % 2) * 136, 392 + (k >> 1) * 38, k === 3 && !BB.wild ? '#a090a8' : '#2a1a3a', 15); });
      UI.arrow(450 + (i % 2) * 136, 392 + (i >> 1) * 38, '#e0307a');
    }, key: function (b) {
      if (b === 'left' || b === 'right') { i ^= 1; SND.tick(); } else if (b === 'up' || b === 'down') { i ^= 2; SND.tick(); }
      else if (b === 'a') { UI.remove(L); SND.blip(); res(i); }
    } });
  });
}
function moveMenu() {
  return new Promise(function (res) {
    var mm = BB.P.m, mv = mm.moves, i = (mm._lm >= 0 && mm._lm < mv.length) ? mm._lm : 0; // le curseur reste sur la dernière attaque
    var L = UI.push({ draw: function (c) {
      UI.box(-95, 366, 620, 104, 'light');
      mv.forEach(function (o, k) { var M = MOVES[o.m]; UI.txt(M[0], -60 + (k % 2) * 300, 392 + (k >> 1) * 38, o.pp ? '#2a1a3a' : '#a08090', M[0].length > 15 ? 11 : 13); });
      UI.arrow(-80 + (i % 2) * 300, 391 + (i >> 1) * 38, '#e0307a');
      UI.box(530, 366, 205, 104, 'dark'); var M = MOVES[mv[i].m];
      UI.txt('PP ' + mv[i].pp + '/' + M[5], 550, 386, mv[i].pp ? '#fff' : '#f06060', 14);
      UI.typeTag(M[1], 550, 414, 100);
      UI.txt(M[2] === 'P' ? 'PHY' : M[2] === 'S' ? 'SPÉ' : 'STA', 662, 418, '#c0a0e0', 11);
      var eff = M[2] === 'X' ? 1 : typeMul(M[1], SP[BB.F.m.id][1]);
      UI.txt(M[3] ? 'Puiss. ' + M[3] : 'Statut', 550, 444, '#ffd0f0', 11);
      if (eff !== 1) UI.txt(eff > 1 ? 'SUPER !' : eff === 0 ? 'NUL' : 'BOF', 720, 444, eff > 1 ? '#60ff80' : '#ff8080', 11, 'right');
    }, key: function (b) {
      if (b === 'left' || b === 'right') { if ((i ^ 1) < mv.length) i ^= 1; SND.tick(); } else if (b === 'up' || b === 'down') { if ((i ^ 2) < mv.length) i ^= 2; SND.tick(); }
      else if (b === 'a') { mm._lm = i; UI.remove(L); SND.select(); res(i); } else if (b === 'b') { UI.remove(L); SND.back(); res(-1); }
    } });
  });
}
async function chooseAction() {
  var c = await cmdMenu();
  if (c === 0) {
    if (!BB.P.m.moves.some(function (o) { return o.pp > 0; })) { await bmsg(monName(BB.P.m) + ' n\'a plus d\'attaques !'); return { t: 'move', i: -1 }; }
    var i = await moveMenu(); if (i < 0) return null;
    if (!BB.P.m.moves[i].pp) { await bmsg('Plus de PP pour cette attaque !'); return null; }
    return { t: 'move', i: i };
  }
  if (c === 1) { var r = await bagScreen({ battle: 1 }); if (!r) return null; return { t: 'item', it: r.it, target: r.target }; }
  if (c === 2) { var p = await partyScreen({ battle: 1 }); if (p < 0 || p === BB.P.idx) return null; return { t: 'switch', i: p }; }
  if (c === 3) { if (!BB.wild) { await bmsg('Impossible de fuir un combat de dresseur !'); return null; } return { t: 'run' }; }
}
// ------------------------------------------------ IA
function aiMove(F, P) {
  var mv = F.m.moves.filter(function (o) { return o.pp > 0; }); if (!mv.length) return 'lutte';
  if (BB.wild && !isLegend(F.m.id)) return mv[ri(0, mv.length - 1)].m;
  var best = null, bs = -1;
  mv.forEach(function (o) {
    var M = MOVES[o.m], sc;
    if (M[2] === 'X') { var e = M[6] || {}; sc = (e.st && !P.m.st ? 45 : 0) + (e.self ? 25 : 0) + (e.foe ? 18 : 0) + (e.heal && F.m.hp < F.m.s[0] * .45 ? 90 : 0) + (e.rest && F.m.hp < F.m.s[0] * .35 ? 80 : 0); sc *= R() * .8 + .4; }
    else { var d = calcDamage(F, P, o.m, { noRand: 1 }); sc = d.dmg * (Math.min(100, M[4]) / 100); if (d.dmg >= P.m.hp) sc += 200; sc *= .85 + R() * .3; }
    if (sc > bs) { bs = sc; best = o.m; }
  });
  return best;
}
// ------------------------------------------------ tour
async function doTurn(act) {
  var P = BB.P, F = BB.F, fm = aiMove(F, P);
  P.flinch = F.flinch = false; P.prot = F.prot = 0;
  if (act.t === 'run') {
    BB.runs++; var f = Math.floor(effStat(P, 'spe') * 128 / Math.max(1, effStat(F, 'spe'))) + 30 * BB.runs;
    if (isLegend(F.m.id) && F.m.id !== 0) f = 0;
    if (f > 255 || ri(0, 255) < f) { SND.back(); await bmsg('Tu prends la fuite !'); BB.over = 'run'; return; }
    await bmsg('Impossible de fuir !');
    await useMove(F, P, fm); await endTurn(); return;
  }
  if (act.t === 'switch') { await bmsg(monName(P.m) + ', reviens !'); await GFX.faint('me'); await sendOut(act.i); await useMove(F, BB.P, fm); await endTurn(); return; }
  if (act.t === 'item') { var r = await useItemBattle(act.it, act.target); if (BB.over) return; await useMove(F, BB.P, fm); await endTurn(); return; }
  var pm = act.i < 0 ? 'lutte' : P.m.moves[act.i].m;
  var pp = (MOVES[pm][6] || {}).prio || 0, fp = (MOVES[fm][6] || {}).prio || 0;
  var first = pp !== fp ? pp > fp : (effStat(P, 'spe') !== effStat(F, 'spe') ? effStat(P, 'spe') > effStat(F, 'spe') : R() < .5);
  var a = first ? [P, F, pm, fm] : [F, P, fm, pm];
  if (act.i >= 0) P.m.moves[act.i].pp--;
  await useMove(a[0], a[1], a[2], true);
  if (BB.over || await checkFaint()) return;
  if (a[1].m.hp > 0 && a[0].m.hp > 0) { await useMove(a[1], a[0], a[3], false); if (BB.over || await checkFaint()) return; }
  await endTurn();
}
function nm(b) { return (b.side === 'foe' ? (BB.wild ? SP[b.m.id][0].toUpperCase() + (isLegend(b.m.id) ? '' : ' sauvage') : SP[b.m.id][0].toUpperCase() + ' ennemi') : monName(b.m).toUpperCase()); }
async function useMove(A, D, mv, first) {
  if (A.m.hp <= 0) return;
  var M = MOVES[mv], e = M[6] || {};
  if (A.side === 'foe' && mv !== 'lutte') { var o = A.m.moves.find(function (x) { return x.m === mv; }); if (o && o.pp > 0) o.pp--; }
  // statuts qui bloquent
  if (A.m.st === 'slp') { A.slp--; if (A.slp <= 0) { A.m.st = null; await bmsg(nm(A) + ' se réveille !'); } else { await bmsg(nm(A) + ' dort profondément…'); return; } }
  if (A.m.st === 'frz') { if (R() < .2 || M[1] === 'feu') { A.m.st = null; await bmsg(nm(A) + ' n\'est plus gelé !'); } else { await bmsg(nm(A) + ' est gelé !'); return; } }
  if (A.flinch) { await bmsg(nm(A) + ' a la trouille et n\'attaque pas !'); return; }
  if (A.m.st === 'par' && R() < .25) { await bmsg(nm(A) + ' est paralysé ! Il ne peut pas bouger !'); return; }
  await bmsg(nm(A) + ' utilise ' + M[0].toUpperCase() + ' !');
  if (e.splash) { await GFX.attack(A.side, mv); await bmsg('Mais rien ne se passe ! ' + nm(A) + ' saute… et retombe à plat.'); return; }
  if (e.protect) { A.prot = 1; await GFX.attack(A.side, mv); await bmsg(nm(A) + ' se protège !'); return; }
  if (D.prot && M[2] !== 'X' || D.prot && e.foe) { await bmsg(nm(D) + ' s\'est protégé !'); return; }
  var acc = M[4] >= 999 || XB.sureHit(A, mv, M) ? 999 : M[4] * accStg(A.stg.acc);
  if (acc < 999 && R() * 100 >= acc) { await bmsg('Mais l\'attaque rate !'); return; }
  if (M[2] === 'X') {
    await GFX.attack(A.side, mv);
    if (e.heal) { if (A.m.hp >= A.m.s[0]) { await bmsg('Mais ses PV sont déjà au max !'); return; } A.m.hp = Math.min(A.m.s[0], A.m.hp + Math.floor(A.m.s[0] * e.heal)); SND.heal(); await GFX.heal(A.side); await bmsg(nm(A) + ' récupère des PV !'); return; }
    if (e.wx) { await XB.setWx(e.wx, 5, 1); return; }
    if (e.rest) { A.m.hp = A.m.s[0]; A.m.st = 'slp'; A.slp = 3; SND.heal(); await bmsg(nm(A) + ' fait une sieste et récupère tous ses PV !'); return; }
    if (e.st) { await applySt(D, e.st, true); }
    if (e.self) await stages(A, e.self);
    if (e.foe) await stages(D, e.foe);
    return;
  }
  var hits = e.multi ? ri(e.multi[0], e.multi[1]) : 1, total = 0, n = 0, last;
  for (var h = 0; h < hits && D.m.hp > 0; h++) {
    var r = calcDamage(A, D, mv); last = r;
    if (r.absorb) { await GFX.attack(A.side, mv); await XB.absorb(A, D, r.absorb); return; }
    if (r.eff === 0) { await bmsg('Ça n\'affecte pas ' + nm(D) + '…'); return; }
    BB.hitN = h; await GFX.attack(A.side, mv); BB.hitN = 0; SND.impact(mv, r.eff);
    var sv = XB.survive(D, r.dmg); if (sv) r.dmg = D.m.hp - 1;
    var dd = Math.min(D.m.hp, r.dmg); D.m.hp -= dd; total += dd; n++;
    await waitHP(D);
    if (sv === 'ab') { await XB.popAb(D); await bmsg(nm(D) + ' tient bon !'); } else if (sv === 'it') { D.m.item = null; await bmsg(nm(D) + ' tient bon grâce à sa Ceinture Force !'); }
    if (r.crit) await bmsg(e.acrit && mv.indexOf('dent') >= 0 ? 'UNE SEULE DENT… et c\'est un coup critique !' : 'Coup critique !');
  }
  if (hits > 1) await bmsg('Touché ' + n + ' fois !');
  if (last.eff > 1) await bmsg('C\'est super efficace !'); else if (last.eff < 1) await bmsg('Ce n\'est pas très efficace…');
  if (e.drain && total) { A.m.hp = Math.min(A.m.s[0], A.m.hp + Math.max(1, Math.floor(total * e.drain))); try { SND.drainHeal(); } catch (e3) { } try { GFX.heal(A.side); } catch (e4) { } await bmsg(nm(D) + ' a perdu de l\'énergie !'); }
  if (e.heal2 && total) { A.m.hp = Math.min(A.m.s[0], A.m.hp + Math.floor(A.m.s[0] * e.heal2)); await bmsg('Une lumière douce soigne ' + nm(A) + ' !'); }
  if (e.recoil && total) { A.m.hp = Math.max(0, A.m.hp - Math.max(1, Math.floor(total * e.recoil))); await waitHP(A); await bmsg(nm(A) + ' se blesse avec le contrecoup !'); }
  if (D.m.hp > 0) {
    if (e.st && R() * 100 < (e.ch || 100)) await applySt(D, e.st, false);
    if (e.flinch && first && R() * 100 < e.flinch) D.flinch = true;
    if (e.foe && R() * 100 < (e.ch || 100)) await stages(D, e.foe);
  }
  if (e.self && R() * 100 < (e.ch || 100) && A.m.hp > 0) await stages(A, e.self);
  await XB.afterHit(A, D, mv, M, total);
}
function waitHP(b) { return new Promise(function (res) { var t = 0; var iv = setInterval(function () { t += 40; if (Math.abs(b.dhp - b.m.hp) < 1 || t > 1500) { clearInterval(iv); res(); } }, 40); }); }
async function applySt(D, st, loud) {
  var ty = SP[D.m.id][1];
  var imm = (st === 'brn' && ty.indexOf('feu') >= 0) || (st === 'psn' && (ty.indexOf('poison') >= 0 || ty.indexOf('acier') >= 0)) || (st === 'par' && ty.indexOf('elec') >= 0) || (st === 'frz' && ty.indexOf('glace') >= 0);
  if (!imm && XB.stImmune(D, st)) { if (loud) { await XB.popAb(D); await bmsg(nm(D) + ' n\'est pas affecté !'); } return; }
  if (D.m.st || imm) { if (loud) await bmsg('Mais ça ne marche pas sur ' + nm(D) + ' !'); return; }
  D.m.st = st; if (st === 'slp') D.slp = ri(2, 4);
  await GFX.hitStatus(D.side, { brn: 0xff6020, psn: 0xc040ff, par: 0xffe040, slp: 0xa0a0ff, frz: 0x90e0ff }[st]);
  await bmsg(nm(D) + { brn: ' est brûlé !', psn: ' est empoisonné !', par: ' est paralysé ! Il aura du mal à attaquer.', slp: ' s\'endort !', frz: ' est gelé !' }[st]);
}
var STL = { atk: 'L\'Attaque', def: 'La Défense', spa: 'L\'Atq. Spé', spd: 'La Déf. Spé', spe: 'La Vitesse', acc: 'La Précision' };
async function stages(b, ch) {
  for (var k in ch) {
    var v = ch[k], o = b.stg[k], n = Math.max(-6, Math.min(6, o + v));
    if (n === o) { await bmsg(STL[k] + ' de ' + nm(b) + (v > 0 ? ' ne peut plus monter !' : ' ne peut plus baisser !')); continue; }
    b.stg[k] = n; await GFX.statFx(b.side, v > 0);
    await bmsg(STL[k] + ' de ' + nm(b) + (v > 1 ? ' monte beaucoup !' : v > 0 ? ' monte !' : v < -1 ? ' baisse beaucoup !' : ' baisse !'));
  }
}
async function endTurn() {
  for (var b of [BB.P, BB.F]) {
    if (!b || b.m.hp <= 0) continue;
    if (b.m.st === 'brn' || b.m.st === 'psn') { b.m.hp = Math.max(0, b.m.hp - Math.max(1, Math.floor(b.m.s[0] / (b.m.st === 'brn' ? 16 : 8)))); await GFX.hitStatus(b.side, b.m.st === 'brn' ? 0xff6020 : 0xc040ff); await waitHP(b); await bmsg(nm(b) + (b.m.st === 'brn' ? ' souffre de sa brûlure !' : ' souffre du poison !')); }
  }
  if (!await checkFaint() && !BB.over) { await XB.endTurn(); await checkFaint(); }
}
async function checkFaint() {
  var P = BB.P, F = BB.F, any = false;
  if (F.m.hp <= 0 && F.shown) {
    any = true; F.shown = false; SND.cry(F.m.id); await GFX.faint('foe'); await bmsg(nm(F) + ' est K.O. !');
    await giveExp(F.m);
    if (BB.over) return true;
    if (!BB.wild) {
      var ni = firstAlive(BB.tr.team);
      if (ni < 0) { BB.over = 'win'; return true; }
      var nmn = BB.tr.team[ni];
      await bmsg(BB.tr.name + ' va envoyer ' + SP[nmn.id][0].toUpperCase() + '.');
      if (firstAlive(S.party, BB.P.idx) >= 0 && BB.P.m.hp > 0 && S.opt.switchAsk !== 0) {
        if (await UI.yesno('Changer de monstro ?')) { var p = await partyScreen({ battle: 1 }); if (p >= 0 && p !== BB.P.idx) { await bmsg(monName(P.m) + ', reviens !'); await GFX.faint('me'); await sendOut(p); } }
      }
      BB.F = fighter(nmn, 'foe'); BB.part = {}; BB.part[BB.P.idx] = 1; S.seen[nmn.id] = 1;
      GFX.setMon('foe', nmn.id, nmn.shiny); BB.F.shown = true; await GFX.enter('foe'); SND.cry(nmn.id); await bmsg(BB.tr.name + ' envoie ' + SP[nmn.id][0].toUpperCase() + ' !'); await XB.onEnter(BB.F);
    } else { BB.over = 'win'; return true; }
  }
  if (BB.P.m.hp <= 0 && BB.P.shown) {
    any = true; BB.P.shown = false; SND.cry(BB.P.m.id); await GFX.faint('me'); await bmsg(monName(BB.P.m).toUpperCase() + ' est K.O. !'); delete BB.part[BB.P.idx];
    if (firstAlive(S.party) < 0) { BB.over = 'lose'; return true; }
    var pick = -1; while (pick < 0 || S.party[pick].hp <= 0) pick = await partyScreen({ battle: 1, forced: 1 });
    await sendOut(pick);
  }
  return any;
}
async function giveExp(foe) {
  var ids = Object.keys(BB.part).map(Number).filter(function (i) { return S.party[i] && S.party[i].hp > 0; });
  S.party.forEach(function (m, i) { if (m.hp > 0 && m.item === 'multiexp' && ids.indexOf(i) < 0) ids.push(i); });
  // partage d'EXP comme les jeux récents : ceux qui ont combattu gagnent tout, le reste de l'équipe en forme gagne la moitié
  giveExp.said = 0; var fought = ids.slice(); S.party.forEach(function (m, i) { if (m.hp > 0 && ids.indexOf(i) < 0) ids.push(i); });
  if (!ids.length) return;
  var base = Math.floor(baseExp(foe.id) * foe.lvl / 7 * (BB.wild ? 1 : 1.5) * 1.25);
  for (var i of ids) {
    var m = S.party[i], g = Math.max(1, Math.floor(fought.indexOf(i) >= 0 || S.party[i].item === 'multiexp' ? base : base / 2));
    if (m.lvl >= 100) continue;
    gainEV(m, foe.id);
    var act = BB.P && BB.P.m === m ? BB.P : null; if (act) act.dexp = m.exp;
    m.exp += g; if (fought.indexOf(i) >= 0 || m.item === 'multiexp') await bmsg(monName(m).toUpperCase() + ' gagne ' + g + ' points d\'EXP !'); else if (!giveExp.said) { giveExp.said = 1; await bmsg('Le reste de l\'équipe gagne aussi ' + g + ' points d\'EXP !'); }
    if (!act) { while (m.lvl < 100 && m.exp >= expFor(m.id, m.lvl + 1)) await levelUp(m, i); continue; }
    // la barre d'EXP se remplit petit à petit ; à chaque niveau : animation, puis elle repart de zéro
    while (true) { var cap = m.lvl < 100 ? expFor(m.id, m.lvl + 1) : m.exp, tgt = Math.min(m.exp, cap), from = act.dexp, e0 = expFor(m.id, m.lvl), span = Math.max(1, cap - e0), d = .35 + Math.min(1, (tgt - from) / span) * 1.1;
      act.efill = 1; var tk = 0; await GFX.tw(d, function (k) { act.dexp = from + (tgt - from) * (1 - Math.pow(1 - k, 2)); if (k - tk > .12) { tk = k; SND.tick && SND.tick(); } }); act.efill = 0; act.dexp = tgt;
      if (m.lvl < 100 && m.exp >= cap) { await levelUp(m, i); act.dexp = expFor(m.id, m.lvl); } else break; }
  }
}
async function levelUp(m, idx) {
  var old = m.s.slice(); m.lvl++; refresh(m); SND.level(); if (BB && BB.P && BB.P.m === m) { BB.P.lvlF = 1.6; if (GFX.levelFx) GFX.levelFx('me'); }
  await UI.say(monName(m).toUpperCase() + ' monte au niveau ' + m.lvl + ' !');
  var L = UI.push({ draw: function () { UI.box(485, 40, 250, 300, 'light'); STATN.forEach(function (n, k) { UI.txt(n, 503, 62 + k * 44, '#2a1a3a', 12); UI.txt(String(m.s[k]), 717, 62 + k * 44, '#2a1a3a', 13, 'right'); UI.txt('+' + (m.s[k] - old[k]), 717, 80 + k * 44, '#e0307a', 11, 'right'); }); } });
  await UI.say('Ses statistiques augmentent !');
  UI.remove(L);
  var nv = movesAt(m.id, m.lvl);
  for (var mv of nv) await learnMove(m, mv);
  if (evoOf(m) && BB && BB.evo.indexOf(idx) < 0) BB.evo.push(idx);
}

// ÉCRAN DE COMPARAISON quand un monstro veut une 5e attaque : les 4 attaques + la nouvelle, avec type, catégorie, puissance, précision, PP et effet
function moveInfo(mv) { var M = MOVES[mv] || [], e = M[6] || {}, L = [], SN = { atk: 'Attaque', def: 'Défense', spa: 'Atq. Spé.', spd: 'Déf. Spé.', spe: 'Vitesse', acc: 'Précision' }, ST = { brn: 'brûler', par: 'paralyser', psn: 'empoisonner', slp: 'endormir', frz: 'geler', tox: 'empoisonner gravement' };
  if (e.st) L.push((e.ch && e.ch < 100 ? e.ch + ' % de chance de ' : 'Peut ') + (ST[e.st] || e.st) + ' la cible.');
  function stg(o, who) { for (var k in o) if (SN[k]) L.push((o[k] > 0 ? 'Monte ' : 'Baisse ') + (who ? 'sa ' : 'la ') + SN[k] + (who ? '' : ' de la cible') + (Math.abs(o[k]) > 1 ? ' (beaucoup)' : '') + (e.ch && e.ch < 100 && !e.st ? ' (' + e.ch + ' %)' : '') + '.'); }
  if (e.foe) stg(e.foe, 0); if (e.self) stg(e.self, 1);
  if (e.flinch) L.push(e.flinch + ' % de chance d\'apeurer.'); if (e.crit) L.push('Taux de coup critique élevé.'); if (e.prio) L.push('Frappe en premier.');
  if (e.multi) L.push('Frappe ' + e.multi[0] + ' à ' + e.multi[1] + ' fois.'); if (e.drain) L.push('Rend la moitié des dégâts en PV.'); if (e.recoil) L.push('Blesse aussi le lanceur (' + Math.round(e.recoil * 100) + ' %).');
  if (e.heal) L.push(e.heal >= 9999 ? 'Soigne tous les PV.' : e.heal <= 1 ? 'Soigne la moitié des PV.' : 'Soigne des PV.');
  if (e.protect) L.push('Protège pendant ce tour.'); if (e.acrit) L.push('Coup critique garanti.');
  if (!L.length) L.push(M[2] === 'X' ? 'Attaque de statut.' : 'Attaque sans effet en plus.'); return L; }
function forgetScreen(m, newMv) {
  return new Promise(function (res) {
    var list = m.moves.map(function (o) { return o.m; }).concat([newMv]), i = 4, ty = (SP[m.id] || [0, []])[1] || [];
    var L = UI.push({ draw: function (c) {
      UI.box(-100, 6, 840, 468, 'dark');
      UI.txt(monName(m).toUpperCase() + ' veut apprendre ' + MOVES[newMv][0].toUpperCase() + ' !', 320, 34, '#ffd0f0', 15, 'center');
      UI.txt('Choisis l\'attaque à OUBLIER (B = ne pas apprendre)', 320, 56, '#c0a0e0', 11, 'center');
      list.forEach(function (mv, k) { var M = MOVES[mv], y = 74 + k * 64 + (k === 4 ? 16 : 0), sel = k === i, x0 = -84, dk = sel ? '#2a1a3a' : '#ffffff', lb = sel ? '#806080' : '#a080c0';
        if (k === 4) UI.txt('NOUVELLE ATTAQUE', x0 + 4, y - 14, '#60ff90', 9);
        UI.box(x0, y, 420, 58, sel ? 'light' : 'dark');
        UI.txt(M[0], x0 + 14, y + 8, dk, 13); UI.typeTag(M[1], x0 + 14, y + 31, 80);
        UI.txt(M[2] === 'P' ? 'PHYSIQUE' : M[2] === 'S' ? 'SPÉCIALE' : 'STATUT', x0 + 102, y + 36, M[2] === 'P' ? '#ff8040' : M[2] === 'S' ? '#60a0ff' : '#c0c0c0', 10);
        UI.txt(String(M[3] || '—'), x0 + 310, y + 9, dk, 15, 'right'); UI.txt('PUISS.', x0 + 310, y + 36, lb, 9, 'right');
        UI.txt(M[4] ? M[4] + '%' : '—', x0 + 405, y + 9, dk, 15, 'right'); UI.txt('PRÉC.', x0 + 405, y + 36, lb, 9, 'right');
        if (sel) UI.arrow(x0 - 18, y + 20, '#e0307a'); });
      var M = MOVES[list[i]], px = 350; UI.box(px, 74, 385, 390, 'light');
      UI.txt(M[0].toUpperCase(), px + 192, 88, '#2a1a3a', M[0].length > 14 ? 12 : 15, 'center'); UI.typeTag(M[1], px + 20, 116, 110);
      UI.txt(M[2] === 'P' ? 'PHYSIQUE' : M[2] === 'S' ? 'SPÉCIALE' : 'STATUT', px + 145, 120, M[2] === 'P' ? '#d05010' : M[2] === 'S' ? '#2060d0' : '#606060', 12);
      [['PUISSANCE', M[3] || '—'], ['PRÉCISION', M[4] ? M[4] + ' %' : '—'], ['PP', M[5]]].forEach(function (r, k) { UI.txt(r[0], px + 20, 152 + k * 26, '#806080', 11); UI.txt(String(r[1]), px + 365, 150 + k * 26, '#2a1a3a', 14, 'right'); });
      var y2 = 238; if (ty.indexOf(M[1]) >= 0 && M[2] !== 'X') { UI.txt('★ Même type que lui :', px + 20, y2, '#c06000', 10); UI.txt('  dégâts ×1,5', px + 20, y2 + 16, '#c06000', 10); y2 += 40; }
      moveInfo(list[i]).forEach(function (t) { UI.wrap(t, 27).forEach(function (ln, q) { UI.txt((q ? '  ' : '• ') + ln, px + 20, y2, '#3a2a4a', 11); y2 += 19; }); });
      if (i < 4) { var A = MOVES[newMv], dp = (A[3] || 0) - (M[3] || 0); UI.txt(A[3] && M[3] ? 'Nouvelle : ' + (dp > 0 ? '+' + dp : dp) + ' de puissance' : 'Rôle différent', px + 192, 436, dp > 0 ? '#109040' : dp < 0 ? '#c02040' : '#606060', 11, 'center'); }
    }, key: function (b) {
      if (b === 'up') { i = (i + 4) % 5; SND.tick(); } else if (b === 'down') { i = (i + 1) % 5; SND.tick(); }
      else if (b === 'a') { SND.select(); UI.remove(L); res(i); } else if (b === 'b') { SND.back(); UI.remove(L); res(-1); }
    } });
  });
}
async function learnMove(m, mv) {
  if (m.moves.some(function (o) { return o.m === mv; })) return;
  var N = MOVES[mv][0].toUpperCase(), who = monName(m).toUpperCase();
  if (m.moves.length < 4) { m.moves.push({ m: mv, pp: MOVES[mv][5] }); SND.level(); await UI.say(who + ' apprend ' + N + ' !'); return; }
  await UI.say(who + ' veut apprendre ' + N + '. Mais il connaît déjà 4 attaques.');
  var i = await forgetScreen(m, mv);
  if (i < 0 || i === 4) { await UI.say(who + ' n\'apprend pas ' + N + '.'); return; }
  var old = MOVES[m.moves[i].m][0]; m.moves[i] = { m: mv, pp: MOVES[mv][5] };
  await UI.say('1, 2, 3… Tadaa ! ' + who + ' oublie ' + old + ' et apprend ' + N + ' !');
}
async function evolve(m, to) {
  var from = m.id, t = 0, done = false, cancel = false;
  SND.music(''); SND.evo(); setTimeout(function () { SND.music('evolve'); }, 900);
  await UI.say('Quoi ? ' + monName(m).toUpperCase() + ' évolue !');
  var a = GFX.monPic(from), b = GFX.monPic(to), sa = typeof silh === 'function' ? silh(from, '#ffffff') : a, sb = typeof silh === 'function' ? silh(to, '#ffffff') : b, P = [], boom = 0;
  function wh(img) { var k = img.__w; if (k) return k; var cv = document.createElement('canvas'); cv.width = cv.height = img.width; var x = cv.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); return (img.__w = cv); }
  var wa = wh(a), wb = wh(b);
  await new Promise(function (res) {
    var L = UI.push({ draw: function (c, dt) {
      t += dt; c.fillStyle = '#0a0414'; c.fillRect(-107, 0, 854, 480); var i;
      var g = c.createRadialGradient(320, 200, 10, 320, 200, 300); g.addColorStop(0, 'rgba(255,120,220,' + Math.min(.6, t * .15) + ')'); g.addColorStop(1, 'rgba(10,4,20,0)'); c.fillStyle = g; c.fillRect(-107, 0, 854, 480);
      // colonnes de lumière qui montent
      for (i = 0; i < 7; i++) { var px = 320 + (i - 3) * 70 + Math.sin(t * 1.3 + i) * 14, al = Math.max(0, Math.sin(t * 2 + i * 1.7)) * Math.min(1, t * .4) * .35; var lg = c.createLinearGradient(0, 480, 0, 0); lg.addColorStop(0, 'rgba(255,140,230,' + al + ')'); lg.addColorStop(1, 'rgba(160,100,255,0)'); c.fillStyle = lg; c.fillRect(px - 14, 0, 28, 480); }
      // étincelles aspirées vers le monstro
      if (t < 4.4) for (i = 0; i < 3; i++) { var an = Math.random() * 6.283, rr = 260 + Math.random() * 80; P.push({ x: 320 + Math.cos(an) * rr, y: 200 + Math.sin(an) * rr, l: 1, c: Math.random() < .5 ? '#ff9ae0' : '#c8b0ff', in: 1 }); }
      if (t > 4.6 && !boom) { boom = 1; SND.slam(); for (i = 0; i < 90; i++) { var a2 = Math.random() * 6.283, v = 120 + Math.random() * 380; P.push({ x: 320, y: 200, vx: Math.cos(a2) * v, vy: Math.sin(a2) * v, l: 1.2, c: ['#fff', '#ffd040', '#ff4fa8', '#a070ff'][i % 4] }); } }
      c.save(); c.globalCompositeOperation = 'lighter';
      P = P.filter(function (p) { p.l -= dt * (p.in ? 1.1 : .9); if (p.in) { p.x += (320 - p.x) * dt * 2.4; p.y += (200 - p.y) * dt * 2.4; } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; } c.fillStyle = p.c; c.globalAlpha = Math.max(0, Math.min(1, p.l)); c.beginPath(); c.arc(p.x, p.y, p.in ? 2.4 : 3.2, 0, 7); c.fill(); return p.l > 0; });
      c.restore();
      // alternance de silhouettes blanches qui s'accélère et grossit
      var sp = 2 + t * t * 1.4, sw = Math.sin(t * sp) > 0, sz = 240 * (1 + Math.min(.12, t * .03));
      if (t < .6) UI.img(a, 320 - sz / 2, 200 - sz / 2, sz, sz, true);
      else if (t < 4.6) { var al2 = Math.min(1, (t - .6) * 2); UI.img(sw ? wb : wa, 320 - sz / 2, 200 - sz / 2, sz, sz, true); c.save(); c.globalAlpha = 1 - al2; UI.img(a, 320 - sz / 2, 200 - sz / 2, sz, sz, true); c.restore(); }
      else { var k = Math.min(1, (t - 4.6) * 1.4); UI.img(b, 200, 80, 240, 240, true); c.save(); c.globalAlpha = 1 - k; UI.img(wb, 200, 80, 240, 240, true); c.fillStyle = '#fff'; c.globalAlpha = Math.max(0, 1 - k * 2.5); c.fillRect(-107, 0, 854, 480); c.restore(); }
      if (t > 4.6) { c.save(); c.translate(320, 200); c.rotate(t * .5); c.globalCompositeOperation = 'lighter'; for (i = 0; i < 12; i++) { c.rotate(.5236); c.fillStyle = 'rgba(255,220,120,' + Math.max(0, .18 - (t - 4.6) * .06) + ')'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -360); c.lineTo(22, -360); c.fill(); } c.restore(); }
      if (t > 5.4 && !done) { done = true; UI.remove(L); res(); }
    }, key: function (b) { if (b === 'b' && t < 4) { cancel = true; UI.remove(L); res(); } } });
  });
  if (cancel) { SND.music(''); await UI.say('Hein ? ' + monName(m).toUpperCase() + ' n\'a pas évolué…'); return; }
  var t2 = 0, L2 = UI.push({ draw: function (c, dt) { t2 += dt; c.fillStyle = '#0a0414'; c.fillRect(-107, 0, 854, 480); var g = c.createRadialGradient(320, 200, 10, 320, 200, 260); g.addColorStop(0, 'rgba(255,120,220,.35)'); g.addColorStop(1, 'rgba(10,4,20,0)'); c.fillStyle = g; c.fillRect(-107, 0, 854, 480); for (var i = 0; i < 14; i++) { var a = i * .45 + t2 * .6; c.fillStyle = 'rgba(255,230,150,' + (.4 + .4 * Math.sin(t2 * 4 + i)) + ')'; c.fillRect(320 + Math.cos(a) * (150 + i * 4) - 2, 200 + Math.sin(a) * (110 + i * 3) - 2, 4, 4); } var bob = Math.sin(t2 * 2.4) * 3; UI.img(b, 200, 80 + bob, 240, 240, true); } });
  var oldName = monName(m).toUpperCase(); m.id = to; refresh(m); S.seen[to] = S.caught[to] = 1; SND.music('evodone'); SND.cry(to);
  await UI.say('Félicitations ! ' + oldName + ' a évolué en ' + SP[to][0].toUpperCase() + ' !');
  for (var mv of movesAt(to, m.lvl)) await learnMove(m, mv);
  UI.remove(L2);
}
// ------------------------------------------------ objets en combat
async function useItemBattle(it, target) {
  var I = ITEMS[it], e = I[3];
  if (e.ball) {
    if (!BB.wild) { await bmsg('Le dresseur bloque la balle ! On ne vole pas !'); return; }
    S.bag[it]--; await bmsg('Tu lances une ' + I[0].toUpperCase() + ' !'); SND.ball();
    var sh = catchCheck(BB.F.m, e.ball);
    await GFX.throwBall(sh, sh >= 4);
    if (sh >= 4) {
      SND.caught(); SND.music('catch'); var m = BB.F.m, newOne = !S.caught[m.id]; S.caught[m.id] = 1; m.st = null;
      await bmsg('Et hop ! ' + SP[m.id][0].toUpperCase() + ' est capturé !');
      if (newOne) { await bmsg('Les données de ' + SP[m.id][0].toUpperCase() + ' sont ajoutées au MONSTRODEX !'); await dexNew(m.id); }
      if (isLegend(m.id) || m.id === 103) S.flags['got' + m.id] = 1;
      await toBox(m, bmsg);
      GFX.ballHide(); BB.over = 'caught'; return;
    }
    await bmsg(['Oh non ! Il s\'est libéré !', 'Raah ! Presque !', 'Mince ! Il y était presque !', 'Arg ! Si près du but !'][sh] || 'Il s\'est libéré !');
    return;
  }
  S.bag[it]--;
  var m2 = S.party[target];
  await applyItem(it, m2, true);
}
async function applyItem(it, m, inBattle) {
  var e = ITEMS[it][3], who = monName(m).toUpperCase();
  if (e.heal) { var h = Math.min(e.heal, m.s[0] - m.hp); m.hp += h; SND.heal(); if (inBattle && BB.P.m === m) await GFX.heal('me'); await UI.say(who + ' récupère ' + h + ' PV.'); }
  else if (e.cure) { m.st = null; SND.heal(); await UI.say(who + ' est soigné !'); }
  else if (e.revive) { m.hp = Math.floor(m.s[0] * e.revive); m.st = null; SND.heal(); await UI.say(who + ' est ranimé !'); }
  else if (e.pp) { m.moves.forEach(function (o) { o.pp = MOVES[o.m][5]; }); SND.heal(); await UI.say('Les PP de ' + who + ' sont restaurés !'); }
}
function itemUsable(it, m) {
  var e = ITEMS[it][3];
  if (e.heal) return m.hp > 0 && m.hp < m.s[0];
  if (e.cure) return m.hp > 0 && !!m.st;
  if (e.revive) return m.hp <= 0;
  if (e.pp) return m.hp > 0;
  if (e.rare) return m.lvl < 100;
  if (e.stone) { var ev = SP[m.id][4]; return !!(ev && ev.stone && ev.stone[e.stone]); }
  if (e.tm) return canTM(m.id, e.tm) && !m.moves.some(function (o) { return o.m === e.tm; });
  return false;
}
