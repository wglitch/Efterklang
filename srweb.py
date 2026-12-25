"""Collect public Atom metadata by SR article ID. No audio or article bodies."""
import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo
from concurrent.futures import ThreadPoolExecutor

# Program IDs and labels from SR Senaste nytt
DESKS = {78: 'P4 Jämtland',
 83: 'Ekot',
 86: 'P4 Kalmar',
 87: 'P4 Sörmland',
 91: 'P4 Jönköping',
 93: 'P4 Värmland',
 94: 'P4 Gotland',
 95: 'P4 Sjuhärad',
 96: 'P4 Malmöhus',
 97: 'P4 Skaraborg',
 98: 'P4 Norrbotten',
 99: 'P4 Gävleborg',
 101: 'P4 Kristianstad',
 103: 'P4 Stockholm',
 104: 'P4 Göteborg',
 105: 'P4 Blekinge',
 106: 'P4 Kronoberg',
 109: 'P4 Västerbotten',
 110: 'P4 Västernorrland',
 112: 'P4 Västmanland',
 114: 'P4 Uppland',
 125: 'P4 Väst',
 128: 'P4 Halland',
 159: 'P4 Örebro',
 160: 'P4 Östergötland',
 161: 'P4 Dalarna',
 179: 'Radiosporten',
 183: 'Trafikredaktionen',
 478: 'Kulturnytt',
 5335: 'P3 Nyheter'}
zone = ZoneInfo('Europe/Stockholm')
now = datetime.now(zone)
cut = str(now.date()-timedelta(days=31))
path = Path('srweb.json')

def feed(program):
    url = f'https://api.sr.se/api/rss/program/{program}'
    with urllib.request.urlopen(url,timeout=20) as res:
        root = ET.fromstring(res.read())
    if not root.tag.endswith('feed'):
        raise ValueError('Inte Atom')
    rows = {}
    for item in root.findall('{*}entry'):
        key = item.findtext('{*}id','').split('/')[-1]
        title = item.findtext('{*}title','').strip()
        published = item.findtext('{*}published')
        if not (key.isdigit() and title and published):
            continue
        dt = datetime.fromisoformat(published.replace('Z','+00:00')).astimezone(zone)
        if str(dt.date())>=cut and dt<=now:
            rows[key] = [str(dt.date()),dt.strftime('%H:%M'),title,key,[DESKS[program]]]
    return rows

if __name__=='__main__':
    data = json.loads(path.read_text()) if path.exists() else {'items':{}}
    errors = []
    with ThreadPoolExecutor(4) as pool:
        for program,task in [(i,pool.submit(feed,i)) for i in DESKS]:
            try:
                batch=task.result()
                print(DESKS[program],len(batch))
            except Exception as exc:
                print(DESKS[program],str(exc))
                errors.append(DESKS[program])
                continue
            for key,row in batch.items():
                old=data['items'].get(key)
                if old:
                    row[3]=old[3]
                    row[4]=sorted(set(old[4]+row[4]))
                data['items'][key]=row
    if len(errors)==len(DESKS):
        raise SystemExit('Inga SR-flöden kunde läsas')
    data['missing']=errors
    data['updated']=now.strftime('%Y-%m-%d %H:%M')
    data['items']={k:v for k,v in data['items'].items() if v[0]>=cut}
    path.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
    if errors:
        print('::warning::Saknade flöden: '+', '.join(errors))
