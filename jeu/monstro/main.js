// ===================== MONSTRO-MISTRO : JEU (monde, menus, histoire) =====================
var S = null;          // sauvegarde
var MAP = null;        // carte courante
var NPC = {};          // PNJ de la carte : id -> {def, x, y, dir, fr, mx, my, t}
var P = { x: 0, y: 0, dir: 0, fr: 0, moving: 0, fx: 0, fy: 0, tx: 0, ty: 0, k: 0, surf: false, busy: false };
var STATE = 'title', BUSY = 0, LASTT = 0, PLAYT = 0;
var SAVEK = 'monstro_mistro_v1';
function newSave(name) {
  return { name: name || 'WALD', map: 'maison', x: 5, y: 3, dir: 0, party: [], box: [], bag: { potion: 2 }, money: 3000, flags: {}, seen: {}, caught: {}, badges: 0, time: 0, heal: ['maison', 5, 3], beat: {}, steps: 0, repel: 0, opt: { switchAsk: 1, vol: .5 }, rival: 0 };
}
function saveGame() { try { S.time = PLAYT; localStorage.setItem(SAVEK, JSON.stringify(S)); return true; } catch (e) { return false; } }
function loadGame() { try { var d = localStorage.getItem(SAVEK); return d ? JSON.parse(d) : null; } catch (e) { return null; } }
function F(k) { return !!S.flags[k]; }
function setF(k) { S.flags[k] = 1; }
function give(it, n) { S.bag[it] = (S.bag[it] || 0) + (n || 1); }

