# AdigunGTA2027 current status

**Playable browser milestone, under review.** Full Unity/open-world specification remains In progress. Review: https://github.com/HephzibahBehulahHQ/AdigunGTA2027/pull/1. Branch: `codex/playable-city-preview`. Existing main and public website are unchanged.

## Delivered

Branded landing page and separate full-viewport studio; real 3D city, six cars, driving/on-foot controls, building collisions, police pursuit/heat, ordered delivery/race/getaway/reserve contracts, rival racers, rewards/failure/retry, garage/upgrades/repair, safehouse recovery, minimap/city map, time/weather/camera settings, synth audio and validated local save/import/export.

All six owner-supplied documents are retained under `docs/source-specifications`. `docs/REQUIREMENTS.md` records unfinished Unity, combat, traffic, scenario and native-platform scope. The two reference repositories were read only.

## Verification

- `npm test`: 11 simulation tests pass. Includes 10,000 distinct deterministic objective/road-route configurations with bounded, axis-aligned grid gates. Structural validation is not a full balance or completion proof.
- `npm run build`: passes.
- Local desktop browser flows: landing/studio separation, real throttle/steering, on-foot exit, paused timer, a complete keyboard delivery with payout/progression, save/reload/Continue, garage rejection/repair, weather/camera settings, actual 3840 × 2160 buffer and rendered PNG, race loss and retry all observed.
- `BROWSER_PHASE=responsive npm run test:browser`: passes at 390×844, 844×390 and 320×640, with actual held touch input, dialogs, no scrolling and HUD coverage 12.9%, 14.4% and 13.1%. Fresh-browser and malformed-save checks pass. No uncaught browser errors in that run.
- A prior landscape coverage check failed at 15.6%; corrected in `5dbbc344141017ffa73901c76f3215d816eb5d03` and the responsive rerun passes. An earlier fixed-duration/synthetic input check was replaced with held real input and state-based waits for the software renderer. No assertions were weakened or test controls added to gameplay.
- Full combined GitHub verification: **PASS — 11 unit tests, production build and all 17 browser checks**. Verified runtime source: `5dbbc344141017ffa73901c76f3215d816eb5d03`. CI: https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49678330796.

## Preview evidence

`docs/previews/landing.png`, `studio.png`, `garage.png`, `mobile.png`: actual browser captures. `studio-4k.png`: direct 3840×2160 WebGL canvas export. `responsive-evidence.json`: measured viewport checks. These are executable game captures, not generated concept images.

Tests use headless Chromium and SwiftShader, not representative gaming hardware. Native device performance, full accessibility/localization, all 10,000 contracts' completion/balance and full Unity/console scope remain unqualified. Source verification and current build size are reproducible through the commands above.

## Next bounded work

Review the playable milestone and requirements ledger, then qualify real-device driving and add spatial mission/traffic interactions. No change to external branding/rules repositories, billing, repository visibility or production deployment is part of this preview.
