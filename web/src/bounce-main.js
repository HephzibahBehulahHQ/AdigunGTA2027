import {nativeStorage as localStorage} from './accounts/private-storage.js';
import {world} from './bounce-world.js';
import {SAVE,empty,parse,charts,keys,game,start,press,cue,advance} from './bounce-game.js';
import {BOUNCE_TEXT} from './bounce-text.js';
const $=id=>document.getElementById(id),modal=$('modal');
let settings=empty(),warning='',view,audio,frame,last=performance.now(),nextBeat=0,mode='loading';
try{
 const raw=localStorage.getItem(SAVE);
 if(raw!==null){settings=parse(raw);if(!settings){settings=empty();warning='invalid';}}
}catch{warning='storage';}
const requested=new URLSearchParams(location.search).get('lang');
if(Object.hasOwn(BOUNCE_TEXT,requested))settings.language=requested;
const t=()=>BOUNCE_TEXT[settings.language];
let s=game(settings.level);
function save(){
 try{localStorage.setItem(SAVE,JSON.stringify(settings));}
 catch{warning='storage';}
}
function tone(hz,delay=0){
 if(!audio||!settings.sound||audio.state!=='running')return;
 const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+delay;
 osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(hz*.56,at+.18);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.13,at+.009);
 gain.gain.exponentialRampToValueAtTime(.0001,at+.19);
 osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.2);
}
function resumeAudio(){
 if(!settings.sound)return;
 try{audio??=new AudioContext();audio.resume().catch(()=>{warning='audioError';});}
 catch{settings.sound=false;warning='audioError';}
}
const pads=keys.map((key,i)=>{
 const b=document.createElement('button');
 b.innerHTML='<small aria-hidden="true">'+['◤','◣','◥','◢'][i]+'</small>'+key;
 b.dataset.key=key;
 b.onpointerdown=e=>{e.preventDefault();tap(i);};
 b.onclick=e=>{if(!e.detail)tap(i);};
 $('pads').append(b);return b;
});
function show(){
 const q=t(),paused=s.phase==='paused',ended=['won','lost'].includes(s.phase),c=charts[settings.level];
 document.documentElement.lang=settings.language;document.title=q.title+' · AdigunGTA2027';
 $('title').textContent=ended?q[s.phase]:q.title;
 $('brief').textContent=ended?s.hits+' / '+c.pattern.length+'  ·  ★ '+s.score:q.brief;
 $('lang').textContent=q.language;$('language').value=settings.language;
 $('difficulty').textContent=q.difficulty;
 $('level').replaceChildren(...q.levels.map((text,i)=>new Option(text,i)));
 $('level').value=settings.level;$('level').disabled=paused;
 $('target').textContent=q.goal+' '+c.need+'/'+c.pattern.length+'  ·  '+q.best+' '+settings.best[settings.level];
 $('cancel').hidden=!paused;$('cancel').textContent=q.cancel;
 $('library').textContent=q.library;$('library').href='./scenarios.html?lang='+settings.language;
 $('menu').ariaLabel=q.menu;$('sound').ariaLabel=q.sound;$('view').ariaLabel=q.camera;
 $('sound').setAttribute('aria-pressed',String(settings.sound));$('sound').textContent=settings.sound?'♫':'×♫';
 pads.forEach((b,i)=>{b.ariaLabel=q.pads[i]+' · '+keys[i];});
 $('begin').disabled=mode==='loading';
 $('begin').textContent=mode==='failed'?q.reload:paused?q.resume:ended?q.retry:q.start;
 $('notice').textContent=mode==='loading'?q.loading:mode==='failed'?(view?q.characterError:q.startError):q[warning]||'';
 if(!modal.open)modal.showModal();
}
function finish(){
 if(s.phase==='won'){
  settings.wins[s.level]++;settings.best[s.level]=Math.max(settings.best[s.level],s.score);save();
 }
 audio?.suspend();show();
}
function tick(now){
 const dt=Math.max(0,(now-last)/1000);last=now;
 if(s.phase!=='running')return 0;
 advance(s,dt);
 if(s.phase!=='running'){finish();return 0;}
 const c=charts[s.level],beat=60/c.bpm;
 while(nextBeat<c.pattern.length&&2+nextBeat*beat<=s.time+.09){
  const delay=2+nextBeat*beat-s.time;
  if(delay>-.08){
   tone(nextBeat%2?184:107,Math.max(0,delay));
   tone([440,554,659,740][Number(c.pattern[nextBeat])],Math.max(0,delay));
  }
  nextBeat++;
 }
 return dt;
}
function tap(i){
 if(modal.open||s.phase!=='running')return;
 tick(performance.now());
 if(s.phase!=='running')return;
 press(s,i);
 if(s.phase!=='running')finish();
}
function pause(){
 if(s.phase!=='running')return;
 tick(performance.now());
 if(s.phase!=='running')return;
 s.phase='paused';audio?.suspend();show();
}
$('begin').onclick=()=>{
 if(mode==='failed'){location.reload();return;}
 if(mode!=='ready')return;
 if(s.phase!=='paused'){nextBeat=0;s=game(settings.level);}
 start(s);modal.close();last=performance.now();resumeAudio();save();
};
$('cancel').onclick=()=>{s=game(settings.level);show();};
$('language').onchange=e=>{
 settings.language=e.target.value;
 const url=new URL(location.href);url.searchParams.set('lang',settings.language);history.replaceState(null,'',url);
 save();show();
};
$('level').onchange=e=>{settings.level=Number(e.target.value);s=game(settings.level);save();show();};
$('sound').onclick=()=>{
 settings.sound=!settings.sound;
 if(settings.sound)resumeAudio();else audio?.suspend();
 $('sound').setAttribute('aria-pressed',String(settings.sound));$('sound').textContent=settings.sound?'♫':'×♫';save();
};
$('view').onclick=()=>view.switchView();
$('menu').onclick=pause;
modal.oncancel=e=>{e.preventDefault();if(s.phase==='paused')$('begin').click();};
addEventListener('keydown',e=>{
 if(e.repeat||modal.open)return;
 if(e.key==='Escape'){e.preventDefault();pause();return;}
 const index=keys.indexOf(e.key.toUpperCase());if(index>=0)tap(index);
});
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function loop(){
 const dt=tick(performance.now());
 const status=view.stats().state;
 if(mode!==status){mode=status;show();}
 const q=cue(s),c=charts[s.level],active=s.phase==='running'?q.corner:-1;
 pads.forEach((pad,i)=>{
  const lit=active===i;
  pad.classList.toggle('active',lit);
  pad.classList.toggle('ready',lit&&q.remaining<=c.window);
  if(lit)pad.style.setProperty('--ring',Math.max(0,Math.min(1,1-(q.remaining-c.window)/(60/c.bpm-c.window)))*100+'%');
 });
 $('score').textContent='★ '+s.score;
 $('hits').textContent='✓ '+s.hits+'/'+c.need;
 $('feedback').textContent=s.feedbackUntil>s.time?t()[s.feedback]:'';
 view.render(s,dt,active);
 frame=requestAnimationFrame(loop);
}
try{view=world($('scene'));show();loop();}
catch(error){mode='failed';show();console.error(error);}
window.__ADIGUN_BOUNCE__=()=>({state:structuredClone(s),render:view?.stats(),settings:structuredClone(settings),cue:cue(s),sampledAt:last});
addEventListener('resize',()=>view?.resize());
addEventListener('pagehide',()=>{cancelAnimationFrame(frame);audio?.close();view?.dispose();});
addEventListener('pageshow',e=>{if(e.persisted)location.reload();});