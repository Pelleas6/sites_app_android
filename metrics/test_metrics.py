import importlib.util
import json
import os
import pathlib
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
import uuid


class MetricsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        os.environ['METRICS_DATA'] = cls.temp.name + '/data'
        os.environ['METRICS_REPORT'] = cls.temp.name + '/reports'
        spec = importlib.util.spec_from_file_location('metrics_server', pathlib.Path(__file__).with_name('server.py'))
        cls.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.module)
        cls.server = cls.module.ThreadingHTTPServer(('127.0.0.1', 0), cls.module.Handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.module.DB.close()
        cls.temp.cleanup()

    def request(self, body=None, path='/collect', headers=None):
        request = urllib.request.Request('http://127.0.0.1:' + str(self.server.server_port) + path,
            data=json.dumps(body).encode() if body is not None else None,
            headers={'Origin': self.module.ORIGIN, 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'text/plain', **(headers or {})})
        try:
            with urllib.request.urlopen(request, timeout=3) as response:
                return response.status, response.read()
        except urllib.error.HTTPError as error:
            return error.code, error.read()

    def test_collection_privacy_and_deduplication(self):
        body = {'page': 'nintendo', 'event': 'view', 'token': str(uuid.uuid4()), 'source': 'instagram', 'campaign': 'ovnis-test'}
        for headers in ({'DNT': '1'}, {'Sec-GPC': '1'}, {'User-Agent': 'Googlebot'}):
            self.assertEqual(self.request(body, headers=headers)[0], 204)
        self.assertEqual(json.loads(self.request(path='/counter/nintendo')[1])['views'], 0)
        self.assertEqual(self.request(body, headers={'Origin': 'https://other.invalid'})[0], 403)
        self.assertEqual(self.request({**body, 'event': 'google_play_click'})[0], 409)
        for _ in range(2):
            self.assertEqual(self.request(body)[0], 204)
            self.assertEqual(self.request({**body, 'event': 'google_play_click'})[0], 204)
        self.assertEqual(json.loads(self.request(path='/counter/nintendo')[1])['views'], 1)
        self.assertEqual(json.loads(self.request(path='/counter/sega')[1])['views'], 0)
        report = self.module.snapshot()
        self.assertEqual(report['windows']['7']['pages']['nintendo']['google_play_ctr_percent'], 100)
        self.assertEqual(report['windows']['7']['pages']['nintendo']['google_play_click'], 1)
        self.assertTrue(pathlib.Path(self.temp.name + '/reports/latest.json').exists())
        self.assertEqual(self.request(path='/latest.json')[0], 404)

    def test_medium_preserves_history_and_counts_each_event_once(self):
        campaign = 'ovnis-medium-test'
        base = {'page': 'sega', 'event': 'view', 'source': 'youtube', 'campaign': campaign}
        for medium in (None, 'organic', 'paid', 'unexpected'):
            body = {**base, 'token': str(uuid.uuid4())}
            if medium is not None:
                body['medium'] = medium
            for event in ('view', 'view', 'google_play_click', 'google_play_click'):
                self.assertEqual(self.request({**body, 'event': event})[0], 204)
        snapshot = self.module.snapshot()
        for event in ('view', 'google_play_click'):
            rows = [r for r in snapshot['daily'] if r['campaign'] == campaign and r['event'] == event]
            self.assertEqual({r['medium']: r['count'] for r in rows}, {'unknown': 2, 'organic': 1, 'paid': 1})
            self.assertEqual(snapshot['windows']['7']['pages']['sega'][event], 4)

    def test_quiz_rounds_clicks_and_replays(self):
        body = {'page': 'anatomias', 'token': str(uuid.uuid4()), 'medium': 'share',
                'source': 'android', 'campaign': 'ovnis-anatomias-defi-partage'}
        self.assertEqual(self.request({**body, 'event': 'view'})[0], 204)
        for seq, event in enumerate(['quiz_result', 'quiz_store_click', 'store_click',
                                     'quiz_result', 'quiz_store_click'], 1):
            # Two identical requests for the same interaction must count only once.
            for _ in range(2):
                self.assertEqual(self.request({**body, 'event': event, 'seq': seq})[0], 204)
        report = self.module.snapshot()
        stats = report['windows']['7']['pages']['anatomias']
        self.assertEqual(stats['view'], 1)
        self.assertEqual(stats['quiz_result'], 2)
        self.assertEqual(stats['quiz_store_click'], 2)
        self.assertEqual(stats['store_click'], 3)
        self.assertEqual(stats['google_play_click'], 1)
        self.assertEqual(stats['google_play_ctr_percent'], 100)
        self.assertEqual({row['medium'] for row in report['daily'] if row['page'] == 'anatomias'}, {'share'})
        counter = json.loads(self.request(path='/counter/anatomias')[1])
        self.assertEqual((counter['views'], counter['since'], counter['unique_visitors']),
                         (1, report['split_since'], 0))
        self.assertEqual(json.loads(self.request(path='/health')[1]), {'ok': True, 'schema': 2, 'unique_days': 28, 'report_ready': True})

    def test_separate_test_access_and_email_without_inventing_store_clicks(self):
        body = {'page': 'sega', 'token': str(uuid.uuid4()), 'medium': 'qr',
                'source': 'ovnis-site', 'campaign': 'ovnis-s-qr'}
        self.assertEqual(self.request({**body, 'event': 'view'})[0], 204)
        for seq, event in enumerate(['test_click', 'email_prepare', 'test_click', 'contact_click'], 1):
            self.assertEqual(self.request({**body, 'event': event, 'seq': seq})[0], 204)
        rows = [r for r in self.module.snapshot()['daily'] if r['campaign'] == body['campaign']]
        self.assertEqual({r['medium'] for r in rows}, {'qr'})
        self.assertEqual({r['event']: r['count'] for r in rows},
                         {'view': 1, 'test_click': 2, 'email_prepare': 1, 'contact_click': 1})

    def test_sequence_and_page_are_checked(self):
        body = {'page': 'nintendo', 'token': str(uuid.uuid4()), 'event': 'store_click'}
        for value in (0, -1, 100001, True, 1.5, 'abc'):
            self.assertEqual(self.request({**body, 'seq': value})[0], 400)
        for event in ('quiz_result', 'quiz_store_click', 'email_prepare', 'view'):
            self.assertEqual(self.request({**body, 'seq': 1, 'event': event})[0], 400)

    def test_web_conversions(self):
        for page in ('nintendo', 'sega'):
            data = {'page': page, 'token': str(uuid.uuid4()), 'campaign': 'ovnis-test-' + page}
            self.assertEqual(self.request({**data, 'event': 'view'})[0], 204)
            expected = {'view': 1, 'video_complete': 1, 'cta_demo': 1, 'cta_mobile': 1}
            if page == 'sega':
                expected['alert_registered'] = 1
            else:
                self.assertEqual(self.request({**data, 'event': 'alert_registered'})[0], 400)
            for i, event in enumerate(list(expected)[1:], 1):
                for _ in range(2):
                    self.assertEqual(self.request({**data, 'event': event, 'seq': i})[0], 204)
            self.assertEqual(self.request({**data, 'event': 'cta_random'})[0], 400)
            stats = self.module.snapshot()['daily']
            self.assertEqual({row['event']: row['count'] for row in stats if row['campaign'] == data['campaign']}, expected)

    def test_rejects_bad_payloads(self):
        body = {'page': 'sega', 'event': 'view', 'token': str(uuid.uuid4())}
        for invalid in ({**body, 'page': 'unknown'}, {**body, 'event': 'purchase'}, {**body, 'token': 'bad'}, ['list'], {'x': 'y'}):
            self.assertEqual(self.request(invalid)[0], 400)
        self.assertEqual(self.request({'padding': 'x' * 1100})[0], 413)

    def test_unique_browser_path_and_legacy_views(self):
        m = self.module
        visitor = str(uuid.uuid4())
        def send(page, visitor, lang, medium, headers=None):
            data = dict(page=page, token=str(uuid.uuid4()))
            status, _ = self.request(dict(**data, event='view', visitor=visitor, lang=lang,
                                          source='youtube', campaign='ovnis-ouverture', medium=medium), headers=headers)
            self.assertEqual(status, 204)
            return data
        for headers in [{'DNT':'1'}, {'Sec-GPC':'1'}, {'User-Agent':'Googlebot'}]:
            send('sega', visitor, 'fr', 'organic', headers)
        self.assertEqual(json.loads(self.request(path='/counter/sega')[1])['unique_visitors'], 0)
        first = send('nintendo', visitor, 'fr', 'organic')
        again = send('nintendo', visitor, 'en', 'paid')
        send('sega', visitor, 'fr', 'organic')
        send('nintendo', str(uuid.uuid4()), 'en', 'paid')
        for action in ('engaged_10s', 'game_start', 'game_result', 'retro_start', 'video_open'):
            self.assertEqual(self.request(dict(**again, event=action))[0], 204)
        for data in (first, again):
            for seq in (1, 1, 2):
                self.assertEqual(self.request(dict(**data, event='store_click', seq=seq,
                     after=['game_start','retro_start'] if data == again else []))[0], 204)
        counter = json.loads(self.request(path='/counter/nintendo')[1])
        self.assertEqual((counter['unique_visitors'],counter['today'],counter['days']),(2,2,28))
        self.assertGreater(counter['views'], 2)
        self.assertEqual(json.loads(self.request(path='/counter/sega')[1])['unique_visitors'],1)
        self.assertEqual(m.DB.execute('SELECT COUNT(DISTINCT visitor) FROM reach').fetchone()[0],3)
        report = m.snapshot()
        self.assertNotIn(visitor, json.dumps(report))
        self.assertNotIn(first['token'], json.dumps(report))
        for size in ('1','7','28'):
            values = report['business']['days'][size]['nintendo']
            a = values['current']
            self.assertEqual((a['unique_visitors'],a['eligible_views'],a['play_visitors'],a['play_rate_pct']),(2,3,1,50))
            self.assertEqual((a['play_after_game_start'],a['play_after_retro_start'],a['play_after_video_open']),(1,1,0))
            self.assertEqual(sum(r['unique_visitors'] for r in a['by_entry']),2)
            self.assertEqual({(r['lang'],r['medium']): r['play_visitors'] for r in a['by_entry']},
                             {('fr','organic'):1,('en','paid'):0})
            self.assertEqual(report['windows'][size]['pages']['nintendo']['unique_visitors'],2)
            self.assertIsNone(values['previous'])
            self.assertFalse(a['full_coverage'])
        self.assertEqual(report['windows']['7']['pages']['anatomias']['unique_visitors'], 0)
        self.assertNotIn('unique_visitors', json.loads(self.request(path='/counter/sega-credits')[1]))
        self.assertIn('Business', (m.REPORT/'latest.md').read_text())

    def test_windows_Paris_dates_and_deletion(self):
        m = self.module
        # Called after the live-HTTP assertions. Test history in a savepoint.
        now = m.dt.datetime.now(m.TZ)
        today = now.date()
        saved = m.START
        m.DB.execute('SAVEPOINT roll')
        try:
            m.START = (now - m.dt.timedelta(days=80)).isoformat()
            m.DB.execute('DELETE FROM reach')
            for offset, who in [(0,'one'), (1,'one'), (6,'two'), (7,'three'), (27,'two'), (28,'four'), (57,'four'), (58,'old')]:
                day = (today - m.dt.timedelta(days=offset)).isoformat()
                m.DB.execute('INSERT INTO reach VALUES (?,?,?,?,?,?,?,?,?)',
                             ('sega',day,who,'direct','unknown','','en',1,0))
            windows = {str(size):{'pages':{'nintendo':{},'sega':{},'anatomias':{}}} for size in (1,7,28)}
            report = m.business(now,windows)
            self.assertEqual([report['days'][s]['sega']['current']['unique_visitors'] for s in ('1','7','28')], [1,2,3])
            self.assertEqual(report['days']['7']['sega']['current']['multi_day_visitors'],1)
            self.assertEqual(report['days']['28']['sega']['previous']['unique_visitors'],1)
            self.assertEqual(report['closed']['28']['sega']['previous']['unique_visitors'],1)
            self.assertIsNone(report['closed']['28']['nintendo']['current']['play_rate_pct'])
            self.assertEqual(m.public_count('sega', today)['unique_visitors'],3)
            m.trim_visits(now)
            self.assertEqual(m.DB.execute('SELECT MIN(day) FROM reach').fetchone()[0],
                             (today - m.dt.timedelta(days=57)).isoformat())
        finally:
            m.START = saved
            m.DB.execute('ROLLBACK TO roll')
            m.DB.execute('RELEASE roll')

    def test_invalid_new_fields(self):
        for bad in [dict(visitor='id'),dict(visitor=None),dict(visitor='example@example.com'),
                    dict(visitor=str(uuid.uuid4()), page='sega-credits'),dict(lang='other'),
                    dict(placement='menu'),dict(event='quiz_start'),dict(event='store_click', after=['quiz_start']),
                    dict(page='anatomias', event='store_click', after=['game_start']),
                    dict(page='anatomias', event='store_click', placement='private'),
                    dict(after=['game_start']),dict(event='game_result', page='anatomias'),
                    dict(event='store_click',after=['secret']),dict(event='store_click',after='video_open')]:
            data = dict(page='sega', event='view', token=str(uuid.uuid4()))
            self.assertEqual(self.request({**data,**bad})[0],400)


    def test_z_anatomias_distinct_quiz_and_placement(self):
        m = self.module
        self.assertEqual(m.BITS['store_click'], 1 << 7)
        self.assertEqual(m.BITS['play_after_engaged_10s'], 1 << 14)
        visitor = str(uuid.uuid4())
        tag = 'ovnis-anatomias-mail-p01-c-a-midi'
        body = dict(page='anatomias', token=str(uuid.uuid4()), campaign=tag, source='email', medium='email')
        for _ in range(2):
            self.assertEqual(self.request({**body,'event':'view','visitor':visitor})[0],204)
            self.assertEqual(self.request({**body,'event':'quiz_start','seq':1})[0],204)
            self.assertEqual(self.request({**body,'event':'quiz_result','seq':2})[0],204)
            self.assertEqual(self.request({**body,'event':'quiz_store_click','seq':3,'placement':'quiz-result',
                                           'after':['quiz_start','quiz_result']})[0],204)
        self.assertEqual(self.request({**body,'event':'view','token':str(uuid.uuid4()),'visitor':visitor})[0],204)
        report = m.snapshot()
        row = report['business']['days']['7']['anatomias']['current']
        self.assertEqual((row['unique_visitors'],row['eligible_views'],row['play_visitors']),(1,2,1))
        self.assertEqual((row['quiz_start'],row['quiz_result'],row['play_after_quiz_result']),(1,1,1))
        self.assertEqual(row['by_entry'][0]['campaign'],'ovnis-anatomias-mail')
        self.assertEqual(row['by_entry'][0]['medium'],'email')
        self.assertEqual(json.loads(self.request(path='/counter/anatomias')[1])['unique_visitors'],1)
        self.assertNotIn(visitor,json.dumps(report))
        self.assertNotIn(body['token'],json.dumps(report))
        detail = {r['event']: r['count'] for r in report['daily'] if r['campaign']==tag}
        self.assertEqual(detail,dict(view=2,quiz_start=1,quiz_result=1,quiz_store_click=1,
                                     store_click=1,google_play_click=1,**{'cta_quiz-result':1}))
        self.assertIsNone(report['business']['closed']['1']['anatomias']['current'])


if __name__ == '__main__':
    unittest.main()
