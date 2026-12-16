# Frankfurt Innenstadt pilot

Connected progression is available through the pause menu after the connection release; see [WORLD_TRAVEL.md](WORLD_TRAVEL.md). The separate-save descriptions below document standalone mode and the original city milestone. Connected mode preserves those city objectives while sharing the departing player profile; it does not add seamless streaming.

Open `frankfurt.html` from the branded main landing. This is a bounded Innenstadt extract, not the whole Frankfurt city or Hesse state. Hamburg and Berlin remain separate playable studios with independent local saves. This milestone provides navigation between studio entries, not a shared regional economy or seamless streaming.

## Sourced region

Bounds: 8.666–8.696° E, 50.104–50.120° N. Four OSM API extracts were fetched with `scripts/fetch-region.py` and converted using `scripts/import-region.py`. Reproduce with `docs/geography/regions/frankfurt.json`. Exact source hashes, snapped road access points and offsets are recorded in `docs/geography/frankfurt-source.json`. The opera road approach is approximately 124m from the requested landmark reference, not inside the pedestrian opera forecourt.

The extract contains 4,063 road segments, 3,807 graph nodes, 4,053 building footprints, 11 water polygons, 27 parks, 4,164 source street features, 9,282 source walking segments and 281 traffic-control nodes. Renderer placement can exclude features obstructed by collisions. Directed source-road traffic, bounded walkers and building/water collisions reuse the existing regional engine. Signal timings, facades, absent heights and pavement boundaries are game approximations. The current importer caps heights at 160m; even tagged high-rise heights can therefore be approximated. No exact landmark reconstruction, photogrammetry, citywide coverage or road-navigation accuracy is claimed. © OpenStreetMap contributors / ODbL 1.0 remains visible in the studio.

## Original mission: Main river dispatch

Jonas coordinates permits for a fictional river event. Start at the mapped Neue Mainzer Straße opera approach, collect near Hauptwache on Große Eschenheimer Straße, deliver on Mainkai, and return to the opera approach. Each of three ordered handoffs requires parking within 25m, leaving the car with F, approaching within 18m and pressing E. Touch users have separate Exit/Enter and Handoff controls.

The complete run has a 900-second simulation-time budget. Disabled player/vehicle or expired time fails; recovery cancels the job and returns to the start. First completion pays $1,600; replays pay $0. Canonical source routes rebuild on restored active saves, rather than trusting supplied checkpoint arrays. Autosave, explicit save, reload, JSON export/import and return to Hamburg use a Frankfurt-specific local slot. No cloud account or hosted chat service is connected.

English/German briefing recordings and text are original. Jonas uses speaker ID 1 from the cleared LibriTTS-R / MLS medium neural models, distinct from Berlin's speaker ID 0. `public/voices/frankfurt-credits.json` records scripts, source URLs, CC BY 4.0 licenses, model/output hashes and measured pace. `scripts/generate-frankfurt-voices.py` reproduces the audio offline with Piper 1.3.0 and the documented model files. Jonas is currently a voiced briefing character; no physical character model, human actor performance or facial animation is claimed.

## Acceptance and remaining scope

Four simulation tests complete the entire source route using actual acceleration/steering/braking and collision geometry, then check handoff order, one-time reward, failure/recovery and save rejection/restoration. The Frankfurt browser suite checks actual rendering, EN/DE recordings, keyboard/touch input, active reload, save isolation, navigation, no body scrolling and mobile HUD below 15%. Hamburg and Berlin suites remain required before merging.

Remaining: full city/state coverage, precise landmarks, physical cast conversations, richer dialogue, shared regional progression/travel, streaming and full Yorùbá/Pidgin UI/native review. This bounded pilot does not complete Hesse or the global objective.
