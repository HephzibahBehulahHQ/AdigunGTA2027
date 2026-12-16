# Lübeck Altstadt pilot — published and verified

This bounded original 3D browser pilot adds a Schleswig-Holstein destination. It is not the whole state or city and does not complete the Germany/world target. The separate branded landing links to `lubeck.html`; the full-viewport studio reuses the real-map renderer, directed civilian traffic, walking population, nearby licensed human rigs, physical collisions, touch/keyboard controls and Adigun Energy service.

## Source scope

Four public OSM API tiles were fetched and imported using the existing region scripts. `docs/geography/lubeck-source.json` records exact bounds, tile hashes, time, counts, attribution and access offsets. `public/maps/lubeck.json` contains 2,553 road segments, 2,379 graph nodes, 5,765 building footprints, 17 water polygons, 27 parks, 1,989 street-feature records, 3,657 walkway segments and 89 traffic-control nodes. ODbL attribution is retained in game and data. Source features are not a claim that every feature is rendered or interactive. Facades are approximate; unknown heights default to 13m, with a 160m importer cap. Source building footprints are not architectural scans.

The delivery uses public road-access hubs: Holstentor/An der Obertrave access, Wahmstraße and An der Untertrave. The selected graph positions lie about 38.0m, 14.2m and 105.2m from the requested references, respectively. They are usable connected road points, not exact entrance markers. Holstentor hub's graph node also belongs to Holstenbrücke; the importer reports the first incident street. No claim is made of exact monument geometry, river boundaries or real signal timings.

## Trave courier

Behulah's original written briefing is available in English, German, Yorùbá and Nigerian Pidgin. No approved voice recording exists for this new mission; no speech selector or inert playback button is shown. Existing recordings elsewhere remain EN/DE. Behulah is the fictional dispatcher named in the briefing, not a newly modeled/scanned NPC or the owner's voice.

Start at the Holstentor access with parcels loaded, deliver on Wahmstraße and An der Untertrave, then return to the Holstentor access for the last handoff. Fifteen minutes, three ordered parked/on-foot handoffs, failure/recovery and a one-time $1,400 reward; replays pay $0. Park within 25m, exit with F, approach within 18m and use E. Keyboard and touch use the same simulation.

Lübeck uses a 3.5m route-checkpoint radius because the inherited 11m radius can skip tight Old Town turns early. Other existing missions retain their previous radius. Routes after a handoff start from the parked car position rather than the player's offset exit position. This prevents a false first road node when the next leg is created while standing outside the car.

## Persistence and connected journey

The standalone key is `hb-adigungta2027-lubeck-v1`. Local save/reload and validated JSON import/export retain mission phase/deadline and shared player fields. The connected destination registry now includes four pilots. Older valid three-city saves can enter Lübeck without losing their older slots or shared profile; the existing world schema version is unchanged. Ownership/epoch/Web Locks, active-job locks and stale-tab protections remain in force. Travel is a page transfer, not seamless streaming. Existing connected-travel descriptions and save messages now also have authored German/Yorùbá/Pidgin text without hardcoded three-city counts.

## Acceptance

Five Lübeck simulation/data tests cover source streets/connectivity, two complete input-driven laps through actual building/water collision geometry using braking/vehicle exit/on-foot handoffs, first-only payment, active route restoration and malformed-save rejection, failure/recovery, and four-language text. A connected-save test exercises older three-city data entering the new destination. The local browser suite checks actual landing navigation/map rendering, four distinct written briefings, keyboard motion/braking/save/reload, mission travel guards and real Lübeck–Hamburg transfers, and Yorùbá/Pidgin phone controls/layout. Public acceptance records are added only after the actual deployed release is checked.

## Published receipt

PR #17 merged as `743ed1485567045edbe5921b40cc9fbd45a61e97`. CI run 49898618904 passed 65 pure tests and ten browser suites; Pages run 49901187955 succeeded. At `2026-12-16T20:54:12.468Z`, 91 public game files plus release.json matched the candidate byte for byte. All four public browser checks passed without uncaught errors, including native-language phone controls and actual connected round trips. See `docs/previews/lubeck-live-files.json` and `lubeck-live-browser-evidence.json`.
