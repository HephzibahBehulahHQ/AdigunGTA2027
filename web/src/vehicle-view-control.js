const COPY={
 en:{change:"Drive as",stop:"Park your car to switch drivers",police:"Finish the incident report first",cockpit:'Cockpit',enter:'View driver',restore:'Restore previous camera',unavailable:'Enter your car to view the driver.'},
 de:{change:"Fahren als",stop:"Zum Wechseln im Auto anhalten",police:"Erst den Vorfall abschließen",cockpit:'Cockpit',enter:'Fahrer ansehen',restore:'Vorherige Kamera wiederherstellen',unavailable:'Steige ein, um den Fahrer anzusehen.'},
 yo:{change:"Wakọ̀ gẹ́gẹ́ bí",stop:"Dúró nínú ọkọ̀ láti pààrọ̀ awakọ̀",police:"Parí ọ̀rọ̀ ọlọ́pàá kọ́kọ́",cockpit:'Ojú awakọ̀',enter:'Wo awakọ̀',restore:'Dá kámẹ́rà tẹ́lẹ̀ padà',unavailable:'Wọ ọkọ̀ rẹ láti wo awakọ̀.'},
 pcm:{change:"Drive as",stop:"Park your motor to change driver",police:"Settle police matter first",cockpit:'Driver seat',enter:'See driver',restore:'Bring back former camera',unavailable:'Enter your car make you see driver.'}
};
export function driverLock(state){
 if(state.wanted||state.incident||(state.story?.witness&&state.story.witness.phase!=="filed"))return "police";
 if(!state.inCar||Math.abs(state.speed)>.1||state.health<=0||state.vehicle<=0)return "stop";
 return null;
}
export function addVehicleViewControl(world,state,close,save){
 if(!world?.toggleVehicleView)return;
 const copy=COPY[state.language],host=document.querySelector('#modal-body .menu-grid, #modal-body .buttons');if(!copy||!host)return;
 for(const view of ['vehicle','cockpit']){
  const active=world.getCamera()===view,button=document.createElement('button');
  button.id=view+'-view';button.type='button';
  button.textContent=active?copy.restore:view==='vehicle'?copy.enter:copy.cockpit;
  button.disabled=!active&&!state.inCar;
  button.title=button.disabled?copy.unavailable:button.textContent;
  button.onclick=()=>{world.toggleVehicleView(view);close();};
  host.append(button);
 }
 if(state.city==='legacy'||!save)return;
 const next=state.driver==='hephzibah'?'Isaac':'Hephzibah';
 const swap=document.createElement('button'),lock=driverLock(state);
 swap.id='change-driver';swap.type='button';
 swap.disabled=!!lock;
 swap.textContent=lock?copy[lock]:copy.change+' · '+next;
 swap.onclick=async()=>{
  if(driverLock(state)||swap.disabled)return;
  swap.disabled=true;
  const previous=state.driver;
  state.driver=next.toLowerCase();
  if(!await save()){
   state.driver=previous;
   swap.disabled=false;
   return;
  }
  if(swap.isConnected)close();
 };
 host.append(swap);
}
