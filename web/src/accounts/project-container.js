// Additive named-project format. Original raw native saves/importer remain intact.
import{nativeProjectDocument,validateNativeProject,projectTitle,nativeFilename}from'./native-project.js';
export const PROJECT_CONTAINER_FORMAT='AdigunGTA2027/native-project';
export const PROJECT_CONTAINER_FILE_LIMIT=69632;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const bytes=value=>new TextEncoder().encode(value).length;
export function createProjectContainer(snapshot,{id=crypto.randomUUID(),title}={}){
 const native=nativeProjectDocument(snapshot);if(!native||!uuid.test(id||''))throw Error('invalid-project-container');
 const value={format:PROJECT_CONTAINER_FORMAT,version:1,id,title:projectTitle(title),workspace:'training',snapshot:native.snapshot};
 if(bytes(JSON.stringify(value)+'\n')>PROJECT_CONTAINER_FILE_LIMIT)throw Error('project-container-too-large');return value;
}
export function validateProjectContainer(value){
 try{if(!value||value.format!==PROJECT_CONTAINER_FORMAT||value.version!==1||value.workspace!=='training'||Object.keys(value).sort().join(',')!=='format,id,snapshot,title,version,workspace')return null;return createProjectContainer(value.snapshot,{id:value.id,title:value.title});}catch{return null;}
}
export function renameProjectContainer(value,title){const prior=validateProjectContainer(value);if(!prior)throw Error('invalid-project-container');return createProjectContainer(prior.snapshot,{id:prior.id,title});}
export function copyProjectContainer(value,{id=crypto.randomUUID(),title=value?.title}={}){const prior=validateProjectContainer(value);if(!prior||id===prior.id)throw Error('invalid-project-copy');return createProjectContainer(prior.snapshot,{id,title});}
export function projectContainerFilename(title){return nativeFilename(title).replace(/\.json$/,'.gta-project.json');}
export function exportProjectContainer(value){const valid=validateProjectContainer(value);if(!valid)throw Error('invalid-project-container');return JSON.stringify(valid)+'\n';}
// Caller must supply the preserved, verified row identity/title or an explicitly
// selected legacy file's new identity/title. No automatic legacy browser adoption.
export function upgradeLegacyProject(value,{id,title}={}){const legacy=validateNativeProject(value)||nativeProjectDocument(value);if(!legacy||!id)throw Error('legacy-project-metadata-required');return createProjectContainer(legacy.snapshot,{id,title});}
export function importProjectContainer(text,legacyMetadata){
 if(typeof text!=='string'||bytes(text)>PROJECT_CONTAINER_FILE_LIMIT)throw Error('invalid-project-container');let value;try{value=JSON.parse(text);}catch{throw Error('invalid-project-container');}
 const valid=validateProjectContainer(value);if(valid)return valid;
 if(value?.format===PROJECT_CONTAINER_FORMAT)throw Error('invalid-project-container');
 return upgradeLegacyProject(value,legacyMetadata);
}
