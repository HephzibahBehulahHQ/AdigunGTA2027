import {createFreeDriveRoute} from './free-drive-route.js';
import {hub,routeBetween,routeLength} from './geography.js';
export const LANGUAGE_NAMES={en:'English',de:'Deutsch',yo:'Yorùbá',pcm:'Nigerian Pidgin'};
export const CHAPTER=[
 {id:'first-delivery',speaker:'Nia',hub:'hafencity',reward:2500,title:{en:'First wheels',de:'Die erste Fahrt',yo:'Ìrìn àjò àkọ́kọ́',pcm:'Your first run'},brief:{en:'Welcome to HafenCity. I am Nia, your dispatcher. Deliver this consignment to Jungfernstieg. Follow the actual street route and bring the car back in one piece.',de:'Willkommen in der HafenCity. Ich bin Nia, deine Disponentin. Bring diese Lieferung zum Jungfernstieg. Folge der Straßenroute und halte den Wagen heil.',yo:'Káàbọ̀ sí HafenCity. Nia ni mí, olùdarí iṣẹ́ rẹ. Gbé ẹrù yìí lọ sí Jungfernstieg. Tẹ̀lé ọ̀nà, kí ọkọ̀ sì má bàjẹ́.',pcm:'Welcome to HafenCity. Na Nia, your dispatcher, dey talk. Carry this package go Jungfernstieg. Follow the road and no wreck the motor.'}},
 {id:'motor-works',speaker:'Emil',hub:'hafencity',reward:0,title:{en:'Built to last',de:'Bereit für mehr',yo:'Mú ọkọ̀ rẹ lágbára',pcm:'Make your motor ready'},brief:{en:'Emil here. Bring your car to the HafenCity workshop. Pay for a repair and fit your first engine upgrade. A quick car is no use if it cannot finish the job.',de:'Hier ist Emil. Komm mit deinem Wagen zur Werkstatt in der HafenCity. Bezahle die Reparatur und baue das erste Motor-Upgrade ein. Schnell allein reicht nicht.',yo:'Emil ni mí. Mú ọkọ̀ rẹ wá sí ilé iṣẹ́ ọkọ̀ ní HafenCity. San owó àtúnṣe, kí o sì mú ẹ́ńjìnnì rẹ sunwọ̀n sí i.',pcm:'Na Emil. Bring your motor come HafenCity workshop. Pay for repair and add your first engine upgrade. Speed no help if motor no fit finish work.'}},
 {id:'rival-run',speaker:'Kade',hub:'jungfernstieg',reward:3500,title:{en:'A name on the street',de:'Ein Name auf der Straße',yo:'Orúkọ rere ní ìlú',pcm:'Make dem know your name'},brief:{en:'I am Kade. You have a tuned car; now prove you can drive it. Race from Jungfernstieg to Berliner Tor. Three rivals. One finish. First place earns the next contract.',de:'Ich bin Kade. Dein Wagen ist getunt. Jetzt zeig, dass du fahren kannst. Vom Jungfernstieg zum Berliner Tor. Drei Gegner, ein Ziel. Nur der Sieg zählt.',yo:'Kade ni mí. Ọkọ̀ rẹ ti dára; fi hàn pé o mọ bí a ṣe ń wakọ̀. Dije láti Jungfernstieg sí Berliner Tor. O gbọ́dọ̀ dé àkọ́kọ́.',pcm:'Na Kade. You don tune motor; now show say you sabi drive. Race from Jungfernstieg reach Berliner Tor. Three rivals. You must come first.'}},
 {id:'last-light',speaker:'Nia',hub:'berliner-tor',reward:5500,title:{en:'Last light delivery',de:'Lieferung im letzten Licht',yo:'Ìfiránṣẹ́ ní ìrọ̀lẹ́',pcm:'Last light delivery'},brief:{en:'Your last delivery starts at Berliner Tor. Get the consignment back to HafenCity. A patrol is looking for this vehicle. Finish the route, lose the pursuit, and I will pay enough for your first safehouse.',de:'Die letzte Lieferung beginnt am Berliner Tor. Bring die Fracht zurück in die HafenCity. Eine Streife sucht den Wagen. Schaffe die Route und schüttle die Verfolger ab. Danach reicht dein Geld fürs erste Zuhause.',yo:'Ìfiránṣẹ́ tó kẹ́yìn bẹ̀rẹ̀ ní Berliner Tor. Gbé ẹrù padà sí HafenCity. Ọlọ́pàá ń wá ọkọ̀ yìí. Parí ọ̀nà, kí o sì sá kúrò lọ́wọ́ wọn.',pcm:'This last delivery start for Berliner Tor. Carry the package back HafenCity. Patrol dey find this motor. Finish the route and lose the tail; your pay go help buy safehouse.'}},
 {id:'first-home',speaker:'Mara',hub:'hafencity',reward:0,title:{en:'A place of your own',de:'Dein eigenes Zuhause',yo:'Ilé tirẹ',pcm:'Your own place'},brief:{en:'I am Mara. You have earned your place in HafenCity. Reach the property office and buy your first safehouse for ten thousand. Your chapter will be complete, and City Operator contracts will open.',de:'Ich bin Mara. Du hast dir deinen Platz in der HafenCity verdient. Komm zum Immobilienbüro und kaufe dein erstes Zuhause für zehntausend. Dann ist das Kapitel geschafft und die City-Operator-Aufträge werden freigeschaltet.',yo:'Mara ni mí. O ti ṣiṣẹ́ takuntakun ní HafenCity. Dé ọ́fíìsì ilé, kí o ra ilé ààbò rẹ fún ẹgbẹ̀rún mẹ́wàá. Lẹ́yìn náà, iṣẹ́ tuntun yóò ṣí sílẹ̀.',pcm:'Na Mara. You don earn your place for HafenCity. Come property office and buy your safehouse for ten thousand. Chapter go complete and City Operator work go open.'}}
];
export function chapterState(){return {step:0,active:false,repaired:false,upgraded:false,reputation:0,completed:false};}
export function chapterText(s,key='title'){const row=CHAPTER[Math.min(s.story.step,4)];return row[key][s.language]||row[key].en;}
export function workshop(){const p=hub('hafencity');return {x:p.x,z:p.z};}
export function safehouse(){const p=hub('hafencity');return {x:p.x,z:p.z};}
export function chapterRoute(step){const a=step===2?'jungfernstieg':step===3?'berliner-tor':'hafencity',b=step===2?'berliner-tor':step===3?'hafencity':'jungfernstieg';return routeBetween(hub(a),hub(b));}
export function chapterSpec(step){const row=CHAPTER[step],points=chapterRoute(step),length=routeLength(points);return {id:10001+step,storyStep:step,title:row.title.en,type:step===2?'race':step===3?'getaway':'delivery',points,seconds:Math.ceil(length/8)+90,reward:row.reward,hold:0,stars:step===3?2:0};}
export function storyTarget(s){if(s.city!=='hamburg')return null;if(!s.story.active)return witnessRoute(s)[0]||null;if([1,4].includes(s.story.step))return s.navigation?.[s.navIndex||0]||(s.story.step===1?workshop():safehouse());return s.mission?.points[s.mission.index]||null;}
export function characterFor(s){return CHAPTER[Math.min(s.story.step,4)].speaker;}
export function cityOperatorSpec(level,from){
 const keys=['hafencity','jungfernstieg','berliner-tor'],start=keys[(level-1)%3];let end=keys[level%3];
 if(from&&Math.hypot(from.x-hub(end).x,from.z-hub(end).z)<100)end=keys[(level+1)%3];
 const points=routeBetween(from||hub(start),hub(end));
 return {id:level,type:level%3===0?'getaway':level%3===2?'race':'delivery',title:'City Operator',points,seconds:Math.ceil(routeLength(points)/9)+90,reward:1700+level*80,hold:0,stars:level%3===0?2:0};
}

