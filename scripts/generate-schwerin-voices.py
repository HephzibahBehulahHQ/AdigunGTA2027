"""Run with piper-tts 1.3.0 and imageio-ffmpeg. Same licensed stock speaker as Hannover."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import wave

import imageio_ffmpeg
import onnxruntime
from piper import PiperVoice, SynthesisConfig

onnxruntime.disable_telemetry_events()
root = Path('test-results/speech')
scripts = {
    'en': 'Isaac, the Schwerin photo desk needs three street views. Follow the route, park near each marker, then step out. Open your camera, centre the gold target and take the shot.',
    'de': 'Isaac, die Schweriner Bildredaktion braucht drei Straßenansichten. Folge der Route, parke an jeder Markierung und steige aus. Öffne die Kamera, zentriere das goldene Ziel und mach das Foto.',
}
credits = json.loads(Path('public/voices/hannover-credits.json').read_text(encoding='utf8'))
credits['character'] = 'Oluwole, fictional Schwerin photo desk coordinator'
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
for clip in credits['clips']:
    lang = clip['language']
    model = root / f'gta-{lang}.onnx'
    if hashlib.sha256(model.read_bytes()).hexdigest() != clip['modelSha256']:
        raise ValueError(f'Unexpected model for {lang}')
    voice = PiperVoice.load(str(model))
    wav = root / f'schwerin-{lang}.wav'
    with wave.open(str(wav), 'wb') as f:
        voice.synthesize_wav(scripts[lang], f, syn_config=SynthesisConfig(speaker_id=2, length_scale=1.02))
    with wave.open(str(wav), 'rb') as f:
        duration = f.getnframes() / f.getframerate()
    words = len(re.findall(r'\w+', scripts[lang]))
    tempo = 155 * duration / (60 * words)
    out = wav.with_suffix('.mp3')
    subprocess.run([ffmpeg,'-loglevel','error','-y','-i',str(wav),'-af',f'atempo={tempo},loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-codec:a','libmp3lame','-b:a','64k',str(out)],check=True)
    raw = subprocess.check_output([ffmpeg,'-loglevel','error','-i',str(out),'-f','s16le','-ac','1','-ar','24000','-'])
    duration = len(raw)/48000
    pace = words*60/duration
    if not 140 <= pace <= 180:
        raise ValueError(f'{lang} speech pace {pace}')
    clip.update(file=out.name, script=scripts[lang], durationSeconds=round(duration,3), words=words,
                wordsPerMinute=round(pace,1), sha256=hashlib.sha256(out.read_bytes()).hexdigest())
    print(lang, duration, pace)
(root/'schwerin-credits.json').write_text(json.dumps(credits,ensure_ascii=False,indent=2)+'\n', encoding='utf8', newline='\n')
