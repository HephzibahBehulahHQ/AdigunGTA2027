"""Offline candidate evaluation only; never installs or changes game voice packs.

Use torch==2.5.1+cpu, transformers==4.49.0, sentencepiece==0.2.0,
soundfile==0.13.1. Download pinned components separately; see review README.
No remote model code, training pickles or recorded-person embeddings are used.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import time
import unicodedata

import numpy as np
import soundfile as sf
import torch
from transformers import (SpeechT5ForTextToSpeech,
                          SpeechT5HifiGan, SpeechT5HifiGanConfig, SpeechT5Tokenizer)

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--models', type=Path, required=True)
parser.add_argument('--out', type=Path, required=True)
parser.add_argument('--language', choices=['yo', 'pcm', 'both'], default='both')
parser.add_argument('--speaker-embedding', type=Path)
parser.add_argument('--speaker-provenance', type=Path)
parser.add_argument('--lowercase', action='store_true')
parser.add_argument('--loudness-normalize', action='store_true')
args = parser.parse_args()
args.out.mkdir(parents=True, exist_ok=True)
components = json.loads((args.models / 'downloads.json').read_text())
for component in components:
    for asset in component['files']:
        path = args.models / component['language'] / asset['file']
        assert path.stat().st_size == asset['bytes'], str(path)
        assert hashlib.sha256(path.read_bytes()).hexdigest() == asset['sha256'], str(path)
torch.set_num_threads(2)
torch.manual_seed(2027)
# A constructed unit vector: no person's recording/identity is supplied.
speaker = torch.nn.functional.normalize(torch.randn(1, 512), dim=-1)
speaker_info = {'kind': 'seeded synthetic unit vector, not a recorded person', 'seed': 2027}
if args.speaker_embedding:
    assert args.speaker_provenance, 'A stock-synthetic source provenance record is required'
    vector = np.load(args.speaker_embedding, allow_pickle=False)
    assert vector.shape == (1, 512) and np.isfinite(vector).all()
    assert abs(float(np.linalg.norm(vector)) - 1) < 0.001
    speaker = torch.from_numpy(vector.astype(np.float32))
    speaker_info = json.loads(args.speaker_provenance.read_text())
speaker_hash = hashlib.sha256(speaker.numpy().tobytes()).hexdigest()
vocoder_path = args.models / 'vocoder'
vocoder = SpeechT5HifiGan(SpeechT5HifiGanConfig.from_pretrained(vocoder_path, local_files_only=True))
# The official vocoder has no safetensors release. Restrict its pickle loader
# to tensor-only data; never use unrestricted torch.load or trust_remote_code.
vocoder.load_state_dict(torch.load(vocoder_path / 'pytorch_model.bin', map_location='cpu', weights_only=True))
vocoder.eval()
lines = {
    'yo': [
        ('introduction', 'Orúkọ mi ni Isaac. Mo wá láti Ikare Akoko ní Nigeria.'),
        ('hamburg', 'Mo ń gbé ní Hamburg. Mo kọ́ èdè Jámánì, mo sì rí iṣẹ́.')
    ],
    'pcm': [
        ('introduction', 'My name na Isaac. I come from Ikare Akoko for Nigeria.'),
        ('hamburg', 'I dey live for Hamburg. I learn German, and now I dey work.')
    ]
}
receipt = {'status': 'candidate samples only; no fluent-speaker approval or game integration',
           'speaker': {**speaker_info, 'sha256': speaker_hash},
           'components': components,
           'clips': []}
for language, entries in lines.items():
    if args.language != 'both' and language != args.language:
        continue
    path = args.models / language
    tokenizer = SpeechT5Tokenizer.from_pretrained(path, local_files_only=True)
    model = SpeechT5ForTextToSpeech.from_pretrained(path, local_files_only=True, use_safetensors=True).eval()
    for key, text in entries:
        text = unicodedata.normalize('NFC', text)
        inference_text = text.lower() if args.lowercase else text
        inputs = tokenizer(inference_text, return_tensors='pt')
        unknown = int((inputs.input_ids == tokenizer.unk_token_id).sum())
        record = {'language': language, 'id': key, 'text': text, 'inferenceText': inference_text, 'unknownTokens': unknown,
                  'inputTokens': inputs.input_ids.shape[1]}
        if unknown:
            record['status'] = 'rejected: tokenizer loses characters; no audio generated'
            receipt['clips'].append(record)
            print(json.dumps(record, ensure_ascii=False), flush=True)
            continue
        started = time.monotonic()
        with torch.inference_mode():
            speech = model.generate_speech(inputs.input_ids, speaker, vocoder=vocoder,
                                           minlenratio=0.0, maxlenratio=12.0)
        samples = speech.cpu().numpy()
        assert samples.ndim == 1 and np.isfinite(samples).all()
        peak = float(np.abs(samples).max())
        rms = float(np.sqrt(np.mean(samples ** 2)))
        assert 0.001 < peak and rms > 0.0001, 'Silent/invalid candidate'
        # Preserve evidence of raw peak; prevent clipped review encoding.
        samples = samples * (min(1.0, 0.95 / peak))
        wav = args.out / (language + '-' + key + '.wav')
        mp3 = wav.with_suffix('.mp3')
        sf.write(wav, samples, 16000, subtype='PCM_16')
        filters = ['-af', 'loudnorm=I=-18:TP=-2:LRA=7', '-ar', '16000'] if args.loudness_normalize else []
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(wav), *filters,
                        '-codec:a', 'libmp3lame', '-b:a', '64k', str(mp3)], check=True)
        duration = len(samples) / 16000
        pace = len(text.split()) * 60 / duration
        flags = []
        if pace > 220:
            flags.append('Fast apparent pace: check for skipped words/truncation')
        if rms < 0.01:
            flags.append('Quiet signal: check audibility before any integration')
        record.update({'status': 'generated; pronunciation and intelligibility unreviewed',
                       'file': mp3.name, 'sampleRate': 16000,
                       'durationSeconds': round(duration, 3),
                       'apparentWordsPerMinute': round(pace, 1), 'reviewFlags': flags,
                       'rawPeak': peak, 'rawRMS': rms,
                       'rawClippedFraction': float(np.mean(np.abs(speech.numpy()) >= 1)),
                       'generationSeconds': round(time.monotonic() - started, 3),
                       'loudnessNormalization': 'FFmpeg loudnorm I=-18 TP=-2 LRA=7' if args.loudness_normalize else 'none',
                       'sha256': hashlib.sha256(mp3.read_bytes()).hexdigest(),
                       'bytes': mp3.stat().st_size})
        wav.unlink()
        receipt['clips'].append(record)
        print(json.dumps(record, ensure_ascii=False), flush=True)
    del model
(args.out / 'evidence.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
