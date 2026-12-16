# Adigun neon circuit

An original independent night race, launched from Scenario Library into `race.html`, with its own local save at `hephzibah-behulah-adigun-neon-circuit-v1`. The city journey and cargo-job saves are never read for progress or changed. The closed course is fictional; Isaac/Oluwole are fictional game roles here, not a biographical claim.

## Play

Finish five laps before seven moving computer-controlled rivals. Gold gates must be passed in order and in the forward direction. Each lap is four gates; driving through the center, crossing the finish early or crossing backwards does not award laps. Rivals advance independently around the circuit, have distinct speeds/lane offsets and finish times, and affect the player's place and contact damage. Their steering follows a fixed circuit path rather than a general street-driving planner.

WASD/arrows accelerate, reverse and steer; Space brakes, Shift uses nitro, X increases turn rate for drift steering, Escape pauses. Three nitro charges each provide a short speed/acceleration boost, one per press while moving. Drift is a simplified steering mechanic with accumulated distance, not a full tire simulation. Touch controls and a live track map are available. At lap three a solid barrier closes the inside east straight; the outside lane remains passable. Hitting barriers/walls damages the car. First place records a win/best time once. A later finish, wreck, five-minute timeout or cancellation is a loss. Replay resets the grid, rivals, nitro, damage and countdown while preserving race records.

Menus/page blur freeze the race, rivals and countdown. Save/reload preserves active race state; invalid local data offers a new run. Save & leave retains the active run when storage fails. The studio fills the viewport without document scrolling; setup/briefing pages may scroll as needed. Text is authored in English, German, Yorùbá and Nigerian Pidgin. The briefing is written; no new voice pack is claimed.

## Source adaptation

References: supplied JS 03 “Neon District Street Race” and Lua 08's roadblock concept. Five laps, seven rivals, ordered gates, placement, nitro, simplified drift and a physical lap-three barrier are implemented in an original bounded course. This does not reproduce Vice City/Ocean Drive, GTA models, the source's named alley/hotel shortcuts, spike strips/tire punctures, police pursuit, car selection/tuning or the advertised $500,000/RP/livery rewards. Records replace that unimplemented economy. The roadblock is an original barrier, not a reused FiveM object. Source requirements that are not implemented remain explicitly partial in the inventory.

Original Three.js procedural cars/buildings/neon geometry use the existing dependency licenses. No paid services, reference-repository edits or copied game footage/assets are involved. A race prototype is not a claim of full GTA realism, all Germany or global coverage.

## Validation

Pure tests exercise input-driven five-lap success, active rival progress, wrong-way/out-of-order gate rejection, collisions, nitro/drift, race loss/timeout/wreck, validated isolated saves and all four language dictionaries. The browser suite uses actual keyboard events guided by read-only diagnostics through the entire race, then verifies a real wreck, reload/replay, save isolation and four-language touch/pause/layout/storage-failure behavior. Captures/receipts are under `docs/previews/race-*`; live checks use `race-live-*`. Actual pass/publication results are recorded after execution.
