import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {CHAPTER} from '../web/src/chapter.js';
// Text-only function from our own source, evaluated without browser globals.
const source=await readFile('web/src/main.js','utf8'),start=source.indexOf('function identity('),end=source.indexOf('\nfunction playClip(',start);
const identity=runInNewContext('('+source.slice(start,end)+')');
const clips=[];
for(let i=0;i<CHAPTER.length;i++)for(const lang of ['en','de'])clips.push({id:`chapter-${i}-${lang}`,lang,text:CHAPTER[i].brief[lang],speaker:CHAPTER[i].speaker});
for(const speaker of ['Nia','Emil','Kade','Mara'])for(const lang of ['en','de'])clips.push({id:`identity-${speaker.toLowerCase()}-${lang}`,lang,text:identity(speaker,lang),speaker});
await mkdir('public/voices',{recursive:true});
for(const clip of clips){const wav='/tmp/adigun-'+clip.id+'.wav';const args=[...(process.env.ESPEAK_DATA?['--path='+process.env.ESPEAK_DATA]:[]),'-v',clip.lang==='de'?'de':'en-gb','-s','155','-w',wav,clip.text];execFileSync(process.env.ESPEAK_BIN||'espeak-ng',args,{stdio:'ignore'});execFileSync('ffmpeg',['-loglevel','error','-y','-i',wav,'-codec:a','libmp3lame','-b:a','64k','public/voices/'+clip.id+'.mp3']);clip.file=clip.id+'.mp3';}
await writeFile('public/voices/manifest.json',JSON.stringify({engine:'eSpeak NG 1.51',performances:'Offline synthesized voices, not human actors',scriptOwner:'Original AdigunGTA2027 dialogue',clips},null,2)+'\n');
console.log('Generated '+clips.length+' English/German spoken clips.');
