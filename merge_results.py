"""Publish newly analysed IDs on top of current main, keeping editorial changes."""
import json
from pathlib import Path
import shutil
import sys
import os

def combine(current,incoming):
    return {**incoming,**{k:v for k,v in current.items() if v or k not in incoming}}

def read(file):
    return json.loads(file.read_text().split('=',1)[1].strip().rstrip(';'))

def publish(dest):
    if os.getenv("ARCHIVE_ID"):
        index=dest/"archived.json"
        archived=json.loads(index.read_text()) if index.exists() else {}
        for file in Path("encrypted").glob("*.cms"):
            archived[file.stem]=os.environ["ARCHIVE_ID"]
        active={str(r[4]) for r in read(Path("data.js"))}
        index.write_text(json.dumps({k:v for k,v in archived.items() if k in active},sort_keys=True,indent=1)+"\n")
    for name in ['mentions']:
        local=Path(name+'.js')
        target=dest/local
        old=read(target)
        data=combine(old,read(local))
        if data!=old:
            target.write_text('const '+name+'='+json.dumps(data,ensure_ascii=False,sort_keys=True)+';\n')
    local=Path('data.js')
    if max(read(local))>=max(read(dest/local)):
        shutil.copyfile(local,dest/local)

if __name__=='__main__':
    publish(Path(sys.argv[1]))
