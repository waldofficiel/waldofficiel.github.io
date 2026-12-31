from playwright.sync_api import sync_playwright
JS_LIST=r"""(()=>{var out=[];Object.keys(MAPS).forEach(function(id){var m=MAPS[id];if(!m.edge)return;Object.keys(m.edge).forEach(function(s){var e=m.edge[s],T=MAPS[e.to];if(!T)return;
var L=(s==='n'||s==='s')?m.w:m.h,open=[];for(var i=0;i<L;i++){var x,y;if(s==='n'){x=i;y=0}else if(s==='s'){x=i;y=m.h-1}else if(s==='w'){x=0;y=i}else{x=m.w-1;y=i}
var t=m.rows[y][x];if(t!==undefined&&BLOCK.indexOf(t)<0)open.push([x,y]);}
if(open.length)out.push([id,s,e.to,open[Math.floor(open.length/2)]]);});});return out;})()"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
  pg=b.new_page(viewport={'width':854,'height':480});pg.set_default_timeout(300000)
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto('http://localhost:8790/site/monstro.html?vite&go=bourg,5,5,1,10');pg.wait_for_timeout(20000)
  pg.evaluate("S.flags=new Proxy(S.flags,{get:function(t,k){return k==='fin'?t[k]:1}})")
  L=pg.evaluate(JS_LIST); bad=0
  D={'n':1,'s':0,'w':2,'e':3}; O={'n':'s','s':'n','w':'e','e':'w'}
  for id,s,to,(x,y) in L:
    r=pg.evaluate("""(a)=>{enterMap(a[0],a[1],a[2],a[3]);return [MAP.id,P.x,P.y]}""",[id,x,y,D[s]]); pg.wait_for_timeout(300)
    pg.evaluate("(d)=>{P.moving=0;P.busy=false;BUSY=0;tryMove(d)}",D[s]); pg.wait_for_timeout(800)
    a=pg.evaluate("[MAP.id,P.x,P.y]")
    pg.evaluate("(d)=>{P.moving=0;P.busy=false;BUSY=0;tryMove(d)}",D[O[s]]); pg.wait_for_timeout(800)
    c=pg.evaluate("[MAP.id,P.x,P.y]")
    ok = a[0]==to and c[0]==id and c[1]==x and c[2]==y
    if not ok: bad+=1
    print('OK ' if ok else 'PB ',id,s,'->',to,(x,y),'arrivée',a,'retour',c)
  # grotte aller-retour par les warps
  print('erreurs',errs[:3],'problèmes',bad); b.close()