// ------------------------------------------------------------ carte
var BLOCK = '#~FrKkXcHTBbPMwVSYLWRZJQ&%@!^Gu';
function tileAt(x, y) { if (x < 0 || y < 0 || x >= MAP.w || y >= MAP.h) return null; return MAP.rows[y][x]; }
function npcAt(x, y) { for (var k in NPC) { var n = NPC[k]; if (n.vis && !n.deco && n.x === x && n.y === y) return n; } return null; }
function blocked(x, y, forPlayer) {
  var t = tileAt(x, y); if (t === null) return true;
  if (t === 'D' || t === 'O' || t === 'U') return false;
  if (t === 'k' && F('cut_' + MAP.id + x + ',' + y)) return !!npcAt(x, y);
  if (t === 'K' && F('smash_' + MAP.id + x + ',' + y)) return !!npcAt(x, y);
  if (t === '~') return !(forPlayer && P.surf) || !!npcAt(x, y);
  if (forPlayer && P.surf) return true;
  if (BLOCK.indexOf(t) >= 0) return true;
  return !!npcAt(x, y);
}
function npcVisible(d) { if (F('fled_' + d.id)) return false; if (d.id === 'voyageur' && !(S.retour && S.retour[0] === 'ville2')) return false; if (d.id === 'vendeur' && S.retour && MAPS[S.retour[0]] && MAPS[S.retour[0]].hasShop) return false; if (d.hideIf && F(d.hideIf)) return false; if (d.showIf && !F(d.showIf)) return false; if (d.obj === 'ball' && F('item_' + MAP.id + d.id)) return false; if (d.after58 && !F('fin')) return false; return true; }
var SEAMX = null;
function enterMap(id, x, y, dir) {
  if (SEAMX) { var sx0 = SEAMX; SEAMX = null; if (crossMap(id, sx0.tx, sx0.ty, sx0.d)) return; }
  MAP = MAPS[id]; S.map = id; P.x = x; P.y = y; if (dir !== undefined) P.dir = dir; P.moving = 0; P.surf = tileAt(x, y) === '~';
  NPC = {};
  GFX.loadMap(MAP, S.flags);
  GFX.makeChar('hero', null, false, ART.LOOK.hero);
  npcSetup();
  SND.music(MAP.music || 'town');
  updateChars(0);
  GFX.follow(P.x, P.y, MAP.inside, MAP.h, MAP.w, 1, true);
  showName();
  for (var kk in NPC) { var nn = NPC[kk]; if (nn.vis && nn.def.legend) { GFX.mystic(true); break; } }
}
function prepNpcDef(d) { if (d.look && !d.look0 && !/^(c[1-4]|roi|champ\d|rocco|marine|braise|prof|rival|maman|mamie|aide|garde0|palSoin|taxi)$/.test(d.id)) { d.look0 = d.look; d.look = ART.lookFor(d.look, d.id, d.trainer && d.trainer.name); } }
function npcSetup() {
  (MAP.npcs || []).forEach(function (d) {
    prepNpcDef(d);
    var n = { def: d, x: d.x, y: d.y, dir: d.dir || 0, fr: 0, vis: npcVisible(d), t: R() * 3, mv: 0 };
    NPC[d.id] = n;
    if (d.mon) GFX.makeChar(d.id, null, d.mon);
    else if (d.obj === 'ball') GFX.makeChar(d.id, 'BALL', false);
    else if (d.obj === 'pc' || d.obj === 'note') { n.vis = false; }
    else GFX.makeChar(d.id, null, false, ART.LOOK[d.look] || ART.LOOK.kid);
  });
  if (MAP.balls && !F('starter')) MAP.balls.forEach(function (b, i) { var id = 'ball' + i; NPC[id] = { def: { id: id, obj: 'deco' }, x: b[0], y: b[1], dir: 0, fr: 0, vis: true, t: 0, mv: 0, deco: 1 }; GFX.makeChar(id, 'BALL', false); });
}
// PASSAGE SANS COUPURE entre deux cartes extérieures voisines : rien n'est reconstruit, le pas continue normalement (même animation, même vitesse)
function crossMap(id, tx, ty, d) {
  NPC = {};
  if (!GFX.switchTo(id)) return false;
  MAP = MAPS[id]; S.map = id;
  P.fx = tx - DX[d]; P.fy = ty - DY[d]; P.x = P.fx; P.y = P.fy; P.tx = tx; P.ty = ty; P.k = 0; P.moving = 1; P.dir = d; P.surf = tileAt(tx, ty) === '~';
  npcSetup();
  SND.music(MAP.music || 'town'); showName();
  for (var kk in NPC) { var nn = NPC[kk]; if (nn.vis && nn.def.legend) { GFX.mystic(true); break; } }
  return true;
}
var _ib = null;
function itemBallSheet() { if (_ib) return _ib; var c = ART.cv(64, 96), x = c.getContext('2d'); for (var d = 0; d < 4; d++) for (var f = 0; f < 4; f++) { var ox = f * 16, oy = d * 24; x.fillStyle = '#1a1020'; x.beginPath(); x.arc(ox + 8, oy + 18, 5.5, 0, 7); x.fill(); x.fillStyle = '#2f7ff0'; x.beginPath(); x.arc(ox + 8, oy + 18, 4.5, 3.14, 6.29); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ox + 8, oy + 18, 4.5, 0, 3.14); x.fill(); x.fillStyle = '#1a1020'; x.fillRect(ox + 3, oy + 17, 10, 1); } return (_ib = c); }
var NAMET = 0;
function showName() { NAMET = 2.2; }
function updateChars(dt) {
  var hx = P.moving ? P.fx + (P.tx - P.fx) * P.k : P.x, hy = P.moving ? P.fy + (P.ty - P.fy) * P.k : P.y;
  GFX.setChar('hero', hx, hy, P.dir, P.moving ? P.fr + 1 : 0, P.surf ? .05 : 0);
  for (var k in NPC) {
    var n = NPC[k];
    if (!n.vis || n.def.obj === 'pc' || n.def.obj === 'note') { GFX.hideChar(k); continue; }
    var nx = n.mv ? n.px + (n.x - n.px) * n.mk : n.x, ny = n.mv ? n.py + (n.y - n.py) * n.mk : n.y;
    GFX.setChar(k, nx, ny, n.dir, n.mv ? n.fr + 1 : 0, n.deco ? .72 : n.def.mon ? Math.sin(LASTT / 400) * .08 : 0);
  }
  GFX.follow(hx, hy, MAP.inside, MAP.h, MAP.w, dt);
}
// ------------------------------------------------------------ déplacement
var DX = [0, 0, -1, 1], DY = [1, -1, 0, 0];
var BTN2DIR = { down: 0, up: 1, left: 2, right: 3 };
function heldDir() { var O = UI.ord || []; for (var j = O.length - 1; j >= 0; j--) if (BTN2DIR[O[j]] !== undefined && UI.held[O[j]]) return BTN2DIR[O[j]]; var o = ['up', 'down', 'left', 'right']; for (var i = 0; i < 4; i++) if (UI.held[o[i]]) return BTN2DIR[o[i]]; return -1; }
var turnT = 0;
function worldUpdate(dt) {
  // PNJ qui se baladent
  for (var k in NPC) {
    var n = NPC[k];
    if (n.mv) { n.mk += dt * 3.2 * (n.spd || 1); n.fr += dt * 8 * (n.spd || 1); if (n.mk >= 1) { n.mv = 0; } continue; }
    if (n.def.walk && n.vis && !BUSY) { n.t -= dt; if (n.t <= 0) { n.t = 1.5 + R() * 3; var d = ri(0, 3); n.dir = d; var nx = n.x + DX[d], ny = n.y + DY[d]; if (Math.abs(nx - n.def.x) <= 2 && Math.abs(ny - n.def.y) <= 2 && !blocked(nx, ny) && !(nx === P.x && ny === P.y) && !(P.moving && nx === P.tx && ny === P.ty)) { n.px = n.x; n.py = n.y; n.x = nx; n.y = ny; n.mv = 1; n.mk = 0; } } }
  }
  if (P.moving) {
    var spd = P.surf ? 5 : (UI.held.b ? 7.5 : 4.2);
    P.k += dt * spd; P.fr += dt * spd * 2;
    if (P.k >= 1) { var over = P.k - 1, mb = S.map; P.moving = 0; P.x = P.tx; P.y = P.ty; P.k = 0; afterStep();
      // on enchaîne la case suivante dans la même image (plus d'arrêt d'une image entre deux cases = marche fluide)
      if (!P.moving && S.map === mb && !BUSY && !UI.layers().length) { var d2 = heldDir(); if (d2 >= 0) { P.dir = d2; turnT = -1; tryMove(d2); if (P.moving) P.k = Math.min(over, .4); } } }
    return;
  }
  if (BUSY || UI.layers().length) return;
  var d = heldDir();
  if (d < 0) { turnT = 0; return; }
  if (d !== P.dir && turnT === 0) { P.dir = d; turnT = .09; return; }
  if (turnT > 0) { turnT -= dt; if (turnT > 0) return; }
  P.dir = d; turnT = -1;
  tryMove(d);
}
var ZONES = [
  { map: 'bourg', n: 'garde0', t: function (x, y) { return y <= 1 && x >= 8 && x <= 13; } },       // pas de hautes herbes sans monstro
  { map: 'ville2', n: 'garde2', t: function (x, y) { return y <= 1 && x >= 9 && x <= 14; } },      // Mont Zébulon : Badge Vague
  { map: 'route2', n: 'rival2', t: function (x, y) { return x >= 37 && y >= 11 && y <= 14; } },    // combat du rival avant Lagune
  { map: 'grotte', n: 'vipere', come: 1, t: function (x, y) { return x >= 24; } },                            // Vipère avant les Terres
  { map: 'tour1', n: 'rival3', t: function (x, y) { return y <= 3; } },                              // le rival avant l'escalier
  { map: 'victoire', n: 'gardeVic', t: function (x, y) { return x >= 2; } }];                        // Route Victoire fermée
