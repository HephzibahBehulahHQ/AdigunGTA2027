import {nativeStorage as localStorage} from './accounts/private-storage.js';
import {game,start,parse,empty,advance,record,SAVE} from './watch-game.js';
import {WATCH_TEXT} from './watch-text.js';
import {watchWorld} from './watch-world.js';
import {characterDownloadMessage} from './characters.js';

const $=id=>document.getElementById(id);
const touchMode=matchMedia('(pointer:coarse)');
let settings=empty();
try{settings=parse(localStorage.getItem(SAVE))||settings;}catch{}
const lang=new URLSearchParams(location.search).get('lang');
if(Object.hasOwn(WATCH_TEXT,lang))settings.language=lang;
let state=game(settings.level,settings),last=performance.now(),keys={},audio,sound=true;
let stick=null,trigger=null,pointer=null,tap=false,notice='',expires=0;
const t=()=>WATCH_TEXT[settings.language];
const view=watchWorld($('game'),()=>$('guide').textContent=characterDownloadMessage(settings.language));
window.__WATCH__=()=>({state,settings,render:view.stats()});
function save(){try{localStorage.setItem(SAVE,JSON.stringify(settings));}catch{$('record').textContent='⚠';}}
function soundCue(freq,duration=.15,volume=.07,type='sine'){
 if(!audio||!sound)return;
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
 osc.type=type;osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(freq*.34,now+duration);
 osc.connect(gain);gain.connect(audio.destination);
 gain.gain.setValueAtTime(volume,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
 osc.start();osc.stop(now+duration);
}
function panel(){
 keys={};stick=trigger=pointer=null;tap=false;expires=0;
 $('stick').firstElementChild.style.transform='';
 const q=t(),paused=state.phase==='paused',won=state.phase==='won',lost=state.phase==='lost';
 document.documentElement.lang=$('language').value=settings.language;
 $('level').replaceChildren(...q.levels.map((label,i)=>new Option(label,i)));
 $('level').value=settings.level;$('level').disabled=paused;
 $('type').textContent=q.type;
 $('type').title=q.owned+' · Breakwater';
 $('title').textContent=won?q.won:lost?q.lost:q.title;
 $('guide').textContent=won?'★ '+state.score+'   ·   ♜ '+state.integrity+'%   ·   ♥ '+state.player.health+'%':(lost?q[state.reason]+' ':'')+q.guide;
 $('legend').replaceChildren();
 const touch=touchMode.matches;
 for(const [icon,label] of [[touch?'⊙':'WASD',q.controls],[touch?'⊕':'Space',q.fire],[touch?'↻':'R',q.reload],[touch?'✚':'H',q.heal],['♜',q.core],['▣',q.locker]]){
  const item=document.createElement('span');item.textContent=icon+'  '+label;$('legend').append(item);
 }
 $('record').textContent=q.best+'  '+(settings.best[settings.level]??'—');
 $('begin').textContent=paused?q.resume:lost||won?q.again:q.start;
 $('library').textContent='← '+q.library;
 $('library').href='./scenarios.html?lang='+settings.language;
 for(const id of ['help','sound','pause','fire','reload','heal','locker','core'])$(id).title=$(id).ariaLabel=q[id];
 $('stick').ariaLabel=q.controls;
 $('level').ariaLabel=q.type;
 $('hud').hidden=true;
 if(!$('panel').open)$('panel').showModal();
}
$('language').onchange=e=>{settings.language=e.target.value;panel();save();};
$('level').onchange=e=>{settings.level=Number(e.target.value);state=game(settings.level,settings);panel();save();};
$('panel').oncancel=e=>{e.preventDefault();if(state.phase==='paused')$('begin').click();};
$('begin').onclick=()=>{
 if(sound&&window.AudioContext){audio??=new AudioContext();audio.resume();}
 if(!start(state))return;
 last=performance.now();$('panel').close();$('hud').hidden=false;$('game').focus();
};
$('sound').onclick=()=>{sound=!sound;$('sound').ariaPressed=String(sound);$('sound').textContent=sound?'♫':'×';soundCue(540);};
function pause(){if(state.phase==='running'){state.phase='paused';panel();}}
$('pause').onclick=$('help').onclick=pause;
addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
const directions={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'fire'};
addEventListener('keydown',e=>{
 if(state.phase!=='running')return;
 if(e.code==='Escape'){e.preventDefault();pause();return;}
 if(directions[e.code]){e.preventDefault();keys[directions[e.code]]=true;}
 if(e.repeat)return;
 if(e.code==='KeyR')keys.reload=true;
 if(e.code==='KeyH')keys.medkit=true;
});
addEventListener('keyup',e=>{if(directions[e.code])keys[directions[e.code]]=false;});
$('reload').onclick=()=>keys.reload=true;
$('heal').onclick=()=>keys.medkit=true;
function steer(e){
 const r=$('stick').getBoundingClientRect();
 const x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
 const size=Math.hypot(x,z),scale=Math.min(1,r.width*.32/(size||1));
 stick={id:e.pointerId,x:x*scale,z:z*scale};
 $('stick').firstElementChild.style.transform='translate('+stick.x+'px,'+stick.z+'px)';
}
$('stick').onpointerdown=e=>{
 if(stick)return;
 e.preventDefault();$('stick').setPointerCapture(e.pointerId);steer(e);
};
$('stick').onpointermove=e=>{if(stick?.id===e.pointerId)steer(e);};
$('stick').onlostpointercapture=()=>{stick=null;$('stick').firstElementChild.style.transform='';};
$('fire').onpointerdown=e=>{
 e.preventDefault();$('fire').setPointerCapture(e.pointerId);trigger=e.pointerId;tap=true;
};
$('fire').onlostpointercapture=e=>{if(e.pointerId===trigger)trigger=null;};
$('game').onpointerdown=e=>{
 if(state.phase!=='running'||e.button!==0||pointer)return;
 e.preventDefault();$('game').setPointerCapture(e.pointerId);
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY};tap=true;
};
$('game').onpointermove=e=>{if(pointer?.id===e.pointerId){pointer.x=e.clientX;pointer.y=e.clientY;}};
$('game').onlostpointercapture=()=>{if(pointer)pointer.ended=true;};
function label(id,value){if($(id).textContent!==value)$(id).textContent=value;}
function hud(input){
 const {player:p,integrity,wave,stage,countdown,nextEntry}=state,q=t();
 label('health','♥ '+p.health);
 label('integrity','♜ '+integrity+'%');
 label('ammo',p.reload?'↻ '+p.reload.toFixed(1)+'s':'▥ '+p.ammo+'/'+p.reserve);
 label('wave','≋ '+wave+'/3');
 $('health').classList.toggle('low',p.health<=30);
 $('integrity').classList.toggle('low',integrity<=30);
 $('ammo').classList.toggle('low',!p.ammo);
 $('heal').disabled=!p.kits||p.health===100;
 $('heal').lastElementChild.textContent=String(p.kits);
 $('reload').lastElementChild.textContent=touchMode.matches?String(p.reserve):'R';
 $('reload').classList.toggle('on',!p.ammo&&p.reserve>0);
 $('fire').classList.toggle('on',input.fire);
 let message='';
 if(!p.ammo&&!p.reload)message=p.reserve?q.reload:state.supplies?'▣ '+q.locker:'';
 if(!message&&state.time<expires)message=notice;
 if(!message&&stage!=='wave')message=(stage==='break'?q.rest:q.ready)+' · '+Math.ceil(countdown);
 if(nextEntry!=null&&countdown>0&&countdown<1.6)message+= ' '+['↑','←','→'][nextEntry]+' !';
 $('callout').hidden=!message;label('callout',message);
}
function frame(now){
 const dt=Math.max(0,Math.min(.25,(now-last)/1000));last=now;
 const running=state.phase==='running';
 if(running&&dt>0){
  const input={...keys,fire:!!keys.fire||trigger!==null||!!pointer||tap};
  if(pointer)input.aim=view.aim(pointer.x,pointer.y);
  if(stick)Object.assign(input,{up:stick.z< -8,down:stick.z>8,left:stick.x< -8,right:stick.x>8});
  const p=state.player,ammo=p.ammo,health=p.health,stock=state.supplies,wave=state.wave;
  advance(state,input,dt);
  tap=keys.medkit=keys.reload=false;
  if(pointer?.ended)pointer=null;
  if(p.ammo<ammo)soundCue(180,.13,.1,'triangle');
  if(p.health<health)soundCue(80,.28,.09,'sawtooth');
  if(p.ammo>ammo||state.wave!==wave)soundCue(800);
  if(stock!==state.supplies){notice=t().stock;expires=state.time+1.6;soundCue(1250);}
  if(state.phase==='running')hud(input);
  else{if(record(settings,state))save();soundCue(state.phase==='won'?1240:110,.6);panel();}
 }
 if($('begin').disabled&&view.stats().state==='ready')$('begin').disabled=false;
 view.render(state,running?dt:0);
 requestAnimationFrame(frame);
}
panel();requestAnimationFrame(frame);
