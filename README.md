# AdigunGTA2027 · Hamburg, Berlin, Frankfurt, Lübeck, Bremen, Hannover, Schwerin and Potsdam pilots




## Potsdam festival lights

Brandenburg's bounded Potsdam pilot adds Jägertor, Nauener Tor and Brandenburger Tor. Follow the street route and leave the car to tune the fictional festival beacons at mapped pedestrian locations. Match pulse and phase, then hold sync. The first successful circuit awards $1,900. The connected profile and mission records persist independently of standalone games. Local verification covered full keyboard driving and reload, plus all four phone languages at a declared first-gate fixture. The phone fixture does not establish a full touch drive. Buildings and gate heights remain approximate.

[Geography and source credits](docs/geography/potsdam-preparation.md) · [Stock speech credits](public/voices/potsdam-credits.json) · [Phone](docs/previews/potsdam-en-phone.png)

## Schwerin street survey

The first Mecklenburg-Vorpommern pilot covers part of Schwerin. From Grunthalplatz, photograph three public street views at the station, lake and palace road accesses. Park, step out and centre the target in the viewfinder. The camera captures rendered street images, not real photographs. Completing the timed job pays $1,750 once. Camera progress uses the separate Schwerin save and connected travel keeps the same shared wallet.

The street network, Pfaffenteich water and castle footprint use attributed OpenStreetMap extracts. Facades and building heights are approximate. See [source and route checks](docs/geography/schwerin.md). English and German spoken briefings use the same licensed Piper models as Hannover. [Voice provenance](public/voices/schwerin-credits.json). Text also supports Yorùbá and Nigerian Pidgin. Playback and duration checks do not certify natural pronunciation.


## Adigun · Harbour Pulse

The ninth Scenario Library game adapts Lua 20 as a solo hydraulic rhythm challenge. Use D, F, J and K or the four touch pads to lift individual suspension corners on the beat. Three charts run at 60, 88 and 115 BPM. Personal scores and wins stay separate from the city wallet. This is a fictional dockside meet with original rhythm audio and no multiplayer synchronization.

Local Chrome checks launched the game from the library, completed all eight opening beats via keyboard and simulated touch, and tested failure, pause, replay and record recovery.

## Adigun · Quay Vault

The eighth [Scenario Library](./scenarios.html) entry adds an independent solo bank escape at a fictional port. Enter the gold ring, stand still and hold E for three seconds. Collect both cases with E, then use either side pier. On the water, accelerate with ↑, steer with ← → and brake with ↓ at the gold buoys. Stop in a green ring and press E. The run ends on capture, collision or timeout. Records are separate from city saves.

This JS-01 adaptation includes a bank interior, interrupted vault hold, two cases, a pursuing guard, two boat routes, a patrol and a safehouse delivery. Networked crew roles, the wider city, five-star dispatch and account payouts remain outside this version.

**Brand division: Trading** — confirmed by the owner for the product, brand and film catalogues.

An original Hephzibah Behulah 3D city-driving browser game with a five-objective Hamburg chapter, living Hamburg districts, the Harbor lights crew mission and separate bounded Berlin Mitte, Frankfurt Innenstadt and Lübeck Altstadt courier studios, plus bounded Bremen Altstadt lighting-inspection and Hannover Mitte toolkit-return pilots. **Playable first milestone; the full Unity/open-world specification is not complete.**

![Actual game landing screen](docs/previews/district-live-landing.png)

![Actual game studio](docs/previews/district-live-studio.png)

**Play live:** https://adigungta2027.hephzibahbehulah.com/

**Find your way:** in Berlin, Frankfurt, Lübeck, Bremen or Hannover, press **M** or open the pause menu → **Map**. View your position, named roads and native mission route; zoom, fit or select a destination while free roaming. Berlin also keeps its mini map; Hamburg retains its separate existing map. Routes use the current game graph, not complete traffic-law GPS. [Release evidence and limits](docs/REGIONAL_NAVIGATION.md).

**Start the story:** Enter Hamburg → Tab → Story briefing. E interacts with a nearby story contact or the current workshop/property service.

## Run the game

Use Node.js 22+ and a current browser with WebGL enabled.

```sh
npm ci
npm run dev -- --port 3000
```

