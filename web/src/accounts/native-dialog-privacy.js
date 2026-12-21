// Preserve each native game's open-dialog pause condition without leaving an
// invisible modal top layer that traps the account's Close/reopen controls.
export function createNativeDialogPrivacy(document,{host,canUseGame,pause=()=>{}}){
 let concealed=false;const parked=new Map(),window=document.defaultView;
 function park(){
  if(!concealed)return;
  for(const dialog of document.querySelectorAll('dialog[open]')){
   if(!dialog.matches(':modal'))continue;
   if(!parked.has(dialog))parked.set(dialog,dialog.returnValue);
   const value=dialog.returnValue;dialog.close(value);dialog.show();
  }
 }
 const observer=new MutationObserver(()=>{if(!concealed)return;if(!document.querySelector('dialog[open]')){try{pause();}catch{}}park();});
 observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 const contain=event=>{if(!canUseGame()&&!event.composedPath().includes(host))event.stopImmediatePropagation();};
 for(const type of ['keydown','keyup','keypress'])window.addEventListener(type,contain,{capture:true});
 return Object.freeze({conceal(){concealed=true;park();},reveal(){concealed=false;for(const [dialog,value]of parked){if(dialog.isConnected&&dialog.open&&!dialog.matches(':modal')){dialog.close(value);dialog.showModal();}}parked.clear();},dispose(){observer.disconnect();for(const type of ['keydown','keyup','keypress'])window.removeEventListener(type,contain,{capture:true});parked.clear();}});
}
