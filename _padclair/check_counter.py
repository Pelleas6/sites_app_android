import os,tempfile,threading,urllib.request,urllib.error,http.server
tmp=tempfile.TemporaryDirectory()
os.environ['COUNT_DIR']=tmp.name
import counter as m
sv=http.server.HTTPServer(('127.0.0.1',0),m.Handler)
threading.Thread(target=sv.serve_forever,daemon=True).start()
def req(path,content=None,org=m.HOST,mime='text/plain;charset=UTF-8'):
    r=urllib.request.Request('http://127.0.0.1:%s'%sv.server_port + path, data=content,headers={'Origin':org,'Content-Type':mime})
    try:
        with urllib.request.urlopen(r) as res: return res.status
    except urllib.error.HTTPError as ex: return ex.code
assert req('/pad/v1/health') == 200 and req('/pad/v1/stats') == 404
assert m.progress()[1:]==(0,0)
assert req('/events',b'qa:shop.used.search.fr')==200
assert req('/events',b'qa:report.home.direct.en')==200
assert req('/events',b'qa:shop.used.person.en')==400
assert not m.days
for k in sorted(m.EVENTS):assert req('/events',(k+'.home.search.fr').encode())==204,k
assert m.days[m.date().isoformat()]['shop.search']==1
assert req('/events',b'shop.used.person.en')==400
assert req('/events',b'shop.drift.direct.fr.mail')==400
assert req('/events',b'shop.home.search.fr','https://invalid.invalid')==403
assert req('/events',b'shop?q=1')==400
assert req('/events',b'purchase')==400
assert req('/events',b'A'*1000)==400
assert req('/events?name=1',b'shop.home.search.fr')==403
m.days['2001-01-01']={'shop':200}
m.persist()
assert len(m.days)==1 and sum(v for k,v in next(iter(m.days.values())).items() if '.' not in k)==len(m.EVENTS)
assert m.progress()[1:]==(1,1)
for _ in range(13):
    assert req('/events',b'shop.home.search.fr')==204
assert m.progress()[1:]==(12,1) and m.days[m.date().isoformat()]['shop']==14
import io,contextlib,json
buf=io.StringIO()
with contextlib.redirect_stdout(buf):
    m.snapshot()
out=json.loads(buf.getvalue())
assert set(out)=={'at','days'} and out['days']==m.days
assert all(key.split('.')[0] in m.EVENTS for day in out['days'].values() for key in day)
assert req('/events',b'qa:report.drift.techtools.fr')==200
assert req('/events',b'qa:report.drift.freens.fr')==200
assert req('/events',b'qa:report.drift.ignlab.fr')==200
assert req('/events',b'qa:checked.press.nstools.en')==200
assert not any('.dir_' in k for day in m.days.values() for k in day)
assert req('/events',b'open.home.unknown.en')==400
assert req('/events',b'open.home.dir_ignlab.en')==400
bucket=m.days[m.date().isoformat()]
for ev in ('open','start','shop','report','video','finish','tryvid'):
    before=bucket[ev]
    for src in (*m.DIRECTORIES,'referral'):
        assert req('/events',(ev+'.press.'+src+'.en').encode())==204
    assert bucket[ev]==before+len(m.DIRECTORIES)+1
    assert bucket[ev+'.referral']==bucket[ev+'.press']==bucket[ev+'.en']==len(m.DIRECTORIES)+1
    assert all(bucket[ev+'.dir_'+s]==1 for s in m.DIRECTORIES)
    assert not any(ev+'.'+s in bucket for s in m.DIRECTORIES)
assert req('/events',b'demo.press.toolalt.en')==204
assert 'demo.dir_toolalt' not in bucket
print('OK: referral includes each directory once and excludes QA, no extra totals')
print('OK: daily totals, opt-in report category, bounded snapshots, validation and expiry')

# Feedback is voluntary, private and separate from acquisition metrics.
feedback={'lang':'fr','topic':'buttons','message':'Le bouton B se répète. Testeur@example.com','qa':True}
def send_feedback(data=feedback,org=m.HOST):
    return req('/feedback',json.dumps(data,ensure_ascii=False).encode(),org,'application/json')
previous=json.dumps(m.days,sort_keys=True)
assert send_feedback()==200
assert send_feedback(dict(feedback,topic='unknown'))==400
assert send_feedback(dict(feedback,message='x'*281))==400
assert send_feedback(dict(feedback,email='private@example.com'))==400
assert send_feedback(feedback,'https://invalid.invalid')==403
assert req('/feedback')==404
buf=io.StringIO()
with contextlib.redirect_stdout(buf):
    assert send_feedback(dict(feedback,qa=False))==204
record=json.loads(buf.getvalue())
assert record['feedback']['topic']=='buttons' and record['feedback']['lang']=='fr'
assert 'répète' in record['feedback']['message'] and 'example.com' not in record['feedback']['message']
assert json.dumps(m.days,sort_keys=True)==previous
print('OK: private feedback, explicit categories, redacted email, no public read, no analytics contamination')
