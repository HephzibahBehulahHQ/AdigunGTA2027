import {nativeStorage as localStorage} from './accounts/private-storage.js';
import {createRide,advanceRide,SAVE,empty,parse,record,RADIUS} from './ride-game.js';
import {routeBetween,routeLength} from './geography.js';
import {rideText} from './ride-text.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const finished=r=>r?.phase==='completed'||r?.phase==='failed';

export function createRideUI({city,world,map,state,open,close,select,openMap}){
 const stops=Object.entries(map.hubs).map(([key,h])=>({key,name:h.name,x:h.point[0],z:h.point[1]}));
 const status=document.createElement('span');
 status.id='ride-status';status.hidden=true;
 let ride=null,driver=null;
 const current=()=>ride&&!finished(ride)?ride:null;
 const text=()=>rideText[state().language]||rideText.en;
 const read=()=>parse(localStorage.getItem(SAVE))||empty();
 const diagnostics=()=>ride&&structuredClone(ride);
 window.__RIDE__=diagnostics;

 function reset(){
  world.setRidePassenger(null);
  ride=driver=null;status.hidden=true;select(null);
 }
 function controls(choose){
  const s=state(),q=text();
  if(s.expedition.active||s.mission)return;
  const group=document.createElement('section'),button=document.createElement('button'),info=document.createElement('small');
  group.id='ride-options';group.append(button,info);choose.after(group);
  if(current()){
   choose.disabled=true;
   button.id='ride-cancel';button.textContent=q.cancel;
   info.textContent=ride.pickup.name+' → '+ride.destination.name+' · '+q.guide;
   button.onclick=()=>{reset();close();};
   return;
  }
  button.id='ride-start';button.textContent=q.start;
  function refresh(){
   const drop=stops.find(stop=>stop.key===choose.value);
   button.hidden=!drop;info.textContent=q.pick;
   if(!drop)return;
   const pickup=stops.filter(stop=>stop!==drop).sort((a,b)=>distance(s,a)-distance(s,b))[0];
   if(!pickup){group.hidden=true;return;}
   let meters;
   try{
    meters=routeLength(routeBetween(pickup,drop))+routeLength(routeBetween(s,pickup));
   }catch{
    button.hidden=true;info.textContent='⚠ '+pickup.name+' → '+drop.name;return;
   }
   info.textContent=pickup.name+' → '+drop.name+' · '+q.guide;
   button.onclick=()=>{
    driver=s;ride=createRide(pickup,drop,meters);
    select(pickup.key);world.setRidePassenger(ride);close();
   };
  }
  choose.addEventListener('change',refresh);refresh();
 }
 function result(){
  const q=text(),won=ride.phase==='completed';
  let report=won?'★ '+ride.score+' / 1000 · '+ride.time.toFixed(1)+' s':q[ride.reason];
  if(won){
   try{
    const data=read();
    if(record(data,city,ride)){
     localStorage.setItem(SAVE,JSON.stringify(data));
     const r=data.cities[city];
     report+=' · '+q.rides+' '+r.rides+' · '+q.best+' '+r.bestScore;
    }
   }catch{report+=' · '+q.storage;}
  }
  status.hidden=true;world.setRidePassenger(null);select(null);
  open(q[ride.phase],'<section id="ride-result"><h3></h3><p></p><div class="buttons"><button id="ride-again"></button><button id="ride-close"></button></div></section>');
  const box=document.getElementById('ride-result');
  box.querySelector('h3').textContent=ride.pickup.name+' → '+ride.destination.name;
  box.querySelector('p').textContent=report;
  const again=box.querySelector('#ride-again'),done=box.querySelector('#ride-close');
  again.textContent=q.again;again.onclick=()=>{reset();openMap();};
  done.textContent=q.done;done.onclick=()=>{reset();close();};
 }
 function update(dt){
  if(!current())return;
  const s=state();
  if(s!==driver||s.expedition.active||s.mission){reset();return;}
  if(!status.isConnected)document.getElementById('route-hud').append(status);
  const old=ride.phase;
  advanceRide(ride,s,dt);
  if(finished(ride)){result();return;}
  if(old!=='riding'&&ride.phase==='riding')select(ride.destination.key);
  world.setRidePassenger(ride);
  const q=text(),boarding=ride.phase==='waiting'||ride.phase==='boarding';
  const goal=boarding?ride.pickup:ride.destination;
  const near=distance(s,goal)<=RADIUS;
  const hint=!s.inCar?q.enter:near&&!ride.progress?q.stop:q[ride.phase];
  const clock=ride.progress?(2*(1-ride.progress)).toFixed(1):Math.ceil(ride.remaining);
  status.hidden=false;status.textContent=(boarding?'⇥ ':'⇤ ')+hint+' · '+clock+'s';
  status.title=goal.name;
 }
 return {controls,update,stop(){
  if(!current())return null;
  return (ride.phase==='waiting'||ride.phase==='boarding'?ride.pickup:ride.destination).name;
 },dispose(){status.remove();if(window.__RIDE__===diagnostics)delete window.__RIDE__;}};
}
