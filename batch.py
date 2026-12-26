"""Read selected dates from encrypted Actions artifacts into a local private folder."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('start')
    parser.add_argument('end')
    parser.add_argument('key',type=Path)
    parser.add_argument('dest',type=Path)
    args=parser.parse_args()
    if args.dest.resolve().is_relative_to(Path(__file__).resolve().parent):
        parser.error('Välj en privat katalog utanför repot')
    index=json.loads(Path('archived.json').read_text())
    rows=json.loads(Path('data.js').read_text().split('=',1)[1].strip().rstrip(';'))
    selected=[(d,str(i)) for d,_,_,_,i in rows if args.start<=d<=args.end]
    if not selected:
        parser.error('Inga avsnitt i intervallet')
    args.dest.mkdir(mode=0o700,parents=True,exist_ok=False)
    with tempfile.TemporaryDirectory() as temp:
        for day,key in selected:
            if key not in index:
                print(day,key,'saknas')
                continue
            artifact=index[key]
            if not artifact.isdigit() or not key.isdigit():
                raise ValueError('Ogiltigt ID')
            folder=Path(temp)/artifact
            if not folder.exists():
                folder.mkdir()
                subprocess.run(['gh','api','repos/wglitch/Efterklang/actions/artifacts/'+artifact+'/zip'],stdout=(folder/'archive.zip').open('wb'),check=True)
            import zipfile
            with zipfile.ZipFile(folder/'archive.zip') as archive:
                blob=archive.read(key+'.cms')
            raw=subprocess.check_output(['openssl','cms','-decrypt','-inform','DER','-inkey',str(args.key)],input=blob)
            record=json.loads(raw)
            if str(record['id'])!=key or record['date']!=day:
                raise ValueError('Fel avsnitt')
            (args.dest/(day+'-'+key+'.json')).write_bytes(raw)
if __name__=='__main__':
    main()
