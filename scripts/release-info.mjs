import {publicRevision} from './public-revision.mjs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
const sourceCommit=process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
await writeFile('dist/release.json',JSON.stringify({product:'AdigunGTA2027',publicAssetRevision:publicRevision(fileURLToPath(new URL('../public',import.meta.url))),sourceCommit,entry:'index.html',studio:'Enter Hamburg',chapter:'Earn Your Place',storyObjectives:5,sideMissions:['Harbor lights'],voiceClips:58,walkingPeople:48,civilianTraffic:36,hamburgDistrictTravel:['hafencity','jungfernstieg','berliner-tor'],populationFollowsPlayer:true,regions:['hamburg','berlin','frankfurt','legacy'],frankfurt:{entry:'frankfurt.html',mission:'Main river dispatch',stops:3,progress:'separate local save'},berlin:{entry:'berlin.html',mission:'Mitte exhibition courier',stops:3,progress:'separate local save'},spokenLanguages:['en','de'],textLanguages:['en','de','yo','pcm'],connectedRegions:['hamburg','berlin','frankfurt'],worldSaveVersion:1,build:'production'},null,2)+'\n');
