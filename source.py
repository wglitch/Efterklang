"""Public SR sources only."""
import json, time, urllib.request
from urllib.parse import urlparse

def fetch(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url,timeout=60) as response:
                data=response.read()
                if not data or len(data)!=int(response.headers.get('Content-Length',len(data))):
                    raise OSError("Ofullständig hämtning")
                return data
        except OSError as exc:
            if attempt==2 or getattr(exc,'code',0)==404:
                raise
            time.sleep(2**attempt)

def audio(url,key=None):
    def download(link):
        parsed=urlparse(link)
        if parsed.scheme!='https' or not (parsed.hostname or '').endswith('.sr.se'):
            raise ValueError('Okänd ljudkälla')
        return fetch(link)
    try:
        return download(url)
    except OSError:
        if not key:
            raise
        ep=json.loads(fetch(f'https://api.sr.se/api/v2/episodes/get?id={int(key)}&format=json'))['episode']
        if int(ep['id'])!=int(key):
            raise ValueError('Fel avsnitt')
        return download(ep['downloadpodfile']['url'])
