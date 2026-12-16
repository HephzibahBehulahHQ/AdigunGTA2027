# AdigunGTA2027 — current production state

**Frankfurt Innenstadt, Berlin Mitte, Harbor conversation controls, Hamburg district population/travel, Harbor lights and Chapter One are merged, published and verified.**

Play Hamburg: https://adigungta2027.hephzibahbehulah.com/

Play Berlin: https://adigungta2027.hephzibahbehulah.com/berlin.html

Play Frankfurt: https://adigungta2027.hephzibahbehulah.com/frankfurt.html

**Try the new conversation:** Enter Hamburg → Escape → Harbor crew mission → Play conversation. Select English or Deutsch. Choose the careful or express job to start. Follow the gold route, park, exit with F and hand over with E. Tab opens the existing five-objective chapter. Escape also opens the landmark journal.

## Latest increment: sourced Frankfurt Innenstadt studio

The third playable region is a bounded Frankfurt Innenstadt extract, reachable from the main landing or `frankfurt.html`. It includes 4,063 source road segments, 3,807 graph nodes and 4,053 building footprints, with source-position scenery, directed traffic and walkers. The opera road approach is approximately 124m from the landmark reference. Buildings remain approximate models; heights are capped at 160m in the current importer, so the skyline is not a precise reconstruction.

Main river dispatch has three ordered parked, on-foot handoffs at Hauptwache, Mainkai and the opera road approach, a 900-second deadline, failure/recovery and a one-time $1,600 payment. Jonas's original English/German neural recordings use speaker ID 1, distinct from Berlin's ID 0. There are **58 recordings total** across the regions. Frankfurt has its own validated local save/reload/export/import and navigation back to Hamburg. Existing Hamburg and Berlin save keys are preserved. Shared intercity economy, seamless travel and regional streaming remain unfinished. See docs/FRANKFURT_PILOT.md.

## Latest increment: sourced Berlin Mitte studio

The second playable region is a bounded Berlin Mitte extract, available from the main landing page or `berlin.html`. It has 4,626 source road segments, 4,443 graph nodes and 3,826 building footprints, with source-position scenery, directed traffic and walkers. Hamburg-specific cast placements and landmark profiles are disabled in this studio. Buildings remain approximate models, not exact landmark facades or photogrammetry.

Mitte exhibition courier has three parked, on-foot handoffs at Friedrichstraße, beside Gendarmenmarkt and back at Ebertstraße, a 900-second deadline, failure/recovery and a one-time $1,200 payment. Ada's original EN/DE neural briefings add two recordings: **56 recordings total** across both regions. Berlin has an independent validated local save, reload, export/import and navigation back to Hamburg. Hamburg save bytes are preserved. Shared intercity economy, seamless travel and regional streaming remain unfinished. See docs/BERLIN_PILOT.md.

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

Final tested candidate: `8af9a99df3c3f9c34bbc27501ee4481c35ec593f`. Compiled runtime source: `3407137425864209d1926510edd5e535209bdedf`. Public data revision: `55b226e50d8a3ef17d84`. Each latest merged tree was checked against its exact tested candidate and has no runtime differences. Existing free main/root Pages hosting and custom domain were retained. No paid service, billing setting or reference-repository change was introduced.

## Measured acceptance

The 47 simulation/audio/data tests include all five chapter objectives and both four-stop Harbor lights variants completed through actual forward/reverse/steering/braking, vehicle exit and handoff actions against building/water collision geometry; failure/retry; one-time payment; canonical save/load and malformed-save rejection; road direction, red/green behavior, queues and walkers; and independent measurement of every MP3's frame duration and pace/provenance. District tests cover exact payment/source-hub/heading/save behavior, denial without mutation, bounded actors in all three hubs, off-screen reassignment/distance accounting, and an actual input-driven journey of more than 450m that automatically moves the population anchor while retaining the active mission.

The full CI browser command runs six suites and passes **28 general checks, seven focused mission/conversation checks, five district-travel checks a public-data revision request check four Berlin checks and four Frankfurt checks**. These exercise actual English/German alternating speech, mode selection, keyboard driving/parking/first handoff and Continue, alongside chapter/landmark/living-street/volume/progression checks. Three phone layouts retain touch controls, reachable dialogs, no document scrolling and HUD coverage below 15%. The district suite additionally verifies mapped arrivals with actual actor movement and Continue, active-mission protection, German map controls and touch transfers without document scrolling. A separate German-interface check confirms authored German transcript and actual audio playback.

Latest public verification at `2026-12-16T16:55:24.148Z` checks all **81** published HTML, compiled assets, maps, voices, credits, branding and reference photos byte for byte. The live landing opens actual Frankfurt source geography; English/German recordings play; keyboard driving and source-position traffic/walkers move; active position, mission and remaining time survive save/reload; and return to Hamburg's existing full-screen studio works. No uncaught browser errors. HTTPS responses came from the actual public site through curl with normal CA validation because Chromium lacks the environment proxy CA; no fixtures or insecure TLS flags were used.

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
