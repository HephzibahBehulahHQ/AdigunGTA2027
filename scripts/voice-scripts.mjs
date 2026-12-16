import {readFile} from 'node:fs/promises';import {runInNewContext} from 'node:vm';import {CHAPTER} from '../web/src/chapter.js';import {HARBOR_LINES,CREW} from '../web/src/harbor-mission.js';
const source=await readFile('web/src/main.js','utf8'),start=source.indexOf('function identity('),end=source.indexOf('\nfunction playClip(',start),identity=runInNewContext('('+source.slice(start,end)+')');const voices={...Object.fromEntries(Object.entries(CREW).map(([k,v])=>[k,v.voice])),Kade:4,Mara:5},clips=[];
for(let i=0;i<CHAPTER.length;i++)for(const lang of ['en','de'])clips.push({id:`chapter-${i}-${lang}`,lang,text:CHAPTER[i].brief[lang],speaker:CHAPTER[i].speaker});
for(const speaker of ['Nia','Emil','Kade','Mara'])for(const lang of ['en','de'])clips.push({id:`identity-${speaker.toLowerCase()}-${lang}`,lang,text:identity(speaker,lang),speaker});
for(const row of HARBOR_LINES)for(const lang of ['en','de'])clips.push({id:`harbor-${row.id}-${lang}`,lang,text:row[lang],speaker:row.speaker});
console.log(JSON.stringify(clips.map(c=>({...c,voiceId:voices[c.speaker],file:c.id+'.mp3'}))));
