# The Behulah cargo job

Original standalone single-player theft/escape game, opened from **Scenario Library** on the main landing, or `scenarios.html`. The library lists actual playable games only. This entry has its own fictional port depot and written English, German, Yorùbá and Nigerian Pidgin briefing. Hephzibah, Isaac and Behulah are fictional game roles here, not a claim about the owner's real life or a real business's involvement.

## Run and controls

Walk north from the starting point to the rear of the gray armored truck. Hold E within three meters for four seconds; leaving or releasing interrupts and decays progress. The rear door opens and alerts two depot guards. Release E and press it again to collect the evidence case. Approach the gold car, press F to enter, drive north along the central road, use Space to stop near the green stash, press F to exit and E on foot to stash. The car must be within nine meters, Isaac within five meters and both pursuing guards more than 22 meters away for three seconds. WASD/arrows move or steer; on foot, up is north. Touch steering, brake, action and vehicle controls are available.

The 180-second clock, pursuit, tool and physical movement pause in the menu and when the page loses focus. Guards physically approach the player and reduce health nearby. Collision damages the getaway car. Timeout, capture, wreck and explicit cancellation end the run. Success records a completion and best elapsed time once. Replay resets actors, cargo, tool, timer, car and health while retaining records. Save & leave disposes the renderer and scenario geometry. Refresh requires explicitly continuing the saved run; it never starts the city campaign.

## Save boundary

Only `hephzibah-behulah-adigun-armored-heist-v1` is read/written. The game neither imports nor mutates city/connected-wallet saves. JSON is validated for finite numbers, world/collision bounds, enum values, cargo invariants and actor counts. Malformed data offers a new run instead of claiming a successful load. This is a local single-player save, not a tamper-proof server economy or cloud save. Unavailable storage is reported to the player.

## Adaptation and limits

Source reference: supplied `lua-07`, “Armored Bank Truck Heist with Thermal Drill.” The browser adaptation uses an original parked armored truck, abstract four-second cargo-tool interaction, hinged cargo door, collectible case, pursuing depot guards, escape car and stash. It does not reuse STOCKADE, GTA/FiveM natives, reference-video assets or voices. It does not teach a real breach technique. The source's moving armored truck, thermal particles, police wanted-system and cash reward have not been implemented as written. This is a complete **parked-depot variant**, not a claim that every source requirement is complete.

The setting is intentionally fictional and bounded. Vehicles/buildings are original procedural models; nearby people reuse the licensed CC0 Quaternius rigs and original clothing/motion adaptation already shipped in the city pilots. No exact real-world architecture, photoreal people, recorded dialogue, combat, traffic, multiplayer or continent coverage is claimed. Existing detailed city pilots remain separate experiences.

## Verification

`tests/heist.test.js` tests tool interruption, cargo collection, physical driving/collision/braking, success eligibility and one-time records, timeout/capture, replay reset, malformed saves, save isolation and four-language keys. `tests/heist-browser.mjs` exercises the game through keyboard/touch UI, full successful and failed runs, reload, pause, replay, cancellation, teardown, campaign save-byte isolation and mobile language layouts. Captures/receipts are stored in `docs/previews/heist-*`; public verification uses the `heist-live-*` prefix after deployment. See release receipts for actual pass results, rather than treating this test list as proof of execution.


## Published verification

PR #20 merged as `5d50cfcba51fd692d52a37a6ddaf3ea9d26172b3` after CI `49918591643` passed 73 pure tests and all eleven browser suites. Pages `49920030465` succeeded. The public file audit verified 98 game files and the release marker against the exact staged bytes; the actual public game passed success, capture, replay, reload, cancellation, teardown, save isolation and four-language touch/layout/storage-recovery checks with no page errors. See `heist-live-files.json` and `heist-live-evidence.json` under `docs/previews`. HUD measurements remain under 15% for all four languages on a 390×844 touch viewport. This is one independent game, not completion of the full supplied collection or every Lua 07 requirement.
