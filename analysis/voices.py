"""Measure the reviewed speech windows of 23 December 2026.
Run from project root with a local directory containing <episode_id>.mp3.
Requires numpy, ffmpeg and faster-whisper 1.2.1.
"""
import json,sys,subprocess
from pathlib import Path
import numpy as np
from faster_whisper.vad import get_speech_timestamps

rows={3: ['2026-12-23', '03:00', 0, 120, 2899461], 5: ['2026-12-23', '05:00', 0, 120, 2899463], 7: ['2026-12-23', '06:00', 1, 900, 2901256], 9: ['2026-12-23', '08:00', 0, 300, 2899469], 10: ['2026-12-23', '08:00', 1, 900, 2901264], 12: ['2026-12-23', '10:00', 0, 180, 2899473], 19: ['2026-12-23', '16:45', 1, 900, 2901274], 20: ['2026-12-23', '17:45', 1, 1200, 2901275], 25: ['2026-12-23', '22:00', 1, 600, 2901280]}
# Same answer located by waveform correlation in successive broadcasts.
cuts=[
{3:[(69.15,83.62)],7:[(266.35,275.45),(302.78,317.25)],9:[(17.98,27.08),(54.41,68.88)],10:[(43.98,53.08),(80.41,94.88)]},
{3:[(101.6,112)],7:[(332.89,343.29),(352.8,372.65)],9:[(83.27,93.67)],10:[(110.52,120.92),(130.43,150.28)]},
{5:[(39.1,52.46)],12:[(43.45,60),(71.52,84.88)]},
{5:[(78.25,89.9)],12:[(110.67,122.32)]},
{19:[(416.5,427.5)],20:[(402.07,413.07)],25:[(360.83,371.83)]},
{19:[(475.4,491.7),(499.15,509.7)],20:[(460.97,477.27),(484.72,495.27)],25:[(419.73,436.03),(443.48,454.03)]}]
sources=json.loads(Path('voices-sources.json').read_text())
out=[]
for idx in sorted(set().union(*cuts)):
    date,time,feed,duration,key=rows[idx]
    src=Path(sys.argv[1])/f'{key}.mp3'
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(src),'-ar','16000','-ac','1','-f','f32le','-']),'f')
    assert abs(len(x)/16000-duration)<1
    speech=get_speech_timestamps(x,threshold=.5,min_silence_duration_ms=300,speech_pad_ms=30,min_speech_duration_ms=120)
    for who,case in enumerate(cuts):
        if idx not in case:continue
        spans=case[idx]
        total=sum(max(0,min(s['end']/16000,b)-max(s['start']/16000,a)) for a,b in spans for s in speech)
        assert 0<total<=sum(b-a for a,b in spans)+.001
        out.append(dict(who=who,time=time,id=key,seconds=round(total,2),spans=spans,url=sources[str(key)]))
Path('voices.json').write_text(json.dumps(out,indent=1))
