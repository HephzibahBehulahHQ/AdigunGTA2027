import{privateStorageLease}from'./private-storage.js';import{nativeProjectDocument,nativeSnapshotFromState}from'./native-project.js';
export function createNativeProjectSource(lease){
 let source=null;
 function context(){if(lease.remainingMs<=0)throw new DOMException('Native owner unavailable','SecurityError');return{owner:lease.owner,epoch:lease.identityEpoch,guest:lease.isGuest,guestContinuity:lease.guestContinuity,generation:lease.generation};}
 const binding=context();
 function check(captured,{operation=false}={}){const next=context();if(captured.owner!==next.owner||captured.epoch!==next.epoch||captured.guest!==next.guest||(operation&&captured.generation!==next.generation))throw new DOMException('Native owner changed','AbortError');}
 function knownGuest(){if(!source?.context.guest||!source.context.guestContinuity||lease.guestContinuity!==source.context.guestContinuity)throw new DOMException('Guest continuity unavailable','SecurityError');}
 return Object.freeze({captureKnownGuestDraft(){knownGuest();const document=nativeProjectDocument(source.readSnapshot());knownGuest();if(!document)throw Error('unsupported-native-workspace');return{document,assertCurrent:knownGuest};},register(readSnapshot){if(typeof readSnapshot!=='function')throw Error('invalid-native-source');source={readSnapshot,context:binding};},capture(){if(!source)throw Error('native-source-unavailable');check(source.context);const document=nativeProjectDocument(source.readSnapshot());check(source.context);if(!document)throw Error('unsupported-native-workspace');const current=context();return{document,assertCurrent:()=>check(current,{operation:true}),assertSameOwner:()=>check(current)};}});
}
let current;
export function prepareNativeProjectSource(){if(typeof __PRODUCT_ACCOUNTS_ENABLED__==='undefined'||__PRODUCT_ACCOUNTS_ENABLED__!==true)return;current??=createNativeProjectSource(privateStorageLease());}
export function registerNativeProjectSource(readSnapshot){if(typeof __PRODUCT_ACCOUNTS_ENABLED__==='undefined'||__PRODUCT_ACCOUNTS_ENABLED__!==true)return;if(current)current.register(readSnapshot);}
export function currentNativeProjectSource(){if(!current)throw Error('native-source-unavailable');return current;}

// The game already exposes this read-only diagnostic contract; do not edit its engine.
export function registerExistingNativeSnapshot(windowObject){registerNativeProjectSource(()=>{if(typeof windowObject.__ADIGUN_DIAGNOSTICS__!=='function')throw Error('native-source-unavailable');return nativeSnapshotFromState(windowObject.__ADIGUN_DIAGNOSTICS__().state);});}
