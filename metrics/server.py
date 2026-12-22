"""OVNIS aggregate metrics. Standard library only; no external analytics account."""
import collections
import datetime as dt
import hashlib
import json
import os
import pathlib
import re
import secrets
import sqlite3
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

PAGES = ('nintendo', 'sega', 'sega-credits', 'anatomias')
PLACES = {'cta_' + k for k in 'accueil android console defi demo faq menu mobile'.split()}
REPEAT = PLACES | {'video_complete', 'alert_registered', 'store_click', 'test_click', 'email_prepare', 'contact_click', 'quiz_result', 'quiz_store_click', 'video_open'}
EVENTS = {'view', 'google_play_click', 'engaged_10s', 'scroll_50', 'scroll_90'} | REPEAT
SOURCES = {'instagram', 'youtube', 'telegram', 'google', 'bing', 'facebook', 'direct', 'internal', 'other', 'android', 'ovnis-site'}
MEDIA = ('paid', 'organic', 'share', 'qr', 'referral', 'video', 'social')
ORIGIN = 'https://pelleas6.github.io'
TZ = ZoneInfo('Europe/Paris')
DATA = pathlib.Path(os.environ.get('METRICS_DATA', '/data'))
REPORT = pathlib.Path(os.environ.get('METRICS_REPORT', '/reports'))
DATA.mkdir(parents=True, exist_ok=True)
REPORT.mkdir(parents=True, exist_ok=True)
LOCK = threading.RLock()
DB = sqlite3.connect(DATA / 'metrics.sqlite', check_same_thread=False)
DB.execute('PRAGMA journal_mode=WAL')
DB.execute('PRAGMA busy_timeout=5000')
DB.executescript('''
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS totals (page TEXT PRIMARY KEY, views INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS daily (day TEXT, page TEXT, event TEXT, source TEXT, campaign TEXT, count INTEGER NOT NULL, PRIMARY KEY(day,page,event,source,campaign));
CREATE TABLE IF NOT EXISTS daily_medium (day TEXT, page TEXT, event TEXT, source TEXT, campaign TEXT, medium TEXT, count INTEGER NOT NULL, PRIMARY KEY(day,page,event,source,campaign,medium));
CREATE TABLE IF NOT EXISTS seen (token TEXT, page TEXT, event TEXT, expires INTEGER NOT NULL, PRIMARY KEY(token,page,event));
''')
for label in ('since', 'split_since'):
    DB.execute('INSERT OR IGNORE INTO meta VALUES (?,?)', (label, dt.datetime.now(TZ).date().isoformat()))
DB.commit()
META = dict(DB.execute('SELECT key,value FROM meta'))
RATES = collections.Counter()
RATE_MINUTE = 0
RATE_SECRET = secrets.token_bytes(32)


def atomic(path, value):
    temporary = path.with_suffix(path.suffix + '.tmp')
    temporary.write_text(value, encoding='utf-8')
    temporary.replace(path)


