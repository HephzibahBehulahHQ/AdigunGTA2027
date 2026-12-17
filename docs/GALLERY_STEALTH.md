# The Behulah gallery — standalone stealth adaptation

Source reference: supplied JS 10, Art Gallery Heist. This is a solo browser adaptation in an original fictional cutaway interior. Neither the gallery nor its guards represent a real venue or real people. Original abstract geometric artwork and procedural characters/props are used; no reference-video or GTA art/audio is copied.

## Playable design under verification

Isaac begins with a catering disguise and a replica painting. Walk to the west power box and interact to start a single 50-second outage. Reach the east painting and hold interaction continuously for three seconds while stationary and unseen. Carry the original back to the green extraction zone beside a parked van and interact. The total limit is three minutes. The replica replaces the original; escape increments the local win record once.

Two guards follow deterministic physical patrol routes. Their cones use distance, facing angle and wall/display-case occlusion. Visible suspicion rises, rises faster while carrying the artwork, and decays when hidden. The temporary outage reduces sight range. Reaching full suspicion causes capture; time expiry and cancellation are separate failures. Walls and display cases also block player movement. Vision cones clip at the same occluders used by detection.

Keyboard: WASD/arrows move, Shift crouches, E held interacts, Escape pauses. Touch provides movement, hold-to-interact, crouch and pause. Pause freezes the simulation and clears held inputs; page blur/visibility also pauses. Setup/results are on-demand dialogs. The actual studio is full-viewport 3D with a compact HUD.

## Persistence and scope

Isolated namespace: `hephzibah-behulah-adigun-gallery-v1`. New/replay clears gallery run state and retains its records. Continue validates numeric bounds, collision geometry, progression, terminal reasons and records. Corrupt saves are rejected; save failure keeps the exit dialog open. World/cargo/race saves must remain byte-identical.

Written interface supports English, German, Yorùbá and Nigerian Pidgin. No gallery speech recordings are claimed. Owner voice reference is not used.

The extraction van is parked and **not driveable** in this adaptation. Source gala crowds/social dialogue, multiplayer, a vehicle escape, cash/RP rewards and achievements remain unfinished. The catering disguise is a supplied loadout and slower suspicion rate, not an interactive employment/disguise-acquisition system. The outage is an abstract game interaction; no real-world security instructions are represented. This is not a full implementation of JS 10 or a real-city geography expansion.

## Evidence and publication

`tests/gallery.test.js` checks an input-driven successful route, patrol detection, cone occlusion, collision, interaction prerequisites, timer/cancellation, record consistency, save validation/isolation and four-language key completeness. `tests/gallery-browser.mjs` drives the actual browser UI with keyboard events and a controlled clock, completes the swap/escape, reloads/replays, deliberately enters a real guard cone, and checks touch/pause/storage recovery in all four languages. It does not write game state through diagnostics. Captures/receipt use `docs/previews/gallery-*`.

Publication and completed browser results will be recorded after execution. A passing simulation test alone does not establish a playable public release.

### Completed local candidate checks

On `2026-12-17T00:22:31Z`, the actual local production-build UI completed the full power-cut/swap/extraction route in 31.802 seconds with zero suspicion, retained exactly one win across reload/replay, and lost a separate run to patrol detection. Four-language phone movement, pause, cancellation, malformed-save and failed-save exit checks passed with no page errors. At 390×844, measured HUD coverage including touch controls was 8.00% EN, 9.06% DE, 8.28% YO and 8.00% PCM, with no overflow. All 87 pure tests passed. These are candidate checks, not a claim of public deployment. See `gallery-evidence.json`.

After deployment, `node scripts/verify-gallery-release.mjs` compares actual HTTPS release/game bytes, then repeats the UI test against the public origin and writes separate `gallery-live-*` evidence only after success.

### Publication receipt

PR #24 merged as `a3e9079224e644ebafb9b836414b6f2c73f75ab9`. Tested head `5cb080fb71dc107552eb7daf597053e9e6a193f1` has the same tree as the merge. Compiled source is `fcac2610c1c6ea547a275c2898d61c9205460b91`. CI `49940829770` passed 87 pure tests and all fourteen browser suites; Pages `49942151619` succeeded.

Completed public verification at `2026-12-17T00:35:22Z` matched 106 actual HTTPS game files plus `release.json`. The public UI completed power/swap/escape in 31.792 seconds with zero suspicion, retained exactly one win across reload/replay and lost a separate actual patrol-vision run. Other world/cargo/race save sentinels remained byte-identical. All four phone-language touch/pause/layout/storage checks passed, with no page errors. Receipts and actual captures: `gallery-live-files.json`, `gallery-live-evidence.json`, `gallery-live-*.png` under `docs/previews`.

Play: https://adigungta2027.hephzibahbehulah.com/gallery.html or Scenario Library → The Behulah gallery. Source JS 10 remains partial as described above; this third independent browser game does not complete the 40-entry inventory or global geography target.
