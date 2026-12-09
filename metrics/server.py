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

PAGES = {'nintendo': '/sites_app_android/game-overtime/', 'sega': '/sites_app_android/game-overtime-siga/', 'sega-credits': '/sites_app_android/game-overtime-siga/credits.html'}
EVENTS = {'view', 'google_play_click', 'engaged_10s', 'scroll_50', 'scroll_90', 'video_open'}
SOURCES = {'instagram', 'youtube', 'telegram', 'google', 'bing', 'facebook', 'direct', 'internal', 'other'}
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
DB.execute('INSERT OR IGNORE INTO meta VALUES (?,?)', ('since', dt.datetime.now(TZ).date().isoformat()))
DB.commit()
SINCE = DB.execute("SELECT value FROM meta WHERE key='since'").fetchone()[0]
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
    result = {'schema': 1, 'updated_at': now.isoformat(), 'since': SINCE, 'timezone': 'Europe/Paris', 'definitions': {'medium': 'paid or organic only when explicitly identified; all other and historical traffic is unknown. The source and campaign are preserved. No raw click identifiers stored.', 'views': 'Measured document loads, not unique visitors or sessions. Refreshes count. Tests, opted-out browsers and recognized bots excluded.', 'google_play_click': 'At most one Google Play click per measured document load. This is not an installation or sale.', 'engaged_10s': 'Document visible for at least 10 seconds.', 'scroll': 'At most one event per threshold and document, on pages taller than 1.2 screens.', 'previous_period': 'Previous calendar days; current period includes today, which is incomplete.', 'retention': 'Daily aggregate rows 395 days; lifetime views retained; per-document deduplication tokens 24 hours; no IP or user agent persisted.', 'privacy': 'No cookies, no cross-page identifier, no fingerprint. Opt-out preference only in localStorage. DNT and GPC respected.', 'quality': 'Approximate audience. Browser blockers, unrecognized bots and forged requests can affect counts.'}, 'lifetime_views': {p: totals.get(p, 0) for p in PAGES}, 'windows': windows, 'daily': rows}
    atomic(REPORT / 'latest.json', json.dumps(result, ensure_ascii=False, indent=2))
    lines = ['# Audience des sites Game OverTime', '', 'Mis à jour : ' + now.isoformat(), 'Début de mesure : ' + SINCE, '', 'Les vues ne sont pas des visiteurs uniques. Les clics Google Play ne sont pas des installations.', '', '| Page | Vues cumulées | Vues 7 jours | Clics Google Play 7 jours | Taux de clic |', '|---|---:|---:|---:|---:|']
    for page in PAGES:
        stat = windows['7']['pages'][page]
        ctr = '—' if stat['google_play_ctr_percent'] is None else str(stat['google_play_ctr_percent']) + ' %'
        lines.append(f"| {page} | {totals.get(page, 0)} | {stat['view']} | {stat['google_play_click']} | {ctr} |")
    lines += ['', 'Détail par jour, source et campagne : latest.json. Fenêtres 1/7/28 jours en jours calendaires de Paris, journée courante incomplète.', 'Le compteur public porte uniquement sur la page affichée. Les consultations audience_test=1 ne sont pas collectées.']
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
    server_version = 'OVNISMetrics/1'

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
            return self.respond(200, {'ok': True, 'schema': 1})
        if path.startswith('/counter/') and path[9:] in PAGES:
            with LOCK:
                row = DB.execute('SELECT views FROM totals WHERE page=?', (path[9:],)).fetchone()
            return self.respond(200, {'views': row[0] if row else 0, 'since': SINCE})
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
            inserted = DB.execute('INSERT OR IGNORE INTO seen VALUES (?,?,?,?)', (token, page, event, now + 86400)).rowcount
            if inserted:
                day = dt.datetime.now(TZ).date().isoformat()
                # Attribute later events to the same public campaign supplied by the page.
                DB.execute('INSERT INTO daily VALUES (?,?,?,?,?,1) ON CONFLICT(day,page,event,source,campaign) DO UPDATE SET count=count+1', (day, page, event, source, campaign))
                medium = body.get('medium')
                if medium in ('paid', 'organic'):
                    DB.execute('INSERT INTO daily_medium VALUES (?,?,?,?,?,?,1) '
                               'ON CONFLICT(day,page,event,source,campaign,medium) DO UPDATE SET count=count+1',
                               (day, page, event, source, campaign, medium))
                if event == 'view':
                    DB.execute('INSERT INTO totals VALUES (?,1) ON CONFLICT(page) DO UPDATE SET views=views+1', (page,))
            DB.commit()
        self.respond(204)


if __name__ == '__main__':
    snapshot()
    threading.Thread(target=maintenance, daemon=True).start()
    print('metrics_ready', flush=True)
    ThreadingHTTPServer(('0.0.0.0', 8080), Handler).serve_forever()
