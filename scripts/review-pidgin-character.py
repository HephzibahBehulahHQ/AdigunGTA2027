"""Offline comparison: English-trained licensed stock voice reading original Pidgin text; not a native accent claim."""
import pathlib,wave,json,hashlib,subprocess,importlib.metadata,onnxruntime
onnxruntime.disable_telemetry_events()
from piper import PiperVoice,SynthesisConfig
root=pathlib.Path('/tmp/adigun-pidgin-character-review');root.mkdir(exist_ok=True);model=pathlib.Path('/tmp/gta-en.onnx');assert hashlib.sha256(model.read_bytes()).hexdigest()=='10bb85e071d616fcf4071f369f1799d0491492ab3c5d552ec19fb548fac13195';voice=PiperVoice.load(str(model));clips=[]
for key,text in [('introduction','My name na Isaac. I come from Ikare Akoko for Nigeria.'),('hamburg','I dey live for Hamburg. I learn German, and now I dey work.')]:
 wav=root/(key+'.wav');out=root/('pcm-'+key+'.mp3')
 with wave.open(str(wav),'wb') as f:voice.synthesize_wav(text,f,syn_config=SynthesisConfig(speaker_id=3,length_scale=1.18,noise_scale=0.6,noise_w_scale=0.65))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),'-af','highpass=f=65,loudnorm=I=-18:TP=-2:LRA=7','-ar','24000','-codec:a','libmp3lame','-b:a','96k',str(out)],check=True)
 clips.append({'file':out.name,'text':text,'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bytes':out.stat().st_size});print(key,clips[-1],flush=True)
(root/'evidence.json').write_text(json.dumps({'status':'comparison only; English-trained stock voice reading original Pidgin text; pronunciation and audio-quality review pending','engine':'Piper '+importlib.metadata.version('piper-tts'),'model':'en_US-libritts_r-medium','modelSHA256':hashlib.sha256(model.read_bytes()).hexdigest(),'modelSource':'https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/libritts_r/medium','license':'CC BY 4.0','licenseUrl':'https://creativecommons.org/licenses/by/4.0/','speakerId':3,'lengthScale':1.18,'noiseScale':0.6,'noiseWScale':0.65,'stockSynthetic':True,'ownerVoice':False,'languageOfText':'pcm','trainedVoiceLanguage':'en','filter':'highpass=65Hz; loudnorm I=-18 TP=-2 LRA=7','gameIntegration':False,'clips':clips},indent=2)+'\n')
