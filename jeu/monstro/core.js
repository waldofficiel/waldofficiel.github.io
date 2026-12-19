// ===================== MONSTRO-MISTRO : RÈGLES (stats, dégâts, capture, EXP) =====================
var R = Math.random;
function ri(a, b) { return a + Math.floor(R() * (b - a + 1)); }
function expFor(id, l) { return Math.floor((isLegend(id) || id === 75 ? 1.25 : 1) * l * l * l); }
function baseExp(id) { var t = SP[id][2].reduce(function (a, b) { return a + b; }, 0); return Math.round(t * (isLegend(id) ? .4 : .25)); }
function natMul(nat, si) { var n = NATURES[nat]; if (!n[1]) return 1; if (n[1] === si) return 1.1; if (n[2] === si) return .9; return 1; }
function calcStats(m) {
  var b = SP[m.id][2], s = [];
  s[0] = Math.floor((2 * b[0] + m.iv[0] + Math.floor(m.ev[0] / 4)) * m.lvl / 100) + m.lvl + 10;
  for (var i = 1; i < 6; i++) s[i] = Math.floor((Math.floor((2 * b[i] + m.iv[i] + Math.floor(m.ev[i] / 4)) * m.lvl / 100) + 5) * natMul(m.nat, i));
  return s;
}
function newMon(id, lvl, o) {
  o = o || {};
  var male = SP[id][5];
  var m = {
    id: id, lvl: lvl, exp: expFor(id, lvl), nat: o.nat !== undefined ? o.nat : ri(0, 24),
    iv: o.iv || [0, 0, 0, 0, 0, 0].map(function () { return ri(0, 31); }), ev: [0, 0, 0, 0, 0, 0],
    sex: male < 0 ? '' : (R() * 100 < male ? 'm' : 'f'), shiny: o.shiny || R() < (typeof S !== 'undefined' && S && S.bag && S.bag.charmechroma ? 4 : 1) * (typeof KONAMI !== 'undefined' && KONAMI ? 32 : 1) / 512, st: null, moves: [], ot: o.ot || null
  };
  if (isLegend(id)) m.iv = m.iv.map(function (v) { return Math.max(v, 20); });
  var ls = learnset(id).filter(function (e) { return e[0] <= lvl; });
  ls.slice(-4).forEach(function (e) { m.moves.push({ m: e[1], pp: MOVES[e[1]][5] }); });
  m.s = calcStats(m); m.hp = m.s[0];
  return m;
}
function monName(m) { return m.nick || SP[m.id][0]; }
function refresh(m) { var old = m.s ? m.s[0] : 0; m.s = calcStats(m); if (old) m.hp = Math.min(m.s[0], m.hp + (m.s[0] - old)); }
function healMon(m) { m.s = calcStats(m); m.hp = m.s[0]; m.st = null; m.moves.forEach(function (x) { x.pp = MOVES[x.m][5]; }); }
function movesAt(id, lvl) { return learnset(id).filter(function (e) { return e[0] === lvl; }).map(function (e) { return e[1]; }); }
function evoOf(m) { var e = SP[m.id][4]; if (e && e.l && m.lvl >= e.l) return e.to; return 0; }
// étapes de stats en combat
function stg(v) { return v >= 0 ? (2 + v) / 2 : 2 / (2 - v); }
function accStg(v) { return v >= 0 ? (3 + v) / 3 : 3 / (3 - v); }
function effStat(b, k) { // b = combattant (m + étapes)
  var i = STATS.indexOf(k), v = b.m.s[i] * stg(b.stg[k] || 0);
  if (k === 'spe' && b.m.st === 'par') v *= .5;
  if (k === 'spe' && typeof XB !== 'undefined' && typeof BB !== 'undefined' && BB) v *= XB.speMul(b);
  return Math.max(1, Math.floor(v));
}
function calcDamage(att, def, mv, opt) {
  opt = opt || {};
  var M = MOVES[mv], cat = M[2], pow = M[3];
  if (cat === 'X' || !pow) return { dmg: 0, eff: 1, crit: false };
  var X = typeof XB !== 'undefined' && att.side ? XB : null, dT = X ? X.types(def) : SP[def.m.id][1], aT = X ? X.types(att) : SP[att.m.id][1];
  var eff = typeMul(M[1], dT);
  if (X && eff === 0 && X.ab(att) === 'createur') eff = 1;
  if (eff === 0) return { dmg: 0, eff: 0, crit: false };
  var imm = X ? X.immune(att, def, M) : ''; if (imm) return { dmg: 0, eff: 0, crit: false, absorb: imm };
  var e = M[6] || {}, cb = X ? X.critBoost(att, mv) : '', crit = !!e.acrit || cb === 'always' || R() < (e.crit || cb === 'high' ? (e.crit && cb ? 1 / 3 : 1 / 8) : 1 / 24) || !!opt.forceCrit;
  var ak = cat === 'P' ? 'atk' : 'spa', dk = cat === 'P' ? 'def' : 'spd';
  var A = crit ? Math.max(att.m.s[STATS.indexOf(ak)], effStat(att, ak)) : effStat(att, ak);
  var D = crit ? Math.min(def.m.s[STATS.indexOf(dk)], effStat(def, dk)) : effStat(def, dk);
  var d = Math.floor(Math.floor(Math.floor(2 * att.m.lvl / 5 + 2) * pow * A / D) / 50) + 2;
  if (aT.indexOf(M[1]) >= 0) d = Math.floor(d * 1.5);
  if (X) d = Math.floor(d * X.dmgMod(att, def, mv, M, eff, crit));
  d = Math.floor(d * eff);
  if (crit) d = Math.floor(d * 1.5);
  if (cat === 'P' && att.m.st === 'brn') d = Math.floor(d / 2);
  d = Math.floor(d * (opt.noRand ? 1 : (85 + ri(0, 15)) / 100));
  return { dmg: Math.max(1, d), eff: eff, crit: crit };
}
function catchCheck(m, ball) { // renvoie le nombre de secousses (4 = capturé)
  var rate = SP[m.id][3], max = m.s[0];
  if (ball >= 255) return 4;
  var bonus = m.st === 'slp' || m.st === 'frz' ? 2 : m.st ? 1.5 : 1;
  var a = ((3 * max - 2 * m.hp) * rate * ball) / (3 * max) * bonus;
  if (a >= 255) return 4;
  var b = 65536 / Math.pow(255 / a, .1875), n = 0;
  while (n < 4 && R() * 65536 < b) n++;
  return n;
}
function gainEV(m, foeId) { var b = SP[foeId][2], best = 0; for (var i = 1; i < 6; i++) if (b[i] > b[best]) best = i; var tot = m.ev.reduce(function (a, c) { return a + c; }, 0); if (tot < 510 && m.ev[best] < 252) m.ev[best] += Math.min(2, 252 - m.ev[best]); }
