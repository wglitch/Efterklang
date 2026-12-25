"""Count episodes containing selected Swedish terms. Never save speech."""
import json, re, subprocess, tempfile, urllib.request, shutil, os
from pathlib import Path
from urllib.parse import urlparse
import numpy as np
from faster_whisper import WhisperModel
from source import audio
from rubriker import headlines, similar
storyfile = Path("stories.js")
stories = json.loads(storyfile.read_text().split("=",1)[1].strip().rstrip(";"))

terms = {
 "Ukraina":r"ukraina|ukrainsk\w*",
 "Ryssland":r"ryssland|ryska|ryskt|rysk",
 "EU":r"eu|europeiska unionen",
 "Vård":r"sjukvård\w*|sjukhus\w*|vårdcentral\w*",
 "Skola":r"skola|skolan|skolor\w*|elever\w*|lärare\w*",
 "Polis":r"polis|polisen|poliser\w*",
 "Ekonomi":r"inflation\w*|räntan|riksbanken|arbetslös\w*",
 "Klimat":r"klimat\w*|utsläpp\w*",
}
path = Path("mentions.js")
stats = json.loads(path.read_text().split("=",1)[1].strip().rstrip(";"))
model = None
def scan(url,key=None,duration=None):
    global model
    if not url.startswith("https://") or not urlparse(url).hostname.endswith(".sr.se"):
        raise ValueError("Okänd ljudkälla")
    if model is None:
        model = WhisperModel(os.getenv("MODEL","KBLab/kb-whisper-small"),device="cpu",compute_type="int8",cpu_threads=3)
    with tempfile.TemporaryDirectory() as folder:
        source = Path(folder)/"audio.mp3"
        source.write_bytes(audio(url,key))
        raw = subprocess.check_output(["ffmpeg","-v","error","-i",str(source),"-ar","16000","-ac","1","-f","f32le","-"])
        if duration and len(raw)/64000 < duration*.90:
            raise ValueError("Avklippt ljud")
        segments,_ = model.transcribe(np.frombuffer(raw,"f"),language="sv",beam_size=1,condition_on_previous_text=False,temperature=0)
        parts = [s.text.strip() for s in segments]
        text = " ".join(parts).lower()
        if len(text)<30:
            raise ValueError("Tom transkription")
        return parts, [name for name,pattern in terms.items() if re.search(r"\b(?:"+pattern+r")\b",text)]

if __name__=="__main__":
    from collect import rows
    import time
    deadline=time.monotonic()+12000
    missing = [r for r in rows if not stories.get(str(r[4])) or str(r[4]) not in stats]
    # Interleave the most recent day and the backlog. Retry gaps on subsequent runs.
    latest = max(r[0] for r in rows)
    recent = [r for r in missing if r[0]==latest]
    older = [r for r in missing if r[0]!=latest]
    for group in (recent,older):
        group.sort(key=lambda r:str(r[4]) in stats)
    from itertools import zip_longest
    missing = [r for pair in zip_longest(recent,older) for r in pair if r]
    def checkpoint():
        for dest,name,data in [(path,"mentions",stats),(storyfile,"stories",stories)]:
            tmp=dest.with_suffix(".tmp")
            tmp.write_text("const "+name+"="+json.dumps(data,ensure_ascii=False,sort_keys=True)+";\n")
            tmp.replace(dest)
    failures = 0
    for day,_,_,duration,key,url in missing:
        if time.monotonic()>deadline:
            print("Tidsbudget nådd, återupptar nästa körning")
            break
        try:
            parts, stats[str(key)] = scan(url,key,duration)
            if not stories.get(str(key)):
                earlier = [t for r in rows if r[0]==day for t in stories.get(str(r[4]),[])]
                titles = headlines(parts,earlier,duration,special='/ekospecial/' in url)
                if not titles:
                    raise ValueError("Inga rubriker")
                stories[str(key)] = list(dict.fromkeys(
                    next((old for old in earlier if similar(old,t)),t) for t in titles
                ))
            checkpoint()
            print(day,key,"klar",flush=True)
        except Exception as error:
            print(key,type(error).__name__,str(error)[:120],flush=True)
            failures += 1
    checkpoint()
    if failures:
        raise SystemExit(f"{failures} avsnitt saknas")
