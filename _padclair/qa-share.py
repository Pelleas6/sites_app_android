from pathlib import Path
from itertools import product
from urllib.parse import urlparse, parse_qs, urlencode
from playwright.sync_api import sync_playwright
import json

root=Path(__file__).parent
site=root/'trigger-site'
proof=root/'trigger-proof'
proof.mkdir(exist_ok=True)
import re
html={l:(site/({'fr':'tester-manette-occasion','en':'en/used-controller-check'}[l])/'index.html').read_bytes() for l in ['fr','en']}
paths={'fr':'/tester-manette-occasion/','en':'/en/used-controller-check/'}
jsname=re.search(rb'src="/(pad-[a-f0-9]+\.js)"',html['fr']).group(1).decode()
script=(site/jsname).read_bytes()
css=(site/'pad.css').read_bytes()
cases=[]; requests=[]; failures=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True, args=['--no-sandbox'])
    for lang, seller, qa, optout, legacy, channel in product(paths,[False,True],[False,True],[False,True],[False,True],['native','clipboard','fallback','cancel']):
        c=dict(lang=lang,seller=seller,qa=qa,optout=optout,legacy=legacy,channel=channel)
        ctx=browser.new_context(viewport={'width':393 if lang=='fr' else 1366,'height':852},is_mobile=lang=='fr',has_touch=lang=='fr')
        cfg=json.dumps(c)
        ctx.add_init_script(script=r"""(() => {
           const cfg = """+cfg+r""";
           Object.defineProperty(navigator,'webdriver',{get:()=>false});
           Object.defineProperty(navigator,'doNotTrack',{get:()=>null});
           Object.defineProperty(navigator,'globalPrivacyControl',{get:()=>false});
           Object.defineProperty(window,'doNotTrack',{get:()=>null});
           localStorage.setItem('padclairOptOut',cfg.optout?'1':'0');
           window.captured=[];
           if(cfg.channel==='native'||cfg.channel==='cancel'){
             Object.defineProperty(navigator,'share',{value:async(data)=>{window.captured.push(data);if(cfg.channel==='cancel')throw new DOMException('Canceled','AbortError');}});
           }else{
             Object.defineProperty(navigator,'share',{value:undefined});
           }
           Object.defineProperty(navigator,'clipboard',{value:{writeText:async(s)=>{if(cfg.channel==='fallback')throw new Error('test fallback');window.captured.push(s);}}});
        })();""")
        def route(r):
            u=urlparse(r.request.url)
            if r.request.method!='GET':
                requests.append((r.request.method,u.path))
                r.abort();return
            if u.hostname!='127.0.0.1':
                r.abort();return
            if u.path==paths[lang]: r.fulfill(status=200,content_type='text/html',body=html[lang])
            elif u.path=='/'+jsname: r.fulfill(status=200,content_type='application/javascript',body=script)
            elif u.path=='/pad-4ca4e321b72986cd.css': r.fulfill(status=200,content_type='text/css',body=css)
            else:r.abort()
        ctx.route('**/*',route)
        page=ctx.new_page()
        q={'unrelated':'must-not-propagate'}
        if qa:q['audience_test']='1'
        if legacy:q['from']='legacy'
        locator='#shareSeller' if seller else '#share'
        panel='#copySeller' if seller else '#copy'
        try:
            page.goto('http://127.0.0.1:8765'+paths[lang]+'?'+urlencode(q),wait_until='domcontentloaded',timeout=12000)
            page.locator(locator).click(timeout=5000)
            page.wait_for_timeout(20)
            cap=page.evaluate('window.captured')
            if channel in ['native','cancel']:
                assert len(cap)==1 and isinstance(cap[0],dict),cap
                url=cap[0]['url']
                msg=cap[0].get('text','')
            elif channel=='clipboard':
                assert len(cap)==1 and isinstance(cap[0],str),cap
                url=cap[0].split()[-1];msg=cap[0][:-len(url)].strip()
            else:
                assert not cap,cap
                assert page.locator(panel).is_visible()
                value=page.locator(panel+' input').input_value()
                url=value.split()[-1];msg=value[:-len(url)].strip()
            parsed=urlparse(url)
            expected={}
            if not optout:expected['from']=['shared']
            if qa:expected['audience_test']=['1']
            assert parsed.scheme=='https' and parsed.hostname=='padclair.srv1768682.hstgr.cloud' and parsed.path==paths[lang] and not parsed.fragment
            assert parse_qs(parsed.query)==expected,(url,expected)
            expected_seller={'fr':'Bonjour, peux-tu vérifier la manette avec PadClair et me partager les résultats avant l’achat ?', 'en':'Hi, could you check the controller with PadClair and share the results with me before purchase?'}
            assert msg==(expected_seller[lang] if seller else ''),(msg,seller)
            if channel !='fallback':assert not page.locator(panel).is_visible()
            if qa and channel=='clipboard' and not legacy:
                # Model recipient using intercepted localhost, no actual delivery or navigation to public host.
                page.goto('http://127.0.0.1:8765'+parsed.path+'?'+parsed.query,wait_until='domcontentloaded')
                assert page.evaluate("new URL(location.href).searchParams.get('audience_test')")== '1'
                assert page.evaluate("Array.from(document.querySelectorAll('a[href^=\"http://127.0.0.1:8765/\"]')).every(a=>new URL(a.href).searchParams.get('audience_test')==='1')")
            if qa and channel=='fallback' and seller and not optout and not legacy:
                page.screenshot(path=str(proof/f'candidate-share-{lang}.png'))
            cases.append(c)
        except Exception as e:
            failures.append({'case':c,'error':str(e)})
        finally:ctx.close()
    browser.close()
result={'passed':len(cases),'failures':failures,'blocked_non_get':requests,'note':'Real Chromium local DOM, native/clipboard APIs mocked, all network aborted or intercepted local static fixtures; no production requests.'}
(proof/'browser-share-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False))
assert not failures and not requests and len(cases)==128