Open http://localhost:3000. Choose **Enter Hamburg** for the real-map chapter, **Training city** for the original sandbox, or **Continue saved game** for local progress. In Hamburg, press **Tab → Story briefing** to begin; **E** talks to nearby characters and opens the current workshop/property service. The landing page and the full-viewport studio are separate views. Gameplay has a compact HUD; help, settings and detailed information open in dialogs. No browser account or cloud service is required.

```sh
npm test
npm run build
npm run test:browser
npm run preview
```

Browser checks use `/usr/bin/chromium`; set `BROWSER_EXECUTABLE_PATH` if needed. The test runner starts its own preview server and captures the running game. The production static site is built into `dist/`; it can be served by any static host. Preserve the existing custom-domain CNAME when configuring deployment. The editable game lives in `web/`. `npm run stage:pages` copies a verified production build to the existing main/root Pages site. Root `index.html`, `assets/`, `brand/`, `licenses/`, `maps/`, `photos/`, `voices/`, `characters/`, and `release.json` are generated deployment files; edit `web/` and rebuild rather than editing those outputs.

## Hamburg chapter

Five linked objectives: first delivery, workshop repair/upgrade, rival race, pursued delivery, and the first safehouse. English/German voiced NPC conversations, authored subtitles in all four Hephzibah Behulah languages, real OSM street/footprint geometry around Shanghaiallee/HafenCity, Jungfernstieg and Berliner Tor, and a licensed real Shanghaiallee photograph in the map guide. Chapter progress and active route saves persist; completing the chapter unlocks Hamburg City Operator jobs. [Chapter rules and acceptance](docs/HAMBURG_CHAPTER.md).

The full geographical target—Germany, Europe, the Americas, Africa and Asia—is recorded in [the owner requirements](docs/WORLD_REQUIREMENTS.md). It is not delivered by this bounded Hamburg district. Current building facades are procedural and heights can be estimated; this is not yet a photoreal city replica.

## Explore the three mapped districts

Press **M → Hamburg district travel** to transfer between HafenCity, Jungfernstieg and Berliner Tor for $100 of game cash. You and your selected vehicle arrive at the actual source hub, facing permitted traffic. Position/payment save immediately; damage and progression are preserved. Active jobs/GPS, pursuit and invalid states block travel. Walking/driving also shifts the fixed ambient population around you across the existing extract. [Scope and rules](docs/DISTRICT_TRAVEL.md).

[Actual Jungfernstieg arrival](docs/previews/district-live-jungfernstieg.png) · [Actual Berliner Tor arrival](docs/previews/district-live-berliner-tor.png) · [Latest public 3840×2160 frame](docs/previews/district-live-4k.png).

## Living streets and Harbor lights

Hamburg now includes 48 animated walkers, 36 civilian vehicles on directed source roads, original street-name plates and simulated traffic controls at source positions. Drivers queue, yield and brake; walkers follow checked footways/modeled pavements and react to nearby players. Signal timings and pavement boundaries are game approximations. [Street-life scope](docs/STREET_LIFE.md).

**Escape → Harbor crew mission** opens an original multi-speaker conversation with Nia, Emil, Leonie and your player character. Choose a careful or express job: four handoffs, real deadlines, cargo damage, success/failure/retry and one-time payment. Drive to each gold marker, park, exit with F and deliver with E. English/German neural recordings advance between speakers; dialogue choices change the mission terms. These are licensed synthetic performances, not human actors or live AI. [Mission rules and voice provenance](docs/HARBOR_LIGHTS.md).

[Actual crew conversation](docs/previews/harbor-final-live-crew.png) · [German conversation](docs/previews/harbor-conversation-de.png) · [Latest actual 3840×2160 frame](docs/previews/harbor-final-live-4k.png). Speech pace guards and recording provenance are documented in [VOICE_PACING.md](docs/VOICE_PACING.md).

## HafenCity landmarks and exploration

Pause with **Escape → Landmark journal** to see three public destinations: Internationales Maritimes Museum/Kaispeicher B, SPIEGEL-Verlag at Ericusspitze, and Lohsepark. Each has a real, visibly credited reference photograph. Set an optional GPS route, follow its gold checkpoints, and earn **$250 once per destination**. Discoveries and optional GPS destinations survive save/load; active story/contract routes take priority.

