# AdigunGTA2027 current status

**Chapter One: Earn Your Place — merged, live and verified.**

Play: https://adigungta2027.hephzibahbehulah.com/?chapter=hamburg

Start: **Enter Hamburg → Tab → Story briefing**. Use **E** near the current character/workshop/property contact. Training city and migrated older saves remain available.

## Delivered chapter

Five sequential objectives: delivery to Jungfernstieg; HafenCity workshop repair/engine upgrade; rival race to Berliner Tor; pursued delivery/evasion; first safehouse purchase. A fresh run can finish with $1,400, the safehouse, 65 reputation and playable Hamburg City Operator contracts unlocked. Failure does not advance the story or award its reward. Active chapter saves preserve route/objective, pursuit heat, agents, rivals and language choices.

The bounded real-map district contains 3,458 sourced building footprints and 8,782 road segments around Shanghaiallee/HafenCity, Jungfernstieg and Berliner Tor. Surface routing avoids private/covered passages not modeled for driving; roof clearance is handled. Named contacts are Nia, Emil, Kade and Mara. Eighteen actual English/German synthesized speech files support their conversations/briefings. Authored chapter text and core controls support English, German, Yorùbá and Nigerian Pidgin. The map guide includes a real credited Shanghaiallee photograph; map credit is visible on landing and studio views.

## Verified publication

- Chapter PR #2 merged as `38a2d42a265ebd591833d9a5c3cdac8a8e83b5a7`.
- Attribution/mute polish PR #3 merged as `767aa749feae190be341dbebe40df13f7adfdd09`.
- Final tested candidate: `97dcd560fae7c33defc03d413856c134507a883f`; compiled runtime source: `cd6290ee1b240320f9d88170c828ec660051a1d8`.
- CI https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49689154084: **19 unit/simulation tests, production build, staged-file comparison and 24 browser checks pass**.
- Pages publication: https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49689970466 — success. Existing main/root Pages setup and custom domain retained.
- Every deployed compiled/map/photo/credit/voice file matches the production build. Actual public-origin checks passed landing/studio separation, Hamburg driving, English/German audio, active save/reload/Continue, credited photo loading and zero-volume speech behavior. No uncaught browser errors.
- Evidence: `docs/previews/hamburg-acceptance.json`, `hamburg-live-evidence.json`, actual live captures and actual `hamburg-4k.png` in the same folder. Public assets were forwarded to Chromium through curl with normal CA validation because this environment's Chromium proxy CA is unavailable; no fixture assets or insecure TLS flags were used.

The complete five-step physics playthrough uses actual steering/throttle/braking and the real building/water collision map, rivals and pursuit. Browser checks cover actual movement, dialogue, persistence, attributed photography, four subtitle languages, a rendered 3840×2160 Hamburg frame and three phone layouts under the 15% HUD cap. These are not claims of manual playtesting on every device or production gaming-GPU performance.

## Persistent target and honest limits

The owner's real-world expansion instructions are in **docs/WORLD_REQUIREMENTS.md**, required by AGENTS.md: Hamburg/Germany, Europe, the Americas, Africa and Asia. Personal residential addresses/home markers are not published. The original six specifications remain in docs/source-specifications.

Current coverage is the documented Hamburg district plus the original fictional training city, **not all Hamburg, Germany or the world**. Footprints and streets are sourced geography; facades are procedural and some heights are estimates, not photogrammetry or exact replicas. Voices are synthetic, not actors/live AI. Full translation of older training prose, native linguistic review, detailed facade/landmark assets, native/Unity builds, combat and the remaining advanced scenarios still require work. See docs/HAMBURG_CHAPTER.md, docs/REQUIREMENTS.md and docs/geography for scope and asset rights.

Next bounded work: owner playthrough feedback, then detailed recognizable Hamburg street/landmark assets and broader region data/streaming. Do not substitute renamed grids for the global-world target. Documentation/capture receipts added after publication do not alter the verified runtime.
