import {noticeWitness,witnessActive,witnessHub,witnessReady,witnessDecide,witnessHandoff} from './chapter.js';
import {hub} from './geography.js';

const lines={
 title:['Nia · On the record','Nia · Zu Protokoll','Nia · Ká kọ ohun tó ṣẹlẹ̀ sílẹ̀','Nia · Make we write am down'],
 trust:['Nia’s trust','Nias Vertrauen','Ìgbẹ́kẹ̀lé Nia','As Nia trust you'],
 pedestrian:['Someone saw the collision with the pedestrian.','Jemand hat den Zusammenstoß mit dem Fußgänger gesehen.','Ẹnì kan rí bí ọkọ ṣe kọlu ẹlẹ́sẹ̀ náà.','Somebody see as motor hit the person wey dey waka.'],
 traffic:['A witness saw the cars collide.','Jemand hat den Zusammenstoß der Autos gesehen.','Ẹlẹ́rìí kan rí bí àwọn ọkọ ṣe kọlu ara wọn.','Somebody see as the two motors jam.'],
 building:['A witness saw the car hit the building.','Jemand hat gesehen, wie der Wagen gegen das Gebäude fuhr.','Ẹlẹ́rìí kan rí bí ọkọ ṣe kọlu ilé náà.','Somebody see as motor jam the building.'],
 cleared:['Isaac, you stayed. That matters.','Isaac, du bist geblieben. Das zählt.','Isaac, o dúró. Ìyẹn ṣe pàtàkì.','Isaac, you stay there. That one matter.'],
 caught:['Isaac, the patrol had to stop you. Why didn’t you stop yourself?','Isaac, erst die Streife hat dich gestoppt. Warum hast du nicht selbst angehalten?','Isaac, ọlọ́pàá ló dá ọ dúró. Kí ló dé tí o kò dúró fúnra rẹ?','Isaac, na police stop you. Why you no stop by yourself?'],
 escaped:['Isaac, you got away. The witness is still waiting for an answer.','Isaac, du bist entkommen. Die Person vor Ort wartet noch auf eine Antwort.','Isaac, o sá lọ. Ẹlẹ́rìí náà ṣì ń retí ìdáhùn.','Isaac, you escape. The person wey see am still dey wait for answer.'],
 question:['I need your account. Can you also collect the witness recording at Jungfernstieg?','Ich brauche deinen Bericht. Kannst du auch die Zeugenaussage am Jungfernstieg abholen?','Mo fẹ́ gbọ́ ẹnu rẹ. Ṣé o tún lè lọ gba ohùn ẹlẹ́rìí tí a gbà sílẹ̀ ní Jungfernstieg?','I need your own side. You fit collect the witness recording for Jungfernstieg too?'],
 direct:['I’ll bring my account','Ich bringe meinen Bericht','Màá mú àlàyé mi wá','I go bring my own story'],
 verify:['I’ll collect the recording first','Ich hole zuerst die Aufnahme','Màá kọ́kọ́ lọ gba ohùn náà','I go collect the recording first'],
 collect:['Collect recording','Aufnahme abholen','Gba ohùn náà','Collect recording'],
 meet:['Give Nia the report','Bericht abgeben','Fi ìròyìn fún Nia','Give Nia report'],
 walk:['Get out at the marker','Am Ziel aussteigen','Bọ́ sílẹ̀ ní àmì náà','Come down for the mark'],
 return:['Recording collected. Take both accounts to Nia.','Aufnahme erhalten. Bring Nia beide Aussagen.','O ti gba ohùn náà. Gbé àlàyé méjèèjì lọ fún Nia.','You don collect am. Carry both stories go meet Nia.'],
 filed:['Now I have your side, Isaac. I’ll speak to the witness myself.','Jetzt kenne ich deine Sicht, Isaac. Ich spreche selbst mit der Person vor Ort.','Mo ti gbọ́ ẹnu rẹ, Isaac. Màá bá ẹlẹ́rìí náà sọ̀rọ̀ fúnra mi.','I don hear your side, Isaac. I go talk to the witness myself.'],
 both:['I’ve heard both accounts, Isaac. Thank you for going back.','Ich kenne jetzt beide Aussagen, Isaac. Danke, dass du zurückgegangen bist.','Mo ti gbọ́ ẹnu yín méjèèjì, Isaac. Ẹ ṣe tí o padà lọ.','I don hear both sides, Isaac. Thanks as you go back.'],
 cautious:['It’ll take time to trust you again.','Es dauert, bis ich dir wieder vertraue.','Yóò gba àkókò kí n tó tún gbẹ́kẹ̀ lé ọ.','E go take time before I trust you again.'],
 continue:['Continue','Weiter','Tẹ̀ síwájú','Continue'],
};
export function witnessText(s,key){
 const index={en:0,de:1,yo:2,pcm:3}[s.language];
 return lines[key][index];
}
function trustLine(s){return witnessText(s,'trust')+' '+s.story.witness.trust;}
export function witnessAction(s){
 if(!witnessActive(s))return null;
 if(s.story.witness.phase==='choice')return 'Nia';
 return witnessReady(s)?s.story.witness.phase==='verify'?witnessText(s,'collect'):'Nia':null;
}
export function witnessObjective(s){
 if(!witnessActive(s))return null;
 if(s.story.witness.phase==='choice')return witnessText(s,'title');
 const dest=witnessHub(s);
 if(witnessReady(s))return witnessText(s,dest==='jungfernstieg'?'collect':'meet');
 const point=hub(dest);
 if(s.inCar&&Math.hypot(s.x-point.x,s.z-point.z)<=5)return witnessText(s,'walk');
 const target=dest==='jungfernstieg'?witnessText(s,'collect')+' · Jungfernstieg':
  'Nia · '+(dest==='berliner-tor'?'Berliner Tor':'HafenCity');
 return target;
}
export function witnessPanel(s){
 if(s.city!=='hamburg'||!s.story.witness)return '';
 return '<p class="checkpoint-note">'+trustLine(s)+'</p>';
}

const offered=new WeakSet();
export function witnessFrame(s,ui){
 if(noticeWitness(s))ui.save();
 if(!witnessActive(s)||s.story.witness.phase!=='choice'||offered.has(s.story.witness))return;
 witnessInteract(s,ui);
}
export function witnessInteract(s,{open,close,toast,save}){
 if(!witnessAction(s))return false;
 const w=s.story.witness,t=k=>witnessText(s,k);
 if(w.phase==='choice'){
  offered.add(w);
  open(t('title'),'<p class="eyebrow">'+trustLine(s)+'</p><p class="modal-desc"><b>Nia</b> · '+
   t(w.outcome)+' '+t(w.kind)+' '+t('question')+'</p><div class="buttons">'+
   ['direct','verify'].map((key,i)=>'<button id="witness-'+key+'">Isaac · '+t(key)+' (+'+(i+1)+')</button>').join('')+'</div>');
  for(const key of ['direct','verify'])document.getElementById('witness-'+key).onclick=()=>{
   if(!witnessDecide(s,key))return;
   close();save();toast(witnessObjective(s));
  };
 }else{
  const before=w.phase;
  if(!witnessHandoff(s))return false;
  save();
  if(before==='verify')toast(t('return'));
  else{
   open(t('title'),'<p class="eyebrow">'+trustLine(s)+'</p><p class="modal-desc"><b>Nia</b> · '+
    t(before==='return'?'both':'filed')+(w.trust<0?' '+t('cautious'):'')+
    '</p><button class="primary" id="witness-finish">'+t('continue')+'</button>');
   document.getElementById('witness-finish').onclick=close;
  }
 }
 return true;
}
