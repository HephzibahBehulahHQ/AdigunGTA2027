"""Extract a review-only speaker vector from the game's licensed synthetic Nia clip.

No owner microphone recording or downloaded celebrity example is used.
Install speechbrain==1.0.3 and torchaudio==2.5.1+cpu in the temporary review env.
"""
import argparse, hashlib, json, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from speechbrain.lobes.features import Fbank
from speechbrain.processing.features import InputNormalization
from speechbrain.lobes.models.Xvector import Xvector
p=argparse.ArgumentParser(description=__doc__);p.add_argument('--model',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
checkpoint=a.model/'embedding_model.ckpt';digest=hashlib.sha256(checkpoint.read_bytes()).hexdigest();assert digest=='9d96cafa0ede1a84799b67dc9b5645f31f5b7d094e7e4775e5d5c12547883a93'
reference=Path('public/voices/chapter-0-en.mp3');refhash=hashlib.sha256(reference.read_bytes()).hexdigest();assert refhash=='4ed2c372aef7e7be47c9c7a4b468322d52f60a03d05b691492861af388a2188b'
manifest=json.loads(Path('public/voices/manifest.json').read_text());source=next(s for s in manifest['sources'] if s['language']=='en')
wav=a.out/'reference.wav';subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(reference),'-ar','16000','-ac','1',str(wav)],check=True);samples,sr=sf.read(wav,dtype='float32');assert sr==16000
# Explicit architecture transcribed from the pinned public config; no HyperPyYAML
# constructors, remote model Python or classifier/celebrity examples are loaded.
torch.set_num_threads(2);model=Xvector(in_channels=24,activation=torch.nn.LeakyReLU,tdnn_blocks=5,tdnn_channels=[512,512,512,512,1500],tdnn_kernel_sizes=[5,3,3,1,1],tdnn_dilations=[1,2,3,1,1],lin_neurons=512)
model.load_state_dict(torch.load(checkpoint,map_location='cpu',weights_only=True));model.eval();features=Fbank(n_mels=24);normalizer=InputNormalization(norm_type='sentence',std_norm=False)
with torch.inference_mode():
 f=features(torch.from_numpy(samples).unsqueeze(0));f=normalizer(f,torch.ones(1));embedding=model(f);embedding=torch.nn.functional.normalize(embedding,dim=-1).reshape(1,512)
assert torch.isfinite(embedding).all();np.save(a.out/'speaker.npy',embedding.numpy(),allow_pickle=False)
metadata={'kind':'embedding of the existing licensed stock-synthetic Nia clip, not the owner voice','reference':{'file':reference.name,'sha256':refhash,'synthetic':True,'voiceId':0,'license':'CC BY 4.0','model':source['model'],'modelSource':source['source'],'modelSHA256':source['modelSha256'],'licenseUrl':source['licenseUrl']},'encoder':{'model':'speechbrain/spkrec-xvect-voxceleb','revision':'56895a2df401be4150a159f3a1c653f00051d477','license':'Apache-2.0','checkpointSHA256':digest,'nMels':24,'speakerData':'No downloaded example voices or identity classifier were used'},'embeddingSHA256':hashlib.sha256(embedding.numpy().tobytes()).hexdigest()}
(a.out/'speaker.json').write_text(json.dumps(metadata,indent=2)+'\n');print(json.dumps(metadata))
