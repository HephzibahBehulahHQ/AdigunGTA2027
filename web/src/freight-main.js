import {nativeStorage as localStorage} from './accounts/private-storage.js';
import {game,start,parse,empty,advance,record,canBoard,SAVE,HANGAR,ZONE} from './freight-game.js';
import {FREIGHT_TEXT} from './freight-text.js';
import {freightWorld} from './freight-world.js';
import {characterDownloadMessage} from './characters.js';

const $=id=>document.getElementById(id);
let settings=empty();
try{settings=parse(localStorage.getItem(SAVE))||settings;}catch{}
const lang=new URLSearchParams(location.search).get('lang');
if(Object.hasOwn(FREIGHT_TEXT,lang))settings.language=lang;
let state=game(settings.level),last=performance.now(),input={},pending=false,audio,sound=true,previous='';
const view=freightWorld($('game'),()=>$('guide').textContent=characterDownloadMessage(settings.language));
window.__FREIGHT__=()=>({state,settings,render:view.stats()});
const t=()=>FREIGHT_TEXT[settings.language];
function save(){try{localStorage.setItem(SAVE,JSON.stringify(settings));}catch{$('record').textContent='⚠';}}
function tone(frequency){
 if(!audio||!sound)return;
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
 osc.frequency.value=frequency;osc.connect(gain);gain.connect(audio.destination);
 gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.22);
 osc.start();osc.stop(now+.23);
}
function panel(){
 input={};pending=false;state.lastInteract=false;
 const q=t(),paused=state.phase==='paused',won=state.phase==='won',lost=state.phase==='lost';
 document.documentElement.lang=$('language').value=settings.language;
 $('level').replaceChildren(...q.levels.map((label,i)=>new Option(label,i)));
 $('level').value=settings.level;$('level').disabled=paused;
 $('type').textContent=q.type;
 $('title').textContent=won?q.won:lost?q.lost:q.title;
 $('guide').textContent=won?'★ '+state.score+'   ·   ◎ '+state.accuracy.toFixed(1)+' m   ·   ↓ '+state.impact.toFixed(1)+' m/s':(lost?q[state.reason]+' ':'')+q.guide;
 if(!won)$('guide').textContent+='  '+(matchMedia('(pointer:coarse)').matches?'■':'Space / ■')+' = '+q.brake+'.';
 $('record').textContent=q.best+'  '+(settings.best[settings.level]??'—');
 $('begin').textContent=paused?q.resume:lost||won?q.retry:q.start;
 $('library').textContent='← '+q.library;
 $('library').href='./scenarios.html?lang='+settings.language;
 for(const id of ['help','audio','pause'])$(id).title=$(id).ariaLabel=q[id];
 document.querySelector('[data-key=brake]').ariaLabel=q.brake;
 $('hud').hidden=true;
 if(!$('panel').open)$('panel').showModal();
}
$('language').onchange=e=>{settings.language=e.target.value;panel();save();};
$('level').onchange=e=>{settings.level=Number(e.target.value);state=game(settings.level);panel();save();};
$('panel').oncancel=e=>{e.preventDefault();if(state.phase==='paused')$('begin').click();};
$('begin').onclick=()=>{
 if(sound&&window.AudioContext){audio??=new AudioContext();audio.resume();}
 start(state);last=performance.now();previous='';$('panel').close();$('hud').hidden=false;$('game').focus();
};
$('audio').onclick=()=>{sound=!sound;$('audio').textContent=sound?'♫':'×';tone(440);};
function pause(){if(state.phase==='running'){state.phase='paused';panel();}}
$('pause').onclick=$('help').onclick=pause;
addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
const keys={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'brake'};
addEventListener('keydown',e=>{
 if(state.phase!=='running')return;
 if(e.code==='Escape'){e.preventDefault();pause();return;}
 if(e.code==='KeyE'&&!e.repeat)pending=true;
 if(keys[e.code]){e.preventDefault();input[keys[e.code]]=true;}
});
addEventListener('keyup',e=>{if(keys[e.code])input[keys[e.code]]=false;});
for(const button of document.querySelectorAll('[data-key]')){
 const key=button.dataset.key;
 button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);input[key]=true;};
 button.onlostpointercapture=button.onpointercancel=button.onpointerup=()=>input[key]=false;
}
$('action').onpointerdown=e=>{
 e.preventDefault();
 if($('action').dataset.brake==='true'){
  $('action').setPointerCapture(e.pointerId);input.brake=true;
 }else pending=true;
};
$('action').onlostpointercapture=()=>input.brake=false;
$('action').onclick=e=>{if(!e.detail&&e.pointerType!=='touch')pending=true;};
function label(id,value){if($(id).textContent!==value)$(id).textContent=value;}
function hud(){
 const {car:c,stage,wind,plane:p}=state;
 const gate=[310,330,265][state.level],delta=p.z-gate;
 const driving=stage==='drive',glide=stage==='chute',flying=glide||stage==='fall';
 const distance=driving?Math.hypot(c.x-HANGAR.x,c.z-HANGAR.z):Math.hypot(c.x,c.z);
 const ready=stage==='release'&&p.ramp>=1&&Math.abs(delta)<22;
 let command=stage;
 if(stage==='board'&&!canBoard(state))command='approach';
 if(stage==='release'&&(delta>22||p.ramp<1))command='wait';
 if(glide&&c.y<8)command='flare';
 if(driving&&distance<12)command='brake';
 const braking=command==='flare'||command==='brake';
 const action=['board','ramp','release','fall'].includes(command);
 if($('action').dataset.brake!==String(braking))$('action').dataset.brake=String(braking);
 const signal=ready?'release-now':command;
 if(signal!==previous){tone(ready||command==='fall'?880:390);previous=signal;}
 $('action').classList.toggle('lit',braking||action&&(command!=='release'||ready));
 label('action',(braking?'■ · ':action?'E · ':'')+t()[command]);
 label('timer','◷ '+Math.ceil(state.remaining)+'s');
 label('height',driving?'◴ '+Math.round(Math.abs(c.speed)*3.6)+' km/h':'↥ '+Math.ceil(c.y)+' m');
 label('range',flying||driving?'◎ '+Math.round(distance)+' m':'▼ '+(delta/60).toFixed(1)+'s');
 label('wind',(wind.x<0?'← ':wind.x>0?'→ ':'≈ ')+Math.hypot(wind.x,wind.z).toFixed(1)+' m/s');
 $('radar').hidden=!flying&&!driving;
 if(flying||driving){
  const x=c.x,z=c.z-(driving?HANGAR.z:0),scale=Math.min(12.5/(driving?HANGAR.radius:ZONE.radius),43/Math.max(1,distance));
  const pip=$('radar').firstElementChild;
  pip.style.left=(50+x*scale)+'%';pip.style.top=(50+z*scale)+'%';
 }
 for(const button of document.querySelectorAll('[data-key]'))button.classList.toggle('on',!!input[button.dataset.key]);
}
function frame(now){
 const dt=Math.max(0,Math.min(.25,(now-last)/1000));last=now;
 const running=state.phase==='running';
 if(running){
  const interact=pending&&!state.lastInteract;
  advance(state,{...input,interact},dt);
  if(interact&&dt>0)pending=false;
  if(state.phase==='running')hud();
  else{if(record(settings,state))save();tone(state.phase==='won'?1046:120);panel();}
 }
 if($('begin').disabled&&view.stats().state==='ready')$('begin').disabled=false;
 const x=Number(!!input.right)-Number(!!input.left),z=Number(!!input.down)-Number(!!input.up);
 view.render(state,running?dt:0,x||z?{x,z}:null);
 requestAnimationFrame(frame);
}
panel();requestAnimationFrame(frame);
