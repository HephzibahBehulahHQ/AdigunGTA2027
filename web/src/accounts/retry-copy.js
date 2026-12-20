import {accountCopy} from './copy.js';
// Display only the actual credible server header. Never invent a countdown.
export function accountRetryCopy(locale,value,now=Date.now()){
 if(typeof value!=='string')return '';
 if(/^\d{1,6}$/.test(value)&&Number(value)<=86400)return ' '+accountCopy(locale,'retryseconds').replace('{value}',String(Number(value)));
 const date=Date.parse(value);
 if(!/^\d+$/.test(value)&&Number.isFinite(date)&&date>=now-60000&&date<=now+604800000)return ' '+accountCopy(locale,'retryat').replace('{value}',new Date(date).toISOString());
 return '';
}
