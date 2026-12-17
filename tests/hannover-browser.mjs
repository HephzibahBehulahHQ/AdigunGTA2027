// Full candidate gate: compiled presentation, save recovery and normal-clock mission.
import {spawn} from 'node:child_process';
const origin=process.env.HANNOVER_TEST_ORIGIN||'http://127.0.0.1:4210';
const server=process.env.HANNOVER_TEST_ORIGIN?null:spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4210','--strictPort'],{stdio:'ignore'});
try{if(server){let ready=false;for(let i=0;i<100;i++){try{if((await fetch(origin+'/hannover.html')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}if(!ready)throw Error('Hannover compiled preview did not start');}
 for(const script of ['hannover-presentation-browser.mjs','hannover-save-browser.mjs','hannover-native-browser.mjs'])await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['tests/'+script],{env:{...process.env,HANNOVER_TEST_ORIGIN:origin},stdio:'inherit'});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error(script+' failed: '+code)));});
 console.log('Hannover compiled presentation/save/native mission gate passed');
}finally{server?.kill();}
