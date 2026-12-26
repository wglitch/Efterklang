"""Count episodes containing selected Swedish terms. Keep only encrypted timed transcripts."""
import json, re, subprocess, tempfile, urllib.request, shutil, os
from pathlib import Path
from urllib.parse import urlparse
import numpy as np
from faster_whisper import WhisperModel
from source import audio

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
def encrypt(record):
    folder=Path("encrypted")
    folder.mkdir(exist_ok=True)
    target=folder/(str(record["id"])+".cms")
    blob=subprocess.check_output(["openssl","cms","-encrypt","-binary","-aes-256-gcm","-outform","DER","archive.pem"],
        input=json.dumps(record,ensure_ascii=False).encode())
    target.write_bytes(blob)

def scan(url,key=None,duration=None,metadata=None):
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
        timed = [[round(s.start,2),round(s.end,2),s.text.strip()] for s in segments]
        parts = [s[2] for s in timed]
        text = " ".join(parts).lower()
        if len(text)<30:
            raise ValueError("Tom transkription")
        if metadata:
            encrypt(dict(metadata,id=key,duration=duration,segments=timed))
        return parts, [name for name,pattern in terms.items() if re.search(r"\b(?:"+pattern+r")\b",text)]

if __name__=="__main__":
    from collect import rows
    import time
    deadline=time.monotonic()+12000
    index=Path("archived.json")
    archived=json.loads(index.read_text()) if index.exists() else {}
    missing=sorted((r for r in rows if str(r[4]) not in archived),key=lambda r:r[0],reverse=True)
    def checkpoint():
        for dest,name,data in [(path,"mentions",stats),(storyfile,"stories",stories)]:
            tmp=dest.with_suffix(".tmp")
            tmp.write_text("const "+name+"="+json.dumps(data,ensure_ascii=False,sort_keys=True)+";\n")
            tmp.replace(dest)
    failures = 0
    for day,clock,feed,duration,key,url in missing:
        if time.monotonic()>deadline:
            print("Tidsbudget nådd, återupptar nästa körning")
            break
        try:
            _, stats[str(key)] = scan(url,key,duration,dict(date=day,time=clock,feed=feed))
            checkpoint()
            print(day,key,"klar",flush=True)
        except Exception as error:
            print(key,type(error).__name__,flush=True)
            failures += 1
    checkpoint()
    if failures:
        raise SystemExit(f"{failures} avsnitt saknas")
