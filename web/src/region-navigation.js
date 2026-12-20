// Local sourced map; presentation only. Never changes mission, car or save state.
import {createRideUI} from './ride-ui.js';
import {createFreeDriveRoute} from './free-drive-route.js';
import {hamburg,roadDistance,routeLength} from './geography.js';
const words={en:['Map','You are here','Destination','Mission route','North','Close map','Road route; obey signals and watch pedestrians.'],de:['Karte','Du bist hier','Ziel','Missionsroute','Norden','Karte schließen','Straßenroute; Signale beachten und auf Fußgänger achten.'],yo:['Máàpù','O wà níbí','Ibi tí o ń lọ','Ọ̀nà iṣẹ́','Àríwá','Pa máàpù dé','Ọ̀nà ojú pópó; tẹ̀lé àmì, kí o sì ṣọ́ àwọn arìnrìn-àjò.'],pcm:['Map','Na here you dey','Where you dey go','Mission road','North','Close map','Road route; obey traffic light and watch people wey dey waka.']};
export function mapProjection(bounds,width,height,padding=20){const [lo,hi]=bounds,scale=Math.min((width-2*padding)/(hi[0]-lo[0]),(height-2*padding)/(hi[1]-lo[1])),ox=(width-(hi[0]-lo[0])*scale)/2,oy=(height-(hi[1]-lo[1])*scale)/2;return p=>[ox+(p.x-lo[0])*scale,oy+(p.z-lo[1])*scale];}
export function remainingRoute(state){const points=state.mission?.points||[];return [{x:state.x,z:state.z},...points.slice(state.mission?.index||0)];}
export function createRegionNavigation({city,world,state,stopKey,open,close,showMiniMap=true,routeForHub=null,positionForRoute=null,hubLabel=null,describe=null,mapNote=null}){
 const panel=document.createElement('button');panel.id='navigation';panel.className='navigation-mini';panel.type='button';const mini=document.createElement('canvas');mini.width=300;mini.height=150;const label=document.createElement('span');panel.append(mini,label);if(showMiniMap)document.getElementById('studio').append(panel);
 let zoom=1,panX=0,panY=0,drag=null;let large=null,detail=null,at=0,selected=null,freePath=[],freeFrom=null,freeIssue=null;
 function destination(s){return s.expedition.active?stopKey(s):selected;}
 const freeDrive=createFreeDriveRoute();
 function guidance(s){
  if(s.expedition.active||!selected||routeForHub)return null;
  const [x,z]=map.hubs[selected].point;
  const result=freeDrive.update(s,{x,z});
  freeIssue=result.issue;
  return result;
 }
 function path(s){
  const position=positionForRoute?positionForRoute(s):s;
  if(s.expedition.active)return positionForRoute?[{x:position.x,z:position.z},...(s.mission?.points||[]).slice(s.mission?.index||0)]:remainingRoute(s);
  if(!selected)return [];
  if(!routeForHub){
   freePath=guidance(s).points;
  }else if(!freeFrom||Math.hypot(position.x-freeFrom.x,position.z-freeFrom.z)>15){
   freeFrom={x:position.x,z:position.z};
   try{
    const result=routeForHub(s,selected);
    freePath=result.points||[];
    freeIssue=result.available?null:result.reason;
   }catch{freePath=[];freeIssue='unreachable';}
  }
  return freePath.length?[{x:position.x,z:position.z},...freePath]:[];
 }
 const map=hamburg(),base=document.createElement('canvas');base.width=1000;base.height=650;const bc=base.getContext('2d'),project=mapProjection(map.bounds,1000,650);
 bc.fillStyle='#0b1720';bc.fillRect(0,0,1000,650);
 const polygon=(points,color)=>{if(!points.length)return;bc.beginPath();points.forEach((v,i)=>{const [x,y]=project({x:v[0],z:v[1]});i?bc.lineTo(x,y):bc.moveTo(x,y);});bc.closePath();bc.fillStyle=color;bc.fill();};
 for(const water of map.water||[])polygon(water,'#164e68');for(const park of map.parks||[])polygon(park.p,'#254a35');
 for(const r of map.roads){const a=project({x:map.nodes[r.a][0],z:map.nodes[r.a][1]}),b=project({x:map.nodes[r.b][0],z:map.nodes[r.b][1]});bc.beginPath();bc.moveTo(...a);bc.lineTo(...b);bc.strokeStyle=r.drive===false?'#344754':'#73808a';bc.lineWidth=r.drive===false?1:2;bc.stroke();}
 // Sourced named roads; reduce overlapping labels without inventing businesses/addresses.
 const occupied=new Set(),named=new Set();bc.font='12px sans-serif';bc.fillStyle='#dae5ee';for(const r of map.roads){if(!r.name||r.name===r.kind||named.has(r.name))continue;const a=map.nodes[r.a],b=map.nodes[r.b];if(Math.hypot(a[0]-b[0],a[1]-b[1])<35)continue;const [x,y]=project({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2}),cell=Math.floor(x/150)+','+Math.floor(y/35);if(occupied.has(cell))continue;occupied.add(cell);named.add(r.name);bc.fillText(r.name,x,y);}
 function paint(canvas,s){const ctx=canvas.getContext('2d'),small=canvas.width<400,w=1000,h=650,p=project,scale=Math.min(canvas.width/w,canvas.height/h);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate((canvas.width-w*scale)/2,(canvas.height-h*scale)/2);ctx.scale(scale,scale);if(!small){ctx.translate(500+panX,325+panY);ctx.scale(zoom,zoom);ctx.translate(-500,-325);}ctx.drawImage(base,0,0);const route=path(s);if(route.length>1){ctx.beginPath();route.forEach((v,i)=>{const xy=p(v);i?ctx.lineTo(...xy):ctx.moveTo(...xy);});ctx.strokeStyle='#ffd454';ctx.lineWidth=small?9:3;ctx.stroke();}for(const [key,hub]of Object.entries(map.hubs)){const [x,y]=p({x:hub.point[0],z:hub.point[1]});ctx.beginPath();ctx.arc(x,y,key===destination(s)?(small?18:6):(small?10:3),0,Math.PI*2);ctx.fillStyle=key===destination(s)?'#ffd454':'#c6d6e0';ctx.fill();if(!small){ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff';ctx.fillText(hubLabel?hubLabel(key):hub.name,x+9,y-8);}}const [x,y]=p(s);ctx.save();ctx.translate(x,y);ctx.rotate(-s.heading);if(small)ctx.scale(3,3);ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(-5,6);ctx.lineTo(5,6);ctx.closePath();ctx.fillStyle='#34e8ff';ctx.fill();ctx.restore();ctx.font='bold 14px sans-serif';ctx.fillStyle='#fff';ctx.fillText('N ↑',w-40,20);ctx.restore();}
 function description(s){if(describe)return describe(s,{key:destination(s),path:path(s),freeIssue});const t=words[s.language]||words.en,hub=map.hubs[destination(s)],points=path(s),distance=points.length>1?Math.ceil(routeLength(points))+' m':freeIssue?({en:'Route unavailable',de:'Keine Route',yo:'Kò sí ọ̀nà',pcm:'No road reach there'}[s.language]):(!s.expedition.active&&hub?'✓':'—');return `${t[1]}: ${roadDistance(s).street}${hub?` · ${t[2]}: ${hub.name} (${hub.sourceStreet}) · ${distance}`:''}`;}
 function select(key){
  selected=key;freeFrom=null;freeIssue=null;freeDrive.clear();
 }
 const rides=city&&world?createRideUI({city,world,map,state,open,close,select,openMap:()=>panel.onclick()}):null;
 panel.onclick=()=>{if(routeForHub)freeFrom=null;const s=state(),t=words[s.language]||words.en;zoom=1;panX=panY=0;open(t[0],'<div id="navigation-map-host"></div>');const host=document.getElementById('navigation-map-host');large=document.createElement('canvas');large.id='navigation-map';large.width=1000;large.height=650;large.style.cssText='width:100%;height:auto;max-height:55dvh;object-fit:contain';large.setAttribute('role','img');detail=document.createElement('p');const note=document.createElement('p');note.textContent=mapNote?mapNote(s):t[6];const done=document.createElement('button');done.textContent=t[5];done.onclick=close;const choose=document.createElement('select');choose.id='navigation-destination';choose.setAttribute('aria-label',t[2]);const prompt=new Option(t[2],'');choose.add(prompt);for(const [key,h]of Object.entries(map.hubs))choose.add(new Option(hubLabel?hubLabel(key):h.name,key));choose.value=destination(s)||'';choose.disabled=s.expedition.active;choose.onchange=()=>{select(choose.value||null);paint(large,state());detail.textContent=description(state());large.setAttribute('aria-label',detail.textContent);};const controls=document.createElement('div');controls.className='buttons';for(const [id,glyph,factor]of [['map-zoom-in','+',1.5],['map-zoom-out','−',1/1.5],['map-fit','⊡',0]]){const b=document.createElement('button');b.id=id;b.textContent=glyph;const labels={en:['Zoom in','Zoom out','Fit map'],de:['Vergrößern','Verkleinern','Ganze Karte'],yo:['Sún máàpù wọlé','Sún máàpù jáde','Gbogbo máàpù'],pcm:['Make map bigger','Make map smaller','Show full map']};b.title=b.ariaLabel=labels[s.language||'en'][factor===1.5?0:factor?1:2];b.onclick=()=>{zoom=factor?Math.max(1,Math.min(6,zoom*factor)):1;if(!factor)panX=panY=0;paint(large,state());};controls.append(b);}large.style.touchAction='none';large.onpointerdown=e=>{large.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,px:panX,py:panY};};large.onpointermove=e=>{if(!drag)return;const rect=large.getBoundingClientRect();panX=Math.max(-500*zoom,Math.min(500*zoom,drag.px+(e.clientX-drag.x)*1000/rect.width));panY=Math.max(-325*zoom,Math.min(325*zoom,drag.py+(e.clientY-drag.y)*650/rect.height));paint(large,state());};large.onpointerup=large.onpointercancel=()=>{drag=null;};const credit=document.createElement('a');credit.href='https://www.openstreetmap.org/copyright';credit.target='_blank';credit.rel='noopener noreferrer';credit.textContent='© OpenStreetMap · ODbL';credit.style.cssText='display:block;font-size:11px;margin:8px 0';host.append(choose,controls,large,detail,note,credit,done);rides?.controls(choose);paint(large,s);large.setAttribute('aria-label',description(s));detail.textContent=description(s);};
 const keydown=e=>{if(e.code==='KeyM'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!document.querySelector('dialog[open]')){e.preventDefault();panel.onclick();}};addEventListener('keydown',keydown);
 function roadTrace(s){
  if(!selected||s.expedition.active)return null;
  const [x,z]=map.hubs[selected].point;
  if(!routeForHub)return freeDrive.trace(s,{x,z});
  path(s);
  if(freeIssue||freePath.length<2||Math.hypot(s.x-x,s.z-z)<6)return null;
  // Berlin keeps the directed route from the map, including one-way links.
  let index=1,best=Infinity,length=0;
  for(let i=1;i<freePath.length&&length<35;i++){
   const a=freePath[i-1],b=freePath[i],dx=b.x-a.x,dz=b.z-a.z;
   const t=Math.max(0,Math.min(1,((s.x-a.x)*dx+(s.z-a.z)*dz)/(dx*dx+dz*dz||1)));
   const d=Math.hypot(a.x+dx*t-s.x,a.z+dz*t-s.z);
   if(d<best){best=d;index=i;}
   length+=Math.hypot(dx,dz);
  }
  return {points:freePath,index};
 }
 return {guidance,roadTrace,rideStop:()=>rides?.stop(),updateRide:dt=>rides?.update(dt),status(){return {selected,freeIssue};},open(){panel.onclick();},addMenuControl(){const host=document.querySelector('#modal-body .buttons');if(!host)return;const button=document.createElement('button');button.id='open-map';button.type='button';button.textContent=words[state().language][0];button.title='M · '+button.textContent;button.onclick=panel.onclick;host.append(button);},target(){const s=state(),key=destination(s);if(!key||s.expedition.active&&s.expedition.phase!=='handoff')return null;const p=map.hubs[key].point;return {x:p[0],z:p[1]};},update(now){if(!showMiniMap&&!large?.isConnected)return;if(now-at<150)return;at=now;const s=state(),t=words[s.language]||words.en;paint(mini,s);label.textContent=t[0];panel.title=description(s);panel.setAttribute('aria-label',`${t[0]} · ${description(s)}`);if(large?.isConnected){paint(large,s);detail.textContent=description(s);large.setAttribute('aria-label',detail.textContent);}},dispose(){rides?.dispose();removeEventListener('keydown',keydown);panel.remove();base.width=base.height=1;}};
}