// Fictional Hamburg side story. Do not mix trust with chapter reputation,
// which is derived from completed main missions when restoring a save.
const outcomes=['cleared','caught','escaped'],kinds=['pedestrian','traffic','building'];
const states=['choice','direct','verify','return','filed'];
const routes=new WeakMap();
const trust=n=>Math.max(-10,Math.min(10,n));
export function restoreWitness(savedStory,freshStory){
 const w=savedStory.witness;
 if(w===undefined)return true;
 if(!w||!outcomes.includes(w.outcome)||!kinds.includes(w.kind)||!states.includes(w.phase)||
  !Number.isInteger(w.trust)||trust(w.trust)!==w.trust)return false;
 freshStory.witness={phase:w.phase,outcome:w.outcome,kind:w.kind,trust:w.trust};
 return true;
}
export function noticeWitness(s){
 const i=s.incident;
 if(s.city!=='hamburg'||s.expedition||!i||i.storyHandled||!outcomes.includes(i.phase)||!kinds.includes(i.kind))return false;
 i.storyHandled=true;
 const previous=s.story.witness;
 const score=trust((previous?.trust??0)+({cleared:1,caught:-1,escaped:-2})[i.phase]);
 // A second incident affects trust but cannot silently discard a promised handoff.
 if(previous&&previous.phase!=='filed'&&previous.phase!=='choice')previous.trust=score;
 else s.story.witness={kind:i.kind,outcome:i.phase,phase:'choice',trust:score};
 return true;
}
export function witnessActive(s){
 return s.city==='hamburg'&&!s.expedition&&!s.story.active&&!s.mission&&!s.exploration&&!s.incident&&
  !!s.story.witness&&s.story.witness.phase!=='filed';
}
export function witnessHub(s){
 if(!witnessActive(s)||s.story.witness.phase==='choice')return null;
 return s.story.witness.phase==='verify'?'jungfernstieg':s.story.step===3?'berliner-tor':'hafencity';
}
export function witnessRoute(s){
 const id=witnessHub(s);
 if(!id)return [];
 let route=routes.get(s);
 if(!route){route=createFreeDriveRoute();routes.set(s,route);}
 const goal=hub(id),r=route.update(s,goal);
 return r.arrived?[goal]:r.points;
}
export function witnessTrace(s){
 const id=witnessHub(s);
 if(!id)return null;
 if(!routes.has(s))routes.set(s,createFreeDriveRoute());
 return routes.get(s).trace(s,hub(id));
}
export function witnessReady(s){
 const key=witnessHub(s);
 if(!key||s.inCar)return false;
 const goal=hub(key);
 return Math.hypot(s.x-goal.x,s.z-goal.z)<=7;
}
export function witnessDecide(s,choice){
 if(!witnessActive(s)||s.story.witness.phase!=='choice'||!['direct','verify'].includes(choice))return false;
 s.story.witness.phase=choice;
 return true;
}
export function witnessHandoff(s){
 if(!witnessReady(s))return false;
 const w=s.story.witness;
 if(w.phase==='verify')w.phase='return';
 else{
  w.trust=trust(w.trust+(w.phase==='return'?2:1));
  w.phase='filed';
 }
 return true;
}
