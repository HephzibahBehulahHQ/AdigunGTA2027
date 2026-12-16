# AdigunGTA2027 current status

**Playable browser milestone — merged and live.** Play: https://adigungta2027.hephzibahbehulah.com/. Full Unity/open-world specification remains In progress. PR #1 merged as `69137204dcc82fdc8eb3bf1f95d5637dedd8245d`; production source marker: `52c0e63b8d2b84ea23b3fe8ca7c31d0a94b17910`.

## Production publication

- Publication package `f82b1dcb01dade3ecc6298139fc32e27db4907c3`: all CI checks pass in https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49679588849, including unit tests, production build, exact staged-file comparison and all 17 browser checks.
- Pages deployment succeeded: https://github.com/HephzibahBehulahHQ/AdigunGTA2027/actions/runs/49680191299. The existing main/root site and CNAME are retained; editable source is in `web/`, compiled publication files are in the repository root.
- Public HTML, CSS, JavaScript chunks, brand SVG and license matched local production bytes. The public release marker matched the tested source.
- Live browser checks passed: fresh landing page, separate studio, actual keyboard movement, accepting a delivery, one viewport, working pause, and no uncaught errors. Evidence: `docs/previews/live-evidence.json`; live screenshot: `docs/previews/live-studio.png`. Chromium needed public assets forwarded through curl with normal CA validation because its environment proxy CA is unavailable; no fixture assets or insecure TLS flags were used.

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

Review the playable milestone and requirements ledger, then qualify real-device driving and add spatial mission/traffic interactions. External branding/rules repositories, billing and repository visibility are unchanged. The owner explicitly authorized merging and publication after reviewing the playable preview.

## Hamburg chapter candidate

The next release adds five linked story objectives, real OSM-derived Hamburg district geometry, four named story characters, 18 English/German voiced clips, four-language authored chapter text and active chapter save/resume. Source accuracy, assets/rights and limits: `docs/HAMBURG_CHAPTER.md`. Long-term world scope: `docs/WORLD_REQUIREMENTS.md`.

18 unit/simulation checks pass, including an input-only complete driving playthrough with real building/water collisions and the chapter economy. A local 22-check browser run passes both voice languages, four text languages, real-map movement and save/resume, attributed location photography, the original training regressions and phone layouts. Final combined CI adds actual 4K rendering of the Hamburg scene and remains the release gate. This paragraph records the pre-publication checkpoint; the release PR owns the final merge and live receipt.
