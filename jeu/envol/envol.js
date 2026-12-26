/* WALD ENVOL — tu es l'aigle. Relief érodé + nuages volumétriques + aigle plume par plume (géométries maison exportées du film). */
(function () {
'use strict';
var K = 250, TILE = 24 * K, D = 'envol/', $ = function (i) { return document.getElementById(i); };
var Q = new URLSearchParams(location.search), TOUCH = matchMedia('(pointer: coarse)').matches || Q.has('tel');
var LS = { g: function (k, d) { try { var v = localStorage.getItem('wr_envol_' + k); return v === null ? d : v; } catch (e) { return d; } }, s: function (k, v) { try { localStorage.setItem('wr_envol_' + k, v); } catch (e) {} } };
var cl = function (x, a, b) { return Math.min(b, Math.max(a, x)); }, mix = function (a, b, t) { return a + (b - a) * t; }, ss = function (a, b, x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
var damp = function (a, b, k, dt) { return b + (a - b) * Math.exp(-k * dt); };
function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
var V3 = THREE.Vector3;

/* ---------- CHARGEMENT ---------- */
var done = 0, FILES = ['h.bin', 's.bin', 'top.bin', 'nuages.bin', 'corps.bin', 'aile.bin'];
function prog() { done++; $('ld').style.width = Math.round(done / (FILES.length + 2) * 100) + '%'; }
function bin(f) { return fetch(D + f).then(function (r) { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }).then(function (b) { prog(); return b; }); }
var imgN = new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { prog(); ok(i); }; i.onerror = ko; i.src = D + 'n.webp'; });
Promise.all(FILES.map(bin).concat([imgN])).then(function (a) { setTimeout(function () { try { main(a); } catch (e) { fail(e); } }, 30); }).catch(fail);
function fail(e) { console.error(e); $('boot').innerHTML = '<b>OUPS</b><span>Le jeu n\'a pas pu se charger.<br>Vérifie ta connexion puis réessaie.</span><button onclick="location.reload()">RÉESSAYER</button>'; }

/* ---------- SHADERS COMMUNS (espace « km » : x est, y nord, z haut) ---------- */
var COM = [
'uniform vec3 uSun; uniform float uT; uniform sampler2D tNoise, tS, tN;',
'const vec3 SC = vec3(6.4, 3.95, 1.95);',
'float sat(float x){return clamp(x,0.,1.);}',
'vec3 sky(vec3 d){float mu=dot(d,uSun),z=max(d.z,0.);vec3 c=mix(vec3(.62,.66,.74),vec3(.075,.19,.47),1.-exp(-z*4.6));c+=vec3(1.15,.62,.26)*pow(sat(mu*.5+.5),5.)*exp(-z*5.5)*1.05;c+=vec3(1.6,1.,.5)*pow(sat(mu),32.)*.55;return c;}',
'vec3 aer(vec3 c,vec3 d,float t,float zc){float hz=exp(-max(zc-1.6,0.)*.55);vec3 tr=exp(-t*vec3(.0135,.02,.031)*(1.+.6*hz));return c*tr+sky(normalize(vec3(d.xy,max(d.z,.015))))*(1.-tr);}'
].join('\n');

function main(A) {
  var R3;
  try { R3 = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); } catch (e) { return fail(e); }
  if (!R3.capabilities.isWebGL2) { $('boot').innerHTML = '<b>OUPS</b><span>Ton appareil est trop ancien pour ce jeu (il faut WebGL 2).</span>'; return; }
  R3.extensions.get('EXT_color_buffer_float'); R3.extensions.get('EXT_color_buffer_half_float'); R3.extensions.get('OES_texture_float_linear');
  R3.setPixelRatio(1); R3.autoClear = false; R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
  $('vue').appendChild(R3.domElement);
  var QL = LS.g('q', 'auto'), LOW = QL === 'bas' || (QL === 'auto' && TOUCH);

  /* textures */
  var HN = 1024, hu = new Uint16Array(A[0]), HF = new Float32Array(HN * HN); for (var i = 0; i < hu.length; i++) HF[i] = hu[i] / 65535 * 4;
  function tx(d, w, h, f, t, lin) { var x = new THREE.DataTexture(d, w, h, f, t); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = x.magFilter = lin ? THREE.LinearFilter : THREE.NearestFilter; x.generateMipmaps = false; x.needsUpdate = true; return x; }
  function half(b) { var u = new Uint16Array(b), o = new Uint16Array(u.length), c = {}; for (var i = 0; i < u.length; i++) o[i] = THREE.DataUtils ? THREE.DataUtils.toHalfFloat(u[i] / 65535 * 4) : 0; return o; }
  var tH = tx(HF, HN, HN, THREE.RedFormat, THREE.FloatType, false);
  var tS = tx(half(A[1]), 512, 512, THREE.RedFormat, THREE.HalfFloatType, true), tTop = tx(half(A[2]), 512, 512, THREE.RedFormat, THREE.HalfFloatType, true);
  var nb = new Uint8Array(A[3]);
  function t3(off, n) { var x = new THREE.DataTexture3D(nb.slice(off, off + n * n * n), n, n, n); x.format = THREE.RedFormat; x.type = THREE.UnsignedByteType; x.wrapS = x.wrapT = x.wrapR = THREE.RepeatWrapping; x.minFilter = x.magFilter = THREE.LinearFilter; x.unpackAlignment = 1; x.needsUpdate = true; return x; }
  var tA = t3(0, 96), tB = t3(96 * 96 * 96, 48);
  var tN = new THREE.Texture(A[6]); tN.wrapS = tN.wrapT = THREE.RepeatWrapping; tN.flipY = false; tN.minFilter = THREE.LinearMipmapLinearFilter; tN.anisotropy = Math.min(8, R3.capabilities.getMaxAnisotropy()); tN.needsUpdate = true;
  var tNoise = (function () { var n = 256, a = new Float32Array(n * n), b = new Float32Array(n * n), r = rng(9);
    function lay(o, p, amp) { var g = new Float32Array(p * p); for (var i = 0; i < p * p; i++) g[i] = r(); for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var u = x / n * p, v = y / n * p, X = u | 0, Y = v | 0, fu = u - X, fv = v - Y; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv); var X1 = (X + 1) % p, Y1 = (Y + 1) % p; o[y * n + x] += amp * ((g[Y * p + X] * (1 - fu) + g[Y * p + X1] * fu) * (1 - fv) + (g[Y1 * p + X] * (1 - fu) + g[Y1 * p + X1] * fu) * fv); } }
    [[8, .5], [16, .27], [32, .14], [64, .08]].forEach(function (q) { lay(a, q[0], q[1]); lay(b, q[0], q[1]); });
    var o = new Uint8Array(n * n * 4); for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var i = y * n + x, dx = a[y * n + (x + 1) % n] - a[y * n + (x + n - 1) % n], dy = a[((y + 1) % n) * n + x] - a[((y + n - 1) % n) * n + x]; o[i * 4] = a[i] * 255; o[i * 4 + 1] = b[i] * 255; o[i * 4 + 2] = cl(128 + dx * 900, 0, 255); o[i * 4 + 3] = cl(128 + dy * 900, 0, 255); }
    var x2 = tx(o, n, n, THREE.RGBAFormat, THREE.UnsignedByteType, true); x2.generateMipmaps = true; x2.minFilter = THREE.LinearMipmapLinearFilter; x2.needsUpdate = true; return x2; })();
  function hAt(x, z) { var u = x / TILE * HN - .5, v = -z / TILE * HN - .5, X = Math.floor(u), Y = Math.floor(v), a = u - X, b = v - Y, m = HN - 1, x0 = X & m, x1 = (X + 1) & m, y0 = (Y & m) * HN, y1 = ((Y + 1) & m) * HN; return ((HF[y0 + x0] * (1 - a) + HF[y0 + x1] * a) * (1 - b) + (HF[y1 + x0] * (1 - a) + HF[y1 + x1] * a) * b) * K; }
  function nAt(x, z, o) { var e = 6; o.set(hAt(x - e, z) - hAt(x + e, z), 2 * e, hAt(x, z - e) - hAt(x, z + e)); return o.normalize(); }

  /* soleil : même direction que les ombres déjà calculées dans le relief */
  var el = 13 * Math.PI / 180, az = 52 * Math.PI / 180, sk = new V3(Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)), sun = new V3(sk.x, sk.z, -sk.y);
  var U = { uSun: { value: sk }, uT: { value: 0 }, tNoise: { value: tNoise }, tS: { value: tS }, tN: { value: tN } };
  function un(o) { for (var k in U) o[k] = U[k]; return o; }
  var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .3, 30000);

  /* ciel */
  var skyM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: un({ uI: { value: new THREE.Matrix4() }, uC: { value: new V3() } }),
    vertexShader: 'uniform mat4 uI; varying vec3 vD; void main(){vec4 p=uI*vec4(position.xy,1.,1.);vD=p.xyz/p.w;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: COM + '\nuniform vec3 uC; varying vec3 vD; void main(){vec3 q=normalize(vD-uC*250.);vec3 d=vec3(q.x,-q.z,q.y);vec3 c=sky(d);if(d.z>.02){vec2 p=(vec2(uC.x,-uC.z)+d.xy*(9.5-uC.y)/d.z)*.05;float w=texture2D(tNoise,p*.05).r;float s=texture2D(tNoise,p*vec2(.035,.13)+w*.16+uT*.0003).r*.62+texture2D(tNoise,p*vec2(.11,.41)+w*.3).g*.38;float k=smoothstep(.47,.86,s)*.62*smoothstep(.03,.16,d.z);c=mix(c,vec3(.95,.9,.88)+vec3(1.3,.7,.3)*pow(sat(dot(d,uSun)),6.),k);}float sm=sat(dot(d,uSun));c+=vec3(26.,17.,8.)*smoothstep(.99978,.99992,sm)+vec3(3.4,1.9,.8)*pow(sm,1800.)+vec3(1.5,.75,.25)*pow(sm,140.)+vec3(.55,.26,.07)*pow(sm,18.);gl_FragColor=vec4(c,1.);}' }));
  skyM.frustumCulled = false; skyM.renderOrder = -10; scene.add(skyM);

  /* relief : anneaux de grille de plus en plus larges (clipmap) avec fondu entre niveaux */
  var GN = LOW ? 96 : 144, CELL = TILE / HN, LV = [];
  var gm = new THREE.ShaderMaterial({ uniforms: un({ tH: { value: tH }, uC: { value: new V3() } }),
    vertexShader: ['uniform highp sampler2D tH; uniform vec3 uC; varying vec3 vP; attribute float aS;',
      'float hh(vec2 w){vec2 u=vec2(w.x,-w.y)/6000.*1024.-.5;vec2 i=floor(u),f=u-i;ivec2 a=ivec2(i);\n#define F(x,y) texelFetch(tH,(a+ivec2(x,y))&1023,0).r\nreturn mix(mix(F(0,0),F(1,0),f.x),mix(F(0,1),F(1,1),f.x),f.y)*250.;}',
      'void main(){float s=modelMatrix[0][0];vec2 c=modelMatrix[3].xz;vec2 w=c+position.xz*s;vec2 q=abs(w-uC.xz)/(s*' + (GN / 2).toFixed(1) + ');float m=clamp((max(q.x,q.y)-.70)/.18,0.,1.);',
      'vec2 g=fract(position.xz*.5)*2.;vec2 w2=w-g*s;float h=mix(hh(w),0.,0.);vec2 p=mix(w,w2,m);h=hh(p);',
      'vP=vec3(p.x,h,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}'].join('\n'),
    fragmentShader: COM + '\n' + ['uniform vec3 uC; varying vec3 vP;',
      'void main(){vec3 p=vec3(vP.x,-vP.z,vP.y)/250.;vec3 dv=vP-uC;float t=length(dv)/250.;vec3 d=normalize(vec3(dv.x,-dv.z,dv.y));',
      'vec4 nm=texture2D(tN,p.xy/24.);vec2 g=nm.rg*2.-1.;vec3 n0=vec3(g,sqrt(max(.02,1.-dot(g,g))));float ao=nm.b;',
      'vec2 u=p.xy+p.z*vec2(.45,.3);vec4 a1=texture2D(tNoise,u*.9),a2=texture2D(tNoise,u*4.7+.3),a3=texture2D(tNoise,u*23.);float f2=1.-smoothstep(3.,12.,t),f3=1.-smoothstep(.4,2.2,t);',
      'vec2 dg=(a1.ba-.5)*.5+(a2.ba-.5)*.6*f2+(a3.ba-.5)*.75*f3;float nz=(a1.r-.5)*1.5+(a2.r-.5)*1.1*f2+(a3.r-.5)*.6*f3;',
      'float sn=smoothstep(.55,.70,n0.z+nz*.16-(1.-ao)*.05);',
      'vec3 nr=normalize(vec3(n0.xy-dg*.9,n0.z)),ns=normalize(vec3(n0.xy-dg*.17,n0.z));',
      'float st=.5+.5*sin(p.z*160.+nz*7.);vec3 rock=mix(vec3(.085,.075,.07),vec3(.21,.175,.15),sat(.45+nz*.7+(st-.5)*.3));vec3 alb=mix(rock,vec3(.86,.89,.94),sn);vec3 n=normalize(mix(nr,ns,sn));',
      'float sh=smoothstep(-.012,.03,p.z-texture2D(tS,p.xy/24.).r)*mix(.12,1.,smoothstep(1.7,2.15,p.z+nz*.1));',
      'vec3 amb=mix(vec3(.27,.27,.29),vec3(.27,.40,.70),n.z*.5+.5)*(.25+.75*ao*ao);vec3 c=alb*(SC*max(dot(n,uSun),0.)*sh+amb);',
      'c+=SC*sh*sn*.05*pow(max(dot(n,normalize(uSun-d)),0.),24.);c+=SC*sh*sn*f3*step(.985,a3.g+a2.g*.18)*.0;',
      'gl_FragColor=vec4(aer(c,d,t,(p.z+uC.y/250.)*.5),1.);}'].join('\n') });
  function grid(hole) { var n = GN, p = new Float32Array((n + 1) * (n + 1) * 3), ix = [], q = n / 4 - 2; for (var z = 0; z <= n; z++) for (var x = 0; x <= n; x++) { var i = (z * (n + 1) + x) * 3; p[i] = x - n / 2; p[i + 2] = z - n / 2; }
    for (z = 0; z < n; z++) for (x = 0; x < n; x++) { var a = x - n / 2, b = z - n / 2; if (hole && a >= -q && a < q && b >= -q && b < q) continue; i = z * (n + 1) + x; if ((x + z) & 1) ix.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2); else ix.push(i, i + n + 1, i + n + 2, i, i + n + 2, i + 1); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); return g; }
  var g0 = grid(false), g1 = grid(true); for (i = 0; i < (LOW ? 6 : 6); i++) { var m = new THREE.Mesh(i ? g1 : g0, gm); m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.s = CELL * Math.pow(2, i) * (LOW ? 1.25 : 1); scene.add(m); LV.push(m); }
  function terr() { LV.forEach(function (m) { var s = m.userData.s, k = 2 * s; m.matrix.makeScale(s, s, s); m.matrix.setPosition(Math.round(cam.position.x / k) * k, 0, Math.round(cam.position.z / k) * k); m.matrixWorldNeedsUpdate = true; }); }

  /* ---------- AIGLE ---------- */
  var sunL = new THREE.DirectionalLight(0xffffff, 1); sunL.color.setRGB(6.4, 3.95, 1.95); sunL.castShadow = true; sunL.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048); var sc = sunL.shadow.camera; sc.left = sc.bottom = -1.7; sc.right = sc.top = 1.7; sc.near = 1; sc.far = 12; sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .012; scene.add(sunL, sunL.target);
  var hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); hemi.color.setRGB(.55, .66, .92); hemi.groundColor.setRGB(.78, .72, .74); scene.add(hemi);
  function geoB(b) { var h = new Uint32Array(b, 0, 2), n = h[0], m = h[1], o = 8, ix = new Uint32Array(b.slice(o, o + m * 4)); o += m * 4; var q = new Int16Array(b.slice(o, o + n * 6)); o += n * 6; var k = new Uint8Array(b.slice(o, o + n * 3)); o += n * 3; var u = new Uint8Array(b.slice(o, o + n * 3)), p = new Float32Array(n * 3); for (var i = 0; i < p.length; i++) p[i] = q[i] / 32767 * 1.4;
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setAttribute('aK', new THREE.BufferAttribute(k, 3, true)); g.setAttribute('aU', new THREE.BufferAttribute(u, 3, true)); g.computeVertexNormals(); return g; }
  var NP = 40, PZ = []; for (i = 0; i < NP; i++) PZ.push(new V3());
  var PU = { uP: { value: PZ }, uW: { value: new THREE.Vector4() } };   // uW : torsion, repli, piqué
  var PV = 'uniform vec3 uP[' + NP + '];uniform vec4 uW;\nvec3 pose(vec3 v,inout vec3 n){float k=clamp((v.y+.06)/1.36,0.,1.)*' + (NP - 1) + '.;int i=int(min(floor(k),' + (NP - 2) + '.));vec3 q=mix(uP[i],uP[i+1],k-float(i));float tw=uW.x*smoothstep(.15,.9,v.y)-.087;float ct=cos(tw),st=sin(tw);float x=.12+(v.x-.12)*ct-v.z*st,z=v.z*ct+(v.x-.12)*st;x+=-uW.y*.26*max(v.y-.40,0.)+uW.y*.10*exp(-pow((v.y-.45)/.2,2.))-uW.z*1.25*max(v.y-.22,0.);float c=cos(q.z),s=sin(q.z);n=vec3(n.x*ct-n.z*st,n.y,n.z*ct+n.x*st);n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);return vec3(x,q.x-z*s+.028,q.y+z*c+.032);}\n';
  var BU = { uTA: { value: new V3(1, 1, 1) }, uTB: { value: new V3(1, 1, 1) }, uTC: { value: new V3(1, 1, 1) }, uTM: { value: 0 }, uTCk: { value: 0 }, uEm: { value: 0 } };
  function birdMat(w) { var m = new THREE.MeshStandardMaterial({ roughness: .62, metalness: 0, side: THREE.DoubleSide });
    m.onBeforeCompile = function (s) { if (w) { s.uniforms.uP = PU.uP; s.uniforms.uW = PU.uW; } for (var bk in BU) s.uniforms[bk] = BU[bk]; s.uniforms.uTt = U.uT;
      s.vertexShader = 'attribute vec3 aK,aU;varying vec3 vK,vU;\n' + (w ? PV : '') + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvK=aK*aK;vU=aU;' + (w ? 'vec3 pp=pose(position,objectNormal);' : '')).replace('#include <begin_vertex>', w ? 'vec3 transformed=pp;' : '#include <begin_vertex>');
      s.fragmentShader = 'uniform vec3 uTA,uTB,uTC;uniform float uTM,uTCk,uEm,uTt;varying vec3 vK,vU;float h1(float x){return fract(sin(x*12.9898)*43758.5);}\n' + s.fragmentShader.replace('#include <color_fragment>', 'float lk=dot(vK,vec3(.3,.59,.11));vec3 tk=mix(uTA,uTB,smoothstep(.03,.75,lk));tk=mix(tk,uTC,uTCk*smoothstep(.62,.98,vU.x));vec3 vK2=mix(vK,tk,uTM);float av=abs(vU.y*2.-1.);float br=(vU.x-av*.13)*95.+vU.z*400.;float fw=clamp(1.5-fwidth(br)*1.2,0.,1.);float bb=mix(.5,mix(h1(floor(br)),h1(floor(br)+1.),smoothstep(0.,1.,fract(br))),fw);float ft=step(vU.z,.95);float g=(bb*.95+.38+pow(max(av,vU.x*vU.x*vU.x),5.)*.75+(vU.z-.45)*.45)*(.72+vU.x*.35)+max(0.,1.-av*16.)*.5;diffuseColor.rgb*=vK2*mix(1.,g*(vK.g>.4?1.:1.75),ft);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vK2*uEm*(.55+.45*sin(uTt*6.+vU.x*9.+vU.y*4.));').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.28,roughness,step(vU.z,.95));'); };
    return m; }
  var bird = new THREE.Group(), gB = geoB(A[4]), gW = geoB(A[5]);
  function add(g, w, mir) { var m = new THREE.Mesh(g, birdMat(w)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (mir) m.scale.y = -1;
    if (w) { var dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); dm.onBeforeCompile = function (s) { s.uniforms.uP = PU.uP; s.uniforms.uW = PU.uW; s.vertexShader = PV + s.vertexShader.replace('#include <begin_vertex>', 'vec3 nn=vec3(0.,0.,1.);vec3 transformed=pose(position,nn);'); }; m.customDepthMaterial = dm; }
    bird.add(m); return m; }
  add(gB, false); add(gW, true); add(gW, true, true); scene.add(bird);
  var W = { ph: 0, env: 0, dive: 0, load: 0 };
  function wings(dt, flap, dive, load) { W.env = damp(W.env, flap, flap > W.env ? 9 : 3.2, dt); W.dive = damp(W.dive, dive, 5, dt); W.load = damp(W.load, load, 4, dt); W.ph += dt * mix(3, 11.5, W.env);
    var e = W.env, s = Math.sin(W.ph), d = Math.cos(W.ph), D2 = W.dive, idle = Math.sin(U.uT.value * 1.7) * .02, a0 = .15 * (1 - D2) + e * .60 * s + W.load * .10 + idle, a1 = e * .40 * Math.sin(W.ph - 1) - .14 * (1 - D2), tip = .33 * (1 - D2 * .8) + e * .32 * -d + W.load * .28, fold = e * Math.max(0, d) * .55 + .10 + D2 * .8;
    var Y = -.06, Z = 0, z0 = 0, n = 200, st = 1.36 / n, j = 0; for (var i = 0; i <= n; i++) { var y = -.06 + i * st, th = a0 * ss(-.02, .10, y) + a1 * ss(.24, .56, y) + tip * Math.pow(cl((y - .62) / .5, 0, 1), 1.4), c = 1 - .16 * Math.min(fold, 1) * ss(.30, .62, y) - D2 * .52 * ss(.16, .4, y); if (y <= 0) z0 = Z; while (j < NP && y >= -.06 + 1.36 * j / (NP - 1) - st * .51) { PZ[j].set(Y, Z - z0, th); j++; } Y += Math.cos(th) * st * c; Z += Math.sin(th) * st * c; }
    for (; j < NP; j++) PZ[j].set(Y, Z - z0, th); PU.uW.value.set(e * .21 * d, Math.min(fold, 1), D2 * .62, 0); return -.022 * e * Math.sin(W.ph - .6); }

  /* ---------- particules, traînées, anneaux, courants d'air ---------- */
  var PN = 700, pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 4), ps = new Float32Array(PN), PA = [], pi = 0; for (i = 0; i < PN; i++) PA.push({ l: 0, m: 1, v: new V3(), g: 0, c: [1, 1, 1], s: 1 });
  var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aC', new THREE.BufferAttribute(pc, 4)); pg.setAttribute('aS', new THREE.BufferAttribute(ps, 1));
  var pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uH: { value: 800 } }, vertexShader: 'attribute vec4 aC;attribute float aS;varying vec4 vC;uniform float uH;void main(){vC=aC;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(aS*uH/max(.3,-p.z),220.);}', fragmentShader: 'varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r)*abs(vC.a);gl_FragColor=vec4(vC.rgb*a,vC.a<0.?0.:a);}' });
  var PT = new THREE.Points(pg, pm); PT.frustumCulled = false; PT.renderOrder = 5; scene.add(PT);
  function part(x, y, z, vx, vy, vz, life, size, c, a, gr) { var q = PA[pi]; pp[pi * 3] = x; pp[pi * 3 + 1] = y; pp[pi * 3 + 2] = z; q.v.set(vx, vy, vz); q.l = q.m = life; q.s = size; q.c = c; q.a = a; q.g = gr || 0; pi = (pi + 1) % PN; }
  function parts(dt) { for (var i = 0; i < PN; i++) { var q = PA[i]; if (q.l <= 0) { ps[i] = 0; continue; } q.l -= dt; var k = Math.max(0, q.l / q.m); q.v.y -= q.g * dt; q.v.multiplyScalar(Math.exp(-1.2 * dt)); pp[i * 3] += q.v.x * dt; pp[i * 3 + 1] += q.v.y * dt; pp[i * 3 + 2] += q.v.z * dt; ps[i] = q.s * (q.a < 0 ? k : 1.6 - .6 * k); pc[i * 4] = q.c[0]; pc[i * 4 + 1] = q.c[1]; pc[i * 4 + 2] = q.c[2]; pc[i * 4 + 3] = q.a * k; } pg.attributes.position.needsUpdate = pg.attributes.aC.needsUpdate = pg.attributes.aS.needsUpdate = true; }
  /* filets d'air au bout des ailes */
  var TL = 34, TR = [1, -1].map(function () { var g = new THREE.BufferGeometry(), p = new Float32Array(TL * 6), a = new Float32Array(TL * 2), ix = []; for (var i = 0; i < TL; i++) { a[i * 2] = a[i * 2 + 1] = Math.pow(1 - i / (TL - 1), 1.5); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aA', new THREE.BufferAttribute(a, 1)); g.setIndex(ix); var m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } }, vertexShader: 'attribute float aA;varying float v;void main(){vec4 p=viewMatrix*vec4(position,1.);v=aA*smoothstep(1.2,3.2,-p.z);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float v;uniform float uA;void main(){gl_FragColor=vec4(vec3(1.25,1.2,1.15),v*uA);}' })); m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return { m: m, p: p, h: [], }; });
  /* anneaux */
  var ringG = new THREE.TorusGeometry(1, .042, 10, 72), haloG = new THREE.PlaneGeometry(2.9, 2.9), RINGS = [], RM = 5;
  var RVS = 'varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  for (i = 0; i < RM; i++) { var gr = new THREE.Group(), ru = { uK: { value: 1 }, uT: U.uT, uG: { value: 0 } };
    var a1 = new THREE.Mesh(ringG, new THREE.ShaderMaterial({ transparent: true, uniforms: ru, vertexShader: RVS, fragmentShader: 'varying vec2 vU;uniform float uK,uT,uG;void main(){float s=.7+.6*sin(vU.x*37.7-uT*5.);vec3 c=mix(vec3(6.5,3.0,.5),vec3(6.5,.8,3.6),uG);gl_FragColor=vec4(c*s*(.35+uK*.9),.35+.65*uK);}' }));
    var a2 = new THREE.Mesh(haloG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: ru, vertexShader: RVS, fragmentShader: 'varying vec2 vU;uniform float uK,uT,uG;void main(){vec2 p=(vU-.5)*2.9;float r=length(p),a=atan(p.y,p.x);float g=exp(-abs(r-1.)*9.)*.95;float w=smoothstep(1.,.55,r)*smoothstep(.1,.9,r)*pow(.5+.5*sin(a*5.+r*9.-uT*4.),4.)*.35;vec3 c=mix(vec3(1.6,.9,.25),vec3(1.7,.35,1.1),uG);gl_FragColor=vec4(c*(g+w)*uK*smoothstep(1.45,1.2,r),1.);}' }));
    a2.renderOrder = 3; gr.add(a1, a2); gr.visible = false; scene.add(gr); RINGS.push({ g: gr, u: ru, r: 12, p: gr.position, n: new V3(), id: -1, pop: 0 }); }
  /* courants ascendants : un par grande case, toujours au même endroit */
  var CS = 760, TH = [], TN = 130, tgp = new Float32Array(9 * TN * 3), tr = rng(5); for (i = 0; i < tgp.length; i += 3) { tgp[i] = Math.floor(i / 3 / TN); tgp[i + 1] = tr(); tgp[i + 2] = tr(); }
  for (i = 0; i < 9; i++) TH.push(new THREE.Vector4());
  var tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tgp, 3)); var thP = new THREE.Points(tg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uP: { value: TH }, uH: pm.uniforms.uH }, vertexShader: 'uniform vec4 uP[9];uniform float uT,uH;varying float vA;void main(){vec4 c=uP[int(position.x+.5)];float k=fract(position.z+uT*(.035+position.y*.02));float a=position.y*62.8+k*14.+uT*.5;float r=c.w*(.35+.65*fract(position.y*7.3))*(.7+.5*k);vec3 w=c.xyz+vec3(cos(a)*r,k*320.,sin(a)*r);vec4 p=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(.9*uH/max(1.,-p.z),26.);vA=smoothstep(0.,.12,k)*smoothstep(1.,.7,k)*smoothstep(6.,30.,-p.z);}', fragmentShader: 'varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.5,1.05,.5)*smoothstep(1.,0.,r)*vA*.55,1.);}' })); thP.frustumCulled = false; scene.add(thP);
  function therm(x, z) { var cx = Math.floor(x / CS), cz = Math.floor(z / CS), n = 0; for (var a = -1; a < 2; a++) for (var b = -1; b < 2; b++) { var r = rng((cx + a) * 7349 + (cz + b) * 9151 + 77), X = (cx + a + .2 + r() * .6) * CS, Z = (cz + b + .2 + r() * .6) * CS; TH[n++].set(X, hAt(X, Z) - 5, Z, 26 + r() * 16); } }
  /* plumes d'or (vol libre) */
  var FEN = 10, FE = [], feM = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .35, roughness: .3, side: THREE.DoubleSide }); feM.color.setRGB(1, .62, .12); feM.emissive.setRGB(.9, .42, .05);
  var feG = (function () { var n = 16, p = [], ix = []; for (var i = 0; i <= n; i++) { var u = i / n, w = .16 * Math.min(1, u * 4) * Math.pow(1 - Math.pow(u, 3), .6); for (var j = -2; j <= 2; j++) p.push(w * j / 2 + .05 * u * u, u - .5, .09 * Math.sin(u * 2.6) + .05 * (1 - j * j / 4) * Math.min(1, u * 5)); if (i) for (j = 0; j < 4; j++) { var a = (i - 1) * 5 + j; ix.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } } var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  var feR = feM.clone(); feR.color.setRGB(.7, .3, 1); feR.emissive.setRGB(.9, .2, 1.1);
  for (i = 0; i < FEN; i++) { m = new THREE.Mesh(feG, i ? feM : feR); m.scale.setScalar(i ? 4.2 : 6); m.visible = false; scene.add(m); FE.push({ m: m, on: false, rb: !i }); }

  /* ---------- NUAGES VOLUMÉTRIQUES + IMAGE FINALE ---------- */
  var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  var CU = un({ tD: { value: null }, tA: { value: tA }, tB: { value: tB }, tTop: { value: tTop }, uI: { value: new THREE.Matrix4() }, uC: { value: new V3() }, uF: { value: new V3() }, uFr: { value: 0 } });
  var ST = LOW ? 46 : 84, cloudM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: CU, vertexShader: 'uniform mat4 uI;varying vec3 vD;varying vec2 vU;void main(){vU=position.xy*.5+.5;vec4 p=uI*vec4(position.xy,1.,1.);vD=p.xyz/p.w;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'precision highp sampler3D;\n' + COM + '\n' + ['uniform sampler2D tD,tTop;uniform sampler3D tA,tB;uniform vec3 uC,uF;uniform float uFr;varying vec3 vD;varying vec2 vU;',
      'const float BOT=1.45;float topz(vec2 p){float t=texture(tTop,p/48.).r;return t>2.28?2.28+(t-2.28)*.3:t;}',
      'float dens(vec3 p,float top,float det,float lod){float ed=top-p.z;if(ed<=0.||p.z<BOT)return 0.;float n=texture(tA,(p+vec3(uT*.02,0.,0.))/3.1).r;float d=min(ed/.42,1.)*smoothstep(BOT,BOT+.12,p.z)+(n-.62)*2.3;if(d<=0.)return 0.;if(det>.5){float k=texture(tB,(p+vec3(.13*n,0.,-uT*.012))/.46).r,k2=lod<.5?texture(tB,p/.115).r:.5;d-=(.5*(1.-k)+.2*(1.-k2)*(1.-lod))*(1.-sat(d*.8));}return sat(d*1.7);}',
      'float hg(float m,float g){return (1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*.25;}',
      'void main(){vec3 q=normalize(vD-uC*250.);float z=texture2D(tD,vU).r;float dd=1e5;if(z<.99999){float n=.3,f=30000.;dd=2.*n*f/(f+n-(z*2.-1.)*(f-n))/dot(q,uF)/250.;}',
      'vec3 d=vec3(q.x,-q.z,q.y),o=vec3(uC.x,-uC.z,uC.y);float t0=0.,t1=min(dd,46.);const float zt=2.95;if(o.z>zt){if(d.z>=0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}t0=(zt-o.z)/d.z;}if(d.z<0.)t1=min(t1,(BOT-o.z)/d.z);else t1=min(t1,(zt-o.z)/max(d.z,1e-4));if(o.z<BOT){if(d.z<=0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}t0=(BOT-o.z)/d.z;t1=min(dd,min(46.,(zt-o.z)/d.z));}',
      'float mu=dot(d,uSun);vec3 ph;ph.x=.72*hg(mu,.72)+.28*hg(mu,-.22);ph.y=.72*hg(mu,.396)+.28*hg(mu,-.121);ph.z=.72*hg(mu,.218)+.28*hg(mu,-.067);',
      'float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588*uFr,vec2(.06711056,.00583715))));vec3 C=vec3(0.);float T=1.,t=t0;bool fi=true;',
      'for(int i=0;i<' + ST + ';i++){if(t>=t1||T<.015)break;float st=max(' + (LOW ? '.034' : '.02') + ',' + (LOW ? '.021' : '.0115') + '*t);if(fi){t+=st*j;fi=false;}vec3 p=o+d*t;float top=topz(p.xy),gap=p.z-top;if(gap>0.){t+=max(st,gap*(d.z<-.1?1.1:1.6));continue;}float lod=sat(t/10.);float dn=dens(p,top,1.,lod);if(dn<.01){t+=st;continue;}',
      'float sg=dn*34.,tau=0.,ls=.03,l=.015;for(int k=0;k<' + (LOW ? 3 : 4) + ';k++){vec3 e=p+uSun*l;tau+=dens(e,topz(e.xy),k<1?1.:0.,1.)*ls*34.;ls*=' + (LOW ? '3.' : '2.3') + ';l+=ls*.75;}',
      'float sh=smoothstep(-.05,.1,p.z-texture2D(tS,p.xy/24.).r);float E=ph.x*exp(-tau)+.56*ph.y*exp(-tau*.3)+.3136*ph.z*exp(-tau*.09);float dep=sat((top-p.z)/.75);vec3 amb=mix(vec3(.50,.64,.92),vec3(.15,.215,.36),pow(dep,.6));',
      'float dt=exp(-sg*st);C+=aer(SC*E*sh*1.25+amb,d,t,p.z)*T*(1.-dt);T*=dt;t+=st;}if(T<.02)T=0.;gl_FragColor=vec4(C,T);}'].join('\n') });
  var FU = { tC: { value: null }, tK: { value: null }, tD: { value: null }, uR: { value: new THREE.Vector4() }, uV: { value: 0 }, uFl: { value: 0 }, uAsp: { value: 1 } };
  var finM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: FU, vertexShader: 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: ['uniform sampler2D tC,tK,tD;uniform vec4 uR;uniform float uV,uFl,uAsp;varying vec2 vU;float lz(float z){return .3*30000./(30000.-z*(29999.7));}',
      'vec3 at(vec2 u){float D=log(lz(texture2D(tD,u).r));vec2 g=u*uR.zw-.5,i=floor(g);vec4 s=vec4(0.);float ws=0.;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 c=i+vec2(x,y);vec2 f=1.-abs(g-c);vec2 w2=(c+.5)/uR.zw;float w=(f.x*f.y+.02)*(1e-4+exp(-abs(log(lz(texture2D(tD,w2).r))-D)*9.));s+=(texture2D(tK,w2)+.5*texture2D(tK,w2+vec2(1.,0.)/uR.zw)*0.)*w;ws+=w;}s/=ws;return texture2D(tC,u).rgb*s.a+s.rgb;}',
      'vec3 tone(vec3 x){x*=.62;return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}',
      'float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}',
      'void main(){vec2 e=1./uR.xy;vec3 c=at(vU);vec3 a=tone(c);',
      /* lissage des bords (FXAA léger sur la couleur de la scène) */
      'float l0=lum(a),lN=lum(tone(texture2D(tC,vU+vec2(0.,e.y)).rgb)),lS=lum(tone(texture2D(tC,vU-vec2(0.,e.y)).rgb)),lE=lum(tone(texture2D(tC,vU+vec2(e.x,0.)).rgb)),lW=lum(tone(texture2D(tC,vU-vec2(e.x,0.)).rgb));float mx=max(max(lN,lS),max(lE,lW)),mn=min(min(lN,lS),min(lE,lW));if(mx-mn>.09){vec2 dr=vec2(-(lN-lS),(lE-lW));dr=normalize(dr+1e-5)*e;a=(a+tone(at(vU+dr*.7))+tone(at(vU-dr*.7)))/3.;}',
      'vec2 p=vU-.5;float r2=dot(p*vec2(1.1,1.),p*vec2(1.1,1.));if(uV>.01){vec3 s=a;for(int i=1;i<6;i++)s+=tone(at(vU-p*float(i)*.010*uV));a=mix(a,s/6.,smoothstep(.03,.22,r2));}',
      'a*=1.-.5*r2;a=mix(a,a*a*(3.-2.*a),.28);a=mix(a,vec3(1.,.93,.8),uFl);gl_FragColor=vec4(a,1.);}'].join('\n') });
  var rtS, rtK, SCL = +LS.g('scl', TOUCH ? .8 : 1), PW = 0, PH = 0;
  function size() { var w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, LOW ? 1.5 : 2), mp = LOW ? 1.0e6 : 2.3e6, s = Math.min(dpr, Math.sqrt(mp / (w * h))) * SCL; if (Q.has('px')) s = +Q.get('px');
    PW = Math.max(160, Math.round(w * s)); PH = Math.max(160, Math.round(h * s)); R3.setSize(PW, PH, false); R3.domElement.style.width = w + 'px'; R3.domElement.style.height = h + 'px';
    if (rtS) { rtS.dispose(); rtS.depthTexture.dispose(); rtK.dispose(); } var o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
    rtS = new THREE.WebGLRenderTarget(PW, PH, o); rtS.depthTexture = new THREE.DepthTexture(PW, PH, THREE.UnsignedIntType); rtS.depthTexture.minFilter = rtS.depthTexture.magFilter = THREE.NearestFilter; var d = LOW ? 3 : 2; rtK = new THREE.WebGLRenderTarget(Math.ceil(PW / d), Math.ceil(PH / d), o); rtK.texture.minFilter = rtK.texture.magFilter = THREE.LinearFilter;
    cam.aspect = w / h; FU.uAsp.value = w / h; pm.uniforms.uH.value = PH; }
  addEventListener('resize', size); size();
  var mI = new THREE.Matrix4();
  function draw() { cam.updateMatrixWorld(); mI.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); skyM.material.uniforms.uI.value.copy(mI); CU.uI.value.copy(mI); gm.uniforms.uC.value.copy(cam.position); CU.uC.value.copy(cam.position).divideScalar(K); skyM.material.uniforms.uC.value.copy(CU.uC.value); cam.getWorldDirection(CU.uF.value); CU.uFr.value = (CU.uFr.value + 1) % 8; terr();
    R3.setRenderTarget(rtS); R3.clear(); R3.render(scene, cam);
    CU.tD.value = rtS.depthTexture; quad.material = cloudM; R3.setRenderTarget(rtK); R3.render(qs, qc);
    FU.tC.value = rtS.texture; FU.tK.value = rtK.texture; FU.tD.value = rtS.depthTexture; FU.uR.value.set(PW, PH, rtK.width, rtK.height); quad.material = finM; R3.setRenderTarget(null); R3.render(qs, qc); }

  /* ---------- SON (tout est fabriqué par le code) ---------- */
  var AC = null, SN = {}, MUT = LS.g('mute', '0') === '1';
  function audio() { if (AC) { if (AC.state === 'suspended') AC.resume(); return; } var C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); var ma = SN.m = AC.createGain(); ma.gain.value = MUT ? 0 : .8; ma.connect(AC.destination);
    var n = AC.sampleRate * 3, b = SN.b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; for (i = 0; i < 4000; i++) d[n - 4000 + i] = mix(d[n - 4000 + i], d[i], i / 4000);
    function w(type, f, q) { var s = AC.createBufferSource(); s.buffer = b; s.loop = true; var l = AC.createBiquadFilter(); l.type = type; l.frequency.value = f; l.Q.value = q; var g = AC.createGain(); g.gain.value = 0; s.connect(l); l.connect(g); g.connect(ma); s.start(); return { f: l.frequency, g: g.gain }; }
    SN.w1 = w('lowpass', 300, .4); SN.w2 = w('bandpass', 1400, 1.2);
    var dl = AC.createDelay(1); dl.delayTime.value = .33; var fb = AC.createGain(); fb.gain.value = .42; SN.d = dl; dl.connect(fb); fb.connect(dl); dl.connect(ma); mus(); }
  function env(g, t, a, d, v) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); }
  function tone(f, t, d, v, type, wet) { if (!AC) return; var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; env(g, t, .012, d, v); o.connect(g); g.connect(SN.m); if (wet) g.connect(SN.d); o.start(t); o.stop(t + d + .1); }
  function whoosh(v, f) { if (!AC) return; var t = AC.currentTime, s = AC.createBufferSource(), l = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = SN.b; l.type = 'bandpass'; l.Q.value = .8; l.frequency.setValueAtTime(f * .5, t); l.frequency.linearRampToValueAtTime(f, t + .1); l.frequency.linearRampToValueAtTime(f * .4, t + .3); env(g, t, .07, .26, v); s.connect(l); l.connect(g); g.connect(SN.m); s.start(t, Math.random() * 2); s.stop(t + .45); }
  var PEN = [0, 2, 4, 7, 9]; function note(k) { return 392 * Math.pow(2, (PEN[k % 5] + 12 * Math.floor(k / 5)) / 12); }
  function ding(k, per) { if (!AC) return; var t = AC.currentTime, n = note(Math.min(k, 11)); tone(n, t, .9, .16, 'sine', 1); tone(n * 2, t, .5, .06, 'triangle', 1); tone(n * 1.5, t + .07, .8, .10, 'sine', 1); if (per) { tone(n * 2, t + .14, 1, .10, 'sine', 1); tone(n * 3, t + .21, 1, .05, 'sine', 1); } }
  function cry() { if (!AC) return; var t = AC.currentTime; [[0, .42, 2700], [.46, .2, 2500], [.7, .18, 2430], [.92, .16, 2360]].forEach(function (q) { var o = AC.createOscillator(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(q[2], t + q[0]); o.frequency.linearRampToValueAtTime(q[2] * 1.12, t + q[0] + q[1] * .35); o.frequency.linearRampToValueAtTime(q[2] * .78, t + q[0] + q[1]); l.frequency.value = 34; lg.gain.value = 60; l.connect(lg); lg.connect(o.frequency); env(g, t + q[0], .03, q[1], .07); o.connect(g); g.connect(SN.m); g.connect(SN.d); o.start(t + q[0]); l.start(t + q[0]); o.stop(t + q[0] + q[1] + .1); l.stop(t + q[0] + q[1] + .1); }); }
  function mus() { var nx = AC.currentTime + .4, b = 0, CH = [[0, 7, 12, 16], [-3, 4, 9, 12], [-7, 0, 5, 9], [-5, 2, 7, 11]]; setInterval(function () { if (document.hidden) { nx = Math.max(nx, AC.currentTime + .3); return; } while (nx < AC.currentTime + .7) { var c = CH[(b >> 3) % 4]; if (b % 8 === 0) c.forEach(function (s, i) { var o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 130.8 * Math.pow(2, s / 12) * (1 + (i - 1.5) * .0016); f.type = 'lowpass'; f.frequency.value = 520; g.gain.setValueAtTime(0, nx); g.gain.linearRampToValueAtTime(.034, nx + 1.6); g.gain.linearRampToValueAtTime(0, nx + 5.2); o.connect(f); f.connect(g); g.connect(SN.m); o.start(nx); o.stop(nx + 5.3); }); if (S.mode === 'course' && b % 2 === 0) tone(65.4 * Math.pow(2, c[0] / 12), nx, .5, .13, 'triangle'); if ((b * 5) % 8 < 5) tone(523.2 * Math.pow(2, c[(b * 3) % 4] / 12), nx, .8, .022, 'sine', 1); b++; nx += .5; } }, 250); }

  /* ---------- COMMANDES ---------- */
  var IN = { x: 0, y: 0, flap: 0, dive: 0 }, KEY = {}, JS = null, BF = {}, INV = LS.g('inv', '0') === '1';
  addEventListener('keydown', function (e) { if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; KEY[e.code] = 1; audio(); var dg = /^Digit([1-8])$/.exec(e.code); if (dg && S.st === 'jeu') { var fk = Object.keys(FIG)[+dg[1] - 1]; if (fk) doTrick(fk); } if (e.code === 'KeyE' && S.st === 'jeu' && TKS()) doTrick(TKS()); if (e.code === 'Escape' && MEN[S.st] && S.st !== 'menu') { menu(); return; } if (e.code === 'Escape' || e.code === 'KeyP') { if (S.st === 'jeu') pause(true); else if (S.st === 'pause') pause(false); } if ((e.code === 'Enter' || e.code === 'Space') && S.st === 'fin' && S.tf > 1) { start(S.mode); } });
  addEventListener('keyup', function (e) { KEY[e.code] = 0; }); addEventListener('blur', function () { KEY = {}; JS = null; BF = {}; });
  var pad = $('vue'); pad.addEventListener('pointerdown', function (e) { audio(); if (S.st !== 'jeu') return; if (e.pointerType === 'mouse') { KEY[e.button === 2 ? 'M2' : 'M1'] = 1; return; } if (!JS) { JS = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; stick(); } });
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { MS.x = cl((e.clientX / innerWidth * 2 - 1) * 1.5, -1, 1); MS.y = cl((1 - e.clientY / innerHeight * 2) * 1.5, -1, 1); MS.on = 1; return; } if (JS && JS.id === e.pointerId) { var r = Math.min(innerWidth, innerHeight) * .17, dx = e.clientX - JS.x, dy = e.clientY - JS.y, l = Math.hypot(dx, dy); if (l > r) { JS.x += dx * (1 - r / l); JS.y += dy * (1 - r / l); dx *= r / l; dy *= r / l; } JS.dx = dx / r; JS.dy = dy / r; stick(); } });
  function up(e) { if (e.pointerType === 'mouse') { KEY.M1 = KEY.M2 = 0; } if (JS && JS.id === e.pointerId) { JS = null; stick(); } } addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', function (e) { e.preventDefault(); });
  var MS = { x: 0, y: 0, on: 0 };
  function stick() { var s = $('stk'); s.hidden = !JS; if (JS) { s.style.left = JS.x + 'px'; s.style.top = JS.y + 'px'; var r = Math.min(innerWidth, innerHeight) * .1; s.firstChild.style.transform = 'translate(' + JS.dx * r + 'px,' + JS.dy * r + 'px)'; } }
  [['bF', 'flap'], ['bD', 'dive']].forEach(function (q) { var b = $(q[0]); b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); audio(); BF[q[1]] = e.pointerId; b.classList.add('on'); b.setPointerCapture(e.pointerId); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { b.addEventListener(n, function () { BF[q[1]] = undefined; b.classList.remove('on'); }); }); });
  function read(dt) { var x = (KEY.KeyD || KEY.ArrowRight ? 1 : 0) - (KEY.KeyA || KEY.ArrowLeft ? 1 : 0), y = (KEY.KeyW || KEY.ArrowUp ? 1 : 0) - (KEY.KeyS || KEY.ArrowDown ? 1 : 0), f = KEY.Space || KEY.M1 || BF.flap !== undefined, d = KEY.ShiftLeft || KEY.ShiftRight || KEY.M2 || BF.dive !== undefined; if (x || y) MS.on = 0;
    y = -y; /* flèche haut = nez vers le bas, comme un avion ; inversable */ if (JS) { x = JS.dx; y = JS.dy; } else if (MS.on && !TOUCH && !x && !y) { x = MS.x; y = MS.y; x = Math.sign(x) * Math.max(0, Math.abs(x) - .08) / .92; y = Math.sign(y) * Math.max(0, Math.abs(y) - .08) / .92; if (INV) y = -y; y = -y; }
    var gp = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < gp.length; i++) { var g = gp[i]; if (!g || !g.connected) continue; var gx = g.axes[0] || 0, gy = g.axes[1] || 0; if (Math.hypot(gx, gy) > .16) { x = gx; y = gy; MS.on = 0; } var B = function (k) { return g.buttons[k] && g.buttons[k].pressed; }; if (B(0) || B(7)) { f = 1; audio(); } if (B(1) || B(6)) d = 1; if (B(9) && !IN.st) { if (S.st === 'jeu') pause(true); else if (S.st === 'pause') pause(false); } IN.st = B(9); if (B(0) && !IN.a && S.st !== 'jeu') { if (S.st === 'pause') pause(false); else if (S.st === 'menu' || (S.st === 'fin' && S.tf > 1)) start('course'); } IN.a = B(0); break; }
    if (INV) y = -y; IN.x = damp(IN.x, x, 9, dt); IN.y = damp(IN.y, y, 9, dt); IN.flap = f ? 1 : 0; IN.dive = d ? 1 : 0; }

  /* ---------- PARTIE ---------- */
  var S = { st: 'menu', mode: 'menu', p: new V3(1000, 700, -1750), yaw: -.45, pit: 0, roll: 0, v: 34, sta: 1, time: 0, n: 0, combo: 0, pts: 0, tf: 0, dead: 0, near: 0, fl: 0 }, F = new V3(), Rr = new V3(), Up = new V3(), T1 = new V3(), T2 = new V3(), M4 = new THREE.Matrix4(), camP = new V3(), camT = new V3(), camO = new V3(), camR = 0, prev = new V3();
  function fwd(y, p, o) { return o.set(Math.cos(p) * Math.cos(y), Math.sin(p), -Math.cos(p) * Math.sin(y)); }
  var RQ = null; // générateur d'anneaux
  function newRing(R, id) { var L = RQ.last, d = mix(250, 330, RQ.r()) + Math.min(id, 40) * 2, best = null; for (var k = 0; k < 14; k++) { var a = RQ.a + (RQ.r() - .5) * mix(.7, 1.7, Math.min(1, id / 25)) + (k > 6 ? (RQ.r() - .5) * 2.4 : 0), x = L.x + Math.cos(a) * d, z = L.z - Math.sin(a) * d, need = -1e9; for (var i = 2; i <= 10; i++) { var u = i / 10, h = hAt(mix(L.x, x, u), mix(L.z, z, u)) + 26; need = Math.max(need, L.y + (h - L.y) / u); } need = Math.max(need, hAt(x, z) + 24); var want = RQ.r() < .78 ? Math.max(hAt(x, z) + 34, 560 + RQ.r() * 130) : hAt(x, z) + 34 + RQ.r() * 60, y = Math.max(need, cl(want, L.y - d * (id < 4 ? .1 : .38), L.y + d * .16)), bad = Math.max(0, y - L.y - d * .2) + Math.max(0, y - 860) * .5; if (!best || bad < best.b) best = { b: bad, x: x, y: y, z: z, a: a }; if (bad <= 0) break; }
    R.p.set(best.x, best.y, best.z); R.n.set(best.x - L.x, best.y - L.y, best.z - L.z).normalize(); RQ.a = best.a; L.copy(R.p); R.r = mix(15, 9.5, Math.min(1, id / 40)); R.id = id; R.pop = 0; R.g.visible = true; T1.copy(R.p).add(R.n); R.g.lookAt(T1); R.g.scale.setScalar(R.r); R.u.uG.value = id % 10 === 9 ? 1 : 0; }
  function putFeather(f, near) { for (var k = 0; k < 12; k++) { var a = S.yaw + (Math.random() - .5) * (near ? 2.2 : 5), d = 220 + Math.random() * 700, x = S.p.x + Math.cos(a) * d, z = S.p.z - Math.sin(a) * d, y = hAt(x, z) + 10 + Math.random() * Math.random() * 90; if (Math.random() < .7) y = Math.max(y, 560 + Math.random() * 90); if (y < 830) break; } f.m.position.set(x, y, z); f.on = true; f.m.visible = true; }
  function start(mode, cid) { audio(); if (cid) S.cid = cid; if (mode === 'circuit' && BD().ban) { S.st = 'voli'; ui(); voli(); msg('TROP PUISSANT !', 'le Phénix sacré est interdit en compétition · choisis un autre oiseau', 'rose'); return; } S.mode = mode; S.bt = 0; S.el = 0; S.ch = 0; S.chT = 0; TK = null; S.st = 'jeu'; S.n = S.combo = S.pts = 0; S.best = 0; S.time = 22; S.sta = 1; S.dead = 0; S.v = 42; S.pit = 0; S.roll = 0; S.t0 = 0; S.fl = .5; MS.on = 0; IN.x = IN.y = 0;
    var sx = 1000, sz = -1750, k = mode === 'course' ? 0 : mode === 'circuit' ? CIR().k : Math.random() * 6; S.p.set(sx + k * 700, 0, sz - k * 430); S.yaw = -.45; S.p.y = Math.max(hAt(S.p.x, S.p.z) + 130, 640); camP.set(0, 0, 0);
    RINGS.forEach(function (r) { r.g.visible = false; r.id = -1; }); FE.forEach(function (f) { f.m.visible = false; f.on = false; });
    if (mode === 'circuit') { var C0 = CIR(); S.yaw = C0.a; S.time = 0; RQ = { r: rng(C0.seed), a: S.yaw, last: S.p.clone() }; S.next = 0; RINGS.forEach(function (r, i) { if (i < C0.n) { newRing(r, i); r.u.uG.value = i === C0.n - 1 ? 1 : 0; } }); msg(C0.nm.toUpperCase(), C0.n + ' anneaux · fais le meilleur temps !'); }
    else if (mode === 'course') { var day = Math.floor(Date.now() / 864e5); RQ = { r: rng(day * 131 + 7), a: S.yaw, last: S.p.clone() }; S.next = 0; RINGS.forEach(function (r, i) { newRing(r, i); }); msg('PASSE DANS LES ANNEAUX', 'chaque anneau te redonne du temps'); } else { FE.forEach(function (f) { putFeather(f, 1); }); msg('EXPLORATION', 'attrape les plumes d\'or pour débloquer des oiseaux et des figures'); }
    ui(); cry(); }
  function pause(on) { S.st = on ? 'pause' : 'jeu'; ui(); }
  function menu() { S.st = 'menu'; S.mode = 'menu'; RINGS.forEach(function (r) { r.g.visible = false; }); FE.forEach(function (f) { f.m.visible = false; f.on = false; }); camP.set(0, 0, 0); ui(); }
  function end() { S.st = 'fin'; S.tf = 0; var b = +LS.g('best', 0), rec = S.pts > b; if (rec) LS.s('best', S.pts); $('fT').textContent = rec ? 'NOUVEAU RECORD !' : 'TEMPS ÉCOULÉ'; $('fS').textContent = S.pts; $('fD').innerHTML = S.n + (S.n > 1 ? ' anneaux' : ' anneau') + ' · meilleur combo x' + S.best + '<br>Record : ' + Math.max(b, S.pts); ui(); if (rec) { [0, 1, 2, 4].forEach(function (k, i) { setTimeout(function () { ding(k + 2, 1); }, i * 160); }); } else tone(196, AC ? AC.currentTime : 0, 1.4, .16, 'triangle', 1); }
  function msg(a, b, c) { var m = $('msg'); m.innerHTML = '<b>' + a + '</b>' + (b ? '<i>' + b + '</i>' : ''); m.className = ''; void m.offsetWidth; m.className = 'go' + (c ? ' ' + c : ''); }
  function burst(p, n, c, v) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, b = Math.random() * 2 - 1, q = Math.sqrt(1 - b * b) * v; part(p.x, p.y, p.z, Math.cos(a) * q + F.x * S.v * .7, b * v + F.y * S.v * .7, Math.sin(a) * q + F.z * S.v * .7, .6 + Math.random() * .8, .12 + Math.random() * .2, c, -1); } }
  function crash() { S.dead = 1.5; S.combo = 0; S.v = 0; S.fl = .25; whoosh(.6, 300); tone(70, AC ? AC.currentTime : 0, .5, .4, 'sine'); for (var i = 0; i < 60; i++) part(S.p.x, S.p.y, S.p.z, (Math.random() - .5) * 16, Math.random() * 10, (Math.random() - .5) * 16, 1 + Math.random() * 1.4, i % 3 ? 1.6 + Math.random() * 2 : .3, i % 3 ? [.95, 1, 1.15] : [.12, .08, .05], i % 3 ? .35 : .9, i % 3 ? 1 : 3); msg('AÏE !', S.mode === 'course' ? 'combo perdu' : ''); if (navigator.vibrate) try { navigator.vibrate(80); } catch (e) {} }
  function respawn() { var y = S.p.y; if (S.mode === 'course') { var r = RINGS.filter(function (q) { return q.id === S.next; })[0]; S.p.copy(r.p).addScaledVector(r.n, -170); S.yaw = Math.atan2(-r.n.z, r.n.x); S.p.y = Math.max(r.p.y + 10, hAt(S.p.x, S.p.z) + 40); } else S.p.y = hAt(S.p.x, S.p.z) + 110; S.pit = 0; S.roll = 0; S.v = 42; S.sta = Math.max(S.sta, .6); camP.set(0, 0, 0); }

  function fly(dt) { var auto = S.st !== 'jeu', x = IN.x, y = IN.y, f = IN.flap, d = IN.dive;
    if (auto) { fwd(S.yaw, 0, T1); var mxh = 0; for (var i = 1; i < 9; i++) mxh = Math.max(mxh, hAt(S.p.x + T1.x * i * 45, S.p.z + T1.z * i * 45)); var tgt = Math.max(mxh + 75, 585); x = Math.sin(U.uT.value * .16) * .28; y = cl((tgt - S.p.y) / 60, -.5, .8); f = S.v < 33 || y > .35 ? 1 : 0; d = 0; S.sta = 1; }
    if (S.dead > 0) { S.dead -= dt; if (S.dead <= 0) respawn(); return; }
    var can = f && S.sta > .02 && !S.tired; if (S.sta < .02) S.tired = 1; if (S.sta > .25 || !f) S.tired = 0; S.sta = cl(S.sta + (can ? -dt / (auto ? 5 : KE()) : dt / (d ? 9 : 5.5)), 0, 1);
    var km = auto ? 1 : KM(), kv = cl(S.v / 40, .6, 1.5), rt = x * 1.22 * km * (d ? .6 : 1); S.roll = damp(S.roll, rt, 4.2 * km, dt); S.yaw -= Math.sin(S.roll) * dt * 1.35 * km / Math.sqrt(kv);
    var pt = d ? -1.12 + y * .35 : y * (y > 0 ? .95 : 1.0); if (S.v < 24 && pt > 0) pt *= ss(13, 24, S.v); S.pit = damp(S.pit, pt, d ? 2.6 : 3.1, dt);
    var g = 12.5, dr = d ? .00125 : .0021 + Math.abs(Math.sin(S.roll)) * .0007; var PW = auto ? 1 : KA(); S.v += (-g * Math.sin(S.pit) - dr * S.v * S.v * (auto ? 1 : 105 / KV()) + (can ? 9.5 * PW : 0) + (!auto && S.bt > 0 ? 26 * KP() * (1 + S.ch * .2) : 0)) * dt; S.v = Math.max(12, S.v); var cpv = auto ? 105 : VCAP(); if (S.v > cpv) S.v = damp(S.v, cpv, 1.4, dt);
    fwd(S.yaw, S.pit, F); prev.copy(S.p); S.p.addScaledVector(F, S.v * dt); S.p.y -= Math.max(0, 27 - S.v) * .38 * dt; if (can) S.p.y += 2.6 * dt;
    therm(S.p.x, S.p.z); S.lift = 0; TH.forEach(function (q) { var r = Math.hypot(S.p.x - q.x, S.p.z - q.z), h = S.p.y - q.y; if (h < 330 && r < q.w * 1.5) S.lift = Math.max(S.lift, ss(q.w * 1.5, q.w * .6, r) * ss(330, 250, h)); }); if (S.lift && !auto) { S.p.y += S.lift * 17 * dt; S.sta = Math.min(1, S.sta + dt * .3 * S.lift); }
    if (S.p.y > 1150) S.p.y = damp(S.p.y, 1150, 2, dt);
    var hg = S.p.y - hAt(S.p.x, S.p.z); S.hg = hg; if (hg < 1.3) { nAt(S.p.x, S.p.z, T1); var into = -F.dot(T1); if (auto) S.p.y += 1.3 - hg; else if (into > .5 && S.v > 20) return crash(); else { S.p.y += 1.35 - hg; S.pit = Math.max(S.pit, Math.asin(cl(T2.copy(F).addScaledVector(T1, into).normalize().y, -1, 1)) + .06); S.v *= Math.exp(-dt * 1.1); for (i = 0; i < 3; i++) part(S.p.x, S.p.y - .8, S.p.z, F.x * S.v * .5 + (Math.random() - .5) * 6, 2 + Math.random() * 4, F.z * S.v * .5 + (Math.random() - .5) * 6, .9, 1.4, [.95, 1, 1.15], .3, 2); } }
    if (auto) return;
    elan(dt, d, hg);
    /* rase-mottes */ if (hg < 11 && S.v > 38) { S.near += dt; if (S.near > .8) { S.near = 0; S.pts += 5; S.sta = Math.min(1, S.sta + .12); pop('RASE-MOTTES +5'); } } else S.near = Math.max(0, S.near - dt);
    if (S.mode === 'course' || S.mode === 'circuit') { S.time += S.mode === 'circuit' ? dt : -dt; var R = RINGS.filter(function (q) { return q.id === S.next; })[0], a = T1.copy(prev).sub(R.p).dot(R.n), b = T2.copy(S.p).sub(R.p).dot(R.n); if (a < 0 && b >= 0) { T1.copy(prev).lerp(S.p, -a / (b - a)).sub(R.p); var q = T1.length() / R.r; if (q < 1.08) hit(R, q); else if (q < 6) miss(R); } else if (b > 130) miss(R); if (S.mode === 'course' && S.time <= 0) { S.time = 0; end(); } if (S.mode === 'course' && S.time < 5 && Math.ceil(S.time) !== S.tk) { S.tk = Math.ceil(S.time); tone(880, AC ? AC.currentTime : 0, .12, .12, 'square'); } }
    else FE.forEach(function (q) { var d2 = q.m.position.distanceTo(S.p); if (d2 < 7.5) { S.n++; var wv = q.rb ? 10 : 1, t = +LS.g('plumes', 0) + wv; LS.s('plumes', t); S.sta = 1; S.v += 8; ding(S.n % 10, 1); burst(q.m.position, 34, [3, 1.8, .4], 11); pop((q.rb ? 'PLUME ARC-EN-CIEL +10 · ' : 'PLUME D\'OR · ') + t + ' en tout'); S.bt = Math.max(S.bt, .5); putFeather(q); } else if (d2 > 1300) putFeather(q); }); }
  function hit(R, q) { var per = q < .38; if (S.mode === 'circuit') return hitC(R, per); S.combo++; S.best = Math.max(S.best, S.combo); S.n++; var bonus = R.id % 10 === 9, pt = (10 + (per ? 10 : 0)) * Math.min(5, 1 + Math.floor(S.combo / 5)) * (bonus ? 3 : 1); S.pts += pt; var add = mix(6.6, 3.9, Math.min(1, R.id / 45)) + (per ? 1 : 0) + (bonus ? 4 : 0); S.time = Math.min(30, S.time + add); S.sta = Math.min(1, S.sta + .45); S.v = Math.min(100, S.v + 11); S.fl = .16; ding(S.combo - 1, per); burst(R.p, 46, bonus ? [3.4, .7, 2.2] : [3.2, 1.9, .5], 16); pop((per ? 'PARFAIT ! ' : '') + '+' + pt + (S.combo > 1 ? ' · combo x' + S.combo : '')); if (bonus) msg('ANNEAU ROSE', 'points x3 · +4 secondes', 'rose'); adv(R); }
  function miss(R) { if (S.mode === 'circuit') { S.time += 3; S.combo = 0; pop('ANNEAU RATÉ · +3 s'); if (R.id >= CIR().n - 1) return finishC(); return adv(R); } if (S.combo > 2) pop('Combo perdu'); S.combo = 0; adv(R); }
  function adv(R) { var last = 0; RINGS.forEach(function (q) { last = Math.max(last, q.id); }); S.next++; if (S.mode === 'circuit' && last + 1 >= CIR().n) { R.g.visible = false; R.id = -9; return; } newRing(R, last + 1); if (S.mode === 'circuit') R.u.uG.value = R.id === CIR().n - 1 ? 1 : 0; }
  var popT; function pop(t) { var p = $('pop'); p.textContent = t; p.className = ''; void p.offsetWidth; p.className = 'go'; }

  /* ---------- CAMÉRA + BOUCLE ---------- */
  var flapS = 0, menA = 0;
  function place(dt) { fwd(S.yaw, S.pit, F); T1.set(0, 1, 0); Rr.crossVectors(F, T1).normalize(); Up.crossVectors(Rr, F); var c = Math.cos(S.roll), s = Math.sin(S.roll); T2.copy(Rr); Rr.multiplyScalar(c).addScaledVector(Up, -s); Up.multiplyScalar(c).addScaledVector(T2, s);
    /* aigle : +X avant, +Y gauche, +Z haut */ M4.makeBasis(F, T1.copy(Rr).negate(), Up); bird.quaternion.setFromRotationMatrix(M4); bird.position.copy(S.p); trickPose(dt); birdFx(dt);
    var fl = S.st === 'jeu' ? (IN.flap && S.sta > .02 && !S.tired ? 1 : 0) : (S.v < 33 || S.pit > .3 ? .85 : 0), bob = wings(dt, S.dead > 0 ? 0 : fl, S.st === 'jeu' && IN.dive ? 1 : 0, cl(Math.abs(Math.sin(S.roll)) * .7 + (S.pit > .3 ? .3 : 0) + (TK ? .8 : 0), 0, 1)); bird.position.addScaledVector(Up, bob); bird.visible = S.dead <= 0;
    if (W.env > .5) { var k = Math.floor((W.ph + 2.2) / 6.2832); if (k !== flapS) { flapS = k; if (S.st === 'jeu') whoosh(.32, 520); } }
    sunL.target.position.copy(S.p); sunL.position.copy(S.p).addScaledVector(sun, 6); /* ombre portée de la montagne sur l'aigle */ var u = S.p.x / TILE * 512, v = -S.p.z / TILE * 512, sh = SH[((Math.floor(v) & 511) << 9) + (Math.floor(u) & 511)] / 65535 * 4, lit = ss(-.012, .05, S.p.y / K - sh) * mix(.15, 1, ss(1.7, 2.2, S.p.y / K)); S.lit = damp(S.lit === undefined ? 1 : S.lit, lit, 4, dt); sunL.color.setRGB(6.4 * S.lit, 3.95 * S.lit, 1.95 * S.lit);
    /* traînées */ TR.forEach(function (q, j) { var sg = j ? -1 : 1, tp = PZ[Math.round((NP - 1) * .93)]; T1.set(-.02 - W.dive * .5, (tp.x + .02) * sg, tp.y + .03).applyQuaternion(bird.quaternion).add(bird.position); q.h.unshift(T1.clone()); if (q.h.length > TL) q.h.pop(); if (S.dead > 0) q.h.length = 0; for (var i = 0; i < TL; i++) { var h = q.h[Math.min(i, q.h.length - 1)] || S.p, w = .004 + i * .0005; q.p[i * 6] = h.x; q.p[i * 6 + 1] = h.y + w; q.p[i * 6 + 2] = h.z; q.p[i * 6 + 3] = h.x; q.p[i * 6 + 4] = h.y - w; q.p[i * 6 + 5] = h.z; } q.m.geometry.attributes.position.needsUpdate = true; q.m.material.uniforms.uA.value = ss(42, 75, S.v) * .5; });
    /* caméra */ var asp = innerWidth / innerHeight, sp = ss(35, 95, S.v), bf = asp < 1 ? 74 : 60; cam.fov = damp(cam.fov, bf + sp * 16, 4, dt); cam.updateProjectionMatrix();
    if (MEN[S.st]) { menA += dt * .13; var a = S.yaw + Math.PI * .72 + Math.sin(menA) * .75, r = asp < 1 ? 3.7 : 3.1; camP.set(S.p.x + Math.cos(a) * r, S.p.y + .55 + Math.sin(menA * 1.3) * .35, S.p.z - Math.sin(a) * r); cam.position.copy(camP); T1.copy(S.p); T1.y -= asp < 1 ? .62 : -.05; if (asp >= 1) { T2.copy(S.p).sub(camP).setY(0).normalize(); T1.x += T2.z * .95; T1.z -= T2.x * .95; } cam.up.set(0, 1, 0); cam.lookAt(T1); camR = 0; return; }
    var ds = (asp < 1 ? 4.6 : 3.35) + sp * .9; T1.copy(F).multiplyScalar(-ds); T1.y += 1.45 - .35 * sp; if (camP.lengthSq() === 0) camO.copy(T1); /* on suit l'aigle : seul l'angle prend du retard */ if (S.dead <= 0) { camO.lerp(T1, 1 - Math.exp(-dt * 5)); camP.copy(S.p).add(camO); }
    var gh = hAt(camP.x, camP.z) + 1.4; if (camP.y < gh) camP.y = gh; cam.position.copy(camP); if (S.v > 70 && S.dead <= 0) { cam.position.x += (Math.random() - .5) * .02 * sp; cam.position.y += (Math.random() - .5) * .02 * sp; }
    T1.copy(S.p).addScaledVector(F, 9); T1.y += .15; camT.copy(T1); camR = damp(camR, S.roll * .38, 4, dt); T2.copy(T1).sub(cam.position).normalize(); cam.up.set(0, 1, 0).applyAxisAngle(T2, camR); cam.lookAt(camT); }
  var SH = new Uint16Array(A[1]);
  var hud = { t: '', }, V4 = new V3();
  function set(id, v) { if (hud[id] !== v) { hud[id] = v; $(id).textContent = v; } }
  function huds() { if (S.st !== 'jeu') return; set('hV', Math.round(S.v * 3.6)); set('hA', Math.round(S.p.y * 4)); $('sta').style.transform = 'scaleX(' + S.sta.toFixed(3) + ')'; $('sta').className = S.tired ? 'vide' : ''; $('bF').style.setProperty('--k', S.sta);
    document.body.classList.toggle('boost', S.bt > 0); document.body.classList.toggle('combo', S.ch > 1); $('spdL').style.opacity = (cl((S.v - 60) / 70, 0, 1) * (S.bt > 0 ? 1 : .45)).toFixed(2); $('elB').style.transform = 'scaleX(' + (S.el || 0).toFixed(3) + ')'; $('elB').className = S.bt > 0 ? 'bo' : ''; set('elC', S.ch > 0 ? 'PIQUÉ ×' + (S.ch + 1) : 'ÉLAN'); set('bTn', TKS() ? FIG[TKS()].nm : '');
    if (S.mode === 'circuit') { set('hP', Math.min(S.next, CIR().n) + ' / ' + CIR().n); set('hT', S.time.toFixed(2)); $('hT').className = ''; } else if (S.mode === 'course') { set('hP', S.pts); set('hT', S.time.toFixed(1)); $('hT').className = S.time < 6 ? 'pr' : ''; } else set('hP', LS.g('plumes', 0));
    var tg = null; if (S.mode === 'course' || S.mode === 'circuit') { tg = RINGS.filter(function (q) { return q.id === S.next; })[0]; tg = tg && tg.p; } else { var bd = 1e9; FE.forEach(function (q) { var d = q.m.position.distanceTo(S.p); if (d < bd) { bd = d; tg = q.m.position; } }); }
    var ar = $('arr'); if (tg) { V4.copy(tg).project(cam); var b = V4.z > 1, x = b ? -V4.x : V4.x, y = b ? -V4.y : V4.y, off = b || Math.abs(x) > .86 || Math.abs(y) > .8; ar.hidden = false; if (off) { var m = Math.max(Math.abs(x) / .82, Math.abs(y) / .72, .001); x /= m; y /= m; } ar.className = off ? 'off' : ''; ar.style.left = (x * .5 + .5) * 100 + '%'; ar.style.top = (.5 - y * .5) * 100 + '%'; ar.firstChild.style.transform = 'rotate(' + Math.atan2(x * innerWidth, y * innerHeight) + 'rad)'; var ds = Math.round(tg.distanceTo(S.p)); ar.lastChild.textContent = ds > 40 ? ds + ' m' : ''; } else ar.hidden = true; }
  function ui() { document.body.className = 's-' + S.st + ' m-' + S.mode + (TOUCH ? ' tel' : ''); $('mB').textContent = LS.g('best', 0); $('mF').textContent = LS.g('plumes', 0); $('lP').textContent = S.mode === 'course' ? 'POINTS' : S.mode === 'circuit' ? 'ANNEAUX' : 'PLUMES D\'OR'; $('mF2').textContent = LS.g('plumes', 0); }
  var last = 0, fA = 16, fN = 0;
  var CINE = null;
  function step(dt) { U.uT.value += dt; S.tf += dt; read(dt); if (S.st !== 'pause') { var n = Math.ceil(dt / .02); for (var i = 0; i < n; i++) if (S.st !== 'fin' || 1) fly(dt / n); place(dt); parts(dt); }
    S.fl = damp(S.fl, 0, 5, dt); FU.uFl.value = S.fl; FU.uV.value = LOW ? 0 : ss(48, 98, S.v) * (S.st === 'jeu' ? 1 : 0);
    RINGS.forEach(function (r) { var k = r.id - S.next; r.u.uK.value = damp(r.u.uK.value, k === 0 ? 1 : k === 1 ? .45 : .2, 5, dt); r.g.scale.setScalar(r.r * (k === 0 ? 1 + .03 * Math.sin(U.uT.value * 5) : 1)); }); FE.forEach(function (f, i) { if (f.on) f.m.rotation.set(.3, U.uT.value * 1.6 + i, .35); });
    if (AC && SN.w1) { var q = S.st === 'jeu' ? 1 : S.st === 'pause' ? .15 : .5, v = S.v / 100, t = AC.currentTime; SN.w1.g.setTargetAtTime((.10 + v * .55) * q, t, .12); SN.w1.f.setTargetAtTime(220 + v * 900, t, .12); SN.w2.g.setTargetAtTime(v * v * .28 * q, t, .12); SN.w2.f.setTargetAtTime(900 + v * 1900, t, .12); }
    huds(); }
  function loop(now) { requestAnimationFrame(loop); if (document.hidden) { last = now; return; } var dt = Math.min(.05, (now - last) / 1000 || .016); var raw = now - last; last = now; step(dt); draw();
    /* résolution automatique : ça reste fluide sur tous les appareils */ if (QL !== 'haut' && raw < 200 && !Q.has('px')) { fA = mix(fA, raw, .05); if (++fN > 90) { if (fA > 23 && SCL > .45) { SCL = Math.max(.45, SCL * .85); fN = 0; LS.s('scl', SCL.toFixed(2)); size(); } else if (fA < 14.5 && SCL < 1 && fN > 600) { SCL = Math.min(1, SCL * 1.1); fN = 0; LS.s('scl', SCL.toFixed(2)); size(); } } } }

  /* ---------- BOUTONS ---------- */
  function on(id, f) { $(id).addEventListener('click', function () { audio(); f(); }); }
  on('gC', function () { start('course'); }); on('gL', function () { start('libre'); }); on('pR', function () { pause(false); }); on('pM', menu); on('pS', function () { start(S.mode); }); on('fR', function () { start(S.mode); }); on('fM', menu); on('bP', function () { pause(true); });
  function quit() { location.href = '../launcher/?from=envol'; } on('gQ', quit); on('pQ', quit);
  function opt() { $('oI').textContent = 'Haut / bas : ' + (INV ? 'INVERSÉ' : 'NORMAL'); $('oS').textContent = 'Son : ' + (MUT ? 'COUPÉ' : 'ACTIVÉ'); $('oQ').textContent = 'Image : ' + { auto: 'AUTO', bas: 'FLUIDE', haut: 'MAX' }[QL]; }
  on('oI', function () { INV = !INV; LS.s('inv', INV ? 1 : 0); opt(); }); on('oS', function () { MUT = !MUT; LS.s('mute', MUT ? 1 : 0); if (SN.m) SN.m.gain.value = MUT ? 0 : .8; opt(); }); on('oQ', function () { LS.s('q', { auto: 'haut', haut: 'bas', bas: 'auto' }[QL]); LS.s('scl', 1); location.reload(); }); opt();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (S.st === 'jeu') pause(true); if (AC) AC.suspend(); } else if (AC) AC.resume(); });


  /* ================= OISEAUX, FIGURES, ÉLAN, CIRCUITS, CLASSEMENT ================= */
  var MEN = { menu: 1, voli: 1, figs: 1, circ: 1 };
  /* tous les oiseaux ont les MÊMES stats (aussi rapides que l'aigle) ; seul le Phénix sacré est plus puissant et interdit en compétition */
  /* STATS comme dans les jeux de course : [VITESSE, ACCÉLÉRATION, MANIABILITÉ, SOUFFLE, PIQUÉ] sur 10.
     Tous les oiseaux normaux ont le même total (30 points) : ils sont équilibrés, chacun a son style.
     3 oiseaux mythiques sont plus forts (Dragon de jade 33, Phénix 34) et le Phénix sacré (40) est interdit en compétition. */
  var STN = ['VITESSE', 'ACCÉLÉRATION', 'MANIABILITÉ', 'SOUFFLE', 'PIQUÉ'];
  var RAR = [['COMMUN', '#9fb3d1'], ['RARE', '#5aa8ff'], ['ÉPIQUE', '#c06bff'], ['LÉGENDAIRE', '#ffb43a'], ['MYTHIQUE', '#ff4f9a']];
  var BIRDS = [
    { id: 'aigle', nm: 'Aigle royal', c: 0, r: 0, st: [6, 6, 6, 6, 6], d: 'Le roi des montagnes. Bon partout.' },
    { id: 'faucon', nm: 'Faucon pèlerin', c: 40, r: 0, st: [7, 5, 5, 4, 9], a: [.16, .17, .22], b: [.92, .88, .8], d: 'Le roi du piqué. Moins de souffle.' },
    { id: 'hirondelle', nm: 'Hirondelle', c: 60, r: 0, st: [5, 8, 9, 4, 4], a: [.03, .05, .16], b: [1, .92, .86], t: [.75, .2, .12], tk: .5, d: 'Vire sur place, démarre en flèche.' },
    { id: 'milan', nm: 'Milan roux', c: 80, r: 0, st: [6, 6, 7, 6, 5], a: [.42, .13, .05], b: [1, .62, .3], t: [.15, .1, .1], tk: .8, d: 'Roux flamboyant, très maniable.' },
    { id: 'corbeau', nm: 'Grand corbeau', c: 120, r: 1, st: [6, 7, 7, 5, 5], a: [.02, .02, .035], b: [.2, .22, .34], d: 'Malin et vif. Noir aux reflets bleus.' },
    { id: 'albatros', nm: 'Albatros', c: 150, r: 1, st: [7, 4, 4, 10, 5], a: [.2, .22, .26], b: [1.12, 1.12, 1.12], t: [.08, .08, .1], tk: .9, d: 'Plane des heures sans fatiguer.' },
    { id: 'harfang', nm: 'Harfang des neiges', c: 170, r: 1, st: [5, 6, 6, 8, 5], a: [.62, .64, .7], b: [1.12, 1.12, 1.14], t: [.25, .25, .3], tk: .5, d: 'Silencieux, endurant.' },
    { id: 'toucan', nm: 'Toucan', c: 200, r: 1, st: [5, 7, 8, 5, 5], a: [.02, .02, .03], b: [1.15, .85, .2], t: [1.1, .15, .05], tk: .7, d: 'Petit, nerveux, adore les virages.' },
    { id: 'ara', nm: 'Ara rouge', c: 230, r: 1, st: [6, 7, 6, 6, 5], a: [.75, .04, .03], b: [1.15, .85, .1], t: [.05, .3, 1.1], tk: 1, d: 'Rouge, jaune et bleu.' },
    { id: 'arab', nm: 'Ara bleu', c: 290, r: 1, st: [6, 6, 7, 6, 5], a: [.04, .22, .9], b: [1.15, .85, .15], t: [.02, .5, .3], tk: .7, d: 'Bleu turquoise, ventre doré.' },
    { id: 'condor', nm: 'Condor', c: 320, r: 2, st: [8, 4, 4, 8, 6], a: [.03, .03, .03], b: [.35, .32, .3], t: [1.1, 1.05, 1], tk: .6, d: 'Énorme, lent à démarrer, imbattable en ligne droite.' },
    { id: 'flamant', nm: 'Flamant', c: 350, r: 2, st: [6, 6, 6, 7, 5], a: [.95, .3, .45], b: [1.15, .72, .78], t: [.05, .04, .05], tk: 1, d: 'Rose, pointes noires.' },
    { id: 'martin', nm: 'Martin-pêcheur', c: 420, r: 2, st: [7, 7, 6, 3, 7], a: [.02, .42, .78], b: [1.15, .48, .1], t: [.1, .9, 1.1], tk: .6, d: 'Explosif mais vite essoufflé.' },
    { id: 'cygne', nm: 'Cygne noir', c: 470, r: 2, st: [7, 5, 6, 7, 5], a: [.01, .01, .02], b: [.14, .13, .16], t: [.9, .05, .05], tk: .4, d: 'Élégant et régulier.' },
    { id: 'nuit', nm: 'Aigle de nuit', c: 520, r: 3, st: [7, 6, 6, 5, 6], a: [.06, .03, .16], b: [.45, .25, 1], t: [.9, .8, 1.4], tk: .8, em: .35, fx: 'nuit', d: 'Ailes de nuit étoilée.' },
    { id: 'ciel', nm: 'Oiseau-arc-en-ciel', c: 580, r: 3, st: [6, 6, 6, 6, 6], a: [.9, .1, .5], b: [.2, .9, 1.2], t: [1.2, 1, .1], tk: 1, em: .2, fx: 'arc', d: 'Laisse un arc-en-ciel derrière lui.' },
    { id: 'jade', nm: 'Dragon de jade', c: 700, r: 4, st: [7, 7, 7, 6, 6], a: [.02, .3, .15], b: [.5, 1.1, .55], t: [1.2, .9, .2], tk: .9, em: .25, fx: 'jade', d: 'MYTHIQUE : plus fort que les autres (33 points).' },
    { id: 'phenix', nm: 'Phénix', c: 900, r: 4, st: [7, 7, 7, 7, 6], a: [.9, .12, .02], b: [1.5, .85, .1], t: [1.6, 1.3, .3], tk: 1, em: .9, fx: 'feu', d: 'MYTHIQUE : il brûle sans jamais s\'éteindre (34 points).' },
    { id: 'sacre', nm: 'Phénix sacré', c: 1500, r: 4, st: [9, 8, 8, 8, 7], a: [1.25, .95, .45], b: [1.7, 1.6, 1.3], t: [.6, .9, 1.7], tk: 1, em: 1.5, fx: 'sacre', ban: 1, d: 'TROP PUISSANT (40 points) : interdit en compétition.' }];
  /* les stats agissent vraiment sur le vol */
  function BST(i) { return (BD().st || [6, 6, 6, 6, 6])[i]; }
  function KV() { return 90 + BST(0) * 2.5; }                 // vitesse max (aigle : 105 m/s)
  function KA() { return .7 + BST(1) * .05; }                 // poussée des battements
  function KM() { return .76 + BST(2) * .04; }                // virages
  function KE() { return 3.2 + BST(3) * .3; }                 // secondes de souffle (aigle : 5 s)
  function KP() { return .7 + BST(4) * .05; }                 // élan du piqué et durée du boost
  var BI = {}; BIRDS.forEach(function (b) { BI[b.id] = b; });
  function own() { try { return JSON.parse(LS.g('own', '["aigle"]')); } catch (e) { return ['aigle']; } }
  function BD() { return BI[S.bird] || BIRDS[0]; }
  function setBird(id, preview) { var b = BI[id] || BIRDS[0]; if (!preview) { S.bird = b.id; LS.s('bird', b.id); } if (!b.a) { BU.uTM.value = 0; BU.uEm.value = 0; BU.uTCk.value = 0; return; } BU.uTA.value.fromArray(b.a); BU.uTB.value.fromArray(b.b); BU.uTC.value.fromArray(b.t || b.b); BU.uTCk.value = b.tk || 0; BU.uTM.value = 1; BU.uEm.value = b.em || 0; S.fxB = b.fx || ''; }
  S.bird = LS.g('bird', 'aigle'); if (own().indexOf(S.bird) < 0) S.bird = 'aigle';
  /* effets de l'oiseau (feu du phénix, étoiles de nuit, or du phénix sacré) */
  var fxT = 0;
  function birdFx(dt) { var fx = (MEN[S.st] && S.prevB ? (BI[S.prevB] || {}).fx : BD().fx) || ''; if (!fx || S.dead > 0) return; fxT += dt; var rate = fx === 'feu' || fx === 'sacre' ? .012 : fx === 'arc' ? .02 : .05; while (fxT > rate) { fxT -= rate; var sg = Math.random() < .5 ? 1 : -1, tp = PZ[Math.floor(Math.random() * NP)], back = F.clone().multiplyScalar(-1);
      T2.set(-.05, tp.x * sg, tp.y).applyQuaternion(bird.quaternion).add(bird.position); var sp = S.v * .25;
      if (fx === 'feu') part(T2.x, T2.y, T2.z, back.x * sp + (Math.random() - .5) * 2, 1.5 + Math.random() * 2.5, back.z * sp + (Math.random() - .5) * 2, .45 + Math.random() * .4, .25 + Math.random() * .3, Math.random() < .5 ? [4, 1.4, .2] : [3.5, .5, .05], .85, -1.5);
      else if (fx === 'sacre') { var hu = (U.uT.value * .4 + Math.random() * .3) % 1, c = new THREE.Color().setHSL(hu, 1, .6); part(T2.x, T2.y, T2.z, back.x * sp + (Math.random() - .5) * 3, (Math.random() - .3) * 3, back.z * sp + (Math.random() - .5) * 3, .7 + Math.random() * .6, .2 + Math.random() * .3, Math.random() < .5 ? [3.5, 3, 1.6] : [c.r * 4, c.g * 4, c.b * 4], .9, -.4); }
      else if (fx === 'nuit') part(T2.x, T2.y, T2.z, back.x * sp, 0, back.z * sp, .9, .12 + Math.random() * .1, [1.6, 1.5, 3], .9, 0);
      else if (fx === 'arc') { var hc = new THREE.Color().setHSL((U.uT.value * .5 + Math.random() * .1) % 1, 1, .55); part(T2.x, T2.y, T2.z, back.x * sp, 0, back.z * sp, 1.1, .3, [hc.r * 3, hc.g * 3, hc.b * 3], .8, 0); }
      else if (fx === 'jade') part(T2.x, T2.y, T2.z, back.x * sp, .3, back.z * sp, .7, .14, Math.random() < .5 ? [.4, 2.6, 1] : [3, 2.4, .4], .8, 0); } }

  /* FIGURES (animations à débloquer avec les plumes) */
  var FIG = {
    tonneau: { nm: 'Tonneau', c: 0, d: 1.0, d2: 'Un tour complet sur le côté.' },
    looping: { nm: 'Looping', c: 60, d: 1.4, d2: 'Une boucle complète dans le ciel.' },
    vrille: { nm: 'Vrille', c: 110, d: 1.3, d2: 'Trois tours en piqué, comme une flèche.' },
    salto: { nm: 'Salto arrière', c: 170, d: 1.25, d2: 'Il se retourne en arrière.' },
    ailes: { nm: 'Ailes d\'or', c: 240, d: 1.6, d2: 'Il déploie ses ailes dans une pluie d\'or.' },
    danse: { nm: 'Danse du ciel', c: 320, d: 1.8, d2: 'Il se balance de gauche à droite.' },
    cercle: { nm: 'Cercle de feu', c: 420, d: 1.5, d2: 'Un anneau de flammes autour de lui.' },
    etoile: { nm: 'Étoile filante', c: 560, d: 1.2, d2: 'Il fonce dans une traînée d\'étoiles (boost).' } };
  function figs() { try { return JSON.parse(LS.g('figs', '["tonneau"]')); } catch (e) { return ['tonneau']; } }
  function TKS() { var f = LS.g('fig', 'tonneau'); return figs().indexOf(f) >= 0 ? f : 'tonneau'; }
  var TK = null, TKC = 0, QX = new THREE.Quaternion(), AX = new V3();
  function doTrick(k) { if (TK || S.dead > 0 || figs().indexOf(k) < 0 || S.st !== 'jeu') { if (figs().indexOf(k) < 0) pop('🔒 ' + FIG[k].nm + ' · ' + FIG[k].c + ' plumes'); return; } if (U.uT.value - TKC < .4) return; TK = { k: k, t: 0, d: FIG[k].d }; whoosh(.5, 700); var nu = !(LS.g('done_' + k, 0) | 0); LS.s('done_' + k, 1); pop(FIG[k].nm.toUpperCase() + (nu ? ' · PREMIÈRE FOIS !' : ''));
    if (k === 'etoile') S.bt = Math.max(S.bt, 1.2); else S.v = Math.min(VCAP(), S.v + 6); S.sta = Math.min(1, S.sta + .15);
    if (k === 'ailes') for (var i = 0; i < 70; i++) part(S.p.x, S.p.y, S.p.z, (Math.random() - .5) * 14 + F.x * S.v * .6, (Math.random() - .2) * 10, (Math.random() - .5) * 14 + F.z * S.v * .6, 1.2 + Math.random(), .2 + Math.random() * .25, [3.4, 2.4, .6], .9, 3); }
  function trickPose(dt) { if (!TK) return; TK.t += dt; var u = Math.min(1, TK.t / TK.d), e = u * u * (3 - 2 * u), k = TK.k;
    if (k === 'tonneau') { AX.set(1, 0, 0); QX.setFromAxisAngle(AX, e * 6.2832); }
    else if (k === 'looping') { AX.set(0, 1, 0); QX.setFromAxisAngle(AX, -e * 6.2832); bird.position.addScaledVector(Up, Math.sin(e * 3.1416) * 4.5); }
    else if (k === 'vrille') { AX.set(1, 0, 0); QX.setFromAxisAngle(AX, e * 18.85); }
    else if (k === 'salto') { AX.set(0, 1, 0); QX.setFromAxisAngle(AX, e * 6.2832); bird.position.addScaledVector(Up, Math.sin(e * 3.1416) * 3); }
    else if (k === 'danse') { AX.set(1, 0, 0); QX.setFromAxisAngle(AX, Math.sin(u * 12.566) * .9 * Math.sin(u * 3.1416)); }
    else if (k === 'cercle') { AX.set(1, 0, 0); QX.setFromAxisAngle(AX, e * 6.2832); if (Math.random() < .9) { var a = u * 25 + Math.random(), r = 3.2; T2.copy(Rr).multiplyScalar(Math.cos(a) * r).addScaledVector(Up, Math.sin(a) * r).add(S.p); part(T2.x, T2.y, T2.z, F.x * S.v * .8, .5, F.z * S.v * .8, .7, .35, [4, 1.3, .2], .9, -1); } }
    else if (k === 'etoile') { QX.identity(); for (var i = 0; i < 4; i++) part(S.p.x + (Math.random() - .5), S.p.y + (Math.random() - .5), S.p.z + (Math.random() - .5), -F.x * 8, (Math.random() - .5) * 2, -F.z * 8, .9, .25, Math.random() < .5 ? [3, 3, 3.6] : [3.6, 2.6, .8], .9, 0); }
    else { QX.identity(); }
    bird.quaternion.multiply(QX); if (u >= 1) { TK = null; TKC = U.uT.value; } }

  /* ÉLAN : plonger vite remplit l'élan ; quand tu remontes, il se transforme en BOOST. Enchaîner les piqués = combo (plus vite à chaque fois) */
  function VCAP() { return KV() + (S.bt > 0 ? 14 + S.ch * 7 : 0); }
  function elan(dt, d, hg) { S.el = S.el || 0; S.bt = Math.max(0, (S.bt || 0) - dt); S.chT = Math.max(0, (S.chT || 0) - dt); if (!S.chT && !S.bt) S.ch = 0;
    if (d && S.pit < -.45 && S.v > 55) { S.el = Math.min(1, S.el + dt * (.28 + S.v / 400) * KP()); S.dv = 1; }
    else if (S.dv && !d) { S.dv = 0; if (S.el > .25) { var rase = hg < 30; if (S.chT > 0) S.ch = Math.min(4, S.ch + 1); S.bt = (.6 + S.el * 1.6 * (rase ? 1.5 : 1)) * KP(); S.bigB = 1; S.chT = S.bt + 4; S.v = Math.min(VCAP(), S.v + 6); S.fl = .1; whoosh(.7, 900); pop((rase ? 'RASE-PIQUÉ ! ' : 'BOOST ! ') + (S.ch ? 'PIQUÉ ×' + (S.ch + 1) : '')); if (S.mode === 'libre' && S.ch >= 2) { LS.s('plumes', +LS.g('plumes', 0) + 1); } } S.el = 0; }
    else if (!d) S.el = Math.max(0, S.el - dt * .25);
    if (S.bt > 0) for (var i = 0; i < 2; i++) part(S.p.x - F.x * 1.2, S.p.y - F.y * 1.2, S.p.z - F.z * 1.2, -F.x * 6 + (Math.random() - .5) * 2, (Math.random() - .5) * 2, -F.z * 6 + (Math.random() - .5) * 2, .5, .3, S.ch > 1 ? [3.4, .8, 2.6] : [3.2, 2.2, .7], .7, 0); }

  /* CIRCUITS de compétition (toujours les mêmes anneaux, départ + arrivée) */
  var CIRS = [
    { id: 'vallee', nm: 'La Vallée', seed: 1101, n: 14, k: 0, a: -.45 },
    { id: 'cretes', nm: 'Les Crêtes', seed: 2307, n: 18, k: 2, a: .4 },
    { id: 'nuages', nm: 'Mer de Nuages', seed: 3711, n: 22, k: 4, a: -1.2 },
    { id: 'grand', nm: 'Le Grand Tour', seed: 5153, n: 32, k: 1, a: 2.1 }];
  function CIR() { return CIRS.filter(function (c) { return c.id === S.cid; })[0] || CIRS[0]; }
  function hitC(R, per) { S.n++; if (per) { S.bt = Math.max(S.bt, .5); pop('PARFAIT · BOOST !'); } else pop(Math.min(S.next + 1, CIR().n) + ' / ' + CIR().n); ding(Math.min(S.next, 11), per); burst(R.p, 40, R.u.uG.value ? [3.4, .7, 2.2] : [3.2, 1.9, .5], 15); S.sta = Math.min(1, S.sta + .35); if (R.id >= CIR().n - 1) return finishC(); adv(R); }
  function fmt(t) { var m = Math.floor(t / 60), s2 = t - m * 60; return (m ? m + ':' + (s2 < 10 ? '0' : '') : '') + s2.toFixed(2); }
  function pid() { var i = ''; try { i = localStorage.getItem('wr_fid') || localStorage.getItem('wr_envol_pid'); if (!i) { i = Math.random().toString(36).slice(2, 10); localStorage.setItem('wr_envol_pid', i); } } catch (e) { i = 'anon'; } return i; }
  function pname() { try { return (localStorage.getItem('wr_name') || 'Aigle').slice(0, 16); } catch (e) { return 'Aigle'; } }
  function finishC() { var C0 = CIR(), t = Math.round(S.time * 100) / 100, k = 'rec_' + C0.id, b = +LS.g(k, 0), rec = !b || t < b, first = !b; if (rec) LS.s(k, t); var gain = first ? 25 : rec ? 10 : 4; LS.s('plumes', +LS.g('plumes', 0) + gain);
    S.st = 'fin'; S.tf = 0; $('fT').textContent = rec ? 'NOUVEAU RECORD !' : 'ARRIVÉE'; $('fS').textContent = fmt(t); $('fD').innerHTML = C0.nm + ' · ' + BD().nm + '<br>Record : ' + fmt(rec ? t : b) + ' · +' + gain + ' plumes d\'or<br><span id="fW">Classement mondial…</span>'; ui();
    if (rec) { [0, 1, 2, 4].forEach(function (q, i) { setTimeout(function () { ding(q + 2, 1); }, i * 160); }); if (window.NET && NET.store) NET.store('envol/' + C0.id + '/' + pid(), { i: pid(), n: pname(), t: rec ? t : b, b: S.bird, d: Date.now() }, function () {}); }
    else tone(196, AC ? AC.currentTime : 0, 1.4, .16, 'triangle', 1);
    board(C0.id, function (L, me) { var w = $('fW'); if (w) w.textContent = me ? 'Classement mondial : ' + me + 'e sur ' + L.length : 'Classement mondial : ' + L.length + ' joueurs'; }); }
  function board(cid, cb) { if (!window.NET || !NET.list) return cb([], 0); NET.list('envol/' + cid + '/', function (L) { L = (L || []).filter(function (o) { return o && o.t > 5; }).sort(function (a, b) { return a.t - b.t; }); var me = 0; L.forEach(function (o, i) { if (o.i === pid() && !me) me = i + 1; }); cb(L, me); }); }

  /* ÉCRANS : volière, figures, compétition */
  function css(c) { return 'rgb(' + c.map(function (v) { return Math.round(Math.min(1, v / 1.2) * 255); }).join(',') + ')'; }
  function bars(st, cmp) { return STN.map(function (n, i) { var v = st[i], d = cmp ? v - cmp[i] : 0; return '<div class="sb"><span>' + n + '</span><i><b style="width:' + v * 10 + '%"></b></i><em>' + v + (d ? '<u class="' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '+' : '') + d + '</u>' : '') + '</em></div>'; }).join(''); }
  var VSEL = null;
  function voli() { var o = own(), pl = +LS.g('plumes', 0), sel = BI[VSEL] || BD(), ok = o.indexOf(sel.id) >= 0, eq = S.bird === sel.id, rr = RAR[sel.r || 0], tot = sel.st.reduce(function (a, b) { return a + b; }, 0);
    var h = '<div class="vtop"><h2>VOLIÈRE</h2><span class="pl">🪶 ' + pl + '</span></div><div class="vwrap"><div class="vdet" style="--rc:' + rr[1] + '"><small class="rar">' + rr[0] + (sel.ban ? ' · INTERDIT EN COMPÉTITION' : '') + '</small><b class="vn">' + sel.nm + '</b><p>' + sel.d + '</p>' + bars(sel.st, sel.id === S.bird ? null : BD().st) + '<div class="tot">TOTAL <b>' + tot + '</b> / 50</div>'
      + '<button class="big ' + (eq ? 'b' : 'a') + '" data-buy="' + sel.id + '">' + (eq ? '✔ ÉQUIPÉ' : ok ? 'ÉQUIPER' : '🔒 DÉBLOQUER · ' + sel.c + ' 🪶') + '</button></div><div class="grid vg">';
    BIRDS.forEach(function (b) { var own2 = o.indexOf(b.id) >= 0, sw = b.a ? 'linear-gradient(135deg,' + css(b.a) + ',' + css(b.b) + ' 60%,' + css(b.t || b.b) + ')' : 'linear-gradient(135deg,#3a2414,#c89a5a 60%,#f2e6d0)';
      h += '<button class="card' + (S.bird === b.id ? ' eq' : '') + (sel.id === b.id ? ' se' : '') + (own2 ? '' : ' lk') + '" style="--rc:' + RAR[b.r || 0][1] + '" data-b="' + b.id + '"><i style="background:' + sw + '"></i><b>' + b.nm + '</b><small>' + (S.bird === b.id ? 'ÉQUIPÉ' : own2 ? RAR[b.r || 0][0] : '🔒 ' + b.c + ' 🪶') + '</small></button>'; });
    $('voli').innerHTML = h + '</div></div><button class="big b" data-x="1">RETOUR</button>';
    $('voli').querySelectorAll('[data-b]').forEach(function (e) { e.onclick = function () { audio(); VSEL = e.dataset.b; S.prevB = VSEL; setBird(VSEL, true); voli(); }; });
    $('voli').querySelector('[data-buy]').onclick = function () { var id = sel.id, b = BI[id], o2 = own(), p2 = +LS.g('plumes', 0); audio(); if (o2.indexOf(id) < 0) { if (p2 < b.c) { msg(b.nm.toUpperCase(), 'il te manque ' + (b.c - p2) + ' plumes d\'or'); return; } LS.s('plumes', p2 - b.c); o2.push(id); LS.s('own', JSON.stringify(o2)); cry(); msg(b.nm.toUpperCase() + ' DÉBLOQUÉ !', b.d); burst(S.p, 60, [3.4, 2.4, .6], 12); } S.prevB = null; setBird(id); voli(); };
    $('voli').querySelector('[data-x]').onclick = function () { S.prevB = null; VSEL = null; setBird(S.bird); menu(); }; }
  function figsUI() { var f = figs(), pl = +LS.g('plumes', 0), h = '<h2>FIGURES</h2><p class="sub">Fais-les en vol : <span class="pc">touches 1 à 8, ou E pour la figure choisie</span><span class="mob">bouton ★</span>. Chaque figure donne un petit coup de vitesse. · <b>' + pl + '</b> plumes</p><div class="grid">', ks = Object.keys(FIG);
    ks.forEach(function (k, i) { var F2 = FIG[k], ok = f.indexOf(k) >= 0, eq = TKS() === k; h += '<button class="card' + (eq ? ' eq' : '') + '" data-f="' + k + '"><i class="fi">' + (i + 1) + '</i><b>' + F2.nm + '</b><small>' + (eq ? 'CHOISIE (★)' : ok ? 'CHOISIR' : '🔒 ' + F2.c + ' plumes') + '</small><em>' + F2.d2 + '</em></button>'; });
    $('figs').innerHTML = h + '</div><button class="big b" data-x="1">RETOUR</button>';
    $('figs').querySelectorAll('[data-f]').forEach(function (e) { e.onclick = function () { var k = e.dataset.f, F2 = FIG[k], f2 = figs(), p2 = +LS.g('plumes', 0); audio(); if (f2.indexOf(k) < 0) { if (p2 < F2.c) { msg(F2.nm.toUpperCase(), 'il te manque ' + (F2.c - p2) + ' plumes d\'or'); return; } LS.s('plumes', p2 - F2.c); f2.push(k); LS.s('figs', JSON.stringify(f2)); cry(); msg(F2.nm.toUpperCase() + ' DÉBLOQUÉE !', F2.d2); } LS.s('fig', k); figsUI(); }; });
    $('figs').querySelector('[data-x]').onclick = menu; }
  function circUI(sel) { var h = '<h2>COMPÉTITION</h2><p class="sub">Même parcours pour tout le monde. Fais le meilleur temps et grimpe au classement mondial. Le Phénix sacré est interdit.</p><div class="grid">';
    CIRS.forEach(function (c) { var r = +LS.g('rec_' + c.id, 0); h += '<button class="card' + (sel === c.id ? ' eq' : '') + '" data-c="' + c.id + '"><b>' + c.nm + '</b><small>' + c.n + ' anneaux · record ' + (r ? fmt(r) : '—') + '</small><em data-l="' + c.id + '">Touche pour jouer</em></button>'; });
    $('circ').innerHTML = h + '</div><div id="lbE"></div><button class="big b" data-x="1">RETOUR</button>';
    $('circ').querySelectorAll('[data-c]').forEach(function (e) { e.onclick = function () { audio(); start('circuit', e.dataset.c); }; });
    $('circ').querySelector('[data-x]').onclick = menu;
    var lb = $('lbE'); lb.innerHTML = '<h3>🌍 CLASSEMENT MONDIAL</h3><div class="tabs">' + CIRS.map(function (c) { return '<button data-t="' + c.id + '">' + c.nm + '</button>'; }).join('') + '</div><ol id="lbL"><li>…</li></ol>';
    function show(cid) { lb.querySelectorAll('[data-t]').forEach(function (b) { b.className = b.dataset.t === cid ? 'on' : ''; }); $('lbL').innerHTML = '<li>Chargement…</li>'; board(cid, function (L, me) { var x = L.slice(0, 10).map(function (o, i) { return '<li' + (o.i === pid() ? ' class="moi"' : '') + '><span>' + (i + 1) + '. ' + String(o.n || 'Aigle').replace(/[<>&]/g, '') + ' <i>' + ((BI[o.b] || BIRDS[0]).nm) + '</i></span><b>' + fmt(o.t) + '</b></li>'; }).join(''); if (me > 10) x += '<li class="moi"><span>' + me + '. ' + pname() + '</span><b>' + fmt(L[me - 1].t) + '</b></li>'; $('lbL').innerHTML = x || '<li>Personne encore. Sois le premier !</li>'; }); }
    lb.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { show(b.dataset.t); }; }); show(sel || CIRS[0].id); }
  function openS(st) { S.st = st; ui(); if (st === 'voli') voli(); else if (st === 'figs') figsUI(); else circUI(S.cid); }
  on('gV', function () { openS('voli'); }); on('gF', function () { openS('figs'); }); on('gP', function () { openS('circ'); });
  (function () { var b = $('bT'); b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); audio(); doTrick(TKS()); }); })();
  setBird(S.bird);
  ui(); therm(S.p.x, S.p.z); S.p.y = 640; window.ENVOL = { setBird: setBird, doTrick: doTrick, openS: openS, CIRS: CIRS, BIRDS: BIRDS, FIG: FIG, finishC: finishC, S: S, step: step, draw: draw, place: place, bird: bird, start: start, IN: IN, cam: cam, R: RINGS, hAt: hAt, KEY: KEY, FE: FE, R3: R3 };
  R3.compile(scene, cam); prog(); if (Q.has('test')) { $('boot').remove(); return; }
  requestAnimationFrame(function (t) { last = t; loop(t); setTimeout(function () { $('boot').classList.add('ok'); setTimeout(function () { $('boot').remove(); }, 700); }, 150); });
}
})();