def snapshot():
    now = dt.datetime.now(TZ)
    with LOCK:
        # Keep all existing daily totals authoritative, including writes from older collectors.
        # Only explicitly classified events have a companion row. Unmarked history stays unknown.
        fields = ('day', 'page', 'event', 'source', 'campaign')
        by_key = collections.defaultdict(list)
        for *key, medium, count in DB.execute(
                'SELECT day,page,event,source,campaign,medium,count FROM daily_medium ORDER BY medium'):
            by_key[tuple(key)].append((medium, count))
        rows = []
        for *key, total in DB.execute(
                'SELECT day,page,event,source,campaign,count FROM daily ORDER BY day,page,event,source,campaign'):
            base = dict(zip(fields, key))
            remainder = total
            for medium, count in by_key.get(tuple(key), ()):
                rows.append({**base, 'medium': medium, 'count': count})
                remainder -= count
            if remainder > 0:
                rows.append({**base, 'medium': 'unknown', 'count': remainder})
        totals = dict(DB.execute('SELECT page,views FROM totals'))
    windows = {}
    for days in (1, 7, 28):
        begin = (now.date() - dt.timedelta(days=days - 1)).isoformat()
        previous_begin = (now.date() - dt.timedelta(days=days * 2 - 1)).isoformat()
        previous_end = (now.date() - dt.timedelta(days=days)).isoformat()
        current = [r for r in rows if r['day'] >= begin]
        previous = [r for r in rows if previous_begin <= r['day'] <= previous_end]
        window = {'from': begin, 'through': now.date().isoformat(), 'partial_today': True, 'pages': {}}
        for page in PAGES:
            counts = {e: sum(r['count'] for r in current if r['page'] == page and r['event'] == e) for e in EVENTS}
            old_views = sum(r['count'] for r in previous if r['page'] == page and r['event'] == 'view')
            window['pages'][page] = {**counts, 'previous_views': old_views, 'google_play_ctr_percent': round(100 * counts['google_play_click'] / counts['view'], 2) if counts['view'] else None}
        windows[str(days)] = window
    result = {
        'schema': 2, 'updated_at': now.isoformat(), 'timezone': 'Europe/Paris',
        'since': META['since'], 'split_since': META['split_since'],
        'definitions': {
            'views': 'Measured document loads. Refreshes count. Not unique visitors.',
            'engaged_10s': 'At least 10 seconds visible.',
            'scroll': 'One event per threshold on pages over 1.2 screens.',
            'retention': '395 days for aggregates. Lifetime views. Document tokens expire after 24 hours.',
            'privacy': 'No scores, form fields, IPs, cookies or persistent IDs. DNT, GPC and opt-out respected.',
            'quality': 'Approximate. Affected by robots and blockers.',
            'medium': 'Explicit categories only. No raw click IDs. Unclassified history stays unknown.',
            'google_play_click': 'Documents with a store click. Older clients also included test links.',
            'store_click': 'All listing clicks, including quiz_store_click. No installs or sales inferred.',
            'test_click': 'Google Play test links only.',
            'email_prepare': 'Test email link clicked, not dialog opens, copies or confirmed sends.',
            'contact_click': 'Other email links.',
            'quiz_result': 'Anatomias quiz summaries displayed, once per round.',
            'quiz_store_click': 'Listing clicks on quiz summaries. Included in store_click.',
            'previous_period': 'Previous calendar days. Today is incomplete.'
        },
        'lifetime_views': {p: totals.get(p, 0) for p in PAGES}, 'windows': windows, 'daily': rows
    }
    atomic(REPORT / 'latest.json', json.dumps(result, ensure_ascii=False, indent=2))
    lines = ['# Audience Game OverTime et Anatomias', '', 'Mis à jour le ' + now.isoformat(),
             'Mesure distincte et Anatomias depuis le ' + META['split_since'] + '.',
             'Sept jours calendaires de Paris, journée courante incomplète. Les clics du bilan sont inclus dans la fiche.',
             'Un clic ne confirme ni installation, ni achat, ni envoi de message.', '',
             '| Page | Vues cumulées | Vues | Clics fiche | Test | Clic e-mail de test | Contact | Bilans | Fiche depuis bilan |',
             '|---|---:|---:|---:|---:|---:|---:|---:|---:|']
    for page in PAGES:
        stat = windows['7']['pages'][page]
        values = [page, totals.get(page, 0), stat['view'], stat['store_click'], stat['test_click'],
                  stat['email_prepare'], stat['contact_click'], stat['quiz_result'], stat['quiz_store_click']]
        lines.append('| ' + ' | '.join(map(str, values)) + ' |')
    atomic(REPORT / 'latest.md', '\n'.join(lines) + '\n')
    return result


def maintenance():
    last_backup = None
    while True:
        try:
            now = dt.datetime.now(TZ)
            with LOCK:
                DB.execute('DELETE FROM seen WHERE expires < ?', (int(time.time()),))
                DB.execute('DELETE FROM daily WHERE day < ?', ((now.date() - dt.timedelta(days=395)).isoformat(),))
                DB.execute('DELETE FROM daily_medium WHERE day < ?', ((now.date() - dt.timedelta(days=395)).isoformat(),))
                DB.commit()
                if last_backup != now.date():
                    backup_dir = DATA / 'backups'
                    backup_dir.mkdir(exist_ok=True)
                    with sqlite3.connect(backup_dir / (now.date().isoformat() + '.sqlite')) as target:
                        DB.backup(target)
                    for old in sorted(backup_dir.glob('*.sqlite'))[:-7]:
                        old.unlink()
                    last_backup = now.date()
            snapshot()
        except Exception as error:
            print('maintenance_error', type(error).__name__, flush=True)
        time.sleep(60)


