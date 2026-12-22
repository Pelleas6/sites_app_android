"""Private daily totals for PadClair. No per-visitor records."""
import collections
import http.server
import json
import os
import re
import time
import datetime as dt
import threading
import zoneinfo

HOST = 'https://padclair.srv1768682.hstgr.cloud'
PREFIX = '/pad/v1/'
EVENTS = {'open','demo','start','shop','report','print','checked','share','centre','guide','video','finish','tryvid'}
PAGES = {'home','drift','press','used'}
DIRECTORIES = {'ignlab','toolalt','nstools','gamenav','ggatlas','keytest','tatlas','pctools','techtools','freens'}
SOURCES = {'direct','search','inside','shared','referral'} | DIRECTORIES
def valid(raw):
    parts = raw.split('.')
    if len(parts)!=4: return False
    e,p,s,lang=parts
    return e in EVENTS and p in PAGES and s in SOURCES and lang in {'fr','en'}
data_dir = os.environ.get('COUNT_DIR', '/tmp/padclair')
os.makedirs(data_dir, mode=0o700, exist_ok=True)
file = data_dir + '/days.json'
paris = zoneinfo.ZoneInfo("Europe/Paris")
lock = threading.Lock()
try:
    with open(file, encoding="utf-8") as f:
        days = json.load(f)
except FileNotFoundError:
    days = {}
def date():
    return dt.datetime.now(paris).date()
def persist():
    limit = (date() - dt.timedelta(days=30)).isoformat()
    for day in list(days):
        if day < limit:
            del days[day]
    with open(file + ".tmp", 'w', encoding='utf-8') as f:
        json.dump(days, f, separators=(',', ':'))
    os.replace(file + ".tmp", file)
def progress():
    # Bound extra aggregate snapshots even if traffic grows or someone floods the endpoint.
    with lock:
        today = date().isoformat()
        data = days.get(today, {})
        return (today, min(12,data.get('shop',0)), min(12,data.get('report',0)))
def snapshot():
    with lock:
        persist()
        block = {d: days[d] for d in sorted(days)[-2:]}
        print(json.dumps({'at':dt.datetime.now(paris).isoformat(timespec='seconds'),'days':block},separators=(',',':')), flush=True)
def tick():
    # On a fixed grid, emit a daily summary only if relevant totals changed or an hour passed.
    last = progress()
    due = time.monotonic() + 3600
    while True:
        time.sleep(10)
        current = progress()
        if current != last or time.monotonic() >= due:
            snapshot()
            last = current
            due = time.monotonic() + 3600
class Handler(http.server.BaseHTTPRequestHandler):
    server_version = 'Aggregate'
    sys_version = ''
    minute = -1
    counts = collections.Counter()
    def log_message(self, *_):
        pass
    def setup(self):
        super().setup()
        self.connection.settimeout(3)
    def answer(self, code, body=b''):
        self.send_response(code)
        if self.headers.get("Origin") == HOST:
            self.send_header("Access-Control-Allow-Origin", HOST)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        if body: self.wfile.write(body)
    def do_GET(self):
        if self.path in {'/metrics-health',PREFIX+'health'}:
            return self.answer(200,b'{"ok":true,"version":6}')
        self.answer(404)
    def feedback(self):
        try:
            n=int(self.headers.get('Content-Length',0))
            if self.headers.get_content_type()!='application/json' or self.headers.get('Transfer-Encoding') or not 1<=n<=1600: return self.answer(400)
            d=json.loads(self.rfile.read(n))
            if set(d)!={'lang','topic','message','qa'} or d['lang'] not in {'fr','en'} or d['topic'] not in {'works','connection','buttons','sticks','missing','other'} or type(d['qa'])!=bool or type(d['message'])!=str or len(d['message'])>280: return self.answer(400)
        except (ValueError,TypeError,KeyError): return self.answer(400)
        if d['qa']: return self.answer(200,b'{"saved":false}')
        minute=int(time.monotonic()//60)
        if Handler.minute!=minute: Handler.minute=minute;Handler.counts.clear()
        if self.counts['feedback']>=10: return self.answer(429)
        self.counts['feedback']+=1
        d.pop('qa');d['message']=re.sub(r'[^\s@]+@[^\s@]+|\+?\d[\d .()-]{7,}\d','[redacted]',d['message'])
        print(json.dumps({'feedback':d},ensure_ascii=True),flush=True)
        self.answer(204)
    def do_POST(self):
        if self.path=='/feedback' and self.headers.get('Origin')==HOST: return self.feedback()
        if self.path != '/events' or self.headers.get('Origin') != HOST:
            return self.answer(403)
        if self.headers.get_content_type() != 'text/plain' or self.headers.get('Transfer-Encoding') or self.headers.get('Content-Length') not in {str(n) for n in range(10,31)}:
            return self.answer(400)
        raw = self.rfile.read(int(self.headers['Content-Length'])).decode('latin1')
        # Control path for the public QA page. It never writes to the collection.
        if raw.startswith('qa:') and valid(raw[3:]):
            return self.answer(200,b'{"counted":false,"valid":true}')
        if not valid(raw):
            return self.answer(400)
        event,page,source,lang = raw.split('.')
        minute = int(time.monotonic() // 60)
        if Handler.minute != minute:
            Handler.minute = minute
            Handler.counts.clear()
        if self.counts[event] >= 100:
            return self.answer(429)
        self.counts[event] += 1
        with lock:
            bucket = days.setdefault(date().isoformat(), {})
            bucket[event] = bucket.get(event,0) + 1
            if event in ('open','start','shop','report','video','finish','tryvid'):
                # Directory subtotals are included in referral, never extra visits.
                if source in DIRECTORIES:
                    detail = event+'.dir_'+source
                    bucket[detail] = bucket.get(detail,0) + 1
                    source = 'referral'
                for label in (page,source,lang):
                    key=event+'.'+label
                    bucket[key] = bucket.get(key,0) + 1
            persist()
        self.answer(204)
if __name__ == '__main__':
    snapshot()
    threading.Thread(target=tick,daemon=True).start()
    srv = http.server.HTTPServer(('0.0.0.0',8080),Handler)
    def verify():
        import http.client
        c = http.client.HTTPConnection('127.0.0.1',8080,timeout=5)
        c.request('GET', '/pad/v1/health')
        print('Startup self-check',c.getresponse().status,flush=True)
        c.close()
    threading.Thread(target=verify,daemon=True).start()
    srv.serve_forever()
