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
ANATOMIAS_PLACES = {'cta_' + k for k in 'accueil menu application brochure atlas mobile quiz-result quiz organes faq'.split()}
REPEAT = PLACES | ANATOMIAS_PLACES | {'quiz_start'} | {'video_complete', 'alert_registered', 'store_click', 'test_click', 'email_prepare', 'contact_click', 'quiz_result', 'quiz_store_click', 'video_open'}
EVENTS = {'view', 'google_play_click', 'engaged_10s', 'scroll_50', 'scroll_90'} | REPEAT
SOURCES = {'instagram', 'youtube', 'telegram', 'google', 'bing', 'facebook', 'direct', 'internal', 'other', 'android', 'ovnis-site', 'email'}
MEDIA = ('paid', 'organic', 'share', 'qr', 'referral', 'video', 'social', 'email')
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


# The three storefronts have separate, random, first-party browser keys. No key
# appears in the report, in a link, or in the 395-day aggregate event series.
GAMES = {'nintendo': 'app.cartouche.player', 'sega': 'app.gameovertime.sega'}
APPS = {**GAMES, 'anatomias': 'fr.pelleas.anatomias'}
ARCADE = {'game_start', 'game_result', 'retro_start', 'retro_result'}
EVENTS.update(ARCADE)
STEPS = ('engaged_10s', 'video_open', 'video_complete', 'game_start', 'game_result',
         'retro_start', 'retro_result', 'store_click')
VIA = ('game_start', 'retro_start', 'video_open', 'game_result', 'retro_result', 'video_complete', 'engaged_10s')
BITS = {k: 1 << i for i, k in enumerate((*STEPS, *('play_after_' + k for k in VIA)))}
# Keep all existing SQLite bit assignments stable across deployments.
QUIZ_VIA = ('quiz_start', 'quiz_result')
for stage in QUIZ_VIA:
    BITS[stage] = 1 << len(BITS)
    BITS['play_after_' + stage] = 1 << len(BITS)
DB.executescript('''
CREATE TABLE IF NOT EXISTS reach (
  page TEXT, day TEXT, visitor BLOB, source TEXT, medium TEXT, campaign TEXT,
  lang TEXT, views INTEGER, stages INTEGER, PRIMARY KEY(page,day,visitor)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS reach_docs (
  token TEXT, page TEXT, day TEXT, visitor BLOB, expires INTEGER, PRIMARY KEY(token,page)
) WITHOUT ROWID;
''')
DB.execute('INSERT OR IGNORE INTO meta VALUES (?,?)', ('unique_start', dt.datetime.now(TZ).isoformat()))
DB.commit()
START = DB.execute("SELECT value FROM meta WHERE key='unique_start'").fetchone()[0]
DB.execute('INSERT OR IGNORE INTO meta VALUES (?,?)', ('anatomias_start', dt.datetime.now(TZ).isoformat()))
DB.commit()
ANATOMIAS_START = DB.execute("SELECT value FROM meta WHERE key='anatomias_start'").fetchone()[0]


def start_for(page):
    return ANATOMIAS_START if page == 'anatomias' else START


def trim_visits(now):
    DB.execute('DELETE FROM reach_docs WHERE expires <= ?', (int(now.timestamp()),))
    # Two consecutive 28-day periods ending before yesterday, plus yesterday and today.
    DB.execute('DELETE FROM reach WHERE day < ?', ((now.date() - dt.timedelta(days=57)).isoformat(),))


def visit(day, now, body, page, event, token, source, medium, campaign):
    if page not in APPS:
        return
    if event == 'view':
        raw = body.get('visitor')
        if not raw:
            return  # Legacy views cannot supply unique visitors.
        code = hashlib.blake2b((page + ':' + raw).encode(), digest_size=16).digest()
        # Do not associate a small e-mail test cell to a stored browser digest.
        if page == 'anatomias' and campaign.startswith('ovnis-anatomias-mail-'):
            campaign = 'ovnis-anatomias-mail'
        DB.execute('INSERT INTO reach VALUES (?,?,?,?,?,?,?,1,0) ON CONFLICT DO UPDATE SET views=views+1',
                   (page, day, code, source, medium if medium in MEDIA else 'unknown',
                    campaign, body.get('lang', 'unknown')))
        DB.execute('INSERT INTO reach_docs VALUES (?,?,?,?,?)', (token, page, day, code, now + 86400))
    elif event in BITS:
        flags = BITS[event]
        if event == 'store_click':
            for stage in body.get('after', []):
                flags |= BITS['play_after_' + stage] | BITS[stage]
        DB.execute('''UPDATE reach SET stages=stages|? WHERE page=? AND (day,visitor) IN
                      (SELECT day,visitor FROM reach_docs WHERE token=? AND page=? AND expires>?)''',
                   (flags, page, token, page, now))


def period(start, end, page):
    first = start_for(page)[:10]
    return {'from': start.isoformat(), 'through': end.isoformat(),
            'measured_from': max(start.isoformat(), first), 'full_coverage': start.isoformat() > first}


