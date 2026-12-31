import sys, json
from playwright.sync_api import sync_playwright
ids = sys.argv[1]
with sync_playwright() as p:
  b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl'])
  pg = b.new_page(); pg.set_default_timeout(600000); e = []; pg.on('pageerror', lambda x: e.append(str(x)))
  pg.goto('http://localhost:8790/site/t_acc.html?ids=' + ids); pg.wait_for_function("document.title==='ready'")
  R = pg.evaluate("RES"); json.dump(R, open('/tmp/acc.json', 'w'))
  print('erreurs', e[:3])
  for r in R:
    if r.get('err'): print(r['id'], 'ERREUR'); continue
    flags = []
    for nm, v in r['parts'].items():
      eye = nm.startswith('eye') or nm in ('mouth', 'brow', 'lid', 'orbit', 'nose', 'tooth', 'teeth', 'tongue')
      if eye and v['inside'] > .85: flags.append('%s enfoncé(%.0f%%)' % (nm, v['inside'] * 100))
      if not eye and v['pen'] > .03 and v['inside'] > .15: flags.append('%s traversé %.3f (%.0f%%)' % (nm, v['pen'], v['inside'] * 100))
      if v['gap'] > .045 and v['gap'] < 9: flags.append('%s flotte %.3f' % (nm, v['gap']))
    print(r['id'], 'peau=' + r.get('body', '?'), ' | '.join(flags) if flags else 'ok', flush=True)
  b.close()
