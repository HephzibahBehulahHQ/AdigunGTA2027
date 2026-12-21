// Test-only helpers. No production service or mailbox URL is accepted.
const origins={app:'https://127.0.0.1:5443',provider:'https://127.0.0.1:5444',mailpit:'http://127.0.0.1:54324'};
export function isolatedOrigin(kind,value){
 const expected=origins[kind];if(!expected||typeof value!=='string')throw Error('Missing isolated test origin');
 const url=new URL(value);if(url.origin!==expected||url.pathname!=='/'||url.search||url.hash||url.username||url.password)throw Error('External or unexpected test origin refused');
 return expected;
}
export function syntheticRecipient(value){return typeof value==='string'&&/^gta-[ab]-[a-f0-9-]+@gta-native\.invalid$/.test(value);}
export function messageIDsFor(messages,email){
 if(!syntheticRecipient(email)||!Array.isArray(messages))throw Error('Non-test mailbox or invalid Mailpit response refused');
 return new Set(messages.filter(message=>message.To?.some(to=>to.Address?.toLowerCase()===email)).map(message=>message.ID).filter(id=>typeof id==='string'&&/^[a-zA-Z0-9-]+$/.test(id)));
}
export function extractTestCode(message){
 const html=typeof message?.HTML==='string'?message.HTML:'';
 const value=html.match(/<strong>\s*([0-9]{6,10})\s*<\/strong>/i)?.[1];
 if(!value)throw Error('Expected isolated OTP template was not received');return value;
}
export function createMailpit(url,{fetcher=fetch}={}){
 const origin=isolatedOrigin('mailpit',url);
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 async function messages(){const response=await fetcher(origin+'/api/v1/messages',{cache:'no-store'});if(!response.ok)throw Error('Isolated mailbox unavailable');const body=await response.json();if(!Array.isArray(body.messages))throw Error('Invalid isolated mailbox index');return body.messages;}
 return Object.freeze({async ids(email){return messageIDsFor(await messages(),email);},async code(email,before){
  if(!(before instanceof Set))throw Error('Mail delivery boundary required');
  const deadline=Date.now()+20000;
  while(Date.now()<deadline){const ids=messageIDsFor(await messages(),email),id=[...ids].find(value=>!before.has(value));if(id){const response=await fetcher(origin+'/api/v1/message/'+encodeURIComponent(id),{cache:'no-store'});if(!response.ok)throw Error('Isolated message unavailable');return {id,code:extractTestCode(await response.json())};}await wait(100);}
  throw Error('Isolated email delivery deadline exceeded');
 }});
}

// Node HTTP/2 compatibility requests contain pseudoheaders; Fetch Headers must not.
export function nativeRequestHeaders(values){
 const result=new Headers();
 for(const [name,value]of Object.entries(values)){
  if(name.startsWith(':')||value===undefined)continue;
  result.set(name,Array.isArray(value)?value.join(name.toLowerCase()==='cookie'?'; ':','):value);
 }
 result.set('CF-Connecting-IP','127.0.0.1');return result;
}

// Plan new test actions within the real disposable limiter window; never retry a
// failed action or change the configured limit to make acceptance pass.
export function rateWindowDelay(timestamps,{now,periodMs=60000,limit=12,reserve}){
 if(!Number.isFinite(now)||!Number.isSafeInteger(reserve)||reserve<1||reserve>limit)throw Error('invalid-rate-budget');
 const live=timestamps.filter(value=>value>now-periodMs).sort((a,b)=>a-b);
 const expire=live.length+reserve-limit;return expire>0?Math.max(1,live[expire-1]+periodMs+1-now):0;
}
