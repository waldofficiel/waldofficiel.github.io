// ===================== MONSTRO-MISTRO : RENDU SEMI-3D (three.js r128) =====================
var GFX = (function () {
  (function () { var C = THREE.Color.prototype, sh = C.setHex, ss = C.setStyle; C.setHex = function (h) { sh.call(this, h); return this.convertSRGBToLinear(); }; C.setStyle = function (st) { ss.call(this, st); return this.convertSRGBToLinear(); }; })();
  var T = THREE, R3, W = 640, H = 480, rt, postScene, postCam, postMat;
  var world = new T.Scene(), battle = new T.Scene(), cam = new T.PerspectiveCamera(36, 4 / 3, .1, 200), bcam = new T.PerspectiveCamera(40, 4 / 3, .1, 200);
  var BFLY = [], WINGT = null; function wingTex() { if (WINGT) return WINGT; var c = ART.cv(64, 64), x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(30, 22, 26, 18, -.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(26, 46, 18, 13, .4, 0, 7); x.fill(); x.fillStyle = 'rgba(40,20,20,.85)'; x.beginPath(); x.arc(40, 18, 5, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(40,20,20,.7)'; x.beginPath(); x.ellipse(30, 22, 25, 17, -.3, 0, 7); x.stroke(); WINGT = tex(c, false); return WINGT; }
  var WIND = { value: 0 }, SWAY = [], PETALS = null, SHAFTS = [], doorArrows = [], slideDoors = [], spinners = [], bldFade = [], wShake = 0, BASEL = null, MYS = 0, FOCUS = null, HFOC = null;
  // QUALITÉ GRAPHIQUE : 0 = minimum, 1 = normal, 2 = max (gardée sur l'appareil)
  var GQ = (function () { try { var v = localStorage.getItem('mm_gfx'); if (v !== null) return +v; } catch (e) { } return /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) ? 0 : 1; })();
  function qPR() { var d = window.devicePixelRatio || 1; return GQ === 0 ? Math.min(d, window.MM_MOB ? 1.5 : 2) : GQ === 1 ? Math.min(Math.max(d, 1.25), 2) : Math.min(Math.max(d * 1.5, 1.75), 2.5); }
  function qShadow() { return GQ === 0 ? 2048 : 4096; }
  var mapG = null, chars = {}, sun, hemi, amb, torch, waterMats = [], grassIM = null, clock = 0, mode = 'world', camT = new T.Vector3(), camInit = false;
  var tweens = [];
  function tex(c, nearest) { var t = new T.CanvasTexture(c); if (nearest) { t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; } t.encoding = T.sRGBEncoding; return t; }
  function std(col, o) { o = o || {}; o.color = col; return new T.MeshLambertMaterial(o); }

  function init(canvas) {
    R3 = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
    R3.setPixelRatio(qPR());
    R3.shadowMap.enabled = true; var MOB = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (window.matchMedia && matchMedia('(pointer:coarse)').matches); window.MM_MOB = MOB; R3.shadowMap.type = (MOB || /[?&]pcf/.test(location.search)) ? T.PCFSoftShadowMap : T.VSMShadowMap; // sur téléphone, les ombres VSM faisaient des traits qui suivaient le perso
    R3.outputEncoding = T.sRGBEncoding;
    setTimeout(function () { try { qsInit(); } catch (e) { } }, 1500);
    rt = new T.WebGLRenderTarget(2, 2, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true, stencilBuffer: true }); try { if (R3.capabilities.isWebGL2 || R3.extensions.get('WEBGL_depth_texture')) { rt.depthTexture = new T.DepthTexture(2, 2); rt.depthTexture.type = T.UnsignedInt248Type; rt.depthTexture.format = T.DepthStencilFormat; } } catch (e) { } // profondeur 24 bits (en 16 bits le sol scintillait en bandes)
    postScene = new T.Scene(); postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    postMat = new T.ShaderMaterial({
      uniforms: { tD: { value: rt.texture }, uR: { value: new T.Vector2(640, 480) }, uTilt: { value: 1 }, uTint: { value: new T.Vector3(1, 1, 1) }, uFlash: { value: 0 }, uT: { value: 0 }, uSun: { value: new T.Vector2(.18, 1.25) }, uRay: { value: 1 }, uBloom: { value: 1 }, tZ: { value: rt.depthTexture || null }, uQ: { value: GQ }, uAO: { value: (window.MM_MOB || /[?&]noao/.test(location.search)) ? 0 : 1 }, uNF: { value: new T.Vector2(.1, 100) } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: [
        'uniform sampler2D tD,tZ;uniform vec2 uR,uSun,uNF;uniform float uTilt,uFlash,uT,uRay,uBloom,uQ,uAO;uniform vec3 uTint;varying vec2 v;',
        'float Z(vec2 p){float z=texture2D(tZ,p).x*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}',
        'vec3 S(vec2 p){return pow(max(texture2D(tD,p).rgb,vec3(0.)),vec3(.4545));}',
        'void main(){',
        ' float d=abs(v.y-.46); float b=smoothstep(.34,.62,d)*uTilt*.9;',
        ' vec3 c=S(v); if(b>.01){ vec3 s=c; float w=1.;',
        '  for(int i=0;i<8;i++){float a=float(i)*.785; vec2 o=vec2(cos(a),sin(a))*b/uR; s+=S(v+o)+S(v+o*2.); w+=2.;}',
        '  c=s/w; } else { vec2 px=1./uR; vec3 nb=S(v+vec2(px.x,0.))+S(v-vec2(px.x,0.))+S(v+vec2(0.,px.y))+S(v-vec2(0.,px.y)); c=clamp(c+(c-nb*.25)*.45,0.,1.); }',
        // occlusion ambiante (Élevé / Max) : coins, pieds des murs et contact des persos plus sombres
        ' if(uQ>.5&&uAO>.5){ float dc=Z(v); if(dc<uNF.y*.9){ float ao=0.; float rr=min(22.,9./dc*16.); float zx=(Z(v+vec2(1.,0.)/uR)-Z(v-vec2(1.,0.)/uR))*.5, zy=(Z(v+vec2(0.,1.)/uR)-Z(v-vec2(0.,1.)/uR))*.5; for(int i=0;i<16;i++){ if(uQ<1.5&&i>=8) break; float a=float(i)*2.39996+uQ; float rad=rr*(.35+.65*fract(float(i)*.618)); vec2 o=vec2(cos(a),sin(a))*rad; float ds=Z(v+o/uR); float dd=(dc+o.x*zx+o.y*zy)-ds; ao+=smoothstep(.06*(1.+dc*.03),.45,dd)*(1.-smoothstep(.7,2.,dd)); } ao/=uQ<1.5?8.:16.; c*=1.-ao*(uQ<1.5?.3:.38); } }',
        // halo lumineux doux (bloom) sur 2 anneaux
        ' vec3 gl=vec3(0.); for(int j=0;j<8;j++){float a2=float(j)*.785+.39; vec2 o2=vec2(cos(a2),sin(a2))/uR; gl+=max(S(v+o2*6.)-vec3(.84),vec3(0.))+max(S(v+o2*15.)-vec3(.8),vec3(0.))*.7;} c+=gl*.1*uBloom; if(uQ>1.5){ vec3 g3=vec3(0.); for(int j=0;j<12;j++){float a3=float(j)*.5236; g3+=max(S(v+vec2(cos(a3),sin(a3))/uR*30.)-vec3(.78),vec3(0.));} c+=g3*.05*uBloom; vec2 dq=(v-.5)*.0012; c.r=mix(c.r,S(v+dq).r,.5*smoothstep(.3,.75,length(v-.5))); c.b=mix(c.b,S(v-dq).b,.5*smoothstep(.3,.75,length(v-.5))); }',
        // rayons de lumière qui descendent du soleil
        ' if(uRay>.01){ vec2 dv=(uSun-v)/14.; vec2 p=v; float il=1., ry=0.; for(int k=0;k<14;k++){ p+=dv; vec3 q=S(p); ry+=max(dot(q,vec3(.3,.59,.11))-.8,0.)*il; il*=.9;} c+=vec3(1.,.9,.72)*ry*.16*uRay*smoothstep(1.4,.2,length(v-uSun)); }',
        // étalonnage : ombres légèrement violettes, lumières chaudes, couleurs plus vives
        ' float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,1.16); c+=vec3(.025,.0,.045)*(1.-smoothstep(0.,.45,l)); c*=mix(vec3(1.),vec3(1.04,1.,.94),smoothstep(.5,1.,l));',
        ' c=(c-.5)*1.07+.515; c*=uTint;',
        ' float vg=smoothstep(.95,.32,length((v-.5)*vec2(1.,.9))); c*=mix(.68,1.,vg);',
        ' gl_FragColor=vec4(c,1.);}'].join('\n'),
      depthTest: false, depthWrite: false
    });
    postScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), postMat));
    hemi = new T.HemisphereLight(0xdfeeff, 0x6a8a50, .75); world.add(hemi);
    sun = new T.DirectionalLight(0xfff1d8, .95); sun.castShadow = true; sun.shadow.mapSize.set(qShadow(), qShadow());
    var sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 60; sun.shadow.bias = -.0006; sun.shadow.normalBias = .08; sun.shadow.radius = 6; sun.shadow.blurSamples = 10;
    world.add(sun); world.add(sun.target);
    torch = new T.PointLight(0xffc890, 0, 9, 1.6); world.add(torch);
    buildBattle();
  }
  window.GCAM = function () { return cam; }; window.GDBG = function () { return { post: postMat, sun: sun, R3: R3, world: world, battle: battle }; };
  function resize(w, h) { W = w; H = h; R3.setSize(w, h, false); var pr = R3.getPixelRatio(); rt.setSize(w * pr, h * pr); postMat.uniforms.uR.value.set(w * pr, h * pr); cam.aspect = bcam.aspect = w / h; cam.updateProjectionMatrix(); bcam.updateProjectionMatrix(); }

  // ---------------------------------------------------------------- MONDE
  var TILEC = { '.': 'grass', ',': 'grass', 'f': 'flowers', '=': 'path', 's': 'sand', '~': 'sand', 'C': 'cave', 'c': 'cave', 'x': 'ash', 'p': 'ash', 'n': 'snow', 'a': 'ash', 'X': 'grass', '#': 'grass', 'F': 'grass', 'r': 'grass', 'K': 'grass', 'k': 'grass', 'S': 'grass', 'H': 'path', 'D': 'path', 'U': 'tower', 'G': 'flowers', 'u': 'path' };
  var removable = {};
  var FL = {};
  function kindAt(m, i, y) { var r0 = m.rows[y]; if (!r0) return null; var t = r0[i], k; if (t == null) return null;
    if ('YLWRZ'.indexOf(t) >= 0) { var nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0]].map(function (d) { var r = m.rows[y + d[1]]; return r && r[i + d[0]]; }).filter(function (q) { return q && 'YLWRZ=HDS#X'.indexOf(q) < 0; }); t = nb[0] || '.'; }
    if (m.inside) k = (t === 'O') ? 'path' : m.floor === '_' ? 'floor' : m.floor === 't' ? 'tilefloor' : m.floor === 'g' ? 'gymfloor' : m.floor === 'v' ? 'tower' : 'floor';
    else { k = TILEC[t] || 'grass'; if (m.id === 'grotte' && (t === 'X' || t === 'r')) k = 'cave'; if (t === 'C' && !m.dark && m.id !== 'grotte') k = m.biome === 'desert' ? 'sand' : 'path'; if (m.tox && (t === '.' || t === ',')) k = 'ash'; if ((m.id === 'ville3') && t === '.') k = 'ash'; if (m.biome === 'desert' && '.,XrSKk#'.indexOf(t) >= 0 && k === 'grass') k = 'sand'; if (FL.fin && (m.tox || m.id === 'ville3') && 'x.,apWRZ'.indexOf(t) >= 0) k = ((i * 7 + y * 5) % 6 === 0) ? 'flowers' : 'grass'; }
    return k; }
  // SOL EN CACHE : le sol peint d'une carte (le plus long à calculer) est gardé, et celui des cartes voisines est préparé
  // pendant que le joueur ne bouge pas → passer d'une carte à l'autre se fait sans latence
  var GTC = [];
  function gtKey(m, flags) { return [m.id, m.gk || '', flags && flags.fin ? 1 : 0, GQ, SEAMS.map(function (q) { return q.sd + (q.id || ''); }).join('')].join('|'); }
  function groundTexC(m, flags) { var it = groundTexG(m, flags), r; do { r = it.next(); } while (!r.done); return r.value; }
  function* groundTexG(m, flags) { var k = gtKey(m, flags), hit = k && GTC.find(function (q) { return q.k === k; });
    if (hit) { GTC.splice(GTC.indexOf(hit), 1); GTC.push(hit); return hit.t; }
    var gt = yield* groundCanvasG(m);
    GTC.push({ k: k, t: gt, g: m.ghost ? 1 : 0 }); [0, 1].forEach(function (gg) { var L = GTC.filter(function (q) { return q.g === gg; }); while (L.length > (gg ? 18 : 6)) { var ev = L.shift(); GTC.splice(GTC.indexOf(ev), 1); try { if (ev.t.dispose) ev.t.dispose(); } catch (e) { } } });
    return gt; }
  function seamsFor(m) { return neighbors(m).map(function (nb) { return { sd: nb.sd, id: nb.N.id, at: function (X, Y) { return kindAt(nb.N, X - nb.ox + nb.c0, Y - nb.oz + nb.r0); } }; }); }
  function ghostSub(nb) { var N = nb.N, sub = Object.create(N);
    sub.rows = N.rows.slice(nb.r0, nb.r1).map(function (r) { return r.slice(nb.c0, nb.c1); }); sub.w = nb.c1 - nb.c0; sub.h = nb.r1 - nb.r0; sub.ghost = 1; sub.gk = [nb.c0, nb.r0, sub.w, sub.h].join(','); sub.npcs = []; sub.warps = []; sub.edge = null; sub.signs = {};
    sub.bld = (N.bld || []).filter(function (b) { return b.x >= nb.c0 && b.x + b.w <= nb.c1 && b.y >= nb.r0 && b.y + b.h <= nb.r1; }).map(function (b) { var c = Object.assign({}, b); c.x -= nb.c0; c.y -= nb.r0; c.mapid = b.mapid || N.id; return c; });
    return sub; }
  var OPPS = { e: 'w', w: 'e', n: 's', s: 'n' };
  var SEAMS = []; // fondu du sol avec la carte voisine : [{ sd: côté où elle se trouve, at: function (X, Y) -> sa tuile }]
  var SEAMOK = { grass: 1, flowers: 1, ash: 1, sand: 1, path: 1, snow: 1 };
  // ===== SOL PEINT PAR MORCEAUX DE 8×8 CASES (plus de canevas géant : chaque morceau est petit, peint puis envoyé au GPU séparément) =====
  // 1) on calcule une fois les types de sol, les masques flous des bords, les taches, les retouches ; 2) chaque morceau se peint avec ces données (coordonnées globales, découpage automatique)
  var GCK = 8, PATC = null;
  function groundCanvas(m) { var it = groundCanvasG(m), r; do { r = it.next(); } while (!r.done); return r.value; }
  function* groundCanvasG(m) {
    var TS = m.inside ? 32 : Math.max(32, Math.min(GQ === 0 ? 64 : 96, Math.floor(4096 / Math.max(m.w, m.h)))); if (m.ghost) TS = Math.max(24, Math.floor(TS * .55));
    var Wt = m.w, Ht = m.h, KD = [], PATS = {}; if (!PATC) PATC = document.createElement('canvas').getContext('2d');
    function pat(k) { if (PATS[k]) return PATS[k]; var src = ART.tile(k, 0), p = PATC.createPattern(src, 'repeat'); try { p.setTransform(new DOMMatrix().scale(TS * 2 / src.width)); } catch (e) { } return (PATS[k] = p); }
    for (var y = 0; y < Ht; y++) { if (TB()) yield 'sol-types'; for (var i = 0; i < Wt; i++) KD.push(kindAt(m, i, y)); }
    var OPS = [];   // petites taches posées par-dessus (bords irréguliers, raccords avec la carte voisine) : [sol, x, y, rx, ry, rotation, opacité]
    var HD = TS > 32 && !m.inside;
    if (HD) { var rr = 7; function R2() { rr = (rr * 16807) % 2147483647; return rr / 2147483647; }
      for (var y2 = 0; y2 < Ht; y2++) { if (TB()) yield 'sol-bords'; for (var i2 = 0; i2 < Wt; i2++) { var k0 = KD[y2 * Wt + i2];
        for (var dd = 0; dd < 4; dd++) { var d = [[1, 0], [0, 1], [-1, 0], [0, -1]][dd], xx = i2 + d[0], yy = y2 + d[1]; if (xx < 0 || yy < 0 || xx >= Wt || yy >= Ht) continue; var k1 = KD[yy * Wt + xx]; if (k1 === k0 || !(k0 === 'grass' || k0 === 'flowers' || k0 === 'ash') || !(k1 === 'path' || k1 === 'sand')) continue;
          for (var q = 0; q < 3; q++) { var t0 = R2(), bx = (i2 + .5 + d[0] * .5) * TS + (d[1] ? (t0 - .5) * TS : 0), by = (y2 + .5 + d[1] * .5) * TS + (d[0] ? (t0 - .5) * TS : 0), rad = TS * (.04 + R2() * .08); OPS.push([k0, bx + d[0] * rad * .4, by + d[1] * rad * .4, rad, rad * (.6 + R2() * .5), R2() * 3, 1]); } } } } }
    // bords doux de chaque sol (masque flou + liseré)
    var LAY = [], S = 16, mw = Wt * S, mh = Ht * S, N1 = vnoise(3), N2 = vnoise(9), base = {}; KD.forEach(function (k) { base[k] = (base[k] || 0) + 1; });
    function kAt(i, y) { i = Math.max(0, Math.min(Wt - 1, i)); y = Math.max(0, Math.min(Ht - 1, y)); return KD[y * Wt + i]; }
    if (HD) { var dom = Object.keys(base).sort(function (p1, p2) { return base[p2] - base[p1]; })[0];
      var KS = Object.keys(base).filter(function (K) { return K !== dom && K !== 'cave' && K !== 'floor'; }).sort(function (p1, p2) { var o1 = (p1 === 'path' || p1 === 'sand') ? 1 : 0, o2 = (p2 === 'path' || p2 === 'sand') ? 1 : 0; return o1 - o2 || base[p2] - base[p1]; });
      for (var KI = 0; KI < KS.length; KI++) { var K = KS[KI]; if (TB()) yield 'sol-doux';
        var F = new Float32Array(Wt * Ht); for (var j = 0; j < Wt * Ht; j++) F[j] = KD[j] === K ? 1 : 0;
        var md = document.createElement('canvas'); md.width = mw; md.height = mh; var mx = md.getContext('2d'), id = mx.createImageData(mw, mh), D = id.data;
        var rim = document.createElement('canvas'); rim.width = mw; rim.height = mh; var rx = rim.getContext('2d'), id2 = rx.createImageData(mw, mh), D2 = id2.data;
        var WX = new Float32Array(mw * 4), IX = new Int32Array(mw * 4), SX = new Float32Array(mw);
        for (var px = 0; px < mw; px++) { var fx0 = (px + .5) / S - .5, sx = 0; for (var ox = -1; ox <= 2; ox++) { var ti = Math.floor(fx0) + ox, w0 = Math.max(0, 1.25 - Math.abs(fx0 - ti)); WX[px * 4 + ox + 1] = w0; IX[px * 4 + ox + 1] = Math.max(0, Math.min(Wt - 1, ti)); sx += w0; } SX[px] = sx; }
        var HR = new Float32Array(Ht * mw); for (var tj0 = 0; tj0 < Ht; tj0++) { if (TB()) yield 'sol-flou'; for (var px = 0; px < mw; px++) { var hv = 0; for (var q4 = 0; q4 < 4; q4++) hv += WX[px * 4 + q4] * F[tj0 * Wt + IX[px * 4 + q4]]; HR[tj0 * mw + px] = hv / SX[px]; } }
        var rimA = K === 'path' ? (base.ash > base.grass | 0 ? 40 : 85) : K === 'sand' ? 50 : 18;
        for (var py = 0; py < mh; py++) { if (TB()) yield 'sol-masque'; var fy = (py + .5) / S - .5, wy = [], ty = [], swy = 0; for (var oy = -1; oy <= 2; oy++) { var tj = Math.floor(fy) + oy, w1 = Math.max(0, 1.25 - Math.abs(fy - tj)); wy.push(w1); ty.push(Math.max(0, Math.min(Ht - 1, tj)) * mw); swy += w1; }
          for (var px = 0; px < mw; px++) { var v = (wy[0] * HR[ty[0] + px] + wy[1] * HR[ty[1] + px] + wy[2] * HR[ty[2] + px] + wy[3] * HR[ty[3] + px]) / swy;
            v += (N1(px / S * 1.3, py / S * 1.3) - .5) * .34 + (N2(px / S * 4, py / S * 4) - .5) * .14;
            var a = Math.max(0, Math.min(1, (v - .44) / .1)), a2 = Math.max(0, Math.min(1, (v - .34) / .1)), o = (py * mw + px) * 4;
            D[o] = D[o + 1] = D[o + 2] = 255; D[o + 3] = a * 255; D2[o] = D2[o + 1] = D2[o + 2] = 0; D2[o + 3] = (a2 - a) * rimA; } }
        mx.putImageData(id, 0, 0); rx.putImageData(id2, 0, 0);
        var REF = []; for (var y3 = 0; y3 < Ht; y3++) { if (TB()) yield 'sol-dessous'; for (var i3 = 0; i3 < Wt; i3++) { if (KD[y3 * Wt + i3] !== K) continue; var nb = {}, best = null, bc = 0;
          for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) { var kk = kAt(i3 + dx2, y3 + dy2); if (kk !== K) { nb[kk] = (nb[kk] || 0) + 1; if (nb[kk] > bc) { bc = nb[kk]; best = kk; } } }
          if (best) REF.push([i3, y3, best]); } }
        LAY.push({ K: K, md: md, rim: rim, ref: REF }); } }
    // grandes taches de couleur (herbe jaunie, plus sombre, plus fraîche)
    var TCV = null; if (HD) { var cw = Wt * 4, ch = Ht * 4; TCV = document.createElement('canvas'); TCV.width = cw; TCV.height = ch; var tx2 = TCV.getContext('2d'), id3 = tx2.createImageData(cw, ch), D3 = id3.data, N3 = vnoise(21), N4 = vnoise(33);
      for (var py2 = 0; py2 < ch; py2++) { if (TB()) yield 'sol-taches'; for (var px2 = 0; px2 < cw; px2++) { var a1 = N3(px2 / 4 * .22, py2 / 4 * .22), a3 = N4(px2 / 4 * .5, py2 / 4 * .5), o2 = (py2 * cw + px2) * 4;
        var yel = Math.max(0, a1 - .55) * 2.2, drk = Math.max(0, .42 - a3) * 2.2; D3[o2] = 128 + yel * 70 - drk * 60; D3[o2 + 1] = 128 + yel * 40 - drk * 40; D3[o2 + 2] = 128 - yel * 60 - drk * 20; D3[o2 + 3] = 255; } }
      tx2.putImageData(id3, 0, 0); }
    // raccords avec les cartes voisines (taches du sol d'en face)
    var SOPS = []; if (HD && SEAMS.length) { var srr = 31; function R() { srr = (srr * 16807) % 2147483647; return srr / 2147483647; } var SD = 4;
      SEAMS.forEach(function (SM) { var horiz = SM.sd === 'e' || SM.sd === 'w', L = horiz ? Ht : Wt;
        for (var j2 = 0; j2 < L; j2++) { var oX = SM.sd === 'e' ? Wt : SM.sd === 'w' ? -1 : j2, oY = SM.sd === 's' ? Ht : SM.sd === 'n' ? -1 : j2, ka = SM.at(oX, oY); if (!SEAMOK[ka]) continue;
          for (var d3 = 0; d3 < SD; d3++) { var ti2 = SM.sd === 'e' ? Wt - 1 - d3 : SM.sd === 'w' ? d3 : j2, ty2 = SM.sd === 's' ? Ht - 1 - d3 : SM.sd === 'n' ? d3 : j2, k02 = KD[ty2 * Wt + ti2]; if (!k02 || k02 === ka || !SEAMOK[k02]) continue;
            var al = .5 * Math.pow(1 - d3 / SD, 1.4);
            for (var q5 = 0; q5 < 7; q5++) { var bx2 = (ti2 + R()) * TS, by2 = (ty2 + R()) * TS, rad2 = TS * (.18 + R() * .3), alp = al * (.6 + R() * .5), ry2 = rad2 * (.6 + R() * .5), rt2 = R() * 3; SOPS.push([ka, bx2, by2, rad2, ry2, rt2, alp]); }
            SOPS.push([ka, (ti2 + .5) * TS, (ty2 + .5) * TS, -TS, 0, 0, al * .35]); } } }); }
    // 2) les morceaux
    var LC = document.createElement('canvas'), CH = [];
    function ops(x, L, X0, Y0, X1, Y1) { for (var n = 0; n < L.length; n++) { var o = L[n]; if (o[3] < 0) { var hh = -o[3] / 2; if (o[1] + hh < X0 || o[1] - hh > X1 || o[2] + hh < Y0 || o[2] - hh > Y1) continue; x.globalAlpha = o[6]; x.fillStyle = pat(o[0]); x.fillRect(o[1] - hh, o[2] - hh, -o[3], -o[3]); continue; }
        if (o[1] + o[3] < X0 || o[1] - o[3] > X1 || o[2] + o[3] < Y0 || o[2] - o[3] > Y1) continue; x.globalAlpha = o[6]; x.fillStyle = pat(o[0]); x.beginPath(); x.ellipse(o[1], o[2], o[3], o[4], o[5], 0, 7); x.fill(); } x.globalAlpha = 1; }
    for (var cy0 = 0; cy0 < Ht; cy0 += GCK) for (var cx0 = 0; cx0 < Wt; cx0 += GCK) { if (TB()) yield 'sol-morceau';
      var cwT = Math.min(GCK, Wt - cx0), chT = Math.min(GCK, Ht - cy0), X0 = cx0 * TS, Y0 = cy0 * TS, CW = cwT * TS, CHh = chT * TS, c = ART.cv(CW, CHh), x = c.getContext('2d');
      x.setTransform(1, 0, 0, 1, -X0, -Y0);
      for (var ty3 = Math.max(0, cy0 - 1); ty3 < Math.min(Ht, cy0 + chT + 1); ty3++) for (var tx3 = Math.max(0, cx0 - 1); tx3 < Math.min(Wt, cx0 + cwT + 1); tx3++) { var k3 = KD[ty3 * Wt + tx3], t3 = m.rows[ty3][tx3];
        if (HD) { x.fillStyle = pat(k3); x.fillRect(tx3 * TS, ty3 * TS, TS, TS); } else x.drawImage(ART.tile(k3, k3 === 'gymfloor' ? m.floorV : (tx3 * 7 + ty3 * 13) % 3), tx3 * TS, ty3 * TS, TS, TS);
        if (t3 === 'p' && !FL.fin) { var gr = x.createRadialGradient(tx3 * TS + TS / 2, ty3 * TS + TS / 2, 2, tx3 * TS + TS / 2, ty3 * TS + TS / 2, TS / 2); gr.addColorStop(0, '#c0ff50'); gr.addColorStop(.6, '#60b020'); gr.addColorStop(1, 'rgba(60,120,20,0)'); x.fillStyle = gr; x.fillRect(tx3 * TS, ty3 * TS, TS, TS); }
        if (t3 === 'O' && m.inside) { x.fillStyle = '#c03860'; x.fillRect(tx3 * TS + 2, ty3 * TS + 4, TS - 4, TS - 8); x.fillStyle = '#f070a0'; x.fillRect(tx3 * TS + 4, ty3 * TS + 6, TS - 8, 2); } }
      if (HD) { ops(x, OPS, X0 - TS, Y0 - TS, X0 + CW + TS, Y0 + CHh + TS); if (TB()) yield 'sol-morceau-bords';
        var sx0 = X0 / TS * S, sy0 = Y0 / TS * S, sw0 = CW / TS * S, sh0 = CHh / TS * S;
        for (var li = 0; li < LAY.length; li++) { var Ly = LAY[li];
          for (var r2 = 0; r2 < Ly.ref.length; r2++) { var f = Ly.ref[r2]; if (f[0] < cx0 - 1 || f[0] > cx0 + cwT || f[1] < cy0 - 1 || f[1] > cy0 + chT) continue; x.fillStyle = pat(f[2]); x.fillRect(f[0] * TS, f[1] * TS, TS, TS); }
          if (LC.width !== CW) LC.width = CW; if (LC.height !== CHh) LC.height = CHh; var lx = LC.getContext('2d');
          lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'copy'; lx.fillStyle = pat(Ly.K); lx.setTransform(1, 0, 0, 1, -X0, -Y0); lx.fillRect(X0, Y0, CW, CHh); lx.setTransform(1, 0, 0, 1, 0, 0);
          lx.globalCompositeOperation = 'destination-in'; lx.imageSmoothingEnabled = true; lx.drawImage(Ly.md, sx0, sy0, sw0, sh0, 0, 0, CW, CHh); lx.globalCompositeOperation = 'source-over';
          x.imageSmoothingEnabled = true; x.drawImage(Ly.rim, sx0, sy0, sw0, sh0, X0, Y0, CW, CHh); x.drawImage(LC, 0, 0, CW, CHh, X0, Y0, CW, CHh);
          if (TB()) yield 'sol-morceau-couche'; }
        if (TCV) { x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = .55; x.imageSmoothingEnabled = true; x.drawImage(TCV, X0 / TS * 4, Y0 / TS * 4, CW / TS * 4, CHh / TS * 4, X0, Y0, CW, CHh); x.restore(); }
        if (SOPS.length) ops(x, SOPS, X0 - TS, Y0 - TS, X0 + CW + TS, Y0 + CHh + TS); }
      x.setTransform(1, 0, 0, 1, 0, 0); CH.push([cx0, cy0, cwT, chT, c]); }
    return { TS: TS, ch: CH, w: Wt, h: Ht };
  }


  // HEURE DE LA JOURNÉE (vraie heure de l'appareil, ?tod=19 pour tester) : aube, jour, coucher de soleil, nuit
  var TODK = [ // heure, couleur soleil, force soleil, ciel hémi, sol hémi, force hémi, brume, teinte image, fenêtres, hauteur soleil
    [0, 0xa8c0ff, .62, 0x8090d8, 0x404a68, 1.05, 0x22305a, [.9, .95, 1.1], 1, 10],
    [5.5, 0xa8c0ff, .62, 0x8090d8, 0x404a68, 1.05, 0x22305a, [.9, .95, 1.1], 1, 10],
    [7, 0xffd4b0, .9, 0xf8e4dc, 0x6a7a58, 1, 0xf4d0c8, [1.03, .99, .98], .3, 7],
    [9, 0xffe9c8, 1.12, 0xe8f0ff, 0x7c9c58, 1.08, -1, [1.035, 1.01, .955], 0, 14],
    [17, 0xffe9c8, 1.12, 0xe8f0ff, 0x7c9c58, 1.08, -1, [1.035, 1.01, .955], 0, 14],
    [19, 0xffb47a, .95, 0xffe2d0, 0x6a6048, 1, 0xf4b89a, [1.04, .99, .95], .45, 6],
    [20.6, 0xc8a0e0, .66, 0x9a88d0, 0x4a4460, 1, 0x5a4a88, [.96, .94, 1.07], .85, 7],
    [22, 0xa8c0ff, .62, 0x8090d8, 0x404a68, 1.05, 0x22305a, [.9, .95, 1.1], 1, 10],
    [24, 0xa8c0ff, .62, 0x8090d8, 0x404a68, 1.05, 0x22305a, [.9, .95, 1.1], 1, 10]];
  function todHour() { var q = /[?&]tod=([\d.]+)/.exec(location.search); if (q) return +q[1]; var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  function TOD() { var h = todHour(), i = 0; while (i < TODK.length - 2 && TODK[i + 1][0] <= h) i++; var A = TODK[i], Bk = TODK[i + 1], k = (h - A[0]) / Math.max(.01, Bk[0] - A[0]); k = k * k * (3 - 2 * k);
    function c(j) { if (A[j] < 0 || Bk[j] < 0) return A[j] < 0 && Bk[j] < 0 ? -1 : (A[j] < 0 ? Bk[j] : A[j]); return new T.Color(A[j]).lerp(new T.Color(Bk[j]), k).getHex(); }
    function n(j) { return A[j] + (Bk[j] - A[j]) * k; }
    return { h: h, sun: c(1), sunI: n(2), sky: c(3), gnd: c(4), hemiI: n(5), fog: c(6), tint: [0, 1, 2].map(function (q) { return A[7][q] + (Bk[7][q] - A[7][q]) * k; }), win: n(8), sunY: n(9), night: n(8) > .7, phase: h >= 20.6 || h < 6 ? 2 : (h >= 17.5 && h < 20.6) || (h >= 6 && h < 8) ? 1 : 0 }; }
  window.MM_TOD = TOD; var NIGHTM = [], TODS = null;
  // CHEMINS ORGANIQUES : bords arrondis et irréguliers (plus de coins carrés), liseré de terre sombre,
  // + grandes variations de teinte dans l'herbe (taches jaunies / plus foncées) comme les jeux récents
  function vnoise(seed) { var P = []; for (var i = 0; i < 512; i++) P.push(Math.abs(Math.sin(i * 127.1 + seed * 311.7) * 43758.5453) % 1);
    function h(ix, iy) { return P[((ix * 57 + iy * 131) % 512 + 512) % 512]; }
    return function (x, y) { var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }; }
  // meuble arrondi (bords biseautés)
  function rbox(g, w, h, d, mat, x, y, z, r) { r = r || Math.min(.05, w * .2, d * .2); var geo = G('rb' + w + '|' + h + '|' + d + '|' + r, function () { var sh = new T.Shape(), a = w / 2 - r, b = d / 2 - r; sh.moveTo(-a, -d / 2); sh.lineTo(a, -d / 2); sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -b); sh.lineTo(w / 2, b); sh.quadraticCurveTo(w / 2, d / 2, a, d / 2); sh.lineTo(-a, d / 2); sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, b); sh.lineTo(-w / 2, -b); sh.quadraticCurveTo(-w / 2, -d / 2, -a, -d / 2);
      var bv = Math.min(r * .6, h * .3), eg = new T.ExtrudeGeometry(sh, { depth: Math.max(.001, h - bv * 2), bevelEnabled: true, bevelThickness: bv, bevelSize: bv * .8, bevelSegments: 2, curveSegments: 4 }); eg.rotateX(-Math.PI / 2); eg.translate(0, bv - h / 2 + 0, 0); eg.computeVertexNormals(); return eg; });
    var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
  // texture peinte d'intérieur : papier peint à motif, lambris, carrelage
  function wallPaper(kind) { var key = 'wp' + kind; if (TXC[key]) return TXC[key]; var c = document.createElement('canvas'); c.width = 128; c.height = 128; var x = c.getContext('2d');
    var P = { house: ['#f4e6cc', '#ead8b8', '#d9b88a'], lab: ['#eef3f8', '#dfe8f0', '#b8c8d8'], center: ['#fde9f1', '#f8d4e4', '#f0a8c8'], shop: ['#e6f3ea', '#d4eadb', '#9ccaa8'], gym: ['#dcd4ec', '#cfc4e4', '#a898c8'], tower: ['#30244a', '#3a2c58', '#5a4a80'] }[kind] || ['#eeeeee', '#e0e0e0', '#c0c0c0'];
    x.fillStyle = P[0]; x.fillRect(0, 0, 128, 128);
    if (kind === 'house') { for (var i = 0; i < 128; i += 32) { x.fillStyle = P[1]; x.fillRect(i, 0, 16, 128); } x.fillStyle = P[2]; for (var yy = 8; yy < 128; yy += 32) for (var xx = 8; xx < 128; xx += 32) { x.beginPath(); x.arc(xx, yy, 3, 0, 7); x.fill(); x.beginPath(); x.arc(xx + 16, yy + 16, 2, 0, 7); x.fill(); } }
    else if (kind === 'center') { x.fillStyle = P[1]; for (var j = 0; j < 128; j += 16) x.fillRect(0, j, 128, 8); x.fillStyle = P[2]; for (var a = 0; a < 4; a++) for (var b2 = 0; b2 < 4; b2++) { var cx = a * 32 + 16, cy = b2 * 32 + 16; x.fillRect(cx - 4, cy - 1.5, 8, 3); x.fillRect(cx - 1.5, cy - 4, 3, 8); } }
    else if (kind === 'shop') { x.fillStyle = P[1]; for (var k = 0; k < 128; k += 32) for (var l = 0; l < 128; l += 32) if ((k + l) / 32 % 2) x.fillRect(k, l, 32, 32); x.strokeStyle = P[2]; x.lineWidth = 2; for (var m2 = 0; m2 <= 128; m2 += 32) { x.beginPath(); x.moveTo(m2, 0); x.lineTo(m2, 128); x.moveTo(0, m2); x.lineTo(128, m2); x.stroke(); } }
    else { x.strokeStyle = P[1]; x.lineWidth = 2; for (var n = 0; n < 128; n += 16) { x.beginPath(); x.moveTo(0, n); x.lineTo(128, n); x.stroke(); } x.fillStyle = P[2]; for (var o = 0; o < 128; o += 32) x.fillRect(o, 0, 2, 128); }
    var r = 7; for (var q = 0; q < 220; q++) { r = (r * 9301 + 49297) % 233280; x.fillStyle = 'rgba(0,0,0,' + (r / 233280 * .05) + ')'; x.fillRect((r * 7) % 128, (r * 13) % 128, 2, 2); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return (TXC[key] = t); }
  var TXC = {}, IWM = {};
  function shadeHex(h, k) { var c = new T.Color(h); c.offsetHSL(0, 0, k * .5); return c.getHex(); }
  function plant3d(g, px, pz, big) { var pot = new T.Mesh(G('ipot', function () { var gg = new T.CylinderGeometry(.2, .15, .34, 16); gg.translate(0, .17, 0); return gg; }), std(0xc86a40)); pot.position.set(px, 0, pz); pot.castShadow = true; g.add(pot); var rim = new T.Mesh(G('ipotr', function () { return new T.TorusGeometry(.2, .03, 6, 18); }), std(0xd8804e)); rim.rotation.x = Math.PI / 2; rim.position.set(px, .34, pz); g.add(rim);
    var soil = new T.Mesh(G('isoil', function () { return new T.CircleGeometry(.19, 14); }), std(0x4a3020)); soil.rotation.x = -Math.PI / 2; soil.position.set(px, .33, pz); g.add(soil);
    var LM = std(0x3ea048, { side: T.DoubleSide }), LM2 = std(0x5cc05a, { side: T.DoubleSide }), lg = G('ileaf', function () { var sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.13, .25, 0, .55); sh.quadraticCurveTo(-.13, .25, 0, 0); return new T.ShapeGeometry(sh, 6); });
    var pg = new T.Group(); pg.position.set(px, .33, pz); g.add(pg); var n = big ? 11 : 8; for (var i = 0; i < n; i++) { var lf = new T.Mesh(lg, i % 2 ? LM : LM2), a = i / n * 6.283 + i; lf.rotation.order = 'YXZ'; lf.rotation.set(-(.25 + (i % 3) * .22), a, 0); var sc = (big ? 1.25 : .9) * (.8 + (i % 4) * .1); lf.scale.set(sc, sc, sc); lf.castShadow = true; pg.add(lf); } sway(pg, .05); return pg; }
  function addBox(g, w, h, d, mat, x, y, z, shadow) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; } g.add(m); return m; }
  // bâtiments à forme UNIQUE (la même dans toutes les villes) : Centre = rotonde à dôme en Monstro-Ball, Boutique = marché à grand auvent rayé, Arène = colisée à colonnes et drapeaux
  function specialBld(b, hW, wallC, front, side) { var g = new T.Group(); mapG.add(g); var cx = b.x + b.w / 2, D = b.h - .2, cz = b.y + D / 2, fz = b.y + D, R = Math.min(b.w, D) / 2 - .05;
    function mesh(geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
    var fH = b.kind === 'shop' ? hW : hW * .72, fac;
    if (b.kind === 'shop') fac = mesh(new T.BoxGeometry(b.w, fH, .5), [side, side, side, side, front, side], cx, fH / 2, fz - .25);
    else { // porche d'entrée collé au bâtiment rond (plus de grand mur plat) : la porte + l'enseigne, un petit toit, deux colonnes
      R = Math.min(b.w, D) / 2 + .15; var pw = Math.min(2.4, b.w * .45); cz = fz - R - .55;
      fac = mesh(new T.BoxGeometry(pw, fH, 1.3), [side, side, side, side, front, side], cx, fH / 2, fz - .65);
      var cap2 = mesh(new T.BoxGeometry(pw + .5, .16, 1.6), std(b.kind === 'center' ? 0xe8386e : 0xffd040), cx, fH + .08, fz - .55);
      [-1, 1].forEach(function (q) { mesh(G('porchC', function () { return new T.CylinderGeometry(.09, .1, 1, 12); }), std(0xffffff), cx + q * (pw / 2 + .12), fH / 2, fz + .05).scale.y = fH; }); }
    if (b.kind === 'center') {
      mesh(G('rot', function () { return new T.CylinderGeometry(1, 1, 1, 40); }), std(0xfff0f6), cx, hW / 2, cz - .2).scale.set(R, hW, R);
      var band = mesh(G('rotb', function () { return new T.CylinderGeometry(1.01, 1.01, 1, 40, 1, true); }), std(0xe8386e), cx, hW - .12, cz - .2); band.scale.set(R, .24, R);
      var dm = new T.MeshStandardMaterial({ color: 0x2f7ae8, roughness: .25, metalness: .1, transparent: true }), dome = mesh(G('dome', function () { return new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); }), dm, cx, hW, cz - .2); dome.scale.set(R * 1.02, R * .9, R * 1.02);
      var ring = mesh(G('domer', function () { return new T.TorusGeometry(1, .06, 10, 40); }), std(0xffffff), cx, hW + .04, cz - .2); ring.rotation.x = Math.PI / 2; ring.scale.setScalar(R * 1.03);
      var btn = mesh(G('domeb', function () { return new T.CylinderGeometry(.3, .3, .12, 24); }), std(0xffffff), cx, hW + R * .45, cz - .2 + R * .8); btn.rotation.x = Math.PI / 2 - .6;
      for (var k = 0; k < 10; k++) { var a = k / 10 * 6.283; if (Math.sin(a) > .3) continue; var w = mesh(G('rwin', function () { return new T.BoxGeometry(.32, .6, .05); }), new T.MeshStandardMaterial({ color: 0x9fe0ff, emissive: 0x4080a0, emissiveIntensity: .3 }), cx + Math.cos(a) * R * 1.01, hW * .55, cz - .2 + Math.sin(a) * R * 1.01); w.lookAt(cx + Math.cos(a) * 9, hW * .55, cz - .2 + Math.sin(a) * 9); }
      return { rh: R * .9, roofMat: dm }; }
    if (b.kind === 'shop') {
      var body = mesh(new T.BoxGeometry(b.w, hW * .95, D - .5), side, cx, hW * .475, cz - .25);
      var rf = std(0x2f4f9a); mesh(new T.BoxGeometry(b.w + .3, .14, D + .2), rf, cx, hW * .95 + .07, cz);
      [[-1], [1]].forEach(function (q) { mesh(new T.BoxGeometry(.12, .3, D + .2), std(0xffffff), cx + q[0] * (b.w / 2 + .1), hW * .95 + .25, cz); }); mesh(new T.BoxGeometry(b.w + .3, .3, .12), std(0xffffff), cx, hW * .95 + .25, fz + .05);
      var stripes = (function () { var c = ART.cv(128, 32), x = c.getContext('2d'); for (var i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#2f6fd8'; x.fillRect(i * 16, 0, 16, 32); } var t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.repeat.set(Math.max(1, b.w / 2), 1); return t; })();
      var aw = mesh(G('saw' + b.w, function () { var gg = new T.CylinderGeometry(.55, .55, b.w + .2, 20, 1, true, 0, Math.PI); gg.rotateZ(Math.PI / 2); return gg; }), new T.MeshLambertMaterial({ map: stripes, side: T.DoubleSide }), cx, hW * .78, fz + .25); aw.scale.set(1, .5, .9);
      for (var p = 0; p < 4; p++) { var px = b.x + .3 + p * (b.w - .6) / 3; mesh(G('scr', function () { return new T.BoxGeometry(.3, .3, .3); }), std([0xffc040, 0x40c070, 0xff6080, 0x80c0ff][p]), px, .15, fz + .35); }
      return { rh: .5, roofMat: rf.clone ? rf : rf }; }
    // ARÈNE : colisée
    var wall = std(wallC || 0xded4ec); mesh(G('col', function () { return new T.CylinderGeometry(1, 1.05, 1, 36); }), wall, cx, hW * .55, cz - .2).scale.set(R * 1.05, hW * 1.1, R * 1.05);
    for (var i = 0; i < 14; i++) { var a2 = i / 14 * 6.283; var pil = mesh(G('cpil', function () { return new T.CylinderGeometry(.1, .12, 1, 10); }), std(0xffffff), cx + Math.cos(a2) * R * 1.1, hW * .55, cz - .2 + Math.sin(a2) * R * 1.1); pil.scale.y = hW * 1.1;
      var cren = mesh(G('ccr', function () { return new T.BoxGeometry(.3, .25, .3); }), wall, cx + Math.cos(a2 + .22) * R * 1.02, hW * 1.1 + .12, cz - .2 + Math.sin(a2 + .22) * R * 1.02); cren.rotation.y = -a2; }
    var topR = mesh(G('ctop', function () { return new T.TorusGeometry(1, .05, 8, 40); }), std(0xffd040), cx, hW * 1.1, cz - .2); topR.rotation.x = Math.PI / 2; topR.scale.setScalar(R * 1.06);
    var fc = [0xff4060, 0x40a0ff, 0xffd040, 0x60d060]; for (var f = 0; f < 4; f++) { var a3 = f / 4 * 6.283 + .4, fx = cx + Math.cos(a3) * R, fz2 = cz - .2 + Math.sin(a3) * R; mesh(G('fpole', function () { return new T.CylinderGeometry(.03, .03, 1.3, 6); }), std(0x605060), fx, hW * 1.1 + .65, fz2); var fl = mesh(G('flag', function () { return new T.PlaneGeometry(.55, .32); }), new T.MeshLambertMaterial({ color: fc[f], side: T.DoubleSide }), fx + .28, hW * 1.1 + 1.1, fz2); spinners.push && flags3.push(fl); }
    var emb = mesh(G('cemb', function () { return new T.CylinderGeometry(.45, .45, .1, 6); }), new T.MeshStandardMaterial({ color: 0xffd040, emissive: 0x6a4a00, emissiveIntensity: .4, metalness: .5, roughness: .35 }), cx, hW + .1, fz + .02); emb.rotation.x = Math.PI / 2;
    return { rh: .6, roofMat: wall }; }
  var flags3 = [];
  // FAÇADES : volets, jardinières fleuries, appuis, soubassement en pierre, chaînages d'angle, bordures de toit, plates-bandes
  function houseDeco(b, hW, rh, wallC) { var g = new T.Group(); mapG.add(g); var fz = b.y + b.h - .2, K = b.kind, wc = new T.Color(wallC);
    var stone = std(0x9a948a), trim = std(0xfaf6ee), wood = std(0x6a4a30), shC = new T.Color(['#3a7a5a', '#3a5a9a', '#9a3a4a', '#6a4a8a', '#2a6a7a'][(b.x + b.y) % 5]);
    addBox(g, b.w + .08, .26, b.h - .12, stone, b.x + b.w / 2, .13, b.y + (b.h - .2) / 2);
    [b.x + .04, b.x + b.w - .04].forEach(function (cx) { addBox(g, .1, hW, .1, trim, cx, hW / 2, fz + .0); addBox(g, .1, hW, .1, trim, cx, hW / 2, b.y + .04); });
    addBox(g, b.w + .1, .1, .08, trim, b.x + b.w / 2, hW - .04, fz + .02, false);
    var ov = b.h / 2 + .35, L = Math.hypot(ov, rh + .08), ang = Math.atan2(rh + .08, ov);
    [b.x - .26, b.x + b.w + .26].forEach(function (gx) { [-1, 1].forEach(function (sd) { var bd = addBox(g, .07, .1, L, std(0xf4f0e8), gx, hW + (rh - .08) / 2, b.y + (b.h - .2) / 2 + sd * ov / 2, false); bd.rotation.x = sd * ang; }); });
    addBox(g, b.w + .55, .09, .12, std(0x5a3a2a), b.x + b.w / 2, hW + rh + .02, b.y + (b.h - .2) / 2, false);
    if (b.doorX < 0) { } var shM = std(shC.getHex()), boxM = std(0x8a5a3a), FL = [0xff6a9a, 0xffe060, 0xffffff, 0xff9a40, 0xb070ff];
    for (var j = 0; j < b.w; j++) { if (j === b.doorX) continue; var painted = (j + b.x) % 2 === 0 || K !== 'house'; if (!painted) continue;
      var wx = b.x + j + .5, wy = hW * (1 - 52 / 128), ww = .6, wh = hW * 38 / 128;
      addBox(g, ww + .08, .06, .1, trim, wx, wy - wh / 2 - .03, fz + .05, false); addBox(g, ww + .04, .05, .06, trim, wx, wy + wh / 2 + .02, fz + .03, false);
      [-1, 1].forEach(function (sd) { addBox(g, .04, wh + .04, .05, trim, wx + sd * (ww / 2), wy, fz + .03, false); });
      if (K === 'house') { [-1, 1].forEach(function (sd) { var sh = addBox(g, .22, wh + .06, .04, shM, wx + sd * (ww / 2 + .14), wy, fz + .04, false); for (var sl = 0; sl < 4; sl++) addBox(g, .18, .015, .02, std(shC.clone().offsetHSL(0, 0, -.1).getHex()), wx + sd * (ww / 2 + .14), wy - wh / 2 + .08 + sl * (wh - .1) / 3, fz + .065, false); });
        addBox(g, ww + .04, .14, .18, boxM, wx, wy - wh / 2 - .13, fz + .1);
        for (var f = 0; f < 6; f++) { var fl = new T.Mesh(G('wfl', function () { return new T.IcosahedronGeometry(.055, 0); }), std(FL[(f + j + b.x) % 5])); fl.position.set(wx - .24 + f * .096, wy - wh / 2 - .02 + (f % 2) * .03, fz + .12 + (f % 2) * .04); g.add(fl); var lf = new T.Mesh(G('wlf', function () { return new T.IcosahedronGeometry(.06, 0); }), std(0x3e9a3e, { flatShading: true })); lf.position.set(wx - .2 + f * .08, wy - wh / 2 - .06, fz + .14); g.add(lf); } } }
    if (K === 'house') { // boîte aux lettres au coin de la maison (poteau, boîte arrondie, petit drapeau rouge)
      var mx = b.x + b.w - .12, mz = fz + .42, mb = new T.Group(); mb.position.set(mx, groundY(mx, mz), mz); g.add(mb);
      addBox(mb, .06, .62, .06, wood, 0, .31, 0); var bxm = std([0x3a6ad0, 0xd04040, 0x40a060, 0xe0a030][(b.x * 3 + b.y) % 4]);
      addBox(mb, .17, .14, .26, bxm, 0, .69, 0); var top = new T.Mesh(G('mbtop', function () { return new T.CylinderGeometry(.085, .085, .26, 12, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2); }), bxm); top.position.y = .76; mb.add(top);
      addBox(mb, .015, .14, .05, std(0xe02020), .095, .8, -.06); addBox(mb, .015, .05, .08, std(0xe02020), .095, .86, -.02); }
    if (K === 'house') { // petite barrière de jardin blanche le long des deux côtés de la maison (collée au mur, ne gêne aucun passage)
      var pkM = std(0xf6f2ea), rlM = std(0xe8e2d6), d0 = b.y + .15, d1 = fz + .3;
      [b.x - .16, b.x + b.w + .16].forEach(function (px) { for (var pz = d0; pz <= d1 + .001; pz += .22) { var pk = new T.Mesh(G('picket', function () { var gg = new T.BoxGeometry(.05, .4, .05); gg.translate(0, .2, 0); return gg; }), pkM); pk.position.set(px, groundY(px, pz), pz); pk.castShadow = true; g.add(pk); var tp = new T.Mesh(G('pickTop', function () { var gg = new T.ConeGeometry(.04, .08, 4); gg.rotateY(Math.PI / 4); gg.translate(0, .44, 0); return gg; }), pkM); tp.position.copy(pk.position); g.add(tp); }
        [.14, .3].forEach(function (ry) { addBox(g, .03, .04, d1 - d0 + .06, rlM, px + (px < b.x ? -.035 : .035), groundY(px, (d0 + d1) / 2) + ry, (d0 + d1) / 2, false); }); }); }
    if (K === 'house') for (var k = 0; k < b.w; k++) { if (k === b.doorX || Math.abs(k - b.doorX) === 0) continue; var bx = b.x + k + .5; var bu = new T.Mesh(G('hbush', function () { return new T.IcosahedronGeometry(.26, 1); }), std(k % 2 ? 0x3f9a44 : 0x4aa84a)); bu.scale.set(1.3, .8, .7); bu.position.set(bx, .2, fz + .16); bu.castShadow = true; g.add(bu); if ((k + b.y) % 2) { var fl2 = new T.Mesh(G('hfl', function () { return new T.IcosahedronGeometry(.06, 0); }), std(FL[(k + b.x) % 5])); fl2.position.set(bx + .1, .38, fz + .25); g.add(fl2); } }
    return g; }
  function buildingFront(b) {
    var K = b.kind, c = ART.cv(b.w * 64, 128), x = c.getContext('2d'), base = b.wallc || { house: '#f0e2c6', lab: '#e8eef6', center: '#fffaf6', shop: '#f4f8ff', gym: '#ded4ec', base: '#2a2238' }[K] || '#eee';
    x.fillStyle = base; x.fillRect(0, 0, c.width, 128);
    x.fillStyle = 'rgba(0,0,0,.07)'; for (var yy = 0; yy < 128; yy += 16) x.fillRect(0, yy, c.width, 2);
    if (K === 'center') { x.fillStyle = '#e8386e'; x.fillRect(0, 92, c.width, 26); x.fillStyle = '#fff'; x.fillRect(0, 92, c.width, 3); }
    if (K === 'shop') { x.fillStyle = '#2f6fd8'; x.fillRect(0, 92, c.width, 26); x.fillStyle = '#fff'; x.fillRect(0, 92, c.width, 3); }
    x.fillStyle = K === 'base' ? '#140c20' : '#7a5a3a'; x.fillRect(0, 118, c.width, 10);
    var doorX = -1, RWS = (CURM && CURM.ghost) ? CURM.rows : MAPS[b.mapid].rows; for (var i = 0; i < b.w; i++) if (RWS[b.y + b.h - 1][b.x + i] === 'D') doorX = i;
    b.doorX = doorX;
    for (var j = 0; j < b.w; j++) {
      if (j === doorX) {
        var glass = K === 'center' || K === 'shop' || K === 'lab';
        x.fillStyle = '#3a2a1e'; x.fillRect(j * 64 + 4, 30, 56, 98);   // cadre sombre
        x.fillStyle = glass ? '#8fd8ff' : K === 'gym' ? '#5a3a80' : K === 'base' ? '#7020c0' : '#9a5a32'; x.fillRect(j * 64 + 9, 35, 46, 88);
        if (glass) { x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(j * 64 + 12, 38, 8, 80); x.fillStyle = '#3a4a5a'; x.fillRect(j * 64 + 31, 35, 2, 88); }
        else { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(j * 64 + 14, 42, 16, 32); x.fillRect(j * 64 + 34, 42, 16, 32); x.fillRect(j * 64 + 14, 80, 16, 36); x.fillRect(j * 64 + 34, 80, 16, 36); x.fillStyle = '#f8d040'; x.beginPath(); x.arc(j * 64 + 47, 82, 3.5, 0, 6.3); x.fill(); }
        continue;
      }
      if ((j + b.x) % 2 === 0 || K !== 'house') { x.fillStyle = '#5a4030'; x.fillRect(j * 64 + 14, 34, 36, 36); x.fillStyle = K === 'base' ? '#a050ff' : '#9cd8ff'; x.fillRect(j * 64 + 17, 37, 30, 30); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(j * 64 + 19, 39, 8, 26); x.fillStyle = '#5a4030'; x.fillRect(j * 64 + 31, 37, 2, 30); x.fillRect(j * 64 + 17, 51, 30, 2);
        if (K === 'house') { x.fillStyle = '#e05878'; x.fillRect(j * 64 + 12, 72, 40, 8); x.fillStyle = '#f8a0c0'; for (var f = 0; f < 5; f++) x.fillRect(j * 64 + 14 + f * 8, 68, 4, 4); } }
    }
    // carte des fenêtres allumées la nuit
    var e = ART.cv(b.w * 64, 128), ex = e.getContext('2d'); ex.fillStyle = '#000'; ex.fillRect(0, 0, e.width, 128); ex.fillStyle = K === 'base' ? '#c060ff' : '#ffc070';
    for (var j2 = 0; j2 < b.w; j2++) { if (j2 === doorX) { if (K === 'center' || K === 'shop' || K === 'lab') ex.fillRect(j2 * 64 + 9, 35, 46, 88); continue; } if ((j2 + b.x) % 2 === 0 || K !== 'house') { if ((j2 * 7 + b.x * 3 + b.y) % 5 !== 0 || K !== 'house') { ex.fillRect(j2 * 64 + 17, 37, 30, 30); } } }
    b._em = tex(e);
    return tex(c);
  }
  // enseigne (au-dessus de la porte ou sur le toit) : texte + logo
  function signTex(label, kind) {
    var c = ART.cv(512, 128), x = c.getContext('2d');
    var bg = kind === 'center' ? ['#ff5c8e', '#d81e5e'] : kind === 'shop' ? ['#4a8cff', '#1a4fc0'] : kind === 'gym' ? ['#6a50c0', '#3a2a80'] : kind === 'base' ? ['#9a40ff', '#5010a0'] : kind === 'pension' ? ['#ff8ab8', '#d04880'] : ['#4a80d0', '#2a50a0'];
    var gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); x.fillStyle = gr;
    x.beginPath(); x.moveTo(24, 6); x.lineTo(488, 6); x.quadraticCurveTo(506, 6, 506, 24); x.lineTo(506, 104); x.quadraticCurveTo(506, 122, 488, 122); x.lineTo(24, 122); x.quadraticCurveTo(6, 122, 6, 104); x.lineTo(6, 24); x.quadraticCurveTo(6, 6, 24, 6); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 7; x.stroke();
    var lx = 70;
    if (kind === 'center') { x.fillStyle = '#fff'; x.beginPath(); x.arc(lx, 64, 40, 0, 6.3); x.fill(); x.fillStyle = '#e8386e'; x.fillRect(lx - 10, 40, 20, 48); x.fillRect(lx - 24, 54, 48, 20); }
    else if (kind === 'shop') { x.fillStyle = '#fff'; x.beginPath(); x.arc(lx, 64, 40, 0, 6.3); x.fill(); x.fillStyle = '#2f7ff0'; x.beginPath(); x.arc(lx, 64, 34, Math.PI, 0); x.fill(); x.fillStyle = '#1a2a40'; x.fillRect(lx - 34, 61, 68, 6); x.fillStyle = '#fff'; x.beginPath(); x.arc(lx, 64, 11, 0, 6.3); x.fill(); x.strokeStyle = '#1a2a40'; x.lineWidth = 4; x.stroke(); }
    else if (kind === 'pension') { x.fillStyle = '#fffaf0'; x.beginPath(); x.ellipse(lx, 66, 30, 40, 0, 0, 7); x.fill(); x.strokeStyle = '#7a3050'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#ff8ab8'; [[-10, 48, 8], [10, 72, 10], [-8, 86, 6]].forEach(function (q) { x.beginPath(); x.arc(lx + q[0], q[1], q[2], 0, 7); x.fill(); }); }
    else lx = 0;
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold ' + (label.length > 8 ? 44 : 54) + 'px "Luckiest Guy", "Arial Black", sans-serif';
    x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowOffsetY = 4; x.fillText(label, lx ? 290 : 256, 68);
    return tex(c);
  }
  var rtc = {};
  function roofTex(col) {
    if (rtc[col]) return rtc[col];
    var c = ART.cv(64), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 64, 64);
    for (var y = 0; y < 64; y += 8) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, y + 6, 64, 2); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, y, 64, 1); for (var i = (y / 8 % 2) * 6; i < 64; i += 12) { x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(i, y, 1, 8); } }
    var t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1.2, 1.2); return (rtc[col] = t);
  }
  var geo = {};
  function G(k, f) { return geo[k] || (geo[k] = f()); }
  // VENT : herbes et fleurs qui ondulent (dans le shader), arbres qui se balancent doucement
  function windify(mat, amp) { mat.onBeforeCompile = function (sh) { sh.uniforms.uWind = WIND; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wpW = vec4(position, 1.0);\n #ifdef USE_INSTANCING\n wpW = instanceMatrix * wpW;\n #endif\n wpW = modelMatrix * wpW; float hW = max(position.y, 0.0); float gW = sin(uWind * 1.6 + wpW.x * .55 + wpW.z * .35) * .7 + sin(uWind * 3.7 + wpW.x * 1.7) * .3; transformed.x += gW * hW * ' + amp.toFixed(3) + '; transformed.z += cos(uWind * 1.2 + wpW.z * .6) * hW * ' + (amp * .4).toFixed(3) + ';'); }; mat.customProgramCacheKey = function () { return 'wind' + amp; }; return mat; }
  function sway(g, a) { g.userData.sw = { a: a || .035, ph: Math.random() * 6.28, r: null }; SWAY.push(g); return g; }
  // ---- ARBRES façon remake : tronc évasé avec branches, feuillage en touffes bombées (dégradé sombre en bas / clair en haut), sapins à étages dentelés ----
  var GOX = 0, GOY = 0; // décalage des tirages : la bande voisine garde les tirages de SA carte (rien ne bouge au passage)
  function hsh3(x, y, z) { x += GOX; y += GOY; var v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return v - Math.floor(v); }
  function mergeGeos(list) { var P = [], N = [], C = []; list.forEach(function (g) { g = g.index ? g.toNonIndexed() : g; var p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color ? g.attributes.color.array : null; for (var i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); C.push(c ? c[i] : 1); } });
    var o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); o.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return o; }
  function puffGeo(r, seed, cLo, cHi, y0, y1) { var g = new T.IcosahedronGeometry(r, 3), ps = g.attributes.position, v = new T.Vector3(), cols = [], a = new T.Color(cLo), b = new T.Color(cHi), q = new T.Color();
    for (var i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i); var n = v.clone().normalize(), k = 1 + (hsh3(Math.round(n.x * 5) + seed, Math.round(n.y * 5), Math.round(n.z * 5)) - .5) * .22 + Math.sin(n.x * 6 + seed) * Math.cos(n.z * 5) * .05; if (n.y < -.3) k *= .82 + (n.y + 1) * .25; v.multiplyScalar(k); ps.setXYZ(i, v.x, v.y, v.z); }
    var nm = new Float32Array(ps.count * 3); for (var j = 0; j < ps.count; j++) { v.fromBufferAttribute(ps, j).normalize(); nm[j * 3] = v.x; nm[j * 3 + 1] = v.y * .9 + .1; nm[j * 3 + 2] = v.z; } g.setAttribute('normal', new T.BufferAttribute(nm, 3)); return g; }
  function paint(g, ox, oy, oz, cLo, cHi, y0, y1) { g.translate(ox, oy, oz); var ps = g.attributes.position, a = new T.Color(cLo), b = new T.Color(cHi), q = new T.Color(), cols = []; for (var i = 0; i < ps.count; i++) { var t = Math.max(0, Math.min(1, (ps.getY(i) - y0) / (y1 - y0))); t = t * t * (3 - 2 * t); q.copy(a).lerp(b, t); var j = (hsh3(ps.getX(i), ps.getY(i), ps.getZ(i)) - .5) * .06; cols.push(q.r + j, q.g + j, q.b + j); } g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); return g; }
  var TREEM = {};
  function treeGeo(kind, col, v) { var key = kind + '|' + col + '|' + v; if (TREEM[key]) return TREEM[key]; var base = new T.Color(col), lo = base.clone().offsetHSL(.02, .05, -.16), hi = base.clone().offsetHSL(-.03, .02, .14), out;
    if (kind === 'pine') { var L = []; for (var i = 0; i < 4; i++) { var r = .7 - i * .15, h = .62, cg = new T.ConeGeometry(r, h, 12, 2, true), ps = cg.attributes.position; for (var k = 0; k < ps.count; k++) { var y = ps.getY(k); if (y < -h / 2 + .01) { var ang = Math.atan2(ps.getZ(k), ps.getX(k)); var dd = 1 + .16 * Math.sin(ang * 6 + i + v); ps.setX(k, ps.getX(k) * dd); ps.setZ(k, ps.getZ(k) * dd); ps.setY(k, y - .06 * Math.abs(Math.sin(ang * 6 + i))); } }
        cg.computeVertexNormals(); var bot = new T.CircleGeometry(r * .95, 12); bot.rotateX(Math.PI / 2); bot.translate(0, -h / 2 + .02, 0); L.push(paint(cg, 0, .78 + i * .36, 0, lo.getHex(), hi.getHex(), .4, 2.1)); L.push(paint(bot, 0, .78 + i * .36, 0, lo.clone().offsetHSL(0, 0, -.08).getHex(), lo.getHex(), 0, 3)); }
      out = mergeGeos(L); }
    else { var L2 = [], P = [[0, 1.12, 0, .48], [.34, .98, .1, .34], [-.32, 1.0, -.06, .36], [.08, 1.0, -.34, .33], [-.06, .98, .33, .32], [.12, 1.42, .04, .32], [-.16, 1.34, -.12, .27], [.26, 1.28, -.2, .24]];
      P.forEach(function (q, i) { var r2 = q[3] * (1 + ((v + i) % 3) * .06); L2.push(paint(puffGeo(r2, v * 7 + i, 0, 0), q[0], q[1], q[2], lo.getHex(), hi.getHex(), .65, 1.7)); }); out = mergeGeos(L2); }
    return (TREEM[key] = out); }

  // ---------- SAPINS ET HAUTES HERBES façon remake (étages touffus en dents de scie, touffes de feuilles) ----------
  function pineGeo2(col, v) { var key = 'p2|' + col + '|' + v; if (TREEM[key]) return TREEM[key]; var base = new T.Color(col), dk = base.clone().offsetHSL(.03, .05, -.2), mid = base.clone(), hi = base.clone().offsetHSL(-.04, .06, .17), tip = base.clone().offsetHSL(-.06, .1, .27), L = [], q = new T.Color();
    var NT = 5; for (var i = 0; i < NT; i++) { var R = (1.02 - i * .17) * (1 + (v % 3) * .03), h = .78, y0 = .5 + i * .43, lob = 9 + (i % 2), cg = new T.ConeGeometry(R, h, GQ === 0 ? 20 : GQ === 1 ? 36 : 54, GQ === 0 ? 2 : 4, true), ps = cg.attributes.position, cols = [];
      for (var k = 0; k < ps.count; k++) { var x = ps.getX(k), y = ps.getY(k), z = ps.getZ(k), a = Math.atan2(z, x), t = (y + h / 2) / h, lb = Math.pow(Math.max(0, Math.cos(a * lob + i * 1.7 + v)), 2), rr = Math.sqrt(x * x + z * z);
        var grow = 1 + lb * .16 * (1 - t) + (hsh3(Math.round(a * 20), i, v) - .5) * .05; x *= grow; z *= grow; y -= lb * .1 * (1 - t) * (1 - t); ps.setXYZ(k, x, y, z);
        var tt = Math.min(1, t * 1.2); q.copy(dk).lerp(mid, Math.min(1, tt * 1.6)); if (tt > .55) q.lerp(hi, (tt - .55) / .45 * .8); q.lerp(tip, lb * (1 - t) * .55); cols.push(q.r, q.g, q.b); }
      cg.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); cg.computeVertexNormals(); var nm = cg.attributes.normal; for (var n2 = 0; n2 < nm.count; n2++) { nm.setY(n2, nm.getY(n2) * .6 + .45); } cg.translate(0, y0 + h / 2, 0);
      var bot = new T.CircleGeometry(R * 1.05, GQ === 0 ? 10 : 24); bot.rotateX(Math.PI / 2); bot.translate(0, y0 + .02, 0); var bc = []; for (var b = 0; b < bot.attributes.position.count; b++) bc.push(dk.r * .7, dk.g * .7, dk.b * .7); bot.setAttribute('color', new T.Float32BufferAttribute(bc, 3));
      L.push(cg, bot); }
    return (TREEM[key] = mergeGeos(L)); }
  var TRUNKG = null; function trunkGeo() { if (TRUNKG) return TRUNKG; var pts = [[.2, 0], [.15, .07], [.12, .3], [.1, .7]].map(function (q) { return new T.Vector2(q[0], q[1]); }); return (TRUNKG = new T.LatheGeometry(pts, 9)); }
  function crownMat() { return TREEM.mi || (TREEM.mi = windify(new T.MeshLambertMaterial({ vertexColors: true }), .028)); }
  // forêt instanciée : liste [x, z, échelle, rotation], une seule passe de dessin par sorte d'arbre
  function forestInst(list, kind, col) { if (!list.length) return; if (!BARK) BARK = std(0x7a5236); var M = new T.Matrix4(), qq = new T.Quaternion(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0), p = new T.Vector3();
    var groups = {}; list.forEach(function (e) { var vv = e[4] || 0; (groups[vv] = groups[vv] || []).push(e); });
    Object.keys(groups).forEach(function (vv) { var L = groups[vv], cg = kind === 'pine' ? pineGeo2(col, +vv) : treeGeo('round', col, +vv), cr = new T.InstancedMesh(cg, crownMat(), L.length), tr = new T.InstancedMesh(trunkGeo(), BARK, L.length);
      L.forEach(function (e, i) { qq.setFromAxisAngle(up, e[3]); sc.set(e[2], e[2] * (kind === 'pine' ? 1.08 : 1), e[2]); p.set(e[0], e.y || 0, e[1]); M.compose(p, qq, sc); cr.setMatrixAt(i, M); tr.setMatrixAt(i, M); });
      cr.castShadow = GQ > 0; cr.receiveShadow = true; tr.castShadow = false; cr.userData.shared = tr.userData.shared = true; mapG.add(cr); mapG.add(tr); }); }
  // touffe de hautes herbes : feuilles courbées en rosette (dégradé sombre en bas, clair au bout)
  function grassClumpGeo(pal, n, seed) { var key = 'gc|' + pal.join(',') + '|' + n + '|' + seed; if (TREEM[key]) return TREEM[key]; var L = [], dk = new T.Color(pal[0]), md = new T.Color(pal[1]), tp = new T.Color(pal[2]), q = new T.Color(), r = seed * 7 + 3;
    function rnd() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (var i = 0; i < n; i++) { var hgt = .46 + rnd() * .3, wd = .17 + rnd() * .08, g = new T.PlaneGeometry(wd, hgt, 2, 5); g.translate(0, hgt / 2, 0); var ps = g.attributes.position, cols = [], bend = .25 + rnd() * .3;
      for (var k = 0; k < ps.count; k++) { var x = ps.getX(k), y = ps.getY(k), t = y / hgt; x *= (1 - t * t) * 1.15 + .02; ps.setXYZ(k, x, y, Math.pow(t, 2) * bend * hgt + Math.abs(x) * -.25); q.copy(dk).lerp(md, Math.min(1, t * 1.7)); if (t > .55) q.lerp(tp, (t - .55) / .45); cols.push(q.r, q.g, q.b); }
      g.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); var a = i / n * 6.283 + rnd() * .5, rad = rnd() * .3; g.rotateX(-.15 - rnd() * .25); g.rotateY(a); g.translate(Math.cos(a) * rad, 0, Math.sin(a) * rad); g.computeVertexNormals(); var nm = g.attributes.normal; for (var j = 0; j < nm.count; j++) { nm.setXYZ(j, nm.getX(j) * .3, .9, nm.getZ(j) * .3); } L.push(g); }
    return (TREEM[key] = mergeGeos(L)); }
  function grassMat() { if (TREEM.gm) return TREEM.gm; var gm = windify(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), .3), ob = gm.onBeforeCompile;
    // brins vus de dos : même lumière que de face (sinon les petites touffes deviennent des points noirs)
    gm.onBeforeCompile = function (sh) { ob(sh); sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront'); };
    gm.customProgramCacheKey = function () { return 'grassFB'; }; return (TREEM.gm = gm); }
  function tallGrass(tufts, m) { var pal = m.tox ? [0x3a2a50, 0x6a4a8a, 0xa888d0] : m.biome === 'desert' ? [0x8a6a28, 0xc8a048, 0xf0d888] : [0x1f6a22, 0x3aa23a, 0x9ae860], n = GQ === 0 ? 9 : GQ === 1 ? 15 : 22, per = GQ === 0 ? 1 : 2;
    var vars = [0, 1, 2].map(function (sd) { return grassClumpGeo(pal, n, sd); }), lists = [[], [], []], M = new T.Matrix4(), qq = new T.Quaternion(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0), p = new T.Vector3();
    for (var i = 0; i < tufts.length; i += 2) for (var j = 0; j < per; j++) { var h = hsh3(tufts[i], tufts[i + 1], j); lists[Math.floor(h * 3) % 3].push([tufts[i] + (per > 1 ? (j ? .18 : -.18) : 0) + (h - .5) * .15, tufts[i + 1] + (per > 1 ? (j ? -.15 : .15) : 0), (per > 1 ? .9 : 1.15) + h * .25, h * 6.28]); }
    lists.forEach(function (L, k) { if (!L.length) return; var im = new T.InstancedMesh(vars[k], grassMat(), L.length); L.forEach(function (e, i2) { qq.setFromAxisAngle(up, e[3]); sc.set(e[2], e[2], e[2]); p.set(e[0], 0, e[1]); M.compose(p, qq, sc); im.setMatrixAt(i2, M); }); im.receiveShadow = true; im.userData.shared = true; mapG.add(im); grassIM = im; }); }
  var BARK = null;
  function treeMesh(kind, col) { var g = new T.Group(), v = Math.floor(Math.random() * 3);
    if (!BARK) BARK = std(0x7a5236);
    var trunk = new T.Mesh(G('trunk2', function () { var pts = [[.17, 0], [.12, .08], [.1, .3], [.085, .62], [.07, .9]].map(function (q) { return new T.Vector2(q[0], q[1]); }); return new T.LatheGeometry(pts, 8); }), BARK); trunk.castShadow = true; g.add(trunk);
    if (kind !== 'pine') [-1, 1].forEach(function (sd) { var br = new T.Mesh(G('branch', function () { var c = new T.CylinderGeometry(.03, .05, .4, 6); c.translate(0, .2, 0); return c; }), BARK); br.position.set(sd * .04, .62, 0); br.rotation.z = -sd * .7; g.add(br); });
    var mat = TREEM['m'] || (TREEM['m'] = new T.MeshLambertMaterial({ vertexColors: true }));
    var cr = new T.Mesh(kind === 'pine' ? pineGeo2(col, v) : treeGeo(kind, col, v), mat); cr.castShadow = true; cr.receiveShadow = true; g.add(cr);
    return sway(g);
  }
  // ---- décor mexicain / Mad Max ----
  function cactus3d(v) {
    var g = new T.Group(), mat = std(v === 1 ? 0x4a9a50 : 0x3e8a48, { flatShading: true }), h = 1.3 + v * .25;
    var tr = new T.Mesh(G('cact', function () { return new T.CylinderGeometry(.2, .24, 1, 8); }), mat); tr.scale.y = h; tr.position.y = h / 2; tr.castShadow = true; g.add(tr);
    var top = new T.Mesh(G('cactt', function () { return new T.SphereGeometry(.2, 8, 6); }), mat); top.position.y = h; g.add(top);
    [[-1, .55], [1, .8]].forEach(function (q, i) { if (v === 2 && i) return; var a = new T.Group(); var h1 = new T.Mesh(G('cacth', function () { return new T.CylinderGeometry(.11, .11, .32, 7); }), mat); h1.rotation.z = Math.PI / 2; h1.position.x = q[0] * .3; a.add(h1); var u = new T.Mesh(G('cactu', function () { return new T.CylinderGeometry(.11, .12, .5, 7); }), mat); u.position.set(q[0] * .45, .25, 0); a.add(u); var ut = new T.Mesh(G('cactut', function () { return new T.SphereGeometry(.11, 7, 5); }), mat); ut.position.set(q[0] * .45, .5, 0); a.add(ut); a.position.y = h * q[1]; a.traverse(function (o) { o.castShadow = true; }); g.add(a); });
    if (v === 1) { var fl = new T.Mesh(G('cactf', function () { return new T.SphereGeometry(.09, 6, 4); }), std(0xff5a8a)); fl.position.y = h + .18; g.add(fl); }
    return g;
  }
  function palm3d() {
    var g = new T.Group(), tm = std(0x9a7048, { flatShading: true }), lm = new T.MeshLambertMaterial({ color: 0x3aa048, side: T.DoubleSide });
    for (var i = 0; i < 6; i++) { var s = new T.Mesh(G('palms', function () { return new T.CylinderGeometry(.11, .14, .36, 7); }), tm); s.position.set(Math.sin(i * .3) * .18, .18 + i * .33, 0); s.rotation.z = -i * .06; s.castShadow = true; g.add(s); }
    var lg = G('palml', function () { var q = new T.PlaneGeometry(1.4, .36, 4, 1); var p = q.attributes.position; for (var k = 0; k < p.count; k++) { var xx = p.getX(k); p.setY(k, p.getY(k) * (1 - Math.abs(xx) / .9)); p.setZ(k, -Math.pow(xx, 2) * .35); } q.translate(.7, 0, 0); q.computeVertexNormals(); return q; });
    for (var j = 0; j < 7; j++) { var l = new T.Mesh(lg, lm); l.position.set(.34, 2.05, 0); l.rotation.set(-.5, j / 7 * 6.28, -.25); l.castShadow = true; g.add(l); }
    [[.28, 1.95, .08], [.36, 1.92, -.08]].forEach(function (c) { var co = new T.Mesh(G('coco', function () { return new T.SphereGeometry(.09, 6, 5); }), std(0x5a3a20)); co.position.set(c[0], c[1], c[2]); g.add(co); });
    return sway(g);
  }
  // plante tropicale : bananier (grandes feuilles courbées), monstera (feuilles rondes), hibiscus (fleurs)
  function leafGeo(L, W2, bend, k) { return G('tleaf' + L + '|' + W2 + '|' + bend + '|' + k, function () { var g = new T.PlaneGeometry(W2, L, 4, 10); g.translate(0, L / 2, 0); var p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), t = y / L, w = Math.sin(t * Math.PI) * (k ? (1 - t * .3) : 1); p.setX(i, x * w * (k ? 1.6 : 1)); p.setZ(i, -Math.pow(t, 2) * bend * L + Math.abs(x) * .25); } g.computeVertexNormals(); return g; }); }
  var TPM = null;
  function tropical3d(v) { var g = new T.Group(); if (!TPM) TPM = { leaf: new T.MeshLambertMaterial({ color: 0x3aa84a, side: T.DoubleSide }), leaf2: new T.MeshLambertMaterial({ color: 0x2f8a40, side: T.DoubleSide }), stem: std(0x6a8a3a), red: std(0xff3a6a), yel: std(0xffd040), pink: std(0xff7ab0) };
    if (v === 0) { var st = new T.Mesh(G('banst', function () { return new T.CylinderGeometry(.06, .09, .8, 8); }), TPM.stem); st.position.y = .4; st.castShadow = true; g.add(st);
      for (var i = 0; i < 6; i++) { var l = new T.Mesh(leafGeo(1.1, .34, .55, 0), i % 2 ? TPM.leaf : TPM.leaf2); l.position.y = .75; l.rotation.set(-.55 - (i % 2) * .2, i / 6 * 6.283, 0); l.castShadow = true; g.add(l); } }
    else if (v === 1) { for (var j = 0; j < 8; j++) { var l2 = new T.Mesh(leafGeo(.6, .5, .4, 1), j % 2 ? TPM.leaf : TPM.leaf2); l2.position.y = .05; l2.rotation.set(-.9 + (j % 3) * .25, j / 8 * 6.283, 0); l2.castShadow = true; g.add(l2); } }
    else { for (var k = 0; k < 9; k++) { var l3 = new T.Mesh(leafGeo(.5, .16, .3, 0), TPM.leaf2); l3.position.y = .05; l3.rotation.set(-.8, k / 9 * 6.283, 0); g.add(l3); } [[.12, .42, .05], [-.1, .36, .1], [0, .45, -.12], [.15, .3, -.1]].forEach(function (q, n) { var f = new T.Group(); for (var pt = 0; pt < 5; pt++) { var pe = new T.Mesh(G('hibp', function () { return new T.SphereGeometry(.07, 8, 6); }), n % 2 ? TPM.red : TPM.pink); pe.scale.set(1, .35, .6); pe.position.set(Math.cos(pt * 1.257) * .06, 0, Math.sin(pt * 1.257) * .06); pe.rotation.y = -pt * 1.257; f.add(pe); } var cc = new T.Mesh(G('hibc', function () { return new T.SphereGeometry(.025, 6, 4); }), TPM.yel); f.add(cc); f.position.set(q[0], q[1], q[2]); g.add(f); }); }
    return sway(g); }
  // PORTAIL d'entrée de route / forêt (arche arrondie + panneau avec le nom de la destination)
  function gateTex(txt, sub) { var c = ART.cv(512, 160), x = c.getContext('2d'); x.fillStyle = '#7a4f2a'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#9a6a3c'; for (var i = 0; i < 5; i++) x.fillRect(0, i * 32 + 2, 512, 26); x.strokeStyle = '#4a2e16'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 150);
    x.fillStyle = '#fff6dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 46px "Arial Black", sans-serif'; x.fillText(txt, 256, sub ? 62 : 82); if (sub) { x.font = 'bold 28px Arial, sans-serif'; x.fillStyle = '#ffd98a'; x.fillText(sub, 256, 118); } return tex(c); }
  function gates(m) { var it = gatesG(m), r; do { r = it.next(); } while (!r.done); }
  function* gatesG(m) {
    if (m.inside || !m.edge) return;
    var walk = function (c) { return c && '#~FrKkXcHTBbPMwVSYLWRZJQ'.indexOf(c) < 0; };
    var GTF = Object.keys(m.edge).map(function (side) { return function () {
      var e = m.edge[side], dst = MAPS[e.to]; if (!dst) return; if (!dst.inside && !dst.dark && dst.id !== 'grotte' && dst.id < m.id) return; var cells = [];
      if (side === 'n' || side === 's') { var yy = side === 'n' ? 0 : m.h - 1; for (var x = 0; x < m.w; x++) if (walk(m.rows[yy][x])) cells.push(x); }
      else { var xx = side === 'w' ? 0 : m.w - 1; for (var y = 0; y < m.h; y++) if (walk(m.rows[y][xx])) cells.push(y); }
      if (!cells.length) return;
      var a = cells[0], b = cells[cells.length - 1], mid = (a + b + 1) / 2, span = Math.max(2.2, b - a + 1.4);
      var forest = /jungle|pine/.test(dst.biome || '') || /jungle|pine/.test(m.biome || '') || /Bois|Forêt/.test(dst.name);
      var gg = new T.Group(), wood = std(0x7a4f2a, { flatShading: true }), R = span / 2, H = 2.1;
      [-R, R].forEach(function (px) { var p = new T.Mesh(G('gpost', function () { return new T.CylinderGeometry(.14, .17, H, 8); }), wood); p.position.set(px, H / 2, 0); p.castShadow = true; gg.add(p);
        var st = new T.Mesh(G('gstone', function () { return new T.CylinderGeometry(.26, .3, .3, 8); }), std(0x9a9a92, { flatShading: true })); st.position.set(px, .15, 0); gg.add(st); });
      var arc = new T.Mesh(new T.TorusGeometry(R, .13, 8, 24, Math.PI), wood); arc.position.y = H; arc.castShadow = true; gg.add(arc);
      if (forest) { var lf = std(0x2f8a3a, { flatShading: true }), lf2 = std(0x48a848, { flatShading: true }); for (var k = 0; k <= 14; k++) { var an = k / 14 * Math.PI, bush = new T.Mesh(G('gleaf', function () { return new T.IcosahedronGeometry(.34, 0); }), k % 2 ? lf : lf2); bush.position.set(Math.cos(an) * R, H + Math.sin(an) * R, (k % 3 - 1) * .08); bush.scale.setScalar(.8 + (k % 3) * .25); bush.castShadow = true; gg.add(bush); }
        [-R, R].forEach(function (px) { for (var q = 0; q < 3; q++) { var vb = new T.Mesh(G('gleaf', null), q % 2 ? lf : lf2); vb.position.set(px + (q - 1) * .1, .5 + q * .6, .12); vb.scale.setScalar(.45); gg.add(vb); } }); }
      else { var fl = [0xff5a8a, 0xffd040, 0x5ad0ff]; for (var k2 = 1; k2 < 10; k2++) { var an2 = k2 / 10 * Math.PI, fb = new T.Mesh(G('gflag', function () { return new T.ConeGeometry(.1, .22, 3); }), std(fl[k2 % 3])); fb.position.set(Math.cos(an2) * R, H + Math.sin(an2) * R - .2, .05); fb.rotation.z = Math.PI; gg.add(fb); } }
      var sign = new T.Mesh(new T.PlaneGeometry(2.7, .84), new T.MeshLambertMaterial({ map: gateTex(dst.name.split(' · ')[0].toUpperCase(), dst.name.split(' · ')[1] || '') }));
      sign.position.set(0, H + R * .55, .16); gg.add(sign); var back = new T.Mesh(sign.geometry, new T.MeshLambertMaterial({ map: gateTex(m.name.split(' · ')[0].toUpperCase(), m.name.split(' · ')[1] || '') })); back.rotation.y = Math.PI; back.position.set(0, H + R * .55, -.16); gg.add(back);
      if (side === 'n') { gg.position.set(mid, 0, .5); }
      else if (side === 's') { gg.position.set(mid, 0, m.h - .5); }
      else { gg.position.set(side === 'w' ? .5 : m.w - .5, 0, mid); gg.rotation.y = Math.PI / 2; }
      mapG.add(gg);
    }; });
    for (var GQi = 0; GQi < GTF.length; GQi++) { if (TB()) yield 'portail'; GTF[GQi](); }
  }
  // décor lointain autour des cartes : montagnes de sapins, collines tropicales, mesas du désert
  function horizon(m) { var it = horizonG(m), r; do { r = it.next(); } while (!r.done); }
  function* horizonG(m) { var b = m.biome || (m.tox ? 'tox' : null); if (!b || m.inside) return; var hg = new T.Group(), cx = m.w / 2, cz = m.h / 2, R = Math.max(m.w, m.h) * .5 + 7;
    var col = { tropical: [0x3a9a48, 0x2f8a3c], jungle: [0x2a7a34, 0x1f6a2a], pine: [0x4a7a5a, 0x5a8a6a], desert: [0xc8784a, 0xb0603a], volcan: [0x7a5a4a, 0x6a4a40], tox: [0x5a4a62, 0x4a3c56] }[b] || [0x3a9a48, 0x2f8a3c];
    for (var i = 0; i < 26; i++) { if (TB()) yield 'horizon-m'; var a = i / 26 * 6.283 + (i % 3) * .07, r = R + (i % 4) * 2.5, x = cx + Math.cos(a) * r * (m.w / Math.max(m.w, m.h) * .7 + .55), z = cz + Math.sin(a) * r * (m.h / Math.max(m.w, m.h) * .7 + .55);
      if (inNb(x, z)) continue; var hh = b === 'pine' ? 7 + (i * 37 % 5) * 1.6 : b === 'desert' ? 3 + (i * 13 % 3) : 3.5 + (i * 29 % 4);
      var mesh; if (b === 'desert') { mesh = new T.Mesh(G('mesa', function () { return new T.CylinderGeometry(2.4, 3.2, 1, 9); }), std(col[i % 2], { flatShading: true })); mesh.scale.set(1 + (i % 3) * .3, hh, 1 + (i % 2) * .4); mesh.position.set(x, hh / 2, z); }
      else { mesh = new T.Mesh(G('mount', function () { var gg = new T.ConeGeometry(4, 1, 10, 4); var p = gg.attributes.position; for (var k = 0; k < p.count; k++) { var y = p.getY(k); p.setX(k, p.getX(k) * (1 + Math.sin(k * 1.7) * .08)); p.setZ(k, p.getZ(k) * (1 + Math.cos(k * 2.3) * .08)); } gg.computeVertexNormals(); return gg; }), std(col[i % 2], { flatShading: true })); mesh.scale.set(1 + (i % 3) * .35, hh, 1 + (i % 2) * .3); mesh.position.set(x, hh / 2 - .3, z); mesh.rotation.y = i;
        if (b === 'pine' && hh > 9) { var snow = new T.Mesh(G('snowc', function () { var gg = new T.ConeGeometry(1.2, .3, 10); return gg; }), std(0xf4f8fc, { flatShading: true })); snow.scale.set(mesh.scale.x * .98, hh, mesh.scale.z * .98); snow.position.set(x, hh * .85 - .3, z); snow.rotation.y = i; hg.add(snow); }
        if (b === 'pine') for (var t = 0; t < 4; t++) { var pt = treeMesh('pine', 0x2f6a3a); var aa = t * 1.6 + i; pt.position.set(x + Math.cos(aa) * 3.2, 0, z + Math.sin(aa) * 3.2); pt.scale.setScalar(1.4); hg.add(pt); } }
      hg.add(mesh); }
    mapG.add(hg); }
  // ---- vrais modèles 3D libres (CC0) chargés une fois, puis copiés : voitures, tonneaux, caisses, fleurs
  var GLBC = {};
  function glbGet(path, cb) { var e = GLBC[path]; if (e) { if (e.sc) cb(e.sc); else e.q.push(cb); return; } e = GLBC[path] = { q: [cb] };
    try { new T.GLTFLoader().load('models/' + path, function (gl) { e.sc = gl.scene; e.q.forEach(function (f) { try { f(e.sc); } catch (er) { console.warn(er); } }); e.q = []; }, undefined, function () { e.q = []; }); } catch (er) { } }
  function glbProp(path, sz, opt) { opt = opt || {}; var g = new T.Group();
    glbGet(path, function (sc) { var o = sc.clone(true), bb = new T.Box3().setFromObject(o), d = new T.Vector3(); bb.getSize(d);
      var k = opt.l ? opt.l / Math.max(d.x, d.z) : sz / Math.max(.001, d.y); o.scale.setScalar(k); var c = new T.Vector3(); bb.getCenter(c); o.position.set(-c.x * k, -bb.min.y * k, -c.z * k);
      o.traverse(function (m) { if (!m.isMesh) return; m.castShadow = true; m.receiveShadow = true; if (opt.tint) { m.material = m.material.clone(); m.material.color.multiply(new T.Color(opt.tint)); if (m.material.roughness !== undefined) m.material.roughness = Math.min(1, (m.material.roughness || .5) + .35); if (m.material.metalness !== undefined) m.material.metalness *= .4; }
        if (opt.rust) { var rs = opt.rust; m.material.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float Lr = dot(diffuseColor.rgb, vec3(.3, .59, .11)); vec3 rq = vec3(.42, .22, .12) * (.6 + Lr); float rn = fract(sin(dot(floor(vViewPosition.xy * 9.), vec2(12.9, 78.2))) * 43758.); diffuseColor.rgb = mix(mix(vec3(Lr), diffuseColor.rgb, .3), rq, ' + rs.toFixed(2) + ' * (.55 + rn * .45)) * .8;'); }; m.material.customProgramCacheKey = function () { return 'rust' + rs; }; } });
      g.add(o); if (opt.done) opt.done(o); });
    return g; }
  function wreck3d(v, reborn) {
    var g = new T.Group(), car = glbProp(['cars/rouillarde.glb', 'cars/fourgon.glb', 'cars/bolide.glb'][v % 3], 0, { l: 1.35, rust: reborn ? .15 : .6 });
    car.rotation.z = v === 1 ? .12 : -.04; car.rotation.x = v === 2 ? .06 : 0; g.add(car);
    if (reborn) { var fl = glbProp('nature/flower_redA.glb', .3); fl.position.set(.2, .55, 0); g.add(fl); var fl2 = glbProp('nature/flower_yellowA.glb', .26); fl2.position.set(-.3, .5, .1); g.add(fl2); }
    else { var gl = new T.Mesh(G('wrglow', function () { return new T.CircleGeometry(.4, 14); }), new T.MeshBasicMaterial({ color: 0x80ff40, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false })); gl.rotation.x = -Math.PI / 2; gl.position.set(.1, .015, .2); g.add(gl); }
    return g;
  }
  var fires = [];
  function barrel3d(reborn) {
    var g = new T.Group(); g.add(glbProp('deco/q_Barrel.glb', .72, { tint: reborn ? 0x80b0e0 : 0x9a7058 }));
    if (reborn) { var fl = new T.Mesh(G('brf', function () { return new T.IcosahedronGeometry(.3, 0); }), std(0xf8d040, { flatShading: true })); fl.position.y = .85; g.add(fl); return g; }
    var f = new T.Mesh(G('brfire', function () { return new T.ConeGeometry(.22, .6, 8); }), new T.MeshBasicMaterial({ color: 0xff8a20, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); f.position.y = 1.0; g.add(f); fires.push(f);
    var f2 = new T.Mesh(G('brfire2', function () { return new T.ConeGeometry(.12, .4, 8); }), new T.MeshBasicMaterial({ color: 0xfff080, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false })); f2.position.y = .9; g.add(f2); fires.push(f2);
    return g;
  }
  function junk3d(reborn) {
    var g = new T.Group(), tn = reborn ? 0xf0e0c0 : 0x8a7060;
    var c1 = glbProp('deco/q_Crate.glb', .5, { tint: tn }); c1.position.set(-.18, 0, .05); c1.rotation.y = .3; g.add(c1);
    var c2 = glbProp('deco/q_Crate.glb', .4, { tint: tn }); c2.position.set(.25, 0, -.1); c2.rotation.y = -.5; g.add(c2);
    var c3 = glbProp('deco/q_Crate.glb', .36, { tint: tn }); c3.position.set(-.1, .5, 0); c3.rotation.y = .9; g.add(c3);
    if (!reborn) { var b = glbProp('deco/q_Barrel.glb', .55, { tint: 0x6a8050 }); b.position.set(.3, 0, .3); b.rotation.z = 1.5; b.position.y = .25; g.add(b); }
    return g;
  }
  var grassTex = null;
  function grassTuft() {
    if (!grassTex) { var c = ART.cv(32), x = c.getContext('2d'); for (var i = 0; i < 16; i++) { var bx = 2 + i * 1.8, h = 18 + (i * 7) % 12; x.fillStyle = i % 3 ? '#4fae3e' : '#3e9632'; x.beginPath(); x.moveTo(bx, 32); x.lineTo(bx + 2.6, 32); x.lineTo(bx + 1.6 + ((i % 2) ? 2 : -2), 32 - h); x.closePath(); x.fill(); } x.fillStyle = '#6cd058'; for (var j = 0; j < 6; j++) x.fillRect(4 + j * 5, 14 + (j * 5) % 8, 1, 6); grassTex = tex(c, true); }
    return grassTex;
  }
  function charMat(sheetCanvas) { var t = tex(sheetCanvas, true); t.repeat.set(.25, .25); return new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .5, side: T.DoubleSide }); }
  var shadowTex = null;
  function blob() {
    if (!shadowTex) { var c = ART.cv(32), x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 2, 16, 16, 15); gr.addColorStop(0, 'rgba(30,8,45,.55)'); gr.addColorStop(.55, 'rgba(30,8,45,.28)'); gr.addColorStop(1, 'rgba(30,8,45,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); shadowTex = tex(c); }
    var m = new T.Mesh(G('blob', function () { return new T.PlaneGeometry(.9, .55); }), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .02; return m;
  }
  function lam(c) { return new T.MeshLambertMaterial({ color: c }); }
  // ---- persos du monde : chibi 3D « comme les sprites de l'époque passés en 3D » : rendu cartoon (toon 3 tons + contour noir),
  // grosse tête ronde avec visage peint (grands yeux brillants, sourcils, joues roses, clignement), cheveux qui épousent le crâne
  // (mèches devant), casquette à visière avec logo, veste à fermeture, sac à dos, jupe, blouse, lunettes, moustache…
  var TOONG = null, OUTM = {};
  function toonGrad() { if (TOONG) return TOONG; var d = new Uint8Array([128, 106, 158, 255, 182, 170, 206, 255, 232, 226, 240, 255, 255, 252, 246, 255]); TOONG = new T.DataTexture(d, 4, 1, T.RGBAFormat); TOONG.magFilter = TOONG.minFilter = T.NearestFilter; TOONG.generateMipmaps = false; TOONG.needsUpdate = true; return TOONG; }
  function toonRim(m) { m.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n float rimF = pow(1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0), 2.6); gl_FragColor.rgb += vec3(1.0, .78, .92) * rimF * .32;'); }; m.customProgramCacheKey = function () { return 'toonRim'; }; return m; }
  function toon(col, map) { var o = { color: col, gradientMap: toonGrad() }; if (map) { o.map = map; o.color = 0xffffff; } return toonRim(new T.MeshToonMaterial(o)); }
  function outlineOf(m, w) { var s = m.scale, k = (w || .016) + '|' + s.x.toFixed(3) + '|' + s.y.toFixed(3) + '|' + s.z.toFixed(3), mat = OUTM[k];
    if (!mat) mat = OUTM[k] = new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: new T.Vector3((w || .016) / s.x, (w || .016) / s.y, (w || .016) / s.z) } },
      vertexShader: 'uniform vec3 w;void main(){vec3 p=position+normalize(normal)*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'void main(){gl_FragColor=vec4(.07,.04,.1,1.);}' });
    var o = new T.Mesh(m.geometry, mat); o.raycast = function () { }; m.add(o); return o; }
  function hexs(c) { return typeof c === 'number' ? '#' + ('000000' + c.toString(16)).slice(-6) : c; }
  function shade(c, k) { var C = new T.Color(); C.setStyle(hexs(c)); C.convertLinearToSRGB(); var h = {}; C.getHSL(h); C.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l + k))); return '#' + C.getHexString(); }
  var FACES = {};
  function faceTex(L, shut) { // texture de la sphère de la tête : le visage est centré sur u = .25 (vers +z)
    var key = JSON.stringify([L.skin, L.eye, L.glasses, L.old, L.fem, L.boss, L.grumpy, L.mean, shut, L.mask, L.beard, L.frk, L.must, L.shades]); if (FACES[key]) return FACES[key];
    var c = ART.cv(512, 256), x = c.getContext('2d'), cx = 128, ey = 138, gap = 30;
    x.fillStyle = hexs(L.skin); x.fillRect(0, 0, 512, 256);
    var gr = x.createRadialGradient(cx, 150, 10, cx, 150, 120); gr.addColorStop(0, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256);
    // joues
    if (!L.mean) [-1, 1].forEach(function (s) { var g2 = x.createRadialGradient(cx + s * 46, 166, 1, cx + s * 46, 166, 16); g2.addColorStop(0, 'rgba(255,110,130,.55)'); g2.addColorStop(1, 'rgba(255,110,130,0)'); x.fillStyle = g2; x.fillRect(cx + s * 46 - 18, 148, 36, 36); });
    var eyeC = L.eye || '#3a2a1e';
    [-1, 1].forEach(function (s) { var ex = cx + s * gap;
      if (shut) { x.strokeStyle = '#1c1020'; x.lineWidth = 3.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex - 11, ey + 2); x.quadraticCurveTo(ex, ey + 9, ex + 11, ey + 2); x.stroke(); return; }
      if (L.old) { x.strokeStyle = '#1c1020'; x.lineWidth = 3.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex - 10, ey + 3); x.quadraticCurveTo(ex, ey - 5, ex + 10, ey + 3); x.stroke(); return; }
      x.fillStyle = '#1c1020'; x.beginPath(); x.ellipse(ex, ey, 12.5, 17, 0, 0, 7); x.fill();
      var ig = x.createLinearGradient(0, ey - 14, 0, ey + 15); ig.addColorStop(0, shade(eyeC, -.12)); ig.addColorStop(1, shade(eyeC, .22)); x.fillStyle = ig; x.beginPath(); x.ellipse(ex, ey + 2, 9.5, 13, 0, 0, 7); x.fill();
      x.fillStyle = '#0c0810'; x.beginPath(); x.ellipse(ex, ey + 3, 4.5, 6.5, 0, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex - 4 * s - 1, ey - 6, 4.6, 5.6, 0, 0, 7); x.fill(); x.beginPath(); x.arc(ex + 4, ey + 8, 2.2, 0, 7); x.fill();
      if (L.fem) { x.strokeStyle = '#1c1020'; x.lineWidth = 3; x.beginPath(); x.moveTo(ex + s * 10, ey - 12); x.lineTo(ex + s * 16, ey - 17); x.stroke(); }
      // sourcils
      x.strokeStyle = hexs(L.brow || shade(L.hair, -.15)); x.lineWidth = L.old ? 6 : 4; x.lineCap = 'round'; x.beginPath();
      if (L.mean) { // MÉCHANT : paupière qui coupe l'œil en biais + gros sourcils en V
        var yIn = ey - 3, yOut = ey - 15; x.fillStyle = hexs(L.skin); x.beginPath(); x.moveTo(ex - 17, ey - 26); x.lineTo(ex + 17, ey - 26); x.lineTo(ex + 17, s < 0 ? yIn : yOut); x.lineTo(ex - 17, s < 0 ? yOut : yIn); x.closePath(); x.fill();
        x.strokeStyle = '#1c1020'; x.lineWidth = 3.5; x.beginPath(); x.moveTo(ex - 14, s < 0 ? yOut + 1 : yIn); x.lineTo(ex + 14, s < 0 ? yIn : yOut + 1); x.stroke();
        if (L.fem) { x.strokeStyle = '#1c1020'; x.lineWidth = 2.6; for (var lq = 0; lq < 3; lq++) { var lx0 = ex + s * (8 + lq * 4), ly0 = (s < 0 ? yIn : yOut) + (s < 0 ? -lq * 1.2 : lq * 1.2) * 0 - 1; x.beginPath(); x.moveTo(lx0, ly0 - (s < 0 ? (yIn - yOut) * (lq / 3) : 0)); x.lineTo(lx0 + s * 5, ly0 - 8 - (s < 0 ? (yIn - yOut) * (lq / 3) : 0)); x.stroke(); } } // une méchante garde ses cils
        x.strokeStyle = hexs(L.brow || shade(L.hair, -.25)); x.lineWidth = L.fem ? 5 : 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex - s * 15, ey - 12); x.lineTo(ex + s * 15, ey - 28); x.stroke(); return; }
      var ang = L.grumpy || L.boss ? 7 : 0; x.moveTo(ex - 10, ey - 25 + (s < 0 ? -ang : ang)); x.quadraticCurveTo(ex, ey - 30, ex + 10, ey - 25 + (s < 0 ? ang : -ang)); x.stroke(); });
    if (L.old) [-1, 1].forEach(function (s) { x.strokeStyle = '#f2f2f2'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + s * 18, ey - 22); x.lineTo(cx + s * 40, ey - 26); x.stroke(); });
    if (L.mean) [-1, 1].forEach(function (s) { var ex = cx + s * 30, g3 = x.createRadialGradient(ex, 138, 4, ex, 138, 30); g3.addColorStop(0, 'rgba(60,10,50,.0)'); g3.addColorStop(.55, 'rgba(60,10,50,.18)'); g3.addColorStop(1, 'rgba(60,10,50,0)'); x.fillStyle = g3; x.fillRect(ex - 32, 106, 64, 64); });
    // bouche + nez
    x.fillStyle = 'rgba(200,110,90,.5)'; x.beginPath(); x.ellipse(cx, 158, 3, 2.2, 0, 0, 7); x.fill();
    if (L.must) { x.fillStyle = hexs(L.must); x.beginPath(); x.ellipse(cx - 11, 172, 13, 6, .25, 0, 7); x.ellipse(cx + 11, 172, 13, 6, -.25, 0, 7); x.fill(); }
    else { x.strokeStyle = '#7a2a30'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); if (L.mean) { // RICTUS MÉCHANT : grand sourire en biais, bouche sombre, dents serrées, un croc
        x.fillStyle = '#3a0c18'; x.beginPath(); x.moveTo(cx - 17, 168); x.quadraticCurveTo(cx - 2, 186, cx + 19, 161); x.quadraticCurveTo(cx + 2, 172, cx - 17, 168); x.fill();
        if (L.fem) { x.strokeStyle = L.lipC || '#b0206a'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(cx - 17, 168); x.quadraticCurveTo(cx - 2, 188, cx + 19, 161); x.stroke(); x.beginPath(); x.moveTo(cx - 17, 168); x.quadraticCurveTo(cx + 2, 170, cx + 19, 161); x.stroke(); }
        x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx - 13, 169); x.quadraticCurveTo(cx + 1, 175, cx + 16, 164); x.lineTo(cx + 15, 168); x.quadraticCurveTo(cx + 1, 179, cx - 12, 171.5); x.fill();
        x.strokeStyle = '#3a0c18'; x.lineWidth = 1.2; for (var tq = -8; tq <= 12; tq += 5) { x.beginPath(); x.moveTo(cx + tq, 170 - tq * .32); x.lineTo(cx + tq, 175 - tq * .3); x.stroke(); }
        x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx + 9, 167); x.lineTo(cx + 14, 165); x.lineTo(cx + 12, 174); x.fill();
        x.strokeStyle = '#1c1020'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx - 17, 168); x.quadraticCurveTo(cx - 2, 186, cx + 19, 161); x.stroke(); x.beginPath(); x.moveTo(cx + 19, 161); x.lineTo(cx + 23, 157); x.stroke(); x.beginPath(); }
      else if (L.boss) { x.moveTo(cx - 8, 176); x.quadraticCurveTo(cx + 2, 172, cx + 10, 170); } else { x.moveTo(cx - 8, 172); x.quadraticCurveTo(cx, 180, cx + 8, 172); } x.stroke(); }
    if (L.glasses) { x.strokeStyle = '#2a2630'; x.lineWidth = 3.5; [-1, 1].forEach(function (s) { x.strokeRect(cx + s * gap - 16, ey - 16, 32, 30); }); x.beginPath(); x.moveTo(cx - gap + 16, ey - 4); x.lineTo(cx + gap - 16, ey - 4); x.stroke(); x.fillStyle = 'rgba(200,230,255,.18)'; [-1, 1].forEach(function (s) { x.fillRect(cx + s * gap - 15, ey - 15, 30, 28); }); }
    if (L.frk) { x.fillStyle = 'rgba(150,80,50,.45)'; for (var q = 0; q < 14; q++) { var fs = q % 2 ? 1 : -1; x.beginPath(); x.arc(cx + fs * (34 + (q * 7) % 22), 152 + (q * 5) % 14, 2, 0, 7); x.fill(); } }
    if (L.beard) { x.fillStyle = hexs(L.beard); x.beginPath(); x.moveTo(cx - 60, 150); x.quadraticCurveTo(cx - 58, 205, cx, 214); x.quadraticCurveTo(cx + 58, 205, cx + 60, 150); x.quadraticCurveTo(cx + 40, 168, cx + 20, 168); x.quadraticCurveTo(cx, 186, cx - 20, 168); x.quadraticCurveTo(cx - 40, 168, cx - 60, 150); x.fill(); x.fillStyle = '#7a2a30'; x.beginPath(); x.ellipse(cx, 180, 8, 3, 0, 0, 7); x.fill(); }
    if (L.shades) { x.fillStyle = '#18141e'; [-1, 1].forEach(function (s) { x.beginPath(); x.ellipse(cx + s * gap, ey, 19, 14, 0, 0, 7); x.fill(); }); x.fillRect(cx - gap, ey - 4, gap * 2, 4); x.fillStyle = 'rgba(255,255,255,.35)'; [-1, 1].forEach(function (s) { x.beginPath(); x.ellipse(cx + s * gap - 6, ey - 5, 6, 3, -.4, 0, 7); x.fill(); }); }
    if (L.mask) { // masque de luchador : couvre le visage, trous autour des yeux et de la bouche, flammes sur le front
      var mk = hexs(L.mask), m2 = hexs(L.mask2 || '#ffd040'); x.fillStyle = mk; x.fillRect(0, 0, 512, 256);
      x.fillStyle = m2; x.beginPath(); x.moveTo(cx - 70, 60); for (var f2 = 0; f2 <= 6; f2++) x.lineTo(cx - 70 + f2 * 23.3, f2 % 2 ? 118 : 70); x.lineTo(cx + 70, 60); x.fill();
      [-1, 1].forEach(function (s2) { var ex2 = cx + s2 * gap; x.fillStyle = m2; x.beginPath(); x.ellipse(ex2, ey, 24, 22, s2 * .4, 0, 7); x.fill(); x.fillStyle = hexs(L.skin); x.beginPath(); x.ellipse(ex2, ey, 17, 19, 0, 0, 7); x.fill();
        x.fillStyle = '#1c1020'; x.beginPath(); x.ellipse(ex2, ey + 1, 10, 14, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex2 - 3, ey - 5, 4, 0, 7); x.fill(); });
      x.fillStyle = m2; x.beginPath(); x.ellipse(cx, 178, 22, 14, 0, 0, 7); x.fill(); x.fillStyle = hexs(L.skin); x.beginPath(); x.ellipse(cx, 178, 16, 9, 0, 0, 7); x.fill(); x.strokeStyle = '#7a2a30'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 9, 176); x.quadraticCurveTo(cx, 184, cx + 9, 176); x.stroke();
      x.strokeStyle = m2; x.lineWidth = 4; [[60, 1], [196, 1]].forEach(function () {}); }
    var t = tex(c); t.anisotropy = 4; return (FACES[key] = t); }
  function clothTex(L, kind) { // tissu peint : veste avec fermeture, poches, bandes ; blouse ; t-shirt
    var key = kind + JSON.stringify([L.shirt, L.acc, L.coat, L.pack, L.zip]); if (FACES[key]) return FACES[key];
    var c = ART.cv(256, 128), x = c.getContext('2d'), base = hexs(L.shirt); x.fillStyle = base; x.fillRect(0, 0, 256, 128);
    for (var i = 0; i < 900; i++) { x.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '0,0,0') + ',.035)'; x.fillRect(Math.random() * 256, Math.random() * 128, 2, 1); }
    if (kind === 'torso') { // lathe : u fait le tour, devant = u .75 (LatheGeometry : x=sin(phi), z=cos(phi) → +z à u=0)
      var fx = 0; // devant
      [0, 256].forEach(function (ox) {
        if (L.coat) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(ox - 3, 0, 6, 128); x.fillStyle = hexs(L.acc || shade(L.shirt, -.25)); x.beginPath(); x.moveTo(ox - 22, 128); x.lineTo(ox, 70); x.lineTo(ox + 22, 128); x.fill(); x.fillStyle = shade(L.shirt, -.12); [-1, 1].forEach(function (s) { x.fillRect(ox + s * 34 - 10, 40, 20, 4); }); }
        else if (L.zip) { x.fillStyle = shade(L.shirt, -.3); x.fillRect(ox - 2, 0, 4, 128); x.fillStyle = '#d8d8e0'; for (var k = 4; k < 128; k += 8) x.fillRect(ox - 1, k, 2, 3); x.fillStyle = hexs(L.acc || '#ffffff'); x.fillRect(ox - 40, 0, 80, 18); x.fillStyle = base; x.fillRect(ox - 12, 0, 24, 18); }
        else { x.fillStyle = shade(L.shirt, -.15); x.beginPath(); x.arc(ox, 0, 18, 0, 7); x.fill(); if (L.acc) { x.fillStyle = hexs(L.acc); x.fillRect(ox - 60, 60, 120, 9); } }
        if (L.pack) { x.fillStyle = shade(L.pack, -.1); [-1, 1].forEach(function (s) { x.fillRect(ox + s * 30 - 6, 0, 12, 128); }); }
      });
      if (L.pack) { x.fillStyle = shade(L.pack, -.1); [-1, 1].forEach(function (s) { x.fillRect(128 + s * 30 - 6, 0, 12, 128); }); }
    }
    x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, 120, 256, 8);
    var t = tex(c); return (FACES[key] = t); }
  function capTex(L) { var key = 'cap' + L.hat + L.acc + L.logo; if (FACES[key]) return FACES[key];
    var c = ART.cv(256, 128), x = c.getContext('2d'); x.fillStyle = hexs(L.hat); x.fillRect(0, 0, 256, 128);
    x.fillStyle = shade(L.hat, -.12); for (var k = 0; k < 6; k++) x.fillRect(k * 256 / 6 - 1, 0, 2, 128);
    // panneau avant (u .25) avec logo
    x.fillStyle = hexs(L.acc || '#ffffff'); x.beginPath(); x.ellipse(64, 128, 34, 92, 0, 0, 7); x.fill();
    x.fillStyle = hexs(L.logo || L.hat); x.beginPath(); x.arc(64, 84, 15, 0, 7); x.fill(); x.fillStyle = hexs(L.acc || '#fff'); x.beginPath(); x.arc(64, 84, 6, 0, 7); x.fill(); x.fillRect(46, 82, 36, 4);
    var t = tex(c); return (FACES[key] = t); }
  function hairGeo(L) { // sphère déformée : les cheveux couvrent le haut et l'arrière, mèches arrondies sur le front, cheveux longs qui tombent
    var k = 'hair' + (L.long ? 1 : 0) + (L.spiky ? 1 : 0) + (L.old ? 1 : 0) + (L.bun ? 1 : 0) + (L.curly ? 'c' : '') + (L.pony ? 'p' : ''); return G(k, function () {
      var g = new T.SphereGeometry(.356, 72, 48); g.rotateX(Math.PI / 2); var p = g.attributes.position, v = new T.Vector3();
      function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
      for (var i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); var n = v.clone().normalize(), front = Math.max(0, n.z), phi = Math.atan2(n.x, n.z);
        var bang = Math.pow(Math.abs(Math.cos(phi * 4.5)), 1.6) * .17; // 4 mèches arrondies
        var fb = .22 + bang - (L.spiky ? .05 : 0), bb = L.long ? -.97 : -.4; if (L.old) { fb = .62; bb = -.25; }
        var b = bb + (fb - bb) * sm(.15, .8, front); // limite basse des cheveux selon l'angle
        var d = n.y - b;
        if (d < 0) v.multiplyScalar(.84 + .1 * Math.max(0, 1 + d * 12)); // sous la limite : rentré dans la tête (bord en douceur)
        else { var puff = 1 + (L.curly ? .07 * Math.abs(Math.sin(phi * 9) * Math.sin(n.y * 11)) + .04 : .025 * Math.sin(phi * 14 + n.y * 7)) * sm(0, .2, d) + (L.spiky ? Math.max(0, Math.cos(phi * 5)) * Math.max(0, n.y) * .12 : 0);
          v.multiplyScalar(puff);
          if (L.long && n.y < .1 && front < .22) { var k2 = sm(.1, -.9, n.y); v.y -= k2 * .26; v.x *= 1 + k2 * .12; v.z = v.z * (1 + k2 * .1) - k2 * .02; } }
        p.setXYZ(i, v.x, v.y, v.z); }
      g.computeVertexNormals(); return g; }); }
  // accessoires en plus des PNJ : chapeaux, canne, écharpe, tablier, cape, queue de cheval, fleur, couronne, lunettes de plongée, chauve
  function chibiX(L, body, head, hr, hairM, arms, M, sph, cyl, torso) {
    function lat(key, prof, mat, y, ow) { var m = new T.Mesh(G(key, function () { return new T.LatheGeometry(prof.map(function (q) { return new T.Vector2(q[0], q[1]); }).reverse(), 32); }), mat); m.position.y = y; m.castShadow = true; head.add(m); if (ow !== 0) outlineOf(m, ow || .012); return m; }
    if (L.bald) { hr.visible = false; if (L.old) [-1, 1].forEach(function (s) { head.add(M(sph, hairM, s * .29, .0, -.12, .13, .16, .2)); }); }
    var hk = L.hatK, hc = toon(L.hat || 0xc8a060), h2 = toon(L.hat2 || shade(L.hat || 0xc8a060, -.25));
    if (hk === 'straw') { lat('hStraw', [[0, .3], [.2, .3], [.3, .24], [.33, .1], [.36, .08], [.56, .06], [.6, .04], [.6, .03], [0, .03]], hc, .08); lat('hBand', [[.335, .1], [.345, .14], [.335, .16]], h2, .08, 0); }
    if (hk === 'sombrero') { lat('hSomb', [[0, .5], [.12, .48], [.2, .35], [.25, .14], [.32, .1], [.72, .14], [.8, .2], [.82, .17], [.7, .08], [.3, .05], [0, .05]], hc, .06); lat('hSombB', [[.27, .12], [.31, .16], [.27, .2]], h2, .06, 0); }
    if (hk === 'beanie') { lat('hBean', [[0, .44], [.16, .42], [.3, .34], [.37, .18], [.38, .05], [.39, .0], [0, 0]], hc, .1); lat('hBeanR', [[.385, -.02], [.395, .05], [.385, .1]], h2, .1, 0); head.add(M(sph, h2, 0, .58, -.02, .14, .14, .14)); }
    if (hk === 'sailor') { lat('hSail', [[0, .2], [.3, .19], [.36, .14], [.37, .02], [0, .02]], toon(0xffffff), .2); lat('hSailB', [[.37, .02], [.4, .07], [.37, .1]], toon(0x203a80), .2, 0); }
    if (hk === 'beret') { var br = lat('hBeret', [[0, .14], [.3, .13], [.42, .07], [.36, .0], [0, .0]], hc, .26); br.rotation.z = .25; br.position.x = .05; }
    if (hk === 'helmet') { lat('hHelm', [[0, .42], [.2, .4], [.34, .28], [.38, .1], [.46, .05], [.47, .02], [0, .02]], hc, .05); var lamp = M(cyl, toon(0xfff2a0), 0, .32, .33, .1, .06, .1, 0); lamp.rotation.x = 1.4; head.add(lamp); }
    if (hk === 'crown') { var cr = lat('hCrown', [[.22, 0], [.23, .16], [.21, .16], [.2, .02]], new T.MeshStandardMaterial({ color: 0xffd040, metalness: .7, roughness: .3, side: T.DoubleSide }), .3, 0); for (var c2 = 0; c2 < 6; c2++) { var a = c2 / 6 * 6.283, pt = M(G('cpt', function () { return new T.ConeGeometry(.04, .12, 6); }), cr.material, Math.sin(a) * .22, .52, Math.cos(a) * .22, 1, 1, 1, 0); head.add(pt); head.add(M(sph, toon(c2 % 2 ? 0xe02050 : 0x30a0f0), Math.sin(a) * .225, .38, Math.cos(a) * .225, .05, .05, .05, 0)); } }
    if (hk === 'band') { var bg = G('hBandH' + hairGeo(L).uuid, function () {   /* serre-tête = bande découpée dans la forme des cheveux (il épouse la coiffure) */
        var src = hairGeo(L), P = src.attributes.position, I = src.index.array, out = [], t = .3, ny = Math.sin(t), nz = Math.cos(t), d = .06;
        function ok(i) { var x = P.getX(i), y = P.getY(i), z = P.getZ(i); return Math.abs(y * ny + z * nz - d) < .07 && y > -.04; }
        for (var i = 0; i < I.length; i += 3) if (ok(I[i]) && ok(I[i + 1]) && ok(I[i + 2])) for (var j = 0; j < 3; j++) { var q = I[i + j]; out.push(P.getX(q) * 1.05, P.getY(q) * 1.05, P.getZ(q) * 1.05); }
        var g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(out, 3)); g2.computeVertexNormals(); return g2; });
      var bnd = new T.Mesh(bg, hc); bnd.scale.copy(hr.scale); bnd.castShadow = true; head.add(bnd); outlineOf(bnd, .01); }
    if (hk === 'chef') { lat('hChef', [[0, .62], [.22, .6], [.32, .5], [.3, .32], [.26, .22], [.3, .1], [.3, .02], [0, .02]], toon(0xffffff), .22); }
    if (L.flower) { var fl = new T.Group(); fl.position.set(.25, .26, .14); head.add(fl); for (var p = 0; p < 5; p++) { var a2 = p / 5 * 6.283; fl.add(M(sph, toon(L.flower), Math.cos(a2) * .05, Math.sin(a2) * .05, 0, .06, .06, .03, 0)); } fl.add(M(sph, toon(0xffe040), 0, 0, .01, .04, .04, .03, 0)); }
    if (L.pony) { var pn = M(sph, hairM, 0, .08, -.4, .14, .32, .14); pn.rotation.x = .5; head.add(pn); }
    if (L.goggles) { var gg = lat('hGog', [[.36, .0], [.375, .05], [.36, .1]], toon(L.goggles), .16, 0); [-1, 1].forEach(function (s) { var l = M(cyl, toon(0x60d0ff), s * .12, .2, .32, .1, .04, .1, 0); l.rotation.x = 1.3; head.add(l); }); }
    if (L.scarf) { var sc = new T.Mesh(G('tScarf', function () { return new T.TorusGeometry(.15, .05, 10, 24); }), toon(L.scarf)); sc.rotation.x = Math.PI / 2; sc.position.y = .67; sc.castShadow = true; body.add(sc); outlineOf(sc, .01); var tl = M(cyl, toon(L.scarf), .06, .56, .14, .07, .2, .03); tl.rotation.z = .2; body.add(tl); }
    if (L.apron) { var ap = M(G('tApr', function () { return new T.CylinderGeometry(.18, .23, .4, 20, 1, true, -1.1, 2.2); }), toon(L.apron), 0, .42, .006, 1, 1, .85, .01); ap.material.side = T.DoubleSide; body.add(ap); }
    if (L.cape) { var cp = M(G('tCape', function () { return new T.CylinderGeometry(.19, .32, .62, 24, 1, true, Math.PI * .6, Math.PI * .8); }), toon(L.cape), 0, .38, -.01, 1, 1, .9, .012); cp.material.side = T.DoubleSide; body.add(cp); }
    if (L.cane) { var cn = new T.Mesh(G('tCane', function () { var c = new T.CatmullRomCurve3([new T.Vector3(0, -.62, 0), new T.Vector3(0, 0, 0), new T.Vector3(.03, .06, 0), new T.Vector3(.09, .07, 0), new T.Vector3(.12, .03, 0)]); return new T.TubeGeometry(c, 20, .018, 8); }), toon(0x6a4022)); cn.position.set(0, -.22, .04); arms[1].add(cn); outlineOf(cn, .008); arms[1].rotation.x = -.25; }
    if (L.belly) { body.add(M(sph, toon(L.shirt), 0, .45, .07, .3, .26, .24)); }
  }
  function chibi(L) {
    var g = new T.Group(), body = new T.Group(); g.add(body);
    var skin = toon(L.skin), hairM = toon(L.hair), pants = toon(L.pants), shoe = toon(L.shoe || 0x2a2a36), sole = toon(0xf2f0ea);
    function M(geo, mat, x, y, z, sx, sy, sz, ow) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (sx) m.scale.set(sx, sy, sz); m.castShadow = true; if (ow !== 0) outlineOf(m, ow); return m; }
    var sph = G('tsph', function () { return new T.SphereGeometry(.5, 28, 18); }), cyl = G('tcyl', function () { return new T.CylinderGeometry(.5, .5, 1, 20); });
    var caps = G('tcaps', function () { var p = []; for (var i = 0; i <= 10; i++) { var a = -Math.PI / 2 + i / 10 * Math.PI / 2; p.push(new T.Vector2(Math.cos(a) * .5, -.5 + Math.sin(a) * .5 + .5 - .5)); } p = []; for (var j = 0; j <= 8; j++) { var a2 = -Math.PI / 2 + j / 8 * Math.PI / 2; p.push(new T.Vector2(Math.cos(a2) * .5, -.5 + (Math.sin(a2) + 1) * .5 - .5 + .0)); } var pts = []; for (var j2 = 0; j2 <= 8; j2++) { var b = -Math.PI / 2 + j2 / 8 * Math.PI / 2; pts.push(new T.Vector2(Math.cos(b) * .5, -.5 + (Math.sin(b) + 1) * .25)); } for (var j3 = 0; j3 <= 8; j3++) { var b2 = j3 / 8 * Math.PI / 2; pts.push(new T.Vector2(Math.cos(b2) * .5, .25 + Math.sin(b2) * .25)); } return new T.LatheGeometry(pts, 20); });
    // jambes (pivot à la hanche) + chaussures arrondies à semelle blanche
    var legs = [], skirt = L.skirt;
    [-1, 1].forEach(function (s) { var p = new T.Group(); p.position.set(s * .085, .32, 0);
      p.add(M(caps, skirt || L.shorts ? skin : pants, 0, -.13, 0, .13, .3, .13));
      if (skirt || L.shorts) p.add(M(cyl, toon(L.sock || 0xffffff), 0, -.21, 0, .135, .1, .135, 0));
      if (L.shorts) p.add(M(cyl, pants, 0, -.05, 0, .16, .13, .16));
      p.add(M(sph, shoe, 0, -.265, .035, .16, .12, .23)); p.add(M(sph, sole, 0, -.305, .035, .165, .05, .235, 0)); body.add(p); legs.push(p); });
    // bassin, torse (tour arrondi), jupe ou blouse
    var torsoGeo = G('ttorso', function () { var pts = [[0, .34], [.168, .34], [.172, .38], [.17, .42], [.16, .52], [.17, .58], [.15, .63], [.07, .665], [0, .67]].map(function (q) { return new T.Vector2(q[0], q[1]); }); return new T.LatheGeometry(pts, 28); });
    var shirtM = toon(0xffffff, clothTex(L, 'torso')), torso = new T.Mesh(torsoGeo, shirtM); torso.scale.set(1, 1, .82); torso.castShadow = true; body.add(torso); outlineOf(torso, .014);
    body.add(M(cyl, pants, 0, .3, 0, .356, .13, .3, .012));
    if (skirt) { var sk = G('tskirt', function () { return new T.CylinderGeometry(.17, .25, .17, 24, 1, true); }); var skm = new T.Mesh(sk, toon(skirt)); skm.material.side = T.DoubleSide; skm.position.y = .26; skm.scale.z = .85; skm.castShadow = true; body.add(skm); outlineOf(skm, .012); }
    if (L.coat) { var ct = G('tcoat', function () { return new T.CylinderGeometry(.18, .24, .26, 24, 1, true, .35, 2 * Math.PI - .7); }); var cm = new T.Mesh(ct, toon(L.shirt)); cm.material.side = T.DoubleSide; cm.position.y = .24; cm.scale.z = .86; cm.castShadow = true; body.add(cm); outlineOf(cm, .012); }
    if (L.belt) body.add(M(cyl, toon(L.belt), 0, .37, 0, .35, .035, .3, 0));
    if (L.pack) { var bp = M(G('tpack', function () { return new T.SphereGeometry(.5, 20, 14); }), toon(L.pack), 0, .47, -.17, .3, .3, .16); body.add(bp); bp.add(M(sph, toon(shade(L.pack, -.18)), 0, -.18, .22, .75, .45, .5, 0)); }
    // bras (pivot à l'épaule)
    var arms = [];
    [-1, 1].forEach(function (s) { var p = new T.Group(); p.position.set(s * .2, .6, 0); p.rotation.z = s * .12;
      p.add(M(caps, toon(L.sleeve || L.shirt), 0, -.11, 0, .11, .24, .11)); p.add(M(sph, skin, 0, -.255, 0, .1, .1, .1)); body.add(p); arms.push(p); });
    // tête
    var head = new T.Group(); head.position.y = .94; head.rotation.x = -.3; head.scale.setScalar(.88); body.add(head); // tête chibi un peu plus petite (-12 %)
    var fm = toon(0xffffff, faceTex(L, false)), hm = new T.Mesh(G('thead', function () { return new T.SphereGeometry(.34, 48, 32); }), fm); hm.scale.set(1.04, .97, 1); hm.castShadow = true; head.add(hm); outlineOf(hm, .016);
    var open = faceTex(L, false), shut = faceTex(L, true);
    [-1, 1].forEach(function (s) { var e = M(sph, skin, s * .345, -.02, -.02, .07, .1, .06); head.add(e); });
    var hr = new T.Mesh(hairGeo(L), hairM); hr.scale.set(1.04, .97, 1); if (L.cap || /^(beanie|sailor|helmet|straw|sombrero)$/.test(L.hatK || '')) hr.scale.set(1.0, .84, 1.0);   /* sous un chapeau : cheveux tassés, ils ne passent plus à travers */ hr.castShadow = true; head.add(hr); outlineOf(hr, .014);
    if (L.bun) [-1, 1].forEach(function (s) { head.add(M(sph, hairM, s * .27, .22, -.08, .2, .2, .2)); });
    if (L.cap) { var cg = new T.Group(); cg.position.set(0, .05, 0); cg.rotation.x = -.12; cg.scale.set(.93, .84, .93); head.add(cg); // casquette plus petite (demande)
      var dome = new T.Mesh(G('tdome', function () { return new T.SphereGeometry(.375, 40, 16, 0, Math.PI * 2, 0, 1.45); }), toon(0xffffff, capTex(L))); dome.scale.set(1.03, .92, 1.03); dome.castShadow = true; cg.add(dome); outlineOf(dome, .014);
      var brim = new T.Mesh(G('tbrim', function () { var sh = new T.Shape(); sh.moveTo(-.3, 0); sh.quadraticCurveTo(-.3, .3, 0, .33); sh.quadraticCurveTo(.3, .3, .3, 0); sh.lineTo(-.3, 0); var e = new T.ExtrudeGeometry(sh, { depth: .025, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 16 }); e.rotateX(Math.PI / 2); return e; }), toon(L.brim || L.hat));
      brim.position.set(0, .035, .26); brim.rotation.x = .16; brim.castShadow = true; cg.add(brim); outlineOf(brim, .01);
      cg.add(M(sph, toon(L.acc || L.hat), 0, .345, 0, .08, .05, .08, 0)); }
    if (L.spiky) for (var k = 0; k < 5; k++) { var sp2 = M(G('tcone', function () { return new T.ConeGeometry(.11, .34, 14); }), hairM, -.2 + k * .1, .3 - Math.abs(k - 2) * .04, -.06, 1, 1, 1); sp2.rotation.z = (2 - k) * .42; sp2.rotation.x = -.65; head.add(sp2); }
    chibiX(L, body, head, hr, hairM, arms, M, sph, cyl, torso);
    g.userData.rig = { body: body, legs: legs, arms: arms, head: head, face: fm, open: open, shut: shut, blinkT: 1 + Math.random() * 3 };
    body.scale.setScalar(1.5 * (L.tall || 1)); if (L.fat) { torso.scale.x *= L.fat; torso.scale.z *= L.fat; }
    return g;
  }
  var mats = [];
  // balle de capture (bleu et blanc), lisse et brillante
  function ball3d(r) { r = r || .17; var bg = new T.Group(), top = new T.Mesh(G('bTop', function () { return new T.SphereGeometry(1, 32, 16, 0, 6.29, 0, 1.57); }), new T.MeshPhongMaterial({ color: 0x2f7ff0, shininess: 90, specular: 0x6688aa })), bot = new T.Mesh(G('bBot', function () { return new T.SphereGeometry(1, 32, 16, 0, 6.29, 1.57, 1.57); }), new T.MeshPhongMaterial({ color: 0xf6f8fc, shininess: 90, specular: 0x667788 })), band = new T.Mesh(G('bBand', function () { return new T.TorusGeometry(1, .07, 10, 40); }), new T.MeshPhongMaterial({ color: 0x1a1a24 })), btn = new T.Mesh(G('bBtn', function () { return new T.CylinderGeometry(.24, .24, .12, 24); }), new T.MeshPhongMaterial({ color: 0xffffff, shininess: 120 })), ring = new T.Mesh(G('bBtnR', function () { return new T.TorusGeometry(.26, .06, 8, 24); }), new T.MeshPhongMaterial({ color: 0x1a1a24 }));
    band.rotation.x = Math.PI / 2; btn.rotation.x = Math.PI / 2; btn.position.z = .98; ring.position.z = .99; [top, bot, band, btn, ring].forEach(function (o) { o.castShadow = true; bg.add(o); }); bg.scale.setScalar(r); return bg; }
  function makeChar(id, sheet, isMon, look) {
    if (chars[id] && chars[id].userData.keepNb) { chars[id].userData.keepNb = false; return chars[id]; }
    var g = new T.Group(), mat, sp;
    if (look && !isMon) { var ch = chibi(look); g.add(ch); g.add(blob()); g.userData = { chibi: ch, rig: ch.userData.rig }; world.add(g); chars[id] = g; return g; }
    if (isMon) { // monstro posé sur la carte (légendaires) : vrai modèle 3D animé + aura
      var mid = typeof isMon === 'number' ? isMon : 1, mdl = MON3D.build(mid, false), lg = (isLegend(mid) || mid === 103), sc = lg ? 2.1 : 1.2; mdl.scale.setScalar(sc); g.add(mdl); g.add(blob());
      if (lg) { var aura = new T.Mesh(G('aura', function () { return new T.RingGeometry(.9, 1.25, 48); }), new T.MeshBasicMaterial({ color: mid === 58 ? 0xc02060 : mid === 57 ? 0x80e0ff : mid === 56 ? 0xffe060 : 0xffa0f0, transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); aura.rotation.x = -Math.PI / 2; aura.position.y = .05; g.add(aura); g.userData.aura2 = aura;
        // SANCTUAIRE MYSTIQUE : dalle gravée, cristaux qui brillent, particules qui montent
        var col = mid === 58 ? 0xff3060 : mid === 57 ? 0x80e0ff : mid === 56 ? 0xffe060 : mid === 60 ? 0xffffff : 0xffa0f0;
        var slab = new T.Mesh(G('slab', function () { return new T.CylinderGeometry(1.7, 1.85, .12, 24); }), std(0x6a6478, { flatShading: true })); slab.position.y = .06; slab.receiveShadow = true; g.add(slab);
        var rune = new T.Mesh(G('rune', function () { return new T.RingGeometry(1.35, 1.45, 6); }), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })); rune.rotation.x = -Math.PI / 2; rune.position.y = .13; g.add(rune); g.userData.rune = rune;
        var cm = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .8, roughness: .2, transparent: true, opacity: .85 });
        for (var q = 0; q < 6; q++) { var an = q / 6 * 6.283, cy = new T.Mesh(G('crys', function () { return new T.OctahedronGeometry(.22, 0); }), cm); cy.scale.set(.7, 2.2, .7); cy.position.set(Math.cos(an) * 1.6, .55, Math.sin(an) * 1.6); g.add(cy); }
        var np = 60, pg = new T.BufferGeometry(), pa = new Float32Array(np * 3); for (var pi = 0; pi < np; pi++) { var a2 = Math.random() * 6.283, rr = .4 + Math.random() * 1.5; pa[pi * 3] = Math.cos(a2) * rr; pa[pi * 3 + 1] = Math.random() * 3; pa[pi * 3 + 2] = Math.sin(a2) * rr; } pg.setAttribute('position', new T.BufferAttribute(pa, 3));
        var pts = new T.Points(pg, new T.PointsMaterial({ color: col, size: .12, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })); g.add(pts); g.userData.motes = pts;
        var pl = new T.PointLight(col, .9, 6); pl.position.y = 1.6; g.add(pl); g.userData.plight = pl; }
      g.userData.m3 = mdl; g.userData.s0 = sc; g.userData.mon = isMon; g.userData.ph = Math.random() * 5; world.add(g); chars[id] = g; return g; }
    if (sheet === 'BALL') { var bl = ball3d(); bl.position.y = .16; g.add(bl); g.add(blob()); g.userData.ball = bl; g.userData.mon = 1; world.add(g); chars[id] = g; return g; }
    sp.castShadow = true; g.add(sp); g.add(blob()); g.userData = { sp: sp, mat: mat, mon: isMon };
    world.add(g); chars[id] = g; return g;
  }
  function setChar(id, x, y, dir, fr, hop) {
    var g = chars[id]; if (!g) return;
    g.position.set(x + .5, (hop || 0) + groundY(x + .5, y + .5), y + .5);
    if (g.userData.chibi) {
      var targ = [0, Math.PI, -Math.PI / 2, Math.PI / 2][dir], cur = g.userData.chibi.rotation.y, d = targ - cur;
      while (d > Math.PI) d -= 6.283; while (d < -Math.PI) d += 6.283; g.userData.chibi.rotation.y = cur + d * Math.min(1, (clock - (g.userData.lt === undefined ? clock : g.userData.lt)) * 18 + .25);
      var rg = g.userData.rig, ud = g.userData, dtc = Math.min(.05, Math.max(0, clock - (ud.lt === undefined ? clock : ud.lt))); ud.lt = clock;
      ud.wk = (ud.wk || 0) + ((fr > 0 ? 1 : 0) - (ud.wk || 0)) * Math.min(1, dtc * 14); if (fr > 0) ud.ph = (ud.ph || 0) + dtc * 12.5; else if (ud.wk < .05) ud.ph = 0;
      var ph = ud.ph || 0, sw = Math.sin(ph) * .7 * ud.wk;
      rg.legs[0].rotation.x = sw; rg.legs[1].rotation.x = -sw; rg.arms[0].rotation.x = -sw * .8; rg.arms[1].rotation.x = sw * .8;
      rg.body.position.y = Math.abs(Math.cos(ph)) * .05 * ud.wk + Math.sin(clock * 2.4 + x) * .008 * (1 - ud.wk); rg.head.rotation.z = Math.sin(ph) * .04 * ud.wk;
      if (rg.face) { rg.blinkT -= dtc; var sh = rg.blinkT < 0; rg.face.map = sh ? rg.shut : rg.open; if (rg.blinkT < -.12) rg.blinkT = 2 + Math.random() * 3; } rg.head.rotation.x = -.3 + Math.abs(Math.sin(ph)) * .04 * ud.wk + Math.sin(clock * 1.7 + y) * .02 * (1 - ud.wk); rg.body.rotation.y = Math.sin(ph) * .06 * ud.wk;
      g.visible = true; return;
    }
    if (g.userData.m3 || g.userData.ball) { g.visible = true; return; }
    if (!g.userData.mon) { var t = g.userData.mat.map; t.offset.set((fr % 4) * .25, 1 - (dir + 1) * .25); }
    g.visible = true;
  }
  function hideChar(id) { if (chars[id]) chars[id].visible = false; }
  function clearChars() { for (var k in chars) { if (chars[k].userData.nb) continue; world.remove(chars[k]); delete chars[k]; } }   /* les PNJ des cartes voisines (gardées en mémoire) restent */
  // EAU comme dans les remakes : une seule surface lisse, bords arrondis (champ de distance flouté), couleur profonde au milieu,
  // turquoise vers le bord (on voit le sable), écume qui bouge sur la berge, vaguelettes, reflet du ciel et éclats de soleil.
  function waterSurf(m) {
    var R = 6, W = m.w * R, H = m.h * R, f = new Float32Array(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) f[y * W + x] = m.rows[Math.floor(y / R)][Math.floor(x / R)] === '~' ? 1 : 0;
    function blur(a, r) { var b = new Float32Array(a.length), c = new Float32Array(a.length), n = 2 * r + 1;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var s0 = 0; for (var k = -r; k <= r; k++) s0 += a[y * W + Math.min(W - 1, Math.max(0, x + k))]; b[y * W + x] = s0 / n; }
      for (var x2 = 0; x2 < W; x2++) for (var y2 = 0; y2 < H; y2++) { var s1 = 0; for (var k2 = -r; k2 <= r; k2++) s1 += b[Math.min(H - 1, Math.max(0, y2 + k2)) * W + x2]; c[y2 * W + x2] = s1 / n; } return c; }
    var g = blur(blur(f, 3), 3), d = blur(blur(f, 9), 9), px = new Uint8Array(W * H * 4);
    for (var i = 0; i < W * H; i++) { px[i * 4] = Math.round(g[i] * 255); px[i * 4 + 1] = Math.round(Math.min(1, d[i]) * 255); px[i * 4 + 3] = 255; }
    var tx2 = new T.DataTexture(px, W, H, T.RGBAFormat); tx2.magFilter = tx2.minFilter = T.LinearFilter; tx2.flipY = false; tx2.needsUpdate = true;
    var mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, tox: { value: m.tox ? 1 : 0 }, F: { value: tx2 }, S: { value: new T.Vector2(m.w, m.h) } },
      vertexShader: 'varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: ['uniform float t,tox;uniform sampler2D F;uniform vec2 S;varying vec3 wp;',
        'float h(vec2 p){return sin(p.x*2.1+t*1.4)*sin(p.y*1.9-t*1.1)*.5+sin((p.x+p.y)*3.7+t*2.1)*.3+sin((p.x-p.y)*6.3-t*2.8)*.2;}',
        'void main(){vec2 uv=wp.xz/S;vec4 q=texture2D(F,uv);float e=q.r,dp=q.g;if(e<.42)discard;',
        ' vec2 p=wp.xz;float e1=.04;vec3 n=normalize(vec3(h(p+vec2(e1,0.))-h(p-vec2(e1,0.)),.35,h(p+vec2(0.,e1))-h(p-vec2(0.,e1))));',
        ' vec3 v=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(n,v),0.),3.);',
        ' vec3 deep=vec3(.05,.26,.62),shal=vec3(.18,.72,.82);vec3 c=mix(shal,deep,smoothstep(.45,.95,dp));',
        ' c=mix(c,vec3(.55,.8,1.),fr*.55);',
        ' vec3 L=normalize(vec3(.4,.9,.3));float sp=pow(max(dot(reflect(-L,n),v),0.),60.);c+=sp*1.2;',
        ' float ca=pow(abs(sin(p.x*5.+h(p*1.3)*2.+t)*sin(p.y*5.-t*.8)),8.);c+=ca*.12*(1.-smoothstep(.5,1.,dp));',
        ' float fo=smoothstep(.62,.46,e)*(.55+.45*sin(t*2.+p.x*3.+p.y*2.));fo+=smoothstep(.56,.48,e+.03*sin(t*1.5+p.x*7.));c=mix(c,vec3(.95,.98,1.),clamp(fo,0.,1.)*.85);',
        ' c=mix(c,vec3(.35,.7,.15),tox*.6);',
        ' float a=mix(.55,.92,smoothstep(.45,.85,dp));a=max(a,clamp(fo,0.,1.)*.9);a*=smoothstep(.42,.47,e);',
        ' gl_FragColor=vec4(c,a);}'].join('\n') });
    waterMats.push(mat);
    var me = new T.Mesh(new T.PlaneGeometry(m.w, m.h, 1, 1), mat); me.rotation.x = -Math.PI / 2; me.position.set(m.w / 2, .05, m.h / 2); me.renderOrder = 2; return me;
  }
  function waterMat(toxic) {
    var m = new T.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, tox: { value: toxic ? 1 : 0 } },
      vertexShader: 'varying vec3 wp;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform float t,tox;varying vec3 wp;void main(){float a=sin(wp.x*2.3+t*1.6)*sin(wp.z*2.1-t*1.3)+sin((wp.x+wp.z)*4.1+t*2.4)*.5;vec3 c=mix(vec3(.16,.48,.86),vec3(.36,.72,1.),a*.3+.4);c=mix(c,vec3(.4,.8,.2),tox*.6);float s=smoothstep(1.28,1.45,a+sin(wp.x*7.+t*3.)*.3);c+=s*.55;gl_FragColor=vec4(c,.86);}' });
    waterMats.push(m); return m;
  }
  // ---------- JARDIN DE LA PENSION : les monstros déposés se promènent dehors ----------
  var PEN = [];
  function penGarden(m) {
    var cells = []; for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) if (m.rows[y][x] === 'G') cells.push([x + .5, y + .5]);
    if (!cells.length) return;
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; cells.forEach(function (c) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); z0 = Math.min(z0, c[1]); z1 = Math.max(z1, c[1]); });
    var wood = std(0x9a6a3a), wood2 = std(0xc89060);
    // clôture en bois (poteaux + 2 lisses) autour du jardin
    function rail(ax, az, bx, bz) { var L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / .9));
      for (var i = 0; i <= n; i++) { var t = i / n; addBox(mapG, .14, .75, .14, wood, ax + (bx - ax) * t, .37, az + (bz - az) * t); }
      [.3, .58].forEach(function (h) { var r = addBox(mapG, L, .08, .06, wood2, (ax + bx) / 2, h, (az + bz) / 2, false); r.rotation.y = -Math.atan2(bz - az, bx - ax); }); }
    var X0 = x0 - .55, X1 = x1 + .5, Z0 = z0 - .55, Z1 = z1 + .5;
    var cor = []; for (var yy = 0; yy < m.h; yy++) for (var xx = 0; xx < m.w; xx++) if (m.rows[yy][xx] === 'u') cor.push([xx, yy]);
    if (cor.length) { // COULOIR de la pension au jardin : porte de côté, allée en pierres, clôture, petit portillon ouvert
      var cx0 = cor[0][0], cz0 = Math.min.apply(null, cor.map(function (c) { return c[1]; })), gx = cx0;
      rail(X0, Z0, gx, Z0); rail(X0, Z0, X0, Z1); rail(X0, Z1, X1, Z1);
      rail(cx0 + .95, cz0, cx0 + .95, Z0); var bEnd = 12.8; (m.bld || []).forEach(function (b) { if (b.pension) bEnd = b.y + b.h - .2; }); rail(cx0 + .02, bEnd, cx0 + .02, Z0);
      cor.forEach(function (c, k) { for (var q = 0; q < 2; q++) { var st = new T.Mesh(G('cstep', function () { return new T.CylinderGeometry(.2, .22, .05, 10); }), std(0xc8bca8, { flatShading: true })); st.position.set(c[0] + .35 + q * .3, .03, c[1] + .3 + q * .4); st.rotation.y = k + q; st.receiveShadow = true; mapG.add(st); } });
      [gx + .05, gx + .9].forEach(function (px) { addBox(mapG, .16, .95, .16, wood, px, .47, Z0); }); var gate = new T.Group(); gate.position.set(gx + .1, 0, Z0); gate.rotation.y = -1.1; mapG.add(gate);
      [.3, .58].forEach(function (h) { addBox(gate, .75, .08, .05, wood2, .38, h, 0, false); }); [.1, .38, .66].forEach(function (px) { addBox(gate, .07, .55, .05, wood2, px, .44, 0, false); });
      var dz0 = cz0 + .9, door = addBox(mapG, .06, 1.15, .62, std(0x8a5a30), cx0 + .02, .58, dz0); addBox(mapG, .08, 1.28, .78, std(0xf0e0c0), cx0, .64, dz0, false); door.position.x = cx0 + .05;
      var kn = new T.Mesh(G('knob', function () { return new T.SphereGeometry(.04, 8, 6); }), std(0xffd040)); kn.position.set(cx0 + .1, .58, dz0 + .2); mapG.add(kn);
      var hs = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ map: (function () { var c = ART.cv(128, 128), x = c.getContext('2d'); x.fillStyle = '#ff8ab8'; x.beginPath(); x.moveTo(64, 112); x.bezierCurveTo(0, 64, 18, 10, 64, 40); x.bezierCurveTo(110, 10, 128, 64, 64, 112); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('JARDIN', 64, 70); return tex(c); })(), transparent: true }));
      hs.position.set(cx0 + .08, 1.45, dz0); hs.rotation.y = Math.PI / 2; mapG.add(hs);
    } else { rail(X0, Z0, X1, Z0); rail(X0, Z0, X0, Z1); rail(X0, Z1, X1, Z1); }
    // décor : petite mare, abreuvoir, coussins, nichoir, balles de jeu, fleurs
    var pond = new T.Mesh(new T.CircleGeometry(.75, 24), new T.MeshStandardMaterial({ color: 0x4ab8e0, roughness: .15, metalness: .1 })); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.4, 1, 1); pond.position.set(X1 - 1.4, .03, (Z0 + Z1) / 2); mapG.add(pond);
    for (var k = 0; k < 9; k++) { var a = k / 9 * 6.283, st = new T.Mesh(G('pst', function () { return new T.DodecahedronGeometry(.16, 0); }), std(0xb8b0a0, { flatShading: true })); st.position.set(pond.position.x + Math.cos(a) * 1.05, .06, pond.position.z + Math.sin(a) * .78); st.scale.y = .5; mapG.add(st); }
    var cush = [0xff8ab8, 0x8ad0ff, 0xffd060]; for (var q = 0; q < 3; q++) { var cu = new T.Mesh(G('cush', function () { return new T.CylinderGeometry(.42, .46, .14, 18); }), std(cush[q])); cu.position.set(X0 + 1.2 + q * 1.4, .07, Z0 + .6 + (q % 2) * .7); cu.receiveShadow = true; mapG.add(cu); }
    var ballC = [0xff4060, 0x40c0ff]; for (var q2 = 0; q2 < 2; q2++) { var bl = new T.Mesh(G('pball', function () { return new T.SphereGeometry(.16, 16, 12); }), std(ballC[q2])); bl.position.set(X0 + 5 + q2 * 2.3, .16, Z1 - .5); bl.castShadow = true; mapG.add(bl); }
    var post = addBox(mapG, .1, 1.3, .1, wood, X0 + .4, .65, Z1 - .4), bh = addBox(mapG, .5, .45, .45, std(0xe06a50), X0 + .4, 1.45, Z1 - .4); var rf = new T.Mesh(new T.ConeGeometry(.42, .3, 4), std(0x6a3a2a)); rf.rotation.y = Math.PI / 4; rf.position.set(X0 + .4, 1.82, Z1 - .4); mapG.add(rf);
    var mons = (window.S && S.pen && S.pen.m) || [];
    mons.forEach(function (mon, i) { try {
      var mdl = MON3D.build(mon.id, mon.shiny), g = new T.Group(); mdl.scale.setScalar(.95); g.add(mdl); g.add(blob());
      var c = cells[(i * 7 + 3) % cells.length]; g.position.set(c[0], 0, c[1]); mapG.add(g);
      PEN.push({ g: g, mdl: mdl, rig: mdl.userData.rig, ph: i * 2.3, tx: c[0], tz: c[1], wait: 1 + i, box: [x0, x1, z0, z1], heart: 0 });
    } catch (e) { console.warn('pension', e); } });
  }
  function penTick(dt) {
    for (var i = 0; i < PEN.length; i++) { var p = PEN[i], g = p.g, dx = p.tx - g.position.x, dz = p.tz - g.position.z, d = Math.hypot(dx, dz);
      p.ph += dt; if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) { p.tx = p.box[0] + Math.random() * (p.box[1] - p.box[0]); p.tz = p.box[2] + Math.random() * (p.box[3] - p.box[2]); } }
      else if (d > .05) { var sp = Math.min(d, dt * 1.1); g.position.x += dx / d * sp; g.position.z += dz / d * sp; g.position.y = groundY(g.position.x, g.position.z); var ty = Math.atan2(dx, dz), dy = ty - g.rotation.y; while (dy > Math.PI) dy -= 6.283; while (dy < -Math.PI) dy += 6.283; g.rotation.y += dy * Math.min(1, dt * 6); p.mdl.position.y = Math.abs(Math.sin(p.ph * 9)) * .08; }
      else { p.wait = 1.5 + Math.random() * 3; p.mdl.position.y = 0; if (PEN.length === 2 && Math.random() < .5) { var o = PEN[1 - i].g.position; g.rotation.y = Math.atan2(o.x - g.position.x, o.z - g.position.z); } }
      if (p.rig) MON3D.anim(p.rig, p.ph, dt, 0); }
  }

  // ---------- AUTOUR DE LA CARTE : le monde continue (forêt, rochers, arbres morts…), les passages restent ouverts ----------
  function instOf(proto, list) { proto.updateMatrixWorld(true); var out = [], M = new T.Matrix4(), P = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    proto.traverse(function (o) { if (!o.isMesh) return; var im = new T.InstancedMesh(o.geometry, o.material, list.length); im.castShadow = false; im.receiveShadow = true;
      list.forEach(function (p, i) { q.setFromAxisAngle(up, p[3]); sc.set(p[2], p[2] * (p[4] || 1), p[2]); P.compose(new T.Vector3(p[0], 0, p[1]), q, sc); M.multiplyMatrices(P, o.matrixWorld); im.setMatrixAt(i, M); }); im.userData.shared = true; out.push(im); });
    return out; }
  function outsideFill(m, flags, treeCol) { var it = outsideFillG(m, flags, treeCol), r; do { r = it.next(); } while (!r.done); }
  function* outsideFillG(m, flags, treeCol) { if (m.inside) return; if (m.dark || m.id === 'grotte') { caveRim(m); return; } var W = m.w, H = m.h, bl = typeof BLOCK === 'string' ? BLOCK : '#~X';
    function op(x, y) { var r = m.rows[y]; return r && r[x] && bl.indexOf(r[x]) < 0; }
    var oN = [], oS = [], oW = [], oE = []; for (var x = 0; x < W; x++) { oN[x] = op(x, 0); oS[x] = op(x, H - 1); } for (var y = 0; y < H; y++) { oW[y] = op(0, y); oE[y] = op(W - 1, y); }
    (m.warps || []).forEach(function (w) { if (w.y === 0) oN[w.x] = 1; if (w.y === H - 1) oS[w.x] = 1; if (w.x === 0) oW[w.y] = 1; if (w.x === W - 1) oE[w.y] = 1; });
    function near(arr, v) { for (var i = Math.max(0, Math.floor(v - 1.6)); i <= Math.min(arr.length - 1, Math.ceil(v + 1.6)); i++) if (arr[i]) return 1; return 0; }
    var kind = m.tox && !flags.fin ? 'dead' : m.biome === 'desert' ? 'desert' : (m.dark || m.id === 'grotte') ? 'cave' : m.biome === 'pine' ? 'pine' : 'forest';
    var MS = {}; (m.warps || []).forEach(function (w) { if (w.to !== 'grotte' || m.id === 'grotte') return; if (w.x === 0) MS.w = 1; else if (w.x === W - 1) MS.e = 1; else if (w.y <= 5) MS.n = 1; else if (w.y >= H - 6) MS.s = 1; });
    if (m.id === 'route3' || m.id === 'victoire' || m.biome === 'volcan' || m.snow || /pico|nevado/i.test(m.name || '')) MS = { n: 1, e: 1, s: 1, w: 1 };
    // DÉCOR IDENTIQUE DES DEUX CÔTÉS D'UN PASSAGE : le côté qui mène à une autre carte prend le style commun aux deux cartes (montagne > terres mortes > désert > sapins > forêt)
    var SKD = {}; (function () { function sty(q) { if (!q || q.inside || q.dark || q.id === 'grotte') return null; var mt = q.id === 'route3' || q.id === 'victoire' || q.biome === 'volcan' || q.snow || /pico|nevado/i.test(q.name || ''); var k = q.tox && !flags.fin ? 'dead' : q.biome === 'desert' ? 'desert' : q.biome === 'pine' ? 'pine' : 'forest'; return { mt: mt, k: k }; }
      var RK = { forest: 0, pine: 1, desert: 2, dead: 3 }, me = sty(m), nb = {}; if (!me) return;
      if (m.edge) for (var e in m.edge) if (m.edge[e] && m.edge[e].to) nb[e] = m.edge[e].to;
      (m.warps || []).forEach(function (w) { var sd = w.x === 0 ? 'w' : w.x === W - 1 ? 'e' : w.y === 0 ? 'n' : w.y === H - 1 ? 's' : null; if (sd && !nb[sd]) nb[sd] = w.to; });
      for (var sd in nb) { var o = sty(window.MAPS && MAPS[nb[sd]]); if (!o) continue; if (me.mt || o.mt) MS[sd] = 1; else { delete MS[sd]; SKD[sd] = RK[o.k] > RK[me.k] ? o.k : me.k; } } })();
    var Mt = [], A = [], Bk = [], Rk = [], hs = 7, kind0 = kind;
    for (var gx = -9; gx < W + 9; gx += 1.25) for (var gz = -9; gz < H + 9; gz += 1.25) { if (TB()) yield 'autour-pts'; hs = (hs * 16807) % 2147483647; var r1 = hs / 2147483647; hs = (hs * 16807) % 2147483647; var r2 = hs / 2147483647;
      var px = gx + (r1 - .5) * .9, pz = gz + (r2 - .5) * .9; if (px > -.4 && px < W + .4 && pz > -.4 && pz < H + .4) continue; if (inNb(px, pz)) continue;
      var d = Math.max(-px, px - W, -pz, pz - H, 0); if (GQ === 0 && d > 5) continue; if (r1 * r2 > Math.max(.3, .97 - d * .04)) continue;
      if (pz < 0 && px > 0 && px < W && near(oN, px)) continue; if (pz > H && px > 0 && px < W && near(oS, px)) continue; if (px < 0 && pz > 0 && pz < H && near(oW, pz)) continue; if (px > W && pz > 0 && pz < H && near(oE, pz)) continue;
      var sd = px < 0 && -px >= Math.max(pz - H, -pz) ? 'w' : px > W && px - W >= Math.max(pz - H, -pz) ? 'e' : pz < 0 ? 'n' : 's';
      if (MS[sd]) continue;
      kind = SKD[sd] || kind0;
      var sc = .85 + r2 * .6 + Math.min(.6, d * .05), ry = r1 * 6.28;
      if (kind === 'desert' || kind === 'cave') { if (r2 < .7) Rk.push([px, pz, sc * (kind === 'cave' ? 1.3 : .9), ry, .7 + r1 * .9]); }
      else if (kind === 'dead') { if (r2 < .45) A.push([px, pz, sc * .9, ry, 0]); else if (r2 < .75) Rk.push([px, pz, sc, ry, .8 + r1]); } else if (kind === 'pine' || r2 < .8) A.push([px, pz, sc, ry, 0]); else Bk.push([px, pz, sc, ry, 0]); }
    if (TB()) yield 'autour'; kind = kind0; if (Object.keys(MS).length) yield* mountainFillG(m, MS, kind); if (TB()) yield 'montagne';
    var tc = kind === 'dead' ? 0x4a3e58 : treeCol[0];
    A.forEach(function (e, i) { e[4] = i % 3; }); Bk.forEach(function (e, i) { e[4] = i % 3; }); forestInst(A, 'pine', tc); if (TB()) yield 'autour-sapins'; forestInst(Bk, 'round', treeCol[1] || tc); if (TB()) yield 'autour-arbres';
    if (Rk.length) { var rp = new T.Mesh(G('ofr', function () { return new T.DodecahedronGeometry(.55, 0); }), std(kind === 'desert' ? 0xc8925a : 0x4e4448, { flatShading: true })); rp.position.y = .3; var g0 = new T.Group(); g0.add(rp); instOf(g0, Rk).forEach(function (q) { mapG.add(q); }); }
  }


  // grotte : autour, le même rocher en hauteur (corniche), puis le noir au loin
  function caveRim(m) { var W = m.w, H = m.h, L = [];
    for (var gx = -4; gx < W + 4; gx++) for (var gz = -4; gz < H + 4; gz++) { var cx = gx + .5, cz = gz + .5; if (cx > 0 && cx < W && cz > 0 && cz < H) continue; var d = Math.max(-cx, cx - W, -cz, cz - H); if (d > 3.2 + hsh3(gx, gz, 5) * 1.2) continue; L.push([cx, cz, 1.6 + hsh3(gx, gz, 6) * .3]); }
    var side = std(0x5a4a40, { map: tex(ART.tile('cave'), true) }), top = std(0x6a5a50, { map: tex(ART.tile('cave'), true) }), im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), [side, side, top, top, side, side], L.length), M = new T.Matrix4(), q = new T.Quaternion();
    L.forEach(function (e, i) { M.compose(new T.Vector3(e[0], e[2] / 2, e[1]), q, new T.Vector3(1.01, e[2], 1.01)); im.setMatrixAt(i, M); }); im.receiveShadow = true; mapG.add(im);
    var B = L.filter(function (e) { return hsh3(e[0], e[1], 9) < .25; }); if (B.length) { var rk = new T.InstancedMesh(G('mtb', function () { return new T.DodecahedronGeometry(.5, 0); }), std(0x5e4e46, { flatShading: true }), B.length); B.forEach(function (e, i) { var sc = .5 + hsh3(e[0], e[1], 10) * .5; M.compose(new T.Vector3(e[0], e[2] + sc * .2, e[1]), new T.Quaternion().setFromEuler(new T.Euler(i, i * .6, 0)), new T.Vector3(sc, sc * .8, sc)); rk.setMatrixAt(i, M); }); mapG.add(rk); } }
  // MONTAGNE autour de l'entrée de la grotte : falaises en plateaux (strates de roche) et dessus rocheux avec gros blocs
  var STRT = {};
  function strataTex(kind) { if (STRT[kind]) return STRT[kind]; var c = ART.cv(128, 128), x = c.getContext('2d'), P = kind === 'desert' ? ['#b07040', '#c8885a', '#9a5e36', '#d49a6a'] : kind === 'soil' ? ['#7a5634', '#8e6640', '#6a4a2c', '#9a7048'] : kind === 'ash' ? ['#5a5060', '#6a6070', '#4a4250', '#787080'] : ['#6a5e58', '#7e7068', '#5a4e4a', '#8a7c72'], r = 5; function R() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (var y = 0; y < 128; y += 8 + Math.floor(R() * 6)) { x.fillStyle = P[Math.floor(R() * 4)]; x.fillRect(0, y, 128, 16); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, y, 128, 2); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, y + 2, 128, 1); }
    for (var i = 0; i < 40; i++) { x.strokeStyle = 'rgba(0,0,0,' + (.15 + R() * .2) + ')'; x.lineWidth = 1 + R() * 1.5; x.beginPath(); var xx = R() * 128, yy = R() * 128; x.moveTo(xx, yy); x.lineTo(xx + (R() - .5) * 10, yy + 6 + R() * 14); x.stroke(); }
    var t = tex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return (STRT[kind] = t); }
  // matériau à projection triplanaire : strates sur les pentes, texture du dessus (herbe / sable / roche) là où c'est plat
  function triMat(sideTex, topTex, topHex) { var mm = new T.MeshLambertMaterial({ color: 0xffffff, map: sideTex }), topCol = new T.Color(topHex);
    mm.onBeforeCompile = function (sh) { sh.uniforms.tTop = { value: topTex || sideTex }; sh.uniforms.uTopC = { value: topCol }; sh.uniforms.uHasTop = { value: topTex ? 1 : 0 };
      sh.vertexShader = 'varying vec3 vWP; varying vec3 vWN;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = 'uniform sampler2D tTop; uniform vec3 uTopC; uniform float uHasTop; varying vec3 vWP; varying vec3 vWN;\n' + sh.fragmentShader.replace('#include <map_fragment>',
        'vec3 nn = normalize(vWN); vec3 bw = pow(abs(nn), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);\n' +
        ' vec4 sX = texture2D(map, vec2(vWP.z * .5, vWP.y * .42)), sZ = texture2D(map, vec2(vWP.x * .5, vWP.y * .42));\n' +
        ' vec3 side = (sX.rgb * bw.x + sZ.rgb * bw.z) / max(.001, bw.x + bw.z);\n' +
        ' vec3 top = uHasTop > .5 ? texture2D(tTop, vWP.xz * .5).rgb * uTopC * 1.25 : uTopC;\n' +
        ' float k = smoothstep(.55, .78, nn.y);\n' +
        ' vec3 col = mix(side, top, k); col *= .86 + .14 * smoothstep(0., 7., vWP.y);\n' +
        ' diffuseColor.rgb *= col;'); };
    mm.customProgramCacheKey = function () { return 'triMat'; }; return mm; }
  // falaises DANS la carte (cases X) : un seul maillage arrondi au lieu de cubes
  function cliffMesh(m, XC, flags) { var it = cliffMeshG(m, XC, flags), r; do { r = it.next(); } while (!r.done); }
  function* cliffMeshG(m, XC, flags) { if (!XC.length) return; var set = {}, HH = {}; XC.forEach(function (c) { set[c[0] + ',' + c[1]] = 1; HH[c[0] + ',' + c[1]] = c[2]; });
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; XC.forEach(function (c) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); z0 = Math.min(z0, c[1]); z1 = Math.max(z1, c[1]); });
    var SP = .25, r = .36, ox = x0 - 1, oz = z0 - 1, NX = Math.round((x1 - x0 + 3) / SP) + 1, NZ = Math.round((z1 - z0 + 3) / SP) + 1, HV = new Float32Array(NX * NZ), pos = [], idx = [];
    var OFF = [[-r, -r], [0, -r], [r, -r], [-r, 0], [0, 0], [r, 0], [-r, r], [0, r], [r, r]];
    for (var j = 0; j < NZ; j++) for (var i = 0; i < NX; i++) { if (i === 0 && TB()) yield 'falaise-grille'; var wx = ox + i * SP, wz = oz + j * SP, n = 0, hs = 0, hn = 0;
      OFF.forEach(function (o) { var k = Math.max(0, Math.min(m.w - 1, Math.floor(wx + o[0]))) + ',' + Math.max(0, Math.min(m.h - 1, Math.floor(wz + o[1]))); if (set[k]) { n++; hs += HH[k]; hn++; } });
      var occ = n / 9, f = Math.max(0, Math.min(1, (occ - .45) / .4)); f = f * f * (3 - 2 * f); var hv = hn ? hs / hn : 0; HV[j * NX + i] = f * hv; pos.push(wx, f * hv, wz); }
    for (j = 0; j < NZ - 1; j++) for (i = 0; i < NX - 1; i++) { var a0 = j * NX + i, a1 = a0 + 1, a2 = a0 + NX, a3 = a2 + 1; if (HV[a0] + HV[a1] + HV[a2] + HV[a3] <= 0) continue; idx.push(a0, a2, a1, a1, a2, a3); }
    if (TB()) yield 'falaise-index'; var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); if (TB()) yield 'falaise-normales';
    var des = m.biome === 'desert', tox = m.tox && !flags.fin, vol = m.biome === 'volcan';
    var mt = triMat(strataTex(des ? 'desert' : tox ? 'ash' : vol ? 'rock' : 'soil'), des ? tex(ART.tile('sand', 0), false) : tox ? null : vol ? tex(ART.tile('ash', 0), false) : tex(ART.tile('grass', 0), false), des ? 0xc8a070 : tox ? 0x6a6070 : vol ? 0x8a7c78 : 0x78b050);
    var me = new T.Mesh(g, mt); me.castShadow = true; me.receiveShadow = true; mapG.add(me); }
  // vrais rochers (Quaternius CC0, 5 modèles instanciés) : liste [x, y, z, taille, rotation]
  var ROCKG = {};
  function rockInst(list, tint) { var par = mapG, by = [[], [], [], [], []]; list.forEach(function (e, i) { by[Math.floor(hsh3(e[0], e[2], 31) * 5) % 5].push(e); });
    by.forEach(function (L, k) { if (!L.length) return; glbGet('trees/Rock_' + (k + 1) + '.glb', function (sc) { var mesh = null; sc.traverse(function (o) { if (!mesh && o.isMesh) mesh = o; }); if (!mesh) return;
      var g = ROCKG[k]; if (!g) { g = mesh.geometry.clone(); g.computeBoundingBox(); var bb = g.boundingBox, d = new T.Vector3(); bb.getSize(d); var s0 = 1 / Math.max(d.x, d.z); g.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); g.scale(s0, s0, s0); ROCKG[k] = g; }
      var mt = mesh.material.clone(); mt.color = new T.Color(tint); var im = new T.InstancedMesh(g, mt, L.length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
      L.forEach(function (e, i) { q.setFromAxisAngle(up, e[4]); M.compose(new T.Vector3(e[0], e[1], e[2]), q, new T.Vector3(e[3], e[3] * .85, e[3])); im.setMatrixAt(i, M); });
      im.castShadow = true; im.receiveShadow = true; im.userData.shared = true; par.add(im); }); }); }
  function mountainFill(m, MS, kind) { var it = mountainFillG(m, MS, kind), r; do { r = it.next(); } while (!r.done); }
  function* mountainFillG(m, MS, kind) { var W = m.w, H = m.h, des = m.biome === 'desert', sk = des ? 'desert' : 'rock';
    var vol = m.biome === 'volcan', sideM = new T.MeshLambertMaterial({ map: strataTex(des ? 'desert' : (m.tox || vol) ? 'rock' : 'soil') }), topM = des ? std(0xd4a070, { map: tex(ART.tile('sand', 0), false) }) : m.tox ? std(0x7a7078) : vol ? std(0x6a5a58, { map: tex(ART.tile('cave', 0), false) }) : std(0x8ad060, { map: tex(ART.tile('grass', 0), false) }), rockM = std(des ? 0xc89060 : 0x8a7e76, { flatShading: true }), box = new T.BoxGeometry(1, 1, 1), L = [];
    // MAILLAGE CONTINU (plus de cubes) : champ de hauteur en terrasses arrondies autour de la carte, falaises verticales au bord
    var nz = vnoise(m.w * 7 + m.h * 13), R0 = 12;
    function sideOf(x, z) { return x < 0 && -x >= Math.max(z - H, -z) ? 'w' : x > W && x - W >= Math.max(z - H, -z) ? 'e' : z < 0 ? 'n' : 's'; }
    var CAVE = (m.warps || []).filter(function (w) { return w.to === 'grotte' && (w.x === 0 || w.x === W - 1); }).map(function (w) { return [w.x === 0 ? 0 : W, w.y + .5]; });
    function hM(x, z) { if (x > 0 && x < W && z > 0 && z < H) return 0; if (inNb(x, z)) return 0;
      for (var ci = 0; ci < CAVE.length; ci++) { var cv = CAVE[ci], dx = Math.abs(x - cv[0]), dz2 = Math.abs(z - cv[1]); if (dx < 1.55 && dz2 < 1.15 + dx * .2) return 0; } // renfoncement creusé dans la paroi devant l'entrée de la grotte var sd = sideOf(x, z); if (!MS[sd]) return 0;
      var d = Math.max(-x, x - W, -z, z - H); if (d <= 0) return 0;
      var b = d / 2.2 + nz(x * .3, z * .3) * .9, f = b - Math.floor(b), st = Math.floor(b) + (f > .72 ? (f - .72) / .28 : 0);
      var hh = 1.5 + st * 1.15 + (nz(x * 1.1 + 40, z * 1.1) - .5) * .14; hh = Math.min(hh, 7.5 + nz(x * .2, z * .2) * 1.5); if (sd === 's') hh = Math.min(hh, 1.2 + Math.max(0, d - .8) * .45); // côté caméra : jamais assez haut pour cacher le héros
      return hh * Math.min(1, d / .45); }
    var SP = .5, NX = Math.round((W + 2 * R0) / SP) + 1, NZ = Math.round((H + 2 * R0) / SP) + 1, HV = new Float32Array(NX * NZ), pos = [], idx = [], nrm, uv = [];
    for (var j = 0; j < NZ; j++) for (var i = 0; i < NX; i++) { if (i === 0 && TB()) yield 'montagne-grille'; var wx = -R0 + i * SP, wz = -R0 + j * SP; HV[j * NX + i] = hM(wx, wz); pos.push(wx, HV[j * NX + i], wz); uv.push(wx, wz); }
    for (j = 0; j < NZ - 1; j++) for (i = 0; i < NX - 1; i++) { if (i === 0 && TB()) yield 'montagne-index'; var a0 = j * NX + i, a1 = a0 + 1, a2 = a0 + NX, a3 = a2 + 1;
      if (HV[a0] + HV[a1] + HV[a2] + HV[a3] <= 0) continue; idx.push(a0, a2, a1, a1, a2, a3); }
    if (TB()) yield 'montagne-maille'; if (idx.length) { var mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); mg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); mg.setIndex(idx); mg.computeVertexNormals();
      if (TB()) yield 'montagne-normales'; var topTex = des ? tex(ART.tile('sand', 0), false) : m.tox ? null : vol ? tex(ART.tile('cave', 0), false) : tex(ART.tile('grass', 0), false), sideTex = strataTex(des ? 'desert' : (m.tox || vol) ? 'rock' : 'soil');
      var mm = triMat(sideTex, topTex, des ? 0xc8a070 : m.tox ? 0x7a7078 : vol ? 0x6a5a58 : 0x78b050);
      var sm = new T.Mesh(mg, mm); sm.castShadow = true; sm.receiveShadow = true; mapG.add(sm); }
    // hauteur des cases (pour les rochers et sapins posés dessus)
    for (var gx = -R0; gx < W + R0; gx++) for (var gz = -R0; gz < H + R0; gz++) { if (gz === -R0 && TB()) yield 'montagne-rochers'; var cx = gx + .5, cz = gz + .5, hc = hM(cx, cz); if (hc > 1.2) L.push([cx, cz, hc]); }
    if (TB()) yield 'montagne-pose'; var M = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), sc = new T.Vector3();
    // gros blocs et rochers posés sur le dessus
    var Bl = []; L.forEach(function (e, i) { if (hsh3(e[0], e[1], 7) < .22) Bl.push([e[0] + (hsh3(e[0], e[1], 8) - .5) * .4, e[1], .7 + hsh3(e[0], e[1], 9) * .8, i, e[2]]); });
    if (Bl.length) rockInst(Bl.map(function (e) { return [e[0], e[4] - .1, e[1], e[2] * .9, e[3] * 6.28]; }), des ? 0xe0a070 : m.tox ? 0x8a8090 : 0xb0a8a0);
    if (TB()) yield 'montagne-blocs'; if (!des && !m.tox && !vol) { var Pn = []; L.forEach(function (e) { if (hsh3(e[0], e[1], 21) < .3) Pn.push([e[0] + (hsh3(e[0], e[1], 22) - .5) * .5, e[1], .7 + hsh3(e[0], e[1], 23) * .4, e[0], Math.floor(hsh3(e[0], e[1], 24) * 3), e[2]]); }); if (Pn.length) { forestInst(Pn.map(function (e) { var q = [e[0], e[1], e[2], e[3], e[4]]; q.y = e[5] - .05; return q; }), 'pine', 0x3e9a3c); var ims = mapG.children.slice(-2 * 3); } Pn.length && mapG.children.forEach(function (o) { }); } }
  // entrée de grotte : arche de rochers sombre autour de l'ouverture (on comprend qu'on sort / entre dans une grotte)
  function caveMouth(x, z, ry, inside, open) { var dz = CURM && CURM.biome === 'desert', g = new T.Group(), rm = std(dz ? 0xb07a4a : 0x6a5e66, { flatShading: true }), rm2 = std(dz ? 0x9a6a40 : 0x55494f, { flatShading: true });
    // grosse porte arrondie, toute noire dedans (avec un peu de profondeur)
    var W2 = .95, RH = 1.15, sh = new T.Shape(); sh.moveTo(-W2, 0); sh.lineTo(-W2, RH); sh.absarc(0, RH, W2, Math.PI, 0, true); sh.lineTo(W2, 0); sh.lineTo(-W2, 0);
    var hole = new T.Mesh(new T.ShapeGeometry(sh, 24), new T.MeshBasicMaterial({ color: inside ? 0xfff4d0 : 0x020103 })); hole.position.z = -.35; g.add(hole);
    var tun = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .36, bevelEnabled: false, curveSegments: 24 }), new T.MeshBasicMaterial({ color: inside ? 0xb89a70 : 0x0a0608, side: T.BackSide })); tun.position.z = -.36; g.add(tun);
    if (inside) { var gl = new T.Sprite(new T.SpriteMaterial({ map: sprTex('glow'), color: 0xfff0c0, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); gl.position.set(0, 1.1, .1); gl.scale.setScalar(3.2); g.add(gl); }
    // encadrement de gros rochers qui suit l'arche
    var n = 15; for (var i = 0; i <= n; i++) { var t = i / n, px, py; if (t < .22) { px = -W2 - .28; py = t / .22 * RH; } else if (t > .78) { px = W2 + .28; py = (1 - t) / .22 * RH; } else { var a2 = Math.PI * (1 - (t - .22) / .56); px = Math.cos(a2) * (W2 + .28); py = RH + Math.sin(a2) * (W2 + .28); }
      if (open && px * open < 0 && py < RH * .9) continue; // côté caméra laissé dégagé : on voit le trou
      var r = new T.Mesh(G('cmr', function () { return new T.DodecahedronGeometry(.5, 0); }), i % 2 ? rm : rm2), s2 = .55 + hsh3(i, x, z) * .35; r.scale.set(s2, s2, s2 * .9); r.position.set(px, py, .05 + hsh3(i, z, x) * .12); r.rotation.set(i, i * .7, i * 1.3); r.castShadow = true; g.add(r); }
    for (var j = 0; j < 4; j++) { var tp = new T.Mesh(G('cmr', function () { return new T.DodecahedronGeometry(.5, 0); }), j % 2 ? rm : rm2); tp.scale.set(1.3 + j * .2, .9, 1.2); tp.position.set((j - 1.5) * .9, RH + W2 + .55 + (j % 2) * .2, -.3); tp.rotation.set(j, j * 2, 0); g.add(tp); }
    g.position.set(x, 0, z); g.rotation.y = ry; mapG.add(g); return g; }
  var CURM = null;

  // VRAIE CARTE VOISINE AU-DELÀ DU BORD (comme les jeux récents) : derrière un passage, on voit le vrai début de la route / de la ville d'à côté,
  // construit avec le même moteur (bande de 14 cases), au lieu d'un décor inventé ; le décor autour ne remplit plus cette zone
  var GHOST = false, NBR = [];
  function inNb(x, z) { for (var i = 0; i < NBR.length; i++) { var r = NBR[i]; if (x > r[0] - .3 && x < r[1] + .3 && z > r[2] - .3 && z < r[3] + .3) return true; } return false; }
  function neighbors(m, D0) { var out = [], D = D0 || 14; if (m.inside || m.dark || m.id === 'grotte' || !m.edge) return out;
    Object.keys(m.edge).forEach(function (sd) { var e = m.edge[sd], N = e && window.MAPS && MAPS[e.to]; if (!N || N.inside || N.dark || N.id === 'grotte') return;
      var ox, oz, c0, c1, r0, r1; // zone de N gardée (colonnes c0..c1, rangées r0..r1) et décalage : case N (bx,by) -> (bx+ox, by+oz)
      if (sd === 'e') { ox = m.w; oz = -(e.dy || 0); c0 = 0; c1 = Math.min(N.w, D); r0 = 0; r1 = N.h; }
      else if (sd === 'w') { ox = -N.w; oz = -(e.dy || 0); c0 = Math.max(0, N.w - D); c1 = N.w; r0 = 0; r1 = N.h; }
      else if (sd === 'n') { ox = -(e.dx || 0); oz = -N.h; c0 = 0; c1 = N.w; r0 = Math.max(0, N.h - D); r1 = N.h; }
      else { ox = -(e.dx || 0); oz = m.h; c0 = 0; c1 = N.w; r0 = 0; r1 = Math.min(N.h, D); }
      // bâtiments coupés : on agrandit la bande pour les garder entiers
      (N.bld || []).forEach(function (b) { if (b.x < c1 && b.x + b.w > c0 && b.y < r1 && b.y + b.h > r0) { if (sd === 'e') c1 = Math.max(c1, b.x + b.w); if (sd === 'w') c0 = Math.min(c0, b.x); if (sd === 's') r1 = Math.max(r1, b.y + b.h); if (sd === 'n') r0 = Math.min(r0, b.y); } });
      out.push({ sd: sd, N: N, ox: ox + c0, oz: oz + r0, c0: c0, c1: c1, r0: r0, r1: r1 }); });
    return out; }
  /* ===== MONDE CONTINU : chaque carte extérieure est un groupe complet, construit UNE fois, à sa place fixe par rapport à la carte courante.
     Passer la limite ne construit et ne détruit rien : on décale tout le monde (et la caméra) pour que la nouvelle carte soit à l'origine.
     Les voisines se construisent en tranches de 4 ms pendant qu'on marche, puis leurs textures / formes partent au GPU morceau par morceau. ===== */
  var WLAST = [], WR = {}, WCUR = null, BG = false, BGPOS = new T.Vector3(), WFREE = [], WSTAT = { maxSlice: 0, sync: 0 };
  function outOK(m) { return !!m && !m.inside && !m.dark && m.id !== 'grotte'; }
  function fkey(flags) { return (flags && flags.fin ? 1 : 0) + '|' + GQ; }
  function nbFull(m) { return neighbors(m, 9999); }
  function ctxGet() { return { mapG: mapG, removable: removable, waterMats: waterMats, fires: fires, doorArrows: doorArrows, slideDoors: slideDoors, PEN: PEN, SWAY: SWAY, PETALS: PETALS, SHAFTS: SHAFTS, spinners: spinners, bldFade: bldFade, flags3: flags3, NIGHTM: NIGHTM, TODS: TODS, CURM: CURM, FL: FL, GHM: GHM, BFLY: BFLY, GOX: GOX, GOY: GOY, SEAMS: SEAMS, NBR: NBR }; }
  function ctxSet(c) { mapG = c.mapG; removable = c.removable; waterMats = c.waterMats; fires = c.fires; doorArrows = c.doorArrows; slideDoors = c.slideDoors; PEN = c.PEN; SWAY = c.SWAY; PETALS = c.PETALS; SHAFTS = c.SHAFTS; spinners = c.spinners; bldFade = c.bldFade; flags3 = c.flags3; NIGHTM = c.NIGHTM; TODS = c.TODS; CURM = c.CURM; FL = c.FL; GHM = c.GHM; BFLY = c.BFLY; GOX = c.GOX; GOY = c.GOY; SEAMS = c.SEAMS; NBR = c.NBR; }
  function newRec(m, flags, pos) { var nbs = nbFull(m);
    return { id: m.id, m: m, flags: flags, fk: fkey(flags), pos: pos.clone(), stage: 'build', it: null, g: null,
      ctx: { mapG: null, removable: {}, waterMats: [], fires: [], doorArrows: [], slideDoors: [], PEN: [], SWAY: [], PETALS: null, SHAFTS: [], spinners: [], bldFade: [], flags3: [], NIGHTM: [], TODS: null, CURM: m, FL: flags, GHM: null, BFLY: [], GOX: 0, GOY: 0,
        SEAMS: nbs.map(function (nb) { return { sd: nb.sd, id: nb.N.id, at: function (X, Y) { return kindAt(nb.N, X - nb.ox + nb.c0, Y - nb.oz + nb.r0); } }; }),
        NBR: nbs.map(function (n) { return [n.ox, n.ox + (n.c1 - n.c0), n.oz, n.oz + (n.r1 - n.r0)]; }) } }; }
  // une tranche de travail sur une carte (jusqu'à l'heure « until ») ; renvoie vrai quand la carte est prête
  var PRXS = null, PRXC = null, PRXT = null, PRXM = null;
  function recStep(rec, until) {
    if (rec.stage === 'build') {
      if (!rec.it) rec.it = loadMap0G(rec.m, rec.flags);
      var act = ctxGet(), bg0 = BG, gh0 = GHOST, r = { done: false }; ctxSet(rec.ctx); BG = true; GHOST = false; BGPOS.copy(rec.pos); TBD = until;
      try { do { r = rec.it.next(); WLAST = [rec.id, 'build', r.value]; } while (!r.done && performance.now() < until); }
      catch (e) { console.warn('construction de carte', rec.id, e); r = { done: true }; }
      finally { rec.ctx = ctxGet(); ctxSet(act); BG = bg0; GHOST = gh0; TBD = 0; }
      if (r.done) { rec.g = rec.ctx.mapG; if (rec.g) rec.g.position.copy(rec.pos); rec.stage = 'npc'; rec.ni = 0; }
      return false; }
    if (rec.stage !== 'build') WLAST = [rec.id, rec.stage];
    if (rec.stage === 'npc') { var L = rec === WCUR ? [] : (rec.m.npcs || []);   /* la carte courante : ses PNJ sont gérés par le jeu (sinon doublons) */
      while (rec.ni < L.length && performance.now() < until) { var d = L[rec.ni++], key = d.id + '@' + rec.id;
        try { if (window.prepNpcDef) prepNpcDef(d); if (chars[key] || d.obj === 'pc' || d.obj === 'note') continue;
          if (d.mon) makeChar(key, null, d.mon); else if (d.obj === 'ball') makeChar(key, 'BALL', false); else makeChar(key, null, false, ART.LOOK[d.look] || ART.LOOK.kid);
          var c = chars[key]; c.userData.nb = { rec: rec.id, x: d.x, y: d.y, dir: d.dir || 0, def: d }; nbPlace(key); } catch (e) { console.warn('pnj voisin', key, e); } }
      if (rec.ni >= L.length) { rec.stage = 'upload'; rec.up = null; }
      return false; }
    if (rec.stage === 'upload') {
      if (!rec.up) { var tx = [], ms = [], seen = {}; if (rec.g) rec.g.traverse(function (o) { if (o.isMesh || o.isPoints) { ms.push(o); (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (mt) { if (!mt) return; ['map', 'emissiveMap', 'alphaMap', 'bumpMap', 'normalMap'].forEach(function (k) { var t = mt[k]; if (t && !seen[t.uuid]) { seen[t.uuid] = 1; tx.push(t); } }); }); } }); rec.up = { tx: tx, ms: ms, i: 0, j: 0 }; }
      var U = rec.up;
      if (!PRXS) { PRXS = new T.Scene(); PRXC = new T.OrthographicCamera(-1, 1, 1, -1, .1, 10); PRXT = new T.WebGLRenderTarget(4, 4); PRXM = new T.MeshBasicMaterial(); }
      while (U.i < U.tx.length && performance.now() < until) { try { R3.initTexture(U.tx[U.i]); } catch (e) { } U.i++; }
      while (U.i >= U.tx.length && U.j < U.ms.length && performance.now() < until) { var o = U.ms[U.j++], px2;
        try { if (o.isInstancedMesh) { px2 = new T.InstancedMesh(o.geometry, PRXM, o.count); px2.instanceMatrix = o.instanceMatrix; if (o.instanceColor) px2.instanceColor = o.instanceColor; } else if (o.isPoints) px2 = new T.Points(o.geometry, new T.PointsMaterial()); else px2 = new T.Mesh(o.geometry, PRXM);
          px2.frustumCulled = false; PRXS.add(px2); var ot = R3.getRenderTarget(); R3.setRenderTarget(PRXT); R3.render(PRXS, PRXC); R3.setRenderTarget(ot); PRXS.remove(px2); } catch (e) { } }
      if (U.i >= U.tx.length && U.j >= U.ms.length) rec.stage = 'compile';
      return false; }
    if (rec.stage === 'compile') { // programmes des matériaux compilés avec les vraies lumières (seul ce groupe est visible pendant la compilation)
      var hid = []; world.children.forEach(function (c) { if (c.isLight || c === rec.g) return; if (c.visible) { hid.push(c); c.visible = false; } });
      if (rec.g) rec.g.visible = true; try { R3.compile(world, camera); } catch (e) { } hid.forEach(function (c) { c.visible = true; });
      rec.stage = 'ready'; rec.g && (rec.g.visible = !!WCUR && !WCUR.hidden); for (var k in chars) if (chars[k].userData.nb && chars[k].userData.nb.rec === rec.id) nbPlace(k);
      if (WCUR && WCUR !== rec) animLists();
      return true; }
    return rec.stage === 'ready'; }
  function recFinish(rec) { if (rec.stage === 'ready') return; var t0 = performance.now(); while (rec.stage !== 'ready') recStep(rec, Infinity); WSTAT.sync++; WSTAT.lastSync = [rec.id, Math.round(performance.now() - t0)]; }
  // PNJ d'une carte voisine : visibles (immobiles) avant même d'y entrer
  function nbPlace(key) { var c = chars[key], u = c && c.userData.nb; if (!u) return; var rec = WR[u.rec]; if (!rec) return;
    var vis = rec.stage === 'ready' && !rec.hidden && (!window.npcVisible || npcVisible(u.def)); if (!vis) { c.visible = false; return; }
    setChar(key, u.x + rec.pos.x, u.y + rec.pos.z, u.dir, 0, u.def.mon ? 0 : 0); c.visible = true; }
  // listes animées (eau, feux, arbres qui se balancent…) : la carte courante + les voisines prêtes
  function animLists() { if (!WCUR) return; var c = WCUR.ctx, L = [WCUR].concat(Object.keys(WR).map(function (k) { return WR[k]; }).filter(function (r) { return r !== WCUR && r.stage === 'ready' && !r.hidden; }));
    function cat(k) { var o = []; L.forEach(function (r) { o = o.concat(r.ctx[k] || []); }); return o; }
    ctxSet(c); waterMats = cat('waterMats'); fires = cat('fires'); SWAY = cat('SWAY'); spinners = cat('spinners'); flags3 = cat('flags3'); NIGHTM = cat('NIGHTM'); SHAFTS = cat('SHAFTS');
    L.forEach(function (r) { if (r !== WCUR && r.ctx.PETALS) r.ctx.PETALS.visible = false; }); if (c.PETALS) c.PETALS.visible = true;
    if (TODS) NIGHTM.forEach(function (mm) { mm.emissive.setRGB(TODS.win, TODS.win * .9, TODS.win * .8); }); }
  function freeRec(rec, until) { if (!rec) return true; if (until !== undefined) { // libération par petits morceaux
      if (!rec.fq) { rec.fq = []; if (rec.g) { world.remove(rec.g); rec.g.traverse(function (o) { if (o.geometry && !o.userData.shared) rec.fq.push(o.geometry); }); } }
      while (rec.fq.length && performance.now() < until) rec.fq.pop().dispose(); if (rec.fq.length) return false; rec.g = null; }
    if (rec.g) { world.remove(rec.g); rec.g.traverse(function (o) { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); }
    for (var k in chars) if (chars[k].userData.nb && chars[k].userData.nb.rec === rec.id) { world.remove(chars[k]); delete chars[k]; }
    delete WR[rec.id]; }
  // place les cartes gardées par rapport à la carte courante ; prépare les voisines manquantes ; libère (plus tard) les autres
  function worldAround(m, flags) { var keep = {}; keep[m.id] = 1;
    nbFull(m).forEach(function (nb) { var N = nb.N; keep[N.id] = 1; var pos = new T.Vector3(nb.ox - nb.c0, 0, nb.oz - nb.r0), r = WR[N.id];
      if (r && r.fk !== fkey(flags)) { freeRec(r); r = null; }
      if (!r) WR[N.id] = newRec(N, flags, pos); else { r.pos.copy(pos); if (r.g) r.g.position.copy(pos); r.hidden = false; } });
    Object.keys(WR).forEach(function (k) { if (!keep[k] && WFREE.indexOf(k) < 0) WFREE.push(k); });
    WFREE = WFREE.filter(function (k) { return !keep[k]; }); }
  // travail de fond, appelé à chaque image : 4 ms maximum
  // textures de sol préparées une par une dès le début (la 1re fabrication d'une texture est longue)
  var TWARM = ['grass', 'flowers', 'path', 'sand', 'ash', 'snow', 'cave'], TWI = 0;
  function wTick() { if (!WCUR || WCUR.hidden) return; var t0 = performance.now(), until = t0 + 3;
    if (TWI < TWARM.length) { try { ART.tile(TWARM[TWI], 0); } catch (e) { } TWI++; WLAST = ['texture', TWARM[TWI - 1]]; return; }
    if (WFREE.length && !(window.P && P.moving && P.k < .15)) { var k = WFREE[0]; WLAST = [k, 'libere']; if (!WR[k] || WR[k] === WCUR || freeRec(WR[k], until)) WFREE.shift(); }
    else { var todo = Object.keys(WR).map(function (k) { return WR[k]; }).filter(function (r) { return r.stage !== 'ready' && !r.hidden; });
      if (todo.length) { // la plus proche du joueur d'abord
        var px = camT.x, pz = camT.z; todo.sort(function (a, b) { function d(r) { var cx = r.pos.x + r.m.w / 2, cz = r.pos.z + r.m.h / 2; return Math.hypot(cx - px, cz - pz); } return d(a) - d(b); });
        recStep(todo[0], until); } }
    var dt = performance.now() - t0; if (dt > WSTAT.maxSlice) { WSTAT.maxSlice = dt; WSTAT.worst = WLAST.slice(); } }
  // PASSAGE SANS COUPURE vers une carte voisine (déjà construite à sa place)
  function switchTo(id) { var rec = WR[id]; if (!rec || !WCUR) return false; recFinish(rec);
    var ox = rec.pos.x, oz = rec.pos.z, old = WCUR;
    Object.keys(WR).forEach(function (k) { var r = WR[k]; r.pos.x -= ox; r.pos.z -= oz; if (r.g) r.g.position.copy(r.pos); });
    for (var k in chars) { chars[k].position.x -= ox; chars[k].position.z -= oz; }
    camT.x -= ox; camT.z -= oz; tweens.forEach(function (tw) { if (tw.shift) tw.shift(ox, oz); }); WSTAT.shifts = (WSTAT.shifts || 0) + 1; WSTAT.lastShift = [ox, oz];
    // les PNJ de l'ancienne carte deviennent des PNJ « voisins » ; ceux de la nouvelle carte sont repris tels quels par le jeu
    var ren = {}; for (var k2 in chars) { if (k2 === 'hero') continue; if (k2.indexOf('@') < 0) { var c = chars[k2]; ren[k2 + '@' + old.id] = c; var d = (old.m.npcs || []).find(function (q) { return q.id === k2; }); c.userData.nb = d ? { rec: old.id, x: Math.round(c.position.x - .5 - old.pos.x), y: Math.round(c.position.z - .5 - old.pos.z), dir: 0, def: d } : null; if (!d) { world.remove(c); continue; } delete chars[k2]; } }
    for (var k3 in ren) chars[k3] = ren[k3];
    var suf = '@' + id; for (var k4 in chars) if (k4.slice(-suf.length) === suf) { var c4 = chars[k4]; delete chars[k4]; var k5 = k4.slice(0, -suf.length); c4.userData.nb = null; c4.userData.keepNb = true; chars[k5] = c4; }
    WCUR = rec; activate(rec, true); worldAround(rec.m, rec.flags);
    for (var k6 in chars) if (chars[k6].userData.nb) nbPlace(k6);
    return true; }
  function activate(rec, seamless) { ctxSet(rec.ctx); animLists(); var m = rec.m, flags = rec.flags;
    var L0 = lightOf(m, flags); LCUR = L0; LNB = neighbors(m).map(function (nb) { return { nb: nb, L: lightOf(nb.N, flags) }; }); GHOSTNB = [];
    if (!seamless) { applyL(L0); camInit = false; BASEL = [hemi.intensity, sun.intensity, world.fog ? world.fog.near : 0, world.fog ? world.fog.far : 0]; }
    else LBLEND = -1;
    window.MM_BFLY = BFLY; }
  function hideWorld(on) { Object.keys(WR).forEach(function (k) { var r = WR[k]; r.hidden = on; if (r.g) r.g.visible = !on && r.stage === 'ready'; });
    for (var k in chars) if (chars[k].userData.nb) { if (on) chars[k].visible = false; else nbPlace(k); } }
  function loadMap(m, flags) {
    NBR = []; GHOSTNB = []; LBLEND = 0;
    if (!outOK(m) || /[?&]noghost/.test(location.search)) { // intérieurs, grotte : comme avant (on garde le monde dehors caché pour y revenir vite)
      if (WCUR) { hideWorld(true); WCUR.hidden = true; for (var k in chars) if (!chars[k].userData.nb) { world.remove(chars[k]); delete chars[k]; } mapG = null; }
      WCUR = null; SEAMS = []; loadMap0(m, flags); return; }
    // dehors (après un fondu, ou au début) : la carte est reprise si elle est déjà construite, sinon construite tout de suite (l'écran est noir)
    if (mapG && !(mapG.userData && mapG.userData.rec)) { world.remove(mapG); mapG.traverse(function (o) { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); mapG = null; }
    for (var k2 in chars) if (!chars[k2].userData.nb) { world.remove(chars[k2]); delete chars[k2]; }
    var suf = '@' + m.id; for (var k3 in chars) if (k3.slice(-suf.length) === suf) { world.remove(chars[k3]); delete chars[k3]; }
    mats.length = 0;
    var rec = WR[m.id]; if (rec && rec.fk !== fkey(flags)) { freeRec(rec); rec = null; }
    var o = new T.Vector3();
    if (rec) { var ox = rec.pos.x, oz = rec.pos.z; Object.keys(WR).forEach(function (kk) { var r = WR[kk]; r.pos.x -= ox; r.pos.z -= oz; if (r.g) r.g.position.copy(r.pos); }); }
    else { rec = WR[m.id] = newRec(m, flags, o); }
    rec.hidden = false; WCUR = rec; worldAround(m, flags); recFinish(rec);
    Object.keys(WR).forEach(function (kk) { var r = WR[kk]; r.hidden = false; if (r.g) r.g.visible = r.stage === 'ready'; });
    activate(rec, false);
    for (var k4 in chars) if (chars[k4].userData.nb) nbPlace(k4);
  }
  // ===== lumière d'une carte (pour la fondre entre deux cartes voisines) =====
  var LCUR = null, LNB = [], GHOSTNB = [], LBLEND = 0;
  function lightOf(m, flags) { var L = {}; var dark = m.dark || m.id === 'base'; var toxNow = m.tox && !flags.fin;
    L.hemiI = dark ? .22 : m.inside ? .6 : toxNow ? .68 : .5; L.sunI = dark ? .1 : m.inside ? .3 : .8;
    L.sky = new T.Color(toxNow ? 0xd0b0ff : 0xdfeeff); L.gnd = new T.Color(toxNow ? 0x405030 : 0x6a8a50);
    L.sun = new T.Color(m.id === 'ville3' ? 0xffc890 : toxNow ? 0xd8ffb0 : 0xfff1d8);
    L.torchI = dark ? 1.6 : m.wall === 'tower' ? .9 : 0; L.torchC = new T.Color(m.wall === 'tower' || m.tox ? 0xd070ff : 0xffc890); L.torchD = null;
    var skyC = m.inside ? 0x120c18 : m.id === 'grotte' ? 0x0c0806 : toxNow ? 0x5a4478 : m.tox ? 0xf0b8a0 : m.id === 'ville3' ? (flags.fin ? 0xf8c8a0 : 0xc89070) : 0xb4dcec; // ciel du jour un peu moins bleu (brume plus naturelle au loin)
    L.bg = new T.Color(skyC); L.fog = m.inside ? null : [new T.Color(skyC), toxNow ? 20 : 19, toxNow ? 42 : 47];
    L.tint = [m.tox ? .95 : 1, m.tox ? .98 : 1, m.tox ? 1.08 : 1]; L.td = null;
    if (!m.inside && !dark && !toxNow && m.id !== 'grotte') { var td = TOD(); L.td = td;
      L.sun.set(m.id === 'ville3' && td.phase === 0 ? 0xffc890 : td.sun); L.sunI *= td.sunI; L.sky.set(td.sky); L.gnd.set(td.gnd); L.hemiI *= td.hemiI;
      if (td.fog >= 0) { L.bg.set(td.fog); L.fog[0].set(td.fog); }
      L.tint = td.tint.slice(); L.torchI = td.night ? .9 : 0; L.torchC.set(0xffc890); L.torchD = 7; }
    return L; }
  function mixL(A, B, k) { if (!B || k <= 0) return A; var L = {}; function c(a, b) { return a.clone().lerp(b, k); } function n(a, b) { return a + (b - a) * k; }
    L.hemiI = n(A.hemiI, B.hemiI); L.sunI = n(A.sunI, B.sunI); L.sky = c(A.sky, B.sky); L.gnd = c(A.gnd, B.gnd); L.sun = c(A.sun, B.sun);
    L.torchI = A.torchI; L.torchC = A.torchC; L.torchD = A.torchD; L.bg = c(A.bg, B.bg);
    L.fog = A.fog && B.fog ? [c(A.fog[0], B.fog[0]), n(A.fog[1], B.fog[1]), n(A.fog[2], B.fog[2])] : A.fog;
    L.tint = [n(A.tint[0], B.tint[0]), n(A.tint[1], B.tint[1]), n(A.tint[2], B.tint[2])]; L.td = A.td; return L; }
  function applyL(L, quick) {
    hemi.intensity = L.hemiI; sun.intensity = L.sunI; hemi.color.copy(L.sky); hemi.groundColor.copy(L.gnd); sun.color.copy(L.sun);
    if (!quick) { torch.intensity = L.torchI; torch.color.copy(L.torchC); if (L.torchD) torch.distance = L.torchD; }
    if (quick && world.background && world.background.isColor) world.background.copy(L.bg); else world.background = new T.Color().copy(L.bg);
    if (!L.fog) world.fog = null; else if (quick && world.fog) { world.fog.color.copy(L.fog[0]); world.fog.near = L.fog[1]; world.fog.far = L.fog[2]; } else world.fog = new T.Fog(L.fog[0].clone(), L.fog[1], L.fog[2]);
    postMat.uniforms.uTint.value.set(L.tint[0], L.tint[1], L.tint[2]);
    if (L.td && !quick) { TODS = L.td; NIGHTM.forEach(function (mm) { mm.emissive.setRGB(L.td.win, L.td.win * .9, L.td.win * .8); }); } }
  // près d'un bord qui donne sur une carte voisine : la lumière / la brume glissent vers celles d'à côté (moitié-moitié pile sur la limite)
  function edgeBlend(x, y) { if (!LCUR || !LNB.length || !CURM) return; var best = null, bd = 99, m = CURM;
    LNB.forEach(function (o) { var sd = o.nb.sd, d = sd === 'w' ? x + .5 : sd === 'e' ? m.w - x - .5 : sd === 'n' ? y + .5 : m.h - y - .5; if (d < bd) { bd = d; best = o; } });
    var k = best ? Math.max(0, Math.min(.5, .5 * (1 - bd / 5))) : 0;
    if (Math.abs(k - LBLEND) < .004 && !(k === 0 && LBLEND !== 0)) return; LBLEND = k;
    var L = mixL(LCUR, best && best.L, k); applyL(L, true);
    BASEL = [hemi.intensity, sun.intensity, world.fog ? world.fog.near : 0, world.fog ? world.fog.far : 0]; }
  // ===== RELIEF DOUX DU SOL (dehors) : petites collines seulement sur l'herbe libre ; tout le reste (chemins, bâtiments, portes, eau, bords) reste à 0 =====
  var GHM = null; // relief de la carte courante (pas des bandes voisines)
  function reliefOf(m) { if (m.inside || m.dark || m.id === 'grotte' || /[?&]norelief/.test(location.search)) return null;
    var W = m.w, H = m.h, OPEN = '.f', nz = vnoise(m.w * 3 + m.h * 17 + 5), C = new Float32Array((W + 1) * (H + 1)), any = 0;
    function op(x, y) { if (x < 0 || y < 0 || x >= W || y >= H) return false; return OPEN.indexOf(m.rows[y][x]) >= 0; }
    var bl = {}; (m.bld || []).forEach(function (b) { for (var yy = b.y - 1; yy <= b.y + b.h; yy++) for (var xx = b.x - 1; xx <= b.x + b.w; xx++) bl[xx + ',' + yy] = 1; });
    (m.npcs || []).forEach(function (n) { bl[n.x + ',' + n.y] = 1; }); (m.warps || []).forEach(function (w) { bl[w.x + ',' + w.y] = 1; });
    for (var y = 0; y <= H; y++) for (var x = 0; x <= W; x++) { var ok = op(x - 1, y - 1) && op(x, y - 1) && op(x - 1, y) && op(x, y) && !bl[(x - 1) + ',' + (y - 1)] && !bl[x + ',' + (y - 1)] && !bl[(x - 1) + ',' + y] && !bl[x + ',' + y];
      if (ok) { var v = nz((x + GOX) * .28, (y + GOY) * .28); v = Math.max(0, v - .25) / .75; C[y * (W + 1) + x] = v * .42; if (v > 0) any = 1; } }
    return any ? { C: C, W: W, H: H } : null; }
  function reliefAt(R, x, z) { if (!R) return 0; if (x <= 0 || z <= 0 || x >= R.W || z >= R.H) return 0; var ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
    var W1 = R.W + 1, a = R.C[iz * W1 + ix], b = R.C[iz * W1 + ix + 1], c = R.C[(iz + 1) * W1 + ix], d = R.C[(iz + 1) * W1 + ix + 1]; return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz; }
  function groundY(x, z) { return reliefAt(GHM, x, z); }
  /* ===== CONSTRUCTION D'UNE CARTE EN TRANCHES ===== TB() = le temps de la tranche est écoulé (TBD = heure limite, 0 = tout d'un coup) */
  var TBD = 0; function TB() { return TBD > 0 && performance.now() > TBD; }
  function loadMap0(m, flags) { var it = loadMap0G(m, flags), r; do { r = it.next(); } while (!r.done); }
  /* test : construit la carte en cédant à chaque point d'arrêt, renvoie les étapes les plus longues */
  function profBuild(id, flags) { var m = MAPS[id], it = loadMap0G(m, flags || FL || {}), r, last = 'debut', gaps = {}, t0 = performance.now(), tt = t0; TBD = 1;
    try { do { r = it.next(); var now = performance.now(), d = now - tt; if (!gaps[last] || d > gaps[last][0]) gaps[last] = [Math.round(d * 10) / 10, r.value]; last = r.value || 'fin'; tt = now; } while (!r.done); } finally { TBD = 0; }
    return { total: Math.round(performance.now() - t0), gaps: Object.keys(gaps).map(function (k) { return [gaps[k][0], k + '→' + gaps[k][1]]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 12) }; }
  function* loadMap0G(m, flags) { CURM = m;
    if (!GHOST && !BG) { mats.length = 0;
    if (mapG && !(mapG.userData && mapG.userData.rec)) { world.remove(mapG); mapG.traverse(function (o) { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); }
    clearChars(); } removable = {}; waterMats = []; fires = []; doorArrows = []; slideDoors = []; PEN = []; SWAY = []; PETALS = null; SHAFTS = []; spinners = []; bldFade = []; flags3 = []; NIGHTM = []; TODS = null;
    mapG = new T.Group(); world.add(mapG); if (BG) { mapG.position.copy(BGPOS); mapG.visible = false; mapG.userData.rec = m.id; }
    FL = flags; var gt = yield* groundTexG(m, flags); if (TB()) yield 'sol';
    var REL = reliefOf(m); if (!GHOST) GHM = REL; var gyL = function (x, z) { return reliefAt(REL, x, z); };
    // SOL EN MORCEAUX de 16 cases (chaque morceau a sa texture : envoi au GPU petit à petit) ; normales calculées depuis le relief (pas de couture de lumière)
    var GCH = gt.ch;
    for (var gq = 0; gq < GCH.length; gq++) { if (TB()) yield 'sol-morceau'; var cx0 = GCH[gq][0], cy0 = GCH[gq][1], cw0 = GCH[gq][2], ch0 = GCH[gq][3];
      var gtx = tex(GCH[gq][4], false); gtx.anisotropy = 4; var sg = REL ? (GQ === 0 ? 2 : 4) : 1, gpg = new T.PlaneGeometry(cw0, ch0, cw0 * sg, ch0 * sg);
      if (REL) { var gpa = gpg.attributes.position, gnm = gpg.attributes.normal, ee = .06;
        for (var gi = 0; gi < gpa.count; gi++) { var wx0 = gpa.getX(gi) + cx0 + cw0 / 2, wz0 = cy0 + ch0 / 2 - gpa.getY(gi), hx0 = (gyL(wx0 + ee, wz0) - gyL(wx0 - ee, wz0)) / (2 * ee), hz0 = (gyL(wx0, wz0 + ee) - gyL(wx0, wz0 - ee)) / (2 * ee), ln0 = Math.hypot(hx0, hz0, 1);
          gpa.setZ(gi, gyL(wx0, wz0)); gnm.setXYZ(gi, -hx0 / ln0, hz0 / ln0, 1 / ln0); } }
      var ground = new T.Mesh(gpg, new T.MeshLambertMaterial({ map: gtx })); ground.rotation.x = -Math.PI / 2; ground.position.set(cx0 + cw0 / 2, 0, cy0 + ch0 / 2); ground.receiveShadow = true; mapG.add(ground); }
    // bordure autour de la carte (pas de vide noir)
    if (!m.inside && !GHOST) { var rk0 = m.id === 'grotte' ? 'cave' : (m.tox && !flags.fin) ? 'ash' : m.biome === 'desert' ? 'sand' : m.biome === 'volcan' ? 'ash' : 'grass', rtx = tex(ART.tile(rk0, 0), false); rtx.wrapS = rtx.wrapT = T.RepeatWrapping; rtx.repeat.set(m.w + 60, m.h + 60); var ring = new T.Mesh(new T.PlaneGeometry(m.w + 60, m.h + 60), new T.MeshLambertMaterial({ map: rtx, color: 0xd8d8d8 })); ring.rotation.x = -Math.PI / 2; ring.position.set(m.w / 2, -.02, m.h / 2); mapG.add(ring); }
    var treeCol = m.tox && !flags.fin ? [0x4a4060, 0x3a5040] : (m.id === 'route2' ? [0x2f7a34, 0x23662a, 0x3a8a3a] : [0x3e9a3c, 0x4aa848, 0x358a34]);
    var bushes = [], tufts = [], FOREST = [], tufts2 = [];
    var XC = [];
    var cliffMat = m.id === 'grotte' ? std(0x6a5a50, { map: tex(ART.tile('cave'), true) }) : new T.MeshLambertMaterial({ map: strataTex(m.biome === 'desert' ? 'desert' : (m.tox && !flags.fin) ? 'ash' : 'soil') });
    var rockMat = std(0x9a9a9a, { flatShading: true });
    var wallTex = m.inside ? tex(ART.wallTex(m.wall)) : null;
    for (var y = 0; y < m.h; y++) for (var x = 0; x < m.w; x++) {
      if (TB()) yield 'tuiles'; var t = m.rows[y][x], px = x + .5, pz = y + .5, key = x + ',' + y;
      if (t === '#' && m.biome === 'desert' && !m.inside) { var hz = hsh3(x, y, 5); if (hz < .62) { var rk2 = new T.Mesh(G('cliff', function () { return new T.DodecahedronGeometry(1, 0); }), std([0xc8884a, 0xb8763e, 0xd8a060][(x + y) % 3], { flatShading: true })); var rh = .7 + hsh3(x, y, 6) * .8; rk2.scale.set(.62 + hsh3(x, y, 7) * .2, rh, .62 + hsh3(x, y, 8) * .2); rk2.position.set(px + (hsh3(x, y, 1) - .5) * .3, rh * .5, pz + (hsh3(x, y, 2) - .5) * .3); rk2.rotation.y = hz * 9; rk2.castShadow = true; rk2.receiveShadow = true; mapG.add(rk2); } else { var cg2 = cactus3d(Math.floor(hz * 30) % 3); cg2.scale.setScalar(1.25 + hsh3(x, y, 9) * .4); cg2.position.set(px, 0, pz); cg2.rotation.y = hz * 7; mapG.add(cg2); } }
      else if (t === '#') { var tk = (m.id === 'route3' || m.biome === 'pine' || m.tox || ((x + GOX) * 13 + (y + GOY) * 7) % 5 !== 0) ? 'pine' : 'round', ti = ((x + GOX) * 3 + (y + GOY) * 5) % treeCol.length, s = .9 + (((x + GOX) * 31 + (y + GOY) * 17) % 7) * .05; FOREST.push([px + (hsh3(x, y, 1) - .5) * .2, pz + (hsh3(x, y, 2) - .5) * .2, s, (x * 7 + y) % 6, (x + y) % 3, tk, ti]);
        if (m.biome === 'pine' && (x === 0 || y === 0 || x === m.w - 1 || y === m.h - 1) && ((x + GOX) * 7 + (y + GOY) * 13) % 3 === 0) { var cl = new T.Mesh(G('cliff', function () { return new T.DodecahedronGeometry(1, 0); }), std((x + y) % 2 ? 0x8a8a90 : 0x9a968c, { flatShading: true })); var ch = 1.4 + (((x + GOX) * 5 + (y + GOY) * 3) % 4) * .5; cl.scale.set(.95, ch, .95); cl.position.set(px + (x === 0 ? -.4 : x === m.w - 1 ? .4 : 0), ch * .55, pz + (y === 0 ? -.4 : y === m.h - 1 ? .4 : 0)); cl.rotation.y = x + y; cl.castShadow = true; mapG.add(cl); if (ch > 2.4) { var sn = new T.Mesh(G('cliffs', function () { return new T.DodecahedronGeometry(.62, 0); }), std(0xf4f6fa, { flatShading: true })); sn.position.set(cl.position.x, ch * 1.08, cl.position.z); sn.scale.set(1.1, .45, 1.1); mapG.add(sn); } } }
      else if (t === ',') tufts.push(px, pz);
      else if (t === 'k' && !flags['cut_' + m.id + key]) { var sm = treeMesh('round', 0x58b048); sm.scale.set(.6, .6, .6); sm.position.set(px, 0, pz); mapG.add(sm); removable[key] = sm; }
      else if (t === 'r' && !m.inside) { var rk = new T.Mesh(G('rock', function () { return new T.DodecahedronGeometry(.42, 0); }), m.id === 'grotte' ? std(0x7a6a5e, { flatShading: true }) : rockMat); rk.position.set(px, .28, pz); rk.scale.set(1, .75, 1); rk.rotation.y = x + y; rk.castShadow = rk.receiveShadow = true; mapG.add(rk); }
      else if (t === 'r' && m.inside) { var rk2 = new T.Mesh(G('rock', function () { return new T.DodecahedronGeometry(.42, 0); }), std(0x8a7a6a, { flatShading: true })); rk2.position.set(px, .3, pz); rk2.castShadow = true; mapG.add(rk2); }
      else if (t === 'K' && !flags['smash_' + m.id + key]) { var ck = new T.Mesh(G('rockK', function () { return new T.DodecahedronGeometry(.46, 0); }), std(0xb09a7a, { flatShading: true })); ck.position.set(px, .32, pz); ck.castShadow = true; var crk = new T.Mesh(G('crack', function () { return new T.BoxGeometry(.04, .5, .5); }), std(0x3a2a20)); crk.position.set(px, .4, pz + .02); crk.rotation.z = .5; var gk = new T.Group(); gk.add(ck); gk.add(crk); mapG.add(gk); removable[key] = gk; }
      else if (t === 'X' && m.id !== 'grotte' && !/[?&]oldcliff/.test(location.search)) { var hX = 1.3 + (((x + GOX) * 7 + (y + GOY) * 3) % 3) * .25; XC.push([x, y, hX]); if (GQ > 0 && !m.tox && m.biome !== 'desert' && hsh3(x, y, 11) < .35) tufts2.push(px + (hsh3(x, y, 12) - .5) * .5, pz + (hsh3(x, y, 13) - .5) * .5, hX + .02); }
      else if (t === 'X' || t === 'c') { var hh = t === 'c' ? 1.6 : 1.3 + (((x + GOX) * 7 + (y + GOY) * 3) % 3) * .25; var cl = addBox(mapG, 1, hh, 1, t === 'c' ? std(0x5a4a40, { map: tex(ART.tile('cave'), true) }) : cliffMat, px, hh / 2, pz); if (t === 'X') { var lipM = m.tox && !flags.fin ? (TREEM.lipA || (TREEM.lipA = std(0x6a6070))) : m.biome === 'desert' ? (TREEM.lipD || (TREEM.lipD = std(0xe0b070, { map: tex(ART.tile('sand', 0), false) }))) : (TREEM.lipG || (TREEM.lipG = std(0x8ad060, { map: tex(ART.tile('grass', 0), false) }))); addBox(mapG, 1.1, .2, 1.1, lipM, px, hh + .02, pz); if (GQ > 0 && !m.tox && m.biome !== 'desert' && hsh3(x, y, 11) < .35) tufts2.push(px + (hsh3(x, y, 12) - .5) * .5, pz + (hsh3(x, y, 13) - .5) * .5, hh + .1); } }
      else if (t === '~') { }
      else if (t === 'Y') { var cg = cactus3d(((x + GOX) * 7 + (y + GOY) * 3) % 3); cg.position.set(px, 0, pz); cg.rotation.y = (x + y * 2) % 6; mapG.add(cg); }
      else if (t === 'J') { var jg = tropical3d(((x + GOX) * 5 + (y + GOY) * 3) % 3); jg.position.set(px, 0, pz); jg.rotation.y = (x * 3 + y) % 6; var js = .9 + ((x + y) % 3) * .12; jg.scale.set(js, js, js); mapG.add(jg); }
      else if (t === 'L') { var pg2 = palm3d(); pg2.position.set(px, 0, pz); pg2.rotation.y = (x * 3 + y) % 6; mapG.add(pg2); }
      else if (t === 'W') { var wg = wreck3d((x + y) % 3, flags.fin && m.tox); var nearCave = (m.warps || []).some(function (q) { return q.to === 'grotte' && Math.abs(q.x - x) + Math.abs(q.y - y) <= 3; }); wg.position.set(px + (nearCave ? .25 : 0), 0, pz); wg.scale.setScalar(nearCave ? 1.05 : 1.9); wg.rotation.y = (x * 5 + y) % 4 * .6; mapG.add(wg); }
      else if (t === 'R') { var rg2 = barrel3d(flags.fin && m.tox); rg2.position.set(px, 0, pz); rg2.scale.setScalar(1.3); mapG.add(rg2); }
      else if (t === 'Z') { var zg = junk3d(flags.fin && m.tox); zg.position.set(px, 0, pz); zg.rotation.y = x + y; mapG.add(zg); }
      else if (t === 'F') { addBox(mapG, .12, .6, .12, std(0xe8e0d0), px, .3, pz); addBox(mapG, 1, .08, .06, std(0xf0e8d8), px, .45, pz, false); addBox(mapG, 1, .08, .06, std(0xf0e8d8), px, .25, pz, false); }
      else if (t === 'S') { addBox(mapG, .1, .7, .1, std(0x7a5236), px, .35, pz); var bd = addBox(mapG, .8, .5, .08, std(0xb08050), px, .75, pz); }
      else if (t === 'U') { for (var st = 0; st < 4; st++) addBox(mapG, .9, .15 + st * .15, .2, std(0x6a4a90), px, (.15 + st * .15) / 2, pz + .35 - st * .23); }
      else if (m.inside) {
        if (t === 'w') { var isS = y === m.h - 1, wh = isS ? .25 : 2.1, WC = { house: 0xb88a5a, lab: 0x8aa0b8, center: 0xe0609a, shop: 0x4a9a68, gym: 0x7a68a8, tower: 0x24183a }[m.wall] || 0x9a9aa8;
          if (isS) { addBox(mapG, 1, wh, 1, std(shadeHex(WC, -.2)), px, wh / 2, pz); addBox(mapG, 1.001, .04, 1.001, std(shadeHex(WC, .35)), px, wh, pz, false); }
          else { var wpm = IWM[m.wall] || (IWM[m.wall] = std(0xffffff, { map: wallPaper(m.wall) })); addBox(mapG, 1, wh, 1, wpm, px, wh / 2, pz);
            var inner = y === 0 ? [0, 1] : x === 0 ? [1, 0] : x === m.w - 1 ? [-1, 0] : null;
            if (inner) { var ox = inner[0] * .505, oz = inner[1] * .505, hz = inner[1] ? 1 : .03, hx = inner[0] ? 1 : .03; hx = inner[0] ? .03 : 1; hz = inner[1] ? .03 : 1;
              addBox(mapG, hx, .72, hz, std(WC), px + ox, .36, pz + oz, false); addBox(mapG, hx + (inner[0] ? .03 : 0), .05, hz + (inner[1] ? .03 : 0), std(0xffffff), px + ox * 1.02, .74, pz + oz * 1.02, false);
              addBox(mapG, hx + (inner[0] ? .04 : 0), .08, hz + (inner[1] ? .04 : 0), std(0xfaf6f0), px + ox * 1.03, 2.06, pz + oz * 1.03, false); addBox(mapG, hx + (inner[0] ? .02 : 0), .1, hz + (inner[1] ? .02 : 0), std(shadeHex(WC, -.25)), px + ox * 1.01, .05, pz + oz * 1.01, false);
              if (y === 0 && x > 0 && x < m.w - 1 && m.rows[1] && m.rows[1][x] !== 'B' && m.rows[1][x] !== '@' && m.rows[1][x] !== '%') { var slot = (x * 7) % 5;
                if ((m.wall === 'house' || m.wall === 'lab') && slot < 2) { // fenêtre lumineuse avec rideaux
                  addBox(mapG, .62, .62, .04, std(0xffffff), px, 1.38, pz + .52, false); addBox(mapG, .52, .52, .02, new T.MeshBasicMaterial({ color: 0xbfe8ff }), px, 1.38, pz + .545, false); addBox(mapG, .52, .03, .03, std(0xffffff), px, 1.38, pz + .56, false); addBox(mapG, .03, .52, .03, std(0xffffff), px, 1.38, pz + .56, false); addBox(mapG, .7, .05, .1, std(0xf4f0e8), px, 1.06, pz + .56, false);
                  [-1, 1].forEach(function (sd) { addBox(mapG, .14, .78, .03, std(m.wall === 'house' ? 0xe8706a : 0x88b8e0), px + sd * .36, 1.36, pz + .57, false); });
                  var wl = new T.Mesh(G('wlight', function () { return new T.PlaneGeometry(1.2, 1.6); }), new T.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: .16, depthWrite: false, blending: T.AdditiveBlending })); wl.rotation.x = -Math.PI / 2; wl.position.set(px, .012, pz + 1.3); mapG.add(wl); }
                else if (slot === 2) { // tableau / affiche
                  var pc = [0x5a9ad8, 0xe8a040, 0x9a6ad8, 0x60c080][(x + y) % 4]; addBox(mapG, .5, .4, .03, std(0x6a4a2a), px, 1.4, pz + .52, false); addBox(mapG, .42, .32, .02, std(pc), px, 1.4, pz + .54, false); addBox(mapG, .42, .1, .021, std(shadeHex(pc, .3)), px, 1.32, pz + .545, false); }
                else if (slot === 3 && (m.wall === 'center' || m.wall === 'shop')) { var lg2 = addBox(mapG, .6, .34, .03, std(0xffffff, { map: signTex(m.wall === 'center' ? 'SOINS ✚' : 'PROMO !', m.wall === 'center' ? '#e0508a' : '#2f6fd8') }), px, 1.5, pz + .53, false); } } } } }
        else if (t === 'T') { var counter = (m.wall === 'center' || m.wall === 'shop') && y <= 3;
          if (counter) { var CC = m.wall === 'center' ? 0xf06aa0 : 0x3a7ae0, CC2 = m.wall === 'center' ? 0xffd0e4 : 0xcfe0ff;
            addBox(mapG, 1, .82, .7, std(CC), px, .41, pz + .05); addBox(mapG, 1, .09, .9, std(0xfafafa), px, .86, pz, false); addBox(mapG, 1.002, .06, .02, std(CC2), px, .6, pz + .405, false); addBox(mapG, 1.002, .04, .02, std(0xffffff), px, .26, pz + .405, false);
            var ln = m.rows[y].indexOf('T'), ln2 = m.rows[y].lastIndexOf('T'), mid = Math.round((ln + ln2) / 2);
            if (x === mid) { var lgS = new T.Mesh(G('lgcirc', function () { return new T.CircleGeometry(.2, 24); }), std(0xffffff)); lgS.position.set(px, .44, pz + .42); mapG.add(lgS); if (m.wall === 'center') { addBox(mapG, .22, .07, .01, std(0xf04080), px, .44, pz + .425, false); addBox(mapG, .07, .22, .01, std(0xf04080), px, .44, pz + .425, false); } else { var lb = ball3d(.12); lb.position.set(px, .44, pz + .44); lb.rotation.x = Math.PI / 2; mapG.add(lb); } }
            if (m.wall === 'center' && x === mid) { // machine de soins sur le comptoir
              addBox(mapG, .7, .2, .4, std(0xe8e8f0), px, 1.0, pz - .1);
              // machine de soins ANIMÉE : 6 creux, les Monstro-Balls y sont posées pendant le soin (GFX.healAnim)
              var HMb = []; for (var hs = 0; hs < 6; hs++) { var sx2 = px - .22 + (hs % 3) * .22, sz2 = pz - .19 + Math.floor(hs / 3) * .15; var hole = new T.Mesh(G('hmHole', function () { return new T.CylinderGeometry(.06, .06, .012, 16); }), std(0x8a90a8)); hole.position.set(sx2, 1.105, sz2); mapG.add(hole);
                var hb2 = ball3d(.055); hb2.position.set(sx2, 1.15, sz2); hb2.visible = false; hb2.userData.home = hb2.position.clone(); mapG.add(hb2); HMb.push(hb2); }
              addBox(mapG, .3, .36, .06, std(0x30343e), px + .57, 1.08, pz - .2);
              var hcv = document.createElement('canvas'); hcv.width = 256; hcv.height = 256; var htx = new T.CanvasTexture(hcv); var hscr = addBox(mapG, .24, .24, .01, new T.MeshBasicMaterial({ map: htx }), px + .57, 1.12, pz - .165, false);
              var hl = new T.PointLight(0xff70c0, 0, 2.2); hl.position.set(px, 1.5, pz + .2); mapG.add(hl);
              window.HEALM = { balls: HMb, cv: hcv, tx: htx, light: hl, g: mapG, p: new T.Vector3(px + .1, 1.1, pz - .1) }; healScreen(null, 0); }
            if (m.wall === 'shop' && x === ln2) { addBox(mapG, .4, .26, .34, std(0x30343e), px, 1.03, pz); addBox(mapG, .3, .12, .02, new T.MeshBasicMaterial({ color: 0x80ffd0 }), px, 1.1, pz + .175, false); }
            if (x === ln) { var bell = new T.Mesh(G('bell', function () { return new T.SphereGeometry(.07, 12, 8, 0, 6.3, 0, 1.6); }), new T.MeshPhongMaterial({ color: 0xf8d040, shininess: 100 })); bell.position.set(px + .2, .9, pz + .2); mapG.add(bell); }
          } else { // table en bois avec pieds, nappe et petit objet
            var WD = std(m.wall === 'lab' ? 0xe0e4ea : 0xa8743e), WD2 = std(m.wall === 'lab' ? 0xb8c0cc : 0x7a5030);
            rbox(mapG, .96, .08, .86, WD, px, .74, pz, .04); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { addBox(mapG, .07, .7, .07, WD2, px + q[0] * .4, .35, pz + q[1] * .35); });
            if (m.wall === 'house') { addBox(mapG, .6, .01, .86, std(0xf4f0f8), px, .785, pz, false); if ((x + y) % 2) { var bowl = new T.Mesh(G('bowl', function () { return new T.SphereGeometry(.13, 14, 8, 0, 6.3, 1.57, 1.57); }), std(0x4a7ac8, { side: T.DoubleSide })); bowl.position.set(px, .92, pz); mapG.add(bowl); [0xe03a3a, 0xf8c030, 0x60b040].forEach(function (fc, fi) { var fr2 = new T.Mesh(G('fruit', function () { return new T.SphereGeometry(.055, 10, 8); }), std(fc)); fr2.position.set(px - .05 + fi * .05, .87, pz + (fi % 2) * .04); mapG.add(fr2); }); } }
            else if (m.wall === 'lab') { addBox(mapG, .3, .2, .22, std(0x30343e), px, .88, pz - .1); addBox(mapG, .24, .14, .01, new T.MeshBasicMaterial({ color: 0x60d0ff }), px, .89, pz + .015, false); } } }
        else if (t === 'Q') { // présentoir de boutique : potions, Monstro-Balls bleues, herbes, bien visibles d'en haut
          addBox(mapG, .96, .62, .7, std(0xf2f2f6), px, .31, pz); addBox(mapG, .98, .05, .72, std(0x2f6fd8), px, .64, pz); addBox(mapG, .96, .5, .06, std(0xdfe6f4), px, .9, pz - .32);
          for (var rw = 0; rw < 2; rw++) for (var it = 0; it < 4; it++) { var ix = px - .33 + it * .22, iz = pz - .14 + rw * .26, sy = .67, kk = (rw * 2 + it + x) % 3;
            if (kk === 0) { var bt = new T.Mesh(G('pot', function () { return new T.CylinderGeometry(.055, .065, .17, 10); }), std([0x9060ff, 0xff5a8a, 0x40c0ff][(it + y + rw) % 3])); bt.position.set(ix, sy + .085, iz); mapG.add(bt); var cap = new T.Mesh(G('potc', function () { return new T.CylinderGeometry(.03, .03, .04, 8); }), std(0xffffff)); cap.position.set(ix, sy + .19, iz); mapG.add(cap); }
            else if (kk === 1) { var bb = ball3d(.07); bb.position.set(ix, sy + .07, iz); mapG.add(bb); }
            else { var hb = new T.Mesh(G('herb', function () { return new T.IcosahedronGeometry(.085, 0); }), std(0x48b048, { flatShading: true })); hb.position.set(ix, sy + .08, iz); mapG.add(hb); } } }
        else if (t === '@') { // étagère de pharmacie : grande vitrine blanche, flacons et boîtes, croix verte lumineuse
          addBox(mapG, .96, 1.85, .55, std(0xf6f8fb), px, .925, pz - .2); addBox(mapG, .9, 1.7, .04, std(0xdfe8f2), px, .93, pz - .46, false);
          var gl2 = new T.Mesh(new T.BoxGeometry(.92, 1.55, .02), new T.MeshPhongMaterial({ color: 0xcfefff, transparent: true, opacity: .1, shininess: 120 })); gl2.position.set(px, .98, pz + .08); mapG.add(gl2);
          for (var sh = 0; sh < 4; sh++) { var shy = .3 + sh * .4; addBox(mapG, .9, .03, .5, std(0xe0e6ee), px, shy, pz - .2, false);
            for (var pi = 0; pi < 5; pi++) { var bx2 = px - .34 + pi * .17, kind = (pi + sh + x) % 3, col3 = [0xff5a8a, 0x40c0ff, 0x9060ff, 0x60d070, 0xffc040][(pi * 3 + sh + y) % 5];
              if (kind === 0) { var fl = new T.Mesh(G('flac', function () { return new T.CylinderGeometry(.045, .05, .16, 10); }), std(col3)); fl.position.set(bx2, shy + .1, pz - .15); mapG.add(fl); var fc = new T.Mesh(G('flacc', function () { return new T.CylinderGeometry(.03, .03, .04, 8); }), std(0xffffff)); fc.position.set(bx2, shy + .2, pz - .15); mapG.add(fc); }
              else if (kind === 1) { addBox(mapG, .13, .2, .09, std(0xffffff), bx2, shy + .115, pz - .15, false); addBox(mapG, .135, .05, .095, std(col3), bx2, shy + .14, pz - .15, false); }
              else { var pl3 = new T.Mesh(G('pill', function () { return new T.SphereGeometry(.05, 10, 8); }), std(col3)); pl3.scale.set(1, .7, 1.6); pl3.position.set(bx2, shy + .05, pz - .1); mapG.add(pl3); } } }
          if (x === 2) { var crm = new T.MeshBasicMaterial({ color: 0x40ff90 }); addBox(mapG, .36, .12, .05, crm, px, 2.02, pz - .2, false); addBox(mapG, .12, .36, .05, crm, px, 2.02, pz - .2, false); var cpl = new T.PointLight(0x40ff90, .6, 3); cpl.position.set(px, 2, pz + .2); mapG.add(cpl); } }
        else if (t === '%') { // frigo à boissons : porte vitrée, intérieur lumineux, canettes et bouteilles
          addBox(mapG, .94, 1.9, .7, std(0x30343e), px, .95, pz - .1); var inn = addBox(mapG, .82, 1.6, .02, new T.MeshBasicMaterial({ color: 0xe8f6ff }), px, 1, pz + .2, false);
          for (var fr = 0; fr < 4; fr++) for (var fc2 = 0; fc2 < 4; fc2++) { var cn = new T.Mesh(G('can', function () { return new T.CylinderGeometry(.05, .05, .15, 10); }), std([0xe03040, 0x30a0f0, 0xffc020, 0x40c060][(fr + fc2 + x) % 4])); cn.position.set(px - .27 + fc2 * .18, .36 + fr * .38, pz + .14); mapG.add(cn); }
          var dr2 = new T.Mesh(new T.BoxGeometry(.88, 1.7, .02), new T.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: .22, shininess: 140 })); dr2.position.set(px, 1, pz + .26); mapG.add(dr2);
          addBox(mapG, .9, .18, .03, new T.MeshBasicMaterial({ color: 0xff3f8e }), px, 1.8, pz + .26, false); addBox(mapG, .04, .5, .04, std(0xd0d0d8), px + .36, 1, pz + .29, false); }
        else if (t === '&') { // machine à café sur un petit meuble, tasses, panneau CAFÉ
          addBox(mapG, .9, .8, .6, std(0x7a4a2a), px, .4, pz - .1); addBox(mapG, .92, .04, .62, std(0xe8dcc8), px, .82, pz - .1, false);
          addBox(mapG, .42, .62, .4, std(0xc02838), px - .1, 1.15, pz - .15); addBox(mapG, .38, .14, .36, std(0x2a2a30), px - .1, 1.53, pz - .15); addBox(mapG, .1, .06, .1, std(0xd8d8e0), px - .1, .98, pz + .05, false);
          var cup = new T.Mesh(G('cup', function () { return new T.CylinderGeometry(.05, .04, .08, 12); }), std(0xffffff)); cup.position.set(px - .1, .88, pz + .05); mapG.add(cup);
          for (var cs2 = 0; cs2 < 3; cs2++) { var cu2 = new T.Mesh(G('cup', function () { return new T.CylinderGeometry(.05, .04, .08, 12); }), std(0xffffff)); cu2.position.set(px + .28, .88 + cs2 * .07, pz - .05); mapG.add(cu2); }
          addBox(mapG, .06, .06, .02, new T.MeshBasicMaterial({ color: 0x40ff60 }), px - .02, 1.3, pz + .06, false); addBox(mapG, .06, .06, .02, new T.MeshBasicMaterial({ color: 0xffd040 }), px - .18, 1.3, pz + .06, false);
          var sg2 = addBox(mapG, .5, .22, .03, std(0xffffff, { map: signTex('CAFÉ ☕', '#7a4a2a') }), px, 1.85, pz - .38, false); }
        else if (t === '!') { // canapé moelleux à coussins
          var SOF = std(m.wall === 'center' ? 0xe85a8a : 0x5a6ad8), SOF2 = std(m.wall === 'center' ? 0xf8a0c0 : 0x9aa8f8);
          addBox(mapG, .96, .32, .7, SOF, px, .26, pz); addBox(mapG, .96, .5, .18, SOF, px, .5, pz - .3); addBox(mapG, .8, .1, .5, SOF2, px, .47, pz + .05);
          addBox(mapG, .3, .26, .1, SOF2, px - .2, .62, pz - .17, false); addBox(mapG, .3, .26, .1, std(0xffd060), px + .2, .62, pz - .17, false); }
        else if (t === '^') { // distributeur à surprises (bulle remplie de Monstro-Balls)
          addBox(mapG, .6, .7, .5, std(0xe8304a), px, .35, pz); var dome = new T.Mesh(G('gdome', function () { return new T.SphereGeometry(.3, 20, 14); }), new T.MeshPhongMaterial({ color: 0xdff4ff, transparent: true, opacity: .35, shininess: 120 })); dome.position.set(px, 1, pz); mapG.add(dome);
          for (var gb = 0; gb < 7; gb++) { var bb2 = ball3d(.07); bb2.position.set(px + Math.cos(gb * 2.1) * .16, .82 + (gb % 3) * .1, pz + Math.sin(gb * 2.1) * .16); mapG.add(bb2); }
          addBox(mapG, .14, .14, .04, std(0xffd040), px, .5, pz + .26, false); addBox(mapG, .5, .05, .52, std(0xffd040), px, .71, pz, false); }
        else if (t === 'B') { var BW = std(0x8a5a34), BW2 = std(0x6a4024); addBox(mapG, .96, 1.75, .04, BW2, px, .875, pz - .45); [-1, 1].forEach(function (sd) { addBox(mapG, .05, 1.75, .5, BW, px + sd * .455, .875, pz - .22); }); addBox(mapG, .96, .05, .5, BW, px, 1.75, pz - .22);
          for (var bk = 0; bk < 4; bk++) { var sy2 = .12 + bk * .42; addBox(mapG, .88, .04, .46, BW, px, sy2, pz - .2, false); var bx3 = px - .4; for (var bb3 = 0; bx3 < px + .36; bb3++) { var bwid = .05 + ((bb3 * 7 + bk * 3 + x) % 4) * .015, bh2 = .24 + ((bb3 * 5 + bk + y) % 4) * .03; var bm = addBox(mapG, bwid, bh2, .3, std([0xd04848, 0x4870c8, 0x58a048, 0xe8b040, 0x8a50c0, 0x40a8a0][(bb3 + bk * 2 + x) % 6]), bx3 + bwid / 2, sy2 + .02 + bh2 / 2, pz - .16, false); if ((bb3 + bk) % 7 === 3) bm.rotation.z = .25; bx3 += bwid + .008; } } }
        else if (t === 'b') { addBox(mapG, .96, .3, 1, std(0x8a5a34), px, .15, pz); rbox(mapG, .9, .16, .96, std(0xf8f6fc), px, .36, pz, .05); rbox(mapG, .92, .1, .6, std(0xe05878), px, .45, pz + .18, .04); rbox(mapG, .6, .1, .26, std(0xffffff), px, .48, pz - .3, .06); addBox(mapG, .96, .7, .08, std(0x7a4a2a), px, .35, pz - .52); }
        else if (t === 'P') { plant3d(mapG, px, pz, (x + y) % 2); }
        else if (t === 'M') { addBox(mapG, .9, 1.2, .7, std(m.wall === 'tower' ? 0x3a2a50 : 0xc8c8d8), px, .6, pz - .1); var scr = addBox(mapG, .6, .4, .02, new T.MeshBasicMaterial({ color: m.wall === 'tower' ? 0xb040ff : 0x60f0ff }), px, .85, pz + .26, false); }
        else if (t === 'V') { var col2 = new T.Mesh(G('pillar', function () { return new T.CylinderGeometry(.32, .38, 2.4, 10); }), std(0x5a3a80)); col2.position.set(px, 1.2, pz); col2.castShadow = true; mapG.add(col2); var ringm = new T.Mesh(G('ringp', function () { return new T.TorusGeometry(.38, .05, 6, 16); }), new T.MeshBasicMaterial({ color: 0xff50d0 })); ringm.rotation.x = Math.PI / 2; ringm.position.set(px, 1.6, pz); mapG.add(ringm); }
        else if (t === '~') { }
      }
    }
    if (m.inside && (m.wall === 'house' || m.wall === 'center' || m.wall === 'shop')) { var rugC = { house: [0xc85a4a, 0xf0c880], center: [0xf07aa8, 0xffe0ec], shop: [0x3a7ae0, 0xd8e8ff] }[m.wall]; var rg3 = new T.Mesh(new T.PlaneGeometry(Math.min(4, m.w - 4), 2.4), std(rugC[0])); rg3.rotation.x = -Math.PI / 2; rg3.position.set(m.w / 2, .012, m.h - 3); rg3.receiveShadow = true; mapG.add(rg3); var rg4 = new T.Mesh(new T.PlaneGeometry(Math.min(4, m.w - 4) - .3, 2.1), std(rugC[1])); rg4.rotation.x = -Math.PI / 2; rg4.position.set(m.w / 2, .014, m.h - 3); mapG.add(rg4); var rg5 = new T.Mesh(new T.PlaneGeometry(Math.min(4, m.w - 4) - .5, 1.9), std(rugC[0])); rg5.rotation.x = -Math.PI / 2; rg5.position.set(m.w / 2, .016, m.h - 3); mapG.add(rg5); }
    if (m.inside) { var il = new T.PointLight(0xffe2b8, .55, Math.max(m.w, m.h) * 1.3); il.position.set(m.w / 2, 3.2, m.h / 2); mapG.add(il); }
    if (TB()) yield 'tuiles-fin'; if (!GHOST) { yield* horizonG(m); if (TB()) yield 'portails'; yield* gatesG(m); } if (TB()) yield 'horizon';
    // eau (une seule surface animée)
    var hasW = false; for (var yy = 0; yy < m.h; yy++) if (m.rows[yy].indexOf('~') >= 0) hasW = true;
    if (hasW) { try { mapG.add(waterSurf(m)); } catch (e) { console.warn('eau', e); for (var y2 = 0; y2 < m.h; y2++) for (var x2 = 0; x2 < m.w; x2++) if (m.rows[y2][x2] === '~') { var wm = new T.Mesh(G('wq', function () { return new T.PlaneGeometry(1, 1); }), waterMats[0] || waterMat(m.tox)); wm.rotation.x = -Math.PI / 2; wm.position.set(x2 + .5, .04, y2 + .5); mapG.add(wm); } } }
    var CMD = {}; try { (m.warps || []).forEach(function (w) { if (m.id === 'grotte' && (w.x === 0 || w.x === m.w - 1)) caveMouth(w.x === 0 ? .9 : m.w - .9, w.y + .2, 0, true).scale.setScalar(1.15); if (w.to === 'grotte' && m.id !== 'grotte' && w.x > 0 && w.x < m.w - 1 && !CMD[w.y]) { CMD[w.y] = 1; var ws = (m.warps || []).filter(function (q) { return q.to === 'grotte' && q.y === w.y; }), mx = ws.reduce(function (a, q) { return a + q.x; }, 0) / ws.length + .5; caveMouth(mx, w.y + .85, 0).scale.setScalar(1.25); } if (w.to === 'grotte' && m.id !== 'grotte' && (w.x === 0 || w.x === m.w - 1)) caveMouth(w.x === 0 ? -1.15 : m.w + 1.15, w.y + .5, w.x === 0 ? Math.PI / 2 - .5 : -Math.PI / 2 + .5, false, w.x === 0 ? 1 : -1).scale.setScalar(1.3); }); } catch (e) { }
    if (TB()) yield 'eau'; if (!GHOST) try { yield* outsideFillG(m, flags, treeCol); } catch (e) { console.warn('décor autour', e); } if (TB()) yield 'autour';
    // forêt (instanciée) puis hautes herbes en touffes de feuilles
    for (var FCI = 0; FCI < 6; FCI++) { if (TB()) yield 'foret'; try { (function (ci, kk) { forestInst(FOREST.filter(function (e) { return e[5] === kk && e[6] === ci; }), kk, treeCol[ci] || treeCol[0]); })(FCI >> 1, FCI % 2 ? 'round' : 'pine'); } catch (e) { console.warn('forêt', e); } }
    if (TB()) yield 'forets'; if (tufts.length) tallGrass(tufts, m); if (TB()) yield 'hautes-herbes';
    if (tufts2.length) { var gq = grassClumpGeo([0x2a7a2a, 0x48b040, 0xa0e860], 8, 5), tim = new T.InstancedMesh(gq, grassMat(), tufts2.length / 3), M2 = new T.Matrix4(); for (var t2 = 0; t2 < tufts2.length; t2 += 3) { M2.compose(new T.Vector3(tufts2[t2], tufts2[t2 + 2], tufts2[t2 + 1]), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), t2), new T.Vector3(.6, .5, .6)); tim.setMatrixAt(t2 / 3, M2); } tim.userData.shared = true; mapG.add(tim); }
    // FLEURS 3D dans l'herbe (beaucoup sur les tuiles fleuries) + pétales et feuilles qui volent dans le vent
    if (!m.inside && !m.tox) { var fp = []; for (var fy = 0; fy < m.h; fy++) for (var fx = 0; fx < m.w; fx++) { var ft = m.rows[fy][fx], hsh = (fx * 73 + fy * 151) % 17;
        if (ft === 'f') { for (var q2 = 0; q2 < 4; q2++) fp.push(fx + .2 + (q2 % 2) * .55 + (hsh % 3) * .05, fy + .2 + (q2 >> 1) * .55, (hsh + q2) % 6); }
        else if ((ft === '.' || ft === ',') && hsh < 3 && m.biome !== 'desert') fp.push(fx + .25 + (hsh % 2) * .5, fy + .3 + ((hsh >> 1) % 2) * .4, hsh + fx % 3); }
      if (fp.length) { var FC = [0xff5a8a, 0xffd040, 0xffffff, 0xb070ff, 0xff8a40, 0x5ad0ff], nf = fp.length / 3;
        var pg = new T.SphereGeometry(.105, 8, 5); pg.scale(1, .42, 1); pg.translate(0, .36, 0); var stg = new T.CylinderGeometry(.014, .018, .36, 4); stg.translate(0, .18, 0);
        var pim = new T.InstancedMesh(pg, windify(new T.MeshLambertMaterial({ color: 0xffffff }), .5), nf), sim = new T.InstancedMesh(stg, windify(new T.MeshLambertMaterial({ color: 0x3a8a3a }), .5), nf), mm2 = new T.Matrix4(), cc = new T.Color();
        for (var fi = 0; fi < nf; fi++) { var fs = .8 + (fi % 4) * .15; mm2.makeScale(fs, fs, fs); mm2.setPosition(fp[fi * 3], gyL(fp[fi * 3], fp[fi * 3 + 1]), fp[fi * 3 + 1]); pim.setMatrixAt(fi, mm2); sim.setMatrixAt(fi, mm2); cc.setHex(FC[fp[fi * 3 + 2] % 6]); pim.setColorAt(fi, cc); }
        pim.instanceColor.needsUpdate = true; mapG.add(pim); mapG.add(sim); }
      if (TB()) yield 'fleurs';
      // TAPIS D'HERBE COURTE (comme dans les remakes : l'herbe a du volume partout, pas seulement dans les hautes herbes) + bords de chemin adoucis + cailloux
      try { if (m.biome !== 'desert' && m.biome !== 'snow' && !/nocarpet/.test(location.search)) { var per2 = GQ === 0 ? 2 : GQ === 1 ? 5 : 9, gl2 = [], pb = [], G2 = function (x, y) { return y >= 0 && y < m.h && x >= 0 && x < m.w ? m.rows[y][x] : '#'; };
        for (var gy = 0; gy < m.h; gy++) for (var gx = 0; gx < m.w; gx++) { var gt = m.rows[gy][gx];
          if (gt === '.' || gt === ',' || gt === 'f') for (var k3 = 0; k3 < per2; k3++) { var h1 = hsh3(gx, gy, k3 + 11), h2 = hsh3(gx, gy, k3 + 37); gl2.push(gx + h1, gy + h2, .075 + hsh3(gx, gy, k3 + 5) * .06, h1 * 6.28); }
          else if (gt === '=') { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d, di) { var nt = G2(gx + d[0], gy + d[1]); if (nt === '.' || nt === ',' || nt === 'f') for (var k4 = 0; k4 < (GQ ? 3 : 1); k4++) { var hh = hsh3(gx, gy, di * 7 + k4); gl2.push(gx + .5 + d[0] * (.42 + hh * .06) + (d[1] ? (hh - .5) * .9 : 0), gy + .5 + d[1] * (.42 + hh * .06) + (d[0] ? (hh - .5) * .9 : 0), .08 + hh * .06, hh * 6.28); } });
            var np = Math.floor(hsh3(gx, gy, 3) * 3); for (var k5 = 0; k5 < np; k5++) pb.push(gx + .15 + hsh3(gx, gy, k5 + 50) * .7, gy + .15 + hsh3(gx, gy, k5 + 60) * .7, .04 + hsh3(gx, gy, k5 + 70) * .05); } }
        var pal2 = m.tox ? [0x4a3a60, 0x5a4a72, 0x8a7aa0] : [0x4aa23a, 0x66c24e, 0xb4ec7c]; // base proche du sol : plus de points noirs
        var gcl = [grassClumpGeo(pal2, 6, 21), grassClumpGeo(pal2, 5, 22)], M3 = new T.Matrix4(), q3 = new T.Quaternion(), up3 = new T.Vector3(0, 1, 0), v3 = new T.Vector3(), s3 = new T.Vector3();
        [0, 1].forEach(function (vi) { var idx = []; for (var a = 0; a < gl2.length; a += 4) if ((a / 4) % 2 === vi) idx.push(a); if (!idx.length) return; var im3 = new T.InstancedMesh(gcl[vi], grassMat(), idx.length);
          idx.forEach(function (a, i) { q3.setFromAxisAngle(up3, gl2[a + 3]); s3.set(gl2[a + 2] * 2.2, gl2[a + 2] * 1.6, gl2[a + 2] * 2.2); v3.set(gl2[a], gyL(gl2[a], gl2[a + 1]), gl2[a + 1]); M3.compose(v3, q3, s3); im3.setMatrixAt(i, M3); });
          im3.userData.shared = true; im3.receiveShadow = false; mapG.add(im3); });
        if (pb.length) { var pgm = new T.DodecahedronGeometry(1, 0); pgm.scale(1, .45, 1); var pim2 = new T.InstancedMesh(pgm, new T.MeshLambertMaterial({ color: 0xffffff }), pb.length / 3), c3 = new T.Color();
          for (var b3 = 0; b3 < pb.length; b3 += 3) { var r3 = pb[b3 + 2]; q3.setFromAxisAngle(up3, b3); s3.set(r3, r3, r3 * 1.2); v3.set(pb[b3], r3 * .2, pb[b3 + 1]); M3.compose(v3, q3, s3); pim2.setMatrixAt(b3 / 3, M3); c3.setHex([0x9a8a78, 0x7a6a5a, 0xb8a890][b3 % 3]); pim2.setColorAt(b3 / 3, c3); }
          pim2.instanceColor.needsUpdate = true; pim2.receiveShadow = true; mapG.add(pim2); } } } catch (e) { console.warn('herbe courte', e); }
      // RAYONS DE LUMIÈRE entre les arbres (faux volumétrique, comme en forêt dans les grands jeux) : sur les cartes avec des arbres
      var trees2 = []; for (var ty = 1; ty < m.h - 1; ty++) for (var tx = 1; tx < m.w - 1; tx++) if (m.rows[ty][tx] === '#' && (m.rows[ty + 1][tx] === '.' || m.rows[ty + 1][tx] === ',')) trees2.push([tx, ty]);
      if (trees2.length > 6 && m.biome !== 'desert') { var shc = ART.cv(64, 256), shx = shc.getContext('2d'), sgr = shx.createLinearGradient(0, 0, 0, 256); sgr.addColorStop(0, 'rgba(255,240,200,0)'); sgr.addColorStop(.25, 'rgba(255,236,190,.55)'); sgr.addColorStop(1, 'rgba(255,230,180,0)'); shx.fillStyle = sgr; shx.fillRect(0, 0, 64, 256); var hg2 = shx.createLinearGradient(0, 0, 64, 0); hg2.addColorStop(0, 'rgba(0,0,0,1)'); hg2.addColorStop(.5, 'rgba(0,0,0,0)'); hg2.addColorStop(1, 'rgba(0,0,0,1)'); shx.globalCompositeOperation = 'destination-out'; shx.fillStyle = hg2; shx.fillRect(0, 0, 64, 256);
        var shm = new T.MeshBasicMaterial({ map: tex(shc), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, opacity: .5 }); SHAFTS = [];
        for (var si = 0; si < Math.min(9, trees2.length / 4); si++) { var tt2 = trees2[(si * 7919) % trees2.length], sh = new T.Mesh(G('shaft', function () { var q = new T.PlaneGeometry(1.1, 5); q.translate(0, 2.5, 0); return q; }), shm.clone()); sh.position.set(tt2[0] + .5 + .3, 0, tt2[1] + 1.4); sh.rotation.set(0, .6, -.42); mapG.add(sh); SHAFTS.push(sh); } }
      var NP = 70, ppos = new Float32Array(NP * 3), pcol = new Float32Array(NP * 3), pc2 = new T.Color();
      for (var pi = 0; pi < NP; pi++) { ppos[pi * 3] = Math.random() * 24 - 12; ppos[pi * 3 + 1] = Math.random() * 4; ppos[pi * 3 + 2] = Math.random() * 18 - 9; pc2.setHex(m.biome === 'desert' ? 0xe8c890 : [0xffb0d0, 0xffffff, 0x9ad860, 0xffe080][pi % 4]); pcol[pi * 3] = pc2.r; pcol[pi * 3 + 1] = pc2.g; pcol[pi * 3 + 2] = pc2.b; }
      var pgeo = new T.BufferGeometry(); pgeo.setAttribute('position', new T.BufferAttribute(ppos, 3)); pgeo.setAttribute('color', new T.BufferAttribute(pcol, 3));
      PETALS = new T.Points(pgeo, new T.PointsMaterial({ size: .09, vertexColors: true, transparent: true, opacity: .85, depthWrite: false })); PETALS.frustumCulled = false; mapG.add(PETALS); }
    // PAPILLONS qui volent au-dessus de l'herbe (la vie dans les prés)
    if (!GHOST) { BFLY = []; window.MM_BFLY = BFLY; } if (!GHOST && !m.inside && !m.dark && !(m.tox && !flags.fin) && m.biome !== 'desert' && m.id !== 'grotte') { var gcells = [];
      for (var by = 0; by < m.h; by++) for (var bx = 0; bx < m.w; bx++) { var bt = m.rows[by][bx]; if (bt === '.' || bt === 'f' || bt === ',') gcells.push([bx + .5, by + .5]); }
      var nB = Math.min(GQ === 0 ? 4 : 9, Math.floor(gcells.length / 25)), BC = [0xffd040, 0xff7ab0, 0xffffff, 0x8ad0ff, 0xffa040, 0xc890ff];
      for (var bi = 0; bi < nB; bi++) { var c0 = gcells[Math.floor(hsh3(bi, 3, 77) * gcells.length)], g = new T.Group(), wm = new T.MeshBasicMaterial({ map: wingTex(), color: BC[bi % BC.length], transparent: true, alphaTest: .4, side: T.DoubleSide, depthWrite: true });
        var wg = G('bwing', function () { var q = new T.PlaneGeometry(.16, .13); q.translate(.08, 0, 0); q.rotateX(-Math.PI / 2); return q; }), wl = new T.Mesh(wg, wm), wr = new T.Mesh(wg, wm); wr.scale.x = -1;
        var body = new T.Mesh(G('bbody', function () { return new T.CylinderGeometry(.012, .012, .1, 5).rotateX(Math.PI / 2); }), std(0x302020)); g.add(wl); g.add(wr); g.add(body);
        g.position.set(c0[0], .5, c0[1]); mapG.add(g); BFLY.push({ g: g, wl: wl, wr: wr, hx: c0[0], hz: c0[1], tx: c0[0], tz: c0[1], ph: bi * 1.7, t: 0 }); } }
    if (TB()) yield 'papillons'; try { penGarden(m); } catch (e) { console.warn(e); }
    // bâtiments
    var BLDF = (m.bld || []).map(function (b) { return function () {
      b.mapid = m.id; if (b.kind === 'house' && !b.wallc) b.wallc = ['#f8b8c8', '#a8e0d8', '#f8e08a', '#f8b880', '#d0b8f0', '#f4ecd8'][(b.x * 7 + b.y * 3) % 6];
      var hW = b.kind === 'lab' ? 3.1 : b.kind === 'gym' || b.kind === 'base' ? 2.3 : b.kind === 'center' || b.kind === 'shop' ? 2.1 : 1.8;
      var wallC = b.wallc ? new T.Color(b.wallc) : { house: 0xf0e2c6, lab: 0xe8eef6, shop: 0xf4f8ff, center: 0xfff0f6, gym: 0xded4ec, base: 0x2a2238 }[b.kind];
      var front = new T.MeshLambertMaterial({ map: buildingFront(b) }); if (b._em) { front.emissiveMap = b._em; front.emissive = new T.Color(0); NIGHTM.push(front); } var side = std(wallC), rh, roofMat, SPK = b.kind === 'center' || b.kind === 'shop' || b.kind === 'gym';
      if (!SPK) {
      var bx = new T.Mesh(new T.BoxGeometry(b.w, hW, b.h - .2), [side, side, side, side, front, side]);
      bx.position.set(b.x + b.w / 2, hW / 2, b.y + (b.h - .2) / 2); bx.castShadow = bx.receiveShadow = true; mapG.add(bx);
      // toit en pente
      rh = b.kind === 'base' ? .5 : Math.min(1.5, b.h * .38 + .35);
      var rs = new T.Shape(); rs.moveTo(-b.h / 2 - .35, -.08); rs.lineTo(0, rh); rs.lineTo(b.h / 2 + .35, -.08); rs.lineTo(-b.h / 2 - .35, -.08);
      var rg = new T.ExtrudeGeometry(rs, { depth: b.w + .5, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-(b.w + .5) / 2, 0, 0);
      var roof = new T.Mesh(rg, new T.MeshLambertMaterial({ color: 0xffffff, map: roofTex(b.roof) })); roofMat = roof.material;
      if (b.kind === 'house') { var ch2 = addBox(mapG, .35, .9, .35, std(0xa05a40), b.x + b.w * .75, hW + rh * .6, b.y + b.h * .35); } roof.position.set(b.x + b.w / 2, hW, b.y + (b.h - .2) / 2); roof.castShadow = true; mapG.add(roof);
        houseDeco(b, hW, rh, wallC);
        if (b.pension) { // PENSION : gros œuf tacheté sur le toit, colombages, cœur au pignon
          var eggM = new T.MeshStandardMaterial({ color: 0xfff6ea, roughness: .35 }), egg = new T.Mesh(G('pegg', function () { var gg = new T.SphereGeometry(.42, 24, 18); gg.scale(1, 1.3, 1); return gg; }), eggM); egg.position.set(b.x + b.w / 2, hW + rh + .45, b.y + (b.h - .2) / 2); egg.castShadow = true; mapG.add(egg); spinners.push(egg);
          [[.2, .25, .12], [-.18, .05, .1], [.05, -.25, .09], [-.1, .38, .07]].forEach(function (q, k) { var sp2 = new T.Mesh(G('peggs', function () { return new T.SphereGeometry(1, 10, 8); }), std(0xff7ab0)); var a = k * 1.9; sp2.scale.set(q[2], q[2], q[2] * .35); sp2.position.set(Math.sin(a) * .41, q[1] * 1.2, Math.cos(a) * .41); sp2.lookAt(0, q[1] * 1.2, 0); egg.add(sp2); });
          var nest = new T.Mesh(new T.TorusGeometry(.38, .12, 8, 20), std(0xb08040)); nest.rotation.x = Math.PI / 2; nest.position.set(egg.position.x, hW + rh + .05, egg.position.z); mapG.add(nest);
          var beam = std(0x8a5a30), fzz = b.y + b.h - .2 + .03;
          [b.x + .15, b.x + b.w - .15, b.x + 1.6, b.x + b.w - 1.6].forEach(function (xx) { addBox(mapG, .14, hW, .06, beam, xx, hW / 2, fzz, false); });
          addBox(mapG, b.w, .14, .06, beam, b.x + b.w / 2, hW - .07, fzz, false);
          [[b.x + .15, b.x + 1.6], [b.x + b.w - 1.6, b.x + b.w - .15]].forEach(function (pr) { var L = Math.hypot(pr[1] - pr[0], hW * .9); [1, -1].forEach(function (sg) { var d2 = addBox(mapG, L, .1, .05, beam, (pr[0] + pr[1]) / 2, hW * .48, fzz, false); d2.rotation.z = sg * Math.atan2(hW * .9, pr[1] - pr[0]); }); });
        }
      } else { var sp = specialBld(b, hW, wallC, front, side); rh = sp.rh; roofMat = sp.roofMat; }
      var bg = new T.Group(); mapG.add(bg); var fz = b.y + b.h - .2, dx = b.x + (b.doorX >= 0 ? b.doorX : (b.w / 2 | 0)) + .5;
      // PORCHE : encadrement de porte en relief, auvent, paillasson, lampe — on voit tout de suite où entrer
      if (b.doorX >= 0) {
        var frC = b.kind === 'center' ? 0xe8386e : b.kind === 'shop' ? 0x2f6fd8 : b.kind === 'gym' ? 0x5a3a90 : b.kind === 'base' ? 0x7020c0 : 0x6a4a30;
        var fr = std(frC), BIG = SPK, dw = BIG ? 1.56 : .94, dh = BIG ? 1.95 : 1.45;
        addBox(bg, .12, dh, .24, fr, dx - dw / 2, dh / 2, fz + .05); addBox(bg, .12, dh, .24, fr, dx + dw / 2, dh / 2, fz + .05); addBox(bg, dw + .12, .14, .26, fr, dx, dh, fz + .06);
        if (BIG) { // grande porte vitrée automatique : elle s'ouvre toute seule quand on arrive
          var dark = addBox(bg, dw - .1, dh - .05, .04, new T.MeshBasicMaterial({ color: 0x1a1030 }), dx, (dh - .05) / 2, fz + .02, false);
          var gm = new T.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: .55, shininess: 120, specular: 0xffffff }), pf = std(0xf0f0f8);
          [-1, 1].forEach(function (q) { var pn = new T.Group(); var gl = new T.Mesh(G('sdg', function () { return new T.BoxGeometry(.7, 1.8, .04); }), gm); pn.add(gl); var e1 = new T.Mesh(G('sdf', function () { return new T.BoxGeometry(.06, 1.8, .07); }), pf); e1.position.x = q * -.33; pn.add(e1); var e2 = e1.clone(); e2.position.x = q * .33; pn.add(e2);
            var hb = new T.Mesh(G('sdh', function () { return new T.BoxGeometry(.04, .5, .05); }), std(frC)); hb.position.set(q * -.26, 0, .04); pn.add(hb); pn.position.set(dx + q * .37, .92, fz + .06); bg.add(pn); slideDoors.push({ o: pn, x0: dx + q * .37, q: q, k: 0, cx: dx - .5, cy: fz }); }); }
        var awn = new T.Mesh(G('awn', function () { var gg = new T.CylinderGeometry(.62, .62, 1.3, 14, 1, false, 0, Math.PI); gg.rotateZ(Math.PI / 2); return gg; }), std(b.kind === 'house' ? 0xffffff : frC));
        awn.scale.set(BIG ? 1.5 : 1, .42, BIG ? 1 : .7); awn.position.set(dx, BIG ? 2.1 : 1.58, fz + .12); awn.castShadow = true; bg.add(awn);
        var stripe = new T.Mesh(G('awn2', function () { var gg = new T.CylinderGeometry(.63, .63, .18, 14, 1, false, 0, Math.PI); gg.rotateZ(Math.PI / 2); return gg; }), std(b.kind === 'house' ? (b.wallc ? new T.Color(b.wallc).multiplyScalar(.8).getHex() : 0xd05050) : 0xffffff)); stripe.scale.set(BIG ? 1.5 : 1, .43, BIG ? 1.01 : .71); stripe.position.set(dx, BIG ? 2.1 : 1.58, fz + .12); bg.add(stripe);
        var mat2 = new T.Mesh(G('mat', function () { return new T.BoxGeometry(.92, .03, .6); }), std(b.kind === 'center' ? 0xe8386e : b.kind === 'shop' ? 0x2f6fd8 : 0xb04030)); mat2.position.set(dx, .02, fz + .42); if (BIG) mat2.scale.set(1.7, 1, 1.2); mat2.receiveShadow = true; bg.add(mat2);
        var lampM = new T.MeshBasicMaterial({ color: 0xffe9a0 }); var lp = new T.Mesh(G('lamp', function () { return new T.SphereGeometry(.09, 10, 8); }), lampM); lp.position.set(dx + (BIG ? dw / 2 + .22 : .62), BIG ? 1.6 : 1.25, fz + .1); bg.add(lp);
        // flèche lumineuse au sol qui pulse (comme une invitation à entrer)
        var arr = new T.Mesh(G('arrw', function () { var s = new T.Shape(); s.moveTo(0, .2); s.lineTo(.2, -.02); s.lineTo(.08, -.02); s.lineTo(.08, -.2); s.lineTo(-.08, -.2); s.lineTo(-.08, -.02); s.lineTo(-.2, -.02); s.lineTo(0, .2); var gg = new T.ShapeGeometry(s); gg.rotateX(-Math.PI / 2); return gg; }), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, depthWrite: false }));
        arr.position.set(dx, .04, fz + 1.05); bg.add(arr); doorArrows.push(arr);
      }
      if (b.label) { // grande enseigne lisible
        var sw = Math.min(b.w - .4, 3.4), sg = new T.Mesh(new T.PlaneGeometry(sw, sw / 4), new T.MeshBasicMaterial({ map: signTex(b.label, b.pension ? 'pension' : b.kind), transparent: true }));
        sg.position.set(b.x + b.w / 2, hW + .02 + sw / 8, fz + .3); sg.rotation.x = -.18; bg.add(sg);
        addBox(bg, sw + .1, .06, .2, std(0x404050), b.x + b.w / 2, hW - .04, fz + .22);
      }
      if (b.kind === 'center') { // grosse croix qui tourne sur le toit
        var cr = new T.Group(), cm = new T.MeshStandardMaterial({ color: 0xff3a7a, emissive: 0xff2060, emissiveIntensity: .7, roughness: .4 });
        var c1 = new T.Mesh(G('crs1', function () { return new T.BoxGeometry(.34, 1, .22); }), cm), c2 = new T.Mesh(G('crs2', function () { return new T.BoxGeometry(1, .34, .22); }), cm); cr.add(c1); cr.add(c2);
        var ring = new T.Mesh(G('crsr', function () { return new T.TorusGeometry(.7, .08, 8, 24); }), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .4 })); cr.add(ring);
        cr.position.set(b.x + b.w / 2, hW + rh + .9, b.y + (b.h - .2) / 2); bg.add(cr); spinners.push(cr);
      }
      if (b.kind === 'shop') { var bl = ball3d(.42); bl.position.set(b.x + b.w / 2, hW + rh + .7, b.y + (b.h - .2) / 2); bg.add(bl); spinners.push(bl); }
      // pour l'effet « transparent » quand le bâtiment cache le héros
      var fm = [front, side, roofMat]; fm.forEach(function (mm) { mm.transparent = true; mm.opacity = 1; });
      bldFade.push({ b: b, mats: fm, o: 1 });
    }; });
    for (var BQ = 0; BQ < BLDF.length; BQ++) { if (TB()) yield 'batiment'; BLDF[BQ](); }
    if (TB()) yield 'batiments'; yield* cliffMeshG(m, XC, flags); if (TB()) yield 'falaises';
    if (GHOST || BG) return;
    // éclairage selon le lieu (calculé par lightOf pour pouvoir le fondre avec la carte voisine près d'un bord)
    var L0 = lightOf(m, flags); LCUR = L0; applyL(L0);
    LNB = GHOSTNB.map(function (nb) { return { nb: nb, L: lightOf(nb.N, flags) }; });
    camInit = false; BASEL = [hemi.intensity, sun.intensity, world.fog ? world.fog.near : 0, world.fog ? world.fog.far : 0];
  }
  function removeAt(key) { var o = removable[key]; if (!o) return; tweens.push({ t: 0, d: .45, f: function (k) { o.scale.setScalar((1 - k) * (o.userData.s0 || .6)); o.rotation.y += .3; }, done: function () { mapG.remove(o); } }); o.userData.s0 = o.scale.x; delete removable[key]; }
  function follow(x, y, inside, mh, mw, dt, snap) { try { if (!inside) wTick(); } catch (e) { console.warn('monde', e); }
    var tx = x + .5, tz = y + .5;
    if (inside) { tx = Math.max(Math.min(tx, mw - 3.6), 3.6); if (mw <= 9) tx = mw / 2; if (mh <= 11) tz = Math.min(tz, mh / 2 + .6); else tz = Math.max(Math.min(tz, mh - 3), 3); }
    camT.lerp(new T.Vector3(tx, 0, tz), snap || !camInit ? 1 : Math.min(1, dt * 7)); camInit = true;
    var CZ = +((/[?&]camz=([\d.]+)/.exec(location.search) || [0, 1])[1]), dist = (inside ? 7.2 : 9.4) * CZ, hgt = (inside ? 8.2 : 11.2) * CZ;
    if (!inside) edgeBlend(x, y);
    if (CZ > 1 && world.fog) { world.fog.near = 60; world.fog.far = 160; }
    // lieu mystique : plus on s'approche d'un légendaire, plus l'air devient sombre et brumeux
    if (BASEL) { var md = 99; for (var kc in chars) { var cc = chars[kc]; if (cc.visible && cc.userData.aura2 && cc.userData.rune) md = Math.min(md, Math.hypot(cc.position.x - x - .5, cc.position.z - y - .5)); }
      var mk = Math.max(0, Math.min(1, (8 - md) / 4)); MYS += (mk - MYS) * Math.min(1, dt * 2); if (typeof SND !== 'undefined' && !window.BB) { if (MYS > .6 && SND.cur() === (MAP.music || 'town')) SND.music('sanct'); else if (MYS < .25 && SND.cur() === 'sanct') SND.music(MAP.music || 'town'); }
      hemi.intensity = BASEL[0] * (1 - .45 * MYS); sun.intensity = BASEL[1] * (1 - .55 * MYS); if (world.fog) { world.fog.near = BASEL[2] - (BASEL[2] - 5) * MYS; world.fog.far = BASEL[3] - (BASEL[3] - 22) * MYS; } }
    var tt = clock;
    WIND.value = clock; SWAY.forEach(function (g, i) { var u = g.userData.sw; if (!u.r) u.r = [g.rotation.x, g.rotation.z]; var w = Math.sin(clock * 1.3 + u.ph + g.position.x * .3) * .7 + Math.sin(clock * 2.9 + u.ph) * .3; g.rotation.z = u.r[1] + w * u.a; g.rotation.x = u.r[0] + Math.cos(clock * 1.1 + u.ph) * u.a * .5; });
    SHAFTS.forEach(function (sh, i) { sh.material.opacity = .28 + Math.sin(clock * .6 + i * 1.7) * .14; });
    BFLY.forEach(function (b) { b.t -= dt; var dx = b.tx - b.g.position.x, dz = b.tz - b.g.position.z, d = Math.hypot(dx, dz);
      if (b.t <= 0 || d < .2) { b.t = 2 + Math.random() * 3; b.tx = b.hx + (Math.random() - .5) * 6; b.tz = b.hz + (Math.random() - .5) * 6; }
      var sp = Math.min(d, dt * .9); if (d > .01) { b.g.position.x += dx / d * sp; b.g.position.z += dz / d * sp; var ta = Math.atan2(dx, dz), da = ta - b.g.rotation.y; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; b.g.rotation.y += da * Math.min(1, dt * 3); }
      b.ph += dt * 14; b.g.position.y = groundY(b.g.position.x, b.g.position.z) + .45 + Math.sin(b.ph * .13) * .18; var fl = Math.sin(b.ph) * 1.1; b.wl.rotation.z = fl; b.wr.rotation.z = -fl; });
    if (PETALS) { PETALS.position.set(camT.x, 0, camT.z); var pp = PETALS.geometry.attributes.position; for (var pi2 = 0; pi2 < pp.count; pi2++) { var px2 = pp.getX(pi2) + dt * (1.1 + (pi2 % 5) * .25), py2 = pp.getY(pi2) + Math.sin(clock * 2 + pi2) * dt * .4 - dt * .15, pz2 = pp.getZ(pi2) + Math.sin(clock * .7 + pi2) * dt * .3; if (px2 > 12) px2 -= 24; if (py2 < 0) py2 += 4; pp.setXYZ(pi2, px2, py2, pz2); } pp.needsUpdate = true; }
    slideDoors.forEach(function (d) { var near = Math.abs(x + .5 - (d.cx + .5)) < 1.6 && y > d.cy - 1.5 && y < d.cy + 2.2; d.k += ((near ? 1 : 0) - d.k) * Math.min(1, dt * 7); d.o.position.x = d.x0 + d.q * d.k * .62; });
    doorArrows.forEach(function (a, i) { a.material.opacity = .35 + .35 * Math.sin(tt * 4 + i); a.position.y = .04; });
    spinners.forEach(function (s, i) { s.rotation.y = tt * 1.2 + i; }); flags3.forEach(function (f, i) { f.rotation.y = Math.sin(tt * 3 + i) * .35; });
    bldFade.forEach(function (f) { var b = f.b, hide = !inside && x >= b.x - 1.2 && x < b.x + b.w + 1.2 && y < b.y + b.h - .5 && y > b.y - 4.5; var to = hide ? .28 : 1; f.o += (to - f.o) * Math.min(1, dt * 8); f.mats.forEach(function (mm) { mm.opacity = f.o; mm.depthWrite = f.o > .95; }); });
    wShake = Math.max(0, wShake - dt * .6); var shx = (Math.random() - .5) * wShake, shy = (Math.random() - .5) * wShake;
    cam.position.set(camT.x + shx, hgt + shy, camT.z + dist * .92); cam.lookAt(camT.x + shx * .5, 0, camT.z - .4);
    if (FOCUS) { FOCUS.t -= dt; var fp = FOCUS.c.position, fk = Math.min(1, FOCUS.t, 5.5 - FOCUS.t) ; fk = Math.max(0, Math.min(1, fk * 1.5)); var cp = new T.Vector3(fp.x + 4.2 + shx, 3.4 + shy, fp.z + 5.2); cam.position.lerp(cp, fk); var lk = new T.Vector3(camT.x, 0, camT.z - .4).lerp(new T.Vector3(fp.x, 1.5, fp.z), fk); cam.lookAt(lk); if (FOCUS.t <= 0) FOCUS = null; }
    if (HFOC && window.HEALM) { HFOC.k = Math.max(0, Math.min(1, HFOC.k + (HFOC.on ? 1 : -1) * dt * 2.2)); var ek = HFOC.k * HFOC.k * (3 - 2 * HFOC.k), hp = window.HEALM.p; if (ek > 0) { cam.position.lerp(new T.Vector3(hp.x + 1.05, hp.y + 1.25, hp.z + 1.75), ek); var hl2 = new T.Vector3(camT.x, 0, camT.z - .4).lerp(hp, ek); cam.lookAt(hl2); } else if (!HFOC.on) HFOC = null; }
    var tsz = 32 / sun.shadow.mapSize.x * 2, sx0 = Math.round(camT.x / tsz) * tsz, sz0 = Math.round(camT.z / tsz) * tsz, sy0 = TODS ? TODS.sunY : 14, slo = TODS ? (14 - sy0) * .9 : 0; sun.position.set(sx0 - 6 - slo, sy0, sz0 + 8 + slo * .3); sun.target.position.set(sx0, 0, sz0); // calé sur les pixels de l'ombre : plus de bords qui grouillent
    torch.position.set(x + .5, 2.2, y + .5);
  }

  // ---------------------------------------------------------------- COMBAT
  var B = {};
  // sol de combat peint : brins d'herbe, taches de couleur, petits cailloux (ou sable, neige, roche selon la zone)
  var GTX = {};
  function groundTex(kind) { if (GTX[kind]) return GTX[kind]; var c = ART.cv(512, 512), x = c.getContext('2d'), r = 11, R = function () { r = (r * 16807) % 2147483647; return r / 2147483647; };
    var P = { route: ['#5aa84a', '#4a9a3e', '#78c060', '#3a8030'], forest: ['#3a7a38', '#2f6a30', '#5a9a48', '#244f24'], desert: ['#c0925c', '#a87c4a', '#d0a46c', '#8a6038'], beach: ['#cdb47e', '#b89c68', '#dcc48c', '#9c8052'], snow: ['#eef4fa', '#dce8f4', '#ffffff', '#c4d4e8'], cave: ['#5a4a40', '#4a3e36', '#6e5e50', '#3a302a'], ash: ['#6a5a54', '#5a4a44', '#8a766a', '#3a2e2a'], nox: ['#4a3a58', '#3a2e48', '#5e4a70', '#2a2034'], water: ['#4a90d8', '#3a80c8', '#6aaae8', '#2a6ab0'], tower: ['#3a2a58', '#2e2248', '#4a3a6a', '#201838'], legend: ['#2a1a30', '#22142a', '#3a2440', '#140a18'], gym: ['#8a7a64', '#7a6a56', '#9a8a74', '#5a4a3a'], palais: ['#a08a50', '#8a7444', '#b89e60', '#6a5430'] }[kind] || ['#5aa84a', '#4a9a3e', '#78c060', '#3a8030'];
    x.fillStyle = P[0]; x.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 70; i++) { var g = x.createRadialGradient(R() * 512, R() * 512, 0, 0, 0, 1); var cx = R() * 512, cy = R() * 512, rr = 30 + R() * 70; var gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, (i % 2 ? P[1] : P[2]) + '99'); gr.addColorStop(1, P[0] + '00'); x.fillStyle = gr; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    var grass = /route|forest|nox/.test(kind);
    if (grass) for (var b = 0; b < 2600; b++) { var bx = R() * 512, by = R() * 512, h = 5 + R() * 9, lean = (R() - .5) * 5; x.strokeStyle = R() < .5 ? P[2] : P[3]; x.globalAlpha = .55 + R() * .4; x.lineWidth = 1.4; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + lean * .3, by - h * .6, bx + lean, by - h); x.stroke(); }
    else { for (var d2 = 0; d2 < 3200; d2++) { x.fillStyle = R() < .5 ? P[2] : P[3]; x.globalAlpha = .25 + R() * .45; var ds = 1 + R() * 2.5; x.fillRect(R() * 512, R() * 512, ds, ds); } /* matière du sable : rides et petites ombres */ if (/desert|beach/.test(kind)) for (var rd = 0; rd < 60; rd++) { var ry0 = R() * 512, rx0 = R() * 512; x.strokeStyle = 'rgba(70,40,10,.18)'; x.lineWidth = 2; x.globalAlpha = 1; x.beginPath(); x.moveTo(rx0, ry0); x.quadraticCurveTo(rx0 + 30, ry0 - 6 + R() * 12, rx0 + 60 + R() * 40, ry0 + (R() - .5) * 8); x.stroke(); } }
    x.globalAlpha = 1; for (var s2 = 0; s2 < 40; s2++) { var sx = R() * 512, sy = R() * 512, ss = 2 + R() * 4; x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(sx + 1, sy + 1.5, ss, ss * .7, 0, 0, 7); x.fill(); x.fillStyle = grass ? '#b8b0a0' : P[2]; x.beginPath(); x.ellipse(sx, sy, ss, ss * .7, 0, 0, 7); x.fill(); }
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 6); t.anisotropy = 4; t.encoding = T.sRGBEncoding; return (GTX[kind] = t); }
  // terrain de combat : butte de terre à bord de cailloux, dessus d'herbe peinte
  var PTX = null;
  function platTex() { if (PTX) return PTX; var c = ART.cv(256, 256), x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256); var r = 5, R = function () { r = (r * 16807) % 2147483647; return r / 2147483647; };
    for (var i = 0; i < 900; i++) { var a = R() * 6.283, d = Math.sqrt(R()) * 124, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d; x.strokeStyle = 'rgba(0,40,0,' + (.08 + R() * .12) + ')'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 3, py - 4 - R() * 5); x.stroke(); }
    var g = x.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.85, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    PTX = new T.CanvasTexture(c); PTX.encoding = T.sRGBEncoding; return PTX; }
  function bgTex(kind, v) {
    var c = ART.cv(1024, 512), x = c.getContext('2d'); v = v || 0;
    var pal = { route: ['#7ac8ff', '#d8f0ff', '#5cb848', '#3a8a34'], forest: ['#3a7a6a', '#a8d8b0', '#2f7a34', '#1f5a24'], cave: ['#1a1210', '#3a2a22', '#5a4a40', '#3a2e28'], nox: ['#2a1840', '#6a4a8a', '#4a3a58', '#2a2a30'], tower: ['#160a28', '#4a2a70', '#5a3a80', '#2a1a40'], ash: ['#e08a50', '#f8d0a0', '#8a7a74', '#5a4a44'], water: ['#60b8f0', '#e0f4ff', '#3a80d0', '#2a60b0'], gym: ['#3a2a60', '#9080c0', '#6a6050', '#4a4038'], legend: ['#0a0418', '#5a1a6a', '#30203a', '#120a18'], desert: ['#f0a060', '#ffe0a0', '#d8a060', '#b07a40'], beach: ['#60c8ff', '#e0f8ff', '#40a0e0', '#e8d8a0'], snow: ['#a0c8f0', '#f0f8ff', '#e8f0f8', '#c8d8e8'], palais: ['#3a1a10', '#c08a30', '#8a6a3a', '#5a4020'] }[kind] || ['#7ac8ff', '#d8f0ff', '#5cb848', '#3a8a34'];
    if (v === 1 && /route|forest|desert|beach|snow|water/.test(kind)) pal = [kind === 'snow' ? '#e080a0' : '#ff7a50', '#ffd0a0', pal[2], pal[3]]; else if (v === 2 && /route|forest|beach|water/.test(kind)) pal = ['#1a2050', '#7a70c0', pal[2], pal[3]];
    var W = 1024, H = 512, r = 21 + v * 7 + kind.length, R = function () { r = (r * 16807) % 2147483647; return r / 2147483647; };
    // ciel en dégradé + halo du soleil (ou de la lune la nuit)
    var gr = x.createLinearGradient(0, 120, 0, 470); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    var outside = /route|forest|desert|beach|snow|water|ash/.test(kind), night = v === 2 && /route|forest|beach|water/.test(kind);
    if (outside) { var sx = W * (.2 + v * .27), sy = night ? 250 : 290, hg = x.createRadialGradient(sx, sy, 0, sx, sy, 260); hg.addColorStop(0, night ? 'rgba(220,230,255,.6)' : 'rgba(255,250,220,.95)'); hg.addColorStop(.12, night ? 'rgba(200,210,255,.25)' : 'rgba(255,240,190,.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = hg; x.fillRect(0, 0, W, H);
      x.fillStyle = night ? '#f4f6ff' : '#fffdf0'; x.beginPath(); x.arc(sx, sy, night ? 22 : 30, 0, 7); x.fill();
      if (night) for (var st = 0; st < 140; st++) { x.fillStyle = 'rgba(255,255,255,' + (.3 + R() * .7) + ')'; x.fillRect(R() * W, R() * 260, R() < .1 ? 2.5 : 1.3, R() < .1 ? 2.5 : 1.3); }
      // nuages bombés en plusieurs couches
      for (var cl = 0; cl < 9; cl++) { var cx = R() * W, cy = 200 + R() * 140, cw = 80 + R() * 140; for (var pf = 0; pf < 7; pf++) { var px = cx + (pf - 3) * cw * .16 + (R() - .5) * 20, py = cy + Math.abs(pf - 3) * 6 - R() * 10, pr = cw * (.14 + R() * .1); var cg = x.createRadialGradient(px, py - pr * .3, pr * .2, px, py, pr); cg.addColorStop(0, night ? 'rgba(120,120,190,.55)' : 'rgba(255,255,255,.95)'); cg.addColorStop(1, night ? 'rgba(90,90,160,0)' : 'rgba(255,240,235,0)'); x.fillStyle = cg; x.beginPath(); x.arc(px, py, pr, 0, 7); x.fill(); } } }
    if (kind === 'tower' || kind === 'legend' || kind === 'nox' || kind === 'cave') { for (var i2 = 0; i2 < 160; i2++) { x.fillStyle = kind === 'nox' ? 'rgba(180,255,90,' + R() * .7 + ')' : 'rgba(255,220,255,' + R() * .8 + ')'; x.beginPath(); x.arc(R() * W, R() * 330, R() * 2 + .5, 0, 7); x.fill(); } }
    // 3 plans de montagnes / collines de plus en plus proches, avec brume
    function ridge(y0, amp, f, c1, c2, sharp) { var g2 = x.createLinearGradient(0, y0 - amp, 0, H); g2.addColorStop(0, c1); g2.addColorStop(1, c2); x.fillStyle = g2; x.beginPath(); x.moveTo(0, H); for (var k = 0; k <= 64; k++) { var xx = k * W / 64, n = Math.sin(k * f + r % 7) * .6 + Math.sin(k * f * 2.3 + 1) * .3 + Math.sin(k * f * 5.1) * .1; x.lineTo(xx, y0 - (sharp ? Math.abs(n) : (n + 1) * .5) * amp); } x.lineTo(W, H); x.fill(); }
    var haze = function (c, k) { var cc = new T.Color(c).lerp(new T.Color(pal[1]), k); return '#' + cc.getHexString(); };
    ridge(425, 105, .35, haze(pal[3], .62), haze(pal[2], .5), kind !== 'desert' && kind !== 'beach');
    if (kind === 'snow' || kind === 'route' || kind === 'forest') { x.fillStyle = 'rgba(255,255,255,.75)'; for (var sn = 0; sn < 64; sn += 1) { } }
    ridge(452, 70, .55, haze(pal[3], .38), haze(pal[2], .3), false);
    ridge(478, 38, .9, haze(pal[2], .12), pal[3], false);
    if (kind === 'forest' || kind === 'route' || kind === 'snow') for (var t = 0; t < 46; t++) { var tx = R() * W, ty = 455 + R() * 30, th = 22 + R() * 30; x.fillStyle = haze(kind === 'snow' ? '#5a7a8a' : kind === 'forest' ? '#1a4a20' : '#2f6a30', .25 - (ty - 455) / 160); x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx + th * .32, ty - th); x.lineTo(tx + th * .64, ty); x.fill(); }
    if (kind === 'beach' || kind === 'water') { var sg = x.createLinearGradient(0, 455, 0, H); sg.addColorStop(0, haze('#2a80d0', .3)); sg.addColorStop(1, '#2a70c0'); x.fillStyle = sg; x.fillRect(0, 455, W, H - 455); x.strokeStyle = 'rgba(255,255,255,.35)'; for (var wv = 0; wv < 40; wv++) { var wx = R() * W, wy = 460 + R() * 50; x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + 20 + R() * 30, wy); x.stroke(); } }
    var fog = x.createLinearGradient(0, 400, 0, H); fog.addColorStop(0, 'rgba(255,255,255,0)'); fog.addColorStop(1, haze(pal[1], 0) + '66'); x.fillStyle = fog; x.fillRect(0, 400, W, H - 400);
    return tex(c);
  }

  // ---- monstros en RELIEF : une carte de hauteur calculée depuis le dessin bombe le sprite vers la caméra ----
  function heightMap(c) {
    var n = c.width, x = c.getContext('2d'), d = x.getImageData(0, 0, n, n).data, A = new Float32Array(n * n), B2 = new Float32Array(n * n);
    for (var i = 0; i < n * n; i++) A[i] = d[i * 4 + 3] > 40 ? 1 : 0;
    var R0 = Math.round(n / 14);
    for (var pass = 0; pass < 3; pass++) {
      for (var y = 0; y < n; y++) { var acc = 0; for (var k = -R0; k <= R0; k++) acc += A[y * n + Math.min(n - 1, Math.max(0, k))]; for (var x2 = 0; x2 < n; x2++) { B2[y * n + x2] = acc / (2 * R0 + 1); var a0 = Math.max(0, x2 - R0), a1 = Math.min(n - 1, x2 + R0 + 1); acc += A[y * n + a1] - A[y * n + a0]; } }
      for (var x3 = 0; x3 < n; x3++) { var acc2 = 0; for (var k2 = -R0; k2 <= R0; k2++) acc2 += B2[Math.min(n - 1, Math.max(0, k2)) * n + x3]; for (var y2 = 0; y2 < n; y2++) { A[y2 * n + x3] = acc2 / (2 * R0 + 1); var b0 = Math.max(0, y2 - R0), b1 = Math.min(n - 1, y2 + R0 + 1); acc2 += B2[b1 * n + x3] - B2[b0 * n + x3]; } }
    }
    var o = ART.cv(n), ox = o.getContext('2d'), od = ox.createImageData(n, n);
    for (var j = 0; j < n * n; j++) { var h = Math.sqrt(A[j]) * (d[j * 4 + 3] > 40 ? 1 : .0); var xx = j % n, yy = (j / n) | 0;
      var hl = A[yy * n + Math.max(0, xx - 1)], hr = A[yy * n + Math.min(n - 1, xx + 1)], hu = A[Math.max(0, yy - 1) * n + xx], hd = A[Math.min(n - 1, yy + 1) * n + xx];
      var nx = (hl - hr) * 6, ny = (hd - hu) * 6, nz = 1, L = Math.sqrt(nx * nx + ny * ny + nz * nz);
      od.data[j * 4] = (nx / L * .5 + .5) * 255; od.data[j * 4 + 1] = (ny / L * .5 + .5) * 255; od.data[j * 4 + 2] = (nz / L * .5 + .5) * 255; od.data[j * 4 + 3] = h * 255; }
    ox.putImageData(od, 0, 0); return o;
  }
  function monMat() {
    var m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide,
      uniforms: { map: { value: null }, nmap: { value: null }, uCol: { value: new T.Color(1, 1, 1) }, uOp: { value: 1 }, uT: { value: 0 }, uWave: { value: 0 }, uDepth: { value: .22 }, uGlow: { value: 0 }, uGlowC: { value: new T.Color(1, 1, 1) }, uRim: { value: new T.Color(.85, .8, 1) }, uL: { value: new T.Vector3(-.5, .6, .62).normalize() }, amask: { value: null }, emask: { value: null }, uAnim: { value: new T.Vector4(0, 0, 0, 1) }, uCen: { value: new T.Vector2(.5, .33) }, uBlink: { value: 0 }, uSway: { value: 1 } },
      vertexShader: 'uniform sampler2D nmap,amask;uniform float uT,uWave,uDepth,uSway;uniform vec4 uAnim;uniform vec2 uCen;varying vec2 vU;void main(){vU=uv;vec3 p=position;vec4 nm=texture2D(nmap,uv);p.z+=nm.a*uDepth;float ax=abs(uv.x-.5)*2.;p.z+=uWave*sin(uT*5.)*pow(ax,2.)*.35;p.y+=uWave*sin(uT*5.+1.)*pow(ax,3.)*.08;'
        + 'vec4 mk=texture2D(amask,uv);float ey=min(mk.r,mk.g);float wg=max(mk.r-ey,0.),tl=max(mk.g-ey,0.),hd=mk.b;float t=uT*uAnim.w;vec2 d=uv-uCen;float dd=length(d);float w=t*1.7;'
        // tout le corps bouge ensemble (comme un vrai être vivant) : balancement dont l'amplitude grandit vers le haut, respiration du ventre
        + 'float hy=clamp(uv.y-.06,0.,1.);float sw=sin(w);p.x+=uSway*sw*hy*hy*.045;p.z+=uSway*cos(w)*hy*.03;p.y+=uSway*sin(w*2.)*hy*.008;'
        + 'float belly=exp(-pow(dd/.22,2.));p.x+=uSway*d.x*belly*sin(w*1.3)*.05;p.z+=uSway*belly*(.5+.5*sin(w*1.3))*.03;'
        // ailes : battement + repli
        + 'float fl=sin(t*7.);p.z+=wg*uAnim.x*fl*abs(d.x)*1.1;p.y+=wg*uAnim.x*fl*abs(d.x)*.42;p.x-=wg*uAnim.x*(1.-cos(t*7.))*d.x*.18;'
        // queue, bras, tentacules, antennes : suivent le corps avec un retard (onde qui se propage vers le bout)
        + 'float k=smoothstep(.04,.42,dd);float lag=dd*4.;p.x+=tl*uAnim.y*sin(w*1.8-lag+uv.y*3.)*k*.075;p.y+=tl*uAnim.y*cos(w*1.8-lag)*k*.025;p.z+=tl*uAnim.y*sin(w*1.2-lag)*k*.07;'
        // tête : suit le balancement avec un petit retard, regarde un peu à gauche / à droite, hoche
        + 'p.x+=hd*uAnim.z*(sin(w-.7)*.02+sin(t*.43)*.012);p.y+=hd*uAnim.z*sin(w*2.-1.2)*.012;p.z+=hd*uAnim.z*sin(w-.7)*.035;'
        + 'gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform sampler2D map,nmap,emask;uniform vec3 uCol,uGlowC,uRim,uL;uniform float uOp,uGlow,uT,uBlink;varying vec2 vU;void main(){vec4 c=texture2D(map,vU);if(c.a<.4)discard;'
        + 'vec4 em=texture2D(emask,vU);if(uBlink>.01&&em.r>.5&&em.g>.5&&em.b>.5){vec2 o=vec2(0.,.06);vec4 up=texture2D(map,vU+o);vec4 um=texture2D(emask,vU+o);if(um.r>.5&&um.g>.5){o=vec2(0.,.11);up=texture2D(map,vU+o);}c.rgb=mix(c.rgb,up.rgb*.86,uBlink);}'
        + 'vec4 nm=texture2D(nmap,vU);vec3 n=normalize(nm.rgb*2.-1.);float d=max(dot(n,uL),0.);float rim=pow(1.-n.z,2.2);vec3 h=normalize(uL+vec3(0.,0.,1.));float sp=pow(max(dot(n,h),0.),24.)*.25;vec3 col=c.rgb*(.62+.55*d)+uRim*rim*.55+sp;col*=uCol;col=mix(col,uGlowC,uGlow);gl_FragColor=vec4(col,uOp);}'
    });
    m.color = m.uniforms.uCol.value; return m;
  }
  function buildBattle() {
    B.light = new T.HemisphereLight(0xffffff, 0x80a070, .9); battle.add(B.light);
    B.sun = new T.DirectionalLight(0xffffff, .7); B.sun.position.set(-4, 8, 6); B.sun.castShadow = true; B.sun.shadow.mapSize.set(GQ === 0 ? 512 : GQ === 1 ? 1024 : 2048, GQ === 0 ? 512 : GQ === 1 ? 1024 : 2048); battle.add(B.sun);
    B.bg = new T.Mesh(new T.PlaneGeometry(40, 20), new T.MeshBasicMaterial({ color: 0xffffff })); B.bg.position.set(0, 6, -14); battle.add(B.bg);
    B.ground = new T.Mesh(new T.PlaneGeometry(60, 40), std(0x6cc058)); B.ground.rotation.x = -Math.PI / 2; B.ground.receiveShadow = true; battle.add(B.ground);
    function plat(x, z, r) { var g = new T.Group(); var d = new T.Mesh(new T.CylinderGeometry(r, r * 1.08, .2, 48), [std(0xffffff, { map: platTex() }), std(0xffffff, { map: platTex() }), std(0xffffff, { map: platTex() })]);
      d.material[0] = std(0x8a6a48); d.receiveShadow = true; g.add(d);
      var top = new T.Mesh(new T.CircleGeometry(r * .99, 48), std(0x8ad070, { map: platTex() })); top.rotation.x = -Math.PI / 2; top.position.y = .101; top.receiveShadow = true; g.add(top); d.userData.top = top;
      var stM = std(0xb0a898, { flatShading: true }); for (var i = 0; i < 26; i++) { var a = i / 26 * 6.283, st = new T.Mesh(G('pstone', function () { return new T.DodecahedronGeometry(.12, 0); }), stM); st.position.set(Math.cos(a) * r * 1.05, .02, Math.sin(a) * r * 1.05); st.scale.set(1 + (i % 3) * .3, .7, 1); st.rotation.y = a * 3; st.castShadow = st.receiveShadow = true; g.add(st); }
      var rim = new T.Mesh(new T.RingGeometry(r * .9, r * .97, 48), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .22, depthWrite: false })); rim.rotation.x = -Math.PI / 2; rim.position.y = .105; g.add(rim);
      g.position.set(x, .09, z); battle.add(g); return g; }
    B.pFoe = plat(3.1, -4.6, 1.8); B.pMe = plat(-2.3, .9, 1.9);
    function spr(w) { var m = new T.Group(); m.scale.set(w, w, w); battle.add(m); var s = blob(); s.scale.set(w * .9, w * .9, 1); battle.add(s); m.userData.sh = s; return m; }
    B.foe = spr(3.0); B.me = spr(3.7); B.foe2 = spr(3.0); B.me2 = spr(3.7); B.foe.userData.slot = B.me.userData.slot = 0; B.foe2.userData.slot = B.me2.userData.slot = 1; B.foe2.visible = B.me2.visible = false; B.foe2.userData.sh.visible = B.me2.userData.sh.visible = false;
    B.pFoe2 = plat(2.7, -4.7, 1.4); B.pMe2 = plat(-.6, 1.7, 1.5); B.pFoe2.visible = B.pMe2.visible = false;
    B.trainer = new T.Mesh(new T.PlaneGeometry(1.6, 2.4), new T.MeshBasicMaterial({ transparent: true, alphaTest: .5 })); battle.add(B.trainer); B.trainer.visible = false;
    // balle
    B.ball = ball3d(.2); B.ball.visible = false; battle.add(B.ball);
    // particules
    var N = 2600, pg = new T.BufferGeometry(); B.pp = new Float32Array(N * 3); B.pc = new Float32Array(N * 3); B.pa = new Float32Array(N); B.ps = new Float32Array(N); B.pv = []; for (var i = 0; i < N; i++) B.pv.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, l: 0, l0: 1, g: 0, s: .45 });
    pg.setAttribute('position', new T.BufferAttribute(B.pp, 3)); pg.setAttribute('color', new T.BufferAttribute(B.pc, 3)); pg.setAttribute('aA', new T.BufferAttribute(B.pa, 1)); pg.setAttribute('aS', new T.BufferAttribute(B.ps, 1));
    var pcv = ART.cv(32), px = pcv.getContext('2d'), gr = px.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); px.fillStyle = gr; px.fillRect(0, 0, 32, 32);
    // particules lumineuses : taille et transparence par particule (elles grossissent / s'éteignent doucement)
    B.parts = new T.Points(pg, new T.ShaderMaterial({ uniforms: { map: { value: tex(pcv) }, uSc: { value: 600 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true,
      vertexShader: 'attribute float aA; attribute float aS; varying vec3 vC; varying float vA; uniform float uSc; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=min(220.,aS*uSc/max(.1,-mv.z)); gl_Position=projectionMatrix*mv; vC=color; vA=aA; }',
      fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t=texture2D(map,gl_PointCoord); float c=smoothstep(.55,1.,t.a); gl_FragColor=vec4((vC*1.5+vec3(c)*.9)*t.a*vA, 1.); }' }));
    B.parts.frustumCulled = false; battle.add(B.parts); B.pi = 0;
    B.beam = new T.Mesh(new T.CylinderGeometry(.12, .12, 1, 10, 1, true), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false })); B.beam.visible = false; battle.add(B.beam);
  }
  var BGK = '';
  // ---- DÉCORS DE COMBAT : plusieurs variantes par zone + arènes à thème (couleur du type du champion) ----
  var GYMTH = { arene1: [0xb09060, 'roche'], arene2: [0x3a90e0, 'eau'], arene3: [0xff6020, 'feu'], arene4: [0xffd020, 'elec'], arene5: [0xc060f0, 'psy'], arene6: [0xe03030, 'combat'], arene7: [0x9ae0ff, 'glace'], arene8: [0x7038f8, 'dragon'], palais: [0xffd040, 'roi'] };
  var BV = 0;
  function battleScen(kind, v) {
    if (B.scen) { battle.remove(B.scen); B.scen.traverse(function (o) { if (o.material && o.material.dispose && !o.userData.keep) o.material.dispose(); }); }
    var g = new T.Group(); B.scen = g; battle.add(g); B.scenAnim = [];
    function at(o, x, z, s, ry) { o.position.set(x, 0, z); if (s) o.scale.setScalar(s); o.rotation.y = ry || 0; g.add(o); return o; }
    function rock(x, z, s, col) { var r = new T.Mesh(G('brock', function () { return new T.DodecahedronGeometry(.6, 0); }), std(col || 0x8a8a80, { flatShading: true })); r.position.set(x, .35 * s, z); r.scale.set(s, s * .7, s); r.rotation.y = x * 3 + z; r.castShadow = true; g.add(r); return r; }
    var spots = [[-9, -9], [-6, -11], [-3, -12], [7, -10], [10, -8], [12, -11], [-11, -5], [11, -4], [-8, -13], [4, -13], [0, -13.5], [-12, -10]];
    var GT = GYMTH[MAP && MAP.id] || null;
    if (kind === 'gym' || kind === 'palais') { var col = GT ? GT[0] : 0x8070c0;
      // gradins, colonnes, bannières du type, projecteurs, sol de terrain avec ligne centrale
      for (var i = 0; i < 9; i++) { var cx = -12 + i * 3; var c = new T.Mesh(G('gcol', function () { return new T.CylinderGeometry(.35, .42, 5, 14); }), std(0xf0ecf8)); c.position.set(cx, 2.5, -11.5); c.castShadow = true; g.add(c);
        var ban = new T.Mesh(G('gban', function () { return new T.PlaneGeometry(1.3, 2.4); }), new T.MeshLambertMaterial({ color: i % 2 ? col : 0xffffff, side: T.DoubleSide })); ban.position.set(cx + 1.5, 3.2, -11.6); g.add(ban); B.scenAnim.push(function (t, o) { return function () { o.rotation.y = Math.sin(t() * 1.5 + o.position.x) * .12; }; }(function () { return clock; }, ban)); }
      for (var s2 = 0; s2 < 3; s2++) { var st = new T.Mesh(new T.BoxGeometry(34, .8, 1.6), std(s2 % 2 ? 0x4a3a60 : 0x5a4a74)); st.position.set(0, .4 + s2 * .8, -14 - s2 * 1.6); g.add(st); }
      for (var p = 0; p < 40; p++) { var fan = new T.Mesh(G('gfan', function () { return new T.SphereGeometry(.22, 8, 6); }), std([col, 0xffffff, 0xff70b0, 0x70b0ff][p % 4])); fan.position.set(-15 + (p % 20) * 1.55, 1.1 + Math.floor(p / 20) * .8, -14.2 - Math.floor(p / 20) * 1.6); g.add(fan); B.scenAnim.push(function (o, k) { return function () { o.position.y = o.userData.y0 + Math.abs(Math.sin(clock * 4 + k)) * .18; }; }(fan, p)); fan.userData.y0 = fan.position.y; }
      var line = new T.Mesh(new T.PlaneGeometry(.18, 30), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); line.rotation.x = -Math.PI / 2; line.rotation.z = -.62; line.position.set(.4, .02, -1.8); g.add(line);
      var ring = new T.Mesh(new T.RingGeometry(2.2, 2.4, 48), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55 })); ring.rotation.x = -Math.PI / 2; ring.position.set(.4, .02, -1.8); g.add(ring);
      if (GT && GT[1] === 'feu') for (var f = 0; f < 6; f++) { var br = new T.Mesh(G('gbrz', function () { return new T.CylinderGeometry(.3, .2, .8, 10); }), std(0x3a3030)); br.position.set(-10 + f * 4, .4, -9); g.add(br); var fl = new T.PointLight(0xff6020, .5, 5); fl.position.set(-10 + f * 4, 1.2, -9); g.add(fl); B.scenAnim.push(function (L) { return function () { L.intensity = .4 + Math.random() * .3; }; }(fl)); }
      if (GT && GT[1] === 'eau') { var pool = new T.Mesh(new T.PlaneGeometry(30, 4), new T.MeshLambertMaterial({ color: 0x40a0f0, transparent: true, opacity: .8 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .03, -9); g.add(pool); }
      if (GT && GT[1] === 'glace') for (var q = 0; q < 8; q++) { var cr = new T.Mesh(G('gice', function () { var gg = new T.OctahedronGeometry(.6, 0); gg.scale(.5, 1.6, .5); return gg; }), new T.MeshPhongMaterial({ color: 0xbff0ff, transparent: true, opacity: .75, shininess: 120 })); cr.position.set(-11 + q * 3.2, .9, -9.5 + (q % 2)); g.add(cr); }
      if (GT && GT[1] === 'elec') for (var e = 0; e < 5; e++) { var bl = new T.Mesh(G('gbulb', function () { return new T.SphereGeometry(.3, 10, 8); }), new T.MeshBasicMaterial({ color: 0xffff80 })); bl.position.set(-10 + e * 5, 4.8, -10); g.add(bl); B.scenAnim.push(function (o, k) { return function () { o.visible = Math.sin(clock * 9 + k * 2) > -.6; }; }(bl, e)); }
      if (GT && (GT[1] === 'roche' || GT[1] === 'combat')) for (var r = 0; r < 6; r++) rock(-11 + r * 4.4, -8.6, .9 + (r % 2) * .5, GT[1] === 'roche' ? 0xa08a6a : 0x7a6a5a);
      if (GT && GT[1] === 'dragon') for (var d = 0; d < 2; d++) { var st2 = new T.Mesh(G('gstat', function () { var gg = new T.ConeGeometry(.9, 4.5, 6); return gg; }), std(0x5038a8, { flatShading: true })); st2.position.set(d ? 9 : -9, 2.25, -9); g.add(st2); }
      return; }
    var V = v % 3;
    if (/route|forest|nox|snow|beach|desert/.test(kind)) { // touffes d'herbe (ou d'herbes sèches) qui ondulent autour des terrains
      var gmT = windify(new T.MeshLambertMaterial({ map: grassTuft(), transparent: true, alphaTest: .5, side: T.DoubleSide, color: kind === 'nox' ? 0x9a80c0 : kind === 'snow' ? 0xe8f4ff : /beach|desert/.test(kind) ? 0xd8c070 : 0xffffff }), .3);
      var gpal = kind === 'nox' ? [0x2a2040, 0x5a4a7a, 0x9a88c0] : kind === 'snow' ? [0xa8c0d0, 0xd8e8f4, 0xffffff] : /beach|desert/.test(kind) ? [0x8a6a28, 0xc8a048, 0xf0d888] : [0x2a7a22, 0x4cac38, 0xaae868], gg = grassClumpGeo(gpal, GQ === 2 ? 12 : 8, 31); gmT = grassMat(); var N = kind === 'snow' ? 60 : /beach|desert/.test(kind) ? 50 : (GQ === 2 ? 520 : 320), im = new T.InstancedMesh(gg, gmT, N * 2), mm = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), p = new T.Vector3(), up = new T.Vector3(0, 1, 0), n = 0, rs = 3;
      var R2 = function () { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
      for (var gi = 0; gi < N * 4 && n < N * 2; gi++) { var gx = -15 + R2() * 30, gz = -13 + R2() * 18; if (Math.hypot(gx - 3.1, gz + 4.6) < 2.3 || Math.hypot(gx + 2.3, gz - .9) < 2.4 || Math.hypot(gx + .3, gz + 5.6) < 1.8 || Math.hypot(gx - 2.7, gz + 4.7) < 1.8 || Math.hypot(gx + .6, gz - 1.7) < 1.9) continue; var s3 = .7 + R2() * .7;
        for (var cr = 0; cr < 2 && n < N * 2; cr++) { q.setFromAxisAngle(up, cr * 1.57 + R2()); sc.set(s3 * .9, s3 * (.45 + R2() * .3), s3 * .9); p.set(gx, 0, gz); mm.compose(p, q, sc); im.setMatrixAt(n++, mm); } }
      im.count = n; im.receiveShadow = true; im.userData.keep = 1; g.add(im); }
    if (kind === 'route' || kind === 'forest') { for (var k = 0; k < spots.length; k++) { var sp = spots[k]; if ((k + V) % 3 === 0 && kind === 'route') { rock(sp[0], sp[1], .8 + (k % 3) * .3); continue; } var tr = treeMesh(kind === 'forest' || (V === 2 && k % 2) ? 'pine' : 'round', kind === 'forest' ? 0x2f7a34 : [0x58b048, 0x6ac050, 0x48a040][(k + V) % 3]); at(tr, sp[0], sp[1], 2 + (k % 3) * .5); }
      if (V === 1) for (var fl2 = 0; fl2 < 30; fl2++) { var fw = new T.Mesh(G('bflw', function () { return new T.SphereGeometry(.09, 6, 5); }), std([0xff6a9a, 0xffe060, 0xffffff, 0xa070ff][fl2 % 4])); fw.position.set(-10 + (fl2 * 7.3) % 20, .1, -2 - (fl2 * 3.7) % 8); g.add(fw); } }
    else if (kind === 'desert') { for (var k2 = 0; k2 < 8; k2++) { var sp2 = spots[k2]; if (k2 % 2) at(cactus3d(k2 % 3), sp2[0], sp2[1], 1.8); else rock(sp2[0], sp2[1], 1 + V * .3, 0xc89060); } }
    else if (kind === 'beach' || kind === 'water') { for (var k3 = 0; k3 < 7; k3++) { var sp3 = spots[k3]; at(palm3d(), sp3[0], sp3[1], 1.6 + (k3 % 2) * .4, k3); } }
    else if (kind === 'snow') { for (var k4 = 0; k4 < spots.length; k4++) { var sp4 = spots[k4]; at(treeMesh('pine', 0xe8f4ff), sp4[0], sp4[1], 2 + (k4 % 3) * .4); } }
    else if (kind === 'cave' || kind === 'nox' || kind === 'tower' || kind === 'legend' || kind === 'ash') {
      var cc = kind === 'nox' ? 0x6a40a0 : kind === 'legend' ? 0xff60d0 : kind === 'ash' ? 0xff6020 : kind === 'tower' ? 0xb040ff : 0x60c0ff;
      for (var k5 = 0; k5 < 9; k5++) { var sp5 = spots[k5]; rock(sp5[0], sp5[1], 1.2 + (k5 % 3) * .4, kind === 'ash' ? 0x5a4a44 : 0x4a3e3a);
        if ((k5 + V) % 2 === 0) { var cry = new T.Mesh(G('bcry', function () { var gg = new T.OctahedronGeometry(.5, 0); gg.scale(.5, 1.5, .5); return gg; }), new T.MeshStandardMaterial({ color: cc, emissive: cc, emissiveIntensity: .7 })); cry.position.set(sp5[0] + .8, .8, sp5[1] + .5); cry.rotation.z = .3; g.add(cry); } } }
  }
  function battleSetup(kind) { B.kind = kind; tr3Clear("tr3"); tr3Clear("tr3b"); tr3Clear("pl3");
    var bvv = /route|forest|beach|water|desert|snow/.test(kind) ? TOD().phase : (BV + 1) % 3; if (bvv === 2 && /desert|snow/.test(kind)) bvv = 1; var bk2 = kind + (MAP && GYMTH[MAP.id] ? MAP.id : '') + bvv; if (bk2 !== BGK) { B.bg.material.map = bgTex(kind, bvv); B.bg.material.needsUpdate = true; BGK = bk2; }
    var gc = { route: 0x6cc058, forest: 0x3f8a40, cave: 0x5a4a40, nox: 0x4a3a58, tower: 0x4a3070, ash: 0x8a7a74, water: 0x4a90d8, gym: 0x6a6050, legend: 0x2a1a30, desert: 0xd8b070, beach: 0xe8d8a0, snow: 0xeef4fa, palais: 0x8a7040 }[kind] || 0x6cc058;
    BV = (BV + 1 + Math.floor(Math.random() * 2)) % 3; try { battleScen(kind, BV); } catch (e) { console.warn(e); }
    if (kind === 'gym' && GYMTH[MAP && MAP.id]) gc = new T.Color(GYMTH[MAP.id][0]).lerp(new T.Color(0x6a6050), .65).getHex();
    B.ground.material.map = groundTex(kind === 'gym' && !GYMTH[MAP && MAP.id] ? 'gym' : kind); B.ground.material.needsUpdate = true; B.ground.material.color.set(kind === 'gym' && GYMTH[MAP && MAP.id] ? new T.Color(gc).lerp(new T.Color(0xffffff), .5).getHex() : /desert|beach|sand/.test(kind) ? 0xd8d0c4 : 0xffffff);   /* sable moins éblouissant */
    var pc = new T.Color(gc).offsetHSL(0, -.18, .02);
    [B.pFoe, B.pMe, B.pFoe2, B.pMe2].forEach(function (p) { var d = p.children[0]; if (d.userData.top) d.userData.top.material.color.copy(pc); else d.material.color.copy(pc); });
    B.light.intensity = kind === 'cave' || kind === 'tower' || kind === 'legend' ? .6 : .95;
    battle.fog = new T.Fog(new T.Color(gc).offsetHSL(0, 0, -.1), 22, 64);
    try { paintMountains(kind); } catch (e) { }
    B.light.color.set(0xffffff); B.light.groundColor.set(0x80a070); B.sun.color.set(0xffffff); B.sun.intensity = .7;
    if (/route|forest|beach|water|desert|snow/.test(kind)) { var tdb = TOD(); if (tdb.phase) { B.light.color.set(tdb.sky); B.light.groundColor.set(tdb.gnd); B.sun.color.set(tdb.sun); B.sun.intensity = .7 * Math.max(.6, tdb.sunI); B.light.intensity *= Math.max(.82, tdb.hemiI); battle.fog.color.lerp(new T.Color(tdb.fog >= 0 ? tdb.fog : gc), .45); } }
    battle.background = new T.Color(0x000000);
    tr3Clear('tr3'); tr3Clear('tr3b'); tr3Clear('pl3'); dslot('foe', 0); dslot('me', 0); duo(false); [B.foe2, B.me2].forEach(function (q) { q.visible = false; q.userData.sh.visible = false; });
    mode = 'battle';
    B.foe.visible = B.me.visible = false; B.foe.userData.sh.visible = B.me.userData.sh.visible = false;
    bcam.position.set(6, 4, 10); bcam.lookAt(1.4, 1, -2.5); B.camK = 0; try { bgAround(); } catch (e) { } DIRP = null; CL.set(1.4, 1, -2.5); if (B.keyL) B.keyL.intensity = 0;
  }
  // taille en combat : le monstro (ailes, queue, vol, attaques) doit toujours rentrer dans l'écran
  var FITC = null;
  function fitW(mdl, rig, w, px, pz, yaw, leg) { if (!MON3D.animBox) return { w: w, dx: 0 }; if (!FITC) FITC = new T.PerspectiveCamera(40, 854 / 480, .1, 200); FITC.aspect = W && H ? W / H : 854 / 480; FITC.position.copy(CAM0); FITC.lookAt(.4, .55, -1.6); FITC.updateProjectionMatrix(); FITC.updateMatrixWorld(true);
    var F; try { F = MON3D.animBox(mdl, rig, false); } catch (e) { return { w: w, dx: 0 }; } var bb = F.bb, v = new T.Vector3(), cy = Math.cos(yaw), sy = Math.sin(yaw), py = .18 + (leg ? .48 : 0), near = pz > -1, dx = 0;
    function test() { var r = { t: 0, l: 0, r: 0, b: 0 }; [bb.min.x, bb.max.x].forEach(function (x) { [bb.min.y, bb.max.y].forEach(function (y) { [bb.min.z, bb.max.z].forEach(function (z) { v.set(px + dx + (x * cy + z * sy) * w, py + y * w, pz + (-x * sy + z * cy) * w).project(FITC); if (v.y > .86) r.t = 1; if (v.x > .95) r.r = 1; if (v.x < -.95) r.l = 1; if (near && v.y < -.97) r.b = 1; }); }); }); return r; }
    for (var it = 0; it < 40; it++) { var r = test(); if (!r.t && !r.l && !r.r && !r.b) break; if (r.l && !r.r && !r.t && dx < 1.4) { dx += .1; continue; } if (r.r && !r.l && !r.t && dx > -1.4) { dx -= .1; continue; } w *= .96; }
    return { w: w, dx: dx }; }
  function placeSpr(s, x, z, w) { var hh = (s.userData.rig ? s.userData.rig.h : .7) * w * .5; s.userData.hh = hh; s.position.set(x, .18, z); s.userData.sh.position.set(x, .2, z + .1); s.userData.base = new T.Vector3(x, .18 + hh, z); s.userData.w = w; }
  function setMon(side, id, shiny) {
    var s = side === 'foe' ? B.foe : B.me;
    if (s.userData.model) { s.remove(s.userData.model); s.userData.model = null; }
    var mdl = MON3D.build(id, shiny), rig = mdl.userData.rig; s.add(mdl); s.userData.model = mdl; s.userData.rig = rig; s.userData.opNow = 1;
    var leg = (isLegend(id) && id !== 60) || id === 103; s.userData.leg = leg || id === 60; s.userData.id = id; s.userData.side = side;
    s.userData.an = { s: 1, fly: rig.fly, hop: rig.hop, sq: .5 }; s.userData.ph = Math.random() * 6;
    var w = side === 'foe' ? 3.5 : 2.9; if (leg) w *= 1.15; if (B.duo) w *= .78;
    s.scale.set(w, w, w); s.userData.w = w;
    s.userData.yaw = side === 'foe' ? -.55 : 2.4;
    var PX = side === 'foe' ? [3.1, -4.6] : [-2.3, .9]; if (B.duo) PX = DPOS[side][s.userData.slot || 0];
    var fw = fitW(mdl, rig, w, PX[0], PX[1], s.userData.yaw, leg); w = fw.w; s.scale.set(w, w, w); s.userData.w = w; placeSpr(s, PX[0] + fw.dx, PX[1], w);
    rig.onSculpt = function () { if (s.userData.rig !== rig) return; var f2 = fitW(mdl, rig, w0, PX[0], PX[1], s.userData.yaw, leg); s.userData.w = f2.w; placeSpr(s, PX[0] + f2.dx, PX[1], f2.w); }; var w0 = side === 'foe' ? 3.5 : 2.9; if (leg) w0 *= 1.15; if (B.duo) w0 *= .78;
    s.visible = false; s.userData.sh.visible = false; // caché : enter()/arrive() le montrent avec leur animation
    if (s.userData.aura) { battle.remove(s.userData.aura); s.userData.aura = null; }
    var LGC = { 56: 0xffd840, 57: 0x90e8ff, 58: 0xff2848, 59: 0xffa8f0, 60: 0xc890ff, 103: 0x90ff50, 87: 0x40d8ff, 90: 0xffb050, 93: 0x40ffb0 }[id];
    if (LGC) s.userData.aura = legAura(s, LGC, w);
    else if (window.isCont && isCont(id)) { var A = s.userData.aura = legAura(s, 0x90ff50, w); A.userData.beam.visible = false; A.userData.ring2.visible = false; A.userData.tox = 1; } // monstro contaminé : halo toxique vert + bulles violettes
  }
  // aura des légendaires en combat : halo qui respire, cercle de runes au sol, colonne de lumière, étincelles qui tournent
  var AURT = {};
  function auraTex(kind) { if (AURT[kind]) return AURT[kind]; var c = ART.cv(256, 256), x = c.getContext('2d'); x.translate(128, 128); x.strokeStyle = x.fillStyle = '#fff';
    if (kind === 'ring') { x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 118, 0, 7); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 98, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, 70, 0, 7); x.stroke();
      for (var i = 0; i < 16; i++) { x.save(); x.rotate(i / 16 * 6.283); x.fillRect(-3, -114, 6, 14); x.beginPath(); x.moveTo(0, -94); x.lineTo(7, -84); x.lineTo(0, -74); x.lineTo(-7, -84); x.fill(); x.restore(); }
      for (var j = 0; j < 6; j++) { x.save(); x.rotate(j / 6 * 6.283); x.beginPath(); x.moveTo(0, -70); x.lineTo(60, 35); x.stroke(); x.restore(); } }
    else if (kind === 'beam') { var g = x.createLinearGradient(-128, 0, 128, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256); var g2 = x.createLinearGradient(0, -128, 0, 128); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(-128, -128, 256, 256); }
    else { var gr = x.createRadialGradient(0, 0, 4, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(-128, -128, 256, 256); }
    return (AURT[kind] = tex(c)); }
  function legAura(s, col, w) { var g = new T.Group(), b = s.userData.base, add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: col };
    var ring = new T.Mesh(G('auraPl', function () { return new T.PlaneGeometry(1, 1); }), new T.MeshBasicMaterial(Object.assign({ map: auraTex('ring'), side: T.DoubleSide }, add))); ring.rotation.x = -Math.PI / 2; ring.position.set(b.x, .22, b.z); ring.scale.setScalar(w * .95); g.add(ring);
    var ring2 = ring.clone(); ring2.material = ring.material.clone(); ring2.scale.setScalar(w * .6); ring2.position.y = .24; g.add(ring2);
    var halo = new T.Sprite(new T.SpriteMaterial(Object.assign({ map: auraTex('glow') }, add))); halo.position.set(b.x, b.y, b.z - .6); halo.scale.setScalar(w * 1.15); g.add(halo);
    var beam = new T.Mesh(G('auraBm', function () { var q = new T.CylinderGeometry(1, 1, 1, 24, 1, true); q.translate(0, .5, 0); return q; }), new T.MeshBasicMaterial(Object.assign({ map: auraTex('beam'), side: T.DoubleSide, opacity: .45 }, add))); beam.position.set(b.x, .2, b.z); beam.scale.set(w * .32, w * 2.2, w * .32); g.add(beam);
    battle.add(g); g.userData = { ring: ring, ring2: ring2, halo: halo, beam: beam, col: col, b: b, w: w, me: s.userData.side === 'me' }; return g; }
  function auraTick(s, dt) { var A = s.userData.aura; if (!A) return; A.visible = s.visible; if (!s.visible) return; var u = A.userData, k = Math.sin(clock * 2.2);
    u.ring.rotation.z += dt * .5; u.ring2.rotation.z -= dt * .9; u.ring.material.opacity = .75 + k * .2; u.halo.material.opacity = (u.me ? .22 : .42) + k * .14; u.halo.scale.setScalar(u.w * (1.1 + k * .08)); u.beam.material.opacity = (u.me ? .14 : .26) + Math.sin(clock * 3.1) * .08; u.beam.rotation.y += dt * .6;
    if (Math.random() < .7) { var an = Math.random() * 6.28, r = u.w * .45; emit(u.b.x + Math.cos(an) * r, .3, u.b.z + Math.sin(an) * r, u.tox && Math.random() < .5 ? 0xb040ff : u.col, 1, .25, u.tox ? .9 : 1.6, -2.2, .05); } }
  // COMBATS DOUBLES : 2 emplacements par camp ; dslot() choisit quel emplacement les animations utilisent
  var DPOS = { foe: [[-.3, -5.6], [2.7, -4.7]], me: [[-3.9, .4], [-.6, 1.7]] };
  function dslot(side, k) { var a = side === 'foe' ? 'foe' : 'me', o = B[a], q = B[a + '2']; if (o && q && (o.userData.slot || 0) !== k) { B[a] = q; B[a + '2'] = o; } }
  function duo(on) { B.duo = !!on; B.pFoe2.visible = B.pMe2.visible = !!on;
    if (on) { B.pFoe.position.set(DPOS.foe[0][0], .09, DPOS.foe[0][1]); B.pMe.position.set(DPOS.me[0][0], .09, DPOS.me[0][1]); B.pFoe.scale.setScalar(.78); B.pMe.scale.setScalar(.78); B.pFoe2.scale.setScalar(1); B.pMe2.scale.setScalar(1); }
    else { B.pFoe.position.set(3.1, .09, -4.6); B.pMe.position.set(-2.3, .09, .9); B.pFoe.scale.setScalar(1); B.pMe.scale.setScalar(1); } }
  function hideMon(side) { var s = side === 'foe' ? B.foe : B.me; s.visible = false; s.userData.sh.visible = false; }
  var PORT = {};
  function portrait3d(name) { // le dresseur 3D photographié pour l'intro des combats (fond transparent)
    if (PORT[name]) return PORT[name]; var L = ART.LOOK[name]; if (!L || !R3) return ART.portrait(name);
    var w = 256, h = 384, rt2 = new T.WebGLRenderTarget(w, h), sc = new T.Scene(), c3 = new T.PerspectiveCamera(20, w / h, .1, 50);
    sc.add(new T.HemisphereLight(0xffffff, 0x8a8aa0, .9)); var dl = new T.DirectionalLight(0xffffff, .9); dl.position.set(2, 4, 5); sc.add(dl);
    var ch = chibi(L); ch.rotation.y = -.35; sc.add(ch); var rg = ch.userData.rig; rg.arms[0].rotation.z = -.5; rg.arms[1].rotation.x = -.4; rg.head.rotation.x = -.05;
    c3.position.set(0, 1.4, 7.2); c3.lookAt(0, 1.15, 0);
    var oc = R3.getClearColor(new T.Color()), oa = R3.getClearAlpha(); R3.setClearColor(0x000000, 0); R3.setRenderTarget(rt2); R3.clear(); R3.render(sc, c3); R3.setRenderTarget(null); R3.setClearColor(oc, oa);
    var px = new Uint8Array(w * h * 4); R3.readRenderTargetPixels(rt2, 0, 0, w, h, px); rt2.dispose();
    var cv = ART.cv(w, h), x = cv.getContext('2d'), id = x.createImageData(w, h);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var s0 = ((h - 1 - yy) * w + xx) * 4, d0 = (yy * w + xx) * 4; for (var k = 0; k < 4; k++) id.data[d0 + k] = px[s0 + k]; }
    // le rendu est linéaire : passage en sRGB
    for (var i = 0; i < id.data.length; i += 4) for (var k2 = 0; k2 < 3; k2++) { var v = id.data[i + k2] / 255; id.data[i + k2] = Math.round(255 * (v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055)); }
    x.putImageData(id, 0, 0); return (PORT[name] = cv); }
  // ---- ILLUSTRATION DES DRESSEURS (comme les artworks officiels) : le même perso que son chibi, en proportions d'anime (grand, petite tête),
  // pose dynamique, encrage épais, lumière de studio et liseré coloré. vue 'front' (VS, combat) ou 'back' (le joueur de dos au début du combat)
  // recette « perso détaillé » (vrai corps humain, modèles CC0) à partir du look du chibi : mêmes couleurs, coiffure, accessoires
  function hx(c) { return typeof c === 'number' ? '#' + ('000000' + c.toString(16)).slice(-6) : c; }
  function trainerRec(L, KID, NM) { var fem = !!L.fem, R = { o: 'suit', pat: 6, c1: hx(L.shirt || '#808080'), c2: hx(L.skirt || L.pants || '#404050'), c3: '#202028', c4: hx(L.sock || '#f2f2f2'),
      opt: [L.coat || L.zip || L.old ? 1 : 0, L.shorts || L.skirt ? 0 : 1, 0, L.shorts || L.skirt ? 1 : 0], tone: (function () { var c = new T.Color(hx(L.skin || '#f0c098')); var l = c.r * .5 + c.g * .4 + c.b * .1; return Math.max(.7, Math.min(2.6, Math.pow(l, 1.5) * 3.1)); })(), hc: hx(L.hair || '#3a2418'), acc: [], shoes: hx(L.shoe || '#2a2a36'), sole: '#f2f0ea', lace: hx(L.acc || '#ffffff') };
    R.hair = L.bald ? null : L.bun ? 'buns' : (L.long || fem) ? 'long' : L.spiky ? 'buzzed' : 'simpleparted';
    if (L.must || L.beard) R.beard = 1;
    if (L.cap) { R.acc.push('cap'); R.capC = hx(L.hat || '#e0306a'); R.capHair = 1; }
    if (L.hatK === 'crown') R.acc.push('couronne'); if (L.hatK === 'beanie') { R.acc.push('bonnet'); R.capC = hx(L.hat || '#3dd6ff'); } if (L.hatK === 'helmet') R.acc.push('chantier');
    if (L.glasses) R.acc.push('lunettes'); if (L.boss) R.acc.push('chaine');
    // vrais vêtements (tenues modulaires recolorées) : veste / pantalon / bottes, ou robe pour les filles en jupe
    if (L.skirt || (fem && !L.shorts)) { R.o = 'peasant'; R.A = hx(L.shirt || '#c06080'); R.B = hx(L.skirt || L.pants || '#404050'); }
    else { R.o = 'ranger'; R.A = hx(L.shirt || '#808080'); R.B = hx(L.pants || '#404050'); R.hide = ['Hood', 'Pauldron', 'Bracer']; }
    // CHAQUE PERSO SON VISAGE : coiffure, sourcils, maquillage, rousseur, rides, forme de la tête (tirés du nom du look, toujours pareils pour un perso)
    var nm = NM || '', hh = 0; for (var hi = 0; hi < nm.length; hi++) hh = (hh * 31 + nm.charCodeAt(hi)) >>> 0; function rr(k) { return ((hh >>> (k * 3)) % 97) / 96; }
    var old = !!L.old || /^(mamie|papi|old|moine)/.test(nm), young = KID || /^kid/.test(nm);
    if (fem && !L.bald) R.hair = L.bun || /^mamie/.test(nm) ? 'buns' : L.pony ? 'long' : L.long ? ['long', 'simpleparted', 'long', 'buns', 'buzzedfemale'][hh % 5] : /sportive|punk|pilote/.test(nm) ? 'buzzedfemale' : ['long', 'simpleparted', 'buns', 'buzzedfemale', 'long'][hh % 5];
    else if (!fem && !L.bald && !L.spiky && !L.bun) R.hair = ['simpleparted', 'buzzed', 'simpleparted'][hh % 3];
    var LIPS = ['#c02848', '#d0506a', '#a02848', '#e07088', '#b83a5a', '#c86048'];
    R.face = [fem ? .7 + rr(1) * .3 : rr(1) * .35, (/sportive|pecheuse|artiste|surfer|fermier|kid/.test(nm) || rr(2) > .8) ? .7 + rr(3) * .3 : 0, old ? .95 : (L.must || /costaud|chef|savant|moine/.test(nm)) ? .3 : 0, rr(4) > .82 ? (rr(5) > .5 ? 1 : -1) : 0];
    if (fem && !young) R.lip = (function () { var c = new T.Color(LIPS[hh % LIPS.length]); return [c.r, c.g, c.b, old ? .35 : .7 + rr(6) * .25]; })();
    R.browS = fem ? .6 + rr(7) * .5 : 1.0 + rr(7) * .7; if (L.mean) { R.browS = 1.35; R.browD = -.002; } if (old) { R.browS = fem ? .8 : 1.5; R.browC = '#e4e0d8'; }
    if (L.mask) { R.bal = 1; R.c3 = hx(L.mask); R.hair = null; R.beard = 0; }
    R.irisC = ['#5a3a1a', '#3a6ab0', '#3a8a4a', '#7a5a2a', '#506070', '#2a1a10', '#4a7aa0', '#6a8a3a'][(hh >>> 5) % 8]; R.hshape = [.88 + rr(8) * .22, .92 + rr(9) * .16, .94 + rr(10) * .12]; R.old = old;
    if (CHEAD || KID) { R.hair = null; R.beard = 0; R.capHair = 0; R.acc = R.acc.filter(function (a) { return a === 'chaine'; }); }
    return { R: R, sex: fem ? 'f' : 'm' }; }
  var QSOK = false; function qsInit() { if (QSOK || !window.QS) return QSOK; try { QS.load(T); ['buzzed', 'long', 'buns', 'simpleparted', 'buzzedfemale'].forEach(function (hs) { ['m', 'f'].forEach(function (sx) { QS.monReady({ o: 'suit', pat: 6, c1: '#888888', c2: '#444444', c3: '#222222', hair: hs, beard: 1 }, sx); }); }); QSOK = true; } catch (e) { console.warn(e); } return QSOK; }
  function qsReady(name) { if (CBT) return true; if (!qsInit()) return false; var L = ART.LOOK[name]; if (!L) return false; var r = trainerRec(L, /^kid/.test(name) || L.kid, name); return QS.monReady(r.R, r.sex); }
  // construit le vrai perso 3D (pour l'artwork ou pour la scène de combat)
  // ---- DRESSEURS EN COMBAT = LE CHIBI QUI A GRANDI : même style (toon, visage peint lisible), tête plus petite, jambes et buste plus longs ----
  // animé par de vrais clips (repos, bras croisés, il parle, lancer de Monstro-Ball, course) pour garder tout le système de lancer
  var CBT = /tallchibi/.test(location.search), CHEAD = /chead/.test(location.search);
  function eq(x, y, z) { return new T.Quaternion().setFromEuler(new T.Euler(x, y, z)); }
  function qtrack(nm, keys) { var tt = [], vv = []; keys.forEach(function (k) { tt.push(k[0]); var q = eq(k[1], k[2], k[3]); vv.push(q.x, q.y, q.z, q.w); }); return new T.QuaternionKeyframeTrack(nm + '.quaternion', tt, vv); }
  function tallChibi(name, L) {
    var ch = chibi(L), rg = ch.userData.rig, body = rg.body, U = new T.Group(), kid = /^kid/.test(name) || L.kid, mean = !!L.mean;
    var kids = body.children.slice(); kids.forEach(function (o) { if (rg.legs.indexOf(o) < 0) { body.remove(o); U.add(o); } }); body.add(U);
    var LS = kid ? 1.55 : 2.15, TS = kid ? 1.12 : 1.3, HIP = .34, HD = kid ? .74 : .56;
    rg.legs.forEach(function (lg) { lg.scale.set(.8, LS, .8); lg.position.y = HIP * LS / 1; });
    body.position.y = 0; U.position.y = HIP * LS - HIP * TS; U.scale.y = TS;
    rg.head.scale.set(HD, HD / TS, HD); rg.head.position.y = .66 + .33 * HD / TS; rg.head.rotation.x = -.06;
    var nk = new T.Mesh(G('aneck', function () { return new T.CylinderGeometry(.055, .065, .16, 12); }), toon(L.skin)); nk.position.y = .69; nk.scale.y = 1 / TS; U.add(nk);
    rg.arms.forEach(function (a2, i) { a2.scale.set(.85, 1.62, .85); a2.children.forEach(function (c) { if (c.isMesh && c.position.y < -.2) { c.scale.set(.1, .1 * .85 / 1.62, .1); c.position.y = -.27; } }); a2.position.x *= 1.05; var sh = new T.Mesh(G('tshld', function () { return new T.SphereGeometry(.5, 18, 12); }), toon(L.sleeve || L.shirt)); sh.scale.set(.13, .13 / TS * 1.0 / 1.62 * 1.62, .13); sh.position.set(a2.position.x * .92, a2.position.y - .005, 0); sh.scale.y = .13 / TS; sh.castShadow = true; U.add(sh); }); var fat = L.belly ? 1.15 : 1; U.scale.x = (L.fem ? .92 : 1.06) * fat;
    if (mean) { U.rotation.x = .06; }
    U.children.forEach(function (c) { if (c.isMesh && L.pack && Math.abs(c.position.z + .17) < .01 && Math.abs(c.position.y - .47) < .01) { c.scale.multiplyScalar(.72); c.position.z = -.14; } });
    // noms pour les clips
    rg.arms[0].name = 'cbArmA'; rg.arms[1].name = 'cbArmB'; rg.legs[0].name = 'cbLegA'; rg.legs[1].name = 'cbLegB'; rg.head.name = 'Head'; rg.head.userData.cb = 1; U.name = 'cbUp';
    var hand = new T.Object3D(); hand.name = 'hand_r'; hand.userData.cb = 1; hand.position.set(0, -.3, .03); rg.arms[1].add(hand);
    var g = new T.Group(); g.add(ch); ch.updateMatrixWorld(true); var bx = new T.Box3().setFromObject(ch), hh = bx.max.y - bx.min.y; ch.position.y = -bx.min.y; var sc0 = (kid ? 1.25 : 1.8) / hh; ch.scale.setScalar(sc0); ch.position.y *= sc0;
    var hz = -.06, aA = [0, 0, -.12], aB = [0, 0, .12];
    function clip(nm, d, tr) { return new T.AnimationClip(nm, d, tr); }
    var C = [];
    C.push(clip('Idle_Loop', 2.4, [qtrack('cbArmA', [[0, aA[0], 0, aA[2]], [1.2, .06, 0, aA[2] - .04], [2.4, aA[0], 0, aA[2]]]), qtrack('cbArmB', [[0, 0, 0, aB[2]], [1.2, .06, 0, aB[2] + .04], [2.4, 0, 0, aB[2]]]), qtrack('Head', [[0, hz, 0, 0], [1.2, hz - .05, .08, 0], [2.4, hz, 0, 0]]), qtrack('cbUp', [[0, mean ? .06 : 0, 0, 0], [1.2, (mean ? .06 : 0) + .02, 0, 0], [2.4, mean ? .06 : 0, 0, 0]])]));
    C.push(clip('Idle_FoldArms_Loop', 2.6, [qtrack('cbArmA', [[0, .18, 0, -.42], [1.3, .2, 0, -.46], [2.6, .18, 0, -.42]]), qtrack('cbArmB', [[0, .18, 0, .42], [1.3, .2, 0, .46], [2.6, .18, 0, .42]]), qtrack('Head', [[0, mean ? .18 : hz, mean ? -.12 : .05, 0], [1.3, mean ? .2 : hz - .04, mean ? -.08 : .12, 0], [2.6, mean ? .18 : hz, mean ? -.12 : .05, 0]]), qtrack('cbUp', [[0, mean ? .08 : -.03, 0, 0], [2.6, mean ? .08 : -.03, 0, 0]])]));
    C.push(clip('Idle_Talking_Loop', 1.8, [qtrack('cbArmA', [[0, .05, 0, -.35], [1.8, .05, 0, -.35]]), qtrack('cbArmB', [[0, -.6, 0, .25], [.45, -1.05, 0, .45], [.9, -.75, 0, .2], [1.35, -1.1, 0, .4], [1.8, -.6, 0, .25]]), qtrack('Head', [[0, hz, .1, 0], [.9, hz - .06, -.05, .04], [1.8, hz, .1, 0]])]));
    C.push(clip('OverhandThrow', 1.2, [qtrack('cbArmB', [[0, 0, 0, .12], [.38, 2.5, 0, .35], [.5, 1.2, 0, .1], [.62, -1.55, 0, -.1], [.85, -1.1, 0, .05], [1.2, -.2, 0, .12]]), qtrack('cbArmA', [[0, 0, 0, -.12], [.38, -.9, 0, -.5], [.62, .5, 0, -.3], [1.2, 0, 0, -.12]]),
      qtrack('cbUp', [[0, 0, 0, 0], [.38, -.12, .45, 0], [.62, .2, -.4, 0], [1.2, 0, 0, 0]]), qtrack('cbLegA', [[0, 0, 0, 0], [.38, .25, 0, 0], [.62, -.35, 0, 0], [1.2, 0, 0, 0]]), qtrack('cbLegB', [[0, 0, 0, 0], [.38, -.3, 0, 0], [.62, .3, 0, 0], [1.2, 0, 0, 0]]), qtrack('Head', [[0, hz, 0, 0], [.38, hz, -.3, 0], [.62, hz + .1, .3, 0], [1.2, hz, 0, 0]])]));
    C.push(clip('Jog_Fwd_Loop', .62, [qtrack('cbLegA', [[0, .75, 0, 0], [.31, -.75, 0, 0], [.62, .75, 0, 0]]), qtrack('cbLegB', [[0, -.75, 0, 0], [.31, .75, 0, 0], [.62, -.75, 0, 0]]), qtrack('cbArmA', [[0, -.85, 0, -.15], [.31, .85, 0, -.15], [.62, -.85, 0, -.15]]), qtrack('cbArmB', [[0, .85, 0, .15], [.31, -.85, 0, .15], [.62, .85, 0, .15]]), qtrack('cbUp', [[0, .15, 0, 0], [.62, .15, 0, 0]])]));
    var mix = new T.AnimationMixer(ch), A = {}; C.forEach(function (c) { A[c.name] = mix.clipAction(c); });
    g.traverse(function (q) { if (q.isMesh) q.castShadow = true; });
    return { g: g, o: ch, mix: mix, A: A, L: L, cb: 1 }; }
  function trainerBody(name) { var L0 = ART.LOOK[name]; if (L0 && CBT && R3) { try { return tallChibi(name, L0); } catch (e) { console.warn('chibi dresseur', e); } }
    var L = ART.LOOK[name]; if (!L || !qsReady(name)) return null; var kid = /^kid/.test(name) || L.kid, r = trainerRec(L, kid, name), m = QS.mon(r.R, r.sex); if (!m) return null; m.L = L;
    if (kid) m.g.scale.multiplyScalar(.72);
    // TÊTE : le visage du chibi (traits lisibles, on reconnaît le perso) en plus petit, posé sur le vrai corps ; la tête d'origine est repliée (cachée)
    var hb0 = handBone(m, 'Head'), ft = handBone(m, 'foot_l'), done = false;
    if ((CHEAD || kid) && hb0 && ft) try { m.g.updateMatrixWorld(true);
      var gq = m.g.getWorldQuaternion(new T.Quaternion()), bq = hb0.getWorldQuaternion(new T.Quaternion()), bp = hb0.getWorldPosition(new T.Vector3()), fp = ft.getWorldPosition(new T.Vector3());
      var up = new T.Vector3(0, 1, 0).applyQuaternion(gq), fw = new T.Vector3(0, 0, 1).applyQuaternion(gq), u = bp.clone().sub(fp).dot(up) / 1.6;
      var ch = chibi(L), hd = ch.userData.rig.head; hd.parent.remove(hd); hd.rotation.set(0, 0, 0);
      hb0.scale.setScalar(.002); m.g.updateMatrixWorld(true); var bs = hb0.getWorldScale(new T.Vector3()).x || 1;
      var HS = (kid ? .78 : .5) * u, wp = bp.clone().addScaledVector(up, .115 * u).addScaledVector(fw, .02 * u);
      hb0.add(hd); hd.quaternion.copy(bq.clone().invert().multiply(gq)); hd.position.copy(hb0.worldToLocal(wp)); hd.scale.set(HS / bs, HS * 1.06 / bs, HS * .96 / bs);
      hd.traverse(function (q) { if (q.isMesh) q.castShadow = true; }); m.chead = ch.userData.rig; done = true; } catch (e) { console.warn('tête', e); }
    if (!done) m.o.traverse(function (q) { if (q.isBone && q.name === 'Head') { q.scale.setScalar(kid ? 1.36 : 1.22); if (r.R.hshape) q.scale.multiply(new T.Vector3().fromArray(r.R.hshape)); } });
    if (r.R.old && !kid) m.g.scale.multiplyScalar(.95);
    if (L.pack) { var sp = handBone(m, 'spine_03'); if (sp) { var ws = sp.getWorldScale(new T.Vector3()).x || 1, pk = new T.Group(); pk.scale.setScalar(1 / ws); sp.add(pk); var PM = new T.MeshStandardMaterial({ color: new T.Color(hx(L.pack)), roughness: .7 }), PD = new T.MeshStandardMaterial({ color: new T.Color(hx(L.pack)).offsetHSL(0, 0, -.15), roughness: .8 });
      var bag = rbox(pk, .3, .36, .16, PM, 0, 0, 0, .06); bag.position.set(0, .02, -.2); var pocket = rbox(pk, .22, .14, .06, PD, 0, -.08, -.29, .03);
      [-1, 1].forEach(function (sd) { var st = new T.Mesh(new T.TorusGeometry(.13, .016, 6, 16, Math.PI), PD); st.rotation.set(0, Math.PI / 2, 0); st.position.set(sd * .09, .06, -.08); pk.add(st); });
      pk.rotation.x = 0; } }
    return m; }
  function ballOn(hb, r) { hb.updateMatrixWorld(true); var ws = hb.getWorldScale(new T.Vector3()), bl = ball3d(r); bl.scale.set(r / (ws.x || 1), r / (ws.y || 1), r / (ws.z || 1)); var cbm = hb.userData && hb.userData.cb; bl.position.set(0, (cbm ? -.06 : .1) / (ws.y || 1), .02 / (ws.z || 1)); hb.add(bl); return bl; }
  function freeze(m, clip, t) { var a = m.A[clip] || m.A.Idle_Loop; if (!a) return; Object.keys(m.A).forEach(function (k) { m.A[k].stop(); }); a.reset(); a.play(); a.setEffectiveWeight(1); a.paused = false; m.mix.update(0); m.mix.setTime ? m.mix.setTime(t) : m.mix.update(t); a.paused = true; m.o.updateMatrixWorld(true); }
  function handBone(m, n) { var b = null; m.o.traverse(function (q) { if ((q.isBone || (q.userData && q.userData.cb)) && q.name === n) b = q; }); return b; }
  // transforme un rendu 3D en DESSIN 2D (style anime) : aplats de couleur en 3 tons, couleurs vives, traits d'encre à l'intérieur
  function toon2D(d, w, h) { var n = w * h, Lm = new Float32Array(n);
    for (var i = 0; i < n; i++) { var p = i * 4; if (d[p + 3] < 8) { Lm[i] = -1; continue; } var r = d[p] / 255, g = d[p + 1] / 255, b = d[p + 2] / 255, l = r * .3 + g * .59 + b * .11; Lm[i] = l;
      var t = l < .2 ? .2 : l < .45 ? .4 : l < .72 ? .64 : .85, k = l > .01 ? t / l : 1, mx = Math.max(r, g, b) || 1; k = Math.min(k, 1 / mx);
      var sr = l + (r - l) * 1.28, sg = l + (g - l) * 1.28, sb = l + (b - l) * 1.28; d[p] = Math.max(0, Math.min(255, sr * k * 255)); d[p + 1] = Math.max(0, Math.min(255, sg * k * 255)); d[p + 2] = Math.max(0, Math.min(255, sb * k * 255)); }
    // traits d'encre là où la couleur change fort
    var ink = new Uint8Array(n); for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) { var i2 = y * w + x; if (Lm[i2] < 0) continue; var a = Lm[i2 - 1], b2 = Lm[i2 + 1], c = Lm[i2 - w], e = Lm[i2 + w]; if (a < 0 || b2 < 0 || c < 0 || e < 0) continue; var gx = b2 - a, gy = e - c; if (gx * gx + gy * gy > .045) ink[i2] = 1; }
    for (var j = 0; j < n; j++) if (ink[j]) { var q = j * 4; d[q] = d[q] * .25 + 18 * .75; d[q + 1] = d[q + 1] * .25 + 8 * .75; d[q + 2] = d[q + 2] * .25 + 24 * .75; } }

  // PORTRAIT EN BUSTE (tête + épaules) rendu en 3D, bien éclairé de face : pour l'écran VS sur la carte
  var BUST = {};
  function bustArt(name, side) { var key = name + '|' + side; if (BUST[key]) return BUST[key]; var m = trainerBody(name); if (!m || !R3) return null; var w = 512, h = 512;
    var rt2 = new T.WebGLRenderTarget(w, h), sc = new T.Scene(), c3 = new T.PerspectiveCamera(22, 1, .05, 50);
    sc.add(new T.HemisphereLight(0xfff8f0, 0x806a90, 1.25)); var dl = new T.DirectionalLight(0xfff2e4, 1.7); dl.position.set(side === 'L' ? -1.5 : 1.5, 2.2, 4); sc.add(dl);
    var fl = new T.DirectionalLight(0xffeedd, .7); fl.position.set(0, .5, 5); sc.add(fl); var rl = new T.DirectionalLight(side === 'L' ? 0x8ad0ff : 0xffb070, 1.4); rl.position.set(side === 'L' ? 3 : -3, 2, -3); sc.add(rl);
    sc.add(m.g); m.g.rotation.y = side === 'L' ? .42 : -.42; freeze(m, 'Idle_Loop', .6); m.g.updateMatrixWorld(true);
    var hb = handBone(m, 'Head'), hp = new T.Vector3(0, 1.7, 0); if (hb) hb.getWorldPosition(hp);
    c3.position.set(hp.x + (side === 'L' ? .25 : -.25), hp.y + .06, hp.z + 2.1); c3.lookAt(hp.x, hp.y - .06, hp.z);
    var oc = R3.getClearColor(new T.Color()), oa = R3.getClearAlpha(); R3.setClearColor(0x000000, 0); R3.setRenderTarget(rt2); R3.clear(); R3.render(sc, c3); R3.setRenderTarget(null); R3.setClearColor(oc, oa);
    var px = new Uint8Array(w * h * 4); R3.readRenderTargetPixels(rt2, 0, 0, w, h, px); rt2.dispose(); sc.remove(m.g);
    var cv = ART.cv(w, h), x = cv.getContext('2d'), id = x.createImageData(w, h);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var s0 = ((h - 1 - yy) * w + xx) * 4, d0 = (yy * w + xx) * 4; for (var k = 0; k < 4; k++) id.data[d0 + k] = px[s0 + k]; }
    for (var i = 0; i < id.data.length; i += 4) for (var k2 = 0; k2 < 3; k2++) { var v = id.data[i + k2] / 255; v = v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055; id.data[i + k2] = Math.round(255 * Math.min(1, v * 1.04)); }
    x.putImageData(id, 0, 0); var o = ART.cv(w, h), ox = o.getContext('2d'); for (var a = 0; a < 16; a++) { var an = a / 16 * 6.283; ox.drawImage(cv, Math.cos(an) * 5, Math.sin(an) * 5); } ox.globalCompositeOperation = 'source-in'; ox.fillStyle = '#ffffff'; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = 'source-over';
    var o2 = ART.cv(w, h), o2x = o2.getContext('2d'); for (var b = 0; b < 16; b++) { var bn = b / 16 * 6.283; o2x.drawImage(cv, Math.cos(bn) * 9, Math.sin(bn) * 9); } o2x.globalCompositeOperation = 'source-in'; o2x.fillStyle = '#140820'; o2x.fillRect(0, 0, w, h); o2x.globalCompositeOperation = 'source-over'; o2x.drawImage(o, 0, 0); o2x.drawImage(cv, 0, 0);
    return (BUST[key] = o2); }
  function artFromBody(name, view, rim) { var m = trainerBody(name); if (!m) return null; var L = m.L, w = 640, h = 1008;
    var rt2 = new T.WebGLRenderTarget(w, h), sc = new T.Scene(), c3 = new T.PerspectiveCamera(18, w / h, .1, 80);
    var CBk = m.cb ? .62 : .72; sc.add(new T.HemisphereLight(0xfff8f0, 0x705a80, 1.35 * CBk)); var dl = new T.DirectionalLight(0xfff0e0, 1.9 * CBk); dl.position.set(view === 'back' ? -2 : 2.4, 3.5, 5); sc.add(dl);
    var fl = new T.DirectionalLight(0xffe8e0, .9 * CBk); fl.position.set(-1.5, 1.2, 6); sc.add(fl);
    if (L.mean) { dl.intensity = 1.1; var ul = new T.DirectionalLight(0xff3050, 1.3); ul.position.set(.5, -2.5, 4); sc.add(ul); rim = 0xff2040; }
    var rl = new T.DirectionalLight(new T.Color(rim || 0x9ad0ff), L.mean ? 2.4 : 1.6); rl.position.set(view === 'back' ? 3.5 : -3.5, 2.5, -4); sc.add(rl); var rl2 = new T.DirectionalLight(0xffc0e8, .9); rl2.position.set(3.5, 1, -3); sc.add(rl2);
    sc.add(m.g); var pz = (name.length * 7 + name.charCodeAt(0)) % 3;
    if (view === 'back') { m.g.rotation.y = Math.PI + .55; freeze(m, 'OverhandThrow', .22); var hb = handBone(m, 'hand_r'); if (hb) ballOn(hb, .11); }
    else { m.g.rotation.y = -.38;
      if (L.mean || L.boss || L.hatK === 'crown' || pz === 0) { freeze(m, 'Idle_FoldArms_Loop', 1.2); if (L.mean) { m.o.traverse(function (b) { if (b.isBone && b.name === 'Head') b.rotateX(.22); }); m.g.rotation.y = -.15; } }
      else if (pz === 1) { freeze(m, 'Idle_Talking_Loop', 1.6); var hb2 = handBone(m, 'hand_r'); if (hb2) ballOn(hb2, .11); }
      else freeze(m, 'Idle_Talking_Loop', .4); }
    m.g.updateMatrixWorld(true); var bx = new T.Box3().setFromObject(m.o); if (!isFinite(bx.min.y) || bx.max.y - bx.min.y > 3) { bx.min.set(-.5, 0, -.5); bx.max.set(.5, 1.95, .5); }
    var cy = (bx.min.y + bx.max.y) / 2, hh = bx.max.y - bx.min.y, cx = (bx.min.x + bx.max.x) / 2, dist = hh / 2 / Math.tan(9 * Math.PI / 180) * 1.08; c3.position.set(cx, cy + hh * .05, dist); c3.lookAt(cx, cy, 0);
    var oc = R3.getClearColor(new T.Color()), oa = R3.getClearAlpha(); R3.setClearColor(0x000000, 0); R3.setRenderTarget(rt2); R3.clear(); R3.render(sc, c3); R3.setRenderTarget(null); R3.setClearColor(oc, oa);
    var px = new Uint8Array(w * h * 4); R3.readRenderTargetPixels(rt2, 0, 0, w, h, px); rt2.dispose();
    var cv = ART.cv(w, h), x = cv.getContext('2d'), id = x.createImageData(w, h);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var s0 = ((h - 1 - yy) * w + xx) * 4, d0 = (yy * w + xx) * 4; for (var k = 0; k < 4; k++) id.data[d0 + k] = px[s0 + k]; }
    for (var i = 0; i < id.data.length; i += 4) for (var k2 = 0; k2 < 3; k2++) { var v = id.data[i + k2] / 255; v = v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055; id.data[i + k2] = Math.round(255 * Math.min(1, v)); }
    var orig = new Uint8ClampedArray(id.data); toon2D(id.data, w, h); for (var ii = 0; ii < id.data.length; ii += 4) for (var kk = 0; kk < 3; kk++) id.data[ii + kk] = id.data[ii + kk] * .5 + orig[ii + kk] * .5; x.putImageData(id, 0, 0);
    var o = ART.cv(w, h), ox = o.getContext('2d'); for (var a = 0; a < 16; a++) { var an = a / 16 * 6.283; ox.drawImage(cv, Math.cos(an) * 4.5, Math.sin(an) * 4.5); } ox.globalCompositeOperation = 'source-in'; ox.fillStyle = '#120818'; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = 'source-over'; ox.drawImage(cv, 0, 0);
    // éclat de lumière (style illustration) : léger voile clair en haut, ombre colorée en bas
    ox.globalCompositeOperation = 'source-atop'; var gd = ox.createLinearGradient(0, 0, 0, h); gd.addColorStop(0, 'rgba(255,250,235,0)'); gd.addColorStop(.5, 'rgba(255,255,255,0)'); gd.addColorStop(1, L.mean ? 'rgba(140,10,40,.18)' : 'rgba(70,20,110,.08)'); if (L.mean) gd.addColorStop(0, 'rgba(20,0,30,.28)'); ox.fillStyle = gd; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = 'source-over';
    sc.remove(m.g); return o; }
  var ARTC = {};
  function trainerArt(name, view, rim) { view = view || 'front'; var key = name + '|' + view; if (ARTC[key]) return ARTC[key]; var L = ART.LOOK[name]; if (!L || !R3) return ART.portrait(name);
    try { var q = artFromBody(name, view, rim); if (q) return (ARTC[key] = q); } catch (e) { console.warn(e); }
    if (ARTC[key + '~']) return ARTC[key + '~'];
    var w = 384, h = 640, rt2 = new T.WebGLRenderTarget(w, h, { samples: 0 }), sc = new T.Scene(), c3 = new T.PerspectiveCamera(16, w / h, .1, 80);
    sc.add(new T.HemisphereLight(0xffffff, 0x6a6080, .75)); var dl = new T.DirectionalLight(0xfff4e8, 1.05); dl.position.set(view === 'back' ? -2 : 2.5, 5, 6); sc.add(dl);
    var rl = new T.DirectionalLight(new T.Color(rim || 0x9ad0ff), .9); rl.position.set(view === 'back' ? 3 : -4, 2, -4); sc.add(rl);
    var ch = chibi(L), rg = ch.userData.rig, body = rg.body, U = new T.Group(); sc.add(ch);
    // proportions : jambes longues, torse et bras plus longs, tête plus petite
    var kids = body.children.slice(); kids.forEach(function (o) { if (rg.legs.indexOf(o) < 0) { body.remove(o); U.add(o); } }); body.add(U);
    var LS = 2.15, TS = 1.3, HIP = .34; rg.legs.forEach(function (lg) { lg.scale.set(.8, LS, .8); });
    U.scale.y = TS; U.position.y = HIP * (1 - TS);
    rg.head.scale.set(.6, .6 / TS, .6); rg.head.position.y = (.66 * TS + .15 - U.position.y) / TS; rg.head.rotation.x = -.08;
    rg.arms.forEach(function (a) { a.scale.set(.82, 1.18, .82); }); var nk = new T.Mesh(G('aneck', function () { return new T.CylinderGeometry(.055, .065, .16, 12); }), toon(L.skin)); nk.position.y = (.66 * TS + .05 - U.position.y) / TS; nk.scale.y = 1 / TS; U.add(nk);
    var fat = L.belly ? 1.15 : 1; if (L.fem) U.scale.x = .9 * fat; else U.scale.x = fat;
    // pose : un bras qui pointe / lance une Monstro-Ball, l'autre sur la hanche ; le perso de dos regarde le terrain
    var pz = (name.length * 7) % 3;
    if (view === 'back') { ch.rotation.y = Math.PI + .5; rg.arms[1].rotation.set(-1.0, 0, .5); rg.arms[0].rotation.set(.2, 0, -.35); rg.head.rotation.y = .25; var bb = ball3d(.11); bb.position.set(0, -.3, .02); rg.arms[1].add(bb); }
    else { ch.rotation.y = -.42 + (pz - 1) * .12;
      if (pz === 0) { rg.arms[1].rotation.set(-.7, 0, 1.15); rg.arms[0].rotation.set(.25, 0, -.42); }
      else if (pz === 1) { rg.arms[1].rotation.set(-.2, 0, 2.5); rg.arms[0].rotation.set(.1, 0, -.3); var b2 = ball3d(.12); b2.position.set(0, -.33, .03); rg.arms[1].add(b2); }
      else { rg.arms[0].rotation.set(.2, 0, -.5); rg.arms[1].rotation.set(.2, 0, .5); }
      rg.legs[0].rotation.set(.05, 0, -.07); rg.legs[1].rotation.set(-.05, 0, .1); rg.head.rotation.y = .18; }
    if (rg.face && rg.open) { rg.face.map = rg.open; }
    ch.updateMatrixWorld(true); var bx = new T.Box3().setFromObject(ch), cy = (bx.min.y + bx.max.y) / 2, hh = bx.max.y - bx.min.y;
    var dist = hh / 2 / Math.tan(8 * Math.PI / 180) * 1.12; c3.position.set(0, cy + hh * .04, dist); c3.lookAt(0, cy, 0);
    var oc = R3.getClearColor(new T.Color()), oa = R3.getClearAlpha(); R3.setClearColor(0x000000, 0); R3.setRenderTarget(rt2); R3.clear(); R3.render(sc, c3); R3.setRenderTarget(null); R3.setClearColor(oc, oa);
    var px = new Uint8Array(w * h * 4); R3.readRenderTargetPixels(rt2, 0, 0, w, h, px); rt2.dispose();
    var cv = ART.cv(w, h), x = cv.getContext('2d'), id = x.createImageData(w, h);
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var s0 = ((h - 1 - yy) * w + xx) * 4, d0 = (yy * w + xx) * 4; for (var k = 0; k < 4; k++) id.data[d0 + k] = px[s0 + k]; }
    for (var i = 0; i < id.data.length; i += 4) { var a0 = id.data[i + 3]; for (var k2 = 0; k2 < 3; k2++) { var v = id.data[i + k2] / 255; v = v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055; id.data[i + k2] = Math.round(255 * Math.min(1, v * 1.04)); } }
    x.putImageData(id, 0, 0);
    // encrage : contour épais autour de la silhouette (comme un dessin)
    var o = ART.cv(w, h), ox = o.getContext('2d'); for (var a = 0; a < 16; a++) { var an = a / 16 * 6.283; ox.drawImage(cv, Math.cos(an) * 4, Math.sin(an) * 4); } ox.globalCompositeOperation = 'source-in'; ox.fillStyle = '#140a1c'; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = 'source-over'; ox.drawImage(cv, 0, 0);
    // petit ombrage dégradé en bas (style artwork)
    ox.globalCompositeOperation = 'source-atop'; var gd = ox.createLinearGradient(0, h * .55, 0, h); gd.addColorStop(0, 'rgba(60,20,90,0)'); gd.addColorStop(1, 'rgba(60,20,90,.28)'); ox.fillStyle = gd; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = 'source-over';
    sc.traverse(function (q) { if (q.geometry && !q.geometry.parameters) { } });
    return (ARTC[key + '~'] = o); }
  // VRAIS DRESSEURS 3D dans la scène de combat : l'adversaire debout derrière son terrain (bras croisés / il parle), il lance sa Monstro-Ball ;
  // toi de dos au premier plan au début du combat, tu lances la tienne
  // ---- dresseurs 3D en combat : lancer de Monstro-Ball façon jeux récents (bras qui accompagne, balle qui tourne en cloche, traînée, ouverture en lumière) ----
  var TRC = {};   // modèles gardés en mémoire (plus de gros ralentissement à chaque combat)
  function tr3Clear(k) { var m = B[k]; if (!m) return; battle.remove(m.g); m.mix.stopAllAction(); m.busy = false; B[k] = null; }
  function tr3Play(m, clip, once, fade) { var a = m.A[clip]; if (!a) return 0; fade = fade == null ? .25 : fade; Object.keys(m.A).forEach(function (q) { if (m.A[q] !== a && m.A[q].isRunning()) m.A[q].fadeOut(fade); }); a.reset(); a.enabled = true; a.paused = false; a.setEffectiveWeight(1); a.setEffectiveTimeScale(1); if (once) { a.setLoop(T.LoopOnce); a.clampWhenFinished = true; } else a.setLoop(T.LoopRepeat); a.fadeIn(fade); a.play(); return a.getClip().duration; }
  // moment où la main part vers l'avant le plus vite = moment où la balle quitte la main
  function relTime(m) { if (m.relT != null) return m.relT; var a = m.A.OverhandThrow; if (!a || !m.hand) return (m.relT = .5); var d = a.getClip().duration, best = 0, bt = d * .45, prev = null, v = new T.Vector3();
    Object.keys(m.A).forEach(function (q) { m.A[q].stop(); }); a.reset(); a.play(); a.paused = true;
    for (var i = 0; i <= 30; i++) { a.time = d * i / 30; m.mix.update(0); m.o.updateMatrixWorld(true); m.hand.getWorldPosition(v); if (prev && i / 30 > .2 && i / 30 < .85) { var sp = v.distanceTo(prev); if (sp > best) { best = sp; bt = d * i / 30; } } prev = v.clone(); }
    a.stop(); return (m.relT = bt); }
  function tr3(look, side) {
    var m = TRC[look] && !TRC[look].busy ? TRC[look] : null;
    if (!m) { m = trainerBody(look); if (!m) return null; m.s0 = m.g.scale.x; m.g.traverse(function (q) { if (q.isMesh) q.castShadow = true; });
      var hb = handBone(m, 'hand_r'); if (hb) { var bl = ballOn(hb, .11); bl.visible = false; m.ball = bl; m.hand = hb; }
      relTime(m); TRC[look] = m; }
    m.busy = true; m.side = side; m.g.scale.setScalar(m.s0 * (side === 'foe' ? 1.25 : 1.12)); battle.add(m.g);
    if (side === 'foe') { m.g.position.set(5.0, .18, -5.2); m.g.rotation.y = -.45; m.g.scale.setScalar(m.s0 * 1.55); }
    else { m.g.position.set(-1.25, 0, 4.5); m.g.rotation.y = -2.96; }   // toi : de dos, juste derrière ton terrain, face à l'adversaire (comme dans les jeux de monstres de poche)   // toi : grand, au premier plan à gauche, vu de dos de trois quarts
    if (m.ball) m.ball.visible = false; m.mix.stopAllAction();
    tr3Play(m, side === 'foe' ? (m.L && m.L.mean ? 'Idle_FoldArms_Loop' : ((look.length % 2) ? 'Idle_FoldArms_Loop' : 'Idle_Talking_Loop')) : 'Idle_Loop', false, 0); return m; }
  var _tc = new T.Vector3();
  function tr3Throw(m, to) { if (!m) return Promise.resolve(); if (m.ball) m.ball.visible = true; var d = tr3Play(m, 'OverhandThrow', true, .18) || 1.2, rel = Math.min(d * .8, relTime(m));
    // petit élan : le corps se tourne vers la cible pendant la prise d'élan
    var r0 = m.g.rotation.y, aim = Math.atan2(to.x - m.g.position.x, to.z - m.g.position.z), dr = Math.atan2(Math.sin(aim - r0), Math.cos(aim - r0)) * .35;
    return tw(rel, function (k) { var e = k * k * (3 - 2 * k); m.g.rotation.y = r0 + dr * e; }).then(function () {
      if (m.ball) m.ball.visible = false; var p0 = m.hand ? m.hand.getWorldPosition(new T.Vector3()) : m.g.position.clone().add(new T.Vector3(0, 1.6, 0)), bl = ball3d(.17); battle.add(bl); bl.position.copy(p0); SND.ball && SND.ball();
      var dist = p0.distanceTo(to), hgt = 1.2 + dist * .16, dur = .5 + dist * .022, c = new T.Vector3((p0.x + to.x) / 2, Math.max(p0.y, to.y) + hgt, (p0.z + to.z) / 2), last = 0;
      return tw(dur, function (k) { var t = 1 - Math.pow(1 - k, 1.6), u = 1 - t;   // part vite, ralentit en arrivant
          bl.position.set(u * u * p0.x + 2 * u * t * c.x + t * t * to.x, u * u * p0.y + 2 * u * t * c.y + t * t * to.y, u * u * p0.z + 2 * u * t * c.z + t * t * to.z);
          bl.rotation.x -= .55 * (1 - k * .5); bl.rotation.y += .08; var sc = 1 + Math.sin(k * Math.PI) * .25; bl.scale.setScalar(.17 * sc);
          if (k - last > .05) { last = k; emit(bl.position.x, bl.position.y, bl.position.z, 0xbfe6ff, 3, .3, .35, 0, .05); } })
        .then(function () { // la balle s'arrête en l'air, s'ouvre, éclair de lumière
          var top = bl.children[0]; return tw(.16, function (k) { bl.position.y = to.y + Math.sin(k * Math.PI) * .12; bl.rotation.x *= .7; if (top) top.rotation.x = -k * 1.2; }); })
        .then(function () { var fl = new T.Mesh(G('flashS', function () { return new T.SphereGeometry(1, 20, 12); }), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthWrite: false, blending: T.AdditiveBlending })); fl.position.copy(to); battle.add(fl);
          emit(to.x, to.y, to.z, 0xffffff, 50, 3.2, .55, 0, 1); emit(to.x, to.y, to.z, 0x8fd0ff, 30, 2.2, .7, 0, 1); ring(to.x, to.y, to.z, 0xffffff, 2.8);
          return tw(.28, function (k) { fl.scale.setScalar(.2 + k * 1.6); fl.material.opacity = .95 * (1 - k); bl.scale.setScalar(.17 * (1 - k)); }).then(function () { battle.remove(fl); battle.remove(bl); }); }); }); }
  function tr3Leave(m, k) { if (!m) return Promise.resolve(); var x0 = m.g.position.x, z0 = m.g.position.z, dir = m.side === 'foe' ? 1 : -1, r0 = m.g.rotation.y, r1 = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    tr3Play(m, 'Jog_Fwd_Loop', false, .3);
    return tw(.8, function (q) { var e = Math.min(1, q * 3); m.g.rotation.y = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * e; m.g.position.x = x0 + dir * q * q * 6; }).then(function () { m.busy = false; tr3Clear(k); }); }
  function playerThrow() { tr3Clear('pl3'); var m = null; try { m = tr3('hero', 'me'); } catch (e) { console.warn(e); } if (!m) return Promise.resolve(); B.pl3 = m;
    var to = new T.Vector3(-2.3, 1.2, .9); return tw(.35, function () { }).then(function () { return tr3Throw(m, to); }).then(function () { tr3Play(m, 'Idle_Loop', false, .35); tw(.5, function () { }).then(function () { if (B.pl3 === m) plSlide(m); }); }); }
  // comme dans les jeux de l'époque : après le lancer, le dresseur reste de dos et glisse hors de l'écran (il ne part pas en courant)
  function plSlide(m) { var x0 = m.g.position.x, z0 = m.g.position.z, r0 = m.g.rotation.y, r1 = -Math.PI / 2 - .25; tr3Play(m, m.A.Sprint_Loop ? 'Sprint_Loop' : 'Jog_Fwd_Loop', false, .2);
    return tw(1.1, function (q) { var e = Math.min(1, q * 4); m.g.rotation.y = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * e; var k = Math.max(0, q - .12); m.g.position.x = x0 - k * 7.5; m.g.position.z = z0 + k * 1.6; }).then(function () { m.busy = false; tr3Clear('pl3'); }); }
  // attend que les vrais persos (stylés) soient prêts, au plus maxMs : plus jamais la version chibi de secours au VS ni en combat
  function trainerWait(looks, maxMs) { var t0 = Date.now(); looks = (looks || []).filter(function (l) { return l && ART.LOOK[l]; });
    return new Promise(function (res) { (function chk() { var ok = true; try { looks.forEach(function (l) { if (!qsReady(l)) ok = false; }); } catch (e) { ok = true; } if (ok || Date.now() - t0 > (maxMs || 9000)) res(ok); else setTimeout(chk, 120); })(); }); }
  function trainerPreload(looks) { try { (looks || []).forEach(function (l) { if (l && ART.LOOK[l]) qsReady(l); }); } catch (e) { } }
  function setTrainer(look, look2) { tr3Clear('tr3'); tr3Clear('tr3b'); if (!look) { B.trainer.visible = false; return; } var m3 = null, m4 = null; try { m3 = tr3(look, 'foe'); if (look2) m4 = tr3(look2, 'foe'); } catch (e) { console.warn(e); }
    if (m3) { B.tr3 = m3; B.trainer.visible = false; if (m4) { B.tr3b = m4; m3.g.position.set(2.9, .18, -6.6); m3.g.rotation.y = -.15; m4.g.position.set(5.3, .18, -6.1); m4.g.rotation.y = -.55; } return; } B.trainer.material.map = tex(trainerArt(look), false); B.trainer.material.needsUpdate = true; B.trainer.scale.set(1, 1, 1); B.trainer.geometry.dispose(); B.trainer.geometry = new T.PlaneGeometry(1.75, 2.92); B.trainer.position.set(3.1, 1.6, -4.6); B.trainer.visible = true; }
  // ---------------------------------------------------------------- SOIN AU CENTRE (machine animée)
  function healScreen(party, k, t) { var H = window.HEALM; if (!H) return; var c = H.cv.getContext('2d'), W = 256; c.fillStyle = '#0c1a24'; c.fillRect(0, 0, W, W);
    c.strokeStyle = 'rgba(96,255,176,.18)'; for (var y = 0; y < W; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    if (!party) { c.fillStyle = '#60ffb0'; c.font = 'bold 30px monospace'; c.textAlign = 'center'; c.fillText('PRÊT', W / 2, W / 2 + 10); H.tx.needsUpdate = true; return; }
    c.fillStyle = '#ff8ad0'; c.font = 'bold 26px monospace'; c.textAlign = 'center'; c.fillText(k >= 1 ? 'TERMINÉ !' : 'SOIN…', W / 2, 30);
    party.forEach(function (m, i) { var x = 8 + (i % 3) * 82, y = 44 + (i / 3 | 0) * 104, im = m._hpic; if (im) try { c.drawImage(im, x + 6, y, 68, 68); } catch (e) { }
      var hp0 = m._hp0 / m.s[0], hp = hp0 + (1 - hp0) * Math.min(1, k * 1.2); c.fillStyle = '#203040'; c.fillRect(x + 4, y + 74, 72, 10); c.fillStyle = hp > .5 ? '#60ff90' : hp > .2 ? '#ffd040' : '#ff5050'; c.fillRect(x + 4, y + 74, 72 * hp, 10); });
    if (k < 1) { var sy = (t * 160) % W; c.fillStyle = 'rgba(96,255,176,.25)'; c.fillRect(0, sy, W, 6); }
    H.tx.needsUpdate = true; }
  function healAnim(party) { var H = window.HEALM; if (!H || !H.g || !H.g.parent) return Promise.resolve(false);
    HFOC = { k: 0, on: true }; party = party.slice(0, 6); party.forEach(function (m) { m._hp0 = Math.max(0, m.hp); try { m._hpic = monPic(m.id, false, m.shiny); } catch (e) { m._hpic = null; } });
    var n = party.length, chain = waitT(.55);
    // la machine reçoit les balls une par une, avec un petit bip
    party.forEach(function (m, i) { chain = chain.then(function () { var b = H.balls[i]; b.visible = true; try { SND.healTick(i); } catch (e) { } var h = b.userData.home;
      return tw(.28, function (k) { var e = 1 - Math.pow(1 - k, 3); b.position.set(h.x, h.y + .35 * (1 - e) + Math.sin(k * Math.PI) * .06, h.z); b.scale.setScalar(.055 * (.4 + .6 * e)); b.rotation.y = k * 6; }); }); });
    return chain.then(function () { try { SND.healJingle(); } catch (e) { } var T0 = clock;
      // les balls brillent en rythme, l'écran montre les monstros et leurs PV qui remontent
      return tw(2.4, function (k) { var t = clock - T0, pulse = .5 + .5 * Math.sin(t * 14);
        H.balls.forEach(function (b, i) { if (!b.visible) return; b.children.forEach(function (o) { if (o.material && o.material.emissive) o.material.emissive.setRGB(1 * pulse * (1 - k * .3), .45 * pulse, .8 * pulse); }); b.position.y = b.userData.home.y + Math.abs(Math.sin(t * 7 + i)) * .025; });
        H.light.intensity = 1.6 * pulse * (1 - k * .5); healScreen(party, k, t); }); })
      .then(function () { healScreen(party, 1, 0); H.balls.forEach(function (b) { b.children.forEach(function (o) { if (o.material && o.material.emissive) o.material.emissive.setRGB(0, 0, 0); }); }); H.light.intensity = 0; return waitT(.5); })
      .then(function () { return tw(.25, function (k) { H.balls.forEach(function (b) { if (b.visible) b.scale.setScalar(.055 * (1 - k)); }); }); })
      .then(function () { H.balls.forEach(function (b) { b.visible = false; b.scale.setScalar(.055); }); healScreen(null, 0); party.forEach(function (m) { delete m._hp0; delete m._hpic; }); if (HFOC) HFOC.on = false; return true; }); }
  function waitT(s) { return tw(s, function () { }); }
  function tw(d, f) { return new Promise(function (res) { tweens.push({ t: 0, d: d, f: f, done: res }); }); }
  function emit(x, y, z, col, n, spd, life, grav, spread, size) {
    var c = new T.Color(col); size = size || .45; n = Math.round(n * 1.6);
    for (var i = 0; i < n; i++) { var p = B.pv[B.pi]; B.pi = (B.pi + 1) % B.pv.length; var a = R() * 6.28, b2 = R() * 3.14; var s = spd * (.4 + R() * .6); p.x = x + (R() - .5) * (spread || 0); p.y = y + (R() - .5) * (spread || 0); p.z = z; p.vx = Math.cos(a) * Math.sin(b2) * s; p.vy = Math.cos(b2) * s + (grav ? 1.5 : 0); p.vz = Math.sin(a) * Math.sin(b2) * s; p.l = life * (.6 + R() * .4); p.l0 = p.l; p.g = grav || 0; p.r = c.r; p.gg = c.g; p.b = c.b; p.s = size * (.45 + R() * 1.1) * (R() < .12 ? 2.4 : 1); }
  }
  function sideSpr(side) { return side === 'foe' ? B.foe : B.me; }
  var TYPEFX = { feu: [0xff7a20, 'up'], eau: [0x50a8ff, 'drop'], plante: [0x60e040, 'leaf'], elec: [0xffe040, 'zap'], glace: [0xb0f0ff, 'snow'], combat: [0xff5030, 'hit'], poison: [0xc050ff, 'bubble'], sol: [0xc8a060, 'dust'], vol: [0xe0e8ff, 'wind'], psy: [0xff60c0, 'ring'], insecte: [0xb0d020, 'hit'], roche: [0xb0a070, 'dust'], spectre: [0x9060ff, 'ring'], dragon: [0x8050ff, 'up'], tenebres: [0x7a40a0, 'hit'], acier: [0xd0d8f0, 'hit'], fee: [0xffa0d8, 'ring'], normal: [0xffffff, 'hit'] };
  // état d'animation de chaque monstro : décalages, écrasement, rotation, lueur (appliqués dans la boucle)
  function UA(s) { return s.userData.ua || (s.userData.ua = { ox: 0, oy: 0, oz: 0, sx: 1, sy: 1, rz: 0, ry: 0, glow: 0, glowC: 0xffffff, tint: 1, op: 1, k: 1 }); }
  function resetUA(s) { var u = UA(s); u.ox = u.oy = u.oz = u.rz = u.ry = u.glow = 0; u.sx = u.sy = u.k = u.tint = u.op = 1; }
  var rings = [];
  function ring(x, y, z, col, size) { var m = new T.Mesh(G('shock', function () { return new T.RingGeometry(.6, .78, 40); }), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.position.set(x, y, z); m.quaternion.copy(bcam.quaternion); battle.add(m); rings.push({ m: m, t: 0, s: size || 3 }); }
  // ---------- ANIMATIONS PAR ATTAQUE : familles d'effets (couleur et taille propres à chaque attaque, table MFX dans data.js) ----------
  var SPRT = {};
  function sprTex(kind) { if (SPRT[kind]) return SPRT[kind]; var c = ART.cv(128, 128), x = c.getContext('2d'); x.translate(64, 64); x.fillStyle = '#fff'; x.strokeStyle = '#fff';
    if (kind === 'heart') { x.beginPath(); x.moveTo(0, 40); x.bezierCurveTo(-70, -10, -30, -60, 0, -22); x.bezierCurveTo(30, -60, 70, -10, 0, 40); x.fill(); }
    else if (kind === 'star') { x.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? 22 : 54, a = i / 10 * 6.283 - 1.57; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); }
    else if (kind === 'leaf') { x.beginPath(); x.moveTo(-50, 0); x.quadraticCurveTo(0, -36, 50, 0); x.quadraticCurveTo(0, 36, -50, 0); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 4; x.beginPath(); x.moveTo(-44, 0); x.lineTo(44, 0); x.stroke(); }
    else if (kind === 'slash') { var g = x.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-62, 4); x.quadraticCurveTo(0, -14, 62, -4); x.quadraticCurveTo(0, 2, -62, 4); x.fill(); }
    else if (kind === 'shard') { x.beginPath(); x.moveTo(0, -56); x.lineTo(16, 0); x.lineTo(0, 56); x.lineTo(-16, 0); x.fill(); }
    else if (kind === 'note') { x.beginPath(); x.ellipse(-14, 30, 18, 13, -.4, 0, 7); x.fill(); x.fillRect(0, -40, 7, 72); x.fillRect(0, -40, 34, 12); }
    else if (kind === 'fist') { x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 5; for (var f = 0; f < 3; f++) { x.beginPath(); x.moveTo(-36 + f * 18 + 18, -38); x.lineTo(-36 + f * 18 + 18, -8); x.stroke(); } }
    else if (kind === 'skull') { x.beginPath(); x.arc(0, -8, 40, 0, 7); x.fill(); x.fillRect(-22, 20, 44, 22); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(-15, -8, 11, 0, 7); x.arc(15, -8, 11, 0, 7); x.fill(); }
    else if (kind === 'bolt') { x.beginPath(); x.moveTo(10, -60); x.lineTo(-24, 4); x.lineTo(2, 4); x.lineTo(-12, 60); x.lineTo(26, -10); x.lineTo(0, -10); x.closePath(); x.fill(); }
    else { var gr = x.createRadialGradient(0, 0, 2, 0, 0, 60); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(-64, -64, 128, 128); }
    return (SPRT[kind] = tex(c)); }
  var WAVT = null; function waveTex() { if (WAVT) return WAVT; var c = ART.cv(256, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(230,245,255,.95)'); g.addColorStop(.3, 'rgba(200,230,255,.85)'); g.addColorStop(1, 'rgba(120,180,255,.35)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.fillStyle = '#fff'; for (var i = 0; i < 26; i++) { x.beginPath(); x.arc(i * 10 + 5, 8 + Math.sin(i) * 4, 7 + (i % 3) * 2, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; for (var j = 0; j < 6; j++) { x.beginPath(); for (var k = 0; k <= 256; k += 8) x.lineTo(k, 40 + j * 15 + Math.sin(k * .05 + j) * 5); x.stroke(); } return (WAVT = tex(c)); }
  function fxSpr(kind, col, x, y, z, s) { var m = new T.Sprite(new T.SpriteMaterial({ map: sprTex(kind), color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(s || 1); battle.add(m); return m; }
  function fxGone(list) { list.forEach(function (m) { battle.remove(m); if (m.material) m.material.dispose(); }); }
  // VAGUE DE SURF en vrai 3D : une nappe d'eau qui monte, s'enroule (rouleau), écume au sommet, traînées qui défilent, gouttes et embruns, puis s'écrase sur la cible
  var SWG = null, SWM = null;
  function surfWaveGeo() { if (SWG) return SWG; var NU = 48, NV = 36, P = [], UV = [], I = [];
    // profil (avancée s, hauteur y) : eau à plat derrière → face qui monte → crête → rouleau qui retombe vers l'avant
    var prof = new T.CatmullRomCurve3([[-1.6, 0], [-.6, .05], [0, .35], [.35, 1.15], [.75, 1.85], [1.25, 2.1], [1.7, 1.85], [1.85, 1.35], [1.7, .95]].map(function (q) { return new T.Vector3(q[0], q[1], 0); }));
    for (var j = 0; j <= NV; j++) { var c = prof.getPoint(j / NV); for (var i = 0; i <= NU; i++) { var u = i / NU - .5; P.push(c.x, c.y, u * 6); UV.push(i / NU, j / NV); } }
    for (j = 0; j < NV; j++) for (i = 0; i < NU; i++) { var a0 = j * (NU + 1) + i, a1 = a0 + 1, a2 = a0 + NU + 1, a3 = a2 + 1; I.push(a0, a2, a1, a1, a2, a3); }
    var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return (SWG = g); }
  function surfWaveMat() { if (SWM) return SWM.clone(); SWM = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false,
      uniforms: { uT: { value: 0 }, uK: { value: 0 }, uA: { value: 1 }, uC: { value: new T.Color(0x2fa8ff) } },
      vertexShader: 'uniform float uT; uniform float uK; varying vec2 vU; varying vec3 vN; varying vec3 vW;\n' +
        'void main(){ vU = uv; vec3 p = position; float w = sin(p.z * 1.7 + uT * 5.0) * .08 + sin(p.z * 3.9 - uT * 7.0) * .04;\n' +
        ' float crest = smoothstep(.55, 1.0, uv.y); p.x += w * crest * 2.0 + (uK - .5) * crest * .6; p.y += w * (.4 + crest);\n' +
        ' p.y *= mix(.25, 1.0, smoothstep(0.0, .45, uK)); vN = normalize(normalMatrix * normal); vec4 wp = modelMatrix * vec4(p, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: 'uniform float uT; uniform float uA; uniform vec3 uC; varying vec2 vU; varying vec3 vN; varying vec3 vW;\n' +
        'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
        'float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }\n' +
        'void main(){ float v = vU.y, u = vU.x;\n' +
        ' vec3 deep = vec3(.0, .1, .34), face = uC * .78, light = vec3(.35, .8, 1.0);\n' +
        ' vec3 c = mix(deep, face, smoothstep(.05, .45, v)); c = mix(c, light, smoothstep(.5, .75, v) * .45);\n' +
        ' float st = n(vec2(u * 26.0, v * 7.0 - uT * 2.6)) * n(vec2(u * 9.0 + 3.0, v * 3.0 - uT * 1.4));\n' +   // traînées qui montent le long de la face
        ' c += vec3(.6, .85, 1.0) * smoothstep(.4, .75, st) * smoothstep(.15, .6, v) * .3;\n' +
        ' float fo = n(vec2(u * 40.0 - uT * .6, v * 18.0 - uT * 3.0)); float foam = smoothstep(.7, .85, v + fo * .14) ;\n' +     // écume blanche au sommet et dans le rouleau
        ' c = mix(c, vec3(.95, .98, 1.0), foam * (.45 + .4 * fo));\n' +
        ' float base = smoothstep(.0, .12, v); float bf = n(vec2(u * 30.0 + uT, v * 40.0)); c = mix(c, vec3(.92, .98, 1.0), (1.0 - base) * smoothstep(.4, .8, bf) * .7);\n' +
        ' float fr = pow(1.0 - abs(dot(normalize(vN), vec3(0, 0, 1))), 2.0); c += vec3(.35, .6, .8) * fr * .35;\n' +
        ' float edge = smoothstep(.0, .12 + n(vec2(v * 9.0, uT)) * .06, u) * smoothstep(1.0, .88 - n(vec2(v * 9.0 + 7.0, uT)) * .06, u);\n' +   // bords déchiquetés
        ' float a = uA * edge * mix(.85, 1.0, smoothstep(.05, .4, v)) * (1.0 - smoothstep(.97, 1.0, v) * .4);\n' +
        ' gl_FragColor = vec4(c, a); }' });
    return SWM.clone(); }
  function surfWave(ab, db, sz, col, side) {
    var rider = null; try { rider = sideSpr(side === 'foe' ? 'foe' : 'me'); } catch (e) { } var rb = rider && rider.userData.base, rua = rider ? UA(rider) : null, rp0 = rb ? rb.clone() : null, rr0 = rua ? [rua.ox, rua.oy, rua.oz, rua.rz] : null;
    var m = new T.Mesh(surfWaveGeo(), surfWaveMat()), L2 = [m]; m.material.uniforms.uC.value.set(col || 0x2fa8ff); battle.add(m);
    var d = new T.Vector3(db.x - ab.x, 0, db.z - ab.z), dl = d.length() || 1; d.divideScalar(dl); var ang = Math.atan2(d.z, d.x);
    var S0 = .58 * sz, gy = Math.min(ab.y, db.y) - .9;
    var foam = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0, depthWrite: false, map: waveTex() })); foam.rotation.x = -Math.PI / 2; battle.add(foam); L2.push(foam);
    var hit = false, lk = 0, mid = new T.Vector3((ab.x + db.x) / 2, gy + 1.2, (ab.z + db.z) / 2), sideV = new T.Vector3(-d.z, 0, d.x);
    if (sideV.z < 0) sideV.negate();   // la caméra de côté, du côté du joueur
    shot(mid.clone().add(sideV.clone().multiplyScalar(9 + dl * .45)).add(new T.Vector3(0, 2.2, 0)), mid, true, 8);
    return tw(1.35, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 40); var t = Math.min(1, k / .82), e = t * t * (3 - 2 * t);
        m.material.uniforms.uT.value = k * 3; m.material.uniforms.uK.value = Math.min(1, k * 1.3);
        var px = ab.x + d.x * (-1.2 + (dl + 1.0) * e), pz = ab.z + d.z * (-1.2 + (dl + 1.0) * e) + .2;
        var sc = S0 * (.75 + .55 * Math.sin(Math.min(1, k * 1.25) * Math.PI * .5));
        m.position.set(px, gy, pz); m.rotation.y = -ang; m.scale.set(sc, sc * 1.05, sc);
        m.material.uniforms.uA.value = k < .82 ? Math.min(1, k * 6) : Math.max(0, 1 - (k - .82) * 5.5);
        foam.position.set(px - d.x * .6 * sc, gy + .03, pz - d.z * .6 * sc); foam.scale.set(3.2 * sc, 6 * sc, 1); foam.rotation.z = -ang; foam.material.opacity = .22 * m.material.uniforms.uA.value;
        // embruns au sommet + gouttes qui tombent du rouleau
        var cx = px + d.x * 1.3 * sc, cz = pz + d.z * 1.3 * sc, cy = gy + 2.0 * sc * Math.min(1, .3 + k * 1.3);
        for (var q = 0; q < 3; q++) { if (R() > rate) continue; var off = (R() - .5) * 5.5 * sc; emit(cx - d.z * off, cy, cz + d.x * off, 0xe8f6ff, 1, 2.6, .45, 5, .7, .32); }
        if (R() < .7 * rate) { var off2 = (R() - .5) * 5 * sc; emit(cx + d.x * .5 * sc - d.z * off2, cy - .4 * sc, cz + d.z * .5 * sc + d.x * off2, 0xbfe8ff, 2, 1.4, .6, 9, .5, .4); }
        // le monstro SURFE sur la crête
        if (rider && rp0) { var ride = Math.min(1, k / .25) * (1 - Math.max(0, (k - .8) / .2)); var rx = px + d.x * .85 * sc, rz = pz + d.z * .85 * sc, ry = gy + 1.95 * sc * Math.min(1, .3 + k * 1.3) + .15;
          rua.ox = (rx - rp0.x) * ride; rua.oy = (ry - rp0.y) * ride; rua.oz = (rz - rp0.z) * ride; rua.rz = Math.sin(k * 9) * .12 * ride; }
        if (!hit && e > .86) { hit = true; for (var b = 0; b < 4; b++) emit(db.x + (R() - .5) * 1.6, db.y - .4, db.z + .4, 0xd8f0ff, 10, 5.5, .7, 8, 1.3, .45); ring(db.x, db.y - .8, db.z + .3, 0xbfe8ff, 5 * sz); camShake = Math.max(camShake || 0, .35); } })
      .then(function () { fxGone(L2); shotOff(false); if (rua && rr0) { rua.ox = rr0[0]; rua.oy = rr0[1]; rua.oz = rr0[2]; rua.rz = rr0[3]; } }); }
  // LANCE-FLAMMES en vrai jet de feu 3D : cône de flammes qui ondule de la gueule jusqu'à la cible, cœur jaune-blanc, braises, puis la cible prise dans un brasier
  var FS_FLAME = 'uniform float uL; void main(){ float y = vU.y; float f = fb(vec3(vU.x * 9., y * 7. - uT * 9., uT * .7)); float g = fb(vec3(vU.x * 21. + 3., y * 15. - uT * 15., uT));' +
    ' float fr = abs(dot(normalize(vN), vec3(0., 0., 1.))); float front = uL + (f - .5) * .18; float a = smoothstep(front, front - .12, y) * smoothstep(0., .05, y);' +
    ' float t = clamp(f * .8 + g * .5 + fr * .55 - y * .35, 0., 1.); vec3 c = mix(uC2 * .35, uC2, smoothstep(.15, .5, t)); c = mix(c, uC, smoothstep(.55, .82, t)); c = mix(c, vec3(1., .95, .75), smoothstep(.88, 1., t));' +
    ' a *= smoothstep(.32, .62, f * .9 + g * .45 + fr * .25) * (1. - uK); gl_FragColor = vec4(c, a); }';
  var FS_PYRE = 'void main(){ float f = fb(vec3(vU.x * 10., vU.y * 4. - uT * 5., uT)); float g = fb(vec3(vU.x * 23., vU.y * 9. - uT * 8., uT * 1.3)); float top = smoothstep(1., .25, vU.y + (f - .5) * .55);' +
    ' float t = clamp(f * .9 + g * .4 - vU.y * .6 + .25, 0., 1.); vec3 c = mix(uC2 * .5, uC2, smoothstep(.2, .5, t)); c = mix(c, uC, smoothstep(.5, .75, t)); c = mix(c, vec3(1., .96, .8), smoothstep(.86, 1., t));' +
    ' float a = top * smoothstep(0., .08, vU.y) * smoothstep(.35, .6, f * .8 + g * .5) * (1. - uK); gl_FragColor = vec4(c, a); }';
  function fireStream(ab, db, sz, col, side) {
    var at = sideSpr(side === 'foe' ? 'foe' : 'me'), ha = (at && at.userData.hh) || 1;
    var d = new T.Vector3(db.x - ab.x, 0, db.z - ab.z), dl = d.length() || 1; d.divideScalar(dl);
    var mo = new T.Vector3(ab.x + d.x * .5, ab.y + ha * .25, ab.z + d.z * .5 + .2), tg = new T.Vector3(db.x, db.y + .1, db.z + .25), len = mo.distanceTo(tg) + .8;
    var gO = G('fxflame', function () { var g = new T.CylinderGeometry(1, .22, 1, 40, 30, true); g.translate(0, .5, 0); g.rotateX(Math.PI / 2); g.userData.keep = 1; return g; });
    var hotC = 0xffd040, redC = (col & 0xff) > 0x80 ? col : 0xff3a08;
    var mO = bfxAdd(gO, bfxMat(FS_FLAME, hotC, redC), mo.x, mo.y, mo.z), mI = bfxAdd(gO, bfxMat(FS_FLAME, 0xffe080, 0xff7010), mo.x, mo.y, mo.z); mO.material.blending = T.NormalBlending; mI.material.opacity = 1;
    [mO, mI].forEach(function (m) { m.material.uniforms.uL = { value: 0 }; m.lookAt(tg); });
    var L = [mO, mI], gl0 = fxSpr('glow', 0xffa030, mo.x, mo.y, mo.z + .2, 0); L.push(gl0);
    var mid = new T.Vector3().lerpVectors(mo, tg, .5), sideV = new T.Vector3(-d.z, 0, d.x); if (sideV.z < 0) sideV.negate();
    shot(mid.clone().add(sideV.multiplyScalar(6.5 + dl * .4)).add(new T.Vector3(0, 1.6, 0)), mid, true, 9);
    var R0 = .85 * sz, hit = false, pyre = null, lk = 0, V = new T.Vector3();
    return tw(1.5, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 45), on = k < .78 ? 1 : Math.max(0, 1 - (k - .78) * 5);
        var reach = Math.min(1, k * 2.6), wob = 1 + Math.sin(k * 47) * .06 + Math.sin(k * 83) * .04;
        mO.scale.set(R0 * wob, R0 * wob * .92, len); mI.scale.set(R0 * .5 * wob, R0 * .46 * wob, len * .97);
        [mO, mI].forEach(function (m) { m.material.uniforms.uT.value = k * 1.6; m.material.uniforms.uL.value = reach * 1.06; m.material.uniforms.uK.value = 1 - on; });
        gl0.scale.setScalar(1.6 * sz * on * (1 + Math.sin(k * 60) * .15)); gl0.material.opacity = .85 * on;
        if (on > .2) for (var q = 0; q < 3; q++) { if (R() > rate) continue; var t = R() * reach; V.lerpVectors(mo, tg, t); var rr = R0 * t * .8; emit(V.x + (R() - .5) * rr, V.y + (R() - .5) * rr, V.z + (R() - .5) * rr, R() < .5 ? 0xffd060 : 0xff6a10, 1, 1.6, .55, -3, .5, .42); }
        if (!hit && reach >= 1) { hit = true; camShake = Math.max(camShake || 0, .28); bflash(.1);
          var gP = new T.CylinderGeometry(1.1, 1.35, 3.6, 40, 10, true); gP.translate(0, 1.8, 0); pyre = bfxAdd(gP, bfxMat(FS_PYRE, 0xffc030, redC), db.x, Math.max(0, db.y - 1.15), db.z); pyre.material.blending = T.NormalBlending; L.push(pyre); }
        if (pyre) { var pk = Math.min(1, (k - .4) * 3); pyre.scale.set(sz * .55 * (.6 + pk * .5), sz * .5 * pk, sz * .55 * (.6 + pk * .5)); pyre.material.uniforms.uT.value = k * 2; pyre.material.uniforms.uK.value = Math.max(0, (k - .85) * 6.6);
          if (R() < .8 * rate) emit(db.x + (R() - .5) * 1.4, db.y - .6, db.z + .3, R() < .4 ? 0xffe080 : 0xff5010, 2, 1.8, .9, -6, .4, .5); } })
      .then(function () { fxGone(L.filter(function (o) { return o.isSprite; })); bfxKill(L.filter(function (o) { return !o.isSprite; })); shotOff(false); }); }
  // TONNERRE / FOUDRE : le ciel s'assombrit, un nuage d'orage se forme au-dessus de la cible, l'attaquant se charge, puis de gros éclairs tombent
  var FS_STORM = 'void main(){ vec2 q = vU - .5; float r = length(q) * 2.; float f = fb(vec3(q * 5., uT * .6)); float g = fb(vec3(q * 11. + 4., uT));' +
    ' float a = smoothstep(.92, .25, r + (f - .5) * .4) * smoothstep(.25, .6, f + .15) * (1. - uK); vec3 c = mix(vec3(.16, .15, .24), vec3(.42, .4, .55), f); c += uC * pow(g, 3.) * uC2.r * 2.5; gl_FragColor = vec4(c, a * .92); }';
  function thunderStrike(ab, db, sz, col, side) {
    var at = sideSpr(side === 'foe' ? 'foe' : 'me'), ha = (at && at.userData.hh) || 1, c = new T.Vector3(db.x, db.y + .2, db.z), L = [];
    var cl = bfxAdd(new T.PlaneGeometry(1, 1), bfxMat(FS_STORM, col, 0x000000), c.x, c.y + 3.1, c.z - .8); cl.material.blending = T.NormalBlending; L.push(cl);
    var gA = fxSpr('glow', col, ab.x, ab.y + ha * .2, ab.z + .3, 0); L.push(gA);
    var hd = (sideSpr(side === 'foe' ? 'me' : 'foe').userData.hh) || 1, cq = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .6, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 3.2)); cq.y = db.y + 1.7;
    shot(cq, new T.Vector3(c.x, c.y - 1.5, c.z), true, 7);
    var n = sz >= 1.6 ? 4 : 3, fired = 0, P = []; if (!B.cin) { B.li0 = B.light.intensity; B.fog0 = battle.fog ? battle.fog.color.clone() : null; }
    var main = tw(1.6, function (k) { var dm = k < .25 ? k / .25 : k > .85 ? (1 - k) / .15 : 1; dimScene(.42 * dm);
        cl.quaternion.copy(bcam.quaternion); cl.scale.set(7 * sz * (.3 + Math.min(1, k * 3) * .7), 3.2 * sz, 1); if (0) cl.scale.setScalar(6.5 * sz * (.3 + Math.min(1, k * 3) * .7)); cl.material.uniforms.uT.value = k * 3; cl.material.uniforms.uC2.value.r = Math.max(0, cl.material.uniforms.uC2.value.r - .08); cl.material.uniforms.uK.value = k > .85 ? (k - .85) / .15 : 0;
        var ch = Math.min(1, k / .3) * (k < .4 ? 1 : Math.max(0, 1 - (k - .4) * 4)); gA.scale.setScalar(2.2 * sz * ch * (1 + Math.sin(k * 70) * .2)); gA.material.opacity = ch;
        if (ch > .1 && R() < .6) { var a = R() * 6.28; emit(ab.x + Math.cos(a) * .8, ab.y + ha * .2 + Math.sin(a) * .8, ab.z + .3, R() < .5 ? 0xffffff : col, 2, 2.5, .25, 0, .2, .35); }
        while (fired < n && k > .34 + fired * .13) { fired++; cl.material.uniforms.uC2.value.r = 1; bflash(.38); camShake = Math.max(camShake || 0, .45);
          P.push(bfxBolt(c, col, .4)); emit(c.x, c.y, c.z + .4, 0xffffa0, 16, 7, .45, 4, .3, .5); P.push(bfxGround(c, col, 4.5, .7));
          var sc = fxSpr('glow', col, c.x, c.y - .9, c.z + .2, 3 * sz); L.push(sc); } });
    return main.then(function () { return Promise.all(P); }).then(function () { dimScene(0); fxGone(L.filter(function (o) { return o.isSprite; })); bfxKill(L.filter(function (o) { return !o.isSprite; })); shotOff(false); }); }
  // SÉISME : le monstro saute et frappe le sol, une faille lumineuse fonce vers la cible, des dalles de roche se soulèvent tout le long, la cible est projetée
  var FS_CRACK = 'uniform float uL; void main(){ float u = vU.x, v = vU.y - .5; float c = 0.; for (int i = 0; i < 3; i++) { float fi = float(i); float w = (n3(vec3(u * (9. + fi * 7.), fi * 3.1, 0.)) - .5) * (.34 - fi * .07); float br = fi < .5 ? 1. : smoothstep(.15, .9, n3(vec3(u * 4., fi * 9., 1.))); c = max(c, br * smoothstep(.06 - fi * .015, 0., abs(v - w * (fi < .5 ? 1. : 2.2)))); }' +
    ' float front = smoothstep(uL + .04, uL - .02, u); float a = c * front * (1. - uK); vec3 col = mix(uC2, uC, smoothstep(.3, .9, c)); gl_FragColor = vec4(col * 1.6, a); }';
  function quakeStrike(ab, db, sz, col, side) {
    var at = sideSpr(side === 'foe' ? 'foe' : 'me'), ua = at ? UA(at) : null, oy0 = ua ? ua.oy : 0;
    var gy = Math.min(ab.y, db.y) - .85, d = new T.Vector3(db.x - ab.x, 0, db.z - ab.z), dl = d.length() || 1; d.divideScalar(dl); var ang = Math.atan2(d.z, d.x);
    var cr = bfxAdd(new T.PlaneGeometry(dl + 1.4, 2.6 * sz), bfxMat(FS_CRACK, 0xffd070, 0xff4a10), (ab.x + db.x) / 2, gy + .04, (ab.z + db.z) / 2); cr.material.uniforms.uL = { value: 0 }; cr.rotation.set(-Math.PI / 2, 0, -ang);
    var rm = std(0x8a7458, { flatShading: true }), sl = [], N = 9 + Math.round(sz * 3);
    for (var i = 0; i < N; i++) { var t = (i + .5) / N, m = new T.Mesh(new T.DodecahedronGeometry(1, 0), rm), off = (R() - .5) * 1.6 * sz;
      m.scale.set(.35 + R() * .3, .5 + R() * .5, .3 + R() * .25).multiplyScalar(sz * (.7 + t * .5)); m.position.set(ab.x + d.x * dl * t - d.z * off, gy - 1.5, ab.z + d.z * dl * t + d.x * off); m.rotation.set((R() - .5) * .8, R() * 6, (R() - .5) * .8); m.castShadow = true; m.userData.t = t; battle.add(m); sl.push(m); }
    var mid = new T.Vector3((ab.x + db.x) / 2, gy + 1, (ab.z + db.z) / 2), sideV = new T.Vector3(-d.z, 0, d.x); if (sideV.z < 0) sideV.negate();
    shot(mid.clone().add(sideV.multiplyScalar(7.5 + dl * .35)).add(new T.Vector3(0, 2.6, 0)), mid.clone().add(new T.Vector3(0, -.6, 0)), true, 8);
    var V = new T.Vector3(), slam = false, hit = false, lk = 0, du = sideSpr(side === 'foe' ? 'me' : 'foe'), dua = du ? UA(du) : null, doy = dua ? dua.oy : 0;
    return tw(1.7, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 45);
        if (ua) ua.oy = oy0 + (k < .22 ? Math.sin(k / .22 * Math.PI) * 1.4 : 0);
        if (!slam && k > .22) { slam = true; camShake = Math.max(camShake || 0, .6); bflash(.15); emit(ab.x, gy + .2, ab.z, 0xc8a070, 30, 5, .9, 6, 1, 1.3); ring(ab.x, gy + .05, ab.z, 0xd8b880, 3.5 * sz); }
        var g = Math.max(0, (k - .22) / .5); cr.material.uniforms.uL.value = Math.min(1.05, g * 1.1); cr.material.uniforms.uT.value = k; cr.material.uniforms.uK.value = Math.max(0, (k - .85) * 6.6);
        if (slam && k < .9) camShake = Math.max(camShake || 0, .18);
        sl.forEach(function (m) { var e = Math.min(1, Math.max(0, (g - m.userData.t) * 4)), dn = Math.max(0, (k - .8) / .2); m.position.y = gy - 1.5 + (1.5 + m.scale.y * .5) * (1 - Math.pow(1 - e, 3)) * (1 - dn) - dn * .6;
          if (e > 0 && e < .3 && R() < .5 * rate) emit(m.position.x, gy + .3, m.position.z, 0xb09070, 3, 2.5, .8, 5, .5, 1); });
        if (g > 0 && g < 1 && R() < rate) { V.lerpVectors(ab, db, g); emit(V.x, gy + .1, V.z, 0xd0b080, 4, 3, .9, 4, .8, 1.1); }
        if (!hit && g >= 1) { hit = true; camShake = Math.max(camShake || 0, .7); bflash(.2); emit(db.x, gy + .3, db.z + .3, 0xc8a070, 40, 7, 1.1, 7, 1.2, 1.4); ring(db.x, gy + .05, db.z, 0xd8b880, 5 * sz); }
        if (dua && hit) dua.oy = doy + Math.max(0, Math.sin(Math.min(1, (k - .72) / .2) * Math.PI)) * 1.1; })
      .then(function () { if (ua) ua.oy = oy0; if (dua) dua.oy = doy; sl.forEach(function (m) { battle.remove(m); m.geometry.dispose(); }); rm.dispose(); bfxKill([cr]); shotOff(false); }); }
  // BLIZZARD : vent glacé qui balaie l'écran (rideau de neige en shader), tourbillon de flocons autour de la cible, cristaux de glace qui l'emprisonnent puis éclatent
  var FS_SNOW = 'void main(){ vec2 q = vU; float a = 0.; for (int i = 0; i < 3; i++) { float fi = float(i); vec2 p = vec2(q.x * (6. + fi * 5.) - uT * (5. + fi * 3.), q.y * (3. + fi * 2.) + sin(q.x * 3. + uT + fi) * .3); vec2 g = fract(p) - .5; float h = fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5); a += smoothstep(.09 - fi * .02, 0., length(g - (h - .5) * .5)) * (.5 + h * .5); }' +
    ' float st = fb(vec3(q.x * 3. - uT * 4., q.y * 6., uT)); a += smoothstep(.45, .9, st) * .35; float e = smoothstep(0., .25, q.y) * smoothstep(1., .7, q.y) * smoothstep(0., .1, q.x) * smoothstep(1., .9, q.x); gl_FragColor = vec4(mix(uC, uC2, st), min(1., a * e * 1.6) * (1. - uK)); }';
  function blizzardStrike(ab, db, sz, col, side) {
    var gy = db.y - .9, L = [], c = new T.Vector3(db.x, db.y, db.z);
    var hd = (sideSpr(side === 'foe' ? 'me' : 'foe').userData.hh) || 1, cq = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .6, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 3.2)); cq.y = db.y + 1.7;
    shot(cq, new T.Vector3(c.x, c.y - 1.3, c.z), true, 7);
    var cur = bfxAdd(new T.PlaneGeometry(1, 1), bfxMat(FS_SNOW, 0xffffff, 0xa8dcff), c.x, c.y, c.z + 1); cur.material.blending = T.NormalBlending; L.push(cur);
    var im = new T.MeshStandardMaterial({ color: 0xc8f0ff, emissive: 0x2a7ab0, emissiveIntensity: .5, metalness: .1, roughness: .08, transparent: true, opacity: 0, flatShading: true }), cry = [];
    for (var i = 0; i < 11; i++) { var a = i / 11 * 6.28 + R() * .3, r = (.55 + R() * .35) * hd, h = (1 + R() * 1.2) * hd, m = new T.Mesh(new T.ConeGeometry(.22 * hd, h, 5), im); m.position.set(c.x + Math.cos(a) * r, gy + h * .3, c.z + Math.sin(a) * r * .7); m.rotation.set(Math.sin(a) * .5, R() * 6, -Math.cos(a) * .5); m.scale.setScalar(.01); m.userData.h = h; battle.add(m); cry.push(m); }
    var fr = bfxAdd(G('bfxg', function () { var q = new T.RingGeometry(.2, 1, 64); q.userData.keep = 1; return q; }), new T.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), c.x, gy + .04, c.z); fr.rotation.x = -Math.PI / 2; L.push(fr);
    var lk = 0, brk = false;
    return tw(1.8, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 50);
        cur.quaternion.copy(bcam.quaternion); var cd = bcam.position.distanceTo(c); cur.scale.set(cd * 1.3, cd * .8, 1); cur.position.copy(bcam.position).lerp(c, .55); cur.material.uniforms.uT.value = k * 3; cur.material.uniforms.uK.value = k < .1 ? 1 - k * 10 : Math.max(0, (k - .75) * 4);
        for (var q = 0; q < 4; q++) { if (R() > rate) continue; var a = k * 20 + q * 1.57 + R(), r = (1.6 - k * .6) * hd; emit(c.x + Math.cos(a) * r, gy + R() * 2.4 * hd, c.z + Math.sin(a) * r * .7, R() < .5 ? 0xffffff : 0xc0eaff, 1, .6, .7, -1, .3, .4); }
        var g = Math.min(1, Math.max(0, (k - .3) / .35)); fr.scale.setScalar(.3 + g * 2.6 * hd); fr.material.opacity = g * .55 * (brk ? Math.max(0, 1 - (k - .78) * 5) : 1);
        im.opacity = g * .85; cry.forEach(function (m, i) { var e = Math.min(1, Math.max(0, g * 1.4 - i * .03)); m.scale.setScalar(Math.max(.01, e)); });
        if (!brk && k > .78) { brk = true; bflash(.25); camShake = Math.max(camShake || 0, .5); cry.forEach(function (m) { emit(m.position.x, m.position.y + .3, m.position.z, 0xd8f6ff, 8, 4, .7, 7, .5, .6); m.visible = false; }); ring(c.x, gy + .3, c.z, 0xc8f0ff, 4.5 * hd); } })
      .then(function () { cry.forEach(function (m) { battle.remove(m); m.geometry.dispose(); }); im.dispose(); bfxKill(L); shotOff(false); }); }
  // RAYON PUISSANT (Hyper Rayon, Lance-Soleil, Laser Glace, Canon à Eau…) : l'énergie est aspirée vers la gueule, puis un rayon épais à cœur blanc qui ondule et spirale traverse le terrain et explose sur la cible
  var FS_BEAM = 'uniform float uL; void main(){ float y = vU.y, r = 1. - abs(dot(normalize(vN), vec3(0., 0., 1.))); float f = fb(vec3(vU.x * 6., y * 14. - uT * 22., uT)); float core = smoothstep(.45, 0., r + (f - .5) * .25); float halo = smoothstep(1., .2, r);' +
    ' float sp = pow(max(0., sin(y * 60. - uT * 40. + vU.x * 12.6)), 8.) * halo; float front = smoothstep(uL + .03, uL - .02, y); float core2 = smoothstep(.3, 0., r); vec3 c = mix(uC * 1.1, vec3(1.), core2 * .9) + uC2 * sp * .2; float a = (pow(halo, 2.) * (.1 + f * .25) + core * .9 + sp * .1) * front * (1. - uK); gl_FragColor = vec4(c, min(1., a)); }';
  function beamStrike(ab, db, sz, col, side) {
    var at = sideSpr(side === 'foe' ? 'foe' : 'me'), ha = (at && at.userData.hh) || 1, L = [];
    var d = new T.Vector3(db.x - ab.x, 0, db.z - ab.z), dl = d.length() || 1; d.divideScalar(dl);
    var mo = new T.Vector3(ab.x + d.x * .45, ab.y + ha * .25, ab.z + d.z * .45 + .2), tg = new T.Vector3(db.x, db.y + .1, db.z + .25), len = mo.distanceTo(tg) + .6;
    var g = G('fxbeam2', function () { var q = new T.CylinderGeometry(1, 1, 1, 32, 40, true); q.translate(0, .5, 0); q.rotateX(Math.PI / 2); q.userData.keep = 1; return q; });
    var c2 = new T.Color(col).offsetHSL(.08, 0, .1).getHex(), bm = bfxAdd(g, bfxMat(FS_BEAM, col, c2), mo.x, mo.y, mo.z); bm.material.uniforms.uL = { value: 0 }; bm.lookAt(tg); L.push(bm);
    var orb = fxSpr('glow', col, mo.x, mo.y, mo.z + .2, 0), orbW = fxSpr('glow', 0xffffff, mo.x, mo.y, mo.z + .25, 0); L.push(orb, orbW);
    var mid = new T.Vector3().lerpVectors(mo, tg, .5), sideV = new T.Vector3(-d.z, 0, d.x); if (sideV.z < 0) sideV.negate();
    shot(mid.clone().add(sideV.multiplyScalar(6.5 + dl * .4)).add(new T.Vector3(0, 1.4, 0)), mid, true, 9);
    var R0 = .3 * sz, hit = false, lk = 0;
    return tw(1.8, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 45);
        var ch = Math.min(1, k / .35), on = k < .35 ? 0 : k < .85 ? 1 : Math.max(0, 1 - (k - .85) * 6.6);
        orb.scale.setScalar((.4 + ch * 1.6) * sz * (1 + Math.sin(k * 80) * .12)); orb.material.opacity = Math.min(1, ch + on) * (k > .85 ? on : 1); orbW.scale.setScalar(ch * .8 * sz); orbW.material.opacity = orb.material.opacity;
        if (k < .35) { for (var q = 0; q < 3; q++) { if (R() > rate) continue; var a = R() * 6.28, b = R() * 3.14, r = 1.6 * sz; var px = mo.x + Math.cos(a) * Math.sin(b) * r, py = mo.y + Math.cos(b) * r, pz = mo.z + Math.sin(a) * Math.sin(b) * r; var p = emit(px, py, pz, R() < .5 ? 0xffffff : col, 1, 0, .3, 0, 0, .35); } camShake = Math.max(camShake || 0, .05 * ch); }
        var reach = Math.min(1, Math.max(0, (k - .35) * 6)); bm.material.uniforms.uL.value = reach * 1.04; bm.material.uniforms.uT.value = k * 2; bm.material.uniforms.uK.value = 1 - on;
        var w = R0 * (1 + Math.sin(k * 70) * .08) * (k > .85 ? on : 1); bm.scale.set(w * 2.2, w * 2.2, len); bm.visible = k >= .35;
        if (on > .1) { camShake = Math.max(camShake || 0, .12); if (reach >= 1 && R() < rate) emit(tg.x, tg.y, tg.z, R() < .5 ? 0xffffff : col, 6, 5, .45, 0, .6, .5); }
        if (!hit && reach >= 1) { hit = true; bflash(.22); camShake = Math.max(camShake || 0, .45); bfxBall(tg, col, 0xffffff, 1.3 * sz, .9); ring(tg.x, tg.y - .8, tg.z, col, 4 * sz); } })
      .then(function () { fxGone(L.filter(function (o) { return o.isSprite; })); bfxKill(L.filter(function (o) { return !o.isSprite; })); shotOff(false); }); }
  // PSY / OMBRE puissants : la scène s'assombrit, un vortex tourne au sol sous la cible (psy = anneaux roses et la cible est soulevée et secouée ; ombre = puits noir d'où sortent des volutes et des mains d'ombre), puis éclatement
  var FS_VORTEX = 'void main(){ vec2 q = vU - .5; float r = length(q) * 2., an = atan(q.y, q.x); float sw = an + r * 5. - uT * 4.; float f = fb(vec3(cos(sw) * 2., sin(sw) * 2., r * 3. - uT)); float arm = pow(max(0., sin(sw * 3.)), 3.);' +
    ' float a = smoothstep(1., .55, r) * (arm * .7 + f * .5) * (1. - uK); vec3 c = mix(uC, uC2, smoothstep(.2, .9, r)); gl_FragColor = vec4(c * (1.3 - r * .5), a); }';
  function mindStrike(ab, db, sz, col, side, kind) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), dua = du ? UA(du) : null, d0 = dua ? [dua.oy, dua.rz] : null, hd = (du && du.userData.hh) || 1, gy = db.y - .88, L = [], shd = kind === 'shadow';
    var cq = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .6, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 3.4)); cq.y = db.y + 1.5;
    shot(cq, new T.Vector3(db.x, db.y - 1.2, db.z), true, 7); if (!B.cin) { B.li0 = B.light.intensity; B.fog0 = battle.fog ? battle.fog.color.clone() : null; }
    var vx = bfxAdd(new T.PlaneGeometry(1, 1), bfxMat(FS_VORTEX, col, shd ? 0x0a0010 : 0xffffff), db.x, gy + .05, db.z); vx.rotation.x = -Math.PI / 2; if (shd) vx.material.blending = T.NormalBlending; L.push(vx);
    var cr = fxSpr('glow', col, db.x, db.y, db.z + .4, 0); L.push(cr);
    var ob = shd ? new T.Mesh(new T.SphereGeometry(1, 32, 20), new T.MeshBasicMaterial({ color: 0x0c0016, transparent: true, opacity: 0, depthWrite: false })) : null; if (ob) { ob.position.set(db.x, db.y, db.z + .3); ob.renderOrder = 10; battle.add(ob); L.push(ob); }
    var lk = 0, pop = false, rg = 0;
    return tw(1.75, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 45), dm = k < .2 ? k / .2 : k > .85 ? (1 - k) / .15 : 1; dimScene((shd ? .55 : .3) * dm);
        var g = Math.min(1, k / .3); vx.scale.setScalar((1 + g * 4) * sz * hd * .6); vx.material.uniforms.uT.value = k * 3; vx.material.uniforms.uK.value = k > .8 ? (k - .8) * 5 : 0;
        if (dua) { var lift = Math.sin(Math.min(1, Math.max(0, (k - .25) / .55)) * Math.PI); dua.oy = d0[0] + lift * (shd ? .25 : .9) * hd; dua.rz = d0[1] + Math.sin(k * 60) * .06 * lift; }
        if (k > .25 && k < .8) { if (!shd && (rg += dk) > .09) { rg = 0; ring(db.x, db.y + (R() - .3) * hd, db.z + .2, col, (2.5 + R() * 2) * sz); }
          for (var q = 0; q < 3; q++) { if (R() > rate) continue; var a = R() * 6.28, rr = (.6 + R() * 1.4) * hd; emit(db.x + Math.cos(a) * rr, gy + .1, db.z + Math.sin(a) * rr * .7, shd ? (R() < .6 ? 0x1a0828 : col) : (R() < .5 ? 0xffffff : col), 1, 1.2, .9, shd ? -4 : -2, .3, shd ? .9 : .4); }
          camShake = Math.max(camShake || 0, .06); }
        var cg = Math.max(0, Math.min(1, (k - .3) / .45)); cr.scale.setScalar(cg * (shd ? 3.4 : 2.6) * sz * hd * (1 + Math.sin(k * 50) * .1)); cr.material.opacity = cg * .7; if (ob) { ob.scale.setScalar(Math.max(.01, cg * .85 * sz * hd * (1 + Math.sin(k * 37) * .06))); ob.material.opacity = cg * .9; }
        if (!pop && k > .78) { pop = true; bflash(shd ? .12 : .3); camShake = Math.max(camShake || 0, .5); bfxBall(new T.Vector3(db.x, db.y, db.z), col, shd ? 0x200030 : 0xffffff, 1.6 * sz * hd, .7); emit(db.x, db.y, db.z + .3, col, 30, 6, .7, 0, .6, .6); cr.visible = false; if (ob) ob.visible = false; } })
      .then(function () { dimScene(0); if (dua) { dua.oy = d0[0]; dua.rz = d0[1]; } fxGone(L.filter(function (o) { return o.isSprite; })); bfxKill(L.filter(function (o) { return !o.isSprite; })); shotOff(false); }); }
  // MÉTÉORES : le ciel s'assombrit, des météores enflammés tombent en diagonale avec une traînée, chacun explose au sol autour de la cible, le dernier sur elle
  function meteorStrike(ab, db, sz, col, side, rock) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), hd = (du && du.userData.hh) || 1, gy = db.y - .88, L = [], ms = [];
    var cq = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .6, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 4)); cq.y = db.y + 1.9;
    shot(cq, new T.Vector3(db.x, db.y - .9, db.z), true, 7); if (!B.cin) { B.li0 = B.light.intensity; B.fog0 = battle.fog ? battle.fog.color.clone() : null; }
    var N = 5 + Math.round(sz * 2), rm = rock ? std(new T.Color(col).multiplyScalar(.85).getHex(), { flatShading: true }) : std(0x5a3a2a, { flatShading: true, emissive: new T.Color(col).multiplyScalar(.6) });
    for (var i = 0; i < N; i++) { var last = i === N - 1, a = R() * 6.28, r = last ? 0 : (1 + R() * 2.2) * hd; var tx = db.x + Math.cos(a) * r, tz = db.z + Math.sin(a) * r * .6;
      var m = new T.Mesh(new T.DodecahedronGeometry(.28 * sz * (last ? 1.6 : .8 + R() * .5), 0), rm); battle.add(m); L.push(m);
      var gl = fxSpr('glow', col, 0, 0, 0, (last ? 2.6 : 1.5) * sz); if (rock) gl.material.opacity = 0; L.push(gl); ms.push({ m: m, gl: gl, t0: .12 + i * (.62 / N), to: new T.Vector3(tx, gy, tz), fr: new T.Vector3(tx - 5 - R() * 2, gy + 11 + R() * 3, tz - 3), done: false, last: last }); }
    var lk = 0;
    return tw(1.8, function (k) { var dk = Math.max(0, k - lk); lk = k; var dm = k < .15 ? k / .15 : k > .88 ? (1 - k) / .12 : 1; dimScene((rock ? .15 : .4) * dm);
        ms.forEach(function (o) { var t = (k - o.t0) / .28; if (t < 0) { o.m.visible = o.gl.visible = false; return; } if (o.done) return; o.m.visible = o.gl.visible = true; t = Math.min(1, t);
          o.m.position.lerpVectors(o.fr, o.to, t * t); o.m.rotation.x += dk * 14; o.m.rotation.y += dk * 9; o.gl.position.copy(o.m.position);
          if (!rock && R() < .9) emit(o.m.position.x, o.m.position.y, o.m.position.z, R() < .4 ? 0xffe0a0 : col, 2, .6, .45, -1, .2, o.last ? .9 : .6);
          if (t >= 1) { o.done = true; o.m.visible = o.gl.visible = false; camShake = Math.max(camShake || 0, o.last ? .7 : .3); bflash(o.last ? .3 : .08); emit(o.to.x, gy + .2, o.to.z, col, o.last ? 40 : 14, o.last ? 7 : 4, .7, 6, .8, o.last ? 1.1 : .7); ring(o.to.x, gy + .05, o.to.z, col, (o.last ? 5 : 2.5) * sz); if (o.last && !rock) bfxBall(new T.Vector3(db.x, db.y, db.z), col, 0xfff0c0, 1.7 * sz * hd, .8); if (rock) emit(o.to.x, gy + .3, o.to.z, 0x8a7458, o.last ? 20 : 8, 5, .9, 9, .6, .5); } }); })
      .then(function () { dimScene(0); rm.dispose(); fxGone(L.filter(function (o) { return o.isSprite; })); L.forEach(function (o) { if (o.isMesh) { battle.remove(o); o.geometry.dispose(); } }); shotOff(false); }); }
  // TORNADE : une colonne de vent qui tourne s'élève autour de la cible, soulève feuilles / sable / débris, la cible tourne dans le tourbillon puis retombe
  var FS_TWIST = 'void main(){ float y = vU.y, an = vU.x * 6.2832; float sw = an * 3. + y * 9. - uT * 9.; float f = fb(vec3(cos(an) * 2., sin(an) * 2. + y * 3., y * 4. - uT * 3.)); float st = pow(max(0., sin(sw)), 4.);' +
    ' float fr = abs(dot(normalize(vN), vec3(0., 0., 1.))); float e = smoothstep(0., .08, y) * smoothstep(1., .75, y); float a = (st * .55 + f * .35) * e * (.4 + (1. - fr) * .8) * (1. - uK); gl_FragColor = vec4(mix(uC, uC2, st), a); }';
  function tornadoStrike(ab, db, sz, col, side) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), dua = du ? UA(du) : null, d0 = dua ? [dua.oy, dua.ry] : null, hd = (du && du.userData.hh) || 1, gy = db.y - .9, L = [];
    var cq = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .6, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 4)); cq.y = db.y + 1.4;
    shot(cq, new T.Vector3(db.x, db.y - .4, db.z), true, 7);
    var g = new T.CylinderGeometry(1.6, .35, 1, 40, 12, true); g.translate(0, .5, 0); var tc = bfxAdd(g, bfxMat(FS_TWIST, col, 0xffffff), db.x, gy, db.z); tc.material.blending = T.NormalBlending; L.push(tc);
    var tc2 = bfxAdd(g.clone(), bfxMat(FS_TWIST, 0xffffff, col), db.x, gy, db.z); L.push(tc2);
    var lk = 0;
    return tw(1.8, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 45), up = Math.min(1, k / .3), out = k > .82 ? (k - .82) / .18 : 0, H = 5.5 * hd * up;
        [tc, tc2].forEach(function (m, i) { m.scale.set(hd * sz * (i ? .7 : 1), Math.max(.01, H), hd * sz * (i ? .7 : 1)); m.rotation.y -= dk * (i ? 14 : 9); m.material.uniforms.uT.value = k * 2; m.material.uniforms.uK.value = out; });
        for (var q = 0; q < 4; q++) { if (R() > rate) continue; var a = k * 25 + q * 1.6 + R(), h = R() * H, rr = (.35 + h / Math.max(1, H) * 1.2) * hd * sz; emit(db.x + Math.cos(a) * rr, gy + h, db.z + Math.sin(a) * rr, R() < .5 ? col : 0xffffff, 1, .8, .6, -2, .2, .45); }
        if (dua) { var lf = Math.sin(Math.min(1, Math.max(0, (k - .2) / .65)) * Math.PI); dua.oy = d0[0] + lf * 1.4 * hd; dua.ry = d0[1] + (k - .2) * 30 * lf; }
        camShake = Math.max(camShake || 0, .05 * up * (1 - out)); })
      .then(function () { if (dua) { dua.oy = d0[0]; dua.ry = d0[1]; } camShake = Math.max(camShake || 0, .3); emit(db.x, gy + .2, db.z, col, 20, 4, .6, 5, .8, .7); bfxKill(L); shotOff(false); }); }
  // COUP DE POING PUISSANT : gros plan, poing géant qui arrive, arrêt sur image au contact, ondes de choc en anneaux, la cible est projetée en arrière en tournant
  function punchStrike(ab, db, sz, col, side) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), dua = du ? UA(du) : null, d0 = dua ? [dua.ox, dua.oz, dua.rz] : null, hd = (du && du.userData.hh) || 1, L = [];
    var d = new T.Vector3(db.x - ab.x, 0, db.z - ab.z).normalize();
    var sv = new T.Vector3(-d.z, 0, d.x); if (sv.z < 0) sv.negate(); var cq = db.clone().add(sv.multiplyScalar(4 + hd * 2.2)).add(d.clone().multiplyScalar(-1.2)); cq.y = db.y + 1.1;
    shot(cq, new T.Vector3(db.x - d.x * .8, db.y - .7, db.z - d.z * .8), true, 10);
    var fist = fxSpr('fist', col, db.x - d.x * 3, db.y + .1, db.z - d.z * 3 + .6, 0), st = fxSpr('star', 0xffffff, db.x, db.y + .1, db.z + .7, 0); L.push(fist, st);
    var hit = false, rg = 0, lk = 0;
    return tw(1.15, function (k) { var dk = Math.max(0, k - lk); lk = k;
        var a = Math.min(1, k / .22); fist.position.set(db.x - d.x * 3 * (1 - a * a), db.y + .1, db.z - d.z * 3 * (1 - a * a) + .6); fist.scale.setScalar((.8 + a * 1.2) * sz * hd); fist.material.opacity = k < .45 ? 1 : Math.max(0, 1 - (k - .45) * 4);
        if (!hit && a >= 1) { hit = true; bflash(.18); camShake = Math.max(camShake || 0, .8); try { impactLines(new T.Vector3(db.x, db.y, db.z), col, 1.2); impactStar(new T.Vector3(db.x, db.y + .1, db.z + .6), col, 2.2 * sz); } catch (e) { } emit(db.x, db.y, db.z + .4, 0xffffff, 26, 8, .5, 2, .5, .5); emit(db.x, db.y - .8, db.z, 0xd0b890, 18, 4, .7, 5, .9, .9); }
        if (hit) { var h = Math.min(1, (k - .22) / .2); st.scale.setScalar(Math.sin(h * Math.PI) * 3.2 * sz * hd); st.material.opacity = 1 - h; st.material.rotation = k * 4;
          if ((rg += dk) > .06 && k < .6) { rg = 0; ring(db.x, db.y, db.z + .3, k < .4 ? 0xffffff : col, (3 + (k - .22) * 12) * sz); }
          if (dua) { var kb = Math.sin(Math.min(1, (k - .22) / .6) * Math.PI); dua.ox = d0[0] + d.x * 1.3 * kb; dua.oz = d0[1] + d.z * 1.3 * kb; dua.rz = d0[2] - kb * .5 * (d.x >= 0 ? 1 : -1); } } })
      .then(function () { if (dua) { dua.ox = d0[0]; dua.oz = d0[1]; dua.rz = d0[2]; } fxGone(L); shotOff(false); }); }
  // POISON PUISSANT : bulles toxiques qui jaillissent du sol, gros nuage de gaz vert-violet qui avale la cible, crânes qui flottent, la cible vire au violet
  var FS_GAS = 'void main(){ float f = fb(vP * 1.6 + vec3(0., -uT * 1.2, uT * .6)); float g = fb(vP * 3.5 + vec3(uT, 0., -uT)); float fr = pow(1. - abs(dot(vN, vec3(0,0,1))), 1.3); float a = smoothstep(.25, .7, f * .8 + g * .4) * (1. - fr * .8) * (1. - uK); vec3 c = mix(uC, uC2, smoothstep(.35, .8, g)); gl_FragColor = vec4(c, a * .85); }';
  function poisonStrike(ab, db, sz, col, side) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), dua = du ? UA(du) : null, hd = (du && du.userData.hh) || 1, gy = db.y - .88, L = [];
    var cq = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .6, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 3.4)); cq.y = db.y + 1.5;
    shot(cq, new T.Vector3(db.x, db.y - 1, db.z), true, 7);
    var gas = new T.Mesh(new T.SphereGeometry(1, 36, 24), bfxMat(FS_GAS, col, 0x60e040)); gas.material.blending = T.NormalBlending; gas.position.set(db.x, db.y - .2, db.z); gas.renderOrder = 9; battle.add(gas); L.push(gas);
    var sk = []; for (var i = 0; i < 4; i++) { var s2 = fxSpr('skull', 0xd0ff90, db.x, db.y, db.z, 0); s2.material.blending = T.NormalBlending; L.push(s2); sk.push({ s: s2, a: i * 1.57, t0: .25 + i * .1 }); }
    var lk = 0, g0 = dua ? dua.glow : 0, gc0 = dua ? dua.glowC : 0;
    return tw(1.7, function (k) { var dk = Math.max(0, k - lk); lk = k; var rate = Math.min(1, dk * 45), g = Math.min(1, Math.max(0, (k - .15) / .35)), out = k > .8 ? (k - .8) / .2 : 0;
        for (var q = 0; q < 3; q++) { if (R() > rate || k > .7) continue; var a = R() * 6.28, rr = R() * 1.4 * hd; emit(db.x + Math.cos(a) * rr, gy + .05, db.z + Math.sin(a) * rr * .7, R() < .5 ? col : 0x80ff60, 1, 2.5, .9, -3, .2, .7); }
        gas.scale.set((.4 + g * 1.3) * sz * hd, (.35 + g * 1.1) * sz * hd, (.4 + g * 1.2) * sz * hd); gas.material.uniforms.uT.value = k * 2; gas.material.uniforms.uK.value = out;
        sk.forEach(function (o) { var t = Math.max(0, Math.min(1, (k - o.t0) / .5)); o.s.position.set(db.x + Math.cos(o.a + k * 2) * 1.1 * hd, db.y + t * 1.4 * hd, db.z + .6 + Math.sin(o.a + k * 2) * .4); o.s.scale.setScalar(Math.sin(t * Math.PI) * .7 * sz); o.s.material.opacity = Math.sin(t * Math.PI); });
        if (dua) { dua.glow = g * (1 - out) * .8; dua.glowC = 0x9030d0; } camShake = Math.max(camShake || 0, .04 * g); })
      .then(function () { if (dua) { dua.glow = g0; dua.glowC = gc0; } fxGone(L.filter(function (o) { return o.isSprite; })); bfxKill([gas]); shotOff(false); }); }
  // TEMPÊTE DE FEUILLES / PÉTALES / PLUMES : un ruban de centaines de feuilles part en hélice de l'attaquant, s'enroule en tourbillon autour de la cible puis explose
  function leafStorm(ab, db, sz, col, side) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), hd = (du && du.userData.hh) || 1, L = [], N = 80;
    var d = new T.Vector3(db.x - ab.x, 0, db.z - ab.z), dl = d.length() || 1; d.divideScalar(dl); var sv = new T.Vector3(-d.z, 0, d.x); if (sv.z < 0) sv.negate();
    var mid = new T.Vector3((ab.x + db.x) / 2, (ab.y + db.y) / 2, (ab.z + db.z) / 2); shot(mid.clone().add(sv.clone().multiplyScalar(6 + dl * .35)).add(new T.Vector3(0, 1.6, 0)), mid.clone().add(new T.Vector3(0, -1.1, 0)), true, 8);
    var c2 = new T.Color(col).offsetHSL(.06, 0, .12).getHex(), lv = [];
    for (var i = 0; i < N; i++) { var s2 = fxSpr('leaf', i % 3 ? col : c2, ab.x, ab.y, ab.z, .01); s2.material.blending = T.NormalBlending; L.push(s2); lv.push({ s: s2, ph: R() * 6.28, t0: i / N * .45, r: .3 + R() * .5, sp: 2 + R() * 2 }); }
    var pop = false;
    return tw(1.9, function (k) {
        lv.forEach(function (o) { var t = (k - o.t0) / .55; if (t < 0) { o.s.visible = false; return; } o.s.visible = true; var x, y, z, tt = Math.min(1, t), a = o.ph + k * 14 * o.sp / 3;
          if (t < 1) { x = ab.x + (db.x - ab.x) * tt; y = ab.y + (db.y - ab.y) * tt + Math.sin(tt * Math.PI) * 1.2; z = ab.z + (db.z - ab.z) * tt; var rr = o.r * sz * (1 - tt * .3); x += sv.x * Math.cos(a) * rr; y += Math.sin(a) * rr; z += sv.z * Math.cos(a) * rr; }
          else { var w = Math.min(1, t - 1), r2 = (1.3 - w * .6) * hd * o.r * 2; x = db.x + Math.cos(a) * r2; z = db.z + Math.sin(a) * r2 * .7; y = db.y - .7 + ((o.ph * 3 + k * 5) % 2.4) * hd; }
          if (pop) { var e = (k - .82) / .18; x = o.s.position.x + Math.cos(o.ph) * e * .3; y = o.s.position.y + .02; z = o.s.position.z + Math.sin(o.ph) * e * .3; o.s.material.opacity = Math.max(0, 1 - e); }
          o.s.position.set(x, y, z); o.s.scale.setScalar(.5 * sz); o.s.material.rotation = a * 2; });
        if (!pop && k > .82) { pop = true; camShake = Math.max(camShake || 0, .35); bflash(.12); ring(db.x, db.y, db.z + .3, col, 4 * sz); emit(db.x, db.y, db.z + .3, col, 24, 5, .6, 2, .7, .5); } })
      .then(function () { fxGone(L); shotOff(false); }); }
  // TRANCHE PUISSANTE : 3 grandes entailles lumineuses en croissant qui zèbrent la cible à toute vitesse (la dernière en X), étincelles, petit arrêt sur image
  var FS_ARC = 'void main(){ vec2 q = vU * 2. - 1.; float r = length(q), an = atan(q.y, q.x); float band = smoothstep(.12, 0., abs(r - .78)) * smoothstep(-.4, .9, sin(an)); float core = smoothstep(.04, 0., abs(r - .78)) * smoothstep(0., 1., sin(an));' +
    ' float sweep = smoothstep(uK - .3, uK, (an + 1.57) / 3.1416); float a = (band * .6 + core) * sweep * (1. - smoothstep(.7, 1., uT)); gl_FragColor = vec4(mix(uC, vec3(1.), core), a); }';
  function slashStrike(ab, db, sz, col, side) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), dua = du ? UA(du) : null, d0 = dua ? dua.rz : 0, hd = (du && du.userData.hh) || 1, L = [];
    var d = new T.Vector3(db.x - ab.x, 0, db.z - ab.z).normalize(), sv = new T.Vector3(-d.z, 0, d.x); if (sv.z < 0) sv.negate(); var cq = db.clone().add(sv.multiplyScalar(4 + hd * 2.2)).add(d.clone().multiplyScalar(-1.2)); cq.y = db.y + 1.1;
    shot(cq, new T.Vector3(db.x - d.x * .8, db.y - .7, db.z - d.z * .8), true, 9);
    var A = [[.7, 0], [-.7, .18], [2.36, .36], [.79, .38]];
    A.forEach(function (q, i) { var m = bfxAdd(new T.PlaneGeometry(1, 1), bfxMat(FS_ARC, col, 0xffffff), db.x, db.y, db.z + .7); m.userData.rot = q[0]; m.userData.t0 = q[1]; m.visible = false; L.push(m); });
    var done = {};
    return tw(1.1, function (k) { L.forEach(function (m, i) { var t = (k - m.userData.t0) / .3; if (t < 0 || t > 1) { m.visible = false; return; } m.visible = true; m.quaternion.copy(bcam.quaternion); m.rotateZ(m.userData.rot); m.scale.setScalar(2.6 * sz * hd);
          m.material.uniforms.uK.value = Math.min(1.3, t * 3); m.material.uniforms.uT.value = t;
          if (!done[i] && t > .2) { done[i] = 1; camShake = Math.max(camShake || 0, i > 1 ? .5 : .3); bflash(i > 1 ? .2 : .08); emit(db.x, db.y, db.z + .5, 0xffffff, 14, 6, .35, 3, .4, .35); emit(db.x, db.y, db.z + .5, col, 10, 4, .5, 2, .5, .45); if (dua) dua.rz = d0 + (i % 2 ? .2 : -.2); } });
        if (dua && k > .8) dua.rz = d0; })
      .then(function () { if (dua) dua.rz = d0; bfxKill(L); shotOff(false); }); }
  // FÉE PUISSANTE (cœurs / étoiles) : cercle magique qui s'allume sous la cible, colonne de lumière rose qui descend du ciel, cœurs et étoiles qui tournent autour, explosion d'étoiles
  var FS_RUNE = 'void main(){ vec2 q = vU - .5; float r = length(q) * 2., an = atan(q.y, q.x); float c1 = smoothstep(.03, 0., abs(r - .92)) + smoothstep(.02, 0., abs(r - .78)); float st = smoothstep(.025, 0., abs(r - .55 - .2 * pow(abs(cos(an * 2.5 + uT)), 3.)));' +
    ' float dots = smoothstep(.06, 0., length(vec2(fract(an / 6.2832 * 16. + uT * .3) - .5, (r - .85) * 6.))); float a = (c1 + st * .8 + dots) * smoothstep(1., .9, r) * (1. - uK); gl_FragColor = vec4(mix(uC, vec3(1.), c1 * .5), a); }';
  function fairyStrike(ab, db, sz, col, side, heart) {
    var du = sideSpr(side === 'foe' ? 'me' : 'foe'), hd = (du && du.userData.hh) || 1, gy = db.y - .88, L = [];
    var cq = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .6, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 3.6)); cq.y = db.y + 1.6;
    shot(cq, new T.Vector3(db.x, db.y - 1.1, db.z), true, 7);
    var ru = bfxAdd(new T.PlaneGeometry(1, 1), bfxMat(FS_RUNE, col, 0xffffff), db.x, gy + .05, db.z); ru.rotation.x = -Math.PI / 2; L.push(ru);
    var sp = []; for (var i = 0; i < 14; i++) { var s2 = fxSpr(i % 2 && heart ? 'heart' : 'star', i % 3 ? col : 0xffffff, db.x, db.y, db.z, 0); L.push(s2); sp.push({ s: s2, a: i / 14 * 6.28, h: R() }); }
    var lk = 0, pop = false, colP = null;
    return tw(1.8, function (k) { var dk = Math.max(0, k - lk); lk = k; var g = Math.min(1, k / .3), out = k > .82 ? (k - .82) / .18 : 0;
        ru.scale.setScalar((1 + g * 3.5) * hd * sz * .7); ru.rotation.z += dk * 1.5; ru.material.uniforms.uT.value = k * 3; ru.material.uniforms.uK.value = out;
        if (!colP && k > .3) { colP = bfxCol(new T.Vector3(db.x, db.y, db.z), new T.Color(col).offsetHSL(0, .3, -.15).getHex(), col, .7 * hd * sz, 7, 1.1); bflash(.15); }
        sp.forEach(function (o) { var a = o.a + k * 6, r = (1.5 - g * .4) * hd, y = gy + .3 + ((o.h * 2.6 + k * 1.8) % 2.6) * hd; o.s.position.set(db.x + Math.cos(a) * r, pop ? o.s.position.y + dk * 4 : y, db.z + Math.sin(a) * r * .7); o.s.scale.setScalar(g * .55 * sz * (1 + Math.sin(k * 30 + o.a) * .15)); o.s.material.opacity = 1 - out; o.s.material.rotation = a; });
        if (!pop && k > .78) { pop = true; camShake = Math.max(camShake || 0, .35); bflash(.25); bfxBall(new T.Vector3(db.x, db.y, db.z), col, 0xffffff, 1.4 * sz * hd, .7); emit(db.x, db.y, db.z + .3, 0xffffff, 30, 6, .7, 1, .6, .45); }
        if (R() < .6) emit(db.x + (R() - .5) * 2 * hd, gy + R() * 2.5 * hd, db.z + .3, R() < .5 ? 0xffffff : col, 1, .3, .6, -1, .1, .3); })
      .then(function () { fxGone(L.filter(function (o) { return o.isSprite; })); bfxKill(L.filter(function (o) { return !o.isSprite; })); shotOff(false); }); }
  function famFx(f, col, sz, side, ab, db) {
    sz = sz * 1.7; var tg = db, L = [], dir = new T.Vector3().subVectors(db, ab), V = new T.Vector3(), up = 2.2 * sz;
    function ph(d, fn) { return tw(d, fn).then(function () { fxGone(L); L = []; }); }
    if (f === 'beam' && sz >= 2.2) return beamStrike(ab, db, sz / 1.7, col, side);
    if (f === 'beam') { var bm = new T.Mesh(G('fxbeam', function () { var g = new T.CylinderGeometry(1, 1, 1, 14, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, .5); return g; }), new T.MeshBasicMaterial({ color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); bm.position.set(ab.x, ab.y + .2, ab.z); bm.lookAt(db.x, db.y, db.z); battle.add(bm); L.push(bm); var core = fxSpr('glow', col, db.x, db.y, db.z + .4, 2.4 * sz); L.push(core);
      return ph(.6, function (k) { var len = ab.distanceTo(db) * Math.min(1, k * 4); bm.scale.set(.18 * sz * (1 + Math.sin(k * 60) * .15), .18 * sz * (1 + Math.sin(k * 60) * .15), len); bm.material.opacity = k < .8 ? .85 : (1 - k) * 4; core.scale.setScalar((1.5 + Math.sin(k * 40) * .4) * sz * Math.min(1, k * 3)); if (k > .25) emit(db.x, db.y, db.z + .4, col, 4, 3, .4, 0, .4, .8); var t2 = (k * 3) % 1; V.lerpVectors(ab, db, t2); var a2 = k * 40; emit(V.x + Math.cos(a2) * .35 * sz, V.y + Math.sin(a2) * .35 * sz, V.z + .3, 0xffffff, 2, .2, .3, 0, 0, .5); }); }
    if (f === 'bolt' && sz >= 2.2) return thunderStrike(ab, db, sz / 1.7, col, side);
    if (f === 'bolt') { for (var i = 0; i < 3; i++) { var pts = [], x0 = db.x + (i - 1) * .5, y0 = db.y + 7; for (var j = 0; j <= 8; j++) pts.push(new T.Vector3(x0 + (R() - .5) * .8 * (j % 2 ? 1 : -1) * (1 - j / 8) + (db.x - x0) * j / 8, y0 - (y0 - db.y) * j / 8, db.z + .3)); var ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: col, transparent: true, blending: T.AdditiveBlending })); battle.add(ln); L.push(ln); ln.visible = false; ln.userData.t0 = i * .12; }
      var gl = fxSpr('glow', col, db.x, db.y, db.z + .4, 3 * sz); L.push(gl);
      return ph(.65, function (k) { L.forEach(function (o) { if (o.isLine) { o.visible = k > o.userData.t0 && Math.sin(k * 70 + o.userData.t0 * 9) > -.3; } }); gl.material.opacity = Math.abs(Math.sin(k * 30)); postMat.uniforms.uFlash.value = Math.max(postMat.uniforms.uFlash.value, Math.sin(k * 30) > .8 ? .35 : 0); if (R() < .6) emit(db.x, db.y, db.z + .4, col, 5, 4, .3, 0, .6); }); }
    if ((f === 'jet' || f === 'flames') && sz >= 2.2 && (col >> 16) > 0xd0 && (col & 0xff) < 0x60 && ((col >> 8) & 0xff) < 0xc0) return fireStream(ab, db, sz / 1.7, col, side);
    if (f === 'jet' || f === 'flames' && side) { var n0 = f === 'flames' ? 'glow' : 'glow'; return ph(.6, function (k) { for (var i = 0; i < 4; i++) { var t = Math.min(1, k * 1.4 - i * .05); if (t < 0) continue; V.lerpVectors(ab, db, t); emit(V.x, V.y + Math.sin(t * 3.14) * .2, V.z + .4, col, 6, .5 * sz, .4, f === 'flames' ? -2 : 1, .35 * sz); var gj = fxSpr('glow', col, V.x, V.y, V.z + .4, .5 * sz); L.push(gj); } L.forEach(function (o) { o.material.opacity *= .82; }); if (k > .5) emit(db.x, db.y, db.z + .4, col, 6, 3 * sz, .5, f === 'flames' ? -2 : 1, .5); }); }
    if (f === 'leaves' && sz >= 2.2) return leafStorm(ab, db, sz / 1.7, col, side);
    if ((f === 'stars' || f === 'hearts') && sz >= 2.2) return fairyStrike(ab, db, sz / 1.7, col, side, f === 'hearts');
    if (f === 'shards' || f === 'leaves' || f === 'stars' || f === 'notes') { var kd = f === 'leaves' ? 'leaf' : f === 'stars' ? 'star' : f === 'notes' ? 'note' : 'shard', S = [];
      for (var i2 = 0; i2 < 9; i2++) { var s = fxSpr(kd, col, ab.x, ab.y, ab.z + .4, .45 * sz); s.userData.o = new T.Vector3((R() - .5) * 1.6, (R() - .5) * 1.4, R() * .5); s.userData.t0 = i2 * .05; S.push(s); L.push(s); }
      return ph(.7, function (k) { S.forEach(function (s) { var t = Math.max(0, Math.min(1, (k - s.userData.t0) * 1.6)); V.lerpVectors(ab, db, t); var o = s.userData.o, w = Math.sin(t * 3.14); s.position.set(V.x + o.x * w, V.y + o.y * w + .1, V.z + .4 + o.z); s.material.rotation = t * 9 * (kd === 'leaf' || kd === 'star' ? 1 : 0) + (kd === 'shard' ? Math.atan2(dir.y, dir.x) - 1.57 : 0); s.material.opacity = t >= 1 ? 0 : 1; if (t >= 1 && !s.userData.hit) { s.userData.hit = 1; emit(db.x + o.x * .3, db.y + o.y * .3, db.z + .4, col, 6, 2.5, .35, 0, .2); } }); }); }
    if (f === 'meteor' && sz >= 2) return meteorStrike(ab, db, sz / 1.7, col, side);
    if (f === 'boulder' && sz >= 2) return meteorStrike(ab, db, sz / 1.7, col, side, 1);
    if (f === 'boulder' || f === 'meteor') { var Bs = [], mat = f === 'meteor' ? new T.MeshBasicMaterial({ color: col }) : std(col, { flatShading: true });
      for (var i3 = 0; i3 < (f === 'meteor' ? 4 : 5); i3++) { var b = new T.Mesh(G('fxrock', function () { return new T.IcosahedronGeometry(.3, 0); }), mat); b.scale.setScalar(sz * (.7 + R() * .6)); b.userData.o = new T.Vector3((R() - .5) * 1.6, 0, (R() - .5) * .8); b.userData.t0 = i3 * .09; battle.add(b); Bs.push(b); L.push(b); if (f === 'meteor') { var gw = fxSpr('glow', col, 0, 0, 0, 1.6 * sz); b.add(gw); } }
      return ph(.8, function (k) { Bs.forEach(function (b) { var t = Math.max(0, Math.min(1, (k - b.userData.t0) * 2)), o = b.userData.o; b.position.set(db.x + o.x + (f === 'meteor' ? (1 - t) * 3 : 0), db.y + (1 - t * t) * 6, db.z + o.z + .3); b.rotation.x += .2; b.rotation.y += .15; b.visible = t < 1; if (t >= 1 && !b.userData.hit) { b.userData.hit = 1; emit(b.position.x, db.y - .3, b.position.z, f === 'meteor' ? col : 0xb0a080, 14, 3, .6, -4, .3); camShake = .14; } }); }); }
    if (f === 'quake' && sz >= 2.2) return quakeStrike(ab, db, sz / 1.7, col, side);
    if (f === 'quake') { var gr = new T.Mesh(G('fxquake', function () { return new T.RingGeometry(.5, 1, 40); }), new T.MeshBasicMaterial({ color: col, transparent: true, side: T.DoubleSide, depthWrite: false })); gr.rotation.x = -Math.PI / 2; gr.position.set(db.x, db.y - .9, db.z); battle.add(gr); L.push(gr);
      return ph(.8, function (k) { camShake = .3 * sz * (1 - k); gr.scale.setScalar(1 + k * 4 * sz); gr.material.opacity = 1 - k; if (R() < .7) emit(db.x + (R() - .5) * 3, db.y - .8, db.z + (R() - .5), col, 4, 2, .6, -5, .2); }); }
    if ((f === 'claw' || f === 'slash') && sz >= 2.2) return slashStrike(ab, db, sz / 1.7, col, side);
    if (f === 'claw' || f === 'slash') { var C = [], nC = f === 'claw' ? 3 : 1;
      for (var i4 = 0; i4 < nC; i4++) { var cs = fxSpr('slash', col, db.x + (i4 - 1) * .32, db.y + .2, db.z + .6, 0); cs.material.rotation = f === 'claw' ? -.9 : -.6; C.push(cs); L.push(cs); }
      return ph(.45, function (k) { C.forEach(function (c, i) { var t = Math.max(0, Math.min(1, (k - i * .06) * 3)); c.scale.set(2.4 * sz * t, (f === 'claw' ? .5 : .9) * sz, 1); c.material.opacity = t < 1 ? 1 : Math.max(0, 1 - (k - .4) * 6); }); if (k < .3) emit(db.x, db.y, db.z + .5, col, 3, 3, .3, 0, .6); }); }
    if (f === 'bite') { var top = fxSpr('shard', 0xffffff, db.x, db.y + 1, db.z + .7, .8 * sz), bot = fxSpr('shard', 0xffffff, db.x, db.y - 1, db.z + .7, .8 * sz), T2 = [];
      for (var i5 = -2; i5 <= 2; i5++) { var tt = fxSpr('shard', col, db.x + i5 * .28, db.y + .9, db.z + .7, .45 * sz); tt.userData.i = i5; tt.userData.up = 1; T2.push(tt); var tb = fxSpr('shard', col, db.x + i5 * .28, db.y - .9, db.z + .7, .45 * sz); tb.userData.i = i5; tb.userData.up = -1; T2.push(tb); }
      L.push(top, bot); T2.forEach(function (o) { L.push(o); }); top.visible = bot.visible = false;
      return ph(.5, function (k) { var c = k < .45 ? k / .45 : 1, y = (1 - c * c) * .9 + .12; T2.forEach(function (o) { o.position.y = db.y + o.userData.up * y; o.material.opacity = k < .8 ? 1 : (1 - k) * 5; }); if (c >= 1 && !L.hit) { L.hit = 1; emit(db.x, db.y, db.z + .5, col, 30, 4, .4, 0, .3); camShake = .18; } }); }
    if (f === 'punch' && sz >= 2.3) return punchStrike(ab, db, sz / 1.7, col, side);
    if (f === 'punch') { var fs = fxSpr('fist', col, db.x, db.y + .1, db.z + .9, 0), st = fxSpr('star', 0xffffff, db.x, db.y, db.z + .8, 0); L.push(fs, st);
      return ph(.45, function (k) { var c = Math.min(1, k * 4); fs.scale.setScalar(1.3 * sz * (1.6 - c * .6)); fs.material.opacity = k < .6 ? 1 : (1 - k) * 2.5; st.scale.setScalar(k > .2 ? 2.4 * sz * (k - .2) * 2 : 0); st.material.rotation = k * 3; st.material.opacity = 1 - k; if (k > .22 && !L.hit) { L.hit = 1; ring(db.x, db.y, db.z + .6, col, 4 * sz); camShake = .2; } }); }
    if (f === 'tornado' && sz >= 2) return tornadoStrike(ab, db, sz / 1.7, col, side);
    if (f === 'tornado') return ph(1.2, function (k) { for (var i = 0; i < 10; i++) { var a = k * 34 + i * .63, h = ((k * 2.6 + i * .1) % 1); emit(db.x + Math.cos(a) * (.35 + h * 1.3) * sz, db.y - 1.1 + h * 3.4, db.z + .4 + Math.sin(a) * .6, i % 3 ? col : 0xffffff, 1, .2, .45, 0, 0, .7); } camShake = Math.max(camShake, .04); });
    if (f === 'wave') { if ((col & 0xff) > 0x90) return surfWave(ab, db, sz, col, side); f = 'wave0'; }   /* vague d'eau = vraie vague 3D ; vague de chaleur = l'ancienne */
    if (f === 'wave0') { var wv = new T.Mesh(G('fxwave', function () { var g = new T.PlaneGeometry(1, 1, 16, 4), p = g.attributes.position; for (var i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * .04 + (p.getY(i) + .5) * (p.getY(i) + .5) * -.3); return g; }), new T.MeshBasicMaterial({ color: col, map: waveTex(), transparent: true, side: T.DoubleSide, depthWrite: false })); battle.add(wv); L.push(wv);
      return ph(.8, function (k) { V.lerpVectors(ab, db, Math.min(1, k * 1.2)); wv.position.set(V.x, db.y - .3 + Math.sin(k * 3.14) * .5, V.z + .6); wv.scale.set(3.4 * sz, 2.4 * sz * Math.sin(Math.min(1, k * 1.3) * 3.14 * .5 + .4), 1); wv.material.opacity = .75 * (1 - Math.max(0, k - .7) * 3.3); emit(V.x + (R() - .5) * 2.4 * sz, db.y + .6, V.z + .6, 0xffffff, 3, 1.5, .4, 3, .3); emit(V.x + (R() - .5) * 3 * sz, db.y - .6 + R() * 1.6 * sz, V.z + .9, 0xe8f8ff, 4, 1.2, .6, 2, .4, 1.3); }); }
    if (f === 'blizzard' && sz >= 2.2) return blizzardStrike(ab, db, sz / 1.7, col, side);
    if (f === 'blizzard') return ph(.85, function (k) { for (var i = 0; i < 6; i++) emit(db.x - 3 + R() * 1.5, db.y - 1 + R() * 2.8, db.z + .2 + R(), col, 1, 0, .6, 0, 0); var p = B.pv; for (var j = 0; j < 6; j++) { var q = p[(B.pi - 1 - j + p.length) % p.length]; q.vx = 6 * sz; q.vy = -.6; } if (R() < .3) emit(db.x, db.y, db.z + .5, 0xffffff, 5, 2, .4, 0, .8); });
    if ((f === 'psy' || f === 'shadow') && sz >= 2) return mindStrike(ab, db, sz / 1.7, col, side, f);
    if (f === 'psy') { var Rg = []; for (var i6 = 0; i6 < 3; i6++) { var rr = new T.Mesh(G('shock', function () { return new T.RingGeometry(.6, .78, 40); }), new T.MeshBasicMaterial({ color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); rr.position.set(db.x, db.y, db.z + .6); rr.quaternion.copy(bcam.quaternion); rr.userData.t0 = i6 * .15; battle.add(rr); Rg.push(rr); L.push(rr); }
      var ud = UA(side === 'foe' ? B.me : B.foe);
      return ph(.8, function (k) { Rg.forEach(function (r) { var t = ((k - r.userData.t0) * 2) % 1; if (k < r.userData.t0) t = 0; r.scale.setScalar((2.6 - t * 2.2) * sz); r.material.opacity = t; }); ud.sx = 1 + Math.sin(k * 40) * .06; ud.sy = 1 - Math.sin(k * 40) * .06; ud.glowC = col; ud.glow = .3 + Math.sin(k * 20) * .2; }).then(function () { ud.sx = ud.sy = 1; ud.glow = 0; }); }
    if (f === 'bubbles') return ph(.8, function (k) { for (var i = 0; i < 2; i++) { var t = ((k * 1.6 + i * .5) % 1); V.lerpVectors(ab, db, t); emit(V.x + Math.sin(t * 9 + i) * .25, V.y + Math.sin(t * 3.14) * .4, V.z + .5, col, 1, .1, .5, .3, .1); var bs = fxSpr('glow', col, V.x, V.y + .2, V.z + .5, .3 * sz); L.push(bs); } L.forEach(function (o) { o.material.opacity *= .9; }); if (k > .6 && R() < .5) emit(db.x, db.y, db.z + .5, 0xffffff, 6, 2, .3, 0, .4); });
    if (f === 'poison' && sz >= 2) return poisonStrike(ab, db, sz / 1.7, col, side);
    if (f === 'poison') return ph(.8, function (k) { if (R() < .8) emit(db.x + (R() - .5) * 1.6, db.y - .8, db.z + .4 + R() * .3, col, 2, .4 * sz, .9, -2.5, .2); if (R() < .25) { var sk = fxSpr('skull', col, db.x + (R() - .5), db.y + .3, db.z + .7, .4 * sz); L.push(sk); } L.forEach(function (o) { o.position.y += .02; o.material.opacity *= .97; }); });
    if (f === 'drain') return ph(.85, function (k) { for (var i = 0; i < 3; i++) { var t = ((k * 2 + i * .33) % 1); V.lerpVectors(db, ab, t); emit(V.x + Math.sin(t * 12 + i) * .3, V.y + Math.sin(t * 3.14) * .6, V.z + .5, col, 1, .1, .25, 0, 0); } UA(side === 'foe' ? B.foe : B.me).glow = Math.sin(k * 3.14) * .4; });
    if (f === 'powder') return ph(.85, function (k) { for (var i = 0; i < 3; i++) emit(db.x + (R() - .5) * 2 * sz, db.y + 1.4 - R() * .5, db.z + .5, col, 1, .2, 1.2, 1.2, .1); });
    if (f === 'hearts') return ph(.85, function (k) { if (R() < .3) { var h = fxSpr('heart', col, db.x + (R() - .5) * 1.4, db.y - .2, db.z + .8, .5 * sz); h.userData.v = .6 + R() * .5; L.push(h); } L.forEach(function (o) { o.position.y += .02 * o.userData.v; o.scale.multiplyScalar(1.004); o.material.opacity = Math.max(0, o.material.opacity - .008); }); });
    if (f === 'flames') { var fg = fxSpr('glow', col, db.x, db.y, db.z + .6, 0); L.push(fg); return ph(1.1, function (k) { var e = Math.sin(Math.min(1, k * 1.2) * 3.14); fg.scale.setScalar(3.4 * sz * e); fg.material.opacity = e * .8; for (var i = 0; i < 9; i++) { var a = R() * 6.28, r = R() * .9 * sz; emit(db.x + Math.cos(a) * r, db.y - 1 + R() * .4, db.z + .5 + Math.sin(a) * r * .5, i % 3 ? col : 0xffe060, 1, 1.4 * sz, .7, -7, .2, i % 3 ? .9 : .55); } if (R() < .2) ring(db.x, db.y - .9, db.z + .3, col, 2.4 * sz); camShake = Math.max(camShake, .05 * e); }); }
    if (f === 'sound') return ph(.7, function (k) { if (R() < .35) ring(ab.x + dir.x * k, ab.y + dir.y * k, ab.z + .6, col, 1.6 * sz); if (R() < .25) { var nt = fxSpr('note', col, ab.x + dir.x * k, ab.y + dir.y * k + (R() - .5), ab.z + .7, .4 * sz); L.push(nt); } });
    if (f === 'shadow') { var sh = fxSpr('glow', 0x000000, db.x, db.y, db.z + .7, 0); sh.material.blending = T.NormalBlending; var rim = fxSpr('glow', col, db.x, db.y, db.z + .6, 0); L.push(rim, sh);
      return ph(.75, function (k) { var s = Math.sin(Math.min(1, k * 1.3) * 3.14 * .5) * 3 * sz; sh.scale.setScalar(s); rim.scale.setScalar(s * 1.25); sh.material.opacity = k < .7 ? .85 : (1 - k) * 2.8; rim.material.opacity = sh.material.opacity; if (R() < .5) emit(db.x + (R() - .5) * 2, db.y + (R() - .5) * 2, db.z + .5, col, 1, -1.5, .4, 0, 0); }); }
    if (f === 'buff') { var bu = UA(side === 'foe' ? B.foe : B.me), bb = side === 'foe' ? ab : ab; bu.glowC = col; return ph(.7, function (k) { bu.glow = Math.sin(k * 3.14) * .55; bu.sy = 1 + Math.sin(k * 3.14) * .1; for (var i = 0; i < 2; i++) emit(bb.x + (R() - .5) * 1.6, bb.y - .9, bb.z + .4, col, 1, .2, .8, -3.5, .1); if (R() < .15) ring(bb.x, bb.y - .6, bb.z + .3, col, 2 * sz); }).then(function () { bu.glow = 0; bu.sy = 1; }); }
    if (f === 'heal') { var hu = UA(side === 'foe' ? B.foe : B.me); hu.glowC = col; return ph(.8, function (k) { hu.glow = Math.sin(k * 3.14) * .5; if (R() < .6) { var p = fxSpr(R() < .5 ? 'star' : 'glow', col, ab.x + (R() - .5) * 1.4, ab.y - .6, ab.z + .6, .25 * sz); p.userData.v = 1; L.push(p); } L.forEach(function (o) { o.position.y += .03; o.material.opacity *= .975; }); }).then(function () { hu.glow = 0; }); }
    if (f === 'spin') return ph(.6, function (k) { for (var i = 0; i < 3; i++) { var a = k * 25 + i * 2.1; emit(db.x + Math.cos(a) * 1.1 * sz, db.y + Math.sin(a) * .6, db.z + .5, col, 1, .3, .3, 0, 0); } });
    return Promise.resolve();
  }
  var NOPROJ = { bubbles: 1, beam: 1, bolt: 1, boulder: 1, meteor: 1, quake: 1, wave: 1, blizzard: 1, tornado: 1, psy: 1, powder: 1, drain: 1, hearts: 1, sound: 1, shadow: 1, flames: 1, jet: 1, poison: 1, shards: 1, leaves: 1, stars: 1, notes: 1 };
  function mfx(id, M) { var x = (typeof MFX !== 'undefined' && MFX[id]) || null; if (x) return x; var t = M[1], c = (TYPEFX[t] || TYPEFX.normal)[0]; if (M[2] === 'X') return [M[6] && (M[6].self || M[6].heal) ? 'buff' : 'psy', c, 1]; return [M[2] === 'S' ? 'beam' : 'punch', c, 1]; }

  // ---------- EFFET DE TYPE À L'IMPACT (en plus de l'animation de l'attaque) : chaque type a sa signature ----------
  function spiral(c, col, n, rad, hgt, life, sz) { for (var i = 0; i < n; i++) { var a = R() * 6.28, r = rad * (.3 + R() * .7); var p = B.pv[B.pi]; B.pi = (B.pi + 1) % B.pv.length; p.x = c.x + Math.cos(a) * r; p.y = c.y - .8 + R() * .5; p.z = c.z + .4 + Math.sin(a) * r * .5; p.vx = -Math.sin(a) * 2.6; p.vz = Math.cos(a) * 1.3; p.vy = hgt * (.6 + R() * .6); p.l = p.l0 = life * (.6 + R() * .4); p.g = 0; var cc = new T.Color(col); p.r = cc.r; p.gg = cc.g; p.b = cc.b; p.s = (sz || .5) * (.5 + R()); } }
  function sprBurst(kind, col, c, n, spd, sz, dur, grav, spin) { var Ls = []; for (var i = 0; i < n; i++) { var s = fxSpr(kind, col, c.x, c.y, c.z + .6, sz * (.6 + R() * .7)); var a = R() * 6.28, b = (R() - .3) * 2.6; s.userData.v = new T.Vector3(Math.cos(a) * spd, b * spd * .6 + (grav ? spd * .5 : 0), Math.sin(a) * spd * .4); s.userData.r = (R() - .5) * (spin || 0); s.material.rotation = R() * 6; Ls.push(s); }
    return tw(dur, function (k) { Ls.forEach(function (s) { var v = s.userData.v; s.position.addScaledVector(v, .016); v.y -= (grav || 0) * .016; v.multiplyScalar(.985); s.material.rotation += s.userData.r * .016; s.material.opacity = 1 - k * k; }); }).then(function () { fxGone(Ls); }); }
  function boltLine(c, col, rad) { var pts = [], a = R() * 6.28, x0 = c.x + Math.cos(a) * rad, y0 = c.y + 1.6 + R(), x1 = c.x + (R() - .5) * .4, y1 = c.y - .2; for (var j = 0; j <= 7; j++) { var t = j / 7; pts.push(new T.Vector3(x0 + (x1 - x0) * t + (R() - .5) * .45 * (1 - t), y0 + (y1 - y0) * t, c.z + .7)); }
    var ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: col, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); battle.add(ln); return ln; }
  // TRAITS D'IMPACT façon animé : rayons fins qui jaillissent du point touché + éclair blanc au centre + 2e onde (chaque coup a du punch)
  var LINEG = null;
  function impactLines(c, col, k0) { LINEG = LINEG || new T.PlaneGeometry(1, 1).translate(.5, 0, 0); var L = [], n = 14, cam = bcam;
    for (var i = 0; i < n; i++) { var m = new T.Mesh(LINEG, new T.MeshBasicMaterial({ color: i % 3 ? col : 0xffffff, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, side: T.DoubleSide }));
      m.position.set(c.x, c.y, c.z + .6); m.quaternion.copy(cam.quaternion); m.rotateZ(i / n * 6.283 + R() * .3); m.userData.L = (1.6 + R() * 1.8) * k0; m.userData.w = .05 + R() * .07; m.renderOrder = 9; battle.add(m); L.push(m); }
    var core = fxSpr('glow', 0xffffff, c.x, c.y, c.z + .7, 0);
    return tw(.32, function (k) { var e = 1 - Math.pow(1 - k, 3); L.forEach(function (m) { var u = m.userData; m.scale.set(u.L * (.25 + e), u.w * (1 - k), 1); m.translateX(.0); m.material.opacity = (1 - k) * .95; });
      core.scale.setScalar(Math.sin(Math.min(1, k * 2.2) * 3.14) * 2.6 * k0); core.material.opacity = 1 - k; }).then(function () { fxGone(L.concat([core])); }); }
  function typeFx(type, c, big, ab) { var col = (TYPEFX[type] || TYPEFX.normal)[0], k0 = big ? 1.5 : 1, P = [];
    try { P.push(impactLines(c, col, k0)); setTimeout(function () { try { ring(c.x, c.y - .85, c.z + .25, 0xffffff, 3.2 * k0); emit(c.x, c.y - .85, c.z + .5, 0xe8dcc8, 18 * k0, 2.2, .7, 1.5, 1.1, .9); } catch (e) { } }, 60); } catch (e) { }
    var halo = fxSpr('glow', col, c.x, c.y, c.z + .5, 0); P.push(tw(.7, function (k) { halo.scale.setScalar(Math.sin(Math.min(1, k * 1.6) * 3.14) * 4.2 * k0); halo.material.opacity = (1 - k) * .9; }).then(function () { fxGone([halo]); }));
    switch (type) {
      case 'feu': emit(c.x, c.y, c.z + .5, 0xffd060, 50 * k0, 4.5, .6, 0, .5, .9); emit(c.x, c.y - .3, c.z + .5, 0xff5010, 40 * k0, 1.6, 1.2, -5, 1, .7); spiral(c, 0xff8a20, 40 * k0, 1.2, 3.5, 1.1, .7); ring(c.x, c.y - .8, c.z + .2, 0xff6a10, 4.5 * k0); break;
      case 'eau': for (var i = 0; i < 3; i++) setTimeout(function () { emit(c.x, c.y - .4, c.z + .5, 0x8fd4ff, 40 * k0, 5, .8, 9, .8, .6); }, i * 90); emit(c.x, c.y, c.z + .6, 0xffffff, 30 * k0, 2.5, .6, 4, 1, 1.2); ring(c.x, c.y - .8, c.z + .2, 0x60c0ff, 4 * k0); ring(c.x, c.y, c.z + .6, 0xffffff, 3 * k0); break;
      case 'plante': P.push(sprBurst('leaf', 0x70e050, c, 14 * k0, 4, .5, 1.1, 2, 8)); spiral(c, 0xb8ff80, 30 * k0, 1.3, 2.5, 1, .5); break;
      case 'elec': var Lb = []; for (var j = 0; j < 5; j++) Lb.push(boltLine(c, j % 2 ? 0xffffff : col, 1.4)); P.push(tw(.55, function (k) { Lb.forEach(function (l, q) { l.visible = Math.sin(k * 60 + q * 2) > -.2; }); if (Math.sin(k * 40) > .9) postMat.uniforms.uFlash.value = Math.max(postMat.uniforms.uFlash.value, .3); }).then(function () { fxGone(Lb); })); emit(c.x, c.y, c.z + .5, 0xfff080, 70 * k0, 6, .35, 0, .3, .4); break;
      case 'glace': P.push(sprBurst('shard', 0xd8f8ff, c, 16 * k0, 5, .55, .9, 3, 0)); emit(c.x, c.y, c.z + .5, 0xffffff, 40 * k0, 1.2, 1.4, -.3, 1.4, 1.3); ring(c.x, c.y - .8, c.z + .2, 0xb0f0ff, 4 * k0); break;
      case 'combat': ring(c.x, c.y, c.z + .7, 0xffffff, 5 * k0); setTimeout(function () { ring(c.x, c.y, c.z + .7, col, 6.5 * k0); }, 90); P.push(sprBurst('star', 0xffe080, c, 6, 4, .6, .7, 0, 6)); camShake = Math.max(camShake, .22); break;
      case 'poison': emit(c.x, c.y - .6, c.z + .5, 0xd070ff, 50 * k0, 1.2, 1.4, -2.5, 1.2, .8); P.push(sprBurst('skull', 0xc050ff, c, 3, 1.5, .55, 1.2, -1, 1)); break;
      case 'sol': case 'roche': emit(c.x, c.y - .8, c.z + .5, 0xc8a878, 60 * k0, 3, 1.1, 5, 1, 1.4); var Rk = []; for (var q = 0; q < 8 * k0; q++) { var rk = new T.Mesh(G('fxrock', function () { return new T.IcosahedronGeometry(.3, 0); }), std(0x9a8462, { flatShading: true })); rk.position.set(c.x, c.y - .5, c.z + .4); rk.scale.setScalar(.5 + R() * .7); rk.userData.v = new T.Vector3((R() - .5) * 6, 4 + R() * 4, (R() - .3) * 3); battle.add(rk); Rk.push(rk); }
        P.push(tw(1, function () { Rk.forEach(function (r) { r.position.addScaledVector(r.userData.v, .016); r.userData.v.y -= 14 * .016; r.rotation.x += .2; r.rotation.y += .14; if (r.position.y < .15) { r.position.y = .15; r.userData.v.multiplyScalar(.4); r.userData.v.y = Math.abs(r.userData.v.y) * .3; } }); }).then(function () { Rk.forEach(function (r) { battle.remove(r); }); })); camShake = Math.max(camShake, .3); break;
      case 'vol': P.push(sprBurst('slash', 0xffffff, c, 8, 3, 1.1, .7, 0, 10)); spiral(c, 0xe8f0ff, 50 * k0, 1.5, 3, .8, .4); break;
      case 'psy': for (var r2 = 0; r2 < 3; r2++) (function (d) { setTimeout(function () { ring(c.x, c.y, c.z + .7, d % 2 ? 0xffffff : col, (4 - d) * k0); }, d * 110); })(r2); spiral(c, 0xffa0e0, 40 * k0, 1.2, 1.2, 1, .5); break;
      case 'insecte': spiral(c, 0xd0f040, 60 * k0, 1.1, 2, .9, .45); P.push(sprBurst('glow', 0xb0e020, c, 8, 3, .35, .7, 0, 0)); break;
      case 'spectre': spiral(c, 0xa070ff, 60 * k0, 1.3, 2.2, 1.4, .8); emit(c.x, c.y, c.z + .5, 0x5020a0, 40 * k0, 1, 1.4, -1.5, 1.2, 1.4); break;
      case 'dragon': spiral(c, 0x8a60ff, 50 * k0, 1.4, 4, 1, .8); spiral(c, 0x60d0ff, 30 * k0, .9, 4.5, .9, .6); ring(c.x, c.y - .8, c.z + .2, 0x9070ff, 5 * k0); camShake = Math.max(camShake, .2); break;
      case 'tenebres': var dk = fxSpr('glow', 0x000000, c.x, c.y, c.z + .7, 0); dk.material.blending = T.NormalBlending; P.push(tw(.8, function (k) { dk.scale.setScalar(Math.sin(k * 3.14) * 3.6 * k0); dk.material.opacity = .85 * (1 - k); }).then(function () { fxGone([dk]); })); emit(c.x, c.y, c.z + .5, 0xff3050, 40 * k0, 3.5, .5, 0, .6, .5); break;
      case 'acier': emit(c.x, c.y, c.z + .6, 0xffffff, 70 * k0, 7, .3, 6, .2, .3); P.push(sprBurst('star', 0xe0e8ff, c, 5, 3, .7, .6, 0, 4)); ring(c.x, c.y, c.z + .7, 0xd8e4ff, 4 * k0); break;
      case 'fee': P.push(sprBurst(R() < .5 ? 'heart' : 'star', 0xffb0e0, c, 10 * k0, 2.5, .45, 1.2, -1, 2)); spiral(c, 0xffd0f0, 40 * k0, 1.2, 2, 1.1, .5); break;
      default: P.push(sprBurst('star', 0xffffff, c, 7, 3.5, .55, .7, 0, 5)); ring(c.x, c.y, c.z + .7, 0xffffff, 4 * k0);
    }
    return Promise.all(P); }
  // boule d'énergie avec traînée (attaques spéciales)
  function orbShot(a, b, col, dur, sz) { var core = fxSpr('glow', 0xffffff, a.x, a.y, a.z + .4, .9 * sz), aur = fxSpr('glow', col, a.x, a.y, a.z + .4, 2.2 * sz), V = new T.Vector3();
    return tw(dur, function (k) { var e = k * k * (3 - 2 * k); V.lerpVectors(a, b, e); V.y += Math.sin(e * 3.14) * .9; core.position.set(V.x, V.y, V.z + .4); aur.position.copy(core.position); var p = 1 + Math.sin(k * 50) * .15; core.scale.setScalar(.9 * sz * p); aur.scale.setScalar(2.2 * sz * p); aur.material.rotation = k * 8;
      emit(V.x, V.y, V.z + .4, col, 5, .7, .45, 0, .25 * sz, .7 * sz); emit(V.x, V.y, V.z + .4, 0xffffff, 2, .3, .25, 0, .1, .35 * sz); }).then(function () { fxGone([core, aur]); }); }
  // éclat d'impact : étoile de lumière qui jaillit + anneau, à la couleur de l'attaque
  var START = null;
  function starTex() { if (START) return START; var c = ART.cv(256, 256), x = c.getContext('2d'); x.translate(128, 128); var g = x.createRadialGradient(0, 0, 0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.85)'); g.addColorStop(.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256);
    x.fillStyle = '#fff'; for (var i = 0; i < 12; i++) { x.save(); x.rotate(i / 12 * 6.283 + (i % 2) * .1); var L = i % 2 ? 80 : 124; x.beginPath(); x.moveTo(-7, 0); x.lineTo(0, -L); x.lineTo(7, 0); x.fill(); x.restore(); } return (START = tex(c)); }
  function impactStar(p, col, sz) { sz = sz || 1; var m = new T.Sprite(new T.SpriteMaterial({ map: starTex(), color: col, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); m.position.set(p.x, p.y, p.z + .6); battle.add(m);
    var m2 = new T.Sprite(new T.SpriteMaterial({ map: starTex(), color: 0xffffff, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); m2.position.copy(m.position); battle.add(m2);
    return tw(.42, function (k) { var e = 1 - Math.pow(1 - k, 3); m.scale.setScalar((.4 + e * 3.6) * sz); m.material.rotation = k * .6; m.material.opacity = 1 - k; m2.scale.setScalar((.3 + e * 1.8) * sz); m2.material.rotation = -k * .9; m2.material.opacity = (1 - k) * .9; }).then(function () { battle.remove(m); battle.remove(m2); m.material.dispose(); m2.material.dispose(); }); }
  function attack0(side, mvId) { try { if (window.SND && SND.move) SND.move(mvId); } catch (e) { }
    if (mvId === 'tunnel') return tunnelFx(side, mvId);
    var M = MOVES[mvId], a = sideSpr(side), d = sideSpr(side === 'foe' ? 'me' : 'foe'), fx = TYPEFX[M[1]] || TYPEFX.normal, e = M[6] || {};
    var ua = UA(a), ud = UA(d), ab = a.userData.base, db = d.userData.base, dir = new T.Vector3().subVectors(db, ab);
    if (M[2] === 'X') { // attaque de statut : tourbillon + étincelles
      ua.glowC = fx[0];
      return tw(.7, function (k) { ua.ry = Math.sin(k * Math.PI) * 6.283 * (k < 1 ? 1 : 0); ua.oy = Math.sin(k * Math.PI) * .35; ua.glow = Math.sin(k * Math.PI) * .45; if (Math.random() < .5) emit(ab.x + (Math.random() - .5) * 1.6, ab.y + (Math.random() - .3) * 1.6, ab.z + .4, fx[0], 3, 1.2, .8, -1.5, .2); }).then(function () { resetUA(a); var X = mfx(mvId, M); return famFx(X[0], X[1], X[2], side, ab, db); });
    }
    var special = M[2] === 'S', big = e.acrit || e.anim || (M[3] || 0) >= 90;
    // 1) préparation : recul + écrasement (physique) / charge lumineuse (spéciale)
    ua.glowC = fx[0];
    var p1 = special
      ? tw(.6, function (k) { ua.glow = k * .6; ua.sx = 1 + Math.sin(k * 20) * .03; ua.sy = 1 + k * .08; for (var q = 0; q < 3; q++) { var an = Math.random() * 6.28, r = 2.2 * (1 - k) + .3; var p = B.pv[B.pi]; B.pi = (B.pi + 1) % B.pv.length; p.x = ab.x + Math.cos(an) * r; p.y = ab.y + Math.sin(an) * r; p.z = ab.z + .6; p.vx = -Math.cos(an) * r * 2.2; p.vy = -Math.sin(an) * r * 2.2; p.vz = 0; p.l = p.l0 = .4; p.g = 0; var cc = new T.Color(fx[0]); p.r = cc.r; p.gg = cc.g; p.b = cc.b; p.s = .5; } if (k > .5 && Math.random() < .2) ring(ab.x, ab.y, ab.z + .6, fx[0], 1.6); })
      : tw(.22, function (k) { ua.ox = -dir.x * .08 * k; ua.oz = -dir.z * .08 * k; ua.sx = 1 + k * .12; ua.sy = 1 - k * .12; ua.rz = (side === 'foe' ? -1 : 1) * k * .12; });
    return p1.then(function () {
      var X = mfx(mvId, M); if (NOPROJ[X[0]]) { ua.glow = .3; return famFx(X[0], X[1], X[2], side, ab, db).then(function () { ua.glow = 0; }); }
      if (special) { ua.glow = .2; ua.sx = ua.sy = 1; return orbShot(ab, db, fx[0], .55, big ? 1.3 : 1); }
      // 2) ruée vers la cible avec étirement
      return tw(.16, function (k) { var kk = k * k; ua.ox = dir.x * .55 * kk; ua.oz = dir.z * .55 * kk; ua.oy = Math.sin(k * 3.14) * .3; ua.sx = 1 - k * .1; ua.sy = 1 + k * .14; ua.rz = 0; });
    }).then(function () { var X = mfx(mvId, M); if (!NOPROJ[X[0]]) return famFx(X[0], X[1], X[2], side, ab, db); }).then(function () {
      // 3) impact : flash, onde de choc, recul de la cible, particules
      emit(db.x, db.y, db.z + .5, fx[0], big ? 140 : 70, big ? 5.5 : 3.8, .9, fx[1] === 'snow' ? -1 : fx[1] === 'up' ? 2 : -3, .8);
      emit(db.x, db.y, db.z + .5, 0xffffff, 25, 6, .25, 0, .2); impactStar(db, fx[0], big ? 1.6 : 1.1); typeFx(M[1], db, big, ab); emit(db.x, db.y, db.z + .4, fx[0], big ? 40 : 24, 1.2, 1.1, -.4, .8, 1.1);
      ring(db.x, db.y, db.z + .6, fx[0], big ? 4.5 : 3);
      if (e.anim === 'tooth' || e.anim === 'goldtooth') { emit(db.x, db.y + .5, db.z + .4, e.anim === 'goldtooth' ? 0xffd040 : 0xffffff, 160, 6.5, 1, 0, .3); ring(db.x, db.y, db.z + .7, 0xffffff, 6); }
      if (e.anim === 'sky') { B.beam.visible = true; B.beam.position.set(db.x, 6, db.z); B.beam.scale.set(3, 14, 3); B.beam.material.color.set(0xff8a30); }
      if (e.anim === 'chaos' || e.anim === 'omni' || e.anim === 'harmony') { emit(db.x, db.y, db.z, e.anim === 'harmony' ? 0xffb0f0 : 0xa020ff, 260, 7.5, 1.3, 0, 2); ring(db.x, db.y, db.z + .7, e.anim === 'harmony' ? 0xffb0f0 : 0xa020ff, 8); }
      postMat.uniforms.uFlash.value = big ? .55 : .28; camShake = big ? .25 : .12;
      return tw(.55, function (k) {
        ud.ox = dir.x * .12 * (1 - k) + Math.sin(k * 45) * .1 * (1 - k); ud.oz = dir.z * .12 * (1 - k); ud.rz = (side === 'foe' ? 1 : -1) * .25 * (1 - k) * Math.cos(k * 12);
        ud.sx = 1 + .12 * (1 - k) * Math.sin(k * 20); ud.sy = 1 - .1 * (1 - k) * Math.sin(k * 20);
        ud.glowC = 0xffffff; ud.glow = Math.sin(k * 30) > 0 && k < .7 ? .75 : 0;
        ua.ox *= .8; ua.oz *= .8; ua.oy *= .8; ua.sx += (1 - ua.sx) * .3; ua.sy += (1 - ua.sy) * .3; ua.glow *= .85;
        postMat.uniforms.uFlash.value *= .86; if (k > .6) B.beam.visible = false;
      });
    }).then(function () { resetUA(a); resetUA(d); B.beam.visible = false; });
  }


  // mottes de terre et cailloux qui volent (vrais petits morceaux, pas des étincelles)
  var CLODM = null;
  function clods(x, z, n, sp) { if (!CLODM) CLODM = [new T.MeshLambertMaterial({ color: 0x6a4a2a }), new T.MeshLambertMaterial({ color: 0x8a6a44 }), new T.MeshLambertMaterial({ color: 0x5a5048 })];
    var geo = G('clod', function () { return new T.DodecahedronGeometry(.09, 0); }), L = [];
    for (var i = 0; i < n; i++) { var m = new T.Mesh(geo, CLODM[i % 3]), a = Math.random() * 6.283, v = sp * (.4 + Math.random() * .6); m.position.set(x + (Math.random() - .5) * .5, .1, z + (Math.random() - .5) * .5); m.scale.setScalar(.6 + Math.random() * 1.6);
      m.userData.v = new T.Vector3(Math.cos(a) * v * .45, v * (.8 + Math.random() * .6), Math.sin(a) * v * .45); battle.add(m); L.push(m); }
    var last = 0; tweens.push({ t: 0, d: 1.3, f: function (k) { var dt = (k - last) * 1.3; last = k; L.forEach(function (m) { var v = m.userData.v; v.y -= 18 * dt; m.position.addScaledVector(v, dt); if (m.position.y < .05) { m.position.y = .05; v.multiplyScalar(.3); v.y = Math.abs(v.y) * .3; } m.rotation.x += dt * 9; m.rotation.z += dt * 7; if (k > .75) m.scale.multiplyScalar(.9); }); }, done: function () { L.forEach(function (m) { battle.remove(m); }); } }); }
  // TUNNEL EXPRESS (un seul tour) : il creuse, file sous terre jusqu'à l'ennemi, jaillit sous lui et retombe dessus
  function tunnelFx(side, mvId) {
    var a = sideSpr(side), d = sideSpr(side === 'foe' ? 'me' : 'foe'), ua = UA(a), ud = UA(d), ab = a.userData.base, db = d.userData.base, hh = a.userData.hh || 1, dir = new T.Vector3().subVectors(db, ab), DIRT = 0x8a6040, deep = -hh * 2.6 - 1;
    function dirt(x, z, n, sp) { clods(x, z, Math.max(1, n >> 2), sp); if (Math.random() < .5) emit(x, .15, z, 0x6a5030, 2, sp * .3, .5, -2, .4); }
    ring(ab.x, .08, ab.z, DIRT, 2.2);
    return tw(.55, function (k) { ua.oy = deep * k * k; ua.rz = Math.sin(k * 40) * .15 * (1 - k); ua.sx = 1 + Math.sin(k * 30) * .06; if (Math.random() < .8) dirt(ab.x, ab.z, 6, 2.5); camShake = .06; })
      .then(function () { if (window.SND) try { SND.impact('seisme', 1); } catch (e) { }
        return tw(.6, function (k) { var x = ab.x + dir.x * k, z = ab.z + dir.z * k; ua.ox = dir.x * k; ua.oz = dir.z * k; ua.oy = deep; if (Math.random() < .9) dirt(x, z, 5, 1.6); camShake = .05; }); })
      .then(function () { ring(db.x, .08, db.z, DIRT, 3.5); clods(db.x, db.z, 26, 7); postMat.uniforms.uFlash.value = .15; camShake = .2;
        ud.oy = 0; return tw(.32, function (k) { ua.ox = dir.x; ua.oz = dir.z; ua.oy = deep + (hh * 3.2 - deep) * Math.sin(k * Math.PI / 2); ua.sy = 1.15; ua.sx = .9; ua.ry = k * 6.283; ud.oy = Math.sin(k * Math.PI) * .9; ud.rz = (side === 'foe' ? 1 : -1) * k * .4; }); })
      .then(function () { return tw(.18, function (k) { ua.oy = hh * 3.2 * (1 - k * k) + .2 * k; ua.sy = 1.2 - k * .3; ua.sx = .9 + k * .3; ua.ry = 0; ud.oy = .9 * (1 - k); }); })
      .then(function () { // gros coup vers le bas
        clods(db.x, db.z, 22, 6); emit(db.x, db.y, db.z + .5, 0xffffff, 30, 6, .25, 0, .2); impactStar(db, 0xffc070, 1.6); typeFx('sol', db, true, ab); ring(db.x, .08, db.z, 0xffd090, 5);
        postMat.uniforms.uFlash.value = .5; camShake = .3;
        return tw(.45, function (k) { ud.sy = 1 - .35 * (1 - k) * Math.abs(Math.cos(k * 8)); ud.sx = 1 + .25 * (1 - k); ud.glowC = 0xffffff; ud.glow = Math.sin(k * 30) > 0 && k < .6 ? .7 : 0; ua.oy = .2 + Math.sin(k * Math.PI) * hh * .6; postMat.uniforms.uFlash.value *= .85; }); })
      .then(function () { return tw(.45, function (k) { ua.ox = dir.x * (1 - k); ua.oz = dir.z * (1 - k); ua.oy = Math.sin(k * Math.PI) * hh * 1.2; ua.sx = ua.sy = 1; }); })
      .then(function () { resetUA(a); resetUA(d); });
  }
  function hitStatus(side, col) { var s = sideSpr(side), u = UA(s), b = s.userData.base; u.glowC = col; emit(b.x, b.y, b.z + .3, col, 50, 2.5, .8, 1, 1); return tw(.6, function (k) { u.glow = Math.abs(Math.sin(k * 15)) * .5; u.sx = 1 + Math.sin(k * 30) * .03; }).then(function () { resetUA(s); }); }
  function statFx(side, up) { var s = sideSpr(side), u = UA(s), b = s.userData.base; u.glowC = up ? 0xff6060 : 0x6080ff; for (var i = 0; i < 8; i++) emit(b.x + (Math.random() - .5) * 1.6, b.y + (up ? -1 : 1), b.z + .4, up ? 0xff6060 : 0x6080ff, 6, .5, 1, up ? -3 : 3, .2); return tw(.7, function (k) { u.glow = Math.sin(k * 3.14) * .35; u.sy = 1 + (up ? 1 : -1) * Math.sin(k * 3.14) * .08; }).then(function () { resetUA(s); }); }
  function faint(side) { var s = sideSpr(side), u = UA(s); return tw(.7, function (k) { u.rz = (side === 'foe' ? 1 : -1) * k * .5; u.oy = -k * k * 2.4; u.op = 1 - k; u.sy = 1 - k * .3; }).then(function () { s.visible = false; s.userData.sh.visible = false; resetUA(s); }); }
  function enter(side) {
    var s = sideSpr(side), u = UA(s), b = s.userData.base; resetUA(s); u.k = .15; u.glow = 1; u.glowC = 0xffffff; s.visible = true; s.userData.sh.visible = true;
    emit(b.x, b.y, b.z + .3, 0xffffff, 70, 3.5, .6, 0, 1); ring(b.x, b.y, b.z + .4, 0xffffff, 3.5);
    return tw(.3, function (k) { u.k = .15 + k * .85; u.glow = 1 - k; u.glowC = 0xffffff; })
      .then(function () { return tw(.45, function (k) { u.sy = 1 - Math.sin(k * 3.14 * 2) * .12 * (1 - k); u.sx = 1 + Math.sin(k * 3.14 * 2) * .1 * (1 - k); u.oy = Math.abs(Math.sin(k * 3.14 * 2)) * .3 * (1 - k); }); })
      .then(function () { resetUA(s); });
  }
  // apparition d'un monstro sauvage : l'herbe haute bouge, s'écarte, et le monstro surgit (eau : éclaboussure ; grotte : poussière)
  var BLADEG = null;
  function bladeGeo() { if (BLADEG) return BLADEG; var g = new T.PlaneGeometry(1, 1, 1, 4); g.translate(0, .5, 0); var p = g.attributes.position; for (var i = 0; i < p.count; i++) { var y = p.getY(i); p.setX(i, p.getX(i) * (1 - y * .92)); p.setZ(i, y * y * .25); } g.computeVertexNormals(); return (BLADEG = g); }
  function grassClump(b, w) { var g = new T.Group(), cols = [0x4fa83c, 0x63bf48, 0x3f9032, 0x78cc52]; g.position.set(b.x, 0, b.z); var rr = .55 * w;
    for (var i = 0; i < 90; i++) { var a = i * 2.399, r = Math.sqrt((i + .5) / 90) * rr, m = new T.Mesh(bladeGeo(), new T.MeshLambertMaterial({ color: cols[i % 4], side: T.DoubleSide })); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r + .2); var h = (.55 + (i * 37 % 10) / 22) * w * .45; m.scale.set(.1 * w * (.8 + (i % 3) * .2), h * 1.3, 1); m.rotation.y = a + Math.PI / 2; m.userData.a = a; m.userData.r = r; m.userData.h = h; g.add(m); }
    battle.add(g); return g; }
  // grotte / volcan : un tas de rochers qui tremble puis éclate
  function rockClump(b, w, kind) { var g = new T.Group(), cols = kind === 'ash' ? [0x5a4a48, 0x6e5c56, 0x4a3c3a] : [0x6a6270, 0x7d7484, 0x58505e]; g.position.set(b.x, 0, b.z); var rr = .5 * w;
    for (var i = 0; i < 26; i++) { var a = i * 2.399, r = Math.sqrt((i + .5) / 26) * rr, m = new T.Mesh(G('rkc', function () { return new T.DodecahedronGeometry(.5, 0); }), std(cols[i % 3], { flatShading: true })); var s = (.18 + (i * 37 % 10) / 40) * w * (1 - r / rr * .5);
      m.position.set(Math.cos(a) * r, s * .35, Math.sin(a) * r + .2); m.scale.set(s, s * .8, s); m.rotation.set(i, i * 2.1, i * .7); m.userData = { a: a, r: r, rock: 1, y0: s * .35, s: s }; g.add(m); }
    if (kind !== 'ash') for (var j = 0; j < 5; j++) { var c = new T.Mesh(G('rkcr', function () { var q = new T.ConeGeometry(.16, .7, 5); q.translate(0, .35, 0); return q; }), new T.MeshLambertMaterial({ color: 0x8fd8ff, emissive: 0x3070c0, flatShading: true })); var a2 = j * 1.26 + .3; c.position.set(Math.cos(a2) * rr * .7, 0, Math.sin(a2) * rr * .7 + .2); c.rotation.set(Math.sin(j) * .5, 0, Math.cos(j) * .5); c.scale.setScalar(w * .35); c.userData = { a: a2, r: rr * .7, rock: 1, y0: 0, s: w * .35, cr: 1 }; g.add(c); }
    battle.add(g); return g; }
  function arrive(side) {
    var s = sideSpr(side), u = UA(s), b = s.userData.base, w = s.userData.w || 3, hh = s.userData.hh || 1, kind = B.kind || 'route', water = kind === 'water', dusty = /cave|ash|tower|legend|palais|nox|gym/.test(kind), rocky = /cave|ash|legend/.test(kind);
    resetUA(s); u.oy = -hh * 2.4 - 1; s.visible = true; s.userData.sh.visible = false;
    var gc = (!water && !dusty) ? grassClump(b, w) : rocky ? rockClump(b, w, kind) : null, bl = gc ? gc.children : [], t0 = 0;
    // 1) l'herbe (ou l'eau / la poussière) s'agite
    return tw(.9, function (k) { t0 += .016; if (gc) bl.forEach(function (m, i) { if (m.userData.rock) { var j = Math.min(1, k * 2) * .06 * w; m.position.y = m.userData.y0 + Math.abs(Math.sin(k * 40 + i)) * j; m.position.x = Math.cos(m.userData.a) * m.userData.r + Math.sin(k * 33 + i * 2) * j * .5; return; } m.rotation.z = Math.sin(k * 26 + i) * .22 * Math.min(1, k * 2); m.rotation.x = Math.sin(k * 19 + i * .7) * .12 * Math.min(1, k * 2); }); if (rocky) camShake = Math.max(camShake, .04 * k);
        if (Math.random() < .5) emit(b.x + (Math.random() - .5) * 1.8, .4, b.z + .3, water ? 0x9ad8ff : dusty ? 0xb8a890 : 0x6cc058, 2, 1.2, .5, water ? -4 : -2, .2);
        u.oy = -hh * 2.4 - 1 + Math.sin(k * 3.14) * .15; })
    // 2) ça s'écarte et le monstro surgit
      .then(function () { emit(b.x, .4, b.z + .3, water ? 0x9ad8ff : dusty ? 0xc8b8a0 : 0x7ad060, water ? 140 : 90, water ? 5 : 3.5, .9, water ? -6 : -3, 1.2); if (water) ring(b.x, .15, b.z + .2, 0xbfe8ff, 4); ring(b.x, b.y, b.z + .4, 0xffffff, 3);
        var y0 = u.oy; return tw(.55, function (k) { var e = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); u.oy = y0 * (1 - e); u.sy = 1 + Math.sin(k * 3.14) * .18; u.sx = 1 - Math.sin(k * 3.14) * .08;
          if (gc && rocky) bl.forEach(function (m) { var d = m.userData, f = k * (1.2 + (d.s % .3) * 4) * w * .55; m.position.x = Math.cos(d.a) * (d.r + f); m.position.z = Math.sin(d.a) * (d.r + f) + .2; m.position.y = d.y0 + Math.sin(Math.min(1, k * 1.4) * 3.14) * w * .5 * (1 - d.r / (w * .5)) ; m.rotation.x += .3; m.rotation.y += .2; if (k > .6) { m.material.transparent = true; m.material.opacity = 1 - (k - .6) / .4; } });
          else if (gc) bl.forEach(function (m) { var d = m.userData; m.position.x = Math.cos(d.a) * (d.r + k * 1.6 * w * .3); m.position.z = Math.sin(d.a) * (d.r + k * 1.6 * w * .3) + .2; m.rotation.z = 0; m.rotation.x = 0; m.rotateOnWorldAxis(new T.Vector3(-Math.sin(d.a), 0, Math.cos(d.a)), 0); m.rotation.order = 'YXZ'; m.rotation.set(-k * 1.25, d.a + Math.PI / 2, 0); m.scale.y = d.h * (1 - k * .5); m.material.transparent = true; m.material.opacity = 1 - Math.max(0, k - .55) / .45; }); }); })
      .then(function () { if (gc) { battle.remove(gc); gc.children.forEach(function (m) { m.material.dispose(); }); } s.userData.sh.visible = true; return tw(.3, function (k) { u.sy = 1 - Math.sin(k * 3.14) * .12; u.sx = 1 + Math.sin(k * 3.14) * .08; }); })
      .then(function () { resetUA(s); });
  }
  function levelFx(side) { var s = sideSpr(side), u = UA(s), b = s.userData.base; u.glowC = 0xffd040; ring(b.x, b.y - .8, b.z + .3, 0xffe060, 3.5); ring(b.x, b.y, b.z + .4, 0xffffff, 2.5);
    for (var i = 0; i < 12; i++) emit(b.x + (Math.random() - .5) * 1.8, b.y - 1, b.z + .4, i % 3 ? 0xffd040 : 0xffffff, 6, .6, 1.3, -3.5, .3);
    return tw(1.1, function (k) { u.glow = Math.sin(k * 3.14) * .6; u.oy = Math.abs(Math.sin(k * 3.14 * 2)) * .35 * (1 - k); u.sy = 1 + Math.sin(k * 3.14 * 2) * .1 * (1 - k); if (Math.random() < .6) emit(b.x + (Math.random() - .5) * 1.6, b.y - .9, b.z + .4, 0xffe080, 1, .3, 1, -4, .2); }).then(function () { resetUA(s); }); }
  function heal(side) { var s = sideSpr(side), u = UA(s), b = s.userData.base; u.glowC = 0x80ff90; emit(b.x, b.y - 1, b.z + .3, 0x80ff90, 60, 1.2, 1.1, -2, 1.5); return tw(.7, function (k) { u.glow = Math.sin(k * 3.14) * .35; }).then(function () { resetUA(s); }); }
  function throwBall(shakes, caught) {
    var b = B.foe.userData.base, st = new T.Vector3(-1.5, 1.4, 3), u = UA(B.foe);
    B.ball.visible = true;
    return tw(.55, function (k) { B.ball.position.set(st.x + (b.x - st.x) * k, st.y + (b.y - st.y) * k + Math.sin(k * 3.14) * 2.2, st.z + (b.z - st.z) * k); B.ball.rotation.z = -k * 12; })
      .then(function () { emit(b.x, b.y, b.z + .3, 0xff4060, 80, 3, .5, 0, .5); ring(b.x, b.y, b.z + .5, 0xff4060, 3); u.glowC = 0xff4060; return tw(.35, function (k) { u.k = 1 - k; u.glow = k; }); })
      .then(function () { B.foe.visible = false; B.foe.userData.sh.visible = false; return tw(.45, function (k) { B.ball.position.y = b.y + (.2 - b.y) * Math.min(1, k * 1.6) + Math.abs(Math.sin(k * 9)) * .3 * (1 - k); }); })
      .then(function () { var ch = Promise.resolve(); for (var i = 0; i < Math.min(3, shakes); i++) ch = ch.then(function () { return tw(.55, function (k) { B.ball.rotation.z = Math.sin(k * 6.28) * .5; }); }).then(function () { return tw(.3, function () { }); }); return ch; })
      .then(function () {
        if (caught) { emit(B.ball.position.x, .5, B.ball.position.z, 0xffe060, 90, 2.5, 1.2, -1, .3); ring(B.ball.position.x, .5, B.ball.position.z, 0xffe060, 2.5); return tw(.8, function () { }); }
        B.ball.visible = false; B.foe.visible = true; B.foe.userData.sh.visible = true; resetUA(B.foe); emit(b.x, b.y, b.z + .3, 0xffffff, 90, 4, .5, 0, 1); return tw(.3, function (k) { u.k = k; });
      });
  }
  function ballHide() { B.ball.visible = false; }
  // ---------- CINÉMATIQUES 3D DES ATTAQUES LÉGENDAIRES (3 à 5 s, caméra qui bouge, décor qui s'assombrit) ----------
  var LGEO = {};
  function lg(k, f) { return LGEO[k] || (LGEO[k] = f()); }
  function addM(geo, col, o) { o = o || {}; var m = new T.Mesh(geo, o.std ? new T.MeshStandardMaterial({ color: col, roughness: o.r === undefined ? .8 : o.r, metalness: o.mt || 0, flatShading: !!o.flat, emissive: o.em || 0 }) : new T.MeshBasicMaterial({ color: col, transparent: true, opacity: o.op === undefined ? 1 : o.op, blending: o.norm ? T.NormalBlending : T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); battle.add(m); return m; }
  function camAt(px, py, pz, lx, ly, lz) { bcam.position.set(px, py, pz); bcam.lookAt(lx, ly, lz); }
  function lerp3(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function dimScene(v) { var c = 1 - v; B.bg.material.color.setRGB(c, c * (1 - v * .15), c); if (battle.fog) { if (!B.fog0 || v === 0) B.fog0 = B.fog0 || battle.fog.color.clone(); battle.fog.color.copy(B.fog0).multiplyScalar(1 - v * .85); battle.fog.near = 22 + v * 6; if (v === 0) B.fog0 = null; } B.light.intensity = B.li0 * (1 - v * .6); }
  var GALT = null; function galTex2() { if (GALT) return GALT; var c = ART.cv(256, 256), x = c.getContext('2d'); x.translate(128, 128);
    var g = x.createRadialGradient(0, 0, 4, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.15, 'rgba(255,220,255,.9)'); g.addColorStop(.45, 'rgba(160,90,255,.45)'); g.addColorStop(1, 'rgba(20,0,60,0)'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256);
    for (var i = 0; i < 900; i++) { var a = i * .21, r = Math.pow(i / 900, .7) * 120, arm = (i % 3) * 2.094; x.fillStyle = ['#fff', '#ffd0ff', '#a0e0ff', '#ffe890'][i % 4]; x.globalAlpha = .4 + (i % 5) * .12; x.fillRect(Math.cos(a * .06 + arm + r * .045) * r, Math.sin(a * .06 + arm + r * .045) * r, 1.6, 1.6); }
    return (GALT = tex(c)); }
  function legendFx(kind, side) { try { return legendFx0(kind, side); } catch (e) { console.warn('cinématique', e); B.cin = false; B.bg.scale.set(1, 1, 1); try { dimScene(0); } catch (e2) { } return Promise.resolve(); } }
  function legendFx0(kind, side) {
    var a = sideSpr(side), d = sideSpr(side === 'foe' ? 'me' : 'foe'), ua = UA(a), ud = UA(d), ab = a.userData.base.clone(), db = d.userData.base.clone(), L = [], foeSide = side === 'foe';
    var C0 = [bcam.position.x, bcam.position.y, bcam.position.z]; B.cin = true; B.li0 = B.light.intensity; B.fog0 = battle.fog ? battle.fog.color.clone() : null; B.bg.scale.set(1, 1.3, 1);
    // caméra : derrière l'épaule de l'attaquant puis sur la cible
    var near = [ab.x + (foeSide ? 3 : -3.2), ab.y + 1.8, ab.z + (foeSide ? 5 : 5.6)], wide = [-1.5, 5.5, 13], onT = [db.x + (foeSide ? 2.5 : -2.5), db.y + 1.3, db.z + 4.5];
    function done() { fxGone(L); dimScene(0); B.cin = false; B.bg.scale.set(1, 1, 1); resetUA(a); resetUA(d); B.beam.visible = false; }
    function recoil(big) { emit(db.x, db.y, db.z + .5, 0xffffff, 120, 7, .5, 0, .6); postMat.uniforms.uFlash.value = .8; camShake = big ? .5 : .3;
      return tw(.6, function (k) { ud.ox = Math.sin(k * 45) * .18 * (1 - k); ud.rz = (foeSide ? -1 : 1) * .3 * (1 - k) * Math.cos(k * 12); ud.glowC = 0xffffff; ud.glow = Math.sin(k * 30) > 0 && k < .7 ? .8 : 0; postMat.uniforms.uFlash.value *= .9; }); }
    var p;
    if (kind === 'chaos') { // MASTRO : orbe de chaos rouge et noir qui grossit, éclairs, puis s'écrase sur la cible
      var orb = addM(lg('sph', function () { return new T.SphereGeometry(1, 28, 20); }), 0x200008, { std: 1, em: 0x500010, r: .3 }), hal = addM(lg('sph', 0), 0xff1030, { op: .5 }), core = addM(lg('sph', 0), 0xff5060, { op: .9 }); L.push(orb, hal, core);
      var rg = []; for (var i = 0; i < 3; i++) { var r = addM(lg('tor', function () { return new T.TorusGeometry(1.6, .05, 8, 60); }), i ? 0xff2040 : 0xffd040, { op: .8 }); r.rotation.set(i * 1.1, i * .7, 0); rg.push(r); L.push(r); }
      var top = new T.Vector3(ab.x + (foeSide ? -.5 : .5), ab.y + 2.8, ab.z - 1.2), pos = new T.Vector3();
      p = tw(1.6, function (k) { var e = ease(k); dimScene(e * .75); var c = lerp3(C0, near, e); camAt(c[0], c[1], c[2], ab.x, ab.y + 1.6 * e, ab.z); var s = .1 + e * .75 + Math.sin(k * 40) * .03;
          [orb, core, hal].forEach(function (m) { m.position.copy(top); }); orb.scale.setScalar(s); core.scale.setScalar(s * .45); hal.scale.setScalar(s * 1.5); hal.material.opacity = .35 + Math.sin(k * 30) * .15;
          rg.forEach(function (r, j) { r.position.copy(top); r.scale.setScalar(s * (1 + j * .2)); r.rotation.y += .08 + j * .03; r.rotation.x += .05; });
          ua.glowC = 0xff2040; ua.glow = e * .6; ua.sy = 1 + Math.sin(k * 25) * .03;
          if (Math.random() < .8) { var an = Math.random() * 6.28, rr = 4 - e * 2.5; emit(top.x + Math.cos(an) * rr, top.y + Math.sin(an) * rr * .6, top.z + Math.sin(an * 1.3), Math.random() < .3 ? 0xffd040 : 0xff2040, 2, .4, .5, 0, 0); }
          if (Math.random() < .12) { B.beam.visible = true; B.beam.material.color.set(0xff3050); B.beam.position.set(top.x + (Math.random() - .5) * 3, top.y + 4, top.z - 1); B.beam.scale.set(.6, 8, .6); camShake = .1; } else B.beam.visible = false; })
        .then(function () { B.beam.visible = false; SND.thunder && SND.thunder(); return tw(.55, function (k) { var e = k * k; pos.lerpVectors(top, db, e); pos.y += Math.sin(k * 3.14) * 1.5; [orb, core, hal].forEach(function (m) { m.position.copy(pos); }); rg.forEach(function (r) { r.position.copy(pos); r.rotation.z += .3; });
          var c = lerp3(near, wide, ease(k)); camAt(c[0], c[1], c[2], pos.x, pos.y, pos.z); emit(pos.x, pos.y, pos.z, 0xff2040, 6, 1, .5, 0, .4); }); })
        .then(function () { var bo = addM(lg('sph', 0), 0xff1030, { op: .9 }), bk = addM(lg('sph', 0), 0x100005, { norm: 1, op: .9 }); L.push(bo, bk); bo.position.copy(db); bk.position.copy(db); [orb, core, hal].forEach(function (m) { m.visible = false; }); rg.forEach(function (r) { r.visible = false; });
          ring(db.x, db.y, db.z + .7, 0xff2040, 10); ring(db.x, .3, db.z, 0xffd040, 12); emit(db.x, db.y, db.z, 0xff2040, 300, 9, 1.2, 0, 1.5); emit(db.x, db.y, db.z, 0x200010, 120, 5, 1.4, -1, 1); SND.slam && SND.slam();
          var rc = recoil(true); return Promise.all([rc, tw(1.1, function (k) { bo.scale.setScalar(.5 + k * 5); bo.material.opacity = .9 * (1 - k); bk.scale.setScalar(.3 + k * 3.6); bk.material.opacity = .85 * (1 - k * k); var c = lerp3(wide, onT, ease(k)); camAt(c[0], c[1], c[2], db.x, db.y, db.z); dimScene(.75 * (1 - k)); })]); });
    } else if (kind === 'harmony') { // MISTRO : piliers de lumière, pluie de cœurs et de pétales, halo doré sous la cible, rayon céleste
      var pil = []; for (var i2 = 0; i2 < 6; i2++) { var pm = addM(lg('cyl', function () { return new T.CylinderGeometry(.35, .35, 14, 16, 1, true); }), i2 % 2 ? 0xffb0f0 : 0xfff0a0, { op: 0 }); pil.push(pm); L.push(pm); }
      var halo = addM(lg('ringb', function () { return new T.RingGeometry(1.4, 1.9, 64); }), 0xffe080, { op: 0 }); halo.rotation.x = -Math.PI / 2; halo.position.set(db.x, .25, db.z); L.push(halo);
      var sp = []; for (var j = 0; j < 46; j++) { var s2 = fxSpr(j % 3 ? 'heart' : 'star', j % 2 ? 0xff90d0 : 0xfff0b0, ab.x, ab.y, ab.z, .35); s2.userData.a = j / 46 * 6.283; s2.userData.h = j * .13; sp.push(s2); L.push(s2); }
      p = tw(1.7, function (k) { var e = ease(k); dimScene(e * .45); var orbit = k * 2.2, R0 = 7.5; camAt(ab.x + Math.sin(orbit) * R0 * .6 + (foeSide ? 1 : -1), ab.y + 1.5 + e * 1.5, ab.z + Math.cos(orbit) * R0 * .5 + 3, ab.x, ab.y + 1, ab.z);
          pil.forEach(function (m, i) { var an = i / 6 * 6.283 + k * 2; m.position.set(ab.x + Math.cos(an) * 2.2, 7, ab.z + Math.sin(an) * 2.2); m.material.opacity = Math.min(.55, k * 1.2) * (.7 + Math.sin(k * 20 + i) * .3); m.scale.set(1, .2 + e, 1); });
          sp.forEach(function (s) { var u = s.userData, an = u.a + k * 5, r = 1.6 + Math.sin(k * 6 + u.h) * .4; s.position.set(ab.x + Math.cos(an) * r, ab.y - 1 + ((u.h + k * 4) % 4), ab.z + Math.sin(an) * r); s.material.rotation = k * 3 + u.h; });
          ua.glowC = 0xffd0f0; ua.glow = e * .6; ua.oy = Math.sin(k * 3.14) * .5; })
        .then(function () { SND.whoosh && SND.whoosh(); return tw(1.1, function (k) { var e = ease(k); var c = lerp3([ab.x + (foeSide ? 1 : -1), ab.y + 3, ab.z + 5], onT, e); camAt(c[0], c[1], c[2], db.x, db.y, db.z);
          sp.forEach(function (s, i) { var u = s.userData, t = Math.max(0, Math.min(1, e * 1.6 - i / 46 * .6)); s.position.set(ab.x + (db.x - ab.x) * t + Math.cos(u.a + k * 9) * (1 - t) * 1.6, ab.y + 2 + (db.y - ab.y - 2) * t + Math.sin(t * 3.14) * 2, ab.z + (db.z - ab.z) * t + Math.sin(u.a + k * 9) * (1 - t) * 1.6); s.visible = t < 1; });
          pil.forEach(function (m) { m.material.opacity *= .92; }); halo.material.opacity = e * .9; halo.scale.setScalar(.5 + e * 1.3); halo.rotation.z += .05;
          if (k > .5) { B.beam.visible = true; B.beam.material.color.set(0xfff0c0); B.beam.position.set(db.x, 7, db.z); B.beam.scale.set(10 * (k - .5) * 2, 15, 10 * (k - .5) * 2); } }); })
        .then(function () { ring(db.x, db.y, db.z + .7, 0xffb0f0, 9); emit(db.x, db.y, db.z, 0xffd0f0, 260, 7, 1.3, -1, 1.4); emit(ab.x, ab.y - .8, ab.z + .3, 0x90ffb0, 80, 1.5, 1.4, -2.5, 1.2); SND.chime && SND.chime();
          return Promise.all([recoil(false), tw(.9, function (k) { B.beam.material.opacity = .8 * (1 - k); halo.material.opacity = .9 * (1 - k); dimScene(.45 * (1 - k)); })]).then(function () { B.beam.material.opacity = .8; }); });
    } else if (kind === 'omni') { // OMNISTRO : galaxie qui tourne derrière lui, étoiles aspirées, rayon arc-en-ciel géant
      var gal = addM(lg('pl', function () { return new T.PlaneGeometry(1, 1); }), 0xffffff, { op: 0 }); gal.material.map = galTex2(); gal.material.needsUpdate = true; L.push(gal);
      var beam = addM(lg('bm', function () { var g = new T.CylinderGeometry(1, 1, 1, 24, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, .5); return g; }), 0xffffff, { op: 0 }), bcore = addM(lg('bm', 0), 0xffffff, { op: 0 }); L.push(beam, bcore);
      var gpos = new T.Vector3(ab.x, ab.y + .8, ab.z - 1.6), col = new T.Color();
      p = tw(1.7, function (k) { var e = ease(k); dimScene(e * .9); var c = lerp3(C0, wide, e); camAt(c[0], c[1] + e * 1.5, c[2] + e * 3, (ab.x + db.x) / 2, 1.2, (ab.z + db.z) / 2);
          gal.position.copy(gpos); gal.quaternion.copy(bcam.quaternion); gal.rotateZ(k * 4); gal.scale.setScalar(1 + e * 9); gal.material.opacity = e;
          for (var i = 0; i < 3; i++) { var an = Math.random() * 6.28, r = 8 * (1 - Math.random() * .3); col.setHSL(Math.random(), 1, .7); emit(gpos.x + Math.cos(an) * r, gpos.y + Math.sin(an) * r * .7, gpos.z + 1, col.getHex(), 1, .3, .7, 0, 0); }
          ua.glowC = col.setHSL(k * 3 % 1, 1, .7).getHex(); ua.glow = e * .7; ua.oy = e * .6; })
        .then(function () { SND.roar && SND.roar(a.userData.id); var dirv = new T.Vector3().subVectors(db, ab), len = dirv.length(); beam.position.copy(ab); beam.position.y += .6; beam.lookAt(db); bcore.position.copy(beam.position); bcore.quaternion.copy(beam.quaternion);
          return tw(1.4, function (k) { var g2 = Math.min(1, k * 4), w = (k < .8 ? g2 : (1 - k) * 5) * 1.1; beam.scale.set(w * (1 + Math.sin(k * 60) * .08), w * (1 + Math.sin(k * 60) * .08), len * g2); bcore.scale.set(w * .4, w * .4, len * g2);
            beam.material.color.setHSL(k * 4 % 1, 1, .6); beam.material.opacity = .75; bcore.material.opacity = .95; camShake = .35 * w; gal.rotateZ(.1); gal.material.opacity = 1 - k;
            var c = lerp3(wide.map(function (v, i) { return v + [0, 1.5, 3][i]; }), onT, ease(k)); camAt(c[0], c[1], c[2], db.x, db.y, db.z);
            if (g2 >= 1) { col.setHSL(Math.random(), 1, .7); emit(db.x, db.y, db.z + .4, col.getHex(), 14, 6, .8, 0, .6); } postMat.uniforms.uFlash.value = .15 + Math.random() * .15; }); })
        .then(function () { ring(db.x, db.y, db.z + .7, 0xffffff, 12); emit(db.x, db.y, db.z, 0xffffff, 300, 10, 1.1, 0, 1.5); return Promise.all([recoil(true), tw(.8, function (k) { dimScene(.9 * (1 - k)); })]); });
    } else if (kind === 'plume') { // QUETZALDRAK : tourbillon de vent et plumes dorées sacrées qui pleuvent en vagues sur la cible
      var fs = []; for (var f = 0; f < 60; f++) { var fe = fxSpr('leaf', f % 4 ? 0xffd040 : (f % 2 ? 0x40e0a0 : 0xff5060), ab.x, ab.y, ab.z, .5); fe.userData.a = f * 2.399; fe.userData.h = (f % 12) * .3; fe.userData.d = f / 60; fs.push(fe); L.push(fe); }
      var tor = addM(lg('cone', function () { var g = new T.CylinderGeometry(2.4, .5, 5, 24, 6, true); g.translate(0, 2.5, 0); return g; }), 0xc0fff0, { op: 0 }); tor.position.set(ab.x, 0, ab.z); L.push(tor);
      p = tw(1.4, function (k) { var e = ease(k); dimScene(e * .4); var c = lerp3(C0, near, e); camAt(c[0], c[1] + e, c[2], ab.x, ab.y + 1, ab.z); tor.material.opacity = Math.sin(k * 3.14) * .25; tor.rotation.y += .25;
          fs.forEach(function (s) { var u = s.userData, an = u.a + k * 10, r = .6 + (u.h + k * 3) % 2.2; s.position.set(ab.x + Math.cos(an) * r, (u.h + k * 4) % 4.5, ab.z + Math.sin(an) * r); s.material.rotation = an; s.scale.setScalar(.35 + e * .25); });
          ua.glowC = 0xffd040; ua.glow = e * .5; ua.oy = e * .4; })
        .then(function () { SND.whoosh && SND.whoosh(); var p0 = fs.map(function (s) { return s.position.clone(); }); var hits = 0;
          return tw(1.3, function (k) { var c = lerp3(near, onT, ease(k)); camAt(c[0], c[1], c[2], db.x, db.y, db.z); tor.material.opacity *= .9;
            fs.forEach(function (s, i) { var u = s.userData, t = Math.max(0, Math.min(1, k * 2 - u.d)); s.position.set(p0[i].x + (db.x - p0[i].x) * t + Math.cos(u.a) * (1 - t) * .8, p0[i].y + (db.y - p0[i].y) * t + Math.sin(t * 3.14) * 2.5, p0[i].z + (db.z - p0[i].z) * t); s.material.rotation = Math.atan2(db.y - p0[i].y, db.x - p0[i].x) + 1.57; s.visible = t < 1;
              if (t >= 1 && !u.hit) { u.hit = 1; hits++; emit(db.x, db.y, db.z + .4, 0xffd040, 5, 3, .4, 0, .4); if (hits % 8 === 0) { ud.ox = (Math.random() - .5) * .3; camShake = .12; } } }); }); })
        .then(function () { ring(db.x, db.y, db.z + .7, 0xffd040, 8); emit(db.x, db.y, db.z, 0xffe080, 200, 7, 1, -1, 1.2); return Promise.all([recoil(false), tw(.7, function (k) { dimScene(.4 * (1 - k)); })]); });
    } else { // TITANOLMEC : le sol se fend, une tête de pierre colossale tombe du ciel sur la cible
      var rock = new T.Mesh(lg('ico', function () { var g = new T.IcosahedronGeometry(1, 1), pp = g.attributes.position; for (var i = 0; i < pp.count; i++) { var x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), n = 1 + Math.sin(x * 5 + y * 3) * .08 + Math.cos(z * 4) * .06; pp.setXYZ(i, x * n * 1.05, y * n * 1.15, z * n * .95); } g.computeVertexNormals(); return g; }), new T.MeshStandardMaterial({ color: 0x8a7a60, roughness: .95, flatShading: true })); battle.add(rock); L.push(rock);
      var face = []; [[-.38, .25, .9, .17], [.38, .25, .9, .17], [0, -.05, 1, .2], [0, -.45, .86, .3]].forEach(function (q, i) { var m = new T.Mesh(lg('box', function () { return new T.BoxGeometry(1, 1, 1); }), new T.MeshStandardMaterial({ color: i < 2 ? 0x3a3020 : 0x6a5a44, roughness: 1, flatShading: true })); m.position.set(q[0], q[1], q[2]); m.scale.set(i === 3 ? q[3] * 2.4 : q[3] * 1.6, i === 2 ? q[3] * 1.8 : q[3], .25); rock.add(m); });
      var band = new T.Mesh(lg('band', function () { return new T.TorusGeometry(1.02, .12, 6, 20, Math.PI); }), new T.MeshStandardMaterial({ color: 0x5a8a50, roughness: .9, flatShading: true })); band.rotation.x = -.35; band.position.y = .5; rock.add(band);
      var crack = addM(lg('ringb', function () { return new T.RingGeometry(1.4, 1.9, 64); }), 0x1a0e04, { norm: 1, op: 0 }); crack.rotation.x = -Math.PI / 2; crack.position.set(db.x, .24, db.z); L.push(crack);
      var sky = new T.Vector3(db.x + (foeSide ? -2 : 2), 11, db.z - 2), low = [db.x + (foeSide ? 4.5 : -4.5), 1.7, db.z + 6.5];
      rock.scale.setScalar(2.2); rock.position.copy(sky); rock.rotation.y = foeSide ? .6 : -.6;
      p = tw(1.2, function (k) { var e = ease(k); dimScene(e * .5); var c = lerp3(C0, low, e); camAt(c[0], c[1], c[2], db.x, 1.5 + e * 1.4, db.z); camShake = .12 * e; crack.material.opacity = e * .8; crack.scale.setScalar(.3 + e * 1.6);
          ua.glowC = 0xd0a050; ua.glow = Math.sin(k * 20) > 0 ? .5 : .1; ua.sy = 1 - Math.sin(k * 3.14) * .1; if (Math.random() < .6) emit(db.x + (Math.random() - .5) * 5, .3, db.z + (Math.random() - .5) * 3, 0xb09a70, 3, 1.5, .6, -3, .3); })
        .then(function () { SND.whoosh && SND.whoosh(); return tw(.7, function (k) { var e = k * k * k; rock.position.set(sky.x + (db.x - sky.x) * e, sky.y + (db.y + .6 - sky.y) * e, sky.z + (db.z - sky.z) * e); rock.rotation.x = k * .4; camAt(low[0], low[1] + k * 1.5, low[2], rock.position.x, Math.min(3.2, rock.position.y * .5 + db.y * .5), rock.position.z); emit(rock.position.x, rock.position.y + 2, rock.position.z, 0xffd080, 3, .6, .4, 0, 1); }); })
        .then(function () { ring(db.x, .3, db.z, 0xd0a050, 14); ring(db.x, db.y, db.z + .7, 0xffffff, 8); emit(db.x, .4, db.z, 0xb09a70, 280, 8, 1.3, -6, 2); emit(db.x, 1, db.z, 0x6a5a44, 80, 6, 1.2, -9, 1.5); SND.slam && SND.slam(); camShake = .8;
          return Promise.all([recoil(true), tw(1.2, function (k) { rock.position.y = db.y + .6 + Math.sin(k * 3.14 * 3) * .15 * (1 - k); crack.scale.setScalar(1.9 + k * .6); var c = lerp3(low, onT, ease(k)); camAt(c[0], c[1], c[2], db.x, db.y, db.z); dimScene(.5 * (1 - k)); if (k > .6) { rock.material.transparent = true; rock.material.opacity = 1 - (k - .6) / .4; rock.children.forEach(function (m) { m.material.transparent = true; m.material.opacity = rock.material.opacity; }); } })]); });
    }
    return p.then(function () { return tw(.35, function (k) { var c = lerp3([bcam.position.x, bcam.position.y, bcam.position.z], [CAM0.x, CAM0.y, CAM0.z], ease(k)); camAt(c[0], c[1], c[2], .4, .55, -1.6); }); }).then(done, function (e) { done(); console.warn(e); });
  }
  var CAM0 = new T.Vector3(-.2, 2.8, 9.4);
  function battleIntro() { return tw(1.1, function (k) { var e = 1 - Math.pow(1 - k, 3); bcam.position.set(6 - 6.2 * e, 4 - 1.2 * e, 10 - .6 * e); bcam.lookAt(1.4 - 1.0 * e, 1.1 - .55 * e, -2.5 + .9 * e); }); }
  // fin de combat façon jeux récents : le dresseur revient en courant sur son terrain et parle
  function trainerBack(look, look2) { try { if (B.foe2) { B.foe2.visible = false; if (B.foe2.userData.sh) B.foe2.userData.sh.visible = false; } } catch (e) { } hideMon('foe');
    tr3Clear('tr3'); tr3Clear('tr3b'); var ms = [];
    try { var a = tr3(look, 'foe'); if (a) { B.tr3 = a; ms.push([a, look2 ? 2.4 : 3.1, -4.6]); } if (look2) { var b = tr3(look2, 'foe'); if (b) { B.tr3b = b; ms.push([b, 4.4, -4.3]); } } } catch (e) { console.warn(e); }
    if (!ms.length) return Promise.resolve();
    ms.forEach(function (q) { var m = q[0]; m.g.position.set(q[1] + 7, .18, q[2]); m.g.rotation.y = -Math.PI / 2; tr3Play(m, 'Jog_Fwd_Loop', false, 0); });
    return tw(.75, function (k) { var e = 1 - Math.pow(1 - k, 2.2); ms.forEach(function (q) { var m = q[0]; m.g.position.x = q[1] + 7 * (1 - e); if (k > .7) m.g.rotation.y = -Math.PI / 2 + (Math.PI / 2 - .35) * ((k - .7) / .3); }); })
      .then(function () { ms.forEach(function (q, i) { var m = q[0]; m.g.rotation.y = -.35; tr3Play(m, (m.L && m.L.mean) ? 'Idle_FoldArms_Loop' : 'Idle_Talking_Loop', false, .25); }); }); }
  function trainerGone() { tr3Clear('tr3'); tr3Clear('tr3b'); }
  function trainerOut() { if (B.tr3) { var m = B.tr3, m2 = B.tr3b; if (m2) { var a = B.duo ? DPOS.foe[0] : [3.1, -4.6], b = B.duo ? DPOS.foe[1] : [3.1, -4.6]; return Promise.all([tr3Throw(m, new T.Vector3(a[0], 1.3, a[1])), tw(.18, function () { }).then(function () { return tr3Throw(m2, new T.Vector3(b[0], 1.3, b[1])); })]).then(function () { return Promise.all([tr3Leave(m, 'tr3'), tr3Leave(m2, 'tr3b')]); }); }
    return tr3Throw(m, new T.Vector3(3.1, 1.4, -4.6)).then(function () { return tr3Leave(m, 'tr3'); }); } var t = B.trainer; if (!t.visible) return Promise.resolve(); return tw(.45, function (k) { t.position.x = 2.6 + k * 6; }).then(function () { t.visible = false; }); }
  function flash(v) { postMat.uniforms.uFlash.value = v; }
  function shake(side, n) { var s = sideSpr(side), u = UA(s); return tw(.4, function (k) { u.ox = Math.sin(k * 50) * .1 * (1 - k); }).then(function () { resetUA(s); }); }

  // ================================================================ RÉALISATEUR : caméra de combat qui bouge (gros plans, vue par-dessus l'épaule)
  var DIRP = null, DIRL = null, DIRK = 6, CL = new T.Vector3(.4, .55, -1.6), LOOK0 = new T.Vector3(.4, .55, -1.6);
  function shot(p, l, cut, k) { DIRP = p.clone(); DIRL = l.clone(); DIRK = k || 6; if (cut) { bcam.position.copy(DIRP); CL.copy(DIRL); bcam.lookAt(CL); } }
  function shotOff(cut) { DIRP = DIRL = null; DIRK = 3.2; if (cut) { bcam.position.copy(CAM0); CL.copy(LOOK0); bcam.lookAt(CL); } }
  function camTick(dt) { if (B.cin) { CL.copy(LOOK0); return; } var tp = DIRP, tl = DIRL;
    if (!tp) { tp = new T.Vector3(CAM0.x + Math.sin(clock * .35) * .25, CAM0.y + Math.sin(clock * .5) * .06, CAM0.z); tl = LOOK0; }
    var a = 1 - Math.exp(-dt * DIRK); bcam.position.lerp(tp, a); CL.lerp(tl, a); bcam.lookAt(CL); }
  // lumière de face pour bien voir les visages (posée une fois : pas de recompilation des shaders)
  function keyLight() { if (B.keyL) return B.keyL; var l = new T.PointLight(0xfff2e0, 0, 14, 1.4); battle.add(l); B.keyL = l; return l; }
  function keyOn(p, v) { var l = keyLight(); l.position.copy(p); l.intensity = v; if (!v && B.faceL) B.faceL.intensity = 0; }
  // lumière de visage : petite lampe douce juste devant la figure, à hauteur des yeux (le visage n'est plus jamais dans l'ombre de la casquette)
  function faceOn(hp, dir, v) { if (!B.faceL) { B.faceL = new T.PointLight(0xfff6ec, 0, 3.2, 1.2); battle.add(B.faceL); } B.faceL.position.set(hp.x + dir.x * .85, hp.y + .1, hp.z + dir.z * .85); B.faceL.intensity = v === undefined ? 1.8 : v; }
  // décor tout autour (on filme aussi vers l'arrière maintenant)
  // MONTAGNES EN RELIEF autour du terrain (avant : peintes à plat sur le fond) : brume de distance, neige au sommet
  function battleMountains() { if (B.mtn) return B.mtn; var g = new T.Group(), hs = 11; function Rn() { hs = (hs * 16807) % 2147483647; return hs / 2147483647; }
    var mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    for (var i = 0; i < 16; i++) { var a = i / 16 * 6.283 + Rn() * .3, r = 24 + Rn() * 4, h = 3.5 + Rn() * 5.5, w = 6 + Rn() * 5, geo = new T.ConeGeometry(w, h, 11, 7); geo.translate(0, h / 2 - .6, 0);
      var P = geo.attributes.position, col = []; for (var k = 0; k < P.count; k++) { var y = P.getY(k), q = (y + .6) / h, x = P.getX(k), z = P.getZ(k), n = (Math.sin(x * 1.1 + i) * Math.cos(z * .9 + i * 2) + Math.sin(x * 2.7 - z * 2.1) * .5) * (1 - q * .6) * w * .16; if (q > .02) { var ys = q > .7 ? .7 + (q - .7) * .45 : q; P.setX(k, x + n); P.setZ(k, z + n * .7); P.setY(k, ys * h - .6 + Math.sin(x * 2.3 + z * 1.7) * .5 * (1 - q)); } q = (P.getY(k) + .6) / (h * .835);
        col.push(q, 0, 0); }
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); geo.userData.q = col;
      var m = new T.Mesh(geo, mat); m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.rotation.y = Rn() * 6; g.add(m); }
    battle.add(g); B.mtn = g; B.mtnMat = mat; return g; }
  function paintMountains(kind) { var g = battleMountains(), on = /route|forest|desert|snow|beach|water/.test(kind); g.visible = on; if (!on) return;
    var C0 = { desert: [0xc8824a, 0xe0a060, 0xf0d0a0], snow: [0x8a98b0, 0xc8d4e8, 0xffffff], beach: [0x4a8a50, 0x7a8a70, 0xe8eef8], water: [0x4a8a50, 0x7a8a70, 0xe8eef8] }[kind] || [0x4f8a48, 0x7c8278, 0xf4f8ff];
    var a = new T.Color(C0[0]), b = new T.Color(C0[1]), c = new T.Color(C0[2]), t = new T.Color();
    g.children.forEach(function (m) { var q = m.geometry.userData.q, C = m.geometry.attributes.color; for (var k = 0; k < C.count; k++) { var v = q[k * 3]; if (v < .5) t.copy(a).lerp(b, v / .5); else if (v < .78) t.copy(b); else t.copy(b).lerp(c, Math.min(1, (v - .78) / .08)); C.setXYZ(k, t.r, t.g, t.b); } C.needsUpdate = true; }); }
  function bgAround() { if (!B.bgx) { B.bgx = 1; B.bg.geometry.dispose(); B.bg.geometry = new T.CylinderGeometry(30, 30, 22, 96, 1, true); B.bg.position.set(0, 7, -1); B.bg.material.side = T.BackSide; B.bg.material.needsUpdate = true; B.ground.geometry.dispose(); B.ground.geometry = new T.CircleGeometry(44, 72); }
    var mp = B.bg.material.map; if (mp && mp.repeat.x !== 4) { mp.wrapS = T.MirroredRepeatWrapping; mp.repeat.x = 4; mp.needsUpdate = true; } var gm = B.ground.material.map; if (gm) gm.repeat.set(14, 14); }
  function headOf(m) { var h = m.head || (m.head = handBone(m, 'Head')); var v = new T.Vector3(); if (h) h.getWorldPosition(v); else { v.copy(m.g.position); v.y += 2.2; } return v; }
  function fwdOf(m) { var r = m.g.rotation.y; return new T.Vector3(Math.sin(r), 0, Math.cos(r)); }
  // ---------- PLATEAU : gros plan du dresseur devant un ciel lumineux à rayons + traits de vitesse
  var STG = null;
  function stage() { if (STG) return STG; var g = new T.Group(); g.position.set(0, 0, 80);
    var mat = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: new T.Color(0xffb46a) }, uB: { value: new T.Color(0x7a3aa0) }, uC: { value: new T.Color(0xfff2c8) }, uS: { value: .2 }, uR: { value: 1 } }, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float uT,uS,uR; uniform vec3 uA,uB,uC; varying vec2 vUv; float h(float n){return fract(sin(n*91.7)*43758.5);}\n' +
        'void main(){ vec2 p=vUv-vec2(.5,.58); float r=length(p*vec2(1.8,1.)); vec3 c=mix(uB,uA,smoothstep(.05,.62,vUv.y)); c=mix(c,uB*.6,smoothstep(.45,1.,vUv.y)*.55);\n' +
        ' c+=uC*exp(-r*5.)*.55; float a=atan(p.y,p.x); float ry=pow(max(0.,sin(a*11.+uT*.5)),6.)+pow(max(0.,sin(a*17.-uT*.8)),10.)*.6; c+=uC*ry*smoothstep(1.,.05,r)*.18*uR;\n' +
        ' float row=floor(vUv.y*70.); float sp=.6+h(row)*1.6; float s=fract(vUv.x*.7+uT*sp+h(row+3.)); float ln=smoothstep(.86,1.,s)*step(.55,h(row+7.)); c+=mix(uC,vec3(1.),.5)*ln*uS*(.6+.4*h(row));\n' +
        ' c=mix(c,vec3(1.),uS*.12*smoothstep(.2,0.,abs(vUv.y-.42))); gl_FragColor=vec4(c,1.); }' });
    var bd = new T.Mesh(new T.PlaneGeometry(70, 40), mat); bd.position.set(0, 4, -9); g.add(bd);
    var fl = new T.Mesh(new T.CircleGeometry(9, 48), new T.MeshLambertMaterial({ color: 0xe8c8a0 })); fl.rotation.x = -Math.PI / 2; fl.position.y = .01; fl.receiveShadow = true; g.add(fl);
    battle.add(g); STG = { g: g, m: mat }; return STG; }
  var STGON = false;
  function fl1() { postMat.uniforms.uFlash.value = 1; tw(.4, function (k) { postMat.uniforms.uFlash.value = Math.min(postMat.uniforms.uFlash.value, (1 - k) * (1 - k)); }); }
  function stagePal(kind) { var u = stage().m.uniforms; var P = { boss: [0xff8a3a, 0x5a1f7a, 0xffd890], mean: [0xff4a50, 0x2a0a40, 0xffc0a0], norm: [0x60c0ff, 0x3a4ab0, 0xe8f4ff] }[kind] || [0xffa860, 0x6a2a90, 0xfff0c0]; u.uA.value.set(P[0]); u.uB.value.set(P[1]); u.uC.value.set(P[2]); }
  function place(m, x, z, ry, sc) { m.g.position.set(x, m.side === 'foe' ? .18 : 0, z); m.g.rotation.y = ry; if (sc) m.g.scale.setScalar(m.s0 * sc); }
  // 1) gros plan du dresseur (son visage bien éclairé) ; 2) toi de dos face à lui, traits de vitesse
  function trainerIntro(tr, long) { var st = stage(), m = B.tr3, m2 = B.tr3b; if (!m) return Promise.resolve(); STGON = true; B.stageOn = 1;
    stagePal(tr && tr.boss ? 'boss' : (m.L && m.L.mean) ? 'mean' : 'norm');
    var save = [m, m2].filter(Boolean).map(function (q) { return [q, q.g.position.clone(), q.g.rotation.y, q.g.scale.x]; });
    var hero = B.pl3 || tr3('hero', 'me'); if (hero) B.pl3 = hero;
    if (hero) hero.g.visible = false; if (m2) m2.g.visible = false;
    place(m, 0, 80, 0, 1.25); m.g.visible = true; tr3Play(m, (m.L && m.L.mean) ? 'Idle_FoldArms_Loop' : 'Idle_Talking_Loop', false, 0); m.mix.update(.05); m.g.updateMatrixWorld(true);
    var hp = headOf(m); st.m.uniforms.uS.value = .25; st.m.uniforms.uR.value = 1;
    var c0 = new T.Vector3(hp.x + .32, hp.y + .1, hp.z + 2.3), c1 = new T.Vector3(hp.x + .06, hp.y + .1, hp.z + 1.75), lk = new T.Vector3(hp.x, hp.y + .1, hp.z);
    shot(c0, lk, true); keyOn(new T.Vector3(hp.x + .6, hp.y + .25, hp.z + 2.2), 2.2); faceOn(hp, new T.Vector3(.15, 0, 1), 2.2); fl1();
    var dA = long ? 2.1 : 1.35;
    return tw(dA, function (k) { var e = k * k * (3 - 2 * k); bcam.position.lerpVectors(c0, c1, e); DIRP.copy(bcam.position); st.m.uniforms.uT.value = clock; }).then(function () {
      fl1(); m.g.scale.setScalar(m.s0 * 1.15);
      if (m2) { m2.g.visible = true; place(m2, 2.9, 77.2, -.25, 1.15); tr3Play(m2, 'Idle_FoldArms_Loop', false, 0); place(m, 1.1, 76.6, -.15, 1.15); } else place(m, 1.5, 76.8, -.25, 1.15);
      tr3Play(m, (m.L && m.L.mean) ? 'Idle_FoldArms_Loop' : 'Idle_Talking_Loop', false, .2);
      if (hero) { hero.g.visible = true; place(hero, -1.15, 81.6, Math.PI + .2, 1.2); tr3Play(hero, 'Idle_Loop', false, 0); }
      st.m.uniforms.uS.value = 1; st.m.uniforms.uR.value = .55; keyOn(new T.Vector3(1, 3.4, 83), 1.6);
      var b0 = new T.Vector3(-.4, 1.95, 85.4), b1 = new T.Vector3(-.15, 1.85, 84.8); shot(b0, new T.Vector3(.7, 1.45, 77), true);
      STG.end = function () { fl1(); STGON = false; B.stageOn = 0; keyOn(new T.Vector3(), 0); STG.end = null;
        save.forEach(function (q) { q[0].g.position.copy(q[1]); q[0].g.rotation.y = q[2]; q[0].g.scale.setScalar(q[3]); q[0].g.visible = true; });
        if (hero) { place(hero, -1.25, 4.5, -2.96, 1.12); hero.g.visible = true; } shotOff(true); };
      shot(b1, new T.Vector3(.7, 1.45, 77), false, .9); return tw(.45, function () { });
    }); }
  function stageEnd() { if (STG && STG.end) STG.end(); return tw(.05, function () { }); }
  // gros plan du dresseur sur le terrain (il parle), lumière de face
  function trainerShow() { var m = B.tr3; if (!m) return Promise.resolve(); m.mix.update(0); m.g.updateMatrixWorld(true); var hp = headOf(m), f = fwdOf(m), sd = new T.Vector3(f.z, 0, -f.x);
    var p = hp.clone().addScaledVector(f, 3.0).addScaledVector(sd, -.9); p.y = hp.y - .1; shot(p, new T.Vector3(hp.x, hp.y - .55, hp.z), true); keyOn(hp.clone().addScaledVector(f, 1.6).add(new T.Vector3(0, .6, 0)), 2.2); faceOn(hp, f, 1.8); return tw(.05, function () { }); }
  // gros plan d'un monstro (quand il sort ou rugit)
  function monClose(side, hold) { var s = sideSpr(side); if (!s || !s.userData.base) return Promise.resolve(); var b = s.userData.base, w = s.userData.w || 3, hh = s.userData.hh || 1;
    var dir = side === 'foe' ? new T.Vector3(-.55, 0, 1).normalize() : new T.Vector3(.75, 0, -.25).normalize(); var d = Math.max(2.6, hh * 2.9 + 1.4);
    var p = b.clone().addScaledVector(dir, d); p.y = Math.max(.7, b.y * .75); var l = b.clone(); l.y = b.y + hh * .1;
    if (side === 'me') { p.set(b.x + 3.2, b.y + .2, b.z + 2.6); p.addScaledVector(new T.Vector3(.8, 0, .6).normalize(), hh * 1.4); }
    shot(p, l, false, 7); keyOn(p.clone().add(new T.Vector3(0, 1, 0)), 1.2); return hold ? tw(hold, function () { }) : Promise.resolve(); }
  // apparition d'un sauvage : tu es de dos au premier plan, il surgit devant toi
  function wildIntro() { var hero = tr3('hero', 'me'); if (hero) { B.pl3 = hero; place(hero, -1.25, 4.5, -2.96, 1.12); }
    var b = B.foe.userData.base || new T.Vector3(3.1, 1, -4.6); shot(new T.Vector3(-.3, 2.35, 7.4), new T.Vector3(b.x - .3, 1.3, b.z), true); return Promise.resolve(); }
  // toi : vue de dos par-dessus l'épaule, tu lances, le monstro sort, puis tu vas te placer sur le côté
  function playerThrow() { var m = B.pl3; if (!m || !m.g.parent) { tr3Clear('pl3'); try { m = tr3('hero', 'me'); } catch (e) { m = null; } if (!m) return Promise.resolve(); B.pl3 = m; }
    place(m, -1.25, 4.5, -2.96, 1.12); tr3Play(m, 'Idle_Loop', false, .1);
    var to = new T.Vector3(-2.3, 1.2, .9); shot(new T.Vector3(-.15, 2.45, 7.0), new T.Vector3(-2.0, 1.35, .9), true); keyOn(new T.Vector3(.5, 3.5, 7), 1.4);
    return tw(.3, function () { }).then(function () { return tr3Throw(m, to); }).then(function () { tr3Play(m, 'Idle_Loop', false, .3);
      tw(.75, function () { }).then(function () { monClose('me'); return tw(1.05, function () { }); }).then(function () { shotOff(); keyOn(new T.Vector3(), 0); });
      tw(.6, function () { }).then(function () { if (B.pl3 === m) plSide(m); }); }); }
  // il se place à gauche, derrière son monstro, et reste là (il ne quitte plus l'écran)
  function plSide(m) { var P = [[-1.25, 4.5], [-4.3, 3.0], B.duo ? [-6.4, -1.3] : [-5.0, -.4]], seg = 0; tr3Play(m, 'Jog_Fwd_Loop', false, .2);
    return tw(1.3, function (q) { var t = q * 2, i = Math.min(1, Math.floor(t)), k = t - i, a = P[i], b = P[i + 1]; var x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k; var r = Math.atan2(b[0] - a[0], b[1] - a[1]); m.g.position.x = x; m.g.position.z = z; m.g.rotation.y += Math.atan2(Math.sin(r - m.g.rotation.y), Math.cos(r - m.g.rotation.y)) * .25; })
      .then(function () { var r1 = Math.atan2(3.1 - m.g.position.x, -4.6 - m.g.position.z), r0 = m.g.rotation.y; tr3Play(m, 'Idle_Loop', false, .3); return tw(.35, function (k) { m.g.rotation.y = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * k; }); }); }
  // le dresseur lance sa balle (caméra sur lui puis sur son monstro) et RESTE sur le terrain derrière son monstro
  function trainerOut() { var m = B.tr3, m2 = B.tr3b; if (!m) return Promise.resolve(); keyOn(new T.Vector3(), 0);
    shot(new T.Vector3(1.2, 2.5, 2.4), new T.Vector3(4.2, 1.6, -5.2), true, 4);
    function stay(q, x, z) { tr3Play(q, 'Jog_Fwd_Loop', false, .25); var x0 = q.g.position.x, z0 = q.g.position.z, r0 = q.g.rotation.y, r1 = Math.atan2(x - x0, z - z0);
      return tw(.6, function (k) { q.g.position.x = x0 + (x - x0) * k; q.g.position.z = z0 + (z - z0) * k; q.g.rotation.y = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * Math.min(1, k * 3); })
        .then(function () { var a0 = q.g.rotation.y, a1 = -.55; tr3Play(q, (q.L && q.L.mean) ? 'Idle_FoldArms_Loop' : 'Idle_Loop', false, .3); return tw(.3, function (k) { q.g.rotation.y = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * k; }); }); }
    if (m2) { var a = DPOS.foe[0], b = DPOS.foe[1]; return Promise.all([tr3Throw(m, new T.Vector3(a[0], 1.3, a[1])), tw(.18, function () { }).then(function () { return tr3Throw(m2, new T.Vector3(b[0], 1.3, b[1])); })]).then(function () { shotOff(); return Promise.all([stay(m, 4.6, -8.2), stay(m2, 7.0, -7.4)]); }); }
    return tr3Throw(m, new T.Vector3(3.1, 1.4, -4.6)).then(function () { stay(m, 6.4, -7.2); }); }
  // fin : le dresseur (resté sur le terrain) s'avance et parle, en gros plan
  function trainerBack(look, look2) { try { if (B.foe2) { B.foe2.visible = false; if (B.foe2.userData.sh) B.foe2.userData.sh.visible = false; } } catch (e) { } hideMon('foe');
    var m = B.tr3; if (!m) { try { m = tr3(look, 'foe'); if (m) { B.tr3 = m; place(m, 9, -4.6, -Math.PI / 2, 1.55); } } catch (e) { } } if (!m) { shotOff(); return Promise.resolve(); }
    var x0 = m.g.position.x, z0 = m.g.position.z, X = 3.4, Z = -4.4; tr3Play(m, 'Walk_Loop', false, .3); var r1 = Math.atan2(X - x0, Z - z0), r0 = m.g.rotation.y;
    return tw(.9, function (k) { m.g.position.x = x0 + (X - x0) * k; m.g.position.z = z0 + (Z - z0) * k; m.g.rotation.y = r0 + Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)) * Math.min(1, k * 3); })
      .then(function () { var a0 = m.g.rotation.y, a1 = -.5; tr3Play(m, (m.L && m.L.mean) ? 'Idle_FoldArms_Loop' : 'Idle_Talking_Loop', false, .3); return tw(.3, function (k) { m.g.rotation.y = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * k; }); })
      .then(function () { return trainerShow(); }); }
  function battleIntro() { bcam.position.set(6, 4, 10); CL.set(1.4, 1, -2.5); bcam.lookAt(CL); DIRK = 2.6; DIRP = null; return tw(1.1, function () { }); }
  // ATTAQUE filmée : gros plan sur l'attaquant, puis vue par-dessus ton monstro vers la cible, puis retour

  // ================= GRAND FINAL des attaques puissantes (≥ 80 de puissance) : effet 3D propre à chaque type, filmé en gros plan sur la cible =================
  var BFXV = 'varying vec3 vN; varying vec3 vP; varying vec2 vU; void main(){ vU = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.); vP = position; gl_Position = projectionMatrix * mv; }';
  var BFXN = 'float h3(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); } float fb(vec3 p){ return n3(p) * .55 + n3(p * 2.1) * .3 + n3(p * 4.3) * .15; }';
  function bfxMat(fs, col, col2) { return new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uK: { value: 0 }, uC: { value: new T.Color(col) }, uC2: { value: new T.Color(col2 || 0xffffff) } }, vertexShader: BFXV, fragmentShader: 'uniform float uT, uK; uniform vec3 uC, uC2; varying vec3 vN; varying vec3 vP; varying vec2 vU; ' + BFXN + fs, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }); }
  // boule de feu / d'énergie bouillonnante
  var FS_BALL = 'void main(){ float f = fb(vP * 2.2 + vec3(0., -uT * 2.5, uT)); float fr = pow(1. - abs(dot(vN, vec3(0,0,1))), 1.6); float a = (f * 1.3 - uK * .9) ; a = smoothstep(.05, .5, a) * (1. - uK * .6); vec3 c = mix(uC * .8, uC2, smoothstep(.5, .85, f)); gl_FragColor = vec4(c * (.62 + fr * .5), a * (.55 + fr * .45)); }';
  // colonne (geyser, pilier de lumière) qui défile vers le haut
  var FS_COL = 'void main(){ float f = fb(vec3(vU.x * 8., vU.y * 3. - uT * 4., uT)); float e = smoothstep(0., .12, vU.y) * smoothstep(1., .55, vU.y); float st = .5 + .5 * sin(vU.x * 50. + f * 6.); float a = e * (.35 + f * .9) * (.6 + st * .4) * (1. - uK); gl_FragColor = vec4(mix(uC, uC2, f * st), a); }';
  // rayons qui partent du centre
  var FS_RAY = 'void main(){ vec2 q = vU - .5; float an = atan(q.y, q.x), r = length(q) * 2.; float ry = pow(max(0., sin(an * 9. + uT * 2.) * .5 + .5), 6.) + pow(max(0., sin(an * 5. - uT * 1.3) * .5 + .5), 10.) * .7; float a = ry * smoothstep(1., .15, r) * smoothstep(0., .08, r) * (1. - uK); gl_FragColor = vec4(mix(uC2, uC, r), a); }';
  function bfxAdd(geo, mat, x, y, z) { var m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.renderOrder = 9; battle.add(m); return m; }
  function bfxKill(list) { list.forEach(function (m) { battle.remove(m); if (m.material) m.material.dispose(); if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose(); }); }
  function bfxRay(c, col, col2, sz, dur) { var m = bfxAdd(new T.PlaneGeometry(1, 1), bfxMat(FS_RAY, col, col2), c.x, c.y, c.z + .8); m.quaternion.copy(bcam.quaternion);
    return tw(dur, function (k) { m.scale.setScalar(sz * (.4 + Math.sqrt(k) * .8)); m.material.uniforms.uT.value = k * 3; m.material.uniforms.uK.value = Math.max(0, k * 1.4 - .4); m.quaternion.copy(bcam.quaternion); }).then(function () { bfxKill([m]); }); }
  function bfxBall(c, col, col2, r, dur, y0) { var m = bfxAdd(new T.SphereGeometry(1, 40, 28), bfxMat(FS_BALL, col, col2), c.x, c.y + (y0 || 0), c.z);
    return tw(dur, function (k) { var e = 1 - Math.pow(1 - k, 3); m.scale.setScalar(r * (.15 + e)); m.material.uniforms.uT.value = k * dur * 2; m.material.uniforms.uK.value = Math.max(0, k * 1.5 - .5); }).then(function () { bfxKill([m]); }); }
  function bfxCol(c, col, col2, r, h, dur) { var g = new T.CylinderGeometry(r, r * 1.25, h, 40, 8, true); g.translate(0, h / 2, 0); var m = bfxAdd(g, bfxMat(FS_COL, col, col2), c.x, Math.max(0, c.y - 1.2), c.z);
    return tw(dur, function (k) { m.scale.set(1 + k * .3, Math.min(1, k * 4), 1 + k * .3); m.material.uniforms.uT.value = k * dur * 1.6; m.material.uniforms.uK.value = Math.max(0, k * 2 - 1); }).then(function () { bfxKill([m]); }); }
  function bfxGround(c, col, r, dur) { var m = bfxAdd(G('bfxg', function () { var q = new T.RingGeometry(.2, 1, 64); q.userData.keep = 1; return q; }), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), c.x, .06, c.z); m.rotation.x = -Math.PI / 2;
    return tw(dur, function (k) { m.scale.setScalar(.3 + k * r); m.material.opacity = (1 - k) * .9; }).then(function () { bfxKill([m]); }); }
  // éclair épais en ruban (cœur blanc + halo)
  function bfxBolt(c, col, dur) { var pts = [], x0 = c.x + (R() - .5) * 2.4, y0 = c.y + 7, z0 = c.z + (R() - .5) * 1.2; for (var j = 0; j <= 12; j++) { var t = j / 12; pts.push(new T.Vector3(x0 + (c.x - x0) * t + (R() - .5) * .7 * Math.sin(t * 3.14), y0 + (c.y - .3 - y0) * t, z0 + (c.z - z0) * t + (R() - .5) * .3)); }
    var cv = new T.CatmullRomCurve3(pts, false, 'catmullrom', .05), L = [];
    [[.11, 0xffffff, 1], [.32, col, .55], [.7, col, .18]].forEach(function (q) { var m = bfxAdd(new T.TubeGeometry(cv, 60, q[0], 6, false), new T.MeshBasicMaterial({ color: q[1], transparent: true, opacity: q[2], blending: T.AdditiveBlending, depthWrite: false }), 0, 0, 0); m.userData.o = q[2]; L.push(m); });
    return tw(dur, function (k) { var fl = (Math.sin(k * 40) > -.3 ? 1 : .2) * (1 - k); L.forEach(function (m) { m.material.opacity = m.userData.o * fl; }); }).then(function () { bfxKill(L); }); }
  // pics qui sortent du sol (glace, roche, cristal)
  function bfxSpikes(c, mat, n, h, dur) { var L = []; for (var i = 0; i < n; i++) { var a = i / n * 6.28 + R() * .4, rr = .9 + R() * 1.2, hh = h * (.6 + R() * .7); var m = new T.Mesh(i % 2 ? new T.ConeGeometry(.22 + R() * .15, hh, 6) : new T.OctahedronGeometry(.4, 0), mat); if (!(i % 2)) m.scale.set(.6, hh * 1.1, .6); m.position.set(c.x + Math.cos(a) * rr, -hh, c.z + Math.sin(a) * rr * .6); m.rotation.set((R() - .5) * .5, R() * 6, (R() - .5) * .5 - Math.cos(a) * .3); m.castShadow = true; battle.add(m); m.userData.h = hh; L.push(m); }
    return tw(dur, function (k) { var up = Math.min(1, k * 5), e = 1 - Math.pow(1 - up, 3); L.forEach(function (m, i) { m.position.y = -m.userData.h * .5 + e * m.userData.h * .55; if (k > .7) { var d = (k - .7) / .3; m.scale.multiplyScalar(1 - d * .2); } }); }).then(function () { L.forEach(function (m) { emit(m.position.x, m.position.y + .3, m.position.z, mat.color ? mat.color.getHex() : 0xffffff, 8, 3.5, .7, 6, .5, 1.2); battle.remove(m); m.geometry.dispose(); }); }); }
  function bflash(v) { postMat.uniforms.uFlash.value = Math.max(postMat.uniforms.uFlash.value, v); tw(.35, function (k) { postMat.uniforms.uFlash.value = Math.min(postMat.uniforms.uFlash.value, v * (1 - k) * (1 - k)); }); }
  var BFXT = {
    feu: function (c) { bflash(.18); camShake = Math.max(camShake, .35); var P = [bfxBall(c, 0xff3a08, 0xffc040, 2.0, 1.1), bfxRay(c, 0xff4a08, 0xffb040, 6, 1.1), bfxGround(c, 0xff5010, 4.5, .9)];
      for (var i = 0; i < 5; i++) { var a = i / 5 * 6.28 - 1.57; emit(c.x, c.y, c.z + .3, 0xff6a10, 9, 7, .9, -1, .12, 1.6); (function (a) { P.push(tw(.7, function (k) { if (Math.random() < .8) emit(c.x + Math.cos(a) * k * 3, c.y + Math.sin(a) * k * 3, c.z + .4, Math.random() < .5 ? 0xffd060 : 0xff5010, 3, .6, .5, -2, .3, 2.4); })); })(a); }
      emit(c.x, c.y, c.z, 0xff9a30, 22, 5, 1.6, -3, 1, 1.1); return Promise.all(P); },
    eau: function (c) { camShake = Math.max(camShake, .25); var P = [bfxCol(c, 0x2a7aff, 0xd8f4ff, 1.2, 7, 1.3), bfxGround(c, 0x60c0ff, 4, 1.1)];
      P.push(tw(1.2, function (k) { if (k < .8) emit(c.x + (Math.random() - .5) * 1.6, c.y + 2 + Math.random() * 3, c.z + .3, Math.random() < .5 ? 0xffffff : 0x60b8ff, 6, 3.5, 1, 9, .4, 1.6); })); return Promise.all(P); },
    elec: function (c) { var P = []; for (var i = 0; i < 4; i++) (function (i) { P.push(tw(i * .13, function () { }).then(function () { bflash(.5); camShake = Math.max(camShake, .4); emit(c.x, c.y, c.z + .4, 0xffff80, 30, 8, .5, 0, .3, 1.6); return bfxBolt(c, 0xffe040, .35); })); })(i);
      P.push(bfxBall(c, 0xffd020, 0xffffff, 1.6, .9)); P.push(bfxGround(c, 0xffe040, 4, .8)); return Promise.all(P); },
    glace: function (c) { var im = new T.MeshStandardMaterial({ color: 0xc8f4ff, emissive: 0x3a8ab0, emissiveIntensity: .6, metalness: .1, roughness: .05, transparent: true, opacity: .85 }); bflash(.3);
      return Promise.all([bfxSpikes(c, im, 12, 2.4, 1.3), bfxRay(c, 0x80d8ff, 0xffffff, 6, 1.2), bfxGround(c, 0xa0e8ff, 4, 1.1)]).then(function () { im.dispose(); }); },
    roche: function (c) { var rm = std(0x9a8060, { flatShading: true }); camShake = Math.max(camShake, .5); return Promise.all([bfxSpikes(c, rm, 10, 2.2, 1.2), bfxGround(c, 0xc8a060, 4.5, 1)]); },
    sol: function (c) { var rm = std(0xa07848, { flatShading: true }); camShake = Math.max(camShake, .6); return Promise.all([bfxSpikes(c, rm, 12, 1.8, 1.2), bfxGround(c, 0xd8a868, 5, 1.1), tw(1, function (k) { if (Math.random() < .7) emit(c.x + (Math.random() - .5) * 4, .2, c.z + (Math.random() - .5) * 2, 0xc8a070, 4, 2.5, 1, 5, .6, 2); })]); },
    plante: function (c) { var P = [bfxCol(c, 0x2ab040, 0xd8ff90, 1.1, 5, 1.3), bfxGround(c, 0x80f060, 4, 1)];
      P.push(tw(1.3, function (k) { for (var i = 0; i < 2; i++) { var a = k * 18 + i * 3.14, rr = 1.6 - k * .8; emit(c.x + Math.cos(a) * rr, c.y - 1 + k * 4, c.z + Math.sin(a) * rr, i ? 0x60e040 : 0xc0ff60, 2, .5, .8, -1, .2, 2); } })); return Promise.all(P); },
    psy: function (c) { bflash(.35); return Promise.all([bfxBall(c, 0xff40c0, 0xffd0ff, 2.2, 1.2), bfxRay(c, 0xff60d0, 0xffffff, 7.5, 1.2), bfxGround(c, 0xff80e0, 4, 1)]); },
    fee: function (c) { bflash(.3); return Promise.all([bfxRay(c, 0xffa0d8, 0xffffff, 7, 1.2), bfxBall(c, 0xff90d0, 0xffffff, 1.8, 1.1), tw(1.1, function () { emit(c.x + (Math.random() - .5) * 3, c.y + (Math.random() - .5) * 2.5, c.z + .4, Math.random() < .5 ? 0xffffff : 0xffb0e0, 2, 1, 1, -1, .3, 2.2); })]); },
    spectre: function (c) { return Promise.all([bfxBall(c, 0x6030ff, 0xc090ff, 2.4, 1.3), bfxRay(c, 0x7040ff, 0x40ffe0, 6, 1.2), bfxGround(c, 0x8040ff, 4, 1.2)]); },
    tenebres: function (c) { bflash(.25); return Promise.all([bfxBall(c, 0x6a20a0, 0x000000, 2.6, 1.2), bfxRay(c, 0x9030c0, 0x200040, 6, 1.1), bfxGround(c, 0x8030c0, 4, 1)]); },
    dragon: function (c) { bflash(.35); camShake = Math.max(camShake, .4); return Promise.all([bfxBall(c, 0x6030ff, 0xff60c0, 2.8, 1.2), bfxRay(c, 0x8040ff, 0xffd0ff, 8, 1.2), bfxCol(c, 0x8050ff, 0xffffff, .9, 6, 1.1), bfxGround(c, 0xa060ff, 5, 1)]); },
    poison: function (c) { return Promise.all([bfxBall(c, 0xa020e0, 0x60ff60, 2.1, 1.2), bfxGround(c, 0xb040ff, 4, 1.1), tw(1.2, function () { emit(c.x + (Math.random() - .5) * 2.4, c.y - .6, c.z + .3, Math.random() < .5 ? 0xc050ff : 0x80ff60, 2, 1.2, 1.2, -2, .3, 2); })]); },
    vol: function (c) { return Promise.all([bfxCol(c, 0xc8e0ff, 0xffffff, 1.4, 6, 1.1), bfxGround(c, 0xe0f0ff, 4.5, 1), tw(1.1, function (k) { var a = k * 30; emit(c.x + Math.cos(a) * 1.5, c.y - 1 + k * 3.5, c.z + Math.sin(a) * 1.5, 0xffffff, 2, .4, .6, 0, .1, 1.6); })]); },
    combat: function (c) { bflash(.4); camShake = Math.max(camShake, .6); return Promise.all([bfxRay(c, 0xff5030, 0xffffff, 7, .8), bfxGround(c, 0xffa070, 5, .8), bfxBall(c, 0xff7040, 0xffffff, 1.3, .6)]); },
    acier: function (c) { bflash(.4); camShake = Math.max(camShake, .45); return Promise.all([bfxRay(c, 0xc0d0ff, 0xffffff, 7, .9), bfxGround(c, 0xd0e0ff, 4.5, .8), tw(.8, function () { emit(c.x, c.y, c.z + .4, 0xffffe0, 6, 7, .4, 6, .2, 1.2); })]); },
    insecte: function (c) { return Promise.all([bfxRay(c, 0xb0e020, 0xffffa0, 6, 1), bfxGround(c, 0xc0f040, 4, .9), bfxBall(c, 0x90c010, 0xf0ff90, 1.5, .9)]); },
    normal: function (c) { bflash(.35); camShake = Math.max(camShake, .45); return Promise.all([bfxRay(c, 0xffe0c0, 0xffffff, 6.5, .9), bfxGround(c, 0xffffff, 4.5, .8)]); }
  };
  function bigFx(mvId, d) { var M = MOVES[mvId]; if (!M || M[2] === 'X' || !(M[3] >= 80)) return Promise.resolve(); var b = d.userData.base, c = new T.Vector3(b.x, b.y + (d.userData.hh || 1) * .2, b.z), f = BFXT[M[1]] || BFXT.normal;
    try { return f(c).catch(function () { }); } catch (e) { console.warn('bigFx', e); return Promise.resolve(); } }
  function attack(side, mvId) { if (B.cin || B.duo) return attack0(side, mvId); try { if (window.SND && SND.move && !(window.BB && BB.hitN)) SND.move(mvId); } catch (e) { } var a = sideSpr(side), d = sideSpr(side === 'foe' ? 'me' : 'foe'); if (!a.userData.base || !d.userData.base) return attack0(side, mvId);
    var ab = a.userData.base, db = d.userData.base, ha = a.userData.hh || 1, M = MOVES[mvId] || [], stat = M[2] === 'X', p, l;
    if (side === 'foe') { p = ab.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(ha * 2.7 + 2.2)); p.y = Math.max(.9, ab.y * .9); l = ab.clone(); }
    else { p = new T.Vector3(ab.x + 2.6 + ha * .9, ab.y + .35, ab.z - 1.2 - ha * .4); l = ab.clone(); l.y += .1; }
    shot(p, l, false, 5.5);
    return tw(.55, function () { }).then(function () {
      if (!stat) { var me = sideSpr('me').userData.base; var ov = new T.Vector3(me.x - 1.6, me.y + 1.5 + ha * .3, me.z + 3.6); var tg = side === 'foe' ? new T.Vector3((ab.x + me.x) / 2, 1.2, (ab.z + me.z) / 2) : db.clone(); shot(ov, tg, true, 5); }
      return attack0(side, mvId); }).then(function () { if (!stat) { var hd = d.userData.hh || 1, q = side === 'foe' ? new T.Vector3(db.x + 2.2 + hd, db.y + .4, db.z + 2.4 + hd * .6) : db.clone().add(new T.Vector3(-2.2, 0, 3.4).normalize().multiplyScalar(hd * 2.7 + 2.4)); if (side !== 'foe') q.y = Math.max(.9, db.y * .9); shot(q, db, false, 7); var M2 = MOVES[mvId] || []; return (M2[3] >= 80 ? Promise.all([bigFx(mvId, d), tw(.5, function () { })]) : tw(.45, function () { })); } })
      .then(function () { shotOff(); }); }
  var camShake = 0, POSTON = !/[?&]nopost/.test(location.search);

  // ---------------------------------------------------------------- BOUCLE
  // RÉSOLUTION AUTOMATIQUE : si le téléphone n'arrive pas à suivre (< 40 images/s pendant 2 s), on baisse la résolution par paliers ; s'il a de la marge (> 56), on remonte
  var DYN = { t: 0, n: 0, s: 0, k: 1 };
  function dynRes(dt) { if (/[?&]nodyn/.test(location.search) || dt <= 0 || dt > .5) return; DYN.t += dt; DYN.n++; if (DYN.t < 2) return; var fps = DYN.n / DYN.t; DYN.t = 0; DYN.n = 0;
    var k = DYN.k; if (fps < 40) k = Math.max(.5, k - .15); else if (fps > 56) k = Math.min(1, k + .1); if (Math.abs(k - DYN.k) < .01) return; DYN.k = k;
    var pr = Math.max(.6, qPR() * k); if (Math.abs(pr - R3.getPixelRatio()) > .02) { R3.setPixelRatio(pr); resize(W, H); } }
  function render(dt) {
    clock += dt; dynRes(dt);
    if (GQ === 0 && !window.NOSH2) { R3.shadowMap.autoUpdate = false; DYN.f = (DYN.f || 0) + 1; if (DYN.f % 2 === 0) R3.shadowMap.needsUpdate = true; } else R3.shadowMap.autoUpdate = true; // Minimum : ombres recalculées 1 image sur 2
    for (var i = tweens.length - 1; i >= 0; i--) { var t = tweens[i]; t.t += dt; var k = Math.min(1, t.t / t.d); try { t.f(k); } catch (e) { console.warn('anim', e); k = 1; } if (k >= 1) { tweens.splice(i, 1); if (t.done) t.done(); } }
    waterMats.forEach(function (m) { m.uniforms.t.value = clock; });
    fires.forEach(function (f, i) { var k = 1 + Math.sin(clock * 13 + i * 2.1) * .15 + Math.sin(clock * 7.3 + i) * .1; f.scale.set(k, 1 + (k - 1) * 2, k); });
    postMat.uniforms.uT.value = clock;
    if (postMat.uniforms.uFlash.value > .001 && (!tweens.length || B.cin)) postMat.uniforms.uFlash.value *= .85;
    var scene, camera;
    if (mode === 'battle') {
      scene = battle; camera = bcam; if (B.tr3) B.tr3.mix.update(dt); if (B.tr3b) B.tr3b.mix.update(dt); if (B.pl3) B.pl3.mix.update(dt);
      // respiration des monstros + balancement de caméra
      [B.foe, B.me, B.foe2, B.me2].forEach(function (s, j) {
        if (!s.userData.base || !s.userData.rig) return; auraTick(s, dt); var u = UA(s), w = s.userData.w, b = s.userData.base, rig = s.userData.rig, leg = s.userData.leg;
        s.scale.set(w * u.sx * u.k, w * u.sy * u.k, w * u.k);
        s.position.set(b.x + u.ox, b.y - s.userData.hh * u.k + u.oy + (leg ? Math.sin(clock * 1.6 + j) * .18 + .3 : 0), b.z + u.oz);
        s.rotation.set(0, s.userData.yaw + u.ry + Math.sin(clock * .8 + j * 2) * .12, u.rz);
        var ex0 = Math.min(1.5, Math.abs(u.ox) * 2 + Math.abs(u.oy) + u.glow * 2 + Math.abs(u.ry) * .5); s.userData.ph = (s.userData.ph || 0) + dt * (1 + ex0 * 1.6);
        MON3D.anim(rig, s.userData.ph, dt, ex0, ex0 > .3 ? 'atk' : null);
        if (Math.abs((s.userData.glowNow || 0) - u.glow) > .01 || u.glowC !== s.userData.glowC) { MON3D.glow(rig, u.glow, u.glowC); s.userData.glowNow = u.glow; s.userData.glowC = u.glowC; }
        if (Math.abs(s.userData.opNow - u.op) > .01) { MON3D.opacity(s.userData.model, rig, u.op); s.userData.opNow = u.op; }
        var fly = rig.fly ? .1 * rig.fly : 0;
        s.userData.sh.scale.set(w * .5 * u.k * (1 - Math.min(.4, Math.max(0, u.oy) * .3)) * (1 - fly), w * .5 * u.k * (1 - fly), 1); s.userData.sh.position.x = b.x + u.ox; s.userData.sh.position.z = b.z + .1 + u.oz;
        if (leg && s.visible && Math.random() < .5) { var an = Math.random() * 6.28; emit(b.x + Math.cos(an) * w * .45, b.y + .6 + Math.random() * w * .6, b.z - .2, s.userData.id === 58 || s.userData.id === 75 ? 0xc02060 : s.userData.id === 57 ? 0xa0e8ff : s.userData.id === 56 ? 0xffe060 : 0xffb0f0, 1, .4, 1.2, -.6, .1); }
      });
      if (B.scenAnim) for (var sa = 0; sa < B.scenAnim.length; sa++) B.scenAnim[sa]();
      for (var ri2 = rings.length - 1; ri2 >= 0; ri2--) { var rg = rings[ri2]; rg.t += dt * 2.2; rg.m.scale.setScalar(.3 + rg.t * rg.s); rg.m.material.opacity = Math.max(0, 1 - rg.t); if (rg.t >= 1) { battle.remove(rg.m); rings.splice(ri2, 1); } }
      if (B.camK !== undefined) camTick(dt);
      if (camShake > 0) { bcam.position.x += (Math.random() - .5) * camShake; bcam.position.y += (Math.random() - .5) * camShake; camShake *= .85; if (camShake < .01) camShake = 0; }
      if (STG) STG.m.uniforms.uT.value = clock;
      if (B.camK !== undefined && !B.intro) { }
      // particules
      for (var p = 0; p < B.pv.length; p++) { var q = B.pv[p]; if (q.l > 0) { q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= .965; q.vz *= .965; q.vy *= .985; } var lf = q.l > 0 ? q.l / (q.l0 || 1) : 0; B.pp[p * 3] = q.x; B.pp[p * 3 + 1] = q.l > 0 ? q.y : -99; B.pp[p * 3 + 2] = q.z; B.pc[p * 3] = q.r || 1; B.pc[p * 3 + 1] = q.gg || 1; B.pc[p * 3 + 2] = q.b || 1; B.pa[p] = Math.min(1, lf * 2.2); B.ps[p] = (q.s || .45) * (.35 + .65 * Math.sqrt(lf)); }
      var ga = B.parts.geometry.attributes; ga.position.needsUpdate = true; ga.color.needsUpdate = true; ga.aA.needsUpdate = true; ga.aS.needsUpdate = true; B.parts.material.uniforms.uSc.value = R3.domElement.height * .7;
      B.trainer.quaternion.copy(bcam.quaternion);
      postMat.uniforms.uTilt.value = .1; postMat.uniforms.uRay.value = .6; postMat.uniforms.uSun.value.set(.2, 1.2);
    } else {
      scene = world; camera = cam;
      mats.forEach(function (m) { m.uniforms.uT.value = clock; m.uniforms.uBlink.value = (clock % 3.7) < .16 ? Math.sin((clock % 3.7) / .16 * 3.14) : 0; });
      if (PEN.length) penTick(dt);
      for (var k3 in chars) { var c3 = chars[k3]; if (!c3.visible) continue; if (c3.userData.m3) { c3.userData.ph += dt; MON3D.anim(c3.userData.m3.userData.rig, c3.userData.ph, dt, 0); c3.userData.m3.rotation.y = Math.sin(clock * .3) * .3;
          var ud3 = c3.userData; if (ud3.roarT > 0) { ud3.roarT -= dt; var rk = Math.max(0, ud3.roarT); MON3D.anim(ud3.m3.userData.rig, ud3.ph * 3, dt, 1); var pul = 1 + Math.sin(rk * 30) * .04 * Math.min(1, rk); ud3.m3.scale.setScalar(ud3.s0 * pul); wShake = Math.max(wShake, Math.min(1, rk) * .25); if (ud3.plight) ud3.plight.intensity = 3 * Math.min(1, rk); }
          if (ud3.motes) { var ps = ud3.motes.geometry.attributes.position; for (var mi = 0; mi < ps.count; mi++) { var yv = ps.getY(mi) + dt * (.4 + (mi % 5) * .12); ps.setY(mi, yv > 3.2 ? 0 : yv); } ps.needsUpdate = true; }
          if (ud3.rune) ud3.rune.rotation.z -= dt * .4;
          if (c3.userData.aura2) { var pk2 = 1 + Math.sin(clock * 3) * .12; c3.userData.aura2.scale.set(pk2, pk2, pk2); c3.userData.aura2.rotation.z += dt; } } if (c3.userData.ball) c3.userData.ball.rotation.y += dt * .8; }
      for (var k2 in chars) { var c = chars[k2]; if (c.visible && c.userData.sp) c.userData.sp.quaternion.copy(cam.quaternion); if (c.userData.aura) { var pk = 1 + Math.sin(clock * 3) * .12; c.userData.aura.scale.set(pk, pk, pk); c.userData.aura.rotation.z += dt; c.userData.sp.scale.set(1 + Math.sin(clock * 2) * .03, 1 - Math.sin(clock * 2) * .03, 1); } }
      postMat.uniforms.uTilt.value = 1; postMat.uniforms.uRay.value = (MAP && (MAP.inside || MAP.biome === 'cave')) ? .25 : 1; postMat.uniforms.uSun.value.set(.18, 1.25);
    }
    if (POSTON) { try { postMat.uniforms.uNF.value.set(camera.near, camera.far); R3.setRenderTarget(rt); R3.render(scene, camera); R3.setRenderTarget(null); R3.render(postScene, postCam); return; } catch (e) { POSTON = false; console.warn('post', e); } }
    R3.setRenderTarget(null); R3.render(scene, camera);
  }
  function monPic(id, back, shiny) { if (!R3 || !SP[id]) return ART.mon(id, back, shiny); try { return MON3D.pic(R3, id, back, shiny, 320); } catch (e) { return ART.mon(id, back, shiny); } }
  function monLive(id, shiny) { if (!R3 || !SP[id] || !MON3D.live) return monPic(id, false, shiny); try { return MON3D.live(R3, id, shiny, 256, performance.now() / 1000); } catch (e) { return monPic(id, false, shiny); } }
  function monSil(id, col) { if (!R3) return ART.mon(id); return MON3D.pic(R3, id, false, false, 320, col); }
  function setMode(m) { mode = m; }
  function flashV() { return postMat.uniforms.uFlash.value; }
  function setQ(q) { GQ = q; try { localStorage.setItem('mm_gfx', q); } catch (e) { } R3.setPixelRatio(qPR()); resize(W, H); postMat.uniforms.uQ.value = q;
    [[sun, qShadow()], [B.sun, q === 0 ? 512 : q === 1 ? 1024 : 2048]].forEach(function (a) { if (!a[0]) return; a[0].shadow.mapSize.set(a[1], a[1]); if (a[0].shadow.map) { a[0].shadow.map.dispose(); a[0].shadow.map = null; } }); }
  return { warm: function () { if (TWI < TWARM.length) { try { ART.tile(TWARM[TWI], 0); } catch (e) { } TWI++; } }, _last: function () { return WLAST; }, _prof: profBuild, switchTo: switchTo, hasRec: function (id) { return !!WR[id] && !!WCUR; }, mapReady: function (id) { var r = WR[id]; return !!r && r.stage === 'ready'; }, _world: function () { return { cur: WCUR && WCUR.id, recs: Object.keys(WR).map(function (k) { var r = WR[k]; return [k, r.stage, Math.round(r.pos.x), Math.round(r.pos.z)]; }), stat: WSTAT, chars: Object.keys(chars).length, ck: Object.keys(chars).join(','), cam: [cam.position.x, cam.position.z], hero: chars.hero ? [chars.hero.position.x, chars.hero.position.z] : null }; }, _tfx: function (ty) { var b = B.foe.userData.base; return typeFx(ty, b.clone().add(new T.Vector3(0, .8, 0)), true); }, _bfx: function (mv) { var b = B.foe.userData.base; shot(new T.Vector3(b.x - 3.2, b.y + 1.2, b.z + 5.5), b.clone().add(new T.Vector3(0, .6, 0)), true); return bigFx(mv, B.foe); }, setQ: setQ, getQ: function () { return GQ; }, flashV: flashV, init: init, resize: resize, loadMap: loadMap, makeChar: makeChar, setChar: setChar, hideChar: hideChar, follow: follow, render: render, removeAt: removeAt, setMode: setMode,
    _focus: function () { return FOCUS ? FOCUS.t : -1; },
    roar: function (cid) { var c = chars[cid]; if (c) { c.userData.roarT = 2.6; FOCUS = { c: c, t: 5.5 }; } wShake = .35; }, mystic: function () { },
    attackQuick: function (side, mv) { return attack0(side, mv); }, chibi: chibi, portrait3d: portrait3d, trainerArt: trainerArt, bustArt: bustArt, healAnim: healAnim, trainerWait: trainerWait, trainerPreload: trainerPreload, qsReady: qsReady, qsInit: qsInit, trainerBody: trainerBody, monPic: monPic, monLive: monLive, monSil: monSil, battleSetup: battleSetup, legendFx: legendFx, dslot: dslot, duo: duo,  arrive: arrive, levelFx: levelFx, setMon: setMon, hideMon: hideMon, setTrainer: setTrainer, playerThrow: playerThrow, trainerIntro: trainerIntro, stageEnd: stageEnd, trainerShow: trainerShow, monClose: monClose, wildIntro: wildIntro, shot: shot, shotOff: shotOff, attack: attack, hitStatus: hitStatus, statFx: statFx, faint: faint, enter: enter, heal: heal, throwBall: throwBall, ballHide: ballHide, battleIntro: battleIntro, trainerOut: trainerOut, trainerBack: trainerBack, trainerGone: trainerGone, flash: flash, shake: shake, tw: tw, chars: function () { return chars; } };
})();
