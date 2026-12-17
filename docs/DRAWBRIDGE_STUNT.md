# Behulah drawbridge — browser release candidate

This standalone trial adapts the owner's inventoried Lua 12 concept with original harbour geometry, not FiveM/GTA assets or Leonida Keys geography. It is an arcade stunt course, not another real city import or completion of the full scenario collection. The current public scope remains five bounded city pilots and three standalone games until this candidate is deployed and publicly verified.

## Play and rules

Isaac drives while fictional coordinator Oluwole introduces the course. The bridge cycles through lowered, rising, held and lowering positions. Drive up the raised deck, clear the channel and brake with the whole vehicle inside the green zone. You have 45 seconds. Steering acts on the ground; the vehicle follows its ballistic trajectory in the air. Keyboard W/A/S/D or arrows drive and Space brakes; phone buttons operate the same simulation.

The moving mesh and deck contact use the same bridge pose. The launch applies one six-percent speed boost, followed by gravity, quay contact and impact checks. Bad timing causes a real water/quay loss. Both visible quays catch descending cars, including reverse travel; off-track landings fail instead of falling through visible terrain. General traffic stops behind the closed barrier; amber lights alternate when the deck moves. Ending/cancelling opens the closure, and teardown disposes actors and rendering resources.

A straightforward successful attempt currently takes about seven simulation seconds; this is a short replayable trial, not a long campaign. Timing, landing and stopping determine success. Camera and original synthesized engine sound are working controls. This does not claim a native rigid-body suspension model, real geography, multiplayer or source-engine prop/native-call compatibility.

## Languages and records

Setup, instructions, controls, outcomes, recovery and accessible labels have authored English, German, Yorùbá and Nigerian Pidgin dictionaries. The briefing is written; there is no new speech pack or owner-voice clone.

Only records and text language are stored under `hb-adigungta2027-bridge-v1`. Wins, attempts and best time are validated and isolated from the connected world and the other standalone games. Refresh returns to setup rather than pretending to resume an unfinished flight. Malformed records are rejected with an accurate message; blocked storage permits play with in-tab records. No cloud account is required.

## Local acceptance

All **103 pure tests** pass, including seven focused bridge tests. The production-build browser test enters through the actual Scenario Library, follows its selected language and completes real keyboard acceleration/flight/landing/braking. The first run finished in 7.08 simulation seconds at 93.89% vehicle condition. Waiting for the wrong bridge phase before accelerating produced a physical water loss at 12.61 seconds. Reload, retry/cancel, pause, camera/engine controls and teardown passed. All nine unrelated save-key sentinels remained byte-for-byte unchanged.

A complete touch-driven win passed on the English phone layout. German, Yorùbá and Pidgin phone checks cover real touch acceleration, language reload and menu layout. All four have no document overflow and approximately 10.0–10.7% measured HUD coverage. A regression test retains the victory dialog when the final braking touch is released. Actual invalid-record and denied-storage recovery passed. No page errors were recorded.

The renderer component harness separately checks an actual 1280×720 WebGL buffer, raised deck, stopped traffic and resource disposal. It is explicitly a component test, not a substitute for the keyboard/touch acceptance above. Geometry, vehicles and engine tone are original procedural work; Three.js keeps its existing MIT attribution.

Receipts: `previews/drawbridge-evidence.json`, `drawbridge-renderer-evidence.json` and actual `drawbridge-*.png` captures. `tests/bridge-browser.mjs` runs the built app; `scripts/verify-drawbridge-release.mjs` verifies actual public release bytes and repeats the UI checks. CI, final deployment and public receipts are still required before publication is reported complete.
