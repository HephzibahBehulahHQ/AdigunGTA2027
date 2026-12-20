import {nativeStorage as localStorage} from './accounts/private-storage.js';
import {mountRouteHud} from './route-hud.js';
import {createRegionNavigation} from './region-navigation.js';
import {addVehicleViewControl} from './vehicle-view-control.js';
import {BREMEN_TEXT} from './bremen-text.js';
import {characterDownloadMessage} from './characters.js';
import {REGION_TEXT} from './region-text.js';
import {setLanguage,text,translate} from './languages.js';
import {energyMenu,energyLabel} from './energy-ui.js';
import {claimSession,applyArrival,lockedSave as saveConnected} from './world-travel.js';
import {worldTravelMenu,REASONS} from './world-travel-ui.js';
import {setHamburg,hamburg,roadInfo,hub} from './geography.js';
import {createHamburgWorld} from './hamburg-world.js';
import {createRegionState,startRegionMission,tickRegion,cameraAccess,submitPhoto,recoverRegion,regionSnapshot,restoreRegion,STOPS,toggleVehicle} from './schwerin-mission.js';
import {publicAsset} from './public-assets.js';
const $=id=>document.getElementById(id),modal=$('modal'),voice=new Audio();let epoch=0,s,world,navigation,updateRoute,keys={},lang='en',last=performance.now(),saved=0,shown=null,toastTimer;
import {photoLens} from './schwerin-camera.js';
import {SCHWERIN_TEXT} from './schwerin-text.js';
let lens;const q=()=>SCHWERIN_TEXT[s?.language||lang];
const de=()=>(s?.language||lang)==='de',say=(en,deText)=>de()?deText:BREMEN_TEXT[en]?.[s?.language||lang]||REGION_TEXT[en]?.[s?.language||lang]||text(en);
function toast(t){$('toast').textContent=BREMEN_TEXT[t]?.[s?.language||lang]||REGION_TEXT[t]?.[s?.language||lang]||text(t);$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500);}
async function save(){const status=await saveConnected(localStorage,'schwerin',epoch,s,regionSnapshot(s));if(status==='ok')return true;toast(REASONS[status]||'Save unavailable. Export your progress.');return false;}
function close(){voice.pause();last=performance.now();modal.close();keys={};$('game').focus();}
function dialog(title,html){lens?.close();voice.pause();keys={};$('modal-title').textContent=title;$('modal-body').innerHTML=html;translate(document.body);if(!modal.open)modal.showModal();$('close').focus();}
function briefing(){lang=s.language;setLanguage(lang);localizeChrome();dialog(q().title,`<p class="eyebrow">ADIGUN / SCHWERIN</p><p class="region-brief">${q().brief+" "+q().guide}</p><label>${say('Text language','Textsprache')}<select id="language" aria-label="${say('Text language','Textsprache')}"><option value="en">English</option><option value="de">Deutsch</option><option value="yo">Yorùbá</option><option value="pcm">Nigerian Pidgin</option></select></label><div class="buttons"><button id="speak">${say('Play briefing','Besprechung anhören')}</button><label>${say('Spoken language','Gesprochene Sprache')}<select id="spoken-language"><option value="en">English</option><option value="de">Deutsch</option></select></label><button id="begin" class="primary">${say(s.expedition.active?'Resume mission':'Begin mission',s.expedition.active?'Mission fortsetzen':'Mission beginnen')}</button></div><p class="region-note">${q().voice}</p>`);$('language').value=lang;$('language').onchange=()=>{lang=$('language').value;s.language=lang;setLanguage(lang);save();briefing();};$('spoken-language').value=s.voiceLanguage;$('spoken-language').onchange=()=>{s.voiceLanguage=$('spoken-language').value;voice.pause();save();};$('speak').onclick=()=>{voice.pause();voice.src=publicAsset('./voices/schwerin-'+s.voiceLanguage+'.mp3');voice.play().catch(()=>toast(say('Audio unavailable; the full briefing remains readable.','Audio nicht verfügbar; die Besprechung bleibt lesbar.')));};$('begin').onclick=()=>{if(!s.expedition.active){if(s.result&&!s.result.won)recoverRegion(s);startRegionMission(s);}shown=null;save();close();};}
function localizeChrome(){for(const [key,en,de] of [['left','Steer left','Links lenken'],['right','Steer right','Rechts lenken'],['brake','Brake','Bremsen'],['down','Reverse','Rückwärts'],['up','Accelerate','Beschleunigen']])document.querySelector(`[data-key="${key}"]`).setAttribute('aria-label',say(en,de));$('menu').setAttribute('aria-label',say('Pause menu','Pausenmenü'));  $('handoff').textContent=q().camera; $('brief').textContent='?';$('game').setAttribute('aria-label',q().title);$('close').setAttribute('aria-label',say('Close dialog','Dialog schließen'));}

