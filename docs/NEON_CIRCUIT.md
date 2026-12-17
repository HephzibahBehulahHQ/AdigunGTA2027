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


## Merge receipt

PR #22 merged as `c94a097d78e420771d9fe822343c08a00f567de0` after CI `49928507305` passed 79 pure tests and all thirteen browser suites. Exact tested remote head `627898f6ab6e30508c7e15e9e77c964418a59004`; source/staged local tree `10bd359753c2a0a84d9779ed3304eaa70cd87246`. The connected GitHub tools published the same tree after the CLI token expired; no credential or billing settings changed. Compiled runtime source is `cf4291908b741c7b223c3d7e290491e51f03b5b8`. Public verification is recorded separately after deployment.

## Contact-physics correction and reproducible public check

PR #23 merged as `82e89a346034d4e78285fd14524fa70b4bfefca5`. Compiled source `6a83148` corrects rival-contact slowdown to scale with elapsed time, so subdividing a frame no longer multiplies the collision penalty; zero-duration ticks are inert. Exact tested head `abff34c07f63976f06642a429f4a9bc25f6b8a64` matches the merged tree. CI `49935902298` passed 81 pure tests and all thirteen browser suites; Pages `49936916523` succeeded.

Run `node scripts/verify-race-release.mjs` to compare the public release marker and game files with the staged checkout, then drive the actual public game through Playwright keyboard/touch events. The transport fetches real HTTPS responses with normal CA validation; it does not supply fixture game bytes. The success driver uses a controlled browser clock to avoid software-renderer latency affecting input sampling. A separate native-clock browser context checks physical wreck failure. Both contexts assert other games' save bytes remain unchanged. The driver never changes simulation state. A successful complete run writes `race-live-evidence.json` and finally `race-live-files.json`; an interrupted run is not a pass.

### Completed public verification

At `2026-12-17T00:14:54Z`, all 102 public game files and `release.json` matched the staged release bytes. The actual public keyboard-driven race won after 20 gates in 87.624 seconds with 1.95 damage and all three nitro charges used. Reload/replay retained the single earned win. A separate native-clock run hit the wall and lost by wreck. Both runs preserved the world/cargo save sentinels. Four-language phone touch, pause, countdown freeze, layout, malformed-save recovery and failed-save exit protection passed without browser page errors. Receipts: `docs/previews/race-live-files.json`, `race-live-evidence.json`; captures include success, barrier, wreck and all four phone languages. The 81 pure tests also passed again before this evidence commit.

The measured 390×844 HUD occupies 10.25% (EN), 13.40% (DE), 12.16% (YO), 11.78% (PCM), including touch controls, with no document overflow (`race-hud-budget.json`). This is a viewport measurement, not a 4K or physical-console certification.
