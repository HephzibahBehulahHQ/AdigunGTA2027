# Berlin release and native acceptance audit

This branch contains documentation and evidence only, based on deployed merge `547268b11464369fdf7cce0fdbcb4610949fac9c`. It changes no game code, runtime assets, physics, collision geometry, mission clock, saves, controls, required checks or publisher configuration. Do not merge this audit as a game feature or claim full phone journey acceptance.

## Released and verified

Source `702e323a19c6348f5a7f99383db844a58d423b17` passed all 18 original jobs in CI run [50224319128](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/50224319128). PR 41 merged normally with the expected source head. Existing Pages publisher [50225578566](https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/50225578566) succeeded at the merge above.

Actual public normal-CA HTTPS checks matched 137 files against staged local bytes. `berlin-guidance-live-files.json` records those hashes and native checks; the independent root receipt separately checks public HTML and compiled asset bytes. Ordinary curl succeeded; the independent Python urllib client received HTTP 403, a client-specific access limit rather than a TLS bypass or evidence of different game bytes.

Actual public continuous fresh keyboard first-turn driving reached Dorotheenstraße from Ebertstraße with vehicle condition 100%. Separate, explicitly declared source-generated arrival saves were imported through the real Import save UI to check three handoffs, keyboard and phone interaction, reward once, persistence and Hamburg isolation. The source-node outage fixture separately checks unavailable routing and manual F/E interaction. These fixtures are not proof of a continuous journey. EN/DE/YO/PCM parked and unavailable phone layouts stayed below the unchanged 15% HUD cap. Public runtime remains six bounded city pilots and seven standalone games, with original approximate procedural visuals; no new geography, complete world or full source-scenario collection claim is made.

## Fresh continuous keyboard journey

`gta-berlin-continuous-keyboard-v2.json` records a separate actual fresh public session driving all three directed game-road legs, parking, actual F exit and E handoffs, and the $1,200 reward exactly once ($1,500 to $2,700). Vehicle condition stayed 100%; Hamburg's existing storage value remained null and unchanged. No player pose, save, clock, route index or game model state was injected. This harness did not reload after completion, so it does not independently prove a continuous keyboard completion followed by reload. Existing declared fixture persistence checks remain separately scoped.

The first keyboard attempt failed because its test helper incorrectly treated world-axis on-foot WASD as heading steering. Its failed trace is retained. V2 corrected only the temporary acceptance harness's real key selection, retained action timeouts and assertions, and restarted fresh. The repository's driver helper and game source stayed unchanged.

## Phone attempts: full journey remains unverified

| Attempt | Actual outcome |
| --- | --- |
| V1 | Stopped after collision/stall near the opening route. Partial touch-end handling differed from the canonical helper; protocol cause remained a hypothesis. Original intermediate receipt still says running; the run was explicitly stopped, not passed. |
| V2 | Stopped at spawn with a CDP error: TouchEnd before any TouchStart. No drive was credited. |
| V3 | Valid trusted touch events; stalled beside source building 23160784 at route index 28, vehicle 84.54%. Explicitly stopped as a failed diagnostic. |
| V4 | Canonical atomic whole-held-set CDP transitions; stopped immediately on actual collision at index 30, vehicle 92.85%, before the first-turn canary gate. |
| V5 | Temporary controller requested 6 m/s straight and 3 m/s turning. Passed first-turn index >30 intact, then stalled beside a building at index 60, vehicle 100%. Stopped as failed; no whole-journey pass. |
| V6 | Actual spawn reverse probe passed: negative velocity, 2.031 m backward displacement, positive reverse yaw, working brake, vehicle 100%. The same fresh session then collided at index 28, vehicle 94.57%, and stopped immediately. No stall recovery was triggered or used. |

V4–V6 include the exact temporary driver diffs and harnesses. V6 preserves 288 trusted pointer events and 130 actual input/pose observations. The readable JSON projects those observations to pose, vehicle, economy, expedition and route index; the adjacent `.json.gz` retains the complete original raw receipt byte-for-byte, including repeated source route geometry. Initial setup used locator clicks; driving used actual native CDP touch events on controls checked at least 44px, and handoffs were designed to use actual taps. Do not describe every setup action as touch. Controller requested speed is not an actual speed cap: native input round-trip latency caused observed overshoot.

V6's approved recovery design permits at most two real reverse-and-opposite-steer maneuvers per leg after less than 1m progress for five seconds while throttling, backs up approximately 3m, brakes and reassesses the unchanged route target. It preserves the original 900-second mission clock, 20-minute per-leg driver bound and 120-second action bounds. It writes no pose, save, clock, target index or game state. Since the run collided before a stall, successful in-journey recovery is **not verified**. No further restart, reverse refinement or runtime fix is included here.

The phone failures demonstrate incomplete automated native journey acceptance. They do not establish a product physics or touch-mapping defect: keyboard route completion passed, trusted phone events reached the controls, and controller timing differs. Preserve these observations before proposing any further bounded work.
