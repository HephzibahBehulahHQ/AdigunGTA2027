// A client epoch only denies stale work. The server verifies all authority.
export function createWorkspaceClient(lease,{fetcher=fetch,onAuthorityLost=()=>{}}={}){
 const owner=lease.owner,epoch=lease.identityEpoch;
 if(!owner||!epoch||lease.remainingMs<=0)throw new DOMException('Verified workspace owner required','SecurityError');
 function current(){if(lease.remainingMs<=0||lease.owner!==owner||lease.identityEpoch!==epoch)throw new DOMException('Workspace owner unavailable','SecurityError');return lease.generation;}
 function check(generation){if(current()!==generation)throw new DOMException('Workspace operation suspended','AbortError');}
 return Object.freeze({async request(operation,input={}){
  const generation=current(),abort=new AbortController();
  const unsubscribe=lease.subscribe?.(()=>abort.abort())||(()=>{});
  try{
   check(generation);
   const response=await fetcher('/api/workspace',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-Account-Epoch':epoch},body:JSON.stringify({operation,input}),signal:abort.signal});
   const body=await response.json();check(generation);
   if(!response.ok){
    const error=new Error(body.error||'workspace-unavailable');error.status=response.status;
    if(response.status===401||response.status===403||body.error==='account-changed')onAuthorityLost();
    throw error;
   }
   if(body.userID!==owner||body.identityEpoch!==epoch){onAuthorityLost();throw new DOMException('Workspace account changed','SecurityError');}
   check(generation);return body.value;
  }finally{unsubscribe();}
 }});
}