The dataset includes **60 park polygons and 11,592 mapped street-feature records** (8,734 trees, 1,213 lamps, 882 benches and 763 crossings). Trees, lamps and benches outside building/water colliders are rendered as instanced original props. Crossing records are retained as source data without inventing markings or working traffic signals. Window spacing uses meter-based UVs, roofs have separate materials, the museum has an approximate brick/gabled treatment, and SPIEGEL a glass/mullion treatment. The museum's 32m wall/8m roof rise are explicit modeling estimates; SPIEGEL's 41.6m height derives from mapped floors. These are source-position models, **not exact architectural scans**. [Scope and sources](docs/LANDMARK_DETAIL.md).

[Actual journal capture](docs/previews/landmark-journal.png) · [Actual 3840 × 2160 frame](docs/previews/hafencity-landmarks-4k.png) · [Browser evidence](docs/previews/landmark-browser-evidence.json)

## Original training city

- Actual Three.js/WebGL 3D city: 136 buildings, waterfront, parks, street markings, pedestrians and 32 moving traffic vehicles.
- Keyboard and touch driving, braking, reverse, boost and handbrake. Six original vehicles with different stats, purchases and three engine upgrades.
- On-foot movement, sprint and entry/exit of your parked car.
- Building/world-boundary collisions and vehicle damage; police pursuit along the street grid, contact damage, five wanted levels and heat decay.
- Four contract mechanics: ordered delivery, a race against three independent rival vehicles, route-plus-evasion getaway, and timed hold-plus-escape reserve run. Real rewards, deadlines, loss, retry and progression.
- 10,000 deterministic contract configurations with distinct objective/route sequences. Difficulty changes route length, deadlines and rivals. Automated structural validation does not establish that every contract is balanced or enjoyable.
- Garage repair/heat clearing, purchasable safehouse recovery, local save/load, validated JSON import/export and malformed-save recovery.
- Live minimap and city map, chase/high camera, time of day, rain, synthesized engine/radio audio and four sandbox codes.
- Adaptive/performance rendering and a real 3840 × 2160 buffer option. Actual test evidence and software-renderer limitations are recorded in [the evidence file](docs/previews/browser-evidence.json).

## Controls

| Action | Key |
| --- | --- |
| Drive / walk | WASD or arrow keys |
| Handbrake | Space |
| Boost / sprint | Shift |
| Stop then enter/exit car | F |
| Contract board | Tab |
| City map | M |
| Hamburg character / service interaction | E |
| Switch camera | C |
| Synthesized radio station | Q |
| Pause / close dialog | Escape |
| Controls | F1 |
| Save / load local progress | F5 / F9 |

Enable audio with the music button. Touch controls appear on touch devices. Missions pause in menus and when the page loses focus. Local saves are browser-profile data; export a save to move it to another browser or device. There is no authentication or cloud-save integration.

## Source requirements and scope

All six uploaded specifications are preserved in [docs/source-specifications](docs/source-specifications). Five describe a Unity 6 C# game; the pasted text describes a separate 2D racer. [The approach](docs/APPROACH.md) explains why this preview follows the GamesBank 3D requirement. [The requirements matrix](docs/REQUIREMENTS.md) distinguishes working browser mechanics from unfinished Unity, combat, scenario and native-platform work. Modules 4–8 were not supplied.

This original game uses its own training city, characters, car names, modeled surfaces and audio. Hamburg street/building/park geometry and street-feature positions come from credited OpenStreetMap data under ODbL 1.0; reference photographs retain their separate CC BY-SA 4.0 attribution. No Rockstar/Take-Two maps, logos, characters, vehicle models or commercial-game assets are included; this is not an official Grand Theft Auto release.

## Branding and assets

Official unchanged Hephzibah Behulah banner from the owner-supplied Brand-Rules repository (`public/brand/source.json` records its exact hash); corporate navy `#0B1220`, royal blue `#2563EB`, gold `#D4AF37`, ivory `#F8FAFC`, with division cyan/violet accents. [Reference revisions and rights](docs/REFERENCES.md). All code and game work stay in this repository; reference repositories are unchanged.

Current acceptance and verification are recorded in [PROJECT_STATUS.md](PROJECT_STATUS.md). Preview captures show the actual browser build; they are not generated concept art. Full AAA realism, combat, expanded scenarios, multiplayer, Unity native builds and console certification are not delivered by this milestone.

## Public-data updates

Map, voice and reference-photo requests use a build-time content revision so a newly loaded app requests its current data rather than an earlier cached file under the same name. Already-running sessions are not hot-replaced. [Revision policy](docs/ASSET_REVISIONS.md) · [Actual public request audit](docs/previews/public-asset-live-evidence.json).

