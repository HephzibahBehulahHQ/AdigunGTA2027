# Drawbridge stunt — unreleased physics foundation

This work adapts the owner's inventoried Lua 12 concept: moving bridge geometry, deck collision, traffic closure/warnings and vehicle flight. It is an original fictional Hephzibah Behulah harbour stunt trial, not Leonida Keys geography or copied FiveM/GTA assets. It is not published or a fourth playable Scenario Library entry yet. The inventory's `playableInCurrentRelease` remains false.

## Implemented on the development branch

`web/src/bridge-simulation.js` provides a rising/holding/lowering bridge cycle, aligned deck surface contact, longitudinal/lateral driving, a single launch boost, ballistic vehicle flight, quay/water/impact failure, landing, a marked-zone braking goal, deadline, cancellation and retry. Record snapshots are isolated under `hb-adigungta2027-bridge-v1`, validate all fields and retain attempts/wins/best time plus one of the four text-language choices. Records restore to setup; unfinished runs will not pretend to resume.

All 101 repository pure tests pass, including five focused bridge tests: actual drive/flight/landing/braking success and replay records; physical water loss from wrong timing; deadline/cancel; deck kinematics/contact consistency; frame batching/nonfinite-time safety; and canonical record/language validation. A simple first-attempt input policy completes the current physics trial in about seven seconds. This is a prototype measurement, not a finished level-duration or difficulty claim.

## Required before publication

- Build and visually review the actual full-viewport Three.js harbour, moving deck and original vehicle. The mesh top surface must use the same `bridgePose` as collision; do not draw an uncollidable extra bridge span.
- Implement observable general-traffic closure, warning lights and cleanup, then verify actual actors stop at the closure.
- Author English, German, Yorùbá and Nigerian Pidgin setup, instructions, result/recovery, record and accessible-control text. No unimplemented voice/audio controls.
- Add real keyboard/touch controls, pause/visibility handling, responsive compact HUD, menus on demand and deterministic retry/teardown.
- Check the level's actual feel and timing; adjust the course after physical play rather than adding description-only stages.
- Complete actual keyboard success and physical failure, phone controls/languages, record reload/invalid data, old-world/other-game save isolation and public acceptance. Only then add the real Library entry, source adaptation status and release metadata.

The existing five city pilots and three standalone games remain the authoritative public scope. This foundation does not complete the source collection, citywide geography, Germany or the world target.
