// Read-only public HTTPS transport with normal CA validation; never fixture game responses.
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const exec=promisify(execFile);
export async function get(url){const marker='\n_HB_HTTP_TYPE_83d4_';const {stdout}=await exec('curl',['-fLsS','--retry','2','--retry-delay','1','--compressed','--max-time','60','--write-out',marker+'%{content_type}',url],{encoding:'buffer',maxBuffer:24*1024*1024});const i=stdout.lastIndexOf(Buffer.from(marker));if(i<0)throw Error('Missing HTTPS metadata');return {body:stdout.subarray(0,i),contentType:stdout.subarray(i+marker.length).toString()};}
export async function configure(context,origin){await context.route(origin+'/**',async route=>{try{const r=await get(route.request().url());await route.fulfill({status:200,body:r.body,contentType:r.contentType});}catch{await route.abort();}});}
