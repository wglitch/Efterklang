"""Store only RSS headlines, links, publication times and explicit Ekot mentions."""
from datetime import datetime, timedelta
from email.utils import parsedate_to_datetime
from html import unescape
import json, os, re, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

feeds = {
    'Omni':'https://omni.se/rss.xml',
    'SVT':'https://www.svt.se/nyheter/rss.xml',
    'DN':'https://www.dn.se/rss/',
    'SvD':'https://www.svd.se/feed/articles.rss',
    'Aftonbladet':'https://rss.aftonbladet.se/rss2/small/pages/sections/senastenytt/',
    'Expressen':'https://feeds.expressen.se/nyheter/',
}
zone = ZoneInfo('Europe/Stockholm')
now = datetime.now(zone)
cutoff = str(now.date()-timedelta(days=31))
path = Path('media.json')
archive = json.loads(path.read_text()) if path.exists() else {}
failed = []
for name, url in feeds.items():
    record = archive.setdefault(name, {'items':[], 'updated':''})
    items = {r[3]:r for r in record['items'] if r[0]>=cutoff}
    record['ok'] = False
    try:
        folder = os.getenv('FEED_DIR')
        if folder:
            xml = (Path(folder)/('feed-'+name)).read_bytes()
        else:
            with urllib.request.urlopen(url,timeout=25) as response:
                xml = response.read(4000000)
        batch = {}
        for entry in ET.fromstring(xml).findall('.//item'):
            try:
                dt = parsedate_to_datetime(entry.findtext('pubDate','')).astimezone(zone)
                link = entry.findtext('link','').strip()
                parts = urlsplit(link)
                if parts.scheme!='https' or parts.hostname not in (name.lower()+'.se','www.'+name.lower()+'.se'):
                    continue
                title = ' '.join(unescape(entry.findtext('title','')).split())[:220]
                if not title or str(dt.date())<cutoff or dt>now:
                    continue
                snippet = re.sub('<[^>]*>',' ',unescape(entry.findtext('description','')))
                cites = bool(re.search(r'\bEkot(?:s)?\b',title+' '+snippet,re.I))
                row = [str(dt.date()),dt.strftime('%H:%M'),title,link,cites]
                batch[link] = min(row,items.get(link,row),batch.get(link,row))
            except (TypeError,ValueError,OverflowError):
                continue
        if not batch:
            raise ValueError('tomt flöde')
        items.update(batch)
        record.update(ok=True,updated=now.strftime('%Y-%m-%d %H:%M'))
    except Exception as exc:
        failed.append(name)
        print(name,type(exc).__name__)
    record['items'] = sorted(items.values())
    print(name,len(items))
path.write_text(json.dumps(archive,ensure_ascii=False,indent=1)+'\n')
if failed:
    raise SystemExit('Saknade flöden: '+', '.join(failed))
