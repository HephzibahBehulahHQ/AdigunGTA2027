import {nativeStorage as localStorage} from './accounts/private-storage.js';
import {createQuayWorld} from './quay-world.js';
import {QUAY_SAVE,fresh,start,cancel,tick,stage,target,record,parse,walls,islands} from './quay-game.js';
import {QUAY_TEXT} from './quay-text.js';
const $=id=>document.getElementById(id),modal=$('modal'),keys={};let s=fresh(),world,notice='',timer,last=performance.now(),frameId,disposed=false,camera='chase',previous='ready',menuMode='menu',queuedInteract=false;
let raw;try{raw=localStorage.getItem(QUAY_SAVE);}catch{notice='storage';}if(raw!==undefined&&raw!==null)try{const parsed=raw.length<10000?parse(JSON.parse(raw)):null;if(parsed)s=fresh(parsed.language,parsed.record);else notice='invalid';}catch{notice='invalid';}
const requested=new URLSearchParams(location.search).get('lang');if(Object.hasOwn(QUAY_TEXT,requested))s.language=requested;const t=()=>QUAY_TEXT[s.language];
function drawMap(){
 if($('map-view').hidden)return;
 const ctx=$('map-canvas').getContext('2d');
 const zoom=s.boat?2.16:6,centre=s.boat?-28:2;
 const x=a=>90+zoom*a,y=b=>90+zoom*(b-centre);
 ctx.fillStyle='#073246';ctx.fillRect(0,0,180,180);
 ctx.fillStyle='#495869';ctx.fillRect(x(-10),y(-7),20*zoom,20*zoom);
 ctx.fillStyle='#d5c8ae';
 for(const [a,b,w,d] of [...walls,...islands])ctx.fillRect(x(a-w/2),y(b-d/2),w*zoom,d*zoom);
 function dot(p,c){ctx.beginPath();ctx.fillStyle=c;ctx.arc(x(p.x),y(p.z),4,0,2*Math.PI);ctx.fill();}
 const goal=target(s);
 dot(goal,'#ffcb42');
 if(s.bags.every(Boolean)||s.open&&!s.bags.some(Boolean))dot({...goal,x:-goal.x},'#ffcb42');
 if(s.open&&(!s.boat||s.time-s.departure>=3))dot(s.pursuer,'#ff4343');
 dot(s,'#58fff5');
}

