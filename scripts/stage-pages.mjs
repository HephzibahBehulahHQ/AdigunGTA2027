import {cp,rm,writeFile,readFile} from 'node:fs/promises';
const html=await readFile('dist/index.html','utf8');
if(!html.includes('/assets/')||html.includes('/src/main.js'))throw Error('Build the production game before staging Pages.');
for(const directory of ['assets','brand','licenses','maps','photos','voices','characters']){await rm(directory,{recursive:true,force:true});await cp('dist/'+directory,directory,{recursive:true});}
for(const name of ['index.html','tower.html','relay.html','quay.html','bounce.html','freight.html','watch.html','gallery.html','race.html','scenarios.html','berlin.html','frankfurt.html','lubeck.html','bremen.html','hannover.html','schwerin.html','potsdam.html','bridge.html','salvage.html','release.json'])await cp('dist/'+name,name);
for(const name of ['manifest.webmanifest','app-icon-192.png','app-icon-512.png'])await cp('dist/'+name,name);
await writeFile('.nojekyll','');
console.log('Production assets staged for the existing main/root Pages site. CNAME preserved.');
