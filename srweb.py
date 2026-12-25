"""Read public metadata from SR's Senaste nytt, grouped by article ID."""
import json, re, sys, urllib.request
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

zone = ZoneInfo("Europe/Stockholm")
now = datetime.now(zone)
url = 'https://www.sverigesradio.se/nyheter/senaste-nytt'
path = Path('srweb.json')
cut = str(now.date()-timedelta(days=31))

def extract(html):
    stream = ''.join(json.loads(m) for m in re.findall(
        r'self.__next_f.push\(\[1,(".*?")\]\)', html))
    found = {}
    for hit in re.finditer('"initialData":',stream):
        blocks,_ = json.JSONDecoder().raw_decode(stream[hit.end():])
        if not isinstance(blocks,list):
            continue
        for block in blocks:
            for x in block.get('items',[]):
                desk = x.get('channelName') or x.get('programName')
                if not desk or not x.get('publishUtc') or not x.get('title') or not x.get('slug'):
                    continue
                stamp = datetime.fromisoformat(x['publishUtc'].replace('Z','+00:00')).astimezone(zone)
                key = str(int(x['id']))
                row = found.setdefault(key,[str(stamp.date()),stamp.strftime('%H:%M'),x['title'],x['slug'],[]])
                if desk not in row[4]:
                    row[4].append(desk)
    if not found:
        raise ValueError('SR-listan saknar läsbara artiklar')
    return found

if __name__=='__main__':
    data = json.loads(path.read_text()) if path.exists() else {'items':{}}
    html = Path(sys.argv[1]).read_text() if len(sys.argv)>1 else urllib.request.urlopen(url,timeout=40).read().decode()
    batch = extract(html)
    for key,row in batch.items():
        old = data['items'].get(key)
        if old:
            row[4] = sorted(set(old[4]+row[4]))
        data['items'][key] = row
    data['updated'] = now.strftime('%Y-%m-%d %H:%M')
    data['items'] = {k:v for k,v in data['items'].items() if v[0]>=cut}
    path.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
    print(len(batch),'artiklar från',len({n for v in batch.values() for n in v[4]}),'redaktioner')
