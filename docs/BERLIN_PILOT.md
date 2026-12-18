# Berlin Mitte playable pilot

Connected progression is available through the pause menu after the connection release; see [WORLD_TRAVEL.md](WORLD_TRAVEL.md). The separate-save descriptions below document standalone mode and the original city milestone. Connected mode preserves those city objectives while sharing the departing player profile; it does not add seamless streaming.

The second sourced region is a bounded Mitte extract, not the whole Berlin city/state. Open `berlin.html` from the main landing page. Hamburg keeps its existing chapter and local save; Berlin runs in its own studio and separate validated local save slot. This release adds navigation between the two studio entries, not a shared-currency or seamless regional streaming system.

## Source and appearance

Source bounds: 13.369–13.405° E, 52.508–52.523° N. Four OSM API extracts, with raw-response SHA256 receipts, are recorded in `docs/geography/berlin-source.json`. Reproduce the import with:

```
python3 scripts/fetch-region.py --config docs/geography/regions/berlin.json --output /tmp/berlin-osm-tiles
python3 scripts/import-region.py --config docs/geography/regions/berlin.json --tiles /tmp/berlin-osm-tiles
```

The extract contains 4,626 road segments, 4,443 graph nodes, 3,826 building footprints, 15 water polygons, 21 parks, 7,464 source street features, 9,442 source walking segments and 276 traffic-control nodes. Hubs snap to the largest drivable connected source graph near Ebertstraße, Friedrichstraße/Unter den Linden, and Französische Straße beside Gendarmenmarkt. The receipt gives exact snapped coordinates and offsets. Street names and footprints are actual data; facade textures, absent heights, actors, pavements and signal timings remain approximations. This is not a photoreal recreation, exact facade survey or real navigation service. ODbL attribution is visible in the studio.

The renderer shares the existing bounded 36-car/48-walker simulation, street signs, signals, tree/lamp/bench placement and physical building/water collisions. Hamburg-specific cast placements and landmark profiles are disabled in Berlin. The fictional Berlin dispatcher Ada appears in the briefing, with original EN/DE neural audio and transcripts; no physical Ada character model or facial animation is claimed.

## Playable mission

Mitte exhibition courier starts near Brandenburger Tor on Ebertstraße. Drive to Friedrichstraße, deliver at Französische Straße beside Gendarmenmarkt, and return to Ebertstraße. Each stop requires parking within 25m, leaving the car with F, approaching within 18m and pressing E. There are 900 seconds of simulation time for the complete route. Deadline expiry or disabled player/vehicle fails the job. Menus pause simulation. Recovery cancels a failed/active job and returns to the start.

First completion pays $1,200 once; replay preserves completion and pays $0. Source routes are reconstructed from the graph when a save resumes; imported arbitrary checkpoint arrays are not trusted. Autosave, explicit save, reload, JSON export/import and return to Hamburg preserve separate Berlin progress. Storage failure is reported with an export alternative. No account or cloud save is connected.

English/German briefing recordings use the existing cleared LibriTTS-R/MLS medium models (CC BY 4.0), generated offline by Piper 1.3.0. Script, model and output hashes and measured pace are in `public/voices/berlin-credits.json`. Reproduce using `scripts/generate-berlin-voices.py --models /directory` containing `gta-en.onnx`, `gta-de.onnx` and their `.onnx.json` configs. These are synthetic voices, not human actors or a live AI service. Detailed prior model credits remain in `public/licenses/voices.md`.

## Verification

`tests/region-mission.test.js` completes every stop using real steering/acceleration/braking against the actual collision map, and tests handoff restrictions, reward, failure/recovery and save rejection/restoration. `tests/berlin-browser.mjs` tests actual rendering/audio, keyboard driving, separate active save/reload, navigation and narrow-screen overflow. Existing Hamburg browser suites remain required. Captures/receipts are stored under `docs/previews/berlin-*` only after successful checks.

Remaining: full Yorùbá/Pidgin Berlin UI and native language review, all citywide coverage, precise landmark facades, physical Berlin cast scenes, richer dialogue branches, shared region economy/travel, region streaming and the rest of Germany/world. Berlin's bounded pilot does not complete the entire Berlin state or Germany target.

## Named streets and directed route guidance

[BERLIN_ROUTE_GUIDANCE.md](BERLIN_ROUTE_GUIDANCE.md) documents the bounded current-road, junction/stop plates, road/direct distance and retained one-way edge correction. Hub positions, existing controls, physical handoffs, rewards, saves and approved EN/DE audio remain unchanged. The written junction clarification supplements the approved spoken briefing, which names Friedrichstraße without the full junction.
