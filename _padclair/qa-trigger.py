import os, json, zipfile, threading, functools, pathlib, http.server, time
from playwright.sync_api import sync_playwright
base=pathlib.Path('.').resolve()
proof=base/'trigger-proof';proof.mkdir(exist_ok=True)
site=base/'trigger-site';site.mkdir(exist_ok=True)
with zipfile.ZipFile(base/'release.zip') as z: z.extractall(site)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
routes=['/','/en/','/test-drift-manette/','/en/stick-drift-test/','/double-appui-manette/','/en/double-input-test/','/tester-manette-occasion/','/en/used-controller-check/','/manette-bluetooth-non-detectee/','/en/controller-not-detected/','/gachette-manette-ne-repond-pas/','/en/controller-trigger-test-guide/','/stick-droit-fige-windows-android/','/en/right-stick-stuck-windows-android/','/solutions/','/en/solutions/','/ultimate-2c-switch-2-boutons-absents/','/en/ultimate-2c-switch-2-missing-buttons/','/m30-bazzite-croix-blue-revolver/','/en/m30-bazzite-blue-revolver-dpad/']
widths=[320,350,360,375,385,392,393,414,768,780,781,981,1366]
assert len(widths)==13
results=[];clips=[];network=[];errors=[];functional=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 context=browser.new_context()
 def intercept(route):
  u=route.request.url
  if not u.startswith(origin+'/') or route.request.method!='GET':
   network.append((route.request.method,u));route.abort()
  else: route.continue_()
 context.route('**/*',intercept)
 page=context.new_page();page.on('pageerror',lambda e: errors.append(str(e)))
 for j,path in enumerate(routes):
  for w in widths:
   page.set_viewport_size({'width':w,'height':900})
   assert page.goto(origin+path+'?audience_test=1').status==200
   data=page.evaluate("""() => {let vw=innerWidth;let sw=document.documentElement.scrollWidth;
     let rs=[...document.querySelectorAll('.shortcuts a,.shortcuts button')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);
     let bad=rs.some((a,i)=>a.left < -1 || a.right>vw+1 || rs.slice(i+1).some(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
     let links=[...document.querySelectorAll('main a[href]')].filter(e=>e.getBoundingClientRect().width);
     return {vw,sw,bad,lang:document.documentElement.lang,links:links.length};}""")
   assert data['sw']<=data['vw']+1 and not data['bad'],(path,w,data)
   assert data['lang']==('en' if j%2 else 'fr')
   if j>=8:
    assert page.locator('script[src]').count()==1
    assert page.evaluate("Array.from(document.querySelectorAll('a[href]')).filter(a=>new URL(a.href).origin===location.origin).every(a=>new URL(a.href).searchParams.get('audience_test')==='1')")
    if j<14: assert page.locator('ol.steps li').count()==(5 if j<10 else 4)
    elif j<16: assert page.locator('.more > a').count()==10
    else: assert page.locator('ol.steps li').count()==4
   results.append({'route':path,'width':w,**data})
   if j in (0,1,10,11,14,15) and w in (320,393,1366):
    kind='home' if j<2 else 'trigger' if j<12 else 'solutions'
    asset=f'/social/{kind}-{data["lang"]}.png'
    expected={'og:image':'https://padclair.srv1768682.hstgr.cloud'+asset,'og:image:width':'1200','og:image:height':'630','og:image:type':'image/png'}
    for prop,value in expected.items():
     meta=page.locator(f'meta[property="{prop}"]')
     assert meta.count()==1 and meta.get_attribute('content')==value
    alt=page.locator('meta[property="og:image:alt"]')
    assert alt.count()==1 and alt.get_attribute('content')
    assert page.title()==page.locator('meta[property="og:title"]').get_attribute('content')
    if kind=='solutions':
     assert page.title()==('Dépannage manette : tests et solutions | PadClair' if j==14 else 'Controller troubleshooting: tests & guides | PadClair')
     assert page.locator('h1').inner_text()==('Solutions manettes' if j==14 else 'Controller troubleshooting')
    dims=page.evaluate("""path=>new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve([i.naturalWidth,i.naturalHeight]);i.onerror=reject;i.src=path})""",asset)
    assert dims==[1200,630],dims
    if j<2: page.screenshot(path=str(proof/f'home-{j}-{w}.png'))
    functional.append([path,w,'localized OG metadata, native PNG decode, unchanged visible headings'])

   if j in (10,11) and w in (320,350,393,780,781,1366):
    anchor=('dualsense-edge-effet-gachette','dualsense-edge-trigger-effect')[j%2]
    box=page.locator('#'+anchor)
    assert box.count()==1 and box.is_visible()
    assert box.locator('h2').inner_text()==('DualSense Edge : effet adaptatif absent','DualSense Edge: no adaptive trigger effect')[j%2]
    assert box.locator('p').count()==1
    assert ('course courte ou moyenne' if j==10 else 'short or medium travel') in box.inner_text()
    assert ('Avant de quitter l’onglet' if j==10 else 'Before leaving the tab') in page.locator('ol.steps li').nth(2).inner_text()
    assert box.evaluate('(e)=>{let r=e.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1}')
    box.screenshot(path=str(proof/f'edge-{j}-{w}.png'))
    functional.append([path,w,'anchored Edge note and manual before/after'])
   if j in (10,11) and w in (320,393,1366):
    assert page.locator('h1').count()==1
    assert page.locator('ol.steps li').count()==4
    assert page.locator('a[href*="GamepadButton/value"]').count()==1
    assert page.locator('a[href*="set-up-edge-pc"]').count()==1
    assert page.locator('a[href*="ultimate-2-wireless-controller"]').count()==1
    assert page.locator('a[href*="scufgaming.com"]').count()==1
    assert page.locator('link[rel=canonical]').get_attribute('href').endswith(path)
    assert page.locator('link[rel=alternate][hreflang=en]').get_attribute('href').endswith(routes[11])
    assert page.locator('link[rel=alternate][hreflang=fr]').get_attribute('href').endswith(routes[10])
    assert page.locator('script[src]').count()==1
    cta=page.locator('.shortcuts a');cta.focus();assert cta.evaluate('(e)=>document.activeElement===e')
    page.screenshot(path=str(proof/f'guide-{j}-{w}.png'),full_page=True); page.locator('.hero').screenshot(path=str(proof/f'hero-{j}-{w}.png')); page.locator('ol.steps li').nth(1).screenshot(path=str(proof/f'step-{j}-{w}.png'))
    # Zoom the text in the document (layout stress at double scale), then return to default.
    page.evaluate('(z)=>document.body.style.zoom=z', '2' if w==1366 else '1.2' if w==393 else '1')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(path,w,'zoom')
    page.evaluate("document.body.style.zoom=''")
    cta.press('Enter');page.wait_for_load_state('domcontentloaded')
    assert page.url==origin+routes[j%2]+'?audience_test=1',page.url
    page.goto(origin+path+'?audience_test=1')
    page.locator('#lang').click();page.wait_for_load_state('domcontentloaded')
    assert page.url==origin+routes[11 if j==10 else 10]+'?audience_test=1',page.url
    functional.append([path,w,'CTA, alternate, keyboard and zoom'])
   if j>=12 and w in (320,350,393,780,781,1366):
    assert page.locator('h1').count()==1
    assert page.locator('link[rel=canonical]').get_attribute('href').endswith(path)
    pair=(j&~1,(j&~1)+1)
    for locale,idx in [('fr',pair[0]),('en',pair[1]),('x-default',pair[0])]:
     assert page.locator(f'link[rel=alternate][hreflang={locale}]').get_attribute('href')=='https://padclair.srv1768682.hstgr.cloud'+routes[idx]
    if j<14:
     assert page.locator('a[href*="outlaw_nava_manual.pdf"]').count()==1
     assert page.locator('a[href*="directinput-and-xusb-devices"]').count()==1
     assert page.locator('.method h2').first.inner_text() in ('Diagnostic documenté — résolution physique non confirmée','Documented troubleshooting — physical resolution unconfirmed')
    elif j<16:
     expected={origin+routes[k]+'?audience_test=1' for k in (j%2,2+j%2,4+j%2,6+j%2,8+j%2,10+j%2,12+j%2,16+j%2,18+j%2)}
     expected.add(origin+routes[10+j%2]+'?audience_test=1#'+('dualsense-edge-effet-gachette','dualsense-edge-trigger-effect')[j%2])
     actual=set(page.locator('.more a').evaluate_all('(links)=>links.map(a=>a.href)'))
     assert actual==expected,(actual,expected)
     assert page.locator('.more a').evaluate_all('(links)=>links.every(a=>{let r=a.getBoundingClientRect();return r.width>0&&r.height>=42&&r.x>=0&&r.right<=innerWidth+1&&a.scrollWidth<=a.clientWidth+1})')
    else:
     assert ('résolution physique non confirmée' if j%2==0 else 'physical resolution unconfirmed') in page.locator('.intro').inner_text()
     assert page.locator('ol.steps li').count()==4
     if j<18:
      for src in ('ultimate-2c-wireless-controller','usb-wireless-adapter-2','usb-adapter-2.html','2888008.html'):
       assert page.locator('a[href*="'+src+'"]').count()==1
      assert 'HOME' in page.locator('ol.steps li').nth(2).inner_text()
     else:
      for src in ('m30-bluetooth-controller','getting_started_for_players','Using_the_Gamepad_API'):
       assert page.locator('a[href*="'+src+'"]').count()==1
      assert 'D-input' in page.locator('ol.steps li').first.inner_text()
     assert page.locator('a[href*="/solutions/"]').count()==1

    cta=page.locator('.shortcuts a');cta.focus();assert cta.evaluate('(e)=>document.activeElement===e')
    page.screenshot(path=str(proof/f'new-{j}-{w}.png'),full_page=True)
    if w in (393,1366):
     page.evaluate('(z)=>document.body.style.zoom=z','2' if w==1366 else '1.2')
     assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(path,w,'zoom')
     page.evaluate("document.body.style.zoom=''")
    cta.press('Enter');page.wait_for_load_state('domcontentloaded')
    assert page.url==origin+routes[j%2]+'?audience_test=1'
    page.goto(origin+path+'?audience_test=1')
    page.locator('#lang').click();page.wait_for_load_state('domcontentloaded')
    assert page.url==origin+routes[j^1]+'?audience_test=1'
    functional.append([path,w,'CTA, alternate, keyboard, cards and zoom'])
 for j in (0,1):
  page.goto(origin+routes[j]+'?audience_test=1')
  l=page.locator('main a[href*="/solutions/"]')
  assert l.count()==1 and l.is_visible()
  l.click();page.wait_for_load_state('domcontentloaded')
  assert page.url==origin+routes[14+j]+'?audience_test=1'
  for idx in (j,2+j,4+j,6+j,8+j,10+j,12+j,16+j,18+j):
   page.goto(origin+routes[14+j]+'?audience_test=1')
   href=origin+routes[idx]+'?audience_test=1'
   page.locator('.more a[href="'+href+'"]').click();page.wait_for_load_state('domcontentloaded')
   assert page.url==href
  page.goto(origin+routes[14+j]+'?audience_test=1')
  anchor=('dualsense-edge-effet-gachette','dualsense-edge-trigger-effect')[j]
  href=origin+routes[10+j]+'?audience_test=1#'+anchor
  link=page.locator('.more a[href="'+href+'"]')
  link.focus();assert link.evaluate('(e)=>document.activeElement===e')
  link.press('Enter');page.wait_for_load_state('domcontentloaded')
  assert page.url==href and page.locator('#'+anchor).is_visible()
  assert page.locator('#'+anchor).evaluate('(e)=>{let r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}')
  functional.append([routes[j],'home -> hub -> all 10 destinations; Edge anchor via keyboard'])
 for j in range(6,10):
  page.goto(origin+routes[j]+'?audience_test=1')
  link=page.locator('main a[href*="gachette-manette-ne-repond-pas"],main a[href*="controller-trigger-test-guide"]')
  assert link.count()==1
  assert link.get_attribute('href').endswith('?audience_test=1')
  link.click();page.wait_for_load_state('domcontentloaded')
  assert page.url==origin+routes[10+j%2]+'?audience_test=1'
 # Synthetic browser inputs, locally only. Not a physical test.
 for j in [0,1]:
  p=context.new_page()
  p.add_init_script("""window.mock={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.mock]})""")
  p.goto(origin+routes[j]+'?audience_test=1')
  p.wait_for_function("document.body.classList.contains('live')")
  for val in [0,.37,1,0]:
   p.evaluate("(v)=>{window.mock.buttons[6]={pressed:v>0,value:v}}",val)
   p.wait_for_function("(v)=>document.querySelectorAll('meter')[0].value===v",arg=val)
   assert p.locator('meter').first.evaluate('(m)=>m.nextElementSibling.textContent')==f'{round(val*100)}%'
  p.evaluate("window.mock.mapping='';window.mock.buttons[3]={pressed:true,value:1};window.mock.axes[0]=0.5")
  p.wait_for_function("!document.querySelector('#raw').hidden && document.querySelector('#raw').textContent.includes('B3') && document.querySelector('#raw').textContent.includes('[0] +50%')")
  functional.append([routes[j],'simulated standard 0/37/100/0 and raw B3 axis 0'])
  p.close()
 # Videos: play and verify ended, accelerate locally.
 for j in range(8):
  page.set_viewport_size({'width':393,'height':850})
  page.goto(origin+routes[j]+'?audience_test=1')
  v=page.locator('video')
  assert v.count()==1
  v.evaluate('(v)=>{v.muted=true;v.playbackRate=8;return v.play()}')
  page.wait_for_function("document.querySelector('video').ended",timeout=18000)
  d=v.evaluate('(v)=>({ended:v.ended,duration:v.duration,w:v.videoWidth,h:v.videoHeight})')
  assert d['ended'] and d['w']>0 and d['h']>0 and d['duration']>0
  clips.append({'route':routes[j],**d})
 assert not network,network
 assert not errors,errors
 browser.close()
server.shutdown()
result={'layouts':results,'clips':clips,'functional':functional,'network':network,'errors':errors}
(proof/'results.json').write_text(json.dumps(result,indent=2))
print('PASSED',len(results),'layouts',len(clips),'videos',len(functional),'direct functional checks; zero outbound requests')
