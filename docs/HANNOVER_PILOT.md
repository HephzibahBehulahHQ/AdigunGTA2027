# Hannover Mitte / Leine toolkit return

The sixth bounded sourced city pilot is published at https://adigungta2027.hephzibahbehulah.com/hannover.html. It adds a fictional toolkit pickup, delivery and final report on actual mapped streets. It does not complete Hannover, Lower Saxony, Germany or the global game. Current scope is six bounded city pilots, five independent scenario games and 63 gameplay voice clips.

## Native mission

Start at Am Hohen Ufer, collect the toolkit near Schiffgraben, deliver near Friederikenplatz and return to report at the Ufer contact. Follow the actual route checkpoints, park within 25 m of the road-access hub, exit with F and approach the separate public-footway contact within 3 m. Hold E for two stationary seconds. Releasing or moving interrupts the hold. Toolkit ownership changes at the actual pickup/delivery; handoffs must occur in order. The deadline is fifteen minutes; first completion pays $1,800, replays pay $0. Failure/recovery clears active cargo without erasing prior completion or duplicating payment.

The Hannover vehicle wrapper checks the exit/approach against current building/traffic colliders and chooses a clear in-bounds point, or refuses without moving the player. This avoids the confirmed Behnsenstraße exit-inside-building defect. Original approximate toolcase/crew props follow native mission state. The private local namespace is `hephzibah-behulah-adigun-hannover-v1`; validated connected progression preserves the city record and shared player profile.

## Geography and assets

The bounded extract covers longitude 9.716–9.755, latitude 52.359–52.384. It contains 6,236 road segments, 5,811 graph nodes, 7,016 building footprints, 21 water polygons, 25 parks, 6,800 feature records, 8,537 walkway segments and 291 traffic-control records. [Preparation provenance](geography/HANNOVER_PREPARATION.md) records four source tiles, exact hashes and ODbL attribution. The original prepared geometry is packaged at `public/maps/hannover.json` with SHA-256 `637ce09fc14107a1afaa209d799e91df734bcd15ee0365036d8b7ab7ab74ac35`.

Road/footprint data are real source geometry. Facades, heights where estimated, crew/tool props, cars and city life remain original approximations; this is not photogrammetry or exact architectural reconstruction. All required map, character, voice, font/brand and code files are local to this product repository. No other owned product repo supplies mandatory runtime resources. No account/cloud wallet or paid service is required. Private residential references are not marked.

## Languages and presentation

New controls, briefing, objectives, results and recovery support English, German, Yorùbá and Nigerian Pidgin. Two new stock synthetic briefings are EN/DE only; their scripts, model licences and file hashes are in `public/voices/hannover-credits.json` and the voice licence records. The owner recording is not used or cloned. Decoding/playback checks do not certify human listening quality, and no new Yorùbá/Pidgin speech pack is claimed.

Actual desktop/phone HUD measurements were 4.92% and 13.72%. A separate DOM-only expanded-handoff layout fixture measured 14.39% in each written language; this fixture was not pickup/success evidence. Native touch pickup was checked separately. Pause/resume, camera switching, visible controls and no document overflow/page errors passed. The city still uses approximate models and checkpoint guidance; broader driver/cabin/passenger/police/shop/address realism remains required by `WORLD_REQUIREMENTS.md`.

## Verification and release

PR #31 tested head `203458962c2cca002bc822dd70e5d32db50b8796` merged as `79ed6f3f11a4ed0dbf67ac09ad3e70e585ee5158`. CI `50137389980` passed 130 source tests, all eleven browser groups and final verification. Pages `50139531033` succeeded. The candidate includes the independently released Berlin navigation increment without changing standalone scenario counts.

Actual normal-CA HTTPS matched the release marker and all 127 public game files. The ordinary-clock keyboard run performed all three real on-foot holds without position, clock, mission or result injection: reward $1,800, cash $3,300, 592.8791 seconds remaining and vehicle condition 90.52% at the final handoff. Save/export/import, invalid-file rejection, retry/reload, ten unrelated namespaces and a declared near-deadline file fixture passed; that fixture proves timer failure, not input-driven vehicle destruction.

Using the genuine keyboard-handoff export, native touch driving/reversing/braking, checked exit, walking, interrupted hold, pickup, pause and cargo/language reload passed in all four written languages. This does **not** certify an entire phone-driven city mission. Using the genuine completed export, Hannover → Hamburg → Hannover retained completion/cash; active jobs blocked travel; a stale tab could not overwrite the authoritative world record.

[Release receipt](hannover-release.json), [actual deployed-byte/native proof](previews/hannover-live-files.json) and [actual public success capture](previews/hannover-live-success.png) record exact scope and results.

## Traffic-driving acceptance

A prior CI run stalled in a traffic queue and was not released as passing. The input-only test driver now checks static/observed-traffic recovery corridors and chooses a clear gear rather than blindly returning along an occupied old trail. Predictor colliders are separate from simulation colliders. Complete native-core jobs pass at 60 Hz, 25 ms and 150 ms, alongside the occupied-trail regression. Native runs fail with bounded read-only diagnostics after thirty simulation seconds without movement. These checks guide actual keys; they never move NPCs, patch player state or supply a positive result.
