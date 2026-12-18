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

## Optional catering preparation variant — implementation under review

A second entry on the existing gallery setup starts **Catering preparation**, an optional JS 10 adaptation of the supplied catering-job/access requirement. It remains the same seven-game collection; this is not an eighth standalone game or full JS 10 completion. The original Classic gallery start, API, save key, rules, guard detection, timer and existing save validation remain available unchanged.

In the existing fictional gallery foyer, Isaac approaches the named Hephzibah catering supervisor and presses E (or the actual touch action). Written English, German, Yorùbá and Nigerian Pidgin dialogue offers a real assignment or decline. Accepting requires physically collecting the silver service tray, carrying it to the east service table, delivering it, and returning to the supervisor to collect a visible uniform. The original owned licensed rigged characters and original 3D tray, cups, tables, apron and badge are rendered locally. These are fictional game roles, not owner biography or a real venue. No new speech recording, paid voice service, uploaded reference voice or external runtime dependency is introduced.

Preparation allows 120 seconds of active play; dialogs and background pause freeze it. Before the task is completed and the uniform is accepted, the model blocks the staff boundary north of z=10 and does not create or tick the restricted gallery action state. After earning access, that boundary opens and the original 180-second stealth trial starts from Isaac's actual current position. Original guard suspicion rates are preserved: there is no new claimed uniform credibility effect or altered guard physics. Merely changing a UI label does not grant staff access.

The separate `hephzibah-behulah-adigun-gallery-catering-v1` schema validates stage/tray/assignment/delivery/uniform/access invariants, clocks, positions, records and the original gallery sub-state. Impossible access flags, mixed stages and invalid nested gallery saves are rejected. This is validated local game persistence, not an authoritative or tamper-proof server economy. Decline, expiry and cancellation fail the variant; replay clears task, tray, uniform and access while retaining only this variant's records. Classic gallery and connected city save bytes remain untouched. The earned gallery win increments the variant's record once.

The character readiness guard covers Resume, Escape, replay and continuation. Loading and failed asset states keep the preparation paused and provide localized status, retry/reload and safe leave; there are no substitute named figures. Blur/visibility closes the conversation before opening a single pause dialog, preserving the task and restoring studio focus on resume.

Tests include meaningful state-machine/save-forgery/access/record/reset checks; fresh actual keyboard and CDP multi-touch whole preparation plus original stealth completion and reload; all four phone dialogue layouts and 44px targets; the unchanged classic native regression; and separately declared character-request delay/failure and blur-event fixtures. Request fixtures are not substituted for the fresh native completion evidence. Publication and public-byte verification are still pending review and all original required CI.
