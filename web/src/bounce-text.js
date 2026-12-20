import {TOWER_TEXT} from './tower-text.js';
const rows={
 title:['Adigun · Harbour Pulse','Adigun · Hafenpuls','Adigun · Ìlù Èbúté','Adigun · Harbour Beat'],
 type:['Lowrider rhythm','Lowrider-Rhythmus','Ìlù ọkọ̀ Lowrider','Lowrider rhythm'],
 scope:['Solo at a fictional car meet. Lift four corners to an original beat.','Solo beim fiktiven Autotreffen. Hebe vier Ecken im Takt.','Eré ẹnìkan ní àpéjọ ọkọ̀ àròsọ. Gbé igun mẹ́rin sí ìlù.','Na solo for this made-up car meet. Lift four corners follow beat.'],
 brief:['Watch the gold key. When the ring fills and turns green, tap that pad or press D, F, J or K once. Early, wrong or late taps miss the beat.','Beobachte die goldene Taste. Sobald der Ring voll und grün ist, tippe einmal darauf oder drücke D, F, J oder K. Zu früh, falsch oder zu spät zählt als Fehler.','Wo bọ́tìnì wúrà. Nígbà tí òrùka bá kún tó sì di aláwọ̀ ewé, tẹ ibẹ̀ tàbí D, F, J tàbí K lẹ́ẹ̀kan. Títẹ̀ ṣáájú àkókò, ní àṣìṣe tàbí pẹ́ kò ní àmì.','Watch gold key. Once ring full turn green, tap am or press D, F, J or K once. If you press early, late or wrong key, you miss am.'],
 difficulty:['Difficulty','Stufe','Ìpele','Level'],
 levels:[['Beginner','Club','Expert'],['Einstieg','Club','Profi'],['Ìbẹ̀rẹ̀','Àárín','Àmọ̀jáde'],['Starter','Club','Expert']],
 goal:['Hits needed','Treffer nötig','Iye tó yẹ','Hits wey you need'],
 pads:[['Front left','Rear left','Front right','Rear right'],['Vorne links','Hinten links','Vorne rechts','Hinten rechts'],['Iwájú òsì','Ẹ̀yìn òsì','Iwájú ọ̀tún','Ẹ̀yìn ọ̀tún'],['Left front','Left back','Right front','Right back']],
 won:['Set complete','Set geschafft','O borí','You clear am'],
 lost:['Below target','Ziel verfehlt','O kò dé ibi àfojúsùn','You no reach target'],
 miss:['Miss','Fehler','Àṣìṣe','Miss'],
 hit:['Hit','Treffer','Ó tọ́','Correct'],
 perfect:['Perfect','Perfekt','Pípé','Sharp'],
 sound:['Beat','Musik','Ìlù','Beat'],
 best:['High score','Bestwert','Àmì tó ga jù','Best score']
};
export const BOUNCE_TEXT=Object.fromEntries(['en','de','yo','pcm'].map((l,i)=>[l,{...TOWER_TEXT[l],...Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v[i]]))}]));