class Handler(BaseHTTPRequestHandler):
    server_version = 'OVNISMetrics/2'

    def log_message(self, *_):
        pass  # Never persist raw request paths, IPs, referers or user agents.

    def respond(self, status, value=None):
        body = json.dumps(value, ensure_ascii=False).encode() if value is not None else b''
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Vary', 'Origin')
        if self.headers.get('Origin') == ORIGIN:
            self.send_header('Access-Control-Allow-Origin', ORIGIN)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/health':
            with LOCK:
                DB.execute('SELECT 1').fetchone()
            return self.respond(200, {'ok': True, 'schema': 2})
        if path.startswith('/counter/') and path[9:] in PAGES:
            with LOCK:
                row = DB.execute('SELECT views FROM totals WHERE page=?', (path[9:],)).fetchone()
            return self.respond(200, {'views': row[0] if row else 0, 'since': META['split_since' if path[9:] == 'anatomias' else 'since']})
        self.respond(404)

    def do_OPTIONS(self):
        if self.headers.get('Origin') != ORIGIN:
            return self.respond(403)
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', ORIGIN)
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Vary', 'Origin')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_POST(self):
        global RATE_MINUTE, RATE_SECRET
        if self.path != '/collect':
            return self.respond(404)
        if self.headers.get('Origin') != ORIGIN:
            return self.respond(403)
        if self.headers.get('DNT') == '1' or self.headers.get('Sec-GPC') == '1':
            return self.respond(204)
        if re.search(r'bot|spider|crawler|headless|preview|lighthouse', self.headers.get('User-Agent', ''), re.I):
            return self.respond(204)
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 1024:
                return self.respond(413)
            body = json.loads(self.rfile.read(size))
            page, event, token = body['page'], body['event'], body['token']
            source, campaign = body.get('source', 'direct'), body.get('campaign', '')
            if page not in PAGES or event not in EVENTS or not isinstance(token, str) or not re.fullmatch(r'[a-f0-9-]{36}', token):
                return self.respond(400)
            seq = body.get('seq')
            if seq is not None and (event not in REPEAT or type(seq) is not int or not 1 <= seq <= 100000):
                return self.respond(400)
            if (event.startswith('quiz_') and page != 'anatomias') or (event in ('email_prepare', 'alert_registered') and page != 'sega'):
                return self.respond(400)
            if (event in PLACES or event == 'video_complete') and page not in ('nintendo', 'sega'):
                return self.respond(400)
            if source not in SOURCES:
                source = 'other'
            if not isinstance(campaign, str) or not re.fullmatch(r'ovnis-[a-z0-9-]{1,40}', campaign):
                campaign = ''
        except (ValueError, KeyError, TypeError):
            return self.respond(400)
        now = int(time.time())
        with LOCK:
            # Proxy IP used only for a short-lived abuse limit; never written to disk.
            minute = now // 60
            if minute != RATE_MINUTE:
                RATES.clear()
                RATE_MINUTE = minute
                RATE_SECRET = secrets.token_bytes(32)
            # Traefik is the only published ingress. Use the final forwarded hop.
            ip = self.headers.get('X-Forwarded-For', self.client_address[0]).split(',')[-1].strip()
            bucket = hashlib.blake2b(ip.encode(), key=RATE_SECRET, digest_size=16).digest()
            RATES[bucket] += 1
            if RATES[bucket] > 180 or len(RATES) > 20000:
                return self.respond(429)
            if event != 'view' and not DB.execute("SELECT 1 FROM seen WHERE token=? AND page=? AND event='view'", (token, page)).fetchone():
                return self.respond(409)
            # A sequence distinguishes repeated user actions from replayed requests.
            # The legacy indicator stays capped at one document with a store click.
            events = [event]
            if event == 'quiz_store_click':
                events.append('store_click')
            if 'store_click' in events:
                events.append('google_play_click')
            day = dt.datetime.now(TZ).date().isoformat()
            for item in events:
                stamp = f'{item}:{seq}' if item in REPEAT and seq else item
                if not DB.execute('INSERT OR IGNORE INTO seen VALUES (?,?,?,?)', (token, page, stamp, now + 86400)).rowcount:
                    continue
                args = (day, page, item, source, campaign)
                DB.execute('INSERT INTO daily VALUES (?,?,?,?,?,1) ON CONFLICT DO UPDATE SET count=count+1', args)
                medium = body.get('medium')
                if medium in MEDIA:
                    DB.execute('INSERT INTO daily_medium VALUES (?,?,?,?,?,?,1) ON CONFLICT DO UPDATE SET count=count+1',
                               (*args, medium))
                if item == 'view':
                    DB.execute('INSERT INTO totals VALUES (?,1) ON CONFLICT(page) DO UPDATE SET views=views+1', (page,))
            DB.commit()
        self.respond(204)


if __name__ == '__main__':
    snapshot()
    threading.Thread(target=maintenance, daemon=True).start()
    print('metrics_ready', flush=True)
    ThreadingHTTPServer(('0.0.0.0', 8080), Handler).serve_forever()
