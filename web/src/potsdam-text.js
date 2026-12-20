const rows={
 scope:['Mapped streets, approximate buildings and fictional festival equipment.','Kartierte Straßen, angenäherte Gebäude und fiktive Festbeleuchtung.','Ọ̀nà lórí máàpù, àfarawé ilé àti ohun èlò àjọyọ̀ àròsọ.','Roads follow map, buildings na estimate and festival lights na story.'],
 route:['Drive to the marker','Zur Markierung fahren','Wakọ̀ sí àmì','Drive go mark'],
 park:['Park within 25 m','Im Umkreis von 25 m parken','Gbé ọkọ̀ dúró láàárín 25 m','Park within 25 m'],
 exit:['Exit car','Aussteigen','Jáde kúrò nínú ọkọ̀','Come down'],
 enterCar:['Enter car','Einsteigen','Wọ ọkọ̀','Enter car'],
 again:['Return to your car','Zurück zum Auto','Padà sí ọkọ̀ rẹ','Go back to your car'],
 saved:['Progress saved locally.','Fortschritt lokal gespeichert.','A fi ìlọsíwájú pamọ́ sí ẹ̀rọ.','Progress don save here.'],
 invalid:['Invalid Potsdam save.','Ungültiger Potsdamer Spielstand.','Àkọsílẹ̀ Potsdam kò tọ́.','Potsdam save no correct.'],
 error:['Could not open Potsdam. Reload or return to Hamburg.','Potsdam konnte nicht geladen werden. Neu laden oder zurück nach Hamburg.','A kò lè ṣí Potsdam. Tún ojú ìwé ṣí tàbí padà sí Hamburg.','Potsdam no open. Reload or return Hamburg.'],
 voice:['Synthetic speech in English or German.','Synthetische Sprache auf Englisch oder Deutsch.','Ohùn àtọwọ́dá ní èdè Gẹ̀ẹ́sì tàbí Jámánì.','Computer voice for English or German.'],
 free:['Free drive','Freie Fahrt','Ìrìn àjò ọ̀fẹ́','Free drive'],
 map:['Map','Karte','Máàpù','Map'],
 title:['Potsdam · Gate lights','Potsdam · Torlichter','Potsdam · Ìmọ́lẹ̀ ẹnubodè','Potsdam · Gate lights'],
 enter:['Enter Potsdam','Potsdam betreten','Wọ Potsdam','Enter Potsdam'],
 brief:[
 'Isaac, restore the festival lights at Jägertor, Nauener Tor and Brandenburger Tor. Park nearby, step out and walk to each beacon. Match the pulse and phase, then hold sync.',
 'Isaac, bring die Festbeleuchtung am Jägertor, Nauener Tor und Brandenburger Tor wieder zum Leuchten. Parke in der Nähe, steige aus und gehe zu jeder Leuchte. Gleiche Takt und Phase ab und halte dann die Synchronisation gedrückt.',
 'Isaac, tún ìmọ́lẹ̀ àjọyọ̀ tan ní Jägertor, Nauener Tor àti Brandenburger Tor. Dá ọkọ̀ dúró nítòsí, jáde kí o sì rìn sí ọ̀pá ìmọ́lẹ̀ kọ̀ọ̀kan. Mú ìlù àti àkókò rẹ̀ bá àmì mu, kí o sì di bọ́tìnì ìṣọ̀kan mú.',
 'Isaac, make festival light shine again for Jägertor, Nauener Tor and Brandenburger Tor. Park near each one, comot for motor waka reach light. Match beat and timing, then hold sync.'
 ],
 touchGuide:[
  "Hold ↑ to drive, steer with ‹ › and brake with ■. Tap F to get out and walk to the light. Match both numbers with −/+, then hold E for 2 seconds. Tap 🗺.",
  "Halte ↑ zum Fahren, lenke mit ‹ › und bremse mit ■. Tippe auf F, geh zur Leuchte und gleiche beide Zahlen mit −/+ an. Halte E 2 Sekunden. Karte über 🗺.",
  "Di ↑ mú láti wakọ̀, lo ‹ › láti darí ọkọ̀ àti ■ láti dúró. Tẹ F láti jáde, rìn sí ìmọ́lẹ̀. Lo −/+ láti mú iye méjèèjì dọ́gba, di E mú fún ìṣẹ́jú àáyá 2. Tẹ 🗺.",
  "Hold ↑ drive, use ‹ › steer, press ■ brake. Tap F comot, waka reach light. Use −/+ match both numbers, hold E for 2 seconds. Tap 🗺."
],
 guide:[
 'WASD or arrows to move, Space to brake, F to exit or enter. At each light, match both numbers with ← → and ↓ ↑ or tap −/+. Stand still and hold E for 2 seconds. Press M for the map.',
 'WASD oder Pfeile zum Bewegen, Leertaste zum Bremsen, F zum Ein- und Aussteigen. Stelle beide Zahlen mit ← → und ↓ ↑ oder −/+ ein. Bleib stehen und halte E 2 Sekunden lang. M öffnet die Karte.',
 'Lo WASD tàbí ọfà láti rìn, Space láti dá ọkọ̀ dúró, F láti wọlé tàbí jáde. Lo ← → àti ↓ ↑ tàbí −/+ láti mú àwọn nọ́ńbà bá ara wọn mu. Dúró, di E mú fún ìṣẹ́jú àáyá 2. M fún máàpù.',
 'Use WASD or arrows move, Space brake, F enter or comot. Match both numbers with ← → and ↓ ↑ or tap −/+. Stand still hold E for 2 seconds. M open map.'
 ],
 walk:['Walk to light','Zur Leuchte gehen','Rìn sí ìmọ́lẹ̀','Waka reach light'],
 tune:['Match both values','Beide Werte abgleichen','Mú iye méjèèjì dọ́gba','Match both numbers'],
 pulse:['Pulse','Takt','Ìlù','Beat'],
 phase:['Phase','Phase','Àkókò','Timing'],
 hold:['Hold E','E halten','Di E mú','Hold E'],
 done:['Three gates lit','Drei Tore beleuchtet','Ẹnubodè mẹ́ta tàn','Three gates don shine'],
 wins:['Wins','Siege','Ìṣẹ́gun','Wins'],
 best:['Best','Bestzeit','Àkókò tó dára jù','Best time'],
 store:['Save unavailable. Export your progress.','Speichern nicht möglich. Exportiere den Spielstand.','Kò ṣeé fi pamọ́. Gbé fáìlì ìlọsíwájú rẹ jáde.','Save no work. Export your progress.']
};
export const POTSDAM_TEXT=Object.fromEntries(['en','de','yo','pcm'].map((lang,i)=>{
 const labels=Object.fromEntries(Object.entries(rows).map(([key,values])=>[key,values[i]]));
 return [lang,{...labels,get guide(){
  return globalThis.matchMedia?.('(pointer:coarse)').matches?labels.touchGuide:labels.guide;
 }}];
}));
