# AdigunGTA2027 — current production state

**Living HafenCity streets, Harbor lights and Chapter One are merged, published and verified.**

Play: https://adigungta2027.hephzibahbehulah.com/?v=harbor-lights

**Try the new conversation:** Enter Hamburg → Escape → Harbor crew mission → Play conversation. Select English or Deutsch. Choose the careful or express job to start. Follow the gold route, park, exit with F and hand over with E. Tab opens the existing five-objective chapter. Escape also opens the landmark journal.

## Delivered functionality

- Original full-viewport Three.js 3D game, separate branded landing view, keyboard/touch controls and compact HUD. Six vehicles, walking, garage, police pursuit, races, deadlines, failure/retry, local saves and validated import/export remain available. No account, cloud save, multiplayer or hosted AI service is connected.
- Bounded Hamburg extract: 8,782 road segments, 8,204 graph nodes, 3,458 building footprints, 43 water polygons, 60 park polygons, 13,504 source footway/path segments and 439 source traffic-control nodes. This is a documented pilot extract around HafenCity, Jungfernstieg and Berliner Tor, not all Hamburg.
- HafenCity street life: **48 animated walkers and 36 civilian cars**, checked walking paths/modeled pavements, directed source roads/one-way tags, lane offsets, speed tags/defaults, queues, player/pedestrian yielding, basic junction reservations and vehicle collision checks. There are 44 source street-name plates and 411 modeled source-position signal heads. Signal timings and pavement boundaries are original game approximations, not a live traffic feed. Police/rivals retain their existing separate chapter behaviors. Ambient actors restart on world creation.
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

Final tested candidate: `95989d9410873d4b863f95ddb0aca16b51e9d78a`. Compiled runtime source: `f0f106b11c2c5d1e65d2398a0d10aa08df505a1f`. Each candidate's tree matched its prospective merge tree before merging. Existing free main/root Pages hosting and custom domain were retained. No paid service, billing setting or reference-repository change was introduced.

## Measured acceptance

The 32 simulation/audio tests include all five chapter objectives and both four-stop Harbor lights variants completed through actual forward/reverse/steering/braking, vehicle exit and handoff actions against building/water collision geometry; failure/retry; one-time payment; canonical save/load and malformed-save rejection; road direction, red/green behavior, queues and walkers; and independent measurement of every MP3's frame duration and pace/provenance.

The full CI browser command passes **28 general checks plus four focused mission/conversation checks**. These exercise actual English/German alternating speech, mode selection, keyboard driving/parking/first handoff and Continue, alongside chapter/landmark/living-street/volume/progression checks. Three phone layouts retain touch controls, reachable dialogs, no document scrolling and HUD coverage below 15%. A separate German-interface check confirms authored German transcript and actual audio playback.

Public verification at `2026-12-16T06:28:47.832Z` checks all **68** compiled/map/photo/credit/voice files byte for byte, and checks the actual browser-fetched game responses against the deployed candidate too. English/German crew clips alternate; express-job save/Continue works; moving walkers/traffic, source signs/signals, landmark GPS, chapter driving/saves/audio, zero-volume muting and credited photography pass. The public scene rendered and captured an actual 3840×2160 WebGL buffer. No uncaught browser errors. Public HTTPS was forwarded through curl with normal CA validation because Chromium lacks this environment's proxy CA; no fixture assets or insecure TLS flags were used. Software-renderer measurements do not establish gaming-GPU performance or universal device compatibility.

Actual captures and receipts: `docs/previews/harbor-final-live-evidence.json`, `harbor-final-live-crew.png`, `harbor-final-live-studio.png`, `harbor-final-live-landing.png`, `harbor-final-live-4k.png`, `harbor-browser-evidence.json`, `harbor-german-evidence.json` and `harbor-conversation-de.png`. Earlier release receipts remain in the same folder and are historical evidence rather than current asset inventories.

## Active global goal and remaining work

The thread's Codex Goal remains active: detailed Hamburg, all 16 German states, Europe and global regions. **Citywide Hamburg, Germany, Europe and global coverage are unfinished.** Read docs/WORLD_REQUIREMENTS.md before expanding. New regions need actual licensed data, identifiable assets, tested streaming/travel, playable content, languages, persistence and verified publication. Personal residential addresses and home markers must not be published.

Higher fidelity architecture/characters, actor-quality performances and facial animation, broader region streaming, full four-language conversation translation/native review, native/Unity/console builds, combat, multiplayer and advanced scenarios remain further work. This verified browser increment does not complete the full original specification. See docs/STREET_LIFE.md, docs/HARBOR_LIGHTS.md, docs/VOICE_PACING.md, docs/REQUIREMENTS.md and docs/geography.