function tryMove(d) {
  var nx = P.x + DX[d], ny = P.y + DY[d];
  // bord de la carte -> carte voisine
  if (nx < 0 || ny < 0 || nx >= MAP.w || ny >= MAP.h) {
    var e = MAP.edge && MAP.edge[d === 1 ? 'n' : d === 0 ? 's' : d === 2 ? 'w' : 'e'];
    if (!e) { SND.bump(); return; }
    var T2 = MAPS[e.to], tx = nx, ty = ny;
    if (d === 1) { tx = nx + (e.dx || 0); ty = T2.h - 1; } else if (d === 0) { tx = nx + (e.dx || 0); ty = 0; } else if (d === 2) { tx = T2.w - 1; ty = ny + (e.dy || 0); } else { tx = 0; ty = ny + (e.dy || 0); }
    var t2 = T2.rows[ty] && T2.rows[ty][tx];
    if (!t2 || BLOCK.indexOf(t2) >= 0) { SND.bump(); return; }
    if (!MAP.inside && !T2.inside && GFX.switchTo && GFX.hasRec(e.to)) SEAMX = { tx: tx, ty: ty, d: d };
    enterMap(e.to, tx, ty, d); return;
  }
  // passages gardés : impossible de contourner un garde ou un combat obligatoire par une case libre à côté
  var zn = ZONES.find(function (z) { var n = NPC[z.n]; return z.map === MAP.id && n && n.vis && z.t(nx, ny); });
  if (zn) { var zz = NPC[zn.n]; SND.bump(); script(async function () { if (zn.come) await npcCome(zz); zz.dir = zz.x > P.x ? 2 : zz.x < P.x ? 3 : zz.y > P.y ? 1 : 0; P.dir = zz.x > P.x ? 3 : zz.x < P.x ? 2 : zz.y > P.y ? 0 : 1; return talk(zz); }); return; }
  var t = tileAt(nx, ny);
  if (P.surf && t !== '~' && !blocked(nx, ny)) { P.surf = false; }
  else if (blocked(nx, ny, true)) { SND.bump(); return; }
  P.fx = P.x; P.fy = P.y; P.tx = nx; P.ty = ny; P.k = 0; P.moving = 1;
}
function afterStep() {
  S.steps++; if (S.repel > 0) { S.repel--; if (S.repel === 0) script(async function () { await UI.say('L\'effet de la Repousse s\'est dissipé.'); }); }
  var t = tileAt(P.x, P.y);
  // portes et sorties
  if (t === 'D') { var b = (MAP.bld || []).find(function (q) { return P.x >= q.x && P.x < q.x + q.w && P.y >= q.y && P.y < q.y + q.h; }); if (b) { SND.door(); if (MAPS[b.to] && !MAPS[b.to].exitTo) S.retour = [MAP.id, P.x, P.y + 1]; fade(function () { enterMap(b.to, b.tx, b.ty, 1); onEnter(); }); return; } }
  if (t === 'O' && MAP.inside) { SND.door(); if (MAP.id === 'tour2' && MAP.downTo) { var dt2 = MAP.downTo; fade(function () { enterMap(dt2[0], dt2[1], dt2[2], 0); }); return; } var ex = MAP.exitTo || S.retour; fade(function () { enterMap(ex[0], ex[1], ex[2], 0); onEnter(); }); return; }
  if (t === 'U' && MAP.upTo && !(MAP.id === 'maisonV1b' && !F('starter'))) { SND.door(); var u = MAP.upTo; fade(function () { enterMap(u[0], u[1], u[2], 1); onEnter(); }); return; }
  var w = (MAP.warps || []).find(function (q) { return q.x === P.x && q.y === P.y; });
  if (w) { SND.door(); fade(function () { enterMap(w.to, w.tx, w.ty, P.dir); onEnter(); }); return; }
  // dresseurs qui te voient
  for (var k in NPC) { var n = NPC[k]; if (n.vis && n.def.trainer && !S.beat[MAP.id + n.def.id] && S.party.some(function (q) { return q.hp > 0; }) && sees(n)) { script(function (nn) { return function () { return trainerSpot(nn); }; }(n)); return; } }
  // rencontres
  var enc = MAP.enc || {}, list = null, rate = 0;
  if (t === ',' && !MAP.forestZone && enc.grass) { list = enc.grass; rate = .12; }
  else if (t === ',' && MAP.forestZone) { var z = MAP.forestZone; list = P.x >= z[0] && P.x <= z[2] && P.y >= z[1] && P.y <= z[3] ? enc.forest : enc.grass; rate = .12; }
  else if (t === ',' && enc.snow && MAP.rows[P.y][P.x] === ',' && P.y < 6) { list = enc.snow; rate = .12; }
  else if ((t === 'C' || t === 'n') && enc.cave) { list = enc.cave; rate = .07; }
  else if (t === 'n' && enc.snow) { list = enc.snow; rate = .1; }
  else if (t === 'x' && enc.tox) { list = enc.tox; rate = .13; }
  else if (MAP.id === 'tour1' && enc.tower && t === '_') { list = enc.tower; rate = .05; }
  else if (P.surf) { list = [[86, 10, 25, 30], [25, 20, 26, 35], [47, 20, 26, 22], [76, 20, 26, 15], [77, 24, 27, 5], [26, 24, 28, 20]]; rate = .08; if (MAP.id === 'bourg') list = [[86, 5, 20, 40], [25, 18, 24, 40], [47, 18, 24, 30], [76, 18, 24, 18], [26, 20, 24, 12]]; }
  if (list && R() < rate) {
    var pick = pickEnc(list);
    if (S.repel > 0 && pick[1] < (S.party[0] ? S.party[0].lvl : 0)) return;
    script(function () { return wildBattle(pick[0], pick[1]); });
  }
}
function pickEnc(list) { var tot = list.reduce(function (a, e) { return a + e[3]; }, 0), r = R() * tot; for (var i = 0; i < list.length; i++) { r -= list[i][3]; if (r <= 0) return [list[i][0], ri(list[i][1], list[i][2])]; } return [list[0][0], list[0][1]]; }
function sees(n) {
  var s = n.def.trainer.sight || 5;
  for (var i = 1; i <= s; i++) { var x = n.x + DX[n.dir] * i, y = n.y + DY[n.dir] * i; if (x === P.x && y === P.y) return true; var t = tileAt(x, y); if (t === null || BLOCK.indexOf(t) >= 0 || npcAt(x, y)) return false; }
  return false;
}
function fade(fn) { BUSY++; var t = 0, done = false; var L = UI.push({ draw: function (c, dt) { t += dt * 3.2; var a = t < 1 ? t : 2 - t; c.fillStyle = 'rgba(8,2,16,' + Math.max(0, Math.min(1, a)) + ')'; c.fillRect(-107, 0, 854, 480); if (t >= 1 && !done) { done = true; fn(); } if (t >= 2) { UI.remove(L); BUSY--; } } }); }
// lance une suite d'actions (histoire) en bloquant le joueur
var SCQ = Promise.resolve();
function script(fn) { BUSY++; SCQ = SCQ.then(fn).catch(function (e) { console.error(e); }).then(function () { BUSY--; UI.clearQ(); }); return SCQ; }
async function wildBattle(id, lvl, o) {
  if (!S.party.some(function (m) { return m.hp > 0; })) return;
  var m = newMon(id, lvl); o = o || {};
  var r = await runBattle({ wild: m, bg: o.bg || MAP.battleBg || (P.surf ? 'water' : 'route'), music: o.music });
  await afterBattle(r);
  return r;
}
async function afterBattle(r) {
  if (r === 'lose') { S.party.forEach(healMon); var h = S.heal; enterMap(h[0], h[1], h[2], 0); await UI.say('Tu te réveilles… Tes monstros ont été soignés.'); }
  else { SND.music(MAP.music || 'town'); updateChars(1); }
}
async function trainerSpot(n) {
  SND.excl();
  var mate = n.def.trainer && n.def.trainer.dbl ? NPC[n.def.id + 'b'] : null; // combat double : le partenaire réagit aussi
  if (mate) mate.dir = n.dir;
  await bubble(n, mate ? 2 : 1);
  // le dresseur vient vers toi (son partenaire le suit, à côté)
  while (Math.abs(n.x - P.x) + Math.abs(n.y - P.y) > 1) { n.px = n.x; n.py = n.y; n.x += DX[n.dir]; n.y += DY[n.dir]; n.mv = 1; n.mk = 0;
    if (mate && Math.abs(mate.x - P.x) + Math.abs(mate.y - P.y) > 2) { var nx = mate.x + DX[n.dir], ny = mate.y + DY[n.dir]; if (!(nx === P.x && ny === P.y)) { mate.px = mate.x; mate.py = mate.y; mate.x = nx; mate.y = ny; mate.mv = 1; mate.mk = 0; } }
    await waitMs(330); }
  P.dir = [1, 0, 3, 2][n.dir];
  await trainerBattle(n);
}
// un boss qui t'a repéré te coupe la route : « ! » puis il marche jusqu'à toi (on le voit arriver), avant le combat obligatoire
async function npcCome(n) {
  if (Math.abs(n.x - P.x) + Math.abs(n.y - P.y) <= 1) return;
  SND.excl && SND.excl(); n.dir = Math.abs(P.x - n.x) > Math.abs(P.y - n.y) ? (P.x > n.x ? 3 : 2) : (P.y > n.y ? 0 : 1); await bubble(n);
  var guard = 60;
  while (Math.abs(n.x - P.x) + Math.abs(n.y - P.y) > 1 && guard-- > 0) {
    var opts = [], dx = P.x - n.x, dy = P.y - n.y;
    if (dx) opts.push(dx > 0 ? 3 : 2); if (dy) opts.push(dy > 0 ? 0 : 1); if (Math.abs(dy) > Math.abs(dx)) opts.reverse();
    opts = opts.concat([0, 1, 2, 3].filter(function (q) { return opts.indexOf(q) < 0; }));
    var d = opts.find(function (q) { var nx = n.x + DX[q], ny = n.y + DY[q]; return !(nx === P.x && ny === P.y) && !blocked(nx, ny) && !(n.px === nx && n.py === ny && opts.indexOf(q) > 1); });
    if (d === undefined) break;
    n.dir = d; n.px = n.x; n.py = n.y; n.x += DX[d]; n.y += DY[d]; n.mv = 1; n.mk = 0; await waitMs(260); }
}
function waitMs(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function bubble(n, k) { k = k || 1; return new Promise(function (res) { var t = 0; var L = UI.push({ draw: function (c, dt) { t += dt; for (var i = 0; i < k; i++) { var bx = k === 1 ? 286 : 244 + i * 84, pop = Math.min(1, t * 6) , yy = 120 - (1 - pop) * 14; UI.box(bx, yy, 68, 64, 'light'); UI.txt('!', bx + 34, yy + 14, '#e0307a', 34, 'center'); } if (t > .8) { UI.remove(L); res(); } } }); }); }
async function trainerBattle(n) {
  var d = n.def, tr = d.trainer;
  if (!S.party.some(function (q) { return q.hp > 0; })) { await UI.say('Tu n\'as aucun monstro en forme ! Va d\'abord te soigner.', { who: tr.name }); return 'none'; }
  if (d.text) await UI.say(d.text, { who: tr.name });
  var team = tr.team.map(function (e) { return newMon(e[0], e[1], { nat: 0 }); });
  var r = await runBattle({ trainer: { name: tr.name, look: d.look, team: team, money: tr.money, win: d.win, boss: tr.boss }, bg: MAP.battleBg || (MAP.inside ? 'gym' : 'route') });
  if (r === 'win') { S.beat[MAP.id + d.id] = 1; if (d.after) await UI.say(d.after, { who: tr.name }); }
  await afterBattle(r);
  // les Brouilleurs battus s'enfuient et ne reviennent plus (ils ne peuvent pas être à deux endroits)
  if (r === 'win' && tr.grunt && window.runAway) { await UI.say('Je file prévenir les autres !', { who: tr.name }); await runAway(n, 'fled_' + d.id); }
  return r;
}
// ------------------------------------------------------------ interaction (bouton A)
function interact() {
  var fx = P.x + DX[P.dir], fy = P.y + DY[P.dir], t = tileAt(fx, fy), n = npcAt(fx, fy);
  if (!n && t === 'T' && MAP.balls) { var bl = MAP.balls.find(function (q) { return q[0] === fx && q[1] === fy; }); if (bl) { script(function () { return TALK.ballTable(bl[2]); }); return; } }
  if (!n && t === 'T') { n = npcAt(fx + DX[P.dir], fy + DY[P.dir]); }
  if (!n) { for (var k in NPC) { var q = NPC[k]; if ((q.def.obj === 'pc' || q.def.obj === 'note') && q.x === fx && q.y === fy) n = q; } }
  if (n) { script(function () { return talk(n); }); return; }
  var sg = MAP.signs && MAP.signs[fx + ',' + fy];
  if (sg) { script(async function () { await UI.say(sg); }); return; }
  if (t === 'k' && !F('cut_' + MAP.id + fx + ',' + fy)) { script(function () { return fieldMove('coupe', fx, fy); }); return; }
  if (t === 'K' && !F('smash_' + MAP.id + fx + ',' + fy)) { script(function () { return fieldMove('eclateroc', fx, fy); }); return; }
  if (t === '~' && !P.surf) { script(function () { return fieldMove('surf', fx, fy); }); return; }
  if (t === 'B') { script(async function () { await UI.say(['Des livres sur les monstros… « Le mystère des starters mi-hommes ».', 'Un livre : « Mastro et Mistro, les deux titans ».', 'Un manga très usé. Quelqu\'un l\'a lu cent fois.'][(fx + fy) % 3]); }); return; }
  if (typeof TILEACT !== 'undefined' && TILEACT[t]) { script(function () { return TILEACT[t](fx, fy); }); return; }
  if (t === 'M' && MAP.id !== 'centre') { script(async function () { await UI.say(MAP.wall === 'tower' ? 'Des machines bourdonnent. Elles pompent la brume violette.' : 'Un écran plein de chiffres. On n\'y comprend rien.'); }); return; }
}
function knowsMove(mv) { return S.party.find(function (m) { return m.hp > 0 && m.moves.some(function (o) { return o.m === mv; }); }); }
async function fieldMove(mv, x, y) {
  var info = { coupe: ['Ce petit arbre pourrait être coupé.', 'CS01'], eclateroc: ['Ce rocher est fissuré. Il pourrait être brisé.', 'CS02'], surf: ['L\'eau est d\'un bleu profond…', 'CS03'] }[mv];
  var m = knowsMove(mv);
  if (!m || !S.bag[{ coupe: 'cs01', eclateroc: 'cs02', surf: 'cs03' }[mv]]) { await UI.say(info[0]); return; }
  if (!await UI.yesno(info[0] + '\nUtiliser ' + MOVES[mv][0].toUpperCase() + ' ?')) return;
  await UI.say(monName(m).toUpperCase() + ' utilise ' + MOVES[mv][0].toUpperCase() + ' !'); SND.cry(m.id);
  if (mv === 'surf') { P.surf = true; P.fx = P.x; P.fy = P.y; P.tx = x; P.ty = y; P.k = 0; P.moving = 1; return; }
  SND.cut(); setF((mv === 'coupe' ? 'cut_' : 'smash_') + MAP.id + x + ',' + y); GFX.removeAt(x + ',' + y);
}
async function talk(n) {
  var d = n.def;
  if (!d.obj && !d.mon && !d.fixed) n.dir = [1, 0, 3, 2][P.dir];
  if (d.obj === 'note') { await UI.say(d.text); return; }
  if (d.obj === 'ball') { var it = d.item; give(it); setF('item_' + MAP.id + d.id); n.vis = false; SND.caught(); await UI.say('Tu trouves : ' + ITEMS[it][0] + ' !'); return; }
  if (d.mon) return legendEvent(n);
  if (d.talk && TALK[d.talk]) return TALK[d.talk](n);
  if (d.trainer && !S.beat[MAP.id + d.id]) return trainerBattle(n);
  if (d.trainer) { await UI.say(d.after || d.win || '…', { who: d.trainer.name }); return; }
  if (d.text) await UI.say(d.text);
}
async function legendEvent(n) {
  var id = n.def.mon;
  if (!S.party.some(function (q) { return q.hp > 0; })) { await UI.say('Une présence immense… Mais tes monstros sont trop épuisés pour l\'affronter. Va d\'abord les soigner.'); return; }
  // le légendaire se réveille : la terre tremble, il rugit, éclair blanc
  await UI.say('…Une présence immense remplit l\'air. Le sol se met à trembler…');
  GFX.roar(n.def.id); SND.roar(id);
  await new Promise(function (res) { var t = 0; var L = UI.push({ draw: function (c, dt) { t += dt; var a = t < 1.6 ? 0 : Math.max(0, 1 - (t - 1.6) * 2.5); if (t > 1.55 && t < 1.75) a = 1; c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.fillRect(-107, 0, 854, 480); if (t < 1.6) { c.fillStyle = 'rgba(0,0,0,' + Math.min(.45, t * .4) + ')'; c.fillRect(-107, 0, 854, 40 * Math.min(1, t)); c.fillRect(-107, 480 - 40 * Math.min(1, t), 854, 40 * Math.min(1, t)); } if (t > 2.1) { UI.remove(L); res(); } } }); });
  await UI.say(SP[id][0].toUpperCase() + ' : GRRRROOOOAAAAAR !!!');
  var r = await wildBattle(id, n.def.lvl, { bg: id === 58 ? 'legend' : id === 60 ? 'legend' : MAP.battleBg || 'route', music: 'legend' });
  if (r === 'caught') { n.vis = false; setF('got' + id); }
  else if (r === 'win') { await UI.say(SP[id][0].toUpperCase() + ' disparaît dans un éclair… Il reviendra peut-être.'); n.vis = false; S.flags['gone' + id] = 1; }
  if (id === 58 && !F('fin') && (r === 'caught' || r === 'win')) await ending();
  if (F('got56') + F('got57') + F('got58') + F('got59') >= 0 && S.seen[56] && S.seen[57] && S.seen[58] && S.seen[59] && !F('quatre')) { setF('quatre'); await UI.say('Tu as vu les quatre légendaires… Un grondement vient de la mer, au sud du Bourg.'); }
}
// ------------------------------------------------------------ boucle principale
var cvGL, cvUI;
var FERR = 0, BATCLS = false;
function frame(now) { try { frame0(now); } catch (e) { if (FERR++ < 5) console.warn('image', e); } requestAnimationFrame(frame); }
function frame0(now) {
  var dt = Math.min(.05, (now - LASTT) / 1000 || .016); LASTT = now;
  UI.tickRepeat(dt);
  if (STATE === 'world') {
    PLAYT += dt;
    var b = UI.input();
    if (b && !BUSY && !P.moving) { if (b === 'a') interact(); else if (b === 'start') script(startMenu); }
    worldUpdate(dt); updateChars(dt);
  } else UI.input();
  if (STATE === 'title') { drawTitle(dt); try { GFX.warm(); } catch (e) { } }
  var inB = !!window.BB || STATE === 'battle'; if (inB !== BATCLS) { BATCLS = inB; document.documentElement.classList.toggle('bat', inB); setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 30); }
  GFX.render(dt);
  UI.draw(dt);
  var fv = GFX.flashV(); if (fv > .01) { var cx = UI.ctx(); cx.fillStyle = 'rgba(255,255,255,' + Math.min(1, fv) + ')'; cx.fillRect(-107, 0, 854, 480); }
  if (STATE === 'world' && NAMET > 0 && !BB) { NAMET -= dt; var c = UI.ctx(); c.globalAlpha = Math.min(1, NAMET); UI.box(-95, 12, MAP.name.length * 15 + 40, 44, 'dark'); UI.txt(MAP.name, -75, 26, '#ffd0f0', 14); c.globalAlpha = 1; }
}
