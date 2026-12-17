# Behulah salvage — unpublished implementation

This feature branch begins an original browser adaptation of supplied Lua 18, the shipwreck salvage/shark concept. It is not in the live Library and must not be counted as a fifth published game. The live baseline remains five bounded city pilots and four independent games.

## Implemented core

`web/src/salvage-simulation.js` provides three-dimensional swimming, ascent/descent, a bounded seabed, solid wreck contact, depth-dependent oxygen use and surface replenishment, three uniquely identified recoverable crates, uninterrupted stationary collection, surface-boat extraction, a five-minute deadline and independent records. Two timed wildlife actors have patrol, chase, attack and retreat states. Attacks are discrete with recovery intervals; continuous contact damage made compulsory collection unfair in the first input-driven trial and was replaced before publication.

The fictional underwater field is original geometry/configuration, not sourced real-world geography, GTA assets or a real diving physics model. The simulation has no shared-world money or campaign mutations. Records use `hb-adigungta2027-salvage-v1`, with validated attempts/wins/best time and the four supported language codes. Refresh will return to setup rather than claiming to resume a half-finished dive.

## Core evidence and next gates

All 110 pure tests pass locally, including six salvage tests. The positive salvage path uses acceleration/turning/depth/braking/interaction inputs through the entire three-crate route and boat extraction. Separate, explicitly identified unit fixtures cover wreck contact and interrupted collection. Oxygen, wildlife and deadline loss are tested, along with retry/cancel, record validation, frame-size stability and oxygen replenishment. These are simulation tests, not browser gameplay acceptance.

Still required before release: the original 3D underwater presentation; authored English/German/Yorùbá/Pidgin interface and recovery text; accessible keyboard and touch controls; pause/teardown/audio/storage recovery; actual desktop and phone success/failure; unrelated-save isolation; branded Library integration; provenance/captures; CI and actual public release verification. There is no new speech pack. Do not copy the owner's reference voice or use reference-video assets.
