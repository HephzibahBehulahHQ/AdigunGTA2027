// Use each existing scene's own pause control; never replace its simulation/clock.
export function pauseNativeGame(document){
 if(document.querySelector('dialog[open]'))return true;
 const button=document.getElementById('pause')||document.getElementById('menu');
 if(!button||button.disabled||typeof button.click!=='function')return false;
 try{button.click();return true;}catch{return false;}
}
