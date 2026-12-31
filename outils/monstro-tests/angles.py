# planche d'un monstro : 8 angles × (repos + 3 moments d'attaque)
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
ids, out = sys.argv[1], sys.argv[2]; z = sys.argv[3] if len(sys.argv) > 3 else '0'
A = '0,.8,1.57,2.36,3.14,-2.36,-1.57,-.8'
rows = [('idle', .3), ('attack', .2), ('attack', .45), ('attack', .7)]
with sync_playwright() as p:
  b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
  ims = []
  for c, t in rows:
    pg = b.new_page(viewport={'width': 1600, 'height': 260 * len(ids.split(','))}); pg.set_default_timeout(120000)
    pg.goto('http://localhost:8790/site/t_gg.html?ids=%s&a=%s&c=%s&t=%s&cols=8&zoom=%s&v=%d' % (ids, A, c, t, z, hash(out) % 999)); pg.wait_for_function("document.title==='ready'")
    pg.screenshot(path='/tmp/_ang.png'); ims.append(Image.open('/tmp/_ang.png').copy()); pg.close()
  W, H = ims[0].size; o = Image.new('RGB', (W, H * len(ims)))
  for i, im in enumerate(ims): o.paste(im, (0, H * i))
  o.save(out); b.close()
