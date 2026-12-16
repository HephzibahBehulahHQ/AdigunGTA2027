import {execFileSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
const sourceCommit=process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
await writeFile('dist/release.json',JSON.stringify({product:'AdigunGTA2027',sourceCommit,entry:'index.html',studio:'Enter the city',build:'production'},null,2)+'\n');