function menu(){lang=s.language;setLanguage(lang);dialog(q().title,`<div class="buttons"><button id="album">${q().album}</button><button id="energy-service">Adigun Energy</button><button id="world-travel">${say('Connected regions','Verbundene Regionen')}</button><button id="resume">${say('Resume','Fortsetzen')}</button><button id="save">${say('Save progress','Fortschritt speichern')}</button><button id="export">${say('Export save','Spielstand exportieren')}</button><button id="import">${say('Import save','Spielstand importieren')}</button><button id="recover">${say('Recover / cancel mission','Bergen / Mission abbrechen')}</button></div><p class="region-brief">${q().guide}</p><p class="region-note">${q().scope}</p><a id="hamburg" href="./">← ${say('Return to Hamburg landing','Zur Hamburg-Startseite')}</a>`);$('album').onclick=album;addVehicleViewControl(world,s,close,save);navigation?.addMenuControl();$('energy-service').onclick=()=>energyMenu({state:s,open:dialog,save});$('world-travel').onclick=()=>worldTravelMenu({state:s,from:'schwerin',epoch,slot:()=>regionSnapshot(s),open:dialog,toast});$('resume').onclick=close;$('save').onclick=async()=>{if(await save())toast(q().saved);};$('import').onclick=()=>{const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{const f=input.files[0];if(!f)return;if(f.size>1000000){toast(say('Save file too large.','Spielstanddatei zu groß.'));return;}let restored;try{restored=restoreRegion(JSON.parse(await f.text()));}catch{}if(!restored){toast(q().invalid);return;}s=restored;shown=null;world.relocate(s);save();close();};input.click();};$('recover').onclick=()=>{recoverRegion(s);world.relocate(s);save();shown=null;close();};$('hamburg').onclick=()=>save();$('export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(regionSnapshot(s),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='adigun-schwerin-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};}
const photoKey=id=>'adigun-schwerin-photo-'+id;
function album(){
 dialog(q().album,'<div class="album" id="pictures"></div>');
 for(const id of STOPS){
  let data;
  try{data=localStorage.getItem(photoKey(id));}catch{toast(q().storage);return;}
  if(!data||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data))continue;
  const image=document.createElement('img'),link=document.createElement('a');
  image.src=data;image.alt=hamburg().hubs[id].name;
  link.href=data;link.download='Schwerin-'+id+'.jpg';link.textContent=image.alt+' ↓';link.append(image);$('pictures').append(link);
 }
 if(!$('pictures').childElementCount)$('pictures').textContent=q().empty;
}
function vehicle(){
 keys={};
 if(lens.active){lens.close();return;}
 const wasDriving=s.inCar;
 const message=toggleVehicle(s,world.colliders);
 if(wasDriving===s.inCar)toast(message);
 else $('toast').classList.remove('show');
 save();
}
function interact(){
 keys={};
 const access=cameraAccess(s);
 if(access!=='camera'){toast(q()[access]);return;}
 if(!lens.active){$('toast').classList.remove('show');lens.open(s);return;}
 const data=lens.capture(s);
 if(!data){toast(q().aim);return;}
 try{localStorage.setItem(photoKey(STOPS[s.expedition.stage]),data);}catch{toast(q().storage);return;}
 if(submitPhoto(s,lens.angle)){
  lens.close();save();
  if(s.expedition.active)toast(q().again);
 }
}
$('close').onclick=close;modal.addEventListener('cancel',e=>{e.preventDefault();close();});$('brief').onclick=()=>s&&briefing();$('menu').onclick=()=>s&&menu();$('interact').onclick=vehicle;$('handoff').onclick=interact;
const keyMap={w:'up',ArrowUp:'up',s:'down',ArrowDown:'down',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right',' ':'brake',Shift:'boost'};
addEventListener('keydown',e=>{if(!s||!world)return;if(e.key==='Escape'){e.preventDefault();modal.open?close():lens.active?lens.close():menu();return;}if(modal.open)return;if(keyMap[e.key]){e.preventDefault();keys[keyMap[e.key]]=true;}if(!e.repeat&&e.key.toLowerCase()==='f')vehicle();if(!e.repeat&&e.key.toLowerCase()==='e')interact();});addEventListener('keyup',e=>{if(keyMap[e.key])keys[keyMap[e.key]]=false;});addEventListener('blur',()=>{keys={};if(s&&!modal.open)menu();});
for(const b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.key]=true;};b.onpointerup=b.onpointercancel=()=>{keys[b.dataset.key]=false;};}addEventListener('pagehide',()=>s&&save());document.addEventListener('visibilitychange',()=>{keys={};if(document.hidden&&s){save();if(!modal.open)menu();}});
async function boot(){try{const r=await fetch(publicAsset('./maps/schwerin.json'));if(!r.ok)throw Error('Schwerin map unavailable');setHamburg(await r.json());const session=await claimSession(localStorage,'schwerin');if(session.redirect){location.replace(session.redirect);return;}epoch=session.epoch;const fresh=createRegionState();const restored=restoreRegion(session.slot);if(session.world&&session.slot&&!restored)throw Error('Saved city slot is invalid');s=restored||fresh;if(session.world){applyArrival(s,session.world,fresh);if(!await save())throw Error('Connected arrival could not be saved');}lang=s.language;setLanguage(lang);world=createHamburgWorld($('game'),{regional:true,routeForState:state=>navigation?.roadTrace(state),targetForState:state=>state.expedition.active&&state.expedition.phase==='photo'?hub(STOPS[state.expedition.stage]):navigation?.target(),onCharacterError:()=>toast(characterDownloadMessage(s.language))});world.relocate(s);lens=photoLens(world);navigation=createRegionNavigation({city:'schwerin',world,state:()=>s,stopKey:state=>STOPS[state.expedition.stage],open:dialog,close,showMiniMap:false});updateRoute=mountRouteHud(navigation);localizeChrome();addEventListener('resize',()=>world.resize());dialog(q().title,`<p class="region-brief">${STOPS.map(k=>hamburg().hubs[k].name).join(" · ")}</p><p class="region-note">${q().scope} © OpenStreetMap contributors.</p><div class="buttons"><button id="enter" class="primary">${q().enter}</button><a href="./">Hamburg</a></div>`);$('enter').onclick=()=>{close();briefing();};window.__ADIGUN_REGION__=()=>({region:'schwerin',state:structuredClone(s),render:{...world.stats(),lens:lens.active?lens.angle:null},voice:{src:voice.src,time:voice.currentTime,paused:voice.paused}});requestAnimationFrame(frame);}catch(error){dialog('Schwerin',q().error+' <a href="./">Hamburg</a>');console.error(error);}}boot();
function frame(now){const dt=Math.min(.15,(now-last)/1000);last=now;if(!modal.open){let left=dt;while(left>1e-8){const step=Math.min(.025,left);tickRegion(s,lens.active?{}:keys,step,world.colliders);left-=step;}saved+=dt;if(saved>5){saved=0;save();}if(s.result&&s.result!==shown){shown=s.result;save();dialog(say(s.result.won?q().done:'Mission failed',s.result.won?q().done:'Mission fehlgeschlagen'),`<p>${s.result.won?q().done :say('Deadline expired or vehicle/player disabled.','Zeit abgelaufen oder Fahrzeug/Spieler ausgefallen.')}</p><h3>+$${s.result.reward}</h3><button id="retry">${say('Replay / retry','Wiederholen')}</button>`);$('retry').onclick=()=>{recoverRegion(s);world.relocate(s);briefing();};}}
 navigation?.updateRide(modal.open?0:dt);world.update(s,modal.open?0:dt);navigation.update(now);updateRoute(s,modal.open||lens.active);
 const e=s.expedition,access=cameraAccess(s);
 if(lens.active)lens.update(s,keys,dt);
 $('objective').textContent=navigation.rideStop()??(e.active?(e.stage+1)+'/3 · '+hamburg().hubs[STOPS[e.stage]].name+' · '+Math.ceil(e.remaining)+'s':q().free);
 const instruction=lens.active?q().aim:e.active?(access==='route'&&!s.inCar?q().again:q()[access]):'';
 const street=roadInfo(s);
 $('street').textContent=[instruction,street.edge?.name!==street.edge?.kind?street.street:'Schwerin',Math.ceil(s.vehicle)+'%',energyLabel(s)].filter(Boolean).join(' · ');
 $('street').title=$('street').textContent;
 $('speed').textContent=String(Math.round(Math.abs(s.speed)*3.6)).padStart(3,'0');
 $('cash').textContent='$'+s.cash.toLocaleString();
 $('handoff').hidden=access!=='camera';
 $('handoff').textContent='E · '+(lens.active?q().snap:q().camera);
 $('interact').textContent=lens.active?'×':'F';
 $('interact').ariaLabel=lens.active?say('Close dialog','Dialog schließen'):s.inCar?q().exit:q().enterCar;
 requestAnimationFrame(frame);
}
