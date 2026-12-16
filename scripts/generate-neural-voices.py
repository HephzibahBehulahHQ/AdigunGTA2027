"""Offline voice generation; requires piper-tts==1.9.2, ffmpeg and the two licensed models. No hosted voice API."""
import argparse,json,subprocess,pathlib,wave,hashlib,onnxruntime
onnxruntime.disable_telemetry_events()
from piper_tts import PiperVoice,SynthesisConfig
args=argparse.ArgumentParser();args.add_argument('--models',type=pathlib.Path,required=True);root=args.parse_args().models
clips=json.loads(subprocess.check_output(['node','scripts/voice-scripts.mjs']));models={'en':'en_US-libritts_r-medium','de':'de_DE-mls-medium'};sources=[]
for lang,key in models.items():
 model=root/(key+'.onnx');voice=PiperVoice.load(model);sources.append({'language':lang,'model':key,'modelSha256':hashlib.sha256(model.read_bytes()).hexdigest(),'source':'https://huggingface.co/rhasspy/piper-voices/tree/main/'+('en/en_US/libritts_r/medium' if lang=='en' else 'de/de_DE/mls/medium'),'dataset':'LibriTTS-R / OpenSLR 141' if lang=='en' else 'Multilingual LibriSpeech / OpenSLR 94','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','modelCard':(root/(key+'-MODEL_CARD')).read_text()})
 for clip in [c for c in clips if c['lang']==lang]:
  wav=pathlib.Path('/tmp')/('gta-neural-'+clip['id']+'.wav')
  with wave.open(str(wav),'wb') as f:voice.synthesize_wav(clip['text'],f,syn_config=SynthesisConfig(speaker_id=clip['voiceId'],length_scale=1.02,volume=.85,sentence_silence=.15))
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','64k',str(pathlib.Path('public/voices')/clip['file'])],check=True)
  print(clip['id'],flush=True)
pathlib.Path('public/voices/manifest.json').write_text(json.dumps({'engine':'Piper 1.9.2 / ONNX Runtime (offline generation)','performances':'Distinct licensed multispeaker neural synthetic voices; not human actors or live AI','scriptOwner':'Original AdigunGTA2027 dialogue','sources':sources,'clips':clips},ensure_ascii=False,indent=2)+'\n')

subprocess.run(['python3','scripts/normalize-voice-pacing.py'],check=True)
