# Le héros COURT sans s'arrêter à travers un passage (processeur ralenti ×4), on mesure le calcul de chaque image et les sauts de caméra
import sys, json, time
from playwright.sync_api import sync_playwright
pairs = [a.split(':') for a in sys.argv[1].split(',')]   # carte:côté
TH = float(sys.argv[2]) if len(sys.argv) > 2 else 4
OPEN = """(a)=>{var m=MAPS[a[0]],s=a[1],L=(s==='n'||s==='s')?m.w:m.h,o=[];for(var i=0;i<L;i++){var x,y;if(s==='n'){x=i;y=0}else if(s==='s'){x=i;y=m.h-1}else if(s==='w'){x=0;y=i}else{x=m.w-1;y=i}var t=m.rows[y][x],e=m.edge&&m.edge[s],T=e&&MAPS[e.to];if(!T)continue;var tx,ty;if(s==='n'){tx=x+(e.dx||0);ty=T.h-1}else if(s==='s'){tx=x+(e.dx||0);ty=0}else if(s==='w'){tx=T.w-1;ty=y+(e.dy||0)}else{tx=0;ty=y+(e.dy||0)}var t2=T.rows[ty]&&T.rows[ty][tx];if(t!==undefined&&BLOCK.indexOf(t)<0&&t2!==undefined&&BLOCK.indexOf(t2)<0)o.push([x,y]);}
 // une case ouverte avec 4 cases libres devant elle (pour avoir de l'élan)
 var D={n:[0,1],s:[0,-1],w:[1,0],e:[-1,0]}[s];for(var k=0;k<o.length;k++){var c=o[(k+Math.floor(o.length/2))%o.length],ok=true;for(var j=1;j<=4;j++){var t2=m.rows[c[1]+D[1]*j]&&m.rows[c[1]+D[1]*j][c[0]+D[0]*j];if(t2===undefined||BLOCK.indexOf(t2)>=0)ok=false;}if(ok)return [c[0]+D[0]*4,c[1]+D[1]*4];}return null}"""
KEY = {'n': 'up', 's': 'down', 'w': 'left', 'e': 'right'}
with sync_playwright() as p:
  b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
  out = []
  for mp, sd in pairs:
    pg = b.new_page(viewport={'width': 854, 'height': 480}); pg.set_default_timeout(180000)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8790/site/monstro.html?vite&go=%s,5,5,1,10' % mp); pg.wait_for_timeout(8000)
    c = pg.evaluate(OPEN, [mp, sd])
    if not c: print(mp, sd, 'pas de case'); pg.close(); continue
    pg.evaluate("(c)=>{enterMap(MAP.id,c[0],c[1],0);}", c)
    t0 = time.time()
    while time.time() - t0 < 150:
      w = pg.evaluate('GFX._world()')
      if all(r[1] == 'ready' for r in w['recs']): break
      pg.wait_for_timeout(1500)
    while pg.evaluate('UI.layers().length'): pg.keyboard.press('x'); pg.wait_for_timeout(300)
    cdp = pg.context.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': TH})
    pg.evaluate("""()=>{window.FT=[];window.RT=0;var r0=GFX.render;GFX.render=function(dt){var t=performance.now();r0(dt);RT+=performance.now()-t;};var f0=window.frame0;window.frame0=function(n){RT=0;var t=performance.now();f0(n);var w=GFX._world();FT.push([performance.now()-t-RT,MAP.id+" "+JSON.stringify(w.stat.worst||[])+" "+JSON.stringify(GFX._last()),w.cam[0],w.cam[1],w.hero?w.hero[0]:0,w.hero?w.hero[1]:0,w.stat.shifts||0,RT]);};}""")
    pg.evaluate("(k)=>{UI.held[k]=true;UI.held.b=true;UI.ord=[k];}", KEY[sd])
    t1 = time.time(); arrived = False
    while time.time() - t1 < 90:
      pg.wait_for_timeout(700)
      st = pg.evaluate("[MAP.id,P.x,P.y]")
      if st[0] != mp and abs(st[1]) + abs(st[2]) > 0:
        n = pg.evaluate("FT.length")
        if not arrived: arrived = True; na = n
        if n - na > 20: break
    pg.evaluate("(k)=>{UI.held[k]=false;UI.held.b=false;UI.ord=[];}", KEY[sd])
    FT = pg.evaluate("FT")
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
    # calcul par image + saut de caméra (position caméra moins héros, et mouvement corrigé du recentrage)
    mx = max(f[0] for f in FT) if FT else 0
    jump = 0; jumpN = 0
    for i in range(1, len(FT)):
      a, z = FT[i-1], FT[i]
      rel0 = (a[2]-a[4], a[3]-a[5]); rel1 = (z[2]-z[4], z[3]-z[5]); j = abs(rel1[0]-rel0[0]) + abs(rel1[1]-rel0[1])
      if z[6] != a[6]: jump = max(jump, j)
      else: jumpN = max(jumpN, j)
    slow = [ (round(f[0],1), f[1]) for f in sorted(FT, key=lambda f:-f[0])[:5]]
    res = dict(passage=mp+':'+sd, arrivee=pg.evaluate("[MAP.id,P.x,P.y]"), images=len(FT), max_ms=round(mx,1), plus16=sum(1 for f in FT if f[0] > 16), saut_camera_passage=round(jump,3), saut_camera_ailleurs=round(jumpN,3), rendu_max=round(max(f[7] for f in FT),1) if FT else 0, pires=slow, monde=pg.evaluate('GFX._world().stat'), erreurs=errs[:3])
    print(json.dumps(res, ensure_ascii=False), flush=True); out.append(res)
    pg.close()
  b.close()
