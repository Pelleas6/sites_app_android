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

    def test_rejects_bad_payloads(self):
        body = {'page': 'sega', 'event': 'view', 'token': str(uuid.uuid4())}
        for invalid in ({**body, 'page': 'unknown'}, {**body, 'event': 'purchase'}, {**body, 'token': 'bad'}, ['list'], {'x': 'y'}):
            self.assertEqual(self.request(invalid)[0], 400)
        self.assertEqual(self.request({'padding': 'x' * 1100})[0], 413)


if __name__ == '__main__':
    unittest.main()
