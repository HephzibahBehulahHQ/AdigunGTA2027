// Product-local coordinator. Stored markers deny access only; the server grants it.
const DENY='hb-adigungta2027-account-denied-v1';
export function createAccountController({storage,lease,fetcher=fetch,onBeforeSuspend=()=>{},onSuspend=()=>{},onIdentity=()=>{},onGuest=()=>{},onNotice=()=>{},notify=()=>{},schedule=setTimeout,cancel=clearTimeout,denyCookie=()=>{if(globalThis.document)document.cookie='__Host-adigungta2027-local-signout=1; Path=/; Max-Age=43200; Secure; SameSite=Lax'}}){
 let generation=0,request=null,identity=null,denied=false,expiryTimer=null;
 try{denied=storage.getItem(DENY)==='1';}catch{denied=true;}
 const suspend=()=>{if(expiryTimer!==null){cancel(expiryTimer);expiryTimer=null;}generation++;request?.abort();request=null;try{onBeforeSuspend();}catch{}lease.suspend();try{onSuspend();}catch{}};
 async function post(body){const mine=++generation;request?.abort();const abort=new AbortController();request=abort;try{const response=await fetcher('/api/account',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:abort.signal});const result=await response.json();if(mine!==generation)throw new DOMException('Stale account response','AbortError');if(!response.ok){const error=new Error(result.error||'account-unavailable');error.status=response.status;error.retryAfter=response.headers.get('Retry-After');throw error;}return result;}finally{if(mine===generation)request=null;}}
 function arm(result){expiryTimer=schedule(()=>{identity=null;suspend();onNotice('expired');},Math.min(lease.remainingMs,2147483647));expiryTimer?.unref?.();}
 function accept(result,{fresh=false}={}){if(result.step==='guest'){identity=null;if(result.remainingMs>0&&lease.verifyGuest(result)){arm(result);onGuest(result);}return result;}if(result.step!=='signed-in')return result;if(denied&&!fresh)return{step:'guest',remainingMs:0,trialAvailable:false};if(fresh){try{storage.removeItem(DENY);denied=false;}catch{denied=true;throw Error('account-unavailable');}}if(!lease.verify(result)){onNotice('fresh');return result;}identity=result;arm(result);onIdentity(result);return result;}
 return Object.freeze({
  async restore(){suspend();const result=await post({step:'guest',allowStart:false});return accept(result);},
  async startGuest(){suspend();return accept(await post({step:'guest',allowStart:true}));},
  begin(mode,email,password){suspend();return post({step:'begin',mode,email,password});},
  async verify(challengeID,code){const result=await post({step:'verify',challengeID,code});return accept(result,{fresh:true});},
  async signout(){suspend();lease.retire();identity=null;denied=true;let persisted=false;try{denyCookie();}catch{}try{storage.setItem(DENY,'1');persisted=true;}catch{}notify();try{const result=await post({step:'sign-out'});onNotice(result.remoteRevocationConfirmed===true?(persisted?'signedout':'signedout-storage'):(persisted?'out':'out-storage'));return result;}catch(error){onNotice(persisted?'out':'out-storage');throw error;}},
  peerChanged(){suspend();lease.retire();identity=null;denied=true;onNotice('fresh');},
  suspend,
  get identity(){return identity;}
 });
}
