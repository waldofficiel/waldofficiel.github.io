import asyncio, sys, json
from playwright.async_api import async_playwright
# mode : [centre x, centre z, distance, hauteur, angle]
CAM = {'bf': [0,0,0,0,0], 'prop': [0,0,30,14,.8], 'lave': [0,0,24,13,.7], 'obby': [0,0,0,0,0], 'gg': [0,0,34,18,.6], 'mm': [0,0,26,10,2.2], 'aim': [0,0,0,0,0],
       'zw': [0,0,40,24,.9], 'soleil': [0,0,0,0,0], 'raft': [0,0,0,0,0], 'city': [0,0,0,0,0]}
async def one(p, mode):
    b = await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg = await b.new_page(viewport={'width':960,'height':540}); pg.set_default_timeout(300000); errs=[]
    pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
    await pg.add_init_script("localStorage.setItem('wr3_set', JSON.stringify({gfx:1}));")
    await pg.goto('http://localhost:8765/jeu/index.html?jouer&mode=' + mode)
    await pg.wait_for_function("window.WR && document.getElementById('boot').hidden", timeout=280000)
    await pg.evaluate("document.querySelector('[data-t=jouer]').click(); WR.start();")
    await pg.wait_for_timeout(5000)
    await pg.evaluate("var b=document.getElementById('wrGo'); b && b.click()"); await pg.wait_for_timeout(2500)
    await pg.evaluate("var b=document.getElementById('wrBotY'); if (b) b.click(); else try{ WR.ev('rLaunchBots()') }catch(e){}"); await pg.wait_for_timeout(25000)
    c = CAM[mode]
    if mode == 'lave': await pg.evaluate("c => WR.ev(c)", "lvBuild(); lavaMesh(); LAVA.visible = true; LAVA.position.y = snapY(hgt(0,0)) + 1.4; 1"); await pg.wait_for_timeout(8000)
    if c[2]:
        await pg.evaluate("c => WR.ev(c)", "window.TC=%s; var od=window.ODS||(window.ODS=drawScene); drawScene=function(sc,cm,l){ if(!l){ cm.position.set(TC[0]+Math.cos(TC[4])*TC[2], TC[3], TC[1]+Math.sin(TC[4])*TC[2]); cm.lookAt(TC[0], 2, TC[1]);} od(sc,cm,l);}; 1" % json.dumps(c))
    else:
        await pg.evaluate("c => WR.ev(c)", "var od=window.ODS||(window.ODS=drawScene); drawScene=function(sc,cm,l){ if(!l){ cm.position.set(me.x-Math.cos(camA)*7, me.y+4.5, me.z-Math.sin(camA)*7); cm.lookAt(me.x+Math.cos(camA)*12, me.y+1.2, me.z+Math.sin(camA)*12);} od(sc,cm,l);}; 1")
    await pg.add_style_tag(content="body > *:not(canvas):not(#cv){visibility:hidden!important} canvas{visibility:visible!important}")
    await pg.wait_for_timeout(12000)
    await pg.screenshot(path='/home/claude/thumbs/bg_%s.jpg' % mode, type='jpeg', quality=90)
    print(mode, errs[:2], flush=True); await b.close()
async def main():
    async with async_playwright() as p:
        for m in sys.argv[1:]:
            try: await one(p, m)
            except Exception as e: print(m, 'ERR', str(e)[:200], flush=True)
asyncio.run(main())
