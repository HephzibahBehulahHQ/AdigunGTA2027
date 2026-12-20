const copy={
 en:{pedestrian:'Pedestrian',traffic:'Collision',building:'Building',reported:'Stop',pursuit:'Police pursuit',still:'Stay stopped',cleared:'Resolved',caught:'Caught',escaped:'Escaped',sound:'Police siren'},
 de:{pedestrian:'Fußgänger',traffic:'Unfall',building:'Gebäude',reported:'Anhalten',pursuit:'Verfolgung',still:'Stehen bleiben',cleared:'Geklärt',caught:'Gestellt',escaped:'Entkommen',sound:'Polizeisirene'},
 yo:{pedestrian:'Ẹlẹ́sẹ̀',traffic:'Ìjàǹbá',building:'Ilé',reported:'Dúró',pursuit:'Ọlọ́pàá ń lé ọ',still:'Má ṣe rìn',cleared:'Ó ti parí',caught:'Wọ́n mú ọ',escaped:'O sá lọ',sound:'Ìró ọlọ́pàá'},
 pcm:{pedestrian:'Person',traffic:'Crash',building:'Building',reported:'Stop',pursuit:'Police dey chase',still:'No move',cleared:'E don clear',caught:'Dem catch you',escaped:'You escape',sound:'Police siren'}
};

// Hamburg owns its mixer. Other regions only create a context when the
// player explicitly enables the siren, and only that local context is closed.
function siren(cityAudio){
 let local,enabled=false,sound;
 async function toggle(){
  if(!enabled){
   local??=new AudioContext();
   await local.resume();
  }
  enabled=!enabled;
  if(!enabled)stop();
  return enabled;
 }
 function stop(){
  if(!sound)return;
  const {tone,alternator,level}=sound,now=tone.context.currentTime;
  level.gain.cancelScheduledValues(now);
  level.gain.setTargetAtTime(0,now,.012);
  tone.stop(now+.08);
  alternator.stop(now+.08);
  sound=null;
 }
 function update(active){
  const ctx=cityAudio?cityAudio.context:local;
  if(!active||!(cityAudio?cityAudio.enabled:enabled)||ctx?.state!=='running'){
   stop();
   return;
  }
  const volume=cityAudio?cityAudio.volume:.2;
  if(!volume){stop();return;}
  if(!sound){
   const tone=ctx.createOscillator(),level=ctx.createGain();
   const alternator=ctx.createOscillator(),depth=ctx.createGain();
   // Alternate between 440 and 587 Hz. The audio clock keeps the cadence
   // independent of frame rate, even while the renderer is under load.
   tone.type='triangle';tone.frequency.value=513.5;
   alternator.type='square';alternator.frequency.value=1;
   depth.gain.value=73.5;
   alternator.connect(depth).connect(tone.frequency);
   level.gain.value=0;
   tone.connect(level).connect(ctx.destination);
   tone.start();alternator.start();
   sound={tone,alternator,level};
  }
  if(sound.volume!==volume){
   sound.level.gain.setTargetAtTime(volume*.14,ctx.currentTime,.045);
   sound.volume=volume;
  }
 }
 return {toggle,stop,update,dispose(){stop();local?.close().catch(()=>{});}};
}

export function createIncidentHud(incidentAudio){
 const studio=document.getElementById('studio');
 const panel=document.createElement('div'),label=document.createElement('span');
 const audio=siren(incidentAudio);
 panel.id='incident-hud';
 panel.style.cssText='position:fixed;z-index:7;pointer-events:none;align-items:center;gap:6px;padding:4px 8px;border:1px solid #82c8ff99;border-left-width:3px;border-radius:12px;background:#081727ed;box-shadow:0 2px 8px #0004;color:#fff4d4;font:600 clamp(11px,1.5vw,14px)/1.3 system-ui;font-variant-numeric:tabular-nums;box-sizing:border-box';
 label.id='incident-status';
 label.setAttribute('role','status');
 label.setAttribute('aria-atomic','true');
 panel.append(label);
 panel.hidden=true;
 studio.append(panel);
 let strings=copy.en;
 const button=document.createElement('button');
 if(!incidentAudio&&window.AudioContext){
  button.id='incident-sound';
  button.type='button';
  button.style.cssText='pointer-events:auto;touch-action:manipulation;width:32px;height:32px;flex-shrink:0;padding:0;border-radius:50%;font:16px system-ui;color:#d6f7ff;background:#18384e;border:1px solid #8ce2ff75';
  button.textContent='🔇';
  button.setAttribute('aria-pressed','false');
  button.onclick=async()=>{
   try{
    const enabled=await audio.toggle();
    button.textContent=enabled?'🔊':'🔇';
    button.setAttribute('aria-pressed',String(enabled));
   }catch{
    button.textContent='×';
    button.disabled=true;
   }
  };
  panel.append(button);
 }

 // Reserve the left lane below route guidance. On Berlin's narrowest layouts
 // the mini-map occupies the right side, so allow a short second line.
 function layout(){
  const small=innerWidth<=600;
  const left=small?8:16;
  const right=document.querySelector('.navigation-mini')?.getBoundingClientRect().left;
  const toast=document.querySelector('#toast.show')?.getBoundingClientRect();
  const top=Math.max(small?108:124,toast?.bottom?toast.bottom+6:0);
  panel.style.left=left+'px';
  panel.style.top=top+'px';
  panel.style.maxWidth=((right||innerWidth)-2*left)+'px';
 }
 function hide(){
  panel.hidden=true;
  panel.style.display='none';
  audio.stop();
 }
 const visibility=()=>{if(document.hidden)hide();};
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('resize',layout);
 const toast=document.getElementById('toast');
 const modal=document.getElementById('modal');
 const observer=new MutationObserver(()=>{
  if(panel.hidden)return;
  if(modal?.open)hide();
  else layout();
 });
 if(modal)observer.observe(modal,{attributes:true,attributeFilter:['open']});
 if(toast)observer.observe(toast,{attributes:true,attributeFilter:['class'],childList:true});
 function update(s,paused){
  const event=s.incident;
  if(!event||paused||document.hidden||document.getElementById('modal')?.open){
   if(!panel.hidden)hide();
   return;
  }
  const {kind,phase,stop,fine}=event;
  const active=phase==='reported'||phase==='pursuit';
  const lang=Object.hasOwn(copy,s.language)?s.language:'en';
  strings=copy[lang];
  if(panel.lang!==lang){
   panel.lang=lang;
   button.title=strings.sound;
   button.setAttribute('aria-label',strings.sound);
  }
  const countdown=Math.max(1,Math.ceil(4-stop));
  const tag=phase==='pursuit'?strings.pursuit:strings[kind];
  const action=stop>0?strings.still:strings.reported;
  const message=active?tag+' · '+action+' '+countdown+'s':
   strings[phase]+(fine&&phase!=='escaped'?' · −$'+fine:'');
  if(label.textContent!==message){
   label.textContent=message;
   panel.dataset.phase=phase;
   panel.style.borderLeftColor=active?'#ff8b67':'#80e1cb';
  }
  if(panel.hidden){
   panel.hidden=false;
   panel.style.display='flex';
   layout();
  }
  audio.update(active&&s.wanted>0&&s.police.length>0);
 }
 function dispose(){
  document.removeEventListener('visibilitychange',visibility);
  window.removeEventListener('resize',layout);
  observer.disconnect();
  panel.remove();
  audio.dispose();
 }
 return {update,dispose};
}
