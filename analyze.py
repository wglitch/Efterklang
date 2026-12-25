"""Count episodes containing selected Swedish terms. Never save speech."""
import json, re, subprocess, tempfile, urllib.request, shutil, os
from pathlib import Path
from urllib.parse import urlparse
import numpy as np
from faster_whisper import WhisperModel
from collect import rows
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
def scan(url):
    global model
    if not url.startswith("https://") or not urlparse(url).hostname.endswith(".sr.se"):
        raise ValueError("Okänd ljudkälla")
    if model is None:
        model = WhisperModel(os.getenv("MODEL","KBLab/kb-whisper-small"),device="cpu",compute_type="int8",cpu_threads=3)
    with tempfile.TemporaryDirectory() as folder:
        source = Path(folder)/"audio.mp3"
        with urllib.request.urlopen(url,timeout=60) as response, source.open("wb") as target:
            shutil.copyfileobj(response,target)
        raw = subprocess.check_output(["ffmpeg","-v","error","-i",str(source),"-ar","16000","-ac","1","-f","f32le","-"])
        segments,_ = model.transcribe(np.frombuffer(raw,"f"),language="sv",beam_size=1,condition_on_previous_text=False,temperature=0)
        parts = [s.text.strip() for s in segments]
        text = " ".join(parts).lower()
        if len(text)<30:
            raise ValueError("Tom transkription")
        return parts, [name for name,pattern in terms.items() if re.search(r"\b(?:"+pattern+r")\b",text)]

if __name__=="__main__":
    missing = [r for r in rows if not stories.get(str(r[4])) or str(r[4]) not in stats]
    days = sorted(set(r[0] for r in missing))
    chosen = set(days[:1]+days[-1:])
    failures = 0
    for day,_,_,duration,key,url in missing:
        if day not in chosen:
            continue
        try:
            parts, stats[str(key)] = scan(url)
            if not stories.get(str(key)):
                earlier = [t for r in rows if r[0]==day for t in stories.get(str(r[4]),[])]
                titles = headlines(parts,earlier,duration,special='/ekospecial/' in url)
                if not titles:
                    raise ValueError("Inga rubriker")
                stories[str(key)] = list(dict.fromkeys(
                    next((old for old in earlier if similar(old,t)),t) for t in titles
                ))
            print(day,key,"klar",flush=True)
        except Exception as error:
            print(key,type(error).__name__,flush=True)
            failures += 1
    path.write_text("const mentions="+json.dumps(stats,ensure_ascii=False,sort_keys=True)+";\n")
    storyfile.write_text("const stories="+json.dumps(stories,ensure_ascii=False,sort_keys=True)+";\n")
    if failures:
        raise SystemExit(f"{failures} avsnitt saknas")
