// Source preparation check, not a mission or a published region entry.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {checkRegionSource} from './check-region-source.mjs';
export function checkBremenSource(map) {
 const result=checkRegionSource(map,['ostertor','tiefer','wall']);
 return {...result,status:'Source driving feasibility only; no Bremen mission, menu entry or published destination'};
}
if(process.argv[1]===fileURLToPath(import.meta.url)) {
 const bytes=fs.readFileSync(new URL('../public/maps/bremen.json',import.meta.url));
 const result={checkedAt:new Date().toISOString(),mapSha256:createHash('sha256').update(bytes).digest('hex'),...checkBremenSource(JSON.parse(bytes))};
 fs.writeFileSync(new URL('../docs/geography/bremen-driving.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result));
}
