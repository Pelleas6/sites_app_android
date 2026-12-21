import os,tempfile,threading,urllib.request,urllib.error,http.server
tmp=tempfile.TemporaryDirectory()
os.environ['COUNT_DIR']=tmp.name
import counter as m
sv=http.server.HTTPServer(('127.0.0.1',0),m.Handler)
threading.Thread(target=sv.serve_forever,daemon=True).start()
def req(path,content=None,org=m.HOST):
    r=urllib.request.Request('http://127.0.0.1:%s'%sv.server_port + path, data=content,headers={'Origin':org,'Content-Type':'text/plain;charset=UTF-8'})
    try:
        with urllib.request.urlopen(r) as res: return res.status
    except urllib.error.HTTPError as ex: return ex.code
assert req('/pad/v1/health') == 200 and req('/pad/v1/stats') == 404
assert m.progress()[1:]==(0,0)
for k in sorted(m.EVENTS):assert req('/pad/v1/event',k.encode())==204,k
assert req('/pad/v1/event',b'shop','https://invalid.invalid')==403
assert req('/pad/v1/event',b'shop?q=1')==400
assert req('/pad/v1/event',b'purchase')==400
assert req('/pad/v1/event',b'A'*1000)==400
assert req('/pad/v1/event?name=1',b'shop')==403
m.days['2001-01-01']={'shop':200}
m.persist()
assert len(m.days)==1 and sum(next(iter(m.days.values())).values())==len(m.EVENTS)
assert m.progress()[1:]==(1,1)
for _ in range(13):
    assert req('/pad/v1/event',b'shop')==204
assert m.progress()[1:]==(12,1) and m.days[m.date().isoformat()]['shop']==14
import io,contextlib,json
buf=io.StringIO()
with contextlib.redirect_stdout(buf):
    m.snapshot()
out=json.loads(buf.getvalue())
assert set(out)=={'at','days'} and out['days']==m.days
assert all(key in m.EVENTS for day in out['days'].values() for key in day)
print('OK: daily totals, opt-in report category, bounded snapshots, validation and expiry')
