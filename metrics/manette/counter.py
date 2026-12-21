"""Private daily totals for OVNIS controller tester. No per-visitor records."""
import collections
import http.server
import json
import os
import time
import datetime as dt
import threading
import zoneinfo

HOST = 'https://pelleas6.github.io'
PREFIX = '/pad/v1/'
EVENTS = {'home8', 'home5', 'search', 'shared', 'other', 'start', 'shop', 'guide', 'demo', 'share', 'report'}
data_dir = os.environ.get('COUNT_DIR', '/tmp/totals')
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
        block = {d: days[d] for d in sorted(days)[-7:]}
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
        if self.path == PREFIX+'health':
            return self.answer(200,b'{"ok":true,"version":3}')
        self.answer(404)
    def do_POST(self):
        if self.path != PREFIX+'event' or self.headers.get('Origin') != HOST:
            return self.answer(403)
        if self.headers.get_content_type() != 'text/plain' or self.headers.get('Transfer-Encoding') or self.headers.get('Content-Length') not in {str(n) for n in range(4,9)}:
            return self.answer(400)
        event = self.rfile.read(int(self.headers['Content-Length'])).decode('latin1')
        if event not in EVENTS:
            return self.answer(400)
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
