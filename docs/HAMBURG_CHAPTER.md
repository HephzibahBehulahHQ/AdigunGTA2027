# Chapter One: Earn Your Place — Hamburg

The owner requests a recognizable, voiced open-world game spanning Hamburg, Germany, Europe, the Americas, Africa and Asia. Persistent scope: [WORLD_REQUIREMENTS.md](WORLD_REQUIREMENTS.md). This release covers the bounded Shanghaiallee/HafenCity–Jungfernstieg–Berliner Tor district. It does not claim all Hamburg or a finished global world.

## Five playable objectives

| Step | Character | Objective | Payment / cost |
| --- | --- | --- | --- |
| 1 · First wheels | Nia, dispatcher | Drive the ordered Hamburg route from HafenCity to Jungfernstieg before the deadline | +$2,500 |
| 2 · Built to last | Emil, mechanic | Return to the HafenCity workshop; pay for repair and own an engine upgrade | −$400 repair, −$1,200 first tune |
| 3 · A name on the street | Kade, rival | Beat three drivers from Jungfernstieg to Berliner Tor | +$3,500 |
| 4 · Last light delivery | Nia | Deliver from Berliner Tor to HafenCity, then evade the two-star pursuit | +$5,500 |
| 5 · A place of your own | Mara, property contact | Reach the HafenCity property office, stop, and buy/check into the safehouse | −$10,000 |

A fresh $1,500 start can finish with $1,400, the safehouse, 65 reputation and unlocked Hamburg City Operator contracts. Those contracts are playable road-route jobs, not an unimplemented Chapter Two story button. Buying extra cars or repairs can require earning more through the training contracts.

Objectives complete only in order; a failed mission does not advance/pay. Each story reward is applied once. Repair credit requires the current workshop objective and presence at the workshop. An existing engine upgrade or owned home is honored. The last purchase requires visiting the property office. Mid-mission route progress and chapter state survive save/load; old schema-v1 saves migrate without losing training-city progress. Story saves pause offline; race rivals resume from elapsed time.

The input-only physics playthrough in `tests/chapter-driving.test.js` completes all five objectives using steering, throttle and braking, the real road graph, building/water collision queries, rival racing and pursuit. It does not teleport to checkpoints. Separate unit tests intentionally position fixtures to test ordering, economy and malformed-save validation. Browser checks cover actual movement, dialogue/audio, four text languages and active-save resumption. These are not claims of every-device performance, manual playtesting or full global-world completion.

## Real geography and imagery

The shipped OpenStreetMap-derived dataset is `public/maps/hamburg.json`; source coordinates and input hashes are in `docs/geography/hamburg-source.json`. It includes 3,458 building footprints and the connected road network inside the documented extract. Surface routing excludes private/covered passages and footprint-blocked roads that are not modeled for driving. Roof canopies retain source clearance rather than blocking the road. This is a geometric street/footprint layer, with original procedural facade textures and estimated heights where source tags are absent. It is not photogrammetry or exact facade reconstruction.

The map guide displays a real, cleared Shanghaiallee photograph by Hinnerk11 under CC BY-SA 4.0, with visible attribution and source/license links. It is identified as location photography rather than a game screenshot. OSM attribution is visible by the minimap and in the map guide; the derivative map data is distributed under ODbL 1.0. No personal residential address or owner home marker is included.

## Conversation and languages

Nia, Emil, Kade and Mara have authored identities, briefing responses and a ready/start choice connected to the active mission. Context interaction is `E` near the current character or service; the story board also provides radio-style briefings. Original English/German spoken MP3 recordings are generated offline with Piper neural multispeaker models and decoded by the browser audio element. They are synthetic, not actor performances or live AI.

Authored chapter text/subtitles and core control labels support English, German, Yorùbá and Nigerian Pidgin. Spoken language is separately English or German, as selected by the owner. The voice manifest records every script and clip. `scripts/generate-neural-voices.py` regenerates recordings with licensed Piper models and FFmpeg; game players do not need either tool installed. Natural actor quality, native linguistic review and complete translation of older training-mode prose remain further qualification work.
