# AdigunGTA2027 — current production state

## Driver handover and the Hamburg witness call

Park in the car, open Pause and choose **Drive as · Hephzibah**. Use the same control to return to Isaac. Both drivers can walk, drive and use the cockpit. The shared car, damage, money, route and progress stay with the player. A police response or unfinished witness report locks the handover.

In Hamburg, brake with Space and stay stopped for four seconds after a reported crash. When Nia calls, give your own account or collect the witness recording at Jungfernstieg first. Follow the road arrows and leave the car with F to interact with E. The driver changes the written conversation. The chapter and existing voice recordings remain Isaac's story.

[Hamburg cockpit](docs/previews/partner-hamburg.png) · [Nia's call](docs/previews/partner-witness.png)

## Eight mapped districts

Hamburg, Berlin, Hannover, Bremen, Frankfurt, Lübeck, Schwerin and Potsdam share cockpit controls, a rear camera and a collision response. Hamburg has the five-step chapter and Nia’s branching witness route. The six other districts outside Hamburg and Berlin also offer passenger rides. PR #59 brought the police and witness story to production. Earlier numbered milestones below describe smaller map sets at the time of those releases.

Isaac’s desktop and phone rigs now steer with both arms. Open Pause → Cockpit to drive from his seat. The instrument panel, wheel, rear camera and door trim share a first-person view across all eight districts.

Cyan arrows now follow planned road segments during driving. Berlin uses the existing directed map route. The regional map supports selecting or clearing a destination. Hamburg shows the active chapter, exploration and witness paths.

The street visibility update adds textured roads, paved paths, tree clearance for external cameras and moving contact shadows. See [world scope and tests](docs/WORLD_REQUIREMENTS.md). The districts remain bounded. Full-city coverage, physical phone performance and console parity remain unverified.

## Earlier shared maintenance: checked car exits

Hamburg, Berlin, Frankfurt, Lübeck and Bremen now use Hannover’s checked-path exit selector through their actual keyboard/context/menu controls. Known source poses could previously put a pedestrian inside an obstacle beside a clear parked car. All 138 source tests, twelve required CI browser groups and actual public 127-file/five-city keyboard/touch geometry regressions pass. A blocked exit preserves player/car/profile state; its explanation supports all four written languages. These geometry fixtures do not certify new full-route driving. Counts remain six bounded city pilots/five standalone games and 63 voice clips. [Release evidence and limits](docs/VEHICLE_ACCESS.md).

## Latest regional increment: Hannover Mitte

Hannover’s native toolkit-return pilot is published and verified: 130 source tests/all eleven CI browser groups, exact public release-marker/127-file equality, full keyboard completion, four-language touch driving/pickup/reload and guarded connected travel. First completion pays $1,800 once; native public cash was $3,300. Current scope is six bounded city pilots/five standalone games and 63 voice clips. Approximate city models, broader realism, the remaining scenario collection and world expansion remain unfinished. [Verified release and limits](docs/HANNOVER_PILOT.md).

## Latest navigation increment: Berlin Mitte

Berlin has a sourced local map with player position/heading, named roads, actual handoff source street, mission route and free-roam hub selection. The matching 3D beacon now follows the selected destination, while active jobs retain their own guidance. Zoom/fit and touch-pan work; closing restores native driving. Required CI and actual public 127-file/four-language UI verification pass. Counts remain six bounded city pilots/five standalone games; complete traffic-law routing and broader realism remain unfinished. [Verified release and limits](docs/BERLIN_NAVIGATION.md).

## Latest shared maintenance release: traffic contact

PR #30 prevents NPC junction transitions into the player or parked vehicle and allows separating movement from an existing traffic overlap. All 116 source tests and required browser groups pass; actual public release-marker/120-file equality and keyboard/phone movement, braking, pause and viewport checks pass. No region, scenario or voice count is added. [Release evidence and limits](docs/TRAFFIC_COLLISIONS.md).

## Latest standalone increment: Behulah salvage

The fifth independent game is published at https://adigungta2027.hephzibahbehulah.com/salvage.html. Actual public HTTPS verification matched the release files and passed native keyboard/touch recovery, physical wildlife failure, four-language phone controls, isolated saves and storage recovery. Three-crate salvage, depth/oxygen, solid wreck contact and wildlife avoidance are implemented in a bounded original fictional arcade field. [Verified release and limits](docs/SALVAGE_TRIAL.md). Current scope is six bounded city pilots and five standalone games; the remaining supplied collection and wider world remain unfinished.

**Bremen Altstadt / Weser lighting inspection, Lübeck Altstadt / Trave courier, animated nearby human characters, Adigun Energy, four-language regional controls, connected progression across all six published pilots, Frankfurt Innenstadt, Berlin Mitte, Harbor conversation controls, Hamburg district population/travel, Harbor lights and Chapter One are merged, published and verified.**

Play Hamburg: https://adigungta2027.hephzibahbehulah.com/

Play Berlin: https://adigungta2027.hephzibahbehulah.com/berlin.html

Play Frankfurt: https://adigungta2027.hephzibahbehulah.com/frankfurt.html

Play Lübeck: https://adigungta2027.hephzibahbehulah.com/lubeck.html

Play Bremen: https://adigungta2027.hephzibahbehulah.com/bremen.html

Play Hannover: https://adigungta2027.hephzibahbehulah.com/hannover.html

**Try the new conversation:** Enter Hamburg → Escape → Harbor crew mission → Play conversation. Select English or Deutsch. Choose the careful or express job to start. Follow the gold route, park, exit with F and hand over with E. Tab opens the existing five-objective chapter. Escape also opens the landmark journal.

## Hannover source foundation

The bounded ODbL Hannover source foundation has been promoted into the verified runtime pilot. Its original foundation release added no public runtime destination; the later pilot release is documented above. [Counts, provenance and remaining gates](docs/geography/HANNOVER_PREPARATION.md).

## Previous standalone increment: Behulah drawbridge

The fourth independent game is live at https://adigungta2027.hephzibahbehulah.com/bridge.html. Public verification matched 116 game files and passed keyboard success, physical water failure, phone controls, four text languages and isolated records. This is a short original arcade stunt, not real geography or full vehicle physics. [Release evidence and limits](docs/DRAWBRIDGE_STUNT.md). At that release, scope was five bounded city pilots and four standalone games; the remaining source collection/world expansion is unfinished.

## Previous regional increment: Bremen Altstadt

The bounded Bremen pilot has three ordered drive/park/on-foot lighting inspections, sustained three-second actions, a fifteen-minute deadline, failure/recovery, first-only $1,600 payment and validated separate/connected progress. Written controls and briefings support all four languages; new stock synthetic speech is EN/DE only. This is a fictional game inspection on approximate sourced geometry, not an electrical procedure or completed city/state. At that regional release, public scope was five bounded city pilots and three standalone games. The owner assigns AdigunGTA2027 to the Trading brand.

PR #26 merged as `6954036931bf8b2987029713c062e36542a287eb` from exact tested head `5d436defa5076bf30c6a7bfacc330116a40d7b92`; compiled source `539e72936d991ca416965448b699c9356c2ce823`. CI `49957173856` passed 96 pure tests and all fifteen browser suites; Pages `49958780771` succeeded. At `2026-12-17T02:38:29Z`, actual public verification matched 112 game files plus release marker and passed complete keyboard success, recordings, reload/replay, protected imports, connected travel, near-deadline imported-save loss/retry and four-language phone controls. Vehicle condition was 92.44%; phone HUD measured 12.2–12.4%, with no page errors. See `docs/BREMEN_PILOT.md` and `docs/previews/bremen-live-*.json` for exact scopes and the software-rendering viewport limits. The full scenario collection and broader world coverage remain unfinished.

## Previous source-only milestone: Bremen Altstadt

The bounded Bremen dataset is published as preparatory data, with four source-tile hashes, ODbL attribution and three collision-safe input-driven road legs. It does not expose a playable destination or add a completed German state. Bremen's mission, spoken briefings, save/travel and browser acceptance remain separate work. See `docs/BREMEN_PREPARATION.md`.

PR #25 merged as `ab0d28c555c821185cd5358bc14c893d16dcaed8`; tested head `7a96578817221d48e6c6fb1716dd9016a142d483`, compiled source `2df6dbac7e17ac1eade6f3ac1b901517dcc25ea5`. CI `49945912571` passed 89 pure tests and all fourteen browser suites; Pages `49947553982` succeeded. The public audit matched 107 game/data files plus release marker (`docs/geography/bremen-live-files.json`). At that foundation release, available scope was four bounded city pilots and three standalone games.

## Latest standalone increment: The Behulah gallery

A third independent Scenario Library game is live at `gallery.html`: an original fictional cutaway gallery, two physically patrolling guards with wall-occluded vision, suspicion/capture, timed power cut, sustained unseen painting swap and extraction to a parked van. Keyboard/touch, four text languages, pause/retry/records and validated separate saves are implemented. The van is not driveable; gala crowds, multiplayer and source cash/RP rewards remain unfinished. See `docs/GALLERY_STEALTH.md`.

PR #24 merged as `a3e9079224e644ebafb9b836414b6f2c73f75ab9` from exact tested head `5cb080fb71dc107552eb7daf597053e9e6a193f1`; compiled source `fcac2610c1c6ea547a275c2898d61c9205460b91`. CI `49940829770` passed 87 pure tests and all fourteen browser suites. Pages `49942151619` succeeded. Public audit completed `2026-12-17T00:35:22Z`: 106 game files plus release marker matched; actual keyboard success/patrol failure, reload/replay, save isolation and four-language phone/storage checks passed with zero page errors. See `docs/previews/gallery-live-*.json`. Remaining scenarios and broader world coverage are unfinished.

## Previous standalone increment: Adigun neon circuit

A second independent Scenario Library game is available at `race.html`: five ordered laps, seven moving rivals, race placement, three nitro charges, simplified drift steering, a lap-three physical barrier, win/loss/replay and an isolated local save. Setup and controls support English/German/Yorùbá/Pidgin, keyboard and touch. This is an original fictional closed circuit, not real city geography or all JS 03/Lua 08 features. Named shortcuts, police pursuit, tire punctures, tuning and source cash/RP/livery rewards remain unfinished. See `docs/NEON_CIRCUIT.md`.

PR #22 merged as `c94a097d78e420771d9fe822343c08a00f567de0`; exact tested head `627898f6ab6e30508c7e15e9e77c964418a59004`, compiled source `cf4291908b741c7b223c3d7e290491e51f03b5b8`, matching tree `10bd359753c2a0a84d9779ed3304eaa70cd87246`. CI `49928507305` passed 79 pure tests and all thirteen browser suites; Pages `49929757371` succeeded. The existing floating landing and all four bounded city pilots remain available. Full source collection and world coverage remain unfinished.

PR #23 corrected frame-dependent rival-contact drag and merged as `82e89a346034d4e78285fd14524fa70b4bfefca5`; compiled source `6a8314872b69a32dca3e5e2246845b9870effd4f`. CI `49935902298` passed 81 pure tests and all thirteen browser suites; Pages `49936916523` succeeded. Completed public verification on `2026-12-17T00:14:54Z` matched 102 game files plus the release marker and passed an actual full keyboard win, separate native-clock wreck, records/save isolation and four-language phone/storage checks. See `docs/previews/race-live-evidence.json` and `race-live-files.json`. The later gallery increment is documented above.

## Latest landing increment: floating console menu

The main landing retains the animated Hamburg backdrop and adds a floating, staggered entrance menu. Play opens the actual city selector; existing Continue, Scenario Library, Training, World saves, settings and help remain connected to their real actions. Focus/selection uses original synthesized sounds after a browser interaction, with mute and reduced-motion behavior. Four text languages, keyboard/touch controls and browser-standard gamepad mapping are implemented; a physical PS5 controller has not been tested. [Behavior](docs/CONSOLE_LANDING.md).

PR #21 merged as `38097a76a109ad9871a6dca0e312f4cfa3e494c1` after [CI 49924297049](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49924297049) passed 73 pure tests and all twelve browser suites. Exact tested head `2bbb2b5217831e87a9b6bee7fa6c069e1ae34131`; compiled runtime source `154539a506a3e3c1898bf37c18e069ab84c9ac43`. The merged tree matches the tested candidate. [Pages 49925725069](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49925725069) succeeded. Public verification matched 98 game files plus the release marker and passed four actual landing browser check groups with no page errors (`docs/previews/landing-live-files.json`, `landing-live-console-evidence.json`). City coverage and the one published standalone scenario are unchanged. The in-progress race is not part of this release.

## Previous increment: standalone Scenario Library

The new library at `scenarios.html` contains one original independent game: **The Behulah cargo job**, a parked-depot armored-truck theft/escape variant of source Lua 07. Cargo opening/collection, physical getaway, pursuing guards, stash eligibility, actual capture, timeout/wreck/cancel, replay/records and validated separate local saves are implemented. Written controls and briefing support all four languages. The city journey is not a prerequisite and its save bytes are untouched. This does not claim the source's moving truck, thermal particles, police wanted-system or cash loot, nor a finished 40/50+ collection. See `docs/ARMORED_HEIST.md` for controls and explicit adaptation limits.

### Standalone release receipt

PR [#20](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/20), merge `5d50cfcba51fd692d52a37a6ddaf3ea9d26172b3`. Exact tested candidate `f78effb69627129690e8b308758a8948df6b44e0`; compiled runtime source `2b1ad8498bf1639e6b057c089def03441bf07d42`; public asset revision `a77b4e5109d5ee32a5bf`. The merged tree matches the tested candidate. [CI 49918591643](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49918591643) passed **73 pure tests and 11 browser suites** across five parallel groups. [Pages 49920030465](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49920030465) succeeded.

Actual public HTTPS bytes for **98 game files plus `release.json`** match the staged build. Four public end-to-end check groups passed: physical keyboard success; actual capture/replay/reload/cancel/teardown; byte-for-byte city/connected save isolation; and four-language phone touch/pause/layout, malformed-save recovery and quota failure retaining the active run. Receipts and actual captures: `docs/previews/heist-live-files.json`, `heist-live-evidence.json`, `heist-live-*.png`. Local full-run evidence is recorded separately; storage-failure coverage is included in current CI and the public run. Measured local phone HUD area is 11.72% EN, 11.94% DE, 12.33% YO and 11.98% PCM of a 390×844 viewport, including touch controls and excluding the pause dialog, with no overflow (`heist-hud-budget.json`). These software-rendered checks are not a physical-device frame-rate claim.

Play: https://adigungta2027.hephzibahbehulah.com/scenarios.html . One independent parked-depot game is published; the remainder of the source collection and geographic target are unfinished. No paid service, billing setting or reference repository was changed.

## Published since the Lübeck receipt

- Approved stock-character Pidgin introduction: PR #18, merge `b1ac3b7`, CI `49909967189` and Pages `49911552369` successful. 67 pure tests and ten browser suites passed. Five actual public character checks and 93 files plus the release marker verified; receipts `docs/previews/isaac-pidgin-live-*`. Gameplay audio now totals 59 clips, including one Pidgin introduction, while full conversations remain EN/DE.
- Official owner-supplied banner: PR #19, merge `69f36ea`, CI `49915154880` and Pages `49915190992` successful. The unchanged 1280×460 artwork is identified by its hash in `public/brand/source.json`. Four live desktop/mobile/landscape/studio logo checks passed; receipts `docs/previews/brand-live-*`. Reference repositories remained unchanged.

## Previous increment: Lübeck Altstadt / Schleswig-Holstein

The fourth bounded pilot is live at `lubeck.html`, linked from the branded landing and connected-region menus. The source extract contains 2,553 road segments, 2,379 graph nodes, 5,765 building footprints, 17 water polygons, 27 parks, 1,989 street features, 3,657 walkway segments and 89 traffic controls. These are source counts, not a claim that every feature is rendered/interactive. Holstentor/Wahmstraße/Untertrave hubs are connected road-access points about 38.0m/14.2m/105.2m from requested landmark references. Buildings are approximate; this is not all Lübeck or Schleswig-Holstein.

Trave courier has three parked/on-foot handoffs, a fifteen-minute deadline, save/reload/import/export, recovery and a first-only $1,400 reward. Behulah's written briefing and new controls support English/German/Yorùbá/Pidgin; no approved recording exists for this mission. Narrow Old Town turns use a 3.5m checkpoint radius; existing missions retain their previous 11m radius. Post-handoff routes start from the parked car. Older three-city world saves retain their profile/slots when entering the fourth destination. Shared connected-travel descriptions and save messages now also have authored German/Yorùbá/Pidgin text without hardcoded three-city counts. [Scope and sources](docs/LUBECK_PILOT.md).

The owner's listening review rejects both the initial unclear Pidgin samples and the properly conditioned introduction's sound quality, despite confirming its words. They remain developer review artifacts, not game voices. A separate Piper stock-character introduction was subsequently approved by the owner for sound/pronunciation; it is saved with its exact hash but is not yet a full gameplay voice pack. The owner recording is pronunciation/quality reference only; Isaac must use a different character voice. Uploaded personal audio and third-party conversation video are outside this repository. [Voice direction](docs/VOICE_DIRECTION.md).

## Previous increment: animated nearby human characters

Isaac, nearby Hamburg crew and the nearest mapped-city pedestrians now use clothed skinned CC0 human models. Two stock bases have desktop and compact phone variants (four files), each with 65 joints and the same five unique idle/walk/jog/talking/interaction clips. The desktop ambient detail limit is eight; phones use two and simpler diffuse materials. Distant figures retain procedural geometry. Actual recording playback drives the speaking gesture; Pause/Resume/Stop controls the animation while mission and ambient clocks remain paused. Walking uses a closer collision-checked camera. A separate pause-menu vehicle action makes touch exit available beside conversation contacts; Talk correctly displays E. See [docs/RIGGED_CHARACTERS.md](docs/RIGGED_CHARACTERS.md).

New model-download recovery messages support English, German, Yorùbá and Nigerian Pidgin. Existing audio remains EN/DE only. These models are licensed stock bases, not the owner's face or uniquely scanned cast. Facial lip synchronization, vehicle boarding animation and higher-fidelity city facades remain unfinished. No geographic expansion or additional supplied scenario is claimed by this increment.

## Previous increment: Adigun Energy and four-language controls

**Native voice follow-up:** two pinned SpeechT5 candidates were executed locally. Correctly accented Yorùbá lines lose 5/11 tokens and were rejected before synthesis. Two Pidgin samples were generated without unknown tokens, but are quiet and one has a very fast apparent pace. Neither is approved for gameplay. See [the actual review evidence and samples](docs/voice-review/README.md). All 58 production voice clips remain English/German; this review changes no runtime or playable geography.

Escape → **Adigun Energy** opens a service panel in all three cities and training. Stop your selected car within 18m of the original gold marker at the city entrance. Each of six cars retains its own level; Isaac Volt R uses battery energy. Driving consumes energy; at zero the engine cannot accelerate, while momentum and walking still work. A top-up adds up to 25 points: fuel $3/point, electricity $2/point, rounded up for a final fractional fill. Wrong location, motion, pursuit, disabled player/car, insufficient cash and a full tank reject without charging. Recover cancels the job, returns to the entrance and supplies a selected-car reserve up to 20%. Switching cars, travel, repairs and rest do not refill. All city/connected/JSON save formats retain energy, with legacy migration and strict malformed-value rejection. See [docs/VEHICLE_ENERGY.md](docs/VEHICLE_ENERGY.md).

The service panel and Berlin/Frankfurt briefing/action text support **English, German, Yorùbá and Nigerian Pidgin**. Text and actual EN/DE recording selections are independent; Yoruba/Pidgin recordings are not fabricated or relabelled. Their speech candidates and remaining validation are recorded in [docs/VOICE_LANGUAGE_CANDIDATES.md](docs/VOICE_LANGUAGE_CANDIDATES.md). Owner-requested text names include Adigun Energy, Hephzibah Behulah Motor Works, Oluwole GT, Isaac Volt R, Hephzibah Runner and Behulah Sentinel. AGENTS.md requires all four text languages in new work.

The owner's confirmed education/Lagos/Kwara/Ukraine/Germany/language/work chronology is saved in [docs/story/ISAAC_JOURNEY.md](docs/story/ISAAC_JOURNEY.md), a four-language outline and a narration draft. These are story requirements, not newly playable Nigeria/Ukraine chapters. The earlier free CC0 character-base research is historical; the subsequent clothed/animated increment above now ships those derived assets with licences and reproducible conversion scripts.

## Previous increment: connected published regions

Enter a published city → Escape → **Connected regions** to move between the three pilots. The departing player's cash, selected/owned car, tuning, health, vehicle condition, armor and language preferences carry over. Each city's chapter/courier progress is retained. Travel is free page-based fast travel; it does not heal, repair or pay. Active objectives, pursuit and movement block travel. The first connection adopts the departing player's balance rather than adding legacy wallets. Most recently entered connected tabs own the save; older tabs cannot overwrite it.

**World saves** on the main landing and **Connected save files** in travel menus export/import the whole journey. Web Locks and epochs protect one authoritative local record; no account/cloud/multiplayer server is introduced. See [docs/WORLD_TRAVEL.md](docs/WORLD_TRAVEL.md). Continuous streaming, complete cities and wider geographic coverage remain unfinished.

## New supplied scenario requirements — one browser system delivered

The new uploads contain 40 numbered entries: 20 Lua/FiveM systems and 20 JavaScript mission descriptions. Five supplied JavaScript scenario modules fail syntax checks; the browser code is a reference-card viewer, not a playable mission engine. All ten videos were visually sampled over their durations, with selected closer windows; audio was not reviewed. [Reference review](docs/scenarios/REFERENCE_REVIEW.md) records timestamps, defects, dependencies and the work order. [Scenario inventory](docs/scenarios/SUPPLIED_SCENARIOS.json) preserves all 40 supplied entries. Supplied Lua system 10 now has the original playable browser energy adaptation above; the other 39 source entries remain pending. The owner's more-than-50 target remains broader than the two supplied lists. These additions preserve the branded landing/full-screen studio, original assets, four text languages and accurately labelled available speech.

## Previous increment: sourced Frankfurt Innenstadt studio

The third playable region is a bounded Frankfurt Innenstadt extract, reachable from the main landing or `frankfurt.html`. It includes 4,063 source road segments, 3,807 graph nodes and 4,053 building footprints, with source-position scenery, directed traffic and walkers. The opera road approach is approximately 124m from the landmark reference. Buildings remain approximate models; heights are capped at 160m in the current importer, so the skyline is not a precise reconstruction.

Main river dispatch has three ordered parked, on-foot handoffs at Hauptwache, Mainkai and the opera road approach, a 900-second deadline, failure/recovery and a one-time $1,600 payment. Jonas's original English/German neural recordings use speaker ID 1, distinct from Berlin's ID 0. There are **58 recordings total** across the regions. Frankfurt has its own validated local save/reload/export/import and navigation back to Hamburg. Existing Hamburg and Berlin save keys are preserved. These previous standalone-save descriptions are historical; connected progression is now delivered as described above. Seamless intercity driving and regional streaming remain unfinished. See docs/FRANKFURT_PILOT.md.

## Previous increment: sourced Berlin Mitte studio

The second playable region is a bounded Berlin Mitte extract, available from the main landing page or `berlin.html`. It has 4,626 source road segments, 4,443 graph nodes and 3,826 building footprints, with source-position scenery, directed traffic and walkers. Hamburg-specific cast placements and landmark profiles are disabled in this studio. Buildings remain approximate models, not exact landmark facades or photogrammetry.

Mitte exhibition courier has three parked, on-foot handoffs at Friedrichstraße, beside Gendarmenmarkt and back at Ebertstraße, a 900-second deadline, failure/recovery and a one-time $1,200 payment. Ada's original EN/DE neural briefings add two recordings: **56 recordings total** across both regions. Berlin has an independent validated local save, reload, export/import and navigation back to Hamburg. Hamburg save bytes are preserved. These previous standalone-save descriptions are historical; connected progression is now delivered as described above. Seamless intercity driving and regional streaming remain unfinished. See docs/BERLIN_PILOT.md.

## Latest increment: conversation playback

Harbor crew scenes now support Pause/Resume at the current recording timestamp and Replay line for an individual numbered speaker turn. Stop, spoken-language changes, completion and audio failure clear the active-speaker marker and reset controls. Text language remains separate from spoken language. The existing original synthetic cast, 18 authored turns, 54 bilingual clips, mission choices and geography are unchanged. See docs/CONVERSATION_CONTROLS.md.

Direct Begin also starts the default Careful route correctly. The public audit exposed a pre-existing click-event argument bug; PR #11 wraps the menu callback and tests the direct start before variant selection.

## Latest increment: release-data revision keys

Map, voice and reference-photo requests now use the same content revision recorded in release.json. Replacing public files under unchanged names changes the client/data cache identity; repeated playback within one release can still use the cache. Source/docs-only edits outside public do not invalidate data caches. Load the new application version to use its data identity; running sessions are not hot-replaced. Content, geography, pricing and saved progression are unchanged. See docs/ASSET_REVISIONS.md.

## Latest increment: living districts and guarded travel

The existing bounded Hamburg extract now maintains its population around the player across HafenCity, Jungfernstieg and Berliner Tor. The pool remains 36 civilian cars and 48 walkers. Continuous movement reassigns only distant actors, preserves nearby ones and excludes reassignment from movement-distance counters. There are 6,256 checked walking segments across source footways/modeled pavements and 318 source street-name plates with distance culling. This does not add geographic coverage or network map-tile streaming.

**Press M → Hamburg district travel.** A $100 fast transfer moves the player and selected vehicle to one of the three actual imported hubs, facing a permitted outgoing source-road direction. Damage/progression are preserved and position/payment save immediately. Active jobs or GPS, pursuit, movement, disabled players/vehicles, insufficient funds, duplicate/current and unknown destinations are guarded. English/German controls and touch travel are verified. See docs/DISTRICT_TRAVEL.md.

## Delivered functionality

- Original full-viewport Three.js 3D game, separate branded landing view, keyboard/touch controls and compact HUD. Six vehicles, walking, garage, police pursuit, races, deadlines, failure/retry, local saves and validated import/export remain available. No account, cloud save, multiplayer or hosted AI service is connected.
- Bounded Hamburg extract: 8,782 road segments, 8,204 graph nodes, 3,458 building footprints, 43 water polygons, 60 park polygons, 13,504 source footway/path segments and 439 source traffic-control nodes. This is a documented pilot extract around HafenCity, Jungfernstieg and Berliner Tor, not all Hamburg.
- Hamburg pilot street life: **48 animated walkers and 36 civilian cars**, checked walking paths/modeled pavements, directed source roads/one-way tags, lane offsets, speed tags/defaults, queues, player/pedestrian yielding, basic junction reservations and vehicle collision checks. There are 318 source street-name plates and 411 modeled source-position signal heads. Signal timings and pavement boundaries are original game approximations, not a live traffic feed. Police/rivals retain their existing separate chapter behaviors. Ambient actors restart on world creation.
- Source-position scenery includes 8,731 trees, 1,198 lamps and 849 benches: 10,778 props. Museum and SPIEGEL have distinct original facade treatments. Footprints/positions are sourced; dimensions, surfaces and some heights remain approximations, not photogrammetry. Props are visual detail rather than new collision obstacles.
- **Harbor lights:** four ordered roadside handoffs at the museum, Lohsepark, Ericusspitze and dispatch. Careful: 720s/$1,400; express: 420s/$2,200. Damage reduces cargo integrity; deadline/cargo/player/vehicle failure pays nothing. Parking, stepping out, handoff, retry and active saves work. First completion pays once; replays can improve the saved best time without farming rewards.
- Original multi-character conversation: Nia, Emil, Leonie and the player exchange 18 authored turns, with meaningful careful/express choices. Existing Kade/Mara recordings are upgraded too. **54 English/German MP3s use six distinct licensed synthetic voice profiles.** Playback alternates real clips and supports stop/replay/language selection. Characters have distinct roles and clothing/accessories. These are neural synthetic performances, not human actors, live AI or AAA cinematics.
- 34 stock-model pace outliers are adjusted with pitch-preserving processing. All 54 actual MP3 frame durations pass measured script-word pace guards; source hashes, speaker IDs, original model cards, CC BY 4.0 sources and adjustments are retained in the voice manifest. Models/generation tools are not downloaded by players.
- Chapter One retains five linked objectives, safehouse/reputation progression and City Operator contracts. Three optional landmark GPS destinations retain one-time $250 discoveries. Chapter, discovery and Harbor lights saves support additive schema-v2 fields and older save migration; routes/rewards are rebuilt from canonical specifications.
- Chapter briefings/core UI support English, German, Yorùbá and Nigerian Pidgin. New mission objectives/core labels support all four; full new crew conversation is authored in English/German, with an English fallback for the other two pending translation/review. The original training city and 10,000 seeded contract configurations remain available. No unavailable worldwide destinations are presented as playable.

## Incremental publication

| Increment | Merge | Validation | Pages |
| --- | --- | --- | --- |
| [Street life, PR #5](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/5) | `48ef9d5` | [27 simulation tests + 28 general browser checks](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49729635976) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49730494242) |
| [Crew mission, PR #6](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/6) | `66fac61` | [31 simulation tests + general/focused browser checks](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49731962975) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49733163359) |
| [Conversation pace, PR #7](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/7) | `f3a47da` | [32 simulation/audio tests + general/focused browser checks](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49733950039) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49734813115) |
| [District population/travel, PR #8](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/8) | `7d7709e` | [37 simulation/audio tests + three browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49738568237) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49740014739) |
| [Public asset revisions, PR #9](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/9) | `519dd93` | [39 simulation/audio/data tests + four browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49741814152) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49743554049) |
| [Conversation controls, PR #10](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/10) | `e8cf5f2` | [39 tests + four browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49745447747) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49746659318) |
| [Default Harbor start, PR #11](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/11) | `d5f33df` | [39 tests + four browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49747030039) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49748340811) |
| [Berlin Mitte, PR #12](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/12) | `0aa12f2` | [43 tests + five browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49846368825) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49847958706) |
| [Frankfurt Innenstadt, PR #13](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/13) | `d8f5210` | [47 tests + six browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49849785595) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49851510051) |

| [Connected regions, PR #14](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/14) | `fb4bb7a` | [51 tests + seven browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49861840664) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49864713655) |

| [Adigun Energy + four-language controls, PR #15](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/15) | `60dba8c` | [56 tests + eight browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49874729766) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49877093434) |

| [Animated human characters, PR #16](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/16) | `76c8e0f` | [59 tests + nine browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49886325830) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49889133675) |

| [Lübeck + four-language journey, PR #17](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/17) | `743ed14` | [65 tests + ten browser suites](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49898618904) | [Success](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49901187955) |

Historical Lübeck tested candidate: `9a27ddb9c570ebddd058a1f5465e97ba0076e39b`. Compiled runtime source: `d036118a03146ea460bff62467e934351cd9b42d`. Public data revision: `1818ad91e5addd0d1ea3`. Each latest merged tree was checked against its exact tested candidate and has no runtime differences. Existing free main/root Pages hosting and custom domain were retained. No paid service, billing setting or reference-repository change was introduced.

## Measured acceptance

Latest public verification at `2026-12-16T20:54:12.468Z` compares **91 game files plus release.json** byte for byte with the exact deployed candidate. Four real-public-browser checks pass for landing navigation/map rendering and distinct four-language written briefings; actual keyboard driving/braking, active mission position/deadline and Pidgin save/reload; active-objective locks and real Lübeck–Hamburg–Lübeck transfers with retained money/language; and actual Yorùbá/Pidgin phone acceleration/layout. Both phone HUDs are below 15% (about 13.18%/13.25%) without document overflow. No uncaught browser errors. All game responses are actual published HTTPS bytes through curl with normal CA validation; no fixture game responses. `docs/previews/lubeck-live-files.json`, `lubeck-live-browser-evidence.json` and `lubeck-live-*.png` preserve the evidence. Local acceptance is in `lubeck-browser-evidence.json`; the separate current connected-world regression is saved as `lubeck-world-browser-evidence.json` and associated captures.

Five Lübeck pure tests include two complete physically driven laps through source building/water collision geometry using braking/vehicle exits/on-foot handoffs and first-only payment; save/malformed/failure cases and native text. A further connected-save test covers older three-city saves entering Lübeck. Full CI passes all **65 pure tests and ten browser suites**. Hamburg Continue checks explicitly wait for real map initialization and assert persisted GPS data before reload; invalid-import feedback is checked in the selected German interface while proving the authoritative save is unchanged.

Previous character public verification at `2026-12-16T19:51:25.842Z` compares **88 game files plus release.json** with the exact deployed candidate. Three actual-public-browser checks cover versioned GLB loading, keyboard exit/walking and idle/jog clips, close camera and actor budgets; actual Nia speech and held mission/traffic clocks with animation Pause/Resume/Stop; and real touch-menu exit, compact phone models and layout. No uncaught browser errors. Phone HUD coverage is 12.99%, with no document overflow. HTTPS game responses are actual public bytes through curl with normal CA validation, without fixture game responses. Evidence: `docs/previews/characters-live-files.json`, `characters-live-browser-evidence.json` and `characters-live-*.png`.

Local `characters-browser-evidence.json` adds a deliberate model-download failure check, proving the localized reload message and playable simpler figures. Three new pure tests verify asset hashes/bounds, normalized clips/clothing/budgets, nonmutating nearest-actor selection and four-language errors. All 59 pure tests and nine browser suites passed CI. Controlled initial/final software-renderer samples are saved in `characters-initial-software-evidence.json` and `character-software-renderer-evidence.json`. Compact models reduced measured rendered geometry from 201,040 to 132,988 triangles in the compared phone scenes; final fallback/detailed software samples averaged approximately 443/490ms per frame. These noisy SwiftShader samples and startup-inclusive diagnostic averages are not physical-device FPS claims.

Previous energy public verification at `2026-12-16T18:54:57.714Z` compares **82 game files plus release.json** with the exact deployed candidate. Five actual-public-browser checks cover depletion/recovery, fuel payment and reload, refusal away from the service point, Yorùbá/Pidgin mobile service controls, separate regional text/voice choice and energy/payment retained through Berlin/Frankfurt travel/reload. Controlled valid local saves exercise the cases; all game responses are actual published HTTPS assets via curl with normal CA validation. No uncaught browser errors. Evidence: `docs/previews/energy-live-files.json`, `energy-live-browser-evidence.json` and `energy-live-*.png`. Local evidence includes `energy-browser-evidence.json`, `energy-hud-evidence.json` and `region-language-evidence.json`. The three main phone layouts measured 13.91%, 13.19% and 12.88% HUD coverage; all four Berlin/Frankfurt Yorùbá/Pidgin phone cases are below 15%, with no document overflow and retained text/spoken choice after reload. All eight browser suites passed CI.

Previous connected-world public verification at `2026-12-16T17:57:21.450Z` checks all **81** published HTML/assets/maps/voices/licenses/branding/photos byte for byte. Four connected-journey checks cover actual Hamburg → Berlin → Frankfurt → Hamburg navigation, shared car/tuning/damage/finances and city progress, reload, active-objective locks, whole-world export, invalid import without mutation and valid restore with a fresh epoch. The test uses a controlled valid existing local save to exercise those fields; game responses are actual published assets, with normal HTTPS verification through curl. No uncaught browser errors. Evidence: `docs/previews/world-live-evidence.json`, `world-live-menu.png`, `world-live-frankfurt.png`; focused local evidence: `world-browser-evidence.json`, `world-travel-menu.png`, `world-frankfurt-arrival.png`. Four added pure tests cover eligibility, profiles, storage failures, interrupted arrivals and stale ownership. All seven browser suites passed CI.

The 65 simulation/audio/data tests include all five chapter objectives and both four-stop Harbor lights variants completed through actual forward/reverse/steering/braking, vehicle exit and handoff actions against building/water collision geometry; failure/retry; one-time payment; canonical save/load and malformed-save rejection; road direction, red/green behavior, queues and walkers; and independent measurement of every MP3's frame duration and pace/provenance. District tests cover exact payment/source-hub/heading/save behavior, denial without mutation, bounded actors in all three hubs, off-screen reassignment/distance accounting, and an actual input-driven journey of more than 450m that automatically moves the population anchor while retaining the active mission.

The full CI browser command runs ten suites, including character and Lübeck checks, and retains **28 general checks, seven focused mission/conversation checks, five district-travel checks a public-data revision request check four Berlin checks and four Frankfurt checks**. These exercise actual English/German alternating speech, mode selection, keyboard driving/parking/first handoff and Continue, alongside chapter/landmark/living-street/volume/progression checks. Three phone layouts retain touch controls, reachable dialogs, no document scrolling and HUD coverage below 15%. The district suite additionally verifies mapped arrivals with actual actor movement and Continue, active-mission protection, German map controls and touch transfers without document scrolling. A separate German-interface check confirms authored German transcript and actual audio playback.

Previous Frankfurt public verification at `2026-12-16T16:55:24.148Z` checks all **81** published HTML, compiled assets, maps, voices, credits, branding and reference photos byte for byte. The live landing opens actual Frankfurt source geography; English/German recordings play; keyboard driving and source-position traffic/walkers move; active position, mission and remaining time survive save/reload; and return to Hamburg's existing full-screen studio works. No uncaught browser errors. HTTPS responses came from the actual public site through curl with normal CA validation because Chromium lacks the environment proxy CA; no fixtures or insecure TLS flags were used.

Current records: `docs/previews/frankfurt-live-evidence.json`, `frankfurt-live-studio.png`, `frankfurt-browser-evidence.json`, `frankfurt-briefing.png`, `frankfurt-studio.png` and `frankfurt-mobile.png`. Local browser acceptance includes actual touch acceleration and HUD coverage below 15 percent without document overflow. CI additionally preserves existing Hamburg and Berlin save bytes. The entire courier route is completed through actual driving inputs and collision geometry in the simulation test.

Previous Berlin release public verification at `2026-12-16T16:38:35.717Z` checks all **75** HTML, compiled, map, voice, credit, brand and reference-photo files byte for byte. The live landing opens Berlin; actual English/German briefings play; keyboard driving and source-position traffic/walkers move; active position, mission and remaining time survive save/reload; and return to Hamburg's existing full-screen studio works. No uncaught browser errors. HTTPS responses came from the actual public site through curl with normal CA validation because Chromium lacks the environment proxy CA; no fixtures or insecure TLS flags were used.

Previous Berlin records: `docs/previews/berlin-live-evidence.json`, `berlin-live-studio.png`, `berlin-browser-evidence.json`, `berlin-briefing.png`, `berlin-studio.png` and `berlin-mobile.png`. The local mobile browser check used actual touch events and measured HUD coverage below 15 percent. The whole courier loop is additionally completed through driving inputs/collisions in the simulation test, with parked on-foot handoffs and one-time payment.

Previous conversation-controls public verification at `2026-12-16T07:58:32.850Z` checks all **68** compiled/map/photo/credit/voice files byte for byte. Actual English scene playback, held pause timestamp, resumed recording, German single-line completion, speaker cleanup, spoken-language cancellation and closing the conversation pass. Direct default Careful mission start and active save/reload/Continue pass on the deployed site. No uncaught browser errors. HTTPS responses came from the actual public site through curl with normal CA validation because Chromium lacks the environment proxy CA; no fixtures or insecure TLS flags were used.

Previous conversation-controls records: `docs/previews/conversation-controls-live-evidence.json`, `conversation-controls-live.png`, `harbor-browser-evidence.json` and `default-start-browser-evidence.json`. The focused local receipt identifies its tested scope; CI for PR #11 additionally exercises the direct default start before the full conversation/delivery/save checks.

Previous release public verification at `2026-12-16T07:29:20.915Z` checks all **68** compiled/map/photo/credit/voice files byte for byte, and checks the actual browser-fetched game responses against the deployed candidate too. Every observed map, English/German voice and photo request uses the expected release data revision. District transfers/Continue, moving populations, mission protection, conversations, landmark GPS, chapter driving/saves/audio, zero-volume muting and credited photography pass. The public scene rendered and captured an actual 3840×2160 WebGL buffer. No uncaught browser errors. Public HTTPS was forwarded through curl with normal CA validation because Chromium lacks this environment's proxy CA; no fixture assets or insecure TLS flags were used. Software-renderer measurements do not establish gaming-GPU performance or universal device compatibility.

Previous release audit records: `docs/previews/public-asset-live-evidence.json` and `public-asset-browser-evidence.json`. The existing district screenshots still depict the unchanged interface. Earlier records remain historical evidence rather than current asset inventories.

Publication connection: the previous release used the connected GitHub app after an expired CLI credential. The current environment can fetch/push and merge through the configured CLI again. Commits use the Codex no-reply address, retaining GitHub email-privacy protection. No credentials were copied into the repository.

## Active global goal and remaining work

The thread's Codex Goal remains active: detailed Hamburg, all 16 German states, Europe and global regions. **Citywide Hamburg, Germany, Europe and global coverage are unfinished.** Read docs/WORLD_REQUIREMENTS.md before expanding. New regions need actual licensed data, identifiable assets, tested streaming/travel, playable content, languages, persistence and verified publication. Personal residential addresses and home markers must not be published.

Higher fidelity architecture/characters, actor-quality performances and facial animation, broader region streaming, full four-language conversation translation/native review, native/Unity/console builds, combat, multiplayer and advanced scenarios remain further work. This verified browser increment does not complete the full original specification. See docs/STREET_LIFE.md, docs/HARBOR_LIGHTS.md, docs/VOICE_PACING.md, docs/REQUIREMENTS.md and docs/geography.

Frankfurt source configuration is in `docs/geography/regions/frankfurt.json`; its bounded pilot is now published. The fetch/import tools can stage future candidates outside public assets without making untested regions available on the website.

## Seated driver release

PR35 merged as `6a74b09ba058974d1e1cdbcc5941452420fa703c` after required CI50157849085 succeeded (138 source tests; 12 browser groups). Pages50159995498 succeeded. Actual normal-CA public checks at 2026-12-17T21:20:47.090Z matched 127 game files and passed five native driver/exit/return cases using declared source-geometry imports. Hannover native spawn and required presentation checks also passed. This adds an original interior and seated licensed character, not photorealism, passengers or a cockpit camera. [Receipt](docs/driver-release.json).

## Driver inspection view release

PR36 merged as `58b51f6cf4417f2c5b3d575f43ca1cb821a89189` after required CI50162974684 succeeded (138 source tests; 12 browser groups). Pages50165343411 succeeded. Actual normal-CA public checks at 2026-12-17T21:50:36.030Z matched 127 game files and passed native view/restore checks in six cities: five declared geometry imports plus Hannover native desktop/phone forward driving and braking. Static interiors retain their triangles/bounds with two meshes instead of ten; no frame-rate guarantee follows. [Receipt](docs/vehicle-view-release.json).

## Existing-city route map release

PR37 merged as `a46caf98cc9ce847e389adf50301747cf34cc675` after required CI 50166736260 succeeded (138 source tests; 13 browser groups; 15 jobs). Pages 50168894418 succeeded. Actual normal-CA public checks at 2026-12-17T22:11:50.581Z matched 128 game files, passed four-language native map controls in Frankfurt/Lübeck/Bremen/Hannover and preserved Berlin’s map/pan/zoom/free-beacon/pause regression and new M/menu entry. No poses or mission success were injected. This adds no geographic coverage or completed scenario. [Receipt](docs/regional-navigation-release.json).

## Verified cooperative relay release

PR40 merged as `e42ea8bb6c7da9cd961066f8248efcbbb47cbd5d` after all 17 exact-head required jobs passed (CI 50201230380; 161 source tests and fifteen browser groups). Pages 50202616587 succeeded. Actual normal-CA public checks matched 137 runtime files and passed full native keyboard and CDP multi-touch relay success, guard capture/retry, four-language layouts and records. Seven standalone games and six bounded city pilots are now published. This local two-character gate-assistance variant does not implement source gunfire, multiplayer or wider world completion. [Receipt](docs/relay-release.json).

## Driver steering increment

The shared six-city player sedan now turns its three-spoke steering wheel at ten times the smoothed front-wheel angle inferred from travel. The existing external vehicle view shows the cabin. This visual link adds no physics, hand tracking, full cockpit or passenger system. Local Hamburg Chrome keyboard and simulated mobile multi-touch runs checked column and front yaw, braking, pause, exit and scroll bounds. See [phone capture](docs/previews/steering-phone.png) and [measurements](docs/previews/steering-local.json). These captures show the stopped inspection view. The measurements record motion.

## Driver cockpit

While in a car, open Pause / Menu and choose Cockpit. Choose Restore previous camera to leave. Exiting on foot automatically leaves the cockpit. The shared renderer places a camera at the left driving position with a live km/h, D/R and fuel or battery display. The driver's body is hidden for this view to avoid clipping. The external inspection view remains available. No save format, vehicle handling or collision changes. No animated hands, passenger changes, working mirrors or real-device performance certification.

Local Chrome checks cover Hamburg keyboard and simulated touch driving, camera restoration, braking and on-foot unavailability. Captures are from Hamburg at rest.

[Desktop](docs/previews/cockpit-desktop.png) · [Phone](docs/previews/cockpit-phone.png) · [Driving](docs/previews/cockpit-local.json)

## Civilian traffic wheels

All six mapped city pilots use shared instanced tires and rims on civilian cars. The wheel phase follows each actor's accumulated lane travel. Turning uses a short front-wheel deflection from observed heading changes. Junction position snaps and traffic redistribution add no roll. This visual change leaves civilian controls, right-of-way, physics, police and race rivals unchanged. Two shared draw batches cover the civilian wheels. No frame rate claim follows.

Local Hamburg keyboard and Bremen simulated touch checks verified motion, braking, paused wheel state and viewport bounds. See the [measurements](docs/previews/traffic-wheels-local.json) and [Bremen capture](docs/previews/traffic-wheels-phone.png).

## Adigun · Quay Vault

The eighth [Scenario Library](web/scenarios.html) entry adds an independent solo bank escape at a fictional port. Enter the gold ring, stand still and hold E for three seconds. Collect both cases with E, then use either side pier. On the water, accelerate with ↑, steer with ← → and brake with ↓ at the gold buoys. Stop in a green ring and press E. The run ends on capture, collision or timeout. Records are separate from city saves.

This JS-01 adaptation includes a bank interior, interrupted vault hold, two cases, a pursuing guard, two boat routes, a patrol and a safehouse delivery. Networked crew roles, the wider city, five-star dispatch and account payouts remain outside this version.

Local Chrome passed full keyboard and simulated phone playthroughs on opposite routes. Checks covered guard capture and replay, four translated setups, cancellation, pause, reload and independent records. The simulation tests additionally cover water capture, island impact, missed landing and timeout. [Phone start](docs/previews/quay-phone-start.png) · [Vault](docs/previews/quay-desktop-vault.png) · [Channel](docs/previews/quay-phone-channel.png) · [Delivery](docs/previews/quay-phone-won.png)

## Live rear-view monitor

The six city cockpit cameras now include a horizontally mirrored rear feed over the hood. A separate 384 × 96 render target shows the road behind the car, with a maximum update rate of 15 frames per simulation second. The target is released when returning to an exterior view. This is a central rear camera, with no side mirrors or real-device performance certification. Hamburg keyboard and simulated touch checks verified motion, pause and camera restoration. [Phone](docs/previews/rear-view-phone.png) · [Desktop](docs/previews/rear-view-desktop.png) · [Measurements](docs/previews/rear-view-local.json)

## Schwerin street survey

The first Mecklenburg-Vorpommern pilot covers part of Schwerin. From Grunthalplatz, photograph three public street views at the station, lake and palace road accesses. Park, step out and centre the target in the viewfinder. The camera captures rendered street images, not real photographs. Completing the timed job pays $1,750 once. Camera progress uses the separate Schwerin save and connected travel keeps the same shared wallet.

The street network, Pfaffenteich water and castle footprint use attributed OpenStreetMap extracts. Facades and building heights are approximate. See [source and route checks](docs/geography/schwerin.md). English and German spoken briefings use the same licensed Piper models as Hannover. [Voice provenance](public/voices/schwerin-credits.json). Text also supports Yorùbá and Nigerian Pidgin. Playback and duration checks do not certify natural pronunciation.

## Adigun · Harbour Pulse

The ninth Scenario Library game adapts Lua 20 as a solo hydraulic rhythm challenge. Use D, F, J and K or the four touch pads to lift individual suspension corners on the beat. Three charts run at 60, 88 and 115 BPM. Personal scores and wins stay separate from the city wallet. This is a fictional dockside meet with original rhythm audio and no multiplayer synchronization.

Local Chrome checks launched the game from the library, completed all eight opening beats via keyboard and simulated touch, and tested failure, pause, replay and record recovery.

## Potsdam festival lights

Brandenburg's bounded Potsdam pilot adds Jägertor, Nauener Tor and Brandenburger Tor. Follow the street route and leave the car to tune the fictional festival beacons at mapped pedestrian locations. Match pulse and phase, then hold sync. The first successful circuit awards $1,900. The connected profile and mission records persist independently of standalone games. Local verification covered full keyboard driving and reload, plus all four phone languages at a declared first-gate fixture. The phone fixture does not establish a full touch drive. Buildings and gate heights remain approximate.

[Geography and source credits](docs/geography/potsdam-preparation.md) · [Stock speech credits](public/voices/potsdam-credits.json) · [Phone](docs/previews/potsdam-en-phone.png)
