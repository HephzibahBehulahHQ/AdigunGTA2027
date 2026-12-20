// A storage lease belongs to one verified document owner. It never follows a later login.
export const PRIVATE_PREFIX='hb-adigungta2027-private-v1:';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function createPrivateStorage(raw,{now=Date.now}={}){
 let owner=null,epoch=null,expiresAt=0,suspended=true,retired=false;
 function assert(){if(suspended||retired||now()>=expiresAt)throw new DOMException('Verified game owner required','SecurityError');}
 function prefix(){assert();return PRIVATE_PREFIX+owner+':';}
 function keys(){const p=prefix(),result=[];for(let i=0;i<raw.length;i++){const key=raw.key(i);if(key?.startsWith(p))result.push(key.slice(p.length));}return result;}
 const storage=Object.freeze({
  get length(){return keys().length;},
  key(index){return keys()[index]??null;},
  getItem(key){return raw.getItem(prefix()+String(key));},
  setItem(key,value){raw.setItem(prefix()+String(key),String(value));},
  removeItem(key){raw.removeItem(prefix()+String(key));},
  clear(){for(const key of keys())raw.removeItem(prefix()+key);}
 });
 return Object.freeze({storage,
  verify(identity){
   const valid=identity?.step==='signed-in'&&uuid.test(identity.userID)&&uuid.test(identity.identityEpoch)&&Number.isFinite(identity.remainingMs)&&identity.remainingMs>0;
   if(!valid){suspended=true;return false;}
   if(retired||(owner!==null&&(owner!==identity.userID||epoch!==identity.identityEpoch))){retired=true;suspended=true;return false;}
   owner=identity.userID;epoch=identity.identityEpoch;expiresAt=now()+identity.remainingMs;suspended=false;return true;
  },
  suspend(){suspended=true;},
  retire(){retired=true;suspended=true;},
  get owner(){return suspended||retired?null:owner;}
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
