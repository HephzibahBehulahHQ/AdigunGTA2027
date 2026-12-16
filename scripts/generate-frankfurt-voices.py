"""Offline Piper 1.3.0 generation; pass --models containing gta-en/de.onnx and configs."""
import argparse,json,subprocess,wave,hashlib,re
from pathlib import Path
import onnxruntime
onnxruntime.disable_telemetry_events()
from piper import PiperVoice,SynthesisConfig
p=argparse.ArgumentParser();p.add_argument('--models',type=Path,required=True);root=p.parse_args().models
scripts=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {BRIEF} from './web/src/frankfurt-mission.js';console.log(JSON.stringify(BRIEF))"]))
credits={'engine':'Piper 1.3.0 offline neural synthesis','character':'Jonas, fictional Frankfurt dispatcher','performances':'Synthetic recordings, not a human actor or live AI','clips':[]}
for lang,model_id in [('en','en_US-libritts_r-medium'),('de','de_DE-mls-medium')]:
 model=root/('gta-'+lang+'.onnx');voice=PiperVoice.load(str(model));wav=Path('/tmp')/('frankfurt-'+lang+'.wav')
 with wave.open(str(wav),'wb') as f:voice.synthesize_wav(scripts[lang],f,syn_config=SynthesisConfig(speaker_id=1,length_scale=1.02))
 out=Path('public/voices')/('frankfurt-'+lang+'.mp3');subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','64k',str(out)],check=True)
 duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(out)]));words=len(re.findall(r'\w+',scripts[lang]));pace=words*60/duration
 if pace<125 or pace>225:
  factor=155/pace;filters=[]
  while factor>2:filters.append('atempo=2');factor/=2
  while factor<.5:filters.append('atempo=0.5');factor/=.5
  filters.append('atempo='+str(factor));temp=out.with_suffix('.paced.mp3');subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(out),'-af',','.join(filters),'-codec:a','libmp3lame','-b:a','64k',str(temp)],check=True);temp.replace(out)
 duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(out)]))
 credits['clips'].append({'file':out.name,'language':lang,'script':scripts[lang],'durationSeconds':round(duration,3),'words':words,'wordsPerMinute':round(words*60/duration,1),'speakerId':1,'model':model_id,'modelSha256':hashlib.sha256(model.read_bytes()).hexdigest(),'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'source':'https://huggingface.co/rhasspy/piper-voices/tree/main/'+('en/en_US/libritts_r/medium' if lang=='en' else 'de/de_DE/mls/medium'),'license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/'})
Path('public/voices/frankfurt-credits.json').write_text(json.dumps(credits,ensure_ascii=False,indent=2)+'\n')
