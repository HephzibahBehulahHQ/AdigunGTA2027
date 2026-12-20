import {nativeStorage as localStorage} from './accounts/private-storage.js';
import {freshHeist,tickHeist,toggleHeistCar,saveHeist,loadHeist,HEIST_KEY,distance,CARGO,STASH} from './heist-game.js';
import {characterDownloadMessage} from './characters.js';
import {TOWER_TEXT} from './tower-text.js';
import {WATCH_TEXT} from './watch-text.js';
import {FREIGHT_TEXT} from './freight-text.js';
import {BOUNCE_TEXT} from './bounce-text.js';
import {QUAY_TEXT} from './quay-text.js';
import {RELAY_TEXT} from './relay-text.js';
import {SALVAGE_TEXT} from './salvage-text.js';
import {BRIDGE_TEXT} from './bridge-text.js';
import {GALLERY_TEXT} from './gallery-text.js';
import {RACE_TEXT} from './race-text.js';
import {HEIST_TEXT} from './heist-text.js';
import {createHeistWorld} from './heist-world.js';
const $=id=>document.getElementById(id);let language='en',state=null,world=null,keys={},last=performance.now(),saveClock=0,resultShown=false,noticeTimer;
try{language=loadHeist(storage())?.language||new URLSearchParams(location.search).get('lang')||'en';}catch{}if(!HEIST_TEXT[language])language='en';
function storage(){try{return localStorage;}catch{return null;}}
const t=k=>HEIST_TEXT[language][k];
function localize(){document.documentElement.lang=language;for(const e of document.querySelectorAll('[data-text]'))e.textContent=t(e.dataset.text);$('language').value=language;for(const k of ['type','title','setting'])$('race-'+k).textContent=RACE_TEXT[language][k];$('race-link').textContent=t('start');$('race-link').href='./race.html?lang='+language;for(const k of ['type','title','setting'])$('gallery-'+k).textContent=GALLERY_TEXT[language][k];$('gallery-link').textContent=t('start');$('gallery-link').href='./gallery.html?lang='+language;for(const k of ['type','title','scope'])$('bridge-'+k).textContent=BRIDGE_TEXT[language][k];$('bridge-link').textContent=t('start');$('bridge-link').href='./bridge.html?lang='+language;for(const k of ['type','title','scope'])$('salvage-'+k).textContent=SALVAGE_TEXT[language][k];$('salvage-link').textContent=SALVAGE_TEXT[language].start;$('salvage-link').setAttribute('aria-label',SALVAGE_TEXT[language].title+' · '+SALVAGE_TEXT[language].start);$('salvage-link').href='./salvage.html?lang='+language;for(const k of ['type','title','scope'])$('tower-'+k).textContent=TOWER_TEXT[language][k];$('tower-link').textContent=TOWER_TEXT[language].start;$('tower-link').setAttribute('aria-label',TOWER_TEXT[language].title+' · '+TOWER_TEXT[language].start);$('tower-link').href='./tower.html?lang='+language;for(const k of ['type','title','scope'])$('relay-'+k).textContent=RELAY_TEXT[language][k];$('relay-link').textContent=RELAY_TEXT[language].start;$('relay-link').setAttribute('aria-label',RELAY_TEXT[language].title+' · '+RELAY_TEXT[language].start);$('relay-link').href='./relay.html?lang='+language;
 const watch=WATCH_TEXT[language];
 for(const key of ['type','title','scope'])$('watch-'+key).textContent=watch[key];
 $('watch-link').href='./watch.html?lang='+language;
 $('watch-link').textContent=watch.start;
 $('watch-link').setAttribute('aria-label',watch.title+' · '+watch.start);
 const freight=FREIGHT_TEXT[language];
 for(const key of ['type','title','scope'])$('freight-'+key).textContent=freight[key];
 $('freight-link').href='./freight.html?lang='+language;
 $('freight-link').textContent=freight.start;
 $('freight-link').setAttribute('aria-label',freight.title+' · '+freight.start);
 const pulse=BOUNCE_TEXT[language];
 for(const key of ['type','title','scope'])$('bounce-'+key).textContent=pulse[key];
 $('bounce-link').href='./bounce.html?lang='+language;
 $('bounce-link').textContent=pulse.start;
 $('bounce-link').setAttribute('aria-label',pulse.title+' · '+pulse.start);
 const quay=QUAY_TEXT[language];
 for(const key of ['type','title','scope'])$('quay-'+key).textContent=quay[key];
 $('quay-link').href='./quay.html?lang='+language;
 $('quay-link').textContent=quay.start;
 $('quay-link').setAttribute('aria-label',quay.title+' · '+quay.start);
 document.title=t('library')+' · AdigunGTA2027';$('pause').setAttribute('aria-label',t('pause'));$('scene').setAttribute('aria-label',t('title'));for(const b of document.querySelectorAll('[data-key]'))b.setAttribute('aria-label',t(b.dataset.key==='brake'?'brake':'move'));}
