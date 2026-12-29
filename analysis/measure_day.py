"""Recheck dygn.json using local <episode_id>.mp3 files in the supplied directory.
Run from project root with the same dependencies as voices.py.
"""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from faster_whisper.vad import get_speech_timestamps

for row in json.loads(Path('dygn.json').read_text()):
    path = Path(sys.argv[1]) / f"{row['id']}.mp3"
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                   '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'])
    speech = get_speech_timestamps(np.frombuffer(raw, 'f'), threshold=.5,
                                   min_silence_duration_ms=300, speech_pad_ms=30,
                                   min_speech_duration_ms=120)
    for voice in row['voices']:
        seconds = sum(max(0, min(s['end']/16000, b) - max(s['start']/16000, a))
                      for s in speech for a, b in voice['spans'])
        if round(seconds, 2) != voice['seconds']:
            raise ValueError((path, voice['name'], seconds, voice['seconds']))
    print(path, 'OK')
