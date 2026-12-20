import{privateStorageLease}from'./private-storage.js';import{nativeProjectDocument}from'./native-project.js';
export function createNativeProjectSource(lease){
 let source=null;
 function context(){if(lease.remainingMs<=0)throw new DOMException('Native owner unavailable','SecurityError');return{owner:lease.owner,epoch:lease.identityEpoch,guest:lease.isGuest,generation:lease.generation};}
 function check(captured,{operation=false}={}){const next=context();if(captured.owner!==next.owner||captured.epoch!==next.epoch||captured.guest!==next.guest||(operation&&captured.generation!==next.generation))throw new DOMException('Native owner changed','AbortError');}
 return Object.freeze({register(readSnapshot){if(typeof readSnapshot!=='function')throw Error('invalid-native-source');source={readSnapshot,context:context()};},capture(){if(!source)throw Error('native-source-unavailable');check(source.context);const document=nativeProjectDocument(source.readSnapshot());check(source.context);if(!document)throw Error('unsupported-native-workspace');const current=context();return{document,assertCurrent:()=>check(current,{operation:true}),assertSameOwner:()=>check(current)};}});
}
let current;
export function registerNativeProjectSource(readSnapshot){if(typeof __PRODUCT_ACCOUNTS_ENABLED__==='undefined'||__PRODUCT_ACCOUNTS_ENABLED__!==true)return;current??=createNativeProjectSource(privateStorageLease());current.register(readSnapshot);}
export function currentNativeProjectSource(){if(!current)throw Error('native-source-unavailable');return current;}
