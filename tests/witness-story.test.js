import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {setHamburg,hub} from '../web/src/geography.js';
import {createState,enterHamburg,snapshot,validateSave} from '../web/src/simulation.js';
import {reportCrash,tickIncident} from '../web/src/incident-response.js';
import {noticeWitness,witnessDecide,witnessHandoff,witnessRoute,storyTarget} from '../web/src/chapter.js';
import {witnessText,witnessAction,witnessObjective,witnessFrame,witnessInteract} from '../web/src/witness-story.js';
setHamburg(JSON.parse(fs.readFileSync(new URL('../public/maps/hamburg.json',import.meta.url))));
function crash(kind,phase){
 const s=enterHamburg(createState());
 reportCrash(s,kind,11);assert.equal(noticeWitness(s),false);
 if(phase!=='cleared'){s.x+=25;s.speed=6;tickIncident(s,.1,true);}
 if(phase==='escaped'){tickIncident(s,12,false);}
 else{s.speed=0;tickIncident(s,4,true);}
 assert.equal(s.incident.phase,phase);
 return s;
}
test('records each police outcome once, delays choice until the cleared HUD disappears',()=>{
 for(const [phase,trust] of [['cleared',1],['caught',-1],['escaped',-2]]){
  const s=crash('pedestrian',phase);
  let saves=0;
  witnessFrame(s,{save:()=>saves++});witnessFrame(s,{save:()=>saves++});
  assert.equal(saves,1);assert.equal(s.incident.storyHandled,true);
  assert.equal(s.story.witness.trust,trust);
  assert.equal(witnessAction(s),null);
  tickIncident(s,6,false);assert.ok(witnessAction(s));
 }
});
test('direct statement requires an on-foot handoff and is credited only once',()=>{
 const s=crash('traffic','caught');noticeWitness(s);tickIncident(s,6,false);
 assert.equal(witnessDecide(s,'direct'),true);
 assert.equal(witnessDecide(s,'verify'),false);
 assert.equal(witnessHandoff(s),false);
 Object.assign(s,hub('jungfernstieg'),{inCar:false});assert.equal(witnessHandoff(s),false);
 Object.assign(s,hub('hafencity'));assert.equal(witnessHandoff(s),true);
 assert.equal(witnessHandoff(s),false);assert.equal(s.story.witness.trust,0);
 assert.equal(witnessObjective(s),null);assert.equal(storyTarget(s),null);
});
test('recording detour survives saves and respects other active objectives',()=>{
 let s=crash('building','escaped');noticeWitness(s);tickIncident(s,6,false);
 assert.ok(witnessDecide(s,'verify'));assert.ok(storyTarget(s));
 assert.deepEqual(witnessRoute(s).at(-1),hub('jungfernstieg'));
 s=validateSave(snapshot(s));assert.ok(s);assert.equal(s.story.witness.phase,'verify');
 s.mission={};assert.equal(witnessAction(s),null);assert.equal(storyTarget(s),null);
 s.mission=null;Object.assign(s,hub('jungfernstieg'),{inCar:false});
 assert.ok(witnessHandoff(s));assert.equal(s.story.witness.phase,'return');
 assert.deepEqual(witnessRoute(s).at(-1),hub('hafencity'));
 Object.assign(s,hub('hafencity'));assert.ok(witnessHandoff(s));assert.equal(s.story.witness.trust,0);
 for(const invalid of [{trust:11},{trust:1.5},{phase:'skip'},{kind:'other'},{outcome:'pursuit'}]){
  const data=snapshot(s);Object.assign(data.story.witness,invalid);assert.equal(validateSave(data),null);
 }
});
test('all witness lines are supplied in the four game languages',()=>{
 for(const language of ['en','de','yo','pcm'])for(const key of ['title','trust','pedestrian','traffic','building','cleared','caught','escaped','question','direct','verify','collect','meet','walk','return','filed','both','cautious','continue']){
  assert.ok(witnessText({language},key).length>2);
 }
});

test('Nia addresses each driver through every outcome, choice and handoff in four languages',()=>{
 for(const key of ['cleared','caught','escaped','question','direct','verify','filed','both']){
  const translations=new Set();
  for(const language of ['en','de','yo','pcm']){
   const original=witnessText({language},key);
   assert.equal(original,witnessText({language,driver:'isaac'},key));
   const alternate=witnessText({language,driver:'hephzibah'},key);
   assert.ok(alternate?.length>2);
   assert.doesNotMatch(alternate,/Isaac/);
   assert.notEqual(alternate,original.replace('Isaac','Hephzibah'));
   if(key==='question')assert.match(alternate,/Jungfernstieg/);
   if(!['question','direct','verify'].includes(key)){
    assert.match(original,/Isaac/);
    assert.match(alternate,/Hephzibah/);
   }
   translations.add(alternate);
  }
  assert.equal(translations.size,4);
 }
});

test('Hephzibah chooses and files a recording under her own name',t=>{
 const s=crash('traffic','cleared');
 s.driver='hephzibah';noticeWitness(s);tickIncident(s,6,false);
 const buttons={},ui={open:(_,html)=>{ui.html=html;},save(){},toast(){},close(){}};
 t.after(()=>{delete globalThis.document;});
 globalThis.document={getElementById:id=>buttons[id]??={}};
 assert.ok(witnessInteract(s,ui));
 assert.doesNotMatch(ui.html,/Isaac/);
 for(const id of ['direct','verify'])assert.ok(ui.html.includes('id="witness-'+id+'">Hephzibah · '));
 buttons['witness-verify'].onclick();
 assert.equal(s.story.witness.phase,'verify');
 Object.assign(s,hub('jungfernstieg'),{inCar:false});
 assert.ok(witnessInteract(s,ui));
 Object.assign(s,hub('hafencity'));
 assert.ok(witnessInteract(s,ui));
 assert.equal(s.story.witness.phase,'filed');
 assert.equal(s.story.witness.trust,3);
 assert.match(ui.html,/Hephzibah/);
 assert.doesNotMatch(ui.html,/Isaac/);
});
