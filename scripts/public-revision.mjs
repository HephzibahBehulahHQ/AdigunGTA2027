import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {join,relative} from 'node:path';
export function publicRevision(root){
 const hash=createHash('sha256');
 function visit(folder){for(const entry of readdirSync(folder,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){const path=join(folder,entry.name);if(entry.isDirectory())visit(path);else if(entry.isFile()){hash.update(relative(root,path).split('\\').join('/'));hash.update('\0');hash.update(createHash('sha256').update(readFileSync(path)).digest());}}}
 visit(root);return hash.digest('hex').slice(0,20);
}
