# Shared city traffic contact fix

PR #30 is merged and publicly verified. This change keeps the five published city pilots and five standalone games available. It does not publish Hannover or add geographic coverage.

A native Hannover investigation found an NPC car 1.244 m from the player's car centre, inside their combined 2.5 m collision radius. The NPC had changed road segments across a lane offset. The player movement check rejected every small step still inside that overlap, so the player could not back out. The same city-life/vehicle collision code is used by the five published pilots.

NPC movement and junction placement now check the player's body and parked vehicle before advancing. Traffic contact receives the previous player position and permits separating movement out of an existing overlap. Entering or deepening a traffic overlap is blocked, and static collisions retain their existing behaviour. No player position is teleported to resolve contact.

Three source regressions cover junction placement into a player, placement into a parked vehicle while its owner is on foot, and movement away from the observed overlap. The latter also checks that deeper traffic penetration, new traffic entry and static-wall movement remain blocked. `npm test` passes 116 tests on this release branch. The candidate build and exact Pages staging check pass. Required CI 50121749473 and Pages deployment 50123488907 succeeded. Actual normal-CA HTTPS verification matched the release marker and all 120 game files; ordinary-clock Hamburg keyboard and Bremen native-touch movement, braking, pause and viewport checks passed with zero page errors. Exact commits, scope and receipts are in `docs/traffic-release.json`.

The release smoke uses ordinary keyboard input in mapped Hamburg and native touch input in Bremen. Its scope is movement, braking, pause, viewport layout and the actual simulated population. It does not stage a public collision or claim a full mission from a short smoke test. Existing scenario saves and the shared journey schema are unchanged.
