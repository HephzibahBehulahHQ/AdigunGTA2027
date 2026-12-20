import {TOWER_TEXT} from './tower-text.js';
const rows={
 title:['Adigun · Quay Vault','Adigun · Kai-Tresor','Adigun · Ilé owó èbúté','Adigun · Wharf Vault'],
 type:['Bank escape · boat pursuit','Bankflucht · Bootsverfolgung','Àsálà ilé ìfowópamọ́ · ìlépa ọkọ̀ omi','Bank escape · boat chase'],
 scope:['A solo run in a fictional port. Only your records are saved.','Solo in einem fiktiven Hafen. Nur Rekorde werden gespeichert.','Ìdárayá ẹnìkan ní èbúté àròsọ. Àkọsílẹ̀ èsì nìkan ni a fi pamọ́.','Na only you for this made-up port. Na only record go save.'],
 brief:[
 'Isaac has 100 seconds. Move with WASD or arrows. Shift runs. Stand on the gold ring and hold E for 3 seconds. A guard will follow. Collect both $1M cases with E, then take either side door and press E at the pier. On water, ↑ accelerates, ← → steer and ↓ brakes. Stay in the channel. Brake at the gold buoys. Stop at a green dock and press E before the patrol catches you.',
 'Isaac hat 100 Sekunden. WASD oder Pfeile zum Gehen, Umschalt zum Rennen. Im goldenen Ring stehen und E 3 Sekunden halten. Eine Wache folgt dir. Beide Geldkoffer mit E nehmen. Durch eine Seitentür gehen und am Steg E drücken. Im Boot mit ↑ beschleunigen, mit ← → lenken und mit ↓ bremsen. Im Kanal bleiben. An den goldenen Bojen bremsen. Am grünen Steg anhalten und E drücken, bevor die Patrouille dich erwischt.',
 'Isaac ní ìṣẹ́jú àáyá 100. Lo WASD tàbí ọfà láti rìn, Shift láti sáré. Dúró nínú òrùka wúrà, di E mú fún ìṣẹ́jú àáyá 3. Ẹ̀ṣọ́ yóò lé ọ. Fi E gbé àpò owó méjèèjì. Gba ọ̀kan lára àwọn ilẹ̀kùn ẹ̀gbẹ́, tẹ E ní èbúté. Lórí omi, ↑ fún ìyára, ← → láti darí, ↓ láti dá ọkọ̀ dúró. Dín ìyára kù lẹ́gbẹ̀ẹ́ àmì wúrà. Dúró ní èbúté aláwọ̀ ewé, tẹ E kí ẹ̀ṣọ́ tó mú ọ.',
 'Isaac get 100 seconds. Use WASD or arrow waka, Shift run. Stand for gold ring hold E for 3 seconds. Guard go chase you. Use E carry both money bags. Pass any side door press E for jetty. For boat ↑ speed up, ← → steer, ↓ brake. Stay for channel. Brake for gold markers. Stop for green jetty press E before patrol catch you.'
 ],
 vault:['Vault · hold E 3s','Tresor · E 3s halten','Àpótí · di E mú 3s','Vault · hold E 3s'],
 bags:['Both cases · E','Beide Koffer · E','Àpò méjèèjì · E','Both bags · E'],
 board:['Side pier · E','Seitensteg · E','Èbúté ẹ̀gbẹ́ · E','Side jetty · E'],
 run:['↑ Power · ↓ Brake','↑ Gas · ↓ Bremse','↑ Yára · ↓ Dúró','↑ Speed · ↓ Brake'],
 dock:['Green dock · stop + E','Grüner Steg · Halt + E','Èbúté ewé · dúró + E','Green jetty · stop + E'],
 won:['$2M delivered','$2 Mio. abgeliefert','A fi $2M ránṣẹ́','$2M don land'],
 wreck:['Boat wrecked. Brake before the dock.','Boot zerstört. Vor dem Steg bremsen.','Ọkọ̀ bàjẹ́. Dín ìyára kù kí o tó dé èbúté.','Boat don spoil. Brake before jetty.'],
 map:['Port map','Hafenkarte','Máàpù èbúté','Wharf map'],
 up:['Forward / accelerate','Vorwärts / Gas','Síwájú / yára','Front / speed up'],
 down:['Back / brake','Zurück / bremsen','Sẹ́yìn / dá ọkọ̀ dúró','Back / brake'],
 interact:['Use / collect','Benutzen / nehmen','Lò / gbé','Use / carry']
};
export const QUAY_TEXT=Object.fromEntries(['en','de','yo','pcm'].map((lang,i)=>{
 const text=Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v[i]]));
 return [lang,{...TOWER_TEXT[lang],...text,reasons:{...TOWER_TEXT[lang].reasons,wreck:text.wreck}}];
}));
