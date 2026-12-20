// ===================== MONSTRO-MISTRO : INTERFACE (textes, menus, touches) =====================
var UI = (function () {
  var cv, x, layers = [], q = [], held = {}, rep = {};
  var F = '"PS", monospace';
  function init(c) { cv = c; x = c.getContext('2d'); x.imageSmoothingEnabled = false; }
  // ---------- dessin ----------
  function rr(px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
  function box(px, py, w, h, style) {
    style = style || 'dark';
    x.save();
    rr(px, py, w, h, 12);
    if (style === 'light') { var g = x.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, '#fffaf6'); g.addColorStop(1, '#f0e6f4'); x.fillStyle = g; }
    else { var g2 = x.createLinearGradient(0, py, 0, py + h); g2.addColorStop(0, 'rgba(34,18,52,.96)'); g2.addColorStop(1, 'rgba(18,8,30,.96)'); x.fillStyle = g2; }
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 10; x.shadowOffsetY = 3; x.fill(); x.shadowColor = 'transparent';
    x.lineWidth = 4; x.strokeStyle = style === 'light' ? '#7a3aa0' : '#ff4fa8'; x.stroke();
    rr(px + 5, py + 5, w - 10, h - 10, 8); x.lineWidth = 2; x.strokeStyle = style === 'light' ? 'rgba(122,58,160,.35)' : 'rgba(180,120,255,.45)'; x.stroke();
    x.restore();
  }
  function txt(s, px, py, col, size, align, shadow) {
    x.font = (size || 16) + 'px ' + F; x.textAlign = align || 'left'; x.textBaseline = 'top';
    if (shadow !== false) { x.fillStyle = col === '#202020' || col === '#2a1a3a' ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.55)'; x.fillText(s, px + 2, py + 2); }
    x.fillStyle = col || '#fff'; x.fillText(s, px, py);
  }
  function wrap(s, max) {
    var out = [];
    s.split('\n').forEach(function (para) { var words = para.split(' '), line = ''; words.forEach(function (w) { if ((line + ' ' + w).trim().length > max) { out.push(line.trim()); line = w; } else line += ' ' + w; }); out.push(line.trim()); });
    return out;
  }
  function hpBar(px, py, w, frac) {
    x.fillStyle = '#2a1a2a'; x.fillRect(px - 2, py - 2, w + 4, 12);
    x.fillStyle = '#504050'; x.fillRect(px, py, w, 8);
    var c = frac > .5 ? '#40e070' : frac > .2 ? '#f8c830' : '#f04040';
    x.fillStyle = c; x.fillRect(px, py, Math.max(0, w * frac), 8);
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(px, py, Math.max(0, w * frac), 3);
  }
  function typeTag(t, px, py, w) { w = w || 92; x.fillStyle = TYPES[t][1]; rr(px, py, w, 20, 5); x.fill(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; x.stroke(); txt(TYPES[t][0].toUpperCase(), px + w / 2, py + 4, '#fff', 10, 'center'); }
  function img(c, px, py, w, h, smooth) { x.imageSmoothingEnabled = !!smooth; x.drawImage(c, px, py, w, h); x.imageSmoothingEnabled = false; }
  function arrow(px, py, col) { x.fillStyle = col || '#ff4fa8'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10, py + 8); x.lineTo(px, py + 16); x.closePath(); x.fill(); }
  // ---------- touches ----------
  var ord = []; function press(b) { if (!held[b]) q.push(b); held[b] = true; rep[b] = .32; var i = ord.indexOf(b); if (i >= 0) ord.splice(i, 1); ord.push(b); }
  function release(b) { held[b] = false; }
  function tickRepeat(dt) { ['up', 'down', 'left', 'right'].forEach(function (b) { if (held[b]) { rep[b] -= dt; if (rep[b] <= 0) { rep[b] = .09; if (layers.length) q.push(b); } } }); }
  function pop() { return q.shift(); }
  function clearQ() { q.length = 0; }
  // ---------- couches ----------
  function push(L) { layers.push(L); return L; }
  function remove(L) { var i = layers.indexOf(L); if (i >= 0) layers.splice(i, 1); }
  function top() { return layers[layers.length - 1]; }
  function draw(dt) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 854, 480); x.setTransform(1, 0, 0, 1, 107, 0); layers.forEach(function (L) { if (!L.draw) return; x.save(); try { L.draw(x, dt); } catch (e) { L.err = (L.err || 0) + 1; if (L.err < 3) console.warn('calque', e); } x.restore(); }); }
  function input() { var b; while ((b = pop())) { var L = top(); if (L && L.key) L.key(b); else return b; } return null; }

  // dialogue : texte qui s'écrit, 2 lignes, ▼ pour continuer
  function say(s, o) {
    o = o || {};
    return new Promise(function (res) {
      var lines = wrap(s, 44), page = 0, shown = 0, t = 0, auto = o.auto;
      var L = push({ dialog: 1, draw: function (c, dt) {
        var by = 366; box(-95, by, 830, 104, o.style || 'light');
        if (o.who) { box(-85, by - 34, Math.max(120, o.who.length * 14 + 30), 38, 'dark'); txt(o.who, -69, by - 22, '#ffd0f0', 14); }
        var pl = lines.slice(page * 2, page * 2 + 2).join('\n'), total = pl.length;
        shown = Math.min(total, shown + dt * (window.VITE ? 9999 : o.fast ? 90 : 55)); var vis = pl.substr(0, Math.floor(shown)).split('\n');
        vis.forEach(function (l, i) { txt(l, -68, by + 22 + i * 34, '#2a1a3a', 17); });
        if (shown >= total) { t += dt; if (Math.sin(t * 8) > 0) { c.fillStyle = '#e0307a'; c.beginPath(); c.moveTo(700, by + 76); c.lineTo(716, by + 76); c.lineTo(708, by + 86); c.fill(); } if (auto && t > (window.VITE ? .05 : auto)) next(); }
      }, key: function (b) { if (b === 'a' || b === 'b') next(); } });
      function next() {
        var pl = lines.slice(page * 2, page * 2 + 2).join('\n');
        if (shown < pl.length) { shown = pl.length; return; }
        if ((page + 1) * 2 < lines.length) { page++; shown = 0; t = 0; SND.blip(); return; }
        remove(L); SND.blip(); res();
      }
    });
  }
  // menu générique : liste d'options
  function choose(opts, o) {
    o = o || {};
    return new Promise(function (res) {
      var i = o.start || 0, w = o.w || Math.max(150, Math.max.apply(null, opts.map(function (s) { return s.length; })) * 16 + 60), lh = o.lh || 36, h = opts.length * lh + 26;
      var px = o.x !== undefined ? o.x : 735 - w, py = o.y !== undefined ? o.y : 356 - h;
      var L = push({ draw: function () { box(px, py, w, h, o.style || 'light'); opts.forEach(function (s, k) { txt(s, px + 36, py + 18 + k * lh, o.style === 'dark' ? '#fff' : '#2a1a3a', 16); }); arrow(px + 14, py + 18 + i * lh, '#e0307a'); if (o.info) o.info(i); },
        key: function (b) {
          if (b === 'up') { i = (i + opts.length - 1) % opts.length; SND.tick(); } else if (b === 'down') { i = (i + 1) % opts.length; SND.tick(); }
          else if (b === 'a') { remove(L); SND.blip(); res(i); } else if (b === 'b' && o.cancel !== false) { remove(L); SND.back(); res(-1); }
        } });
    });
  }
  function still(s) { var lines = wrap(s, 44); lines = lines.slice(Math.max(0, lines.length - 2)); return push({ draw: function () { box(-95, 366, 830, 104, 'light'); lines.forEach(function (l, i) { txt(l, -68, 388 + i * 34, '#2a1a3a', 17); }); } }); }
  async function yesno(s, opts) { await say(s); var L = still(s); var r = await choose(opts || ['OUI', 'NON']); remove(L); return r === 0; }
  async function pick(s, opts, o) { await say(s); var L = still(s); var r = await choose(opts, o); remove(L); return r; }
  return { init: init, box: box, txt: txt, wrap: wrap, hpBar: hpBar, typeTag: typeTag, img: img, arrow: arrow, rr: rr, ctx: function () { return x; },
    press: press, release: release, ord: ord, tickRepeat: tickRepeat, held: held, pop: pop, clearQ: clearQ, push: push, remove: remove, top: top, draw: draw, input: input, layers: function () { return layers; },
    say: say, choose: choose, yesno: yesno, pick: pick, still: still };
})();
