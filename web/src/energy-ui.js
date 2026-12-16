import {electric,energyLevel,serviceQuote,refillEnergy} from './vehicle-energy.js';
import {hamburg} from './geography.js';
import {ENERGY_TEXT,energyText} from './energy-text.js';
import {LANGUAGES,setLanguage} from './languages.js';
export function energyPoint(s){const p=s.city==='hamburg'?hamburg().spawn:[0,112];return {x:p[0],z:p[1]};}
export function energyLabel(s){const t=energyText(s);return `${electric(s)?t.ev:t.fuel} ${Math.ceil(energyLevel(s))}%`;}
export function energyMenu({state:s,open,save}){
 const t=energyText(s),point=energyPoint(s),q=serviceQuote(s,point);
 open(t.title,`<label class="form-row">${t.language}<select id="energy-language">${Object.entries(LANGUAGES).map(([k,name])=>`<option value="${k}">${name}</option>`).join('')}</select></label><p class="modal-desc">${t.description}<br>${Math.round(Math.hypot(s.x-point.x,s.z-point.z))} m · ${energyLabel(s)}</p><p>${t.pricing}</p><p>${t[q.reason]||t.ready}</p><div class="buttons"><button id="energy-refill" ${q.reason==='ok'?'':'disabled'}>${electric(s)?t.charge:t.refuel} +${q.amount.toFixed(1)}% · $${q.cost}</button></div><p class="region-note">${t.reserve}</p>`);
 const language=document.getElementById('energy-language');language.value=s.language;
 language.onchange=async()=>{if(!Object.hasOwn(ENERGY_TEXT,language.value))return;s.language=language.value;setLanguage(s.language);await save();energyMenu({state:s,open,save});};
 document.getElementById('energy-refill').onclick=async()=>{if(refillEnergy(s,point).reason==='ok')await save();energyMenu({state:s,open,save});};
}