function records(s){return s?`${t('wins')}: ${s.record.wins} · ${t('best')}: ${s.record.best?s.record.best.toFixed(1)+'s':'—'}`:'';}
function notice(message){$('notice').textContent=message;$('notice').classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),6000);}
function save(){if(state&&!saveHeist(storage(),state)){notice(t('saveError'));if($('modal').open)$('modal-stats').textContent=t('saveError');return false;}return true;}
function refreshLibrary(){$('load-note').textContent='';const saved=loadHeist(storage());$('continue').hidden=!saved;$('record').textContent=records(saved);try{if(localStorage.getItem(HEIST_KEY)&&!saved)$('load-note').textContent=t('badSave');}catch{$('load-note').textContent=t('saveError');}}
function close(){keys={};$('modal').close();$('scene').focus();last=performance.now();}
function showPause(result=false){keys={};$('modal-title').textContent=t(result?(state.phase==='won'?'won':'lost'):'pause');$('modal-copy').textContent=result?(state.phase==='won'?t('result'):t(state.reason||'lost')):t('brief');$('modal-stats').textContent=records(state);$('resume').hidden=result;$('cancel').hidden=result;$('replay').hidden=!result;if(!$('modal').open)$('modal').showModal();save();}
function leave(){if(!save())return;keys={};$('modal').close();world?.dispose();world=null;state=null;$('scene').hidden=true;$('hud').hidden=true;$('library').hidden=false;document.body.classList.remove('playing');refreshLibrary();$('new').focus();}
function start(saved=false){const prior=loadHeist(storage());state=saved&&prior?prior:freshHeist(language,prior?.record);language=state.language;localize();keys={};resultShown=false;$('library').hidden=true;$('scene').hidden=false;$('hud').hidden=false;document.body.classList.add('playing');try{world?.dispose();world=createHeistWorld($('scene'),()=>notice(characterDownloadMessage(language)));}catch(e){console.error(e);leave();notice(t('error'));return;}$('modal').close();last=performance.now();saveClock=0;save();$('scene').focus();if(['won','lost'].includes(state.phase)){showPause(true);resultShown=true;}else showPause();}
$('language').onchange=()=>{language=$('language').value;localize();refreshLibrary();};$('new').onclick=()=>start();$('continue').onclick=()=>start(true);$('pause').onclick=()=>state&&showPause();$('resume').onclick=close;$('leave').onclick=leave;$('cancel').onclick=()=>{state.phase='lost';state.reason='cancelled';state.car.speed=0;resultShown=true;showPause(true);};$('replay').onclick=()=>{state=freshHeist(language,state.record);resultShown=false;save();close();};
$('modal').addEventListener('cancel',e=>{e.preventDefault();if(!['won','lost'].includes(state.phase))close();else leave();});
$('vehicle').onclick=()=>{if(state&&!$('modal').open){toggleHeistCar(state);save();}};
function actionDown(e){e.preventDefault();if(!state||$('modal').open)return;keys.action=true;tickHeist(state,keys,0);e.currentTarget.setPointerCapture?.(e.pointerId);}
$('action').onpointerdown=actionDown;$('action').onpointerup=$('action').onpointercancel=()=>{keys.action=false;if(state&&!$('modal').open)tickHeist(state,keys,0);};
const mapping={w:'up',ArrowUp:'up',s:'down',ArrowDown:'down',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right',' ':'brake',e:'action'};
addEventListener('keydown',e=>{if(!state)return;if(e.key==='Escape'){e.preventDefault();if($('modal').open){if(!['won','lost'].includes(state.phase))close();}else showPause();return;}if($('modal').open)return;const k=mapping[e.key]||mapping[e.key.toLowerCase()];if(k){e.preventDefault();keys[k]=true;if(k==='action')tickHeist(state,keys,0);}if(e.key.toLowerCase()==='f'&&!e.repeat)toggleHeistCar(state);});addEventListener('keyup',e=>{const k=mapping[e.key]||mapping[e.key.toLowerCase()];if(k){keys[k]=false;if(state&&!$('modal').open&&k==='action')tickHeist(state,keys,0);}});
for(const b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{e.preventDefault();if(!$('modal').open){b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true;}};b.onpointerup=b.onpointercancel=()=>{keys[b.dataset.key]=false;};}
function backgroundPause(){keys={};if(state&&!$('modal').open)showPause(['won','lost'].includes(state.phase));}
addEventListener('blur',backgroundPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause();});addEventListener('pagehide',save);addEventListener('resize',()=>world?.resize());
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(world&&state){const running=!$('modal').open;let left=running?dt:0;while(left>0){const step=Math.min(.025,left);tickHeist(state,keys,step);left-=step;}world.render(state,running?dt:0);$('objective').textContent=t(state.phase)+(state.phase==='escape'?' · ↑ N · '+Math.round(distance(state,STASH))+' m':state.phase==='sealed'||state.phase==='opened'?' · '+Math.round(distance(state,CARGO))+' m':'');$('status').textContent=`${t('clock')}: ${Math.ceil(state.time)}s · ${t('health')}: ${Math.ceil(state.health)}% · ${t('car')}: ${Math.max(0,100-Math.ceil(state.damage))}%${state.phase==='sealed'?' · '+t('tool')+': '+Math.floor(state.tool/4*100)+'%':''}${state.alarm?' · '+t(state.clear>=3?'clear':'pursuit'):''}`;saveClock+=running?dt:0;if(saveClock>3){saveClock=0;save();}if(['won','lost'].includes(state.phase)&&!resultShown){resultShown=true;showPause(true);}}
 requestAnimationFrame(frame);}
window.__ADIGUN_HEIST__=()=>({state:state?structuredClone(state):null,paused:$('modal').open,render:world?.stats(),saveKey:HEIST_KEY});localize();refreshLibrary();requestAnimationFrame(frame);