def funnel(page, dates):
    # First measured entrance in this window. One contribution per browser,
    # even when it came through multiple campaigns, days, languages or tabs.
    if dates['through'] < start_for(page)[:10]:
        return None
    data = DB.execute('''SELECT visitor,source,medium,campaign,lang,views,stages
        FROM reach WHERE page=? AND day BETWEEN ? AND ? ORDER BY day''',
                      (page, dates['from'], dates['through']))
    people = {}
    for who, src, med, campaign, lang, hits, flags in data:
        entry = people.setdefault(who, [(src, med, campaign, lang), 0, 0, 0])
        entry[1] += hits
        entry[2] |= flags
        entry[3] += 1
    def blank():
        return dict.fromkeys(('unique_visitors','eligible_views','multi_day_visitors',*BITS), 0)
    def rate(d):
        d['play_visitors'] = d.pop('store_click')
        d['play_rate_pct'] = round(100 * d['play_visitors'] / d['unique_visitors'], 2) if d['unique_visitors'] else None
        return d
    all_visits, groups = blank(), collections.defaultdict(blank)
    for channel, hits, flags, days in people.values():
        for out in (all_visits, groups[channel]):
            out['unique_visitors'] += 1
            out['eligible_views'] += hits
            out['multi_day_visitors'] += int(days > 1)
            for name, mask in BITS.items():
                out[name] += int(bool(flags & mask))
    return {**dates, **rate(all_visits), 'by_entry': [
        dict(source=k[0], medium=k[1], campaign=k[2], lang=k[3], **rate(v)) for k,v in sorted(groups.items())]}


def public_count(page, today):
    first = max(start_for(page)[:10], (today - dt.timedelta(days=27)).isoformat())
    count, current = DB.execute('''SELECT COUNT(DISTINCT visitor),
        COUNT(CASE WHEN day=? THEN 1 END) FROM reach WHERE page=? AND day BETWEEN ? AND ?''',
                                (today.isoformat(), page, first, today.isoformat())).fetchone()
    return dict(unique_visitors=count, today=current, days=28, unique_from=first,
                through=today.isoformat(), unique_since=start_for(page)[:10])


def business(now, windows):
    summary = {'updated_at': now.isoformat(), 'unique_start': START, 'anatomias_start': ANATOMIAS_START, 'days': {}, 'closed': {}}
    for size in (1, 7, 28):
        delta = dt.timedelta(days=size)
        for group, lag in (('days', 0), ('closed', 2)):
            end = now.date() - dt.timedelta(days=lag)
            begin = end - delta + dt.timedelta(days=1)
            stats = summary[group][str(size)] = {}
            for page, package in APPS.items():
                current = period(begin, end, page)
                previous = period(begin - delta, end - delta, page)
                row = funnel(page, current)
                old = funnel(page, previous)
                stats[page] = dict(app=package, current=row, previous=old)
                if not lag and row is not None:
                    item = windows[str(size)]['pages'][page]
                    for name in ('unique_visitors', 'eligible_views', 'play_visitors', 'play_rate_pct'):
                        item[name] = row[name]
                    item['unique_from'] = row['measured_from']
                    item['previous_unique_visitors'] = old['unique_visitors'] if old else None
    return summary


