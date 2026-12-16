import urllib.request,json,hashlib,concurrent.futures,pathlib
root=pathlib.Path('/tmp/adigun-native-voice-models');root.mkdir(exist_ok=True)
models=[('yo','oyemade/speecht5_tts_cv_16_1_yoruba','4f0c3af57650659e59f65f498b38d5fcf3f127ad'),('pcm','olawale-ahmed/pidgin_speecht5_tts_nigerian-pidgin-1.0','02abe32b9efb189f29aa3a852ed3efe39590414a'),('vocoder','microsoft/speecht5_hifigan','bb6f429406e86a9992357a972c0698b22043307d')]
def load(entry):
 lang,model,rev=entry;path=root/lang;path.mkdir(exist_ok=True)
 meta=json.load(urllib.request.urlopen('https://huggingface.co/api/models/'+model+'/revision/'+rev+'?blobs=true'));records=[]
 allowed={'README.md','config.json','model.safetensors','pytorch_model.bin','added_tokens.json','special_tokens_map.json','spm_char.model','tokenizer_config.json','processor_config.json'}
 for f in meta['siblings']:
  name=f['rfilename']
  if name not in allowed:continue
  # Only official Microsoft vocoder may use a tensor-only pickle; fine-tunes use safetensors.
  if name=='pytorch_model.bin' and lang!='vocoder':continue
  dest=path/name;url='https://huggingface.co/'+model+'/resolve/'+rev+'/'+name
  with urllib.request.urlopen(url,timeout=120) as response,dest.open('wb') as out:
   while chunk:=response.read(1024*1024):out.write(chunk)
  digest=hashlib.sha256(dest.read_bytes()).hexdigest()
  if f.get('lfs'):assert digest==f['lfs']['sha256'],name
  records.append({'file':name,'sha256':digest,'bytes':dest.stat().st_size,'url':url})
  print(lang,name,dest.stat().st_size,flush=True)
 return {'language':lang,'model':model,'revision':rev,'files':records}
records=list(concurrent.futures.ThreadPoolExecutor(3).map(load,models));(root/'downloads.json').write_text(json.dumps(records,indent=2)+'\n')
