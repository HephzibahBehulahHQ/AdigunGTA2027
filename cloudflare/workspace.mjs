import{validateProjectContainer}from'../web/src/accounts/project-container.js';
// Product-local private workspace proposal. The existing account Worker is unrouted.
import {verifiedWorkspaceRequest} from './account.mjs';
import {validateNativeProject,projectTitle} from '../web/src/accounts/native-project.js';
const oversized=Symbol('workspace-body-limit');
const actions=new Set(['profile-read','profile-write','project-list','project-read','project-save','project-rename','project-delete']);
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const reply=(status,value)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','Vary':'Origin, Cookie'}});
export function validateWorkspaceInput(operation,input){
 if(!actions.has(operation)||!input||typeof input!=='object'||Array.isArray(input))throw Error('invalid-workspace-request');
 const value=structuredClone(input);
 if(['project-read','project-rename','project-delete'].includes(operation)&&!uuid.test(value.id||''))throw Error('invalid-project-id');
 if(['project-save','project-rename'].includes(operation))value.title=projectTitle(value.title);
 if(operation==='project-save'){
  const named=validateProjectContainer(value.document),document=named||validateNativeProject(value.document);if(named&&(named.title!==value.title||value.id&&named.id!==value.id))throw Error('native-project-metadata-mismatch');if(!document)throw Error('invalid-native-project');value.document=document;
  if(value.id!==null&&value.id!==undefined&&!uuid.test(value.id))throw Error('invalid-project-id');
 }
 if(['project-rename','project-delete'].includes(operation)||operation==='project-save'&&value.id){if(!Number.isSafeInteger(value.expectedRevision)||value.expectedRevision<1)throw Error('project-revision-required');}
 if(operation==='profile-write'){
  if(typeof value.displayName!=='string'||value.displayName.trim().length>80||/[\u0000-\u001f]/.test(value.displayName))throw Error('invalid-profile');value.displayName=value.displayName.trim();
  if(!Number.isSafeInteger(value.expectedRevision)||value.expectedRevision<0)throw Error('profile-revision-required');
  if(value.avatar!==undefined&&value.avatar!==null){
   const {mime,base64}=value.avatar;if(!['image/png','image/jpeg','image/webp'].includes(mime)||typeof base64!=='string'||base64.length>349528||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64))throw Error('invalid-avatar');
   const bytes=Uint8Array.from(atob(base64),char=>char.charCodeAt(0)),head=Array.from(bytes.slice(0,12),byte=>byte.toString(16).padStart(2,'0')).join('');
   if(!bytes.length||bytes.length>262144||!(mime==='image/png'&&head.startsWith('89504e470d0a1a0a')||mime==='image/jpeg'&&head.startsWith('ffd8ff')||mime==='image/webp'&&head.startsWith('52494646')&&head.slice(16)==='57454250'))throw Error('invalid-avatar');
  }
 }
 // Authority never comes from client-supplied identity fields.
 if(['owner','userID','user_id','email','identityEpoch'].some(key=>key in value))throw Error('client-owner-forbidden');
 return value;
}
async function readBody(request){
 const reader=request.body?.getReader();if(!reader)return null;const blocks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1048576){await reader.cancel();return oversized;}blocks.push(value);}}finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const value of blocks){bytes.set(value,offset);offset+=value.byteLength;}
 try{return JSON.parse(new TextDecoder().decode(bytes));}catch{return null;}
}
export default {async fetch(request,env){
 const url=new URL(request.url);if(url.pathname!=='/api/workspace')return reply(404,{error:'not-found'});
 if(request.method!=='POST')return reply(405,{error:'method-not-allowed'});
 if(request.headers.get('Origin')!==url.origin)return reply(403,{error:'origin-required'});
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply(415,{error:'json-required'});
 if(!env.ACCOUNT_LIMITER||typeof env.ACCOUNT_SECRET!=='string'||env.ACCOUNT_SECRET.length<32||!env.SUPABASE_URL||!env.SUPABASE_PUBLISHABLE_KEY)return reply(503,{error:'workspace-unavailable'});
 try{
  if(new URL(env.SUPABASE_URL).protocol!=='https:')return reply(503,{error:'workspace-unavailable'});
  if(!(await env.ACCOUNT_LIMITER.limit({key:'workspace:'+request.headers.get('CF-Connecting-IP')})).success)return reply(429,{error:'wait-and-retry'});
  const body=await readBody(request);if(body===oversized)return reply(413,{error:'request-too-large'});if(!body)return reply(400,{error:'invalid-workspace-request'});
  let input;try{input=validateWorkspaceInput(body.operation,body.input);}catch{return reply(400,{error:'invalid-workspace-request'});}
  const result=await verifiedWorkspaceRequest(request,env,body.operation,input);if(!result)return reply(401,{error:'verified-account-required'});
  if(result.changed)return reply(409,{error:'account-changed'});
  const data=await result.response.json();if(result.response.ok)return reply(200,{value:data,userID:result.userID,identityEpoch:result.identityEpoch});
  if(data.code==='42501'||[401,403].includes(result.response.status))return reply(403,{error:'verified-account-required'});
  if(data.code==='P0002')return reply(404,{error:'project-not-found'});
  if(data.code==='40001')return reply(409,{error:'revision-conflict'});
  if(data.code==='22023')return reply(400,{error:'invalid-workspace-request'});
  if(data.code==='P0001')return reply(409,{error:'project-limit'});
  return reply(503,{error:'workspace-unavailable'});
 }catch{return reply(503,{error:'workspace-unavailable'});}
}};
