import{accountCopy}from'./copy.js';
import{validateSave,snapshot}from'../simulation.js';
export function nativeSnapshotFromState(state){return snapshot(state);}
export const NATIVE_PROJECT_FORMAT='AdigunGTA2027/native-game';
export const NATIVE_SAVE_FILE_LIMIT=65536;
// First native project workspace: the actual original training-city save format.
// Other scenes retain their own autosave/export until an adapter is verified.
export function nativeProjectDocument(value){
 try{
  if(!value||value.city!=='legacy')return null;
  const state=validateSave(value);if(!state)return null;
  const result={format:NATIVE_PROJECT_FORMAT,version:1,workspace:'training',snapshot:snapshot(state)};
  return new TextEncoder().encode(JSON.stringify(result.snapshot,null,2)+'\n').length<=NATIVE_SAVE_FILE_LIMIT?result:null;
 }catch{return null;}
}
export function validateNativeProject(document){
 if(!document||document.format!==NATIVE_PROJECT_FORMAT||document.version!==1||document.workspace!=='training'||Object.keys(document).sort().join(',')!=='format,snapshot,version,workspace')return null;
 return nativeProjectDocument(document.snapshot);
}
export function exportNativeProjectFile(document){const valid=validateNativeProject(document);if(!valid)throw Error('invalid-native-project');return JSON.stringify(valid.snapshot,null,2)+'\n';}
export function importNativeProjectFile(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>NATIVE_SAVE_FILE_LIMIT)throw Error('invalid-native-project');let value;try{value=JSON.parse(text);}catch{throw Error('invalid-native-project');}const valid=nativeProjectDocument(value);if(!valid)throw Error('invalid-native-project');return valid;}
export function projectTitle(value){if(typeof value!=='string'||!value.trim()||value.trim().length>120||/[\u0000-\u001f]/.test(value))throw Error('invalid-project-title');return value.trim();}
export function nativeFilename(title){let base=projectTitle(title).replace(/[<>:"/\\|?*]/g,'-');if(/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(base))base='Project-'+base;if(new TextEncoder().encode(base).length>200)throw Error('native-filename-too-long');return base+'.json';}
// Invoke directly from a click handler. Cancellation never writes or falls back.
export async function saveNativeProjectFile(title,document,{picker,download,assertCurrent,locale='en'}={}){
 if(typeof assertCurrent!=='function')throw Error('native-owner-check-required');const name=nativeFilename(title),data=exportNativeProjectFile(document);assertCurrent();
 if(typeof picker!=='function'){if(typeof download!=='function')throw Error('file-download-unavailable');await download(new Blob([data],{type:'application/json'}),name);assertCurrent();return{destination:'download',name};}
 const selected=picker({suggestedName:name,types:[{description:accountCopy(locale,'nativefiletype'),accept:{'application/json':['.json']}}]});
 const handle=await selected;assertCurrent();const writable=await handle.createWritable();
 try{assertCurrent();await writable.write(data);assertCurrent();await writable.close();assertCurrent();return{destination:'file',name:handle.name};}catch(error){try{await writable.abort();}catch{}throw error;}
}
