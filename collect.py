import datetime as dt, json, os, urllib.request, xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path
from zoneinfo import ZoneInfo

zone = ZoneInfo("Europe/Stockholm")
end = dt.datetime.now(zone).date()
start = end - dt.timedelta(days=30)
episodes = {}
for i, feed in enumerate(["ekot-senaste-nytt", "ekot-nyhetssandning"]):
    if os.getenv("RSS_DIR"):
        xml = (Path(os.environ["RSS_DIR"]) / (feed + ".xml")).read_bytes()
    else:
        xml = urllib.request.urlopen("https://public-api.sr.se/rss/" + feed, timeout=60).read()
    for item in ET.fromstring(xml).findall(".//item"):
        t = parsedate_to_datetime(item.findtext("pubDate")).astimezone(zone)
        if not start <= t.date() < end:
            continue
        length = 0
        for n in item.findtext("{*}duration").split(":"):
            length = length * 60 + int(n)
        key = int(item.findtext("guid").split("/")[-1])
        episodes[key] = [str(t.date()), t.strftime("%H:%M"), i, length, key, item.find("enclosure").get("url")]
rows = sorted(episodes.values())
for i in range(30):
    day = str(start + dt.timedelta(days=i))
    batch = [r for r in rows if r[0] == day]
    print(day,len(batch),sum(r[3] for r in batch)//60)
    if len(set(r[2] for r in batch)) != 2:
        raise ValueError("Saknar flöde " + day)
Path("data.js").write_text("const episodes="+json.dumps([r[:-1] for r in rows],separators=(',',':'))+";\n")
print(len(rows),sum(r[3] for r in rows)/3600)
