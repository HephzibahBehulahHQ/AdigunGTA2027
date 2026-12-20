const rows={
 title:['Schwerin street survey','Schweriner Straßenbilder','Àwòrán ojú pópó Schwerin','Schwerin street photo work'],
 enter:['Enter Schwerin','Schwerin betreten','Wọ Schwerin','Enter Schwerin'],
 brief:[
 'Isaac, the Schwerin photo desk needs three street views. Follow the route, park near each marker, then step out. Open your camera, centre the gold target and take the shot.',
 'Isaac, die Schweriner Bildredaktion braucht drei Straßenansichten. Folge der Route, parke an jeder Markierung und steige aus. Öffne die Kamera, zentriere das goldene Ziel und mach das Foto.',
 'Isaac, àwọn olóòtú àwòrán Schwerin fẹ́ àwòrán ojú pópó mẹ́ta. Tẹ̀lé ọ̀nà, gbé ọkọ̀ dúró lẹ́gbẹ̀ẹ́ àmì kọ̀ọ̀kan, jáde. Ṣí kámẹ́rà, mú àmì wúrà sí àárín kí o ya fọ́tò.',
 'Isaac, Schwerin photo team need three street pictures. Follow road, park near each mark and come down. Open camera, move gold mark reach middle, snap.'
 ],
 scope:['Mapped streets and approximate buildings. Your last three street photos stay on this device.','Kartierte Straßen und angenäherte Gebäude. Die letzten drei Straßenfotos bleiben auf diesem Gerät.','Àwọn ọ̀nà lórí máàpù àti àfarawé ilé. Àwọn fọ́tò mẹ́ta tó kẹ́yìn wà lórí ẹ̀rọ yìí.','Roads follow map, buildings na estimate. Last three photos stay for this device.'],
 touchGuide:[
  "Hold ↑ to drive, steer with ‹ › and brake with ■. Tap F to get out. Tap E for the camera, centre the gold circle with ‹ ›, then tap E again. Tap 🗺.",
  "Halte ↑ zum Fahren, lenke mit ‹ › und bremse mit ■. Tippe auf F zum Aussteigen, dann auf E für die Kamera. Zentriere den goldenen Kreis mit ‹ › und tippe erneut auf E. Tippe auf 🗺.",
  "Di ↑ mú láti wakọ̀, lo ‹ › láti darí ọkọ̀ àti ■ láti dúró. Tẹ F láti jáde. Tẹ E fún kámẹ́rà, lo ‹ › láti gbé òrùka wúrà sí àárín, tẹ E lẹ́ẹ̀kan sí i. Tẹ 🗺.",
  "Hold ↑ drive, use ‹ › steer, press ■ brake. Tap F comot. Tap E open camera, use ‹ › put gold ring for middle, tap E again snap. Tap 🗺."
],
 guide:['WASD / arrows to drive or walk, Space to brake, F to exit or enter. E opens the camera. Aim with ← →, then press E. M opens the map.','WASD / Pfeile zum Fahren oder Gehen, Leertaste zum Bremsen, F zum Ein- oder Aussteigen. E öffnet die Kamera. Mit ← → zielen, dann E drücken. M öffnet die Karte.','Lo WASD tàbí ọfà láti wakọ̀ tàbí rìn. Space fún bíríkì, F láti wọ ọkọ̀ tàbí jáde. E ṣí kámẹ́rà. Lo ← → kí o tẹ E. M ṣí máàpù.','Use WASD or arrow drive or waka. Space brake, F enter or come down. E open camera. Aim with ← → then press E. M open map.'],
 camera:['Camera','Kamera','Kámẹ́rà','Camera'],
 snap:['Shoot','Foto','Ya fọ́tò','Snap'],
 aim:['Centre the gold circle','Goldenen Kreis zentrieren','Mú òrùka wúrà sí àárín','Put gold ring for middle'],
 album:['Photos','Fotos','Fọ́tò','Photos'],
 empty:['No photos yet.','Noch keine Fotos.','Kò tíì sí fọ́tò.','No photo yet.'],
 route:['Drive to the marker','Zur Markierung fahren','Wakọ̀ sí àmì','Drive go mark'],
 park:['Park within 25 m','Im Umkreis von 25 m parken','Gbé ọkọ̀ dúró láàárín 25 m','Park within 25 m'],
 near:['Move closer','Näher herangehen','Sún mọ́ ọn','Move near'],
 exit:['Exit car','Aussteigen','Jáde kúrò nínú ọkọ̀','Come down'],
 enterCar:['Enter car','Einsteigen','Wọ ọkọ̀','Enter car'],
 done:['Three views delivered','Drei Fotos abgegeben','A ti fi fọ́tò mẹ́ta ránṣẹ́','Three pictures don land'],
 again:['Return to your car','Zurück zum Auto','Padà sí ọkọ̀ rẹ','Go back to your car'],
 saved:['Progress saved locally.','Fortschritt lokal gespeichert.','A fi ìlọsíwájú pamọ́ sí ẹ̀rọ.','Progress don save here.'],
 invalid:['Invalid Schwerin save.','Ungültiger Schweriner Spielstand.','Àkọsílẹ̀ Schwerin kò tọ́.','Schwerin save no correct.'],
 error:['Could not open Schwerin. Reload or return to Hamburg.','Schwerin konnte nicht geladen werden. Neu laden oder zurück nach Hamburg.','A kò lè ṣí Schwerin. Tún ojú ìwé ṣí tàbí padà sí Hamburg.','Schwerin no open. Reload or return Hamburg.'],
 storage:['Photo could not be saved. Free some browser space.','Foto nicht gespeichert. Gib Speicherplatz im Browser frei.','A kò lè fi fọ́tò pamọ́. Ṣe ààyè sílẹ̀ nínú aṣàwákiri.','Photo no save. Free space for browser.'],
 voice:['Synthetic speech in English or German.','Synthetische Sprache auf Englisch oder Deutsch.','Ohùn àtọwọ́dá ní èdè Gẹ̀ẹ́sì tàbí Jámánì.','Computer voice for English or German.'],
 free:['Free drive','Freie Fahrt','Ìrìn àjò ọ̀fẹ́','Free drive'],
 map:['Map','Karte','Máàpù','Map']
};
export const SCHWERIN_TEXT=Object.fromEntries(['en','de','yo','pcm'].map((lang,i)=>{
 const labels=Object.fromEntries(Object.entries(rows).map(([key,values])=>[key,values[i]]));
 return [lang,{...labels,get guide(){
  return globalThis.matchMedia?.('(pointer:coarse)').matches?labels.touchGuide:labels.guide;
 }}];
}));
