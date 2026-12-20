const COPY={
 en:{cockpit:'Cockpit',enter:'View driver',restore:'Restore previous camera',unavailable:'Enter your car to view the driver.'},
 de:{cockpit:'Cockpit',enter:'Fahrer ansehen',restore:'Vorherige Kamera wiederherstellen',unavailable:'Steige ein, um den Fahrer anzusehen.'},
 yo:{cockpit:'Ojú awakọ̀',enter:'Wo awakọ̀',restore:'Dá kámẹ́rà tẹ́lẹ̀ padà',unavailable:'Wọ ọkọ̀ rẹ láti wo awakọ̀.'},
 pcm:{cockpit:'Driver seat',enter:'See driver',restore:'Bring back former camera',unavailable:'Enter your car make you see driver.'}
};
// An on-demand view control: no permanent HUD area and no gameplay/save mutation.
export function addVehicleViewControl(world,state,close){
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
}
