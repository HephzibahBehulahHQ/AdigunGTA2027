# AdigunGTA2027 current status

**HafenCity landmark exploration and Chapter One — merged, live and verified.**

Play: https://adigungta2027.hephzibahbehulah.com/?chapter=hamburg

Start: **Enter Hamburg → Tab → Story briefing**. Use **E** near the current character/workshop/property contact. Training city and migrated older saves remain available.

## Latest increment: HafenCity detail and exploration

Three optional public destinations: Internationales Maritimes Museum/Kaispeicher B, SPIEGEL-Verlag at Ericusspitze, and Lohsepark. Open **Escape → Landmark journal**, select a GPS route and follow its connected street checkpoints. Each first visit earns $250 once. Discoveries and optional GPS destinations save/resume; active story/contract routes take priority. The journal includes real reference photographs with visible author, source and CC BY-SA 4.0 links.

The expanded dataset contains 60 real park outlines and 11,592 mapped feature records. After building/water filtering, the renderer instantiates 8,731 trees, 1,198 lamps and 849 benches: **10,778 props**. Crossing records remain source data without invented markings/signals. Separate roofs and meter-based wall UVs replace stretched window treatments; the museum and SPIEGEL have distinct original facade profiles. Museum wall/roof heights are explicit modeling estimates; SPIEGEL height derives from mapped floors. Props remain approximate visual models. This is not a photogrammetric city reconstruction. See docs/LANDMARK_DETAIL.md.

### Latest publication evidence

- PR https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/4 merged as `8ad48c55ad2b670dc0bf5c384ec3edda45610fe4`.
- Tested candidate `6c6443f3e92e002da03c0359c059c098185f8b42`; compiled runtime source `3093ccd538b13977ec66e90124479cbd88f6fd4b` (see release.json for authoritative full SHA).
- CI https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49726302124: **23 unit/simulation tests, production build, staged-file comparison and 26 browser checks pass**. The tested tree matched the prospective merge tree before merging.
- Pages https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49727244823: successful publication.
- All **31** public compiled/map/photo/credit/voice files match the production output byte for byte. Public-origin checks pass journal photography/attribution, landmark GPS save/resume/cancel, source-render counts, actual Hamburg driving, active chapter saves, English/German audio and zero-volume muting. No uncaught browser errors.
- Three phone layouts retain touch controls, no document scrolling, reachable dialogs and HUD coverage of 13.1%, 14.7% and 13.1%. Actual 3840×2160 rendering was captured. Headless software-renderer results do not establish gaming-GPU performance.
- Actual captures and receipts: `docs/previews/landmark-live-evidence.json`, `landmark-browser-evidence.json`, `landmark-journal.png`, `landmark-live-studio.png`, `landmark-live-landing.png` and `hafencity-landmarks-4k.png`. Public HTTPS assets were forwarded to Chromium through curl with normal CA verification because this environment lacks the proxy CA in Chromium. No fixture assets or insecure TLS flags were used.

## Delivered chapter

Five sequential objectives: delivery to Jungfernstieg; HafenCity workshop repair/engine upgrade; rival race to Berliner Tor; pursued delivery/evasion; first safehouse purchase. A fresh run can finish with $1,400, the safehouse, 65 reputation and playable Hamburg City Operator contracts unlocked. Failure does not advance the story or award its reward. Active chapter saves preserve route/objective, pursuit heat, agents, rivals and language choices.

The bounded real-map district contains 3,458 sourced building footprints and 8,782 road segments around Shanghaiallee/HafenCity, Jungfernstieg and Berliner Tor. Surface routing avoids private/covered passages not modeled for driving; roof clearance is handled. Named contacts are Nia, Emil, Kade and Mara. Eighteen actual English/German synthesized speech files support their conversations/briefings. Authored chapter text and core controls support English, German, Yorùbá and Nigerian Pidgin. The map guide includes a real credited Shanghaiallee photograph; map credit is visible on landing and studio views.

## Previous chapter publication evidence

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

Current coverage is the documented Hamburg district plus the original fictional training city, **not all Hamburg, Germany or the world**. Footprints and streets are sourced geography; facades are procedural and some heights are estimates, not photogrammetry or exact replicas. Voices are synthetic, not actors/live AI. Full translation of older training prose, native linguistic review, higher fidelity facade assets and additional landmarks, native/Unity builds, combat and the remaining advanced scenarios still require work. See docs/HAMBURG_CHAPTER.md, docs/REQUIREMENTS.md and docs/geography for scope and asset rights.

Next bounded work: owner playthrough feedback, higher fidelity Hamburg assets and broader region data/streaming. Do not substitute renamed grids for the global-world target. Documentation/capture receipts added after publication do not alter the verified runtime.
