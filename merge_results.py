"""Publish newly analysed IDs on top of current main, keeping editorial changes."""
import json
from pathlib import Path
import shutil
import sys

def combine(current,incoming):
    return {**incoming,**{k:v for k,v in current.items() if v or k not in incoming}}

def read(file):
    return json.loads(file.read_text().split('=',1)[1].strip().rstrip(';'))

def publish(dest):
    for name in ['stories','mentions']:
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
