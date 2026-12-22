from pathlib import Path
import http.server, threading, functools, os
from playwright.sync_api import sync_playwright
from content import routes
root=Path(__file__).parent.resolve()
os.chdir(root)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root/'public')))
threading.Thread(target=sv.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('request',lambda r: errors.append(r.url) if '127.0.0.1' not in r.url or r.method!='GET' else None)
 for k,langs in routes.items():
    for path in langs:
        p.goto(f'http://127.0.0.1:{sv.server_port}'+path+'?audience_test=1')
        assert p.locator('link[rel="canonical"]').get_attribute('href')=='https://padclair.srv1768682.hstgr.cloud'+path
        assert p.locator('#play').get_attribute('href')=='https://play.google.com/store/apps/details?id=app.cartouche.player'
        assert p.locator('.tabs a').count()==4
        assert all('audience_test=1' in x.get_attribute('href') for x in p.locator('.tabs a').all())
        assert 'OVNIS' not in p.locator('body').inner_text()
        assert p.locator('a[href*="game-overtime"]').count()==0
        for width in [320,360,393,430,768,790,1024,1440]:
            p.set_viewport_size({'width':width,'height':920})
            gap=p.evaluate("document.documentElement.scrollWidth-window.innerWidth")
            if gap>0: errors.append((path,width,gap))
            if width==393 and path=='/':p.screenshot(path='qa-phone.png')
            if width==1440 and path=='/':p.screenshot(path='qa-home.png')
        p.locator('#demo').click()
        assert p.locator('#demoFlag').is_visible()
        p.locator('#demo').click()
        assert not p.locator('#demoFlag').is_visible()
        if k=='used':
            assert p.locator('#shareSeller').is_visible()
            assert p.locator('#shareSeller').inner_text() in ('Envoyer le test au vendeur','Share the test with the seller')
            for c in p.locator('.inspect').all():c.check()
            assert p.locator('#completed').inner_text().startswith('4 / 4')
            if path==langs[0]:p.pdf(path='qa-sheet.pdf',format='A4',margin={x:'12mm' for x in ('top','right','bottom','left')})
        print('ok',path)
 b.close()
sv.shutdown()
assert not errors,errors[:10]
print('OK 8 pages x 8 widths, demo, links, checklist, print, offline, zero counter activity')
