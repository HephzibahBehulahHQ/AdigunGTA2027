"""Normalize only conversational-pace outliers; preserve character pitch and licensed stock voice identity."""
import json,pathlib,subprocess,hashlib
root=pathlib.Path('public/voices');path=root/'manifest.json';manifest=json.loads(path.read_text());targets={'Nia':(165,140),'Emil':(160,130),'Leonie':(180,145),'Player':(170,145),'Kade':(180,155),'Mara':(155,135)};changed=0
for clip in manifest['clips']:
 source=root/clip['file'];duration=lambda p:float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(p)]));seconds=duration(source);words=len(clip['text'].split());wpm=words*60/seconds;low,high=(110,220) if clip['lang']=='en' else (90,190);target=targets[clip['speaker']][clip['lang']=='de'];factor=target/wpm if wpm<low or wpm>high else 1
 if factor!=1:
  temp=pathlib.Path('/tmp')/('gta-paced-'+clip['file']);factors=[];remaining=factor
  while remaining>2:factors.append(2);remaining/=2
  while remaining<.5:factors.append(.5);remaining/=.5
  factors.append(remaining);filters=','.join('atempo='+str(v) for v in factors)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(source),'-af',filters,'-codec:a','libmp3lame','-b:a','64k',str(temp)],check=True);source.write_bytes(temp.read_bytes());temp.unlink();changed+=1
 final=duration(source);clip['pacing']={'durationSeconds':round(final,4),'wordsPerMinute':round(words*60/final,2),'adjustmentFactor':round(factor,5),'method':'Pitch-preserving FFmpeg atempo for outliers; role-specific target; no change within range','sha256':hashlib.sha256(source.read_bytes()).hexdigest()}
manifest['pacingPolicy']={'enWordsPerMinute':[110,220],'deWordsPerMinute':[90,190],'note':'Measured script-word pace guard, not a guarantee of human acting or subjective naturalness.'};path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'clips':len(manifest['clips']),'adjusted':changed}))
