const COPY={
 en:{enter:'View driver',restore:'Restore previous camera',unavailable:'Enter your car to view the driver.'},
 de:{enter:'Fahrer ansehen',restore:'Vorherige Kamera wiederherstellen',unavailable:'Steige ein, um den Fahrer anzusehen.'},
 yo:{enter:'Wo awakọ̀',restore:'Dá kámẹ́rà tẹ́lẹ̀ padà',unavailable:'Wọ ọkọ̀ rẹ láti wo awakọ̀.'},
 pcm:{enter:'See driver',restore:'Bring back former camera',unavailable:'Enter your car make you see driver.'}
};
// An on-demand view control: no permanent HUD area and no gameplay/save mutation.
export function addVehicleViewControl(world,state,close){
 if(!world?.toggleVehicleView)return;
 const copy=COPY[state.language],host=document.querySelector('#modal-body .menu-grid, #modal-body .buttons');if(!copy||!host)return;
 const active=world.getCamera()==='vehicle',button=document.createElement('button');button.id='vehicle-view';button.type='button';button.textContent=active?copy.restore:copy.enter;button.disabled=!active&&!state.inCar;button.title=button.disabled?copy.unavailable:button.textContent;
 button.onclick=()=>{world.toggleVehicleView();close();};host.append(button);
}
