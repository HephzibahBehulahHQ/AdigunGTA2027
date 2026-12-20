export const SAVE='adigun.harbour-pulse.v1';
export const keys=['D','F','J','K'];
export const charts=[
 {pattern:'01320231',bpm:60,window:.30,need:6},
 {pattern:'0213310201123230',bpm:88,window:.21,need:13},
 {pattern:'012321030232101320131032',bpm:115,window:.15,need:21}
];
export const empty=()=>({version:1,language:'en',level:0,sound:true,best:[0,0,0],wins:[0,0,0]});
export function parse(raw){
 try{
  if(typeof raw!=='string'||raw.length>2048)return null;
  const r=JSON.parse(raw);
  if(r.version!==1||!['en','de','yo','pcm'].includes(r.language)||![0,1,2].includes(r.level)||typeof r.sound!=='boolean')return null;
  for(const a of [r.best,r.wins])if(!Array.isArray(a)||a.length!==3||!a.every(v=>Number.isSafeInteger(v)&&v>=0))return null;
  if(charts.some((c,i)=>r.best[i]>100*c.pattern.length||!!r.wins[i]!==!!r.best[i]||r.best[i]&&r.best[i]<60*c.need))return null;
  return {version:1,language:r.language,level:r.level,sound:r.sound,best:r.best,wins:r.wins};
 }catch{return null;}
}
export function game(level){
 return {level,phase:'ready',time:0,index:0,hits:0,combo:0,score:0,feedback:'',feedbackUntil:0,
  lifts:keys.map(()=>({height:0,speed:0}))};
}
export function cue(s){
 const c=charts[s.level];
 return {corner:Number(c.pattern[s.index]),remaining:2+s.index*60/c.bpm-s.time};
}
export function start(s){
 if(s.phase==='running')return;
 if(s.phase==='paused'){s.phase='running';return;}
 Object.assign(s,game(s.level),{phase:'running'});
}
function judge(s,points){
 const c=charts[s.level];
 s.index++;
 s.combo=points?s.combo+1:0;
 if(points)s.hits++;
 s.score+=points;
 s.feedback=points===100?'perfect':points?'hit':'miss';
 s.feedbackUntil=s.time+.32;
 if(s.index===c.pattern.length)s.phase=s.hits>=c.need?'won':'lost';
}
export function press(s,corner){
 if(s.phase!=='running'||!Number.isInteger(corner)||corner<0||corner>3)return;
 const q=cue(s),c=charts[s.level];
 if(q.remaining>60/c.bpm-.01||q.remaining<-c.window)return;
 s.lifts[corner].speed=8;
 judge(s,q.corner===corner&&Math.abs(q.remaining)<=c.window?(Math.abs(q.remaining)<.095?100:60):0);
}
export function advance(s,seconds){
 if(s.phase!=='running'||!Number.isFinite(seconds)||seconds<=0)return;
 s.time+=seconds;
 const c=charts[s.level];
 while(s.phase==='running'&&cue(s).remaining < -c.window)judge(s,0);
 for(let t=Math.min(seconds,1);t>0;t-=.008){
  const dt=Math.min(.008,t);
  for(const spring of s.lifts){
   spring.speed-=(spring.height*62+spring.speed*4)*dt;
   spring.height+=spring.speed*dt;
   if(spring.height<0||spring.height>.82){
    spring.height=Math.max(0,Math.min(.82,spring.height));
    spring.speed*=-.23;
   }
  }
 }
}
export function bodyPose(s){
 const [a,b,c,d]=s.lifts.map(l=>l.height);
 return {y:(a+b+c+d)/4,x:Math.atan((a+c-b-d)/10),z:Math.atan((c+d-a-b)/7.6)};
}