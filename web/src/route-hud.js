import {routeBearing} from './route-bearing.js';
import './route-hud.css';

const mapNames={en:'Map',de:'Karte',yo:'Máàpù',pcm:'Map'};

export function mountRouteHud(navigation){
 const dock=document.createElement('div');
 dock.id='route-hud';
 dock.innerHTML=`<button id="route-map" type="button" aria-keyshortcuts="M">
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
   <path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"/>
  </svg></button><span id="route-cue" hidden></span>`;
 const [map,cue]=dock.children;
 map.onclick=()=>navigation.open();
 document.getElementById('studio').append(dock);
 // Keep touch controls above the localized mission footer, including after rotation.
 const footer=document.querySelector('.region-foot');
 const controls=document.querySelector('.region-touch');
 const observer=new ResizeObserver(()=>{
  if(!footer||!controls)return;
  const bottom=Math.ceil(innerHeight-footer.getBoundingClientRect().top)+8;
  controls.style.bottom=bottom+'px';
 });
 if(footer)observer.observe(footer);
 let language,last;
 function update(s,hidden){
  if(dock.hidden!==hidden)dock.hidden=hidden;
  if(hidden)return;
  if(language!==s.language){
   language=s.language;
   map.title=map.ariaLabel=(mapNames[language]||mapNames.en)+' (M)';
  }
  const free=s.inCar?navigation.guidance(s):null;
  const next=routeBearing(s,free?.points);
  const text=next?next.arrow+' '+next.meters+' m':free?.arrived?'✓':free?.issue?'⚠':'';
  if(text!==last){
   cue.hidden=!text;
   cue.textContent=last=text;
  }
 }
 update.dispose=()=>{observer.disconnect();dock.remove();};
 return update;
}
