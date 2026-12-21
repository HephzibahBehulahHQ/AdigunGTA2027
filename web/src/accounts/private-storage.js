// A storage lease belongs to one verified document owner. It never follows a later login.
export const PRIVATE_PREFIX='hb-adigungta2027-private-v1:';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function createPrivateStorage(raw,{now=Date.now}={}){
 let owner=null,epoch=null,expiresAt=0,suspended=true,retired=false,kind=null,generation=0,guestContinuity=null;
 const guestValues=new Map(),listeners=new Set();
 function notify(){for(const listener of listeners)try{listener();}catch{}}
 function active(){if(suspended||retired||now()>=expiresAt)throw new DOMException('Verified game access required','SecurityError');return kind;}
 function prefix(){active();if(kind!=='account')throw new DOMException('Verified game owner required','SecurityError');return PRIVATE_PREFIX+owner+':';}
 function keys(){if(active()==='guest')return [...guestValues.keys()];const p=prefix(),result=[];for(let i=0;i<raw.length;i++){const key=raw.key(i);if(key?.startsWith(p))result.push(key.slice(p.length));}return result;}
 const storage=Object.freeze({
  get length(){return keys().length;},
  key(index){return keys()[index]??null;},
  getItem(key){return active()==='guest'?(guestValues.get(String(key))??null):raw.getItem(prefix()+String(key));},
  setItem(key,value){if(active()==='guest')guestValues.set(String(key),String(value));else raw.setItem(prefix()+String(key),String(value));},
  removeItem(key){if(active()==='guest')guestValues.delete(String(key));else raw.removeItem(prefix()+String(key));},
  clear(){if(active()==='guest')guestValues.clear();else for(const key of keys())raw.removeItem(prefix()+key);}
 });
 return Object.freeze({storage,
  verify(identity){
   const valid=identity?.step==='signed-in'&&uuid.test(identity.userID)&&uuid.test(identity.identityEpoch)&&Number.isFinite(identity.remainingMs)&&identity.remainingMs>0;
   if(!valid){suspended=true;return false;}
   if(retired||kind==='guest'||(owner!==null&&(owner!==identity.userID||epoch!==identity.identityEpoch))){retired=true;suspended=true;return false;}
   kind='account';owner=identity.userID;epoch=identity.identityEpoch;expiresAt=now()+identity.remainingMs;suspended=false;return true;
  },
  verifyGuest(result){
   const valid=result?.step==='guest'&&Number.isFinite(result.remainingMs)&&result.remainingMs>0&&result.remainingMs<=240000;
   if(!valid){suspended=true;return false;}
   if(retired||kind==='account'){retired=true;suspended=true;return false;}
   const deadline=now()+result.remainingMs;
   expiresAt=kind==='guest'?Math.min(expiresAt,deadline):deadline;
   if(expiresAt<=now()){retired=true;suspended=true;return false;}
   guestContinuity??=Symbol('current-document-guest');kind='guest';suspended=false;return true;
  },
  suspend(){generation++;suspended=true;notify();},
  retire(){generation++;retired=true;suspended=true;notify();},
  get remainingMs(){return suspended||retired?0:Math.max(0,expiresAt-now());},
  subscribe(listener){if(typeof listener!=='function')throw Error('invalid-native-listener');listeners.add(listener);return()=>listeners.delete(listener);},
  get guestContinuity(){return kind==='guest'&&!retired?guestContinuity:null;},
  get requiresReload(){return retired;},
  get generation(){return generation;},
  get identityEpoch(){return suspended||retired||now()>=expiresAt||kind!=='account'?null:epoch;},
  get owner(){return suspended||retired||now()>=expiresAt||kind!=='account'?null:owner;},
  get isGuest(){return !suspended&&!retired&&kind==='guest'&&now()<expiresAt;}
 });
}
const enabled=typeof __PRODUCT_ACCOUNTS_ENABLED__!=='undefined'&&__PRODUCT_ACCOUNTS_ENABLED__===true;
let lease;
const rawStorage=new Proxy({}, {get(_target,key){const storage=globalThis.localStorage;const value=Reflect.get(storage,key,storage);return typeof value==='function'?value.bind(storage):value;}});
export function gameStorage(){
 if(!enabled)return globalThis.localStorage;
 lease??=createPrivateStorage(rawStorage);
 return lease.storage;
}
export function privateStorageLease(){if(!enabled)throw Error('Product accounts are not activated');lease??=createPrivateStorage(rawStorage);return lease;}
// Resolve lazily so disabled/denied browser storage keeps native exception semantics.
export const nativeStorage=new Proxy({}, {get(_target,key){const storage=gameStorage();const value=Reflect.get(storage,key,storage);return typeof value==='function'?value.bind(storage):value;}});
export const accountBrowserStorage=rawStorage;
