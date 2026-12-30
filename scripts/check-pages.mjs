import {readFile,readdir,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
async function verify(path){
 const info=await stat('dist/'+path);
 if(info.isDirectory()){for(const name of await readdir('dist/'+path))await verify(path+'/'+name);}
 else assert.ok((await readFile('dist/'+path)).equals(await readFile(path)),'Published file differs from the verified build: '+path);
}
for(const path of ['index.html','tower.html','relay.html','quay.html','bounce.html','freight.html','watch.html','gallery.html','race.html','scenarios.html','berlin.html','frankfurt.html','lubeck.html','bremen.html','hannover.html','schwerin.html','potsdam.html','bridge.html','salvage.html','release.json','manifest.webmanifest','app-icon-192.png','app-icon-512.png','assets','brand','licenses','maps','photos','voices','characters'])await verify(path);
assert.equal((await readFile('.nojekyll','utf8')).length,0);
const release=JSON.parse(await readFile('release.json','utf8'));
assert.equal(release.product,'AdigunGTA2027');
assert.equal(release.publicAssetRevision,JSON.parse(await readFile('dist/release.json','utf8')).publicAssetRevision,'Public data revision differs from the production build');
assert.match(release.sourceCommit,/^[0-9a-f]{40}$/);
assert.equal((await readFile('CNAME','utf8')).trim(),'adigungta2027.hephzibahbehulah.com');
console.log('Main/root Pages files match the production game build; domain and release marker are present.');