def business_text(summary):
    lines = ['','## Business · Game OverTime et Anatomias', '',
             'Navigateurs distincts par édition. Game OverTime depuis le ' + START[:10] + ', Anatomias depuis le ' + ANATOMIAS_START[:10] + '.',
             'Taux = visiteurs ayant cliqué vers Google Play / visiteurs uniques mesurés.',
             'Une même personne sur plusieurs appareils peut être comptée plusieurs fois.',
             'Ne pas sommer les journées, les éditions ou les étapes. Aucun achat déduit.', '',
             '| Édition | Jours | Depuis | Uniques | Vues associées | 10 s | Vidéo | Jeu | Quiz | Vers Play | Taux |',
             '|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|']
    for size, pages in summary['days'].items():
        for page, values in pages.items():
            r = values['current']
            if r is None:
                continue
            fields = ('measured_from','unique_visitors','eligible_views','engaged_10s','video_open',
                      'game_start','quiz_start' if page == 'anatomias' else 'retro_start','play_visitors')
            cells = [page, size, *(str(r[k]) for k in fields),
                     str(r['play_rate_pct']) + ' %' if r['play_rate_pct'] is not None else '—']
            lines.append('| ' + ' | '.join(cells) + ' |')
    lines.extend(['', 'Dans latest.json, lire business.days pour le suivi provisoire et business.closed pour les périodes terminées à J−2.',
                  'Comparer uniquement deux fenêtres couvertes. by_entry regroupe par première entrée, langue, source, support et campagne.',
                  'play_after_* indique une étape avant un clic Play sur la même page. Les parcours peuvent se recouper.'])
    return lines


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
    with LOCK:
        report = business(now, windows)
    result = {
        "business": report,
        'schema': 2, 'updated_at': now.isoformat(), 'timezone': 'Europe/Paris',
        'since': META['since'], 'split_since': META['split_since'],
        'definitions': {
            'views': 'Measured document loads. Refreshes count. Not unique visitors.',
            'engaged_10s': 'At least 10 seconds visible.',
            'scroll': 'One event per threshold on pages over 1.2 screens.',
            'retention': '395 days for aggregates. Lifetime views. Document tokens expire after 24 hours.',
            'privacy': 'Separate first-party browser keys for each Game OverTime storefront and Anatomias, 90 days fixed. Site-specific digests and day-level flags for up to 58 calendar days. No scores, emails, IPs or cross-site IDs. DNT, GPC and opt-out respected.',
            'unique_visitors': 'Distinct measured browsers per edition and window, FR/EN combined. Never sum periods or sites.',
            'play_rate_pct': '100 x distinct visitors clicking through to Play / distinct measured visitors, null if empty. No purchases inferred.',
            'business': 'Arrival day in Paris. First measured source/medium/campaign/language in the period. Days include today. Closed ends D-2, allowing 24 hours for actions. Only compare full_coverage periods. Missing periods are null.',
            'play_after': 'Visitors who took this step before clicking Play in the same document. Steps overlap.',
            'quality': 'Approximate. Affected by robots and blockers.',
            'medium': 'Explicit categories only. No raw click IDs. Unclassified history stays unknown.',
            'google_play_click': 'Documents with a store click. Older clients also included test links.',
            'store_click': 'All listing clicks, including quiz_store_click. No installs or sales inferred.',
            'test_click': 'Google Play test links only.',
            'email_prepare': 'Test email link clicked, not dialog opens, copies or confirmed sends.',
            'contact_click': 'Other email links.',
            'quiz_start': 'First answer of an Anatomias quiz round. No answer value collected.',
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
    lines.extend(business_text(report))
    atomic(REPORT / 'latest.md', '\n'.join(lines) + '\n')
    return result


def maintenance():
    last_backup = None
    while True:
        try:
            now = dt.datetime.now(TZ)
            with LOCK:
                trim_visits(now)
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
            return self.respond(200, {'ok': True, 'schema': 2, 'unique_days': 28,
                                     'report_ready': (REPORT / 'latest.json').is_file() and (REPORT / 'latest.md').is_file()})
        if path.startswith('/counter/') and path[9:] in PAGES:
            with LOCK:
                row = DB.execute('SELECT views FROM totals WHERE page=?', (path[9:],)).fetchone()
                extra = public_count(path[9:], dt.datetime.now(TZ).date()) if path[9:] in APPS else {}
            return self.respond(200, {'views': row[0] if row else 0, 'since': META['split_since' if path[9:] == 'anatomias' else 'since'], **extra})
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
            if event in ARCADE and page not in GAMES:
                return self.respond(400)
            if 'visitor' in body and (page not in APPS or event != 'view' or not isinstance(body['visitor'], str)
                    or not re.fullmatch(r'[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}', body['visitor'])):
                return self.respond(400)
            if 'lang' in body and (event != 'view' or body['lang'] not in ('fr', 'en')):
                return self.respond(400)
            via = ('engaged_10s', 'video_open', 'video_complete', *QUIZ_VIA) if page == 'anatomias' else VIA
            if 'after' in body and (event not in ('store_click', 'quiz_store_click') or page not in APPS or not isinstance(body['after'],list)
                    or len(body['after']) > len(via) or any(k not in via for k in body['after'])):
                return self.respond(400)
            seq = body.get('seq')
            if seq is not None and (event not in REPEAT or type(seq) is not int or not 1 <= seq <= 100000):
                return self.respond(400)
            if (event.startswith('quiz_') and page != 'anatomias') or (event in ('email_prepare', 'alert_registered') and page != 'sega'):
                return self.respond(400)
            if event.startswith('cta_') and not (page in GAMES and event in PLACES):
                return self.respond(400)  # Anatomias passes placement within its click.
            if event == 'video_complete' and page not in APPS:
                return self.respond(400)
            if 'placement' in body and (page != 'anatomias' or event not in ('store_click','quiz_store_click')
                    or not isinstance(body['placement'],str) or 'cta_' + body['placement'] not in ANATOMIAS_PLACES):
                return self.respond(400)
            if source not in SOURCES:
                source = 'other'
            if not isinstance(campaign, str) or not re.fullmatch(r'ovnis-[a-z0-9-]{1,40}', campaign):
                campaign = ''
        except (ValueError, KeyError, TypeError):
            return self.respond(400)
        now = int(time.time())
        with LOCK, DB:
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
            if 'placement' in body:
                events.append('cta_' + body['placement'])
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
                if item == event or item == 'store_click':
                    visit(day, now, body, page, item, token, source, medium, campaign)
                if item == 'view':
                    DB.execute('INSERT INTO totals VALUES (?,1) ON CONFLICT(page) DO UPDATE SET views=views+1', (page,))
            DB.commit()
        self.respond(204)


if __name__ == '__main__':
    snapshot()
    threading.Thread(target=maintenance, daemon=True).start()
    print('metrics_ready', flush=True)
    ThreadingHTTPServer(('0.0.0.0', 8080), Handler).serve_forever()