## Harbor conversation playback

Enter Hamburg → Escape → Harbor crew mission. Play conversation runs the existing cast scene. Pause/Resume keeps your place in the recording; each Replay line button plays just that numbered speaker turn. Stop or changing spoken language cancels playback. Text language remains a separate setting. See [conversation controls](docs/CONVERSATION_CONTROLS.md).

## Berlin Mitte

Choose **Berlin Mitte** on the landing page for the second sourced studio. Complete three parked, on-foot exhibition handoffs within fifteen minutes. First completion pays $1,200 once. English/German briefings, source geometry, traffic, walkers, collisions, failure/retry and separate local save/export/import are included. Hamburg progress is preserved. This is bounded Mitte with approximate models; it does not complete Berlin or provide seamless intercity travel. [Scope, sources and controls](docs/BERLIN_PILOT.md).

Berlin navigation now distinguishes road-route distance from direct distance, names the Friedrichstraße / Unter den Linden pickup junction, shows nearby source-name plates, and respects retained one-way road directions. [Guidance, source limits and evidence](docs/BERLIN_ROUTE_GUIDANCE.md).

[Actual live Berlin frame](docs/previews/berlin-live-studio.png) · [Actual touch-screen capture](docs/previews/berlin-mobile.png) · [Live publication audit](docs/previews/berlin-live-evidence.json).

## Frankfurt Innenstadt

Choose **Frankfurt** on the main landing or open `frankfurt.html`. Main river dispatch is a three-handoff permit courier mission between the opera road approach, Hauptwache and Mainkai, with EN/DE neural audio, a fifteen-minute deadline, failure/recovery, first-completion $1,600 and a separate local save/export/import slot. Actual source geometry; approximate models; bounded pilot rather than the whole city/state. [Source, scope and controls](docs/FRANKFURT_PILOT.md).

[Actual live Frankfurt frame](docs/previews/frankfurt-live-studio.png) · [Actual touch-screen capture](docs/previews/frankfurt-mobile.png) · [Live publication audit](docs/previews/frankfurt-live-evidence.json).

## Connected journey

Pause → **Connected regions** transfers between Hamburg, Berlin, Frankfurt, Lübeck, Bremen and Hannover with your cash, owned/selected vehicle, tuning, health and vehicle condition. City mission progress stays in its own slot. Active objectives/pursuit/movement block travel. The first connection uses the player and balance of the region you leave; separate legacy balances are not merged. **World saves** on the landing exports/imports the whole journey. [Consistency, migration and limits](docs/WORLD_TRAVEL.md). This is fast transfer, not seamless streaming or wider map coverage.

## New supplied scenario references

The 40 numbered entries in the latest two uploaded texts are inventoried in [docs/scenarios/SUPPLIED_SCENARIOS.json](docs/scenarios/SUPPLIED_SCENARIOS.json). See [docs/scenarios/REFERENCE_REVIEW.md](docs/scenarios/REFERENCE_REVIEW.md) for code defects, timestamped visual observations from all ten clips, implementation dependencies and release gates. This is a requirements inventory, not 40 newly playable missions.

## Adigun Energy and four-language text

Escape → **Adigun Energy**: physical paid fuel/EV top-ups at the original city-entrance marker, independent per-car levels, empty-engine behavior, reserve recovery and persistent connected saves. The service panel and Berlin/Frankfurt briefings/actions support English, German, Yorùbá and Nigerian Pidgin; available recordings remain accurately labelled EN/DE. [Energy rules and checks](docs/VEHICLE_ENERGY.md).

[Isaac’s owner-provided story foundation](docs/story/ISAAC_JOURNEY.md) and its four-language outline/narration are saved for the personal-story increment. They do not claim new playable geography. The energy system has a browser adaptation. The Scenario Library adds an original parked-depot variant of the armored-truck concept, with remaining source requirements documented. The other 38 source entries remain pending; these counts do not imply 40 independent games.

## Animated nearby characters

The mapped-city player **Isaac**, nearby Hamburg crew and nearest pedestrians now use clothed, skinned CC0 human models with idle, walking, jogging, talking and interaction animations. Phones load compact variants; distant figures retain the existing simpler models. Conversation gestures follow actual audio playback and Pause/Resume/Stop. Escape → the vehicle action lets touch users exit even when the nearby context button offers Talk. These are two licensed stock bases, not the owner's likeness; facial lip synchronization and vehicle boarding animations remain unfinished. [Implementation, licences and measured limits](docs/RIGGED_CHARACTERS.md).

