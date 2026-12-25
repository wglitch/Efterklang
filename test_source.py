import json
import unittest
from unittest.mock import patch, MagicMock

from source import audio, fetch

class Sources(unittest.TestCase):
    url='https://static-cdn.sr.se/test.mp3'

    @patch('source.fetch')
    def test_replaced_enclosure(self,get):
        replacement='https://static-cdn.sr.se/new.mp3'
        ep={'id':12,'downloadpodfile':{'url':replacement}}
        get.side_effect=[OSError(),json.dumps({'episode':ep}),b'audio']
        self.assertEqual(audio(self.url,12),b'audio')
        get.assert_called_with(replacement)

    @patch('source.fetch')
    def test_wrong_episode(self,get):
        get.side_effect=[OSError(),b'{"episode":{"id":13}}']
        with self.assertRaisesRegex(ValueError,'Fel avsnitt'):
            audio(self.url,12)

    @patch('source.time.sleep')
    @patch('source.urllib.request.urlopen')
    def test_truncated(self,get,sleep):
        stream=MagicMock()
        stream.headers={'Content-Length':'4'}
        stream.read.side_effect=[b'a',b'full']
        get.return_value.__enter__.return_value=stream
        self.assertEqual(fetch(self.url),b'full')
        sleep.assert_called_once()

    def test_keep_edits(self):
        from merge_results import combine
        self.assertEqual(combine({'1':['Redigerad'],'2':[]},{'1':['AI'],'2':['Ny'],'3':['Ny']}),
                         {'1':['Redigerad'],'2':['Ny'],'3':['Ny']})
