# Behulah salvage — verified browser release

This published fifth independent game adapts supplied Lua 18 into an original browser diving trial. Current production scope is five bounded city pilots and five standalone games; the remaining collection and wider world are unfinished.

## Play and bounded scope

Isaac receives a written briefing from fictional coordinator Oluwole. Recover three tethered crates in any order, then surface beside the recovery boat and hold the interaction again. Swimming, ascent/descent, braking, depth/oxygen, surface replenishment, solid wreck contact, cargo ownership and two scheduled wildlife actors are implemented. Collection/extraction requires a two-second stationary hold and resets on interruption. The dive has a five-minute game-clock deadline. Keyboard controls are W/A/S/D or arrows, Space up, C down, Shift stop and E interact; eight phone controls drive the same simulation.

The compass indicates the next uncollected crate or the boat. Distance and an up/down depth difference let a player navigate without the test driver's coordinates. The wreck consists of two tapered hull sections and a cabin; the collision shape uses the same dimensions. Wildlife patrols, chases, attacks and retreats, and rises around obstructing wreck geometry. Discrete attacks have recovery intervals; continuous contact damage made compulsory collection unfair in the first simulation trial and was replaced before publication.

The field, models, noise textures and ambient synthesis are original procedural work. Three.js retains its MIT attribution. This is a short fictional arcade trial: no real ocean geography, exact shark-species model, full original-engine compatibility or real diving physiology is claimed. The two scheduled sharks do not claim an unlimited source-engine spawning system. Setup text, controls, outcomes, errors and recovery support English, German, Yorùbá and Nigerian Pidgin. The briefing is written; no new speech recordings are included.

## Records and recovery

Only validated attempts, wins, best time and text language are stored under `hephzibah-behulah-adigun-salvage-v1`. Starting/replaying resets cargo and wildlife, retains the record and increments attempts. Cancelling retains records. Refresh returns to setup, not an unfinished underwater run. Malformed records are rejected; blocked storage permits play with in-tab records. The simulation has no connected-world money or campaign mutations. Settings and game physics pause with the menu; losing window focus opens the pause menu. Teardown cancels animation, clears actors and disposes rendering/audio resources.

## Acceptance status

All 113 pure tests pass locally, including nine salvage tests. The positive path uses swimming/turning/depth/braking/interaction inputs through all three crates and boat extraction. Explicit, separate unit fixtures cover wreck contact, interrupted collection and wildlife obstacle avoidance, including a regression for sloped-side clearance. Oxygen, wildlife and deadline loss are tested, along with retry/cancel, record validation, frame-size stability, surface replenishment and complete four-language dictionaries.

Iterative local browser runs have completed a real keyboard win, a physical wildlife failure and a full multi-touch phone win, using the browser's normal clock and input events rather than run-state injection. Four-language phone controls/reload, malformed/denied-storage recovery and no document overflow passed. The compass layout measures about 11.5–11.7% ordinary phone HUD coverage. The browser test also checks the actual Library language handoff, isolated save sentinels, pause, camera/audio controls and resource teardown. `tests/salvage-browser.mjs` supports explicitly labelled full, keyboard-only, phone-only and layout-only developer runs; a partial-mode receipt is not a full release acceptance.

Local development captures are separate from the verified `salvage-live-*` public receipts. `scripts/verify-salvage-release.mjs` must match every deployed file and repeat the **full** browser route against actual public HTTPS before publication is reported complete. Actual public acceptance passed; the release receipt below records the deployed verification.

## Verified publication

PR #29 merged as `67332a891af0d42fce0f4f5cd53197766a680ee5`; tested head `bb08268d65eadd367e08bdd3a615bae1e2302cb7`, compiled source `b42d878981e8288c65bb5cb67680b1e47069d867`. CI `49984036984` passed 113 pure tests and all 17 browser suites. Pages `49985053777` succeeded.

At 2026-12-17T05:45:22.420Z, actual public HTTPS checks matched all 120 game files plus the release marker. Native keyboard recovery completed in 69.55 game seconds and the full phone recovery in 88.82; physical wildlife failure occurred at 58.63. All four phone layouts had no document overflow and stayed below 15% ordinary HUD coverage. Ten unrelated save-key sentinels remained byte-for-byte unchanged. Camera/audio toggles, reverse swimming, pause/resume, retry/cancel, record reload, storage recovery and teardown passed without page errors.

Receipts: `previews/salvage-live-files.json`, `previews/salvage-live-browser-evidence.json` and actual `salvage-live-*.png` captures. The browser uses its normal clock and input events; no clock override or run-state injection is used for successful gameplay.
