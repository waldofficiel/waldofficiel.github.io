from playwright.sync_api import sync_playwright
import sys, base64, os
specs=sys.argv[1]; extra=sys.argv[2] if len(sys.argv)>2 else ''; pre=sys.argv[3] if len(sys.argv)>3 else ''
os.makedirs('/tmp/cut',exist_ok=True)
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
  pg=b.new_page(viewport={'width':800,'height':800}); pg.set_default_timeout(900000); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.goto('http://localhost:8790/site/t_cut.html?ids=%s%s'%(specs,extra)); pg.wait_for_function('document.title=="ready"')
  out=pg.evaluate('OUT')
  for k,v in out.items():
    open('/tmp/cut/%s%s.png'%(pre,k.split(':')[0]),'wb').write(base64.b64decode(v.split(',')[1]))
  print(len(out),errs[:3]); b.close()
