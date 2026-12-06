import asyncio, base64
from playwright.async_api import async_playwright
JS = r"""async (o) => { return WR.ev(`(function(){ var R = window.CR || (window.CR = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })); R.setSize(600, 800); R.setClearColor(0, 0); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  var sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#8a6aa0', 1.1)); var d1 = new THREE.DirectionalLight('#ffffff', 1.4); d1.position.set(3, 5, 6); sc.add(d1); var d2 = new THREE.DirectionalLight('#ff6ad8', 1.2); d2.position.set(-5, 2, -3); sc.add(d2);
  lme.shadow && (lme.shadow.visible = false); var r = lme.root, par = r.parent, p0 = r.position.clone(), q0 = r.quaternion.clone(); sc.add(r); r.position.set(0, 0, 0); r.rotation.set(0, ${o.ry}, 0); r.updateMatrixWorld(true);
  var cm = new THREE.PerspectiveCamera(30, .75, .1, 50); cm.position.set(0.6, ${o.cy}, 5.6); cm.lookAt(0, 1.05, 0); R.render(sc, cm); var u = R.domElement.toDataURL('image/png');
  par.add(r); r.position.copy(p0); r.quaternion.copy(q0); return u; })()`); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':960,'height':540}); pg.set_default_timeout(300000)
        await pg.add_init_script("localStorage.setItem('wr3_set', JSON.stringify({gfx:1}));")
        await pg.goto('http://localhost:8765/jeu/index.html?jouer&mode=br')
        await pg.wait_for_function("window.WR && document.getElementById('boot').hidden", timeout=280000)
        await pg.wait_for_timeout(20000)
        L = [('ch_gun', None, 0, -1.0, 1.25)] + [('d_%s_%d' % (d, k), d if k == 0 else None, 1.2, -1.45, 1.2) for d in ['disco','poulet','moulin','vague','boxe','twist','marteau','hype'] for k in range(2)]
        for name, dance, t, ry, cy in L:
            if dance: await pg.evaluate("c => WR.ev(c)", "danceNow('%s'); 1" % dance)
            await pg.wait_for_timeout(int(t * 1000) + 1500)
            u = await pg.evaluate(JS, {'ry': ry, 'cy': cy})
            open('/home/claude/thumbs/%s.png' % name, 'wb').write(base64.b64decode(u.split(',')[1])); print(name, flush=True)
        await b.close()
asyncio.run(main())