function clearKeys(){queuedInteract=false;for(const key of Object.keys(keys))delete keys[key];}
function toast(value){$('toast').textContent=value;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2500);}
function save(){try{localStorage.setItem(QUAY_SAVE,JSON.stringify(record(s)));}catch{notice='storage';toast(t().storage);}}
function localize(){const q=t();document.documentElement.lang=s.language;document.title=q.title+' · AdigunGTA2027';$('scene').setAttribute('aria-label',q.title);for(const id of ['menu','camera','close']){$(id).title=q[id];$(id).setAttribute('aria-label',q[id]);}$('map').title=q.map;$('map').setAttribute('aria-label',q.map);for(const b of document.querySelectorAll('[data-key]')){b.setAttribute('aria-label',q[b.dataset.key]);b.title=q[b.dataset.key];}}
function close(){if(!world||s.phase!=='running')return;modal.close();clearKeys();$('scene').focus();}
function openMenu(){menuMode='menu';$('close').hidden=s.phase!=='running';clearKeys();localize();const q=t(),running=s.phase==='running',ended=['won','lost'].includes(s.phase);$('title').textContent=ended?(s.phase==='won'?q.won:q.lost):q.title;$('body').innerHTML=`<p class="brief">${ended?(s.phase==='won'?s.time.toFixed(2)+'s':q.reasons[s.reason]):q.brief}</p><label>${q.language}<select id="language"><option value="en">English</option><option value="de">Deutsch</option><option value="yo">Yorùbá</option><option value="pcm">Nigerian Pidgin</option></select></label><div class="records"><span>${q.attempts}<b>${s.record.attempts}</b></span><span>${q.wins}<b>${s.record.wins}</b></span><span>${q.best}<b>${s.record.bestTime===null?'—':s.record.bestTime.toFixed(2)+'s'}</b></span></div><div class="actions"><button id="begin">${running?q.resume:ended?q.retry:q.start}</button>${running?`<button id="cancel">${q.cancel}</button>`:''}<a href="./scenarios.html?lang=${s.language}">${q.library}</a></div><p class="note">${q.scope}</p><p id="model-status" class="note" role="status"></p>${notice?`<p class="note">${q[notice]}</p>`:''}`;$('language').value=s.language;$('language').onchange=()=>{s.language=$('language').value;const url=new URL(location.href);url.searchParams.set('lang',s.language);history.replaceState(null,'',url);save();openMenu();};$('begin').onclick=()=>{if(world.stats().characters.state!=='ready')return;if(!running)start(s);save();close();};if(running)$('cancel').onclick=()=>{cancel(s);save();openMenu();};if(!modal.open)modal.showModal();if(s.phase==='running')$('close').focus();}
$('close').onclick=close;modal.addEventListener('cancel',e=>{e.preventDefault();close();});$('menu').onclick=openMenu;$('camera').onclick=()=>{camera=camera==='chase'?'high':'chase';world?.setCamera(camera);};$('map').onclick=()=>{$('map-view').hidden=!$('map-view').hidden;};
const keyMap={w:'up',W:'up',ArrowUp:'up',s:'down',S:'down',ArrowDown:'down',a:'left',A:'left',ArrowLeft:'left',d:'right',D:'right',ArrowRight:'right',e:'interact',E:'interact',Shift:'sprint'};
addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();modal.open?close():openMenu();return;}if(modal.open||s.phase!=='running')return;const key=keyMap[e.key];if(key){e.preventDefault();if(key==='interact')queuedInteract=true;keys[key]=true;}});addEventListener('keyup',e=>{if(keyMap[e.key])delete keys[keyMap[e.key]];});for(const b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{e.preventDefault();if(modal.open||s.phase!=='running')return;b.setPointerCapture(e.pointerId);if(b.dataset.key==='interact')queuedInteract=true;keys[b.dataset.key]=true;};b.onpointerup=b.onpointercancel=()=>delete keys[b.dataset.key];}addEventListener('blur',()=>{clearKeys();if(s.phase==='running'&&!modal.open)openMenu();});document.addEventListener('visibilitychange',()=>{clearKeys();if(document.hidden&&s.phase==='running'&&!modal.open)openMenu();});
function frame(now){if(disposed)return;const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;if(!modal.open)tick(s,{...keys,interact:!!keys.interact||queuedInteract},dt);queuedInteract=false;if(s.phase!==previous){previous=s.phase;if(['won','lost'].includes(s.phase)){save();openMenu();}}world.update(s,modal.open?0:dt);const q=t(),status=world.stats().characters.state;if(modal.open&&menuMode==='menu'&&$('begin')){$('begin').disabled=status!=='ready';$('model-status').textContent=status==='ready'?'':status==='failed'?q.characterError:q.loading;if(status==='failed'&&!$('reload')){const b=document.createElement('button');b.id='reload';b.textContent=q.reload;b.onclick=()=>location.reload();$('body').append(b);}}
 const goal=target(s);
 $('goal').textContent=s.phase==='won'?q.won:s.phase==='lost'?q.lost:q[stage(s)];
 $('run-state').textContent=s.progress>0?s.progress.toFixed(1)+'/3s':Math.hypot(s.x-goal.x,s.z-goal.z).toFixed(1)+'m';
 $('height').textContent='$'+s.bags.filter(Boolean).length+'M';
 $('timer').textContent=Math.ceil(s.remaining)+'s';
 $('timer').title=q.time;
 $('exposure').textContent=s.boat?Math.round(s.speed*3.6)+'km/h':s.open?'⚠ '+Math.ceil(Math.hypot(s.x-s.pursuer.x,s.z-s.pursuer.z))+'m':'◇';
 drawMap();frameId=requestAnimationFrame(frame);
}
try{world=createQuayWorld($('scene'),()=>toast(t().characterError));localize();openMenu();Object.defineProperty(window,'__ADIGUN_QUAY__',{value:()=>({state:structuredClone(s),paused:modal.open,render:world.stats(),camera}),writable:false});frameId=requestAnimationFrame(frame);}catch(error){localize();$('title').textContent=t().title;$('body').textContent=t().startError;for(const button of document.querySelectorAll('header button'))button.disabled=true;const b=document.createElement('button');b.textContent=t().reload;b.onclick=()=>location.reload();$('body').append(b);modal.showModal();console.error(error);}
function dispose(){if(disposed)return;disposed=true;clearKeys();cancelAnimationFrame(frameId);world?.dispose();clearTimeout(timer);}addEventListener('pagehide',dispose);addEventListener('pageshow',e=>{if(e.persisted)location.reload();});addEventListener('resize',()=>world?.resize());