English, German, Yorùbá and Nigerian Pidgin remain required text languages for new work. Full recorded conversations are English/German, with one approved stock-character Pidgin introduction. Full Yorùbá/Pidgin voice packs remain unfinished.

[Native voice candidate review](docs/voice-review/README.md): actual token/audio measurements and two Pidgin listening samples. These are developer review artifacts, not additional gameplay voices.

## Lübeck Altstadt / Schleswig-Holstein

The new bounded pilot is available from the landing or [lubeck.html](https://adigungta2027.hephzibahbehulah.com/lubeck.html). **Trave courier** has three parked/on-foot handoffs, a fifteen-minute deadline, save/reload, failure/recovery and a first-only $1,400 reward. Behulah's written briefing and controls support English, German, Yorùbá and Nigerian Pidgin. No approved voice recording exists for this briefing. The fourth connected destination preserves older city slots and shared progress; shared travel explanations now support all four languages.

The sourced extract contains 2,553 road segments and 5,765 building footprints. Buildings remain approximate and the Holstentor/Wahmstraße/Untertrave hubs are connected road-access points offset from landmark references. This adds a finite Schleswig-Holstein pilot, not the complete city or state. [Scope and checks](docs/LUBECK_PILOT.md).


## Standalone Scenario Library

The landing's **Scenario Library** opens `scenarios.html`, separate from the Hamburg journey. Its first game, **The Behulah cargo job**, is an original parked-depot armored-truck theft/escape variant: sustained cargo interaction, collection, pursuing guards, drivable getaway, stash, win/failure/replay and an isolated local save. Written text supports all four project languages. [Controls, adaptation and limits](docs/ARMORED_HEIST.md). This is the first of nine independent browser games now published in the Library; the full 40/50+ collection and the source's moving-truck implementation remain unfinished.

The approved stock-character Pidgin introduction is also integrated in Hamburg/training: **Escape → Isaac's introduction (Pidgin)**. Full conversations remain EN/DE; the extra introduction does not imply a full Pidgin or Yorùbá voice pack. The owner recording is not used as the character voice. There are 63 gameplay voice clips including this introduction.

## Floating console landing

The main landing uses an original floating, animated menu over the live city: **Play / select city**, Scenario Library, Training, World saves and Settings, plus Continue when a valid save exists. Keyboard/touch navigation and browser-standard gamepad controls select options. Original synthesized menu sounds unlock after interaction and can be muted; reduced-motion mode disables menu animation. [Behavior and validation](docs/CONSOLE_LANDING.md). This changes navigation, not geographical coverage or the scenario count.


## Adigun neon circuit

The Scenario Library also provides an independent five-lap night race at `race.html`, with seven moving rivals, ordered gates, placement, three nitro charges, simplified drift steering, a lap-three physical roadblock, win/loss/replay and separate local race records. Four text languages and keyboard/touch controls are included. Its fictional course does not claim real city geography or completion of all supplied JS 03/Lua 08 features. [Rules and limits](docs/NEON_CIRCUIT.md).

## Independent gallery stealth

The third Scenario Library entry, **The Behulah gallery**, opens at `gallery.html`. In an original fictional cutaway interior, two guards patrol with wall-occluded sight. Cut the lights, swap the painting while unseen, then extract beside a parked van. Capture, timeout, cancellation, replay/records and validated separate saves have real outcomes. Keyboard/touch and all four text languages are supported. The van is not driveable; gala crowds, multiplayer and source cash/RP rewards remain unfinished. [Controls, scope and public verification](docs/GALLERY_STEALTH.md).


## Bremen Altstadt / Weser lighting inspection

The published Bremen pilot turns the bounded source dataset into a three-stop inspection round. Drive to Ostertorsteinweg, Altenwall near the Weser and Am Wall; park, exit and hold the inspection action for three seconds. The fifteen-minute deadline, interrupted holds, failure/recovery, first-only $1,600 payment, validated Bremen save and guarded connected transfers are implemented. Text and touch-control labels support English, German, Yorùbá and Nigerian Pidgin; the new stock synthetic briefings are English/German only.

Buildings are approximate and the map covers a finite Altstadt district. This is a fictional game inspection, not real electrical instruction, whole-city/state completion or another standalone source scenario. See [Bremen pilot acceptance and publication status](docs/BREMEN_PILOT.md); the receipt records passed CI, deployment and actual public mission/phone verification.

## Behulah drawbridge stunt

Play [the independent drawbridge trial](https://adigungta2027.hephzibahbehulah.com/bridge.html) from the Scenario Library. Time the moving ramp, clear the channel and brake inside the green zone. This short original arcade course has keyboard/touch controls, success, physical failure, retry and isolated records in all four text languages. It is not real city geography or a rigid-body driving simulation. [Verified release and limits](docs/DRAWBRIDGE_STUNT.md).

## Behulah underwater salvage

Play [the independent salvage trial](https://adigungta2027.hephzibahbehulah.com/salvage.html) from the Scenario Library. Swim and dive to recover three tethered crates, manage oxygen, avoid moving sharks and return to the surface boat. Keyboard and multi-touch controls, four text languages, physical failure/retry and isolated validated records are verified. This is a short original fictional arcade field, not real ocean geography or a real diving model. [Rules, limits and release evidence](docs/SALVAGE_TRIAL.md).


## Hannover Mitte / Lower Saxony

Open [Hannover](https://adigungta2027.hephzibahbehulah.com/hannover.html) for **Leine toolkit return**: drive, park, exit and hold the real contact interaction at three ordered stops. The fifteen-minute mission has a first-only $1,800 reward, toolkit custody, failure/recovery, isolated/connected saves, four written languages and EN/DE synthetic briefings. Actual public keyboard completion, four-language touch controls/pickup and connected travel are verified. Eight bounded city pilots and nine standalone games are included; this does not complete the wider world or certify a full phone-driven city mission. [Scope and proof](docs/HANNOVER_PILOT.md).


## Checked car exits

The six city pilots share the checked pedestrian exit selector. Keyboard and touch vehicle controls avoid sampled building/traffic/water obstacles or refuse the exit before changing player/car/profile state. Real-map regressions and actual public controls passed at five previously unsafe locations; broader vehicle/driver realism remains unfinished. [Verified scope and limits](docs/VEHICLE_ACCESS.md).

### Seated driver in mapped city pilots

Isaac now remains visible in the original car interior while driving and returns to the authored walking animations on exit. Shared rendering covers all six bounded pilots; actual public driver/vehicle transitions were verified at five declared geometry regression locations. Cars remain stylised, and passengers, cockpit camera and animated steering/wheels are pending. [Verified release and limits](docs/SEATED_DRIVER.md).

### Driver inspection camera

In any mapped-city pilot, open the pause menu and choose **View driver** for a closer external view; **Restore previous camera** returns to the selected view. The action supports all four written languages without adding permanent HUD buttons. Native view/restore checks passed publicly in all six pilots. This is not a cockpit camera. [Release evidence and limits](docs/VEHICLE_VIEW.md).

## Sixth standalone candidate: Behulah signal tower

The new bounded Lua19 adaptation is implemented and locally native-tested, with a usable ladder, aerial/channel/patch controls, interrupted stationary broadcast, patrol response, solid cover and gate escape. Exact-head CI and actual public release remain pending; the previously verified public baseline is still five standalone games. [Implementation, controls, local proof and limits](docs/SIGNAL_TOWER.md).

## Behulah signal tower

Play [the independent signal-tower trial](https://adigungta2027.hephzibahbehulah.com/tower.html) from the Scenario Library. Climb, align the aerial, connect the console and hold the local broadcast before escaping the responding patrol. Licensed visible characters, actual elevated tool collisions, four written languages, keyboard/multi-touch success, capture/retry and isolated records are publicly verified. This fictional single-player adaptation adds no real-world geography or connected-client radio service. [Controls and verified limits](docs/SIGNAL_TOWER.md).

## Behulah cooperative relay

Play [the independent partner relay](https://adigungta2027.hephzibahbehulah.com/relay.html) from the Scenario Library. Switch between Isaac and Hephzibah, hold the depot gate with one partner, recover a hand-carried case with the other and bring both to the exit while avoiding the guard. Actual keyboard/multi-touch success, capture/retry, two-body collisions, four written languages and isolated records are publicly verified. This is a fictional local gate-assistance variant; source gunfire and multiplayer remain unfinished. [Controls, scope and release evidence](docs/COOPERATIVE_RELAY.md).
