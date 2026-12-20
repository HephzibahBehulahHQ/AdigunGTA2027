// Original console-style navigation over the existing live city renderer.
export function setupLandingMenu({settings,onLanguage}){
 const $=id=>document.getElementById(id),welcome=$('welcome'),panel=$('console-panel');let context=null,muted=false,serial=0,lastPad=0;
 function visible(){return !welcome.hidden&&!$('modal').open;}
 function sound(kind='focus'){if(muted||!context)return;const now=context.currentTime,osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.setValueAtTime(kind==='select'?660:kind==='back'?260:440,now);osc.frequency.exponentialRampToValueAtTime(kind==='select'?990:kind==='back'?180:560,now+.07);gain.gain.setValueAtTime(.035,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.12);osc.connect(gain).connect(context.destination);osc.start(now);osc.stop(now+.13);osc.onended=()=>{osc.disconnect();gain.disconnect();};}
 async function unlock(){if(muted)return;try{context||=new AudioContext();await context.resume();}catch{}}
 function entries(){return [...panel.querySelectorAll('button,a')].filter(e=>!e.hidden&&!e.closest('[hidden]')&&!e.disabled);}
 function choose(e){for(const item of entries())item.classList.toggle('selected',item===e);}
 function move(delta,vertical=false){
  const grid=$('console-cities');
  if(vertical&&!grid.hidden&&getComputedStyle(grid).display==='grid')delta*=2;
  const list=entries();const i=list.indexOf(document.activeElement);const next=list[(i+delta+list.length)%list.length];next?.focus();}
 function submenu(open){$('console-main').hidden=open;$('console-cities').hidden=!open;$('console-play').setAttribute('aria-expanded',String(open));panel.classList.remove('arriving');void panel.offsetWidth;panel.classList.add('arriving');(open?$('start'):$('console-play')).focus();}
 $('console-play').onclick=()=>submenu(true);$('console-back').onclick=()=>{sound('back');submenu(false);};$('landing-settings').onclick=settings;
 $('landing-sound').onclick=async()=>{if(!context&&!muted){await unlock();sound('select');}else muted=!muted;$('landing-sound').setAttribute('aria-pressed',String(!muted));$('landing-sound').classList.toggle('muted',muted);};
 welcome.addEventListener('pointerdown',unlock,{capture:true});welcome.addEventListener('keydown',unlock,{capture:true});
 panel.addEventListener('focusin',e=>{if(e.target.matches('button,a')){choose(e.target);sound();}});panel.addEventListener('pointerover',e=>{const el=e.target.closest('button,a');if(el&&panel.contains(el)&&!el.classList.contains('selected')){choose(el);sound();}});welcome.addEventListener('click',e=>{if(e.target.closest('button,a')){unlock();sound('select');}});
 addEventListener('keydown',e=>{if(!visible()||e.target.matches('select,input'))return;if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(['ArrowDown','ArrowRight'].includes(e.key)?1:-1,['ArrowDown','ArrowUp'].includes(e.key));}if(e.key==='Escape'&&!$('console-cities').hidden){e.preventDefault();submenu(false);}if(e.key==='Enter'&&document.activeElement===document.body){e.preventDefault();entries()[0]?.focus();}});
 // Browser-standard gamepad mapping: D-pad/left stick, A selects, B returns.
 function gamepad(now){if(visible()){const pad=[...(navigator.getGamepads?.()||[])].find(Boolean);if(pad&&now-lastPad>220){const vertical=(pad.buttons[13]?.pressed||pad.axes[1]>.6)?1:(pad.buttons[12]?.pressed||pad.axes[1]<-.6)?-1:0;const horizontal=pad.buttons[15]?.pressed||pad.axes[0]>.6?1:pad.buttons[14]?.pressed||pad.axes[0]<-.6?-1:0;
 if(vertical||horizontal){move(vertical||horizontal,!!vertical);lastPad=now;}else if(pad.buttons[0]?.pressed){unlock();if(!panel.contains(document.activeElement))entries()[0]?.focus();else document.activeElement.click();lastPad=now;}else if(pad.buttons[1]?.pressed&&!$('console-cities').hidden){submenu(false);sound('back');lastPad=now;}}}requestAnimationFrame(gamepad);}requestAnimationFrame(gamepad);
 $('landing-language').addEventListener('change',()=>onLanguage?.());
 window.__ADIGUN_LANDING__=()=>({submenu:!$('console-cities').hidden,sound:{unlocked:!!context,state:context?.state||'locked',muted},selected:panel.querySelector('.selected')?.id,transitions:serial});
 new MutationObserver(()=>{if(!welcome.hidden){serial++;panel.classList.remove('arriving');void panel.offsetWidth;panel.classList.add('arriving');}}).observe(welcome,{attributes:true,attributeFilter:['hidden']});
 panel.classList.add('arriving');
}
