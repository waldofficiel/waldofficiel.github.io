import asyncio, base64, sys
from playwright.async_api import async_playwright
JS = r"""(function(){ var R = window.CR || (window.CR = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })); R.setSize(900, 800); R.setClearColor(0, 0); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
  var sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#7a6a9a', 1.15)); var d1 = new THREE.DirectionalLight('#ffffff', 1.3); d1.position.set(3, 6, 6); sc.add(d1); var d2 = new THREE.DirectionalLight('#7dff6a', .8); d2.position.set(-5, 2, -3); sc.add(d2);
  var P = [[-1.9, 0, .2, ROTA0], [-.3, 0, .6, ROTA1], [1.3, 0, .3, ROTA2], [2.6, 0, -.6, ROTA3]];
  P.forEach(function (q, i) { var g = farter(i); g.position.set(q[0], q[1], q[2]); g.rotation.y = q[3]; sc.add(g); if (i === 3 || i === 0) try { farterPose(g, .25, 1.3 + i, i); } catch (e) {} });
  var cm = new THREE.PerspectiveCamera(32, 900 / 800, .1, 50); cm.position.set(.4, 2.0, 8.9); cm.lookAt(.3, .85, 0); R.render(sc, cm); return R.domElement.toDataURL('image/png'); })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':960,'height':540}); pg.set_default_timeout(300000); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.add_init_script("localStorage.setItem('wr3_set', JSON.stringify({gfx:1}));")
        await pg.goto('http://localhost:8765/jeu/index.html?jouer&mode=raft')
        await pg.wait_for_function("window.WR && document.getElementById('boot').hidden", timeout=280000)
        await pg.wait_for_timeout(3000)
        r = sys.argv[1:] or ['2.6', '-2.2', '3.6', '-1.4']
        js = JS
        for i, v in enumerate(r): js = js.replace('ROTA%d' % i, v)
        u = await pg.evaluate("c => WR.ev(c)", js)
        open('/home/claude/thumbs/ch_farters.png', 'wb').write(base64.b64decode(u.split(',')[1])); print('ok', errs[:3]); await b.close()
asyncio.run(main())
