# Bremen Altstadt — bounded playable pilot

Play: https://adigungta2027.hephzibahbehulah.com/bremen.html

The published source foundation now has a playable **Weser lighting inspection** round. This is a finite Altstadt map with approximate building models and simulated traffic, not whole-city/state completion, exact facades, photo realism or another finished standalone source scenario. Source limits and ODbL attribution remain in [BREMEN_PREPARATION.md](BREMEN_PREPARATION.md).

## Mission and controls

Oluwole is the fictional coordinator. Start at the Am Wall access, inspect Ostertorsteinweg, then the selected Altenwall/Weser road access, and return to Am Wall. These are mapped public access points, not exact building entrances or real companies' assignments. The internal `tiefer` ID retains the requested reference association; the selected point is on Altenwall, 130.8m from that reference, and its displayed label says Altenwall.

Drive each ordered route, park within 25m, exit with F, approach within 18m and hold E or the inspection button for three seconds without moving. Releasing the action or moving resets partial progress. The gold target stays at the current inspection access. The fifteen-minute deadline, vehicle/player failure, recovery/cancellation and replay have actual outcomes. First completion pays $1,600; replays retain the completion record and pay $0. This is an abstract game mechanic, not a real electrical procedure.

The shared renderer retains building/water collision, source-directed traffic, actual traffic collision, signals, walking population and nearby licensed human rigs. Keyboard and phone controls operate the same simulation.

## Languages and recordings

Written mission/interface text and accessible touch labels support English, German, Yorùbá and Nigerian Pidgin. New synthetic English/German briefings use offline Piper 1.3.0, stock speaker ID 2, and the attributed CC BY 4.0 LibriTTS-R and MLS medium models. Model/output hashes, scripts and paced durations are in `public/voices/bremen-credits.json`; credits are in `public/licenses/voices.md`. Recordings last about 29 seconds at 155 words per minute. These are synthetic briefings, not human performances, owner-voice clones, a full conversation tree or new Yorùbá/Pidgin speech packs.

## Saves and travel

The local key is `hb-adigungta2027-bremen-v1`. Validated snapshots retain player profile, ordered inspection history, stage, remaining time and partial action progress. Impossible histories, unknown phases/languages, invalid finances and malformed imports are rejected. Releasing an interrupted action resets progress when play resumes. Recovery retains the historical paid-completion flag.

Connected travel uses the existing atomic world-save/Web Locks/epoch protections. Older valid four-city journeys can enter Bremen without discarding existing slots or summing legacy balances. Active inspection jobs block travel. Transfers reload pages; this does not add seamless streaming. Existing world profiles and per-city progress remain the source of truth.

## Release and measured evidence

PR #26 passed CI `49957173856`: **96 pure tests and all fifteen browser suites**. Exact tested head: `5d436defa5076bf30c6a7bfacc330116a40d7b92`; compiled source: `539e72936d991ca416965448b699c9356c2ce823`; squash merge: `6954036931bf8b2987029713c062e36542a287eb`. The merged tree matches the tested head. Pages `49958780771` succeeded.

The public audit completed at `2026-12-17T02:38:29Z`. All **112 public game files plus the release marker** matched the release. Actual public navigation, mapped rendering, both recordings and all four written briefings passed. A complete keyboard-driven round finished with 679.875 seconds remaining and 92.44% vehicle condition, awarded $1,600 and retained the paid record/cash through reload. Replay initialization, invalid-import protection, active-job transfer blocking and a connected Hamburg round trip passed. Two complete simulation rounds additionally verify first-only payment, interruption and physical route feasibility.

The real input driver observes traffic, brakes and reverses/steers around a stopped queue; it never changes game or traffic state. Software-rendering throughput uses a 720×450 driving viewport, with separately recorded 1280×800 desktop captures and 390×844 phone checks. This is not a 4K or physical-console performance certification.

All four phone languages passed actual touch acceleration, pause freeze, no document overflow and approximately 12.2–12.4% HUD coverage. The native-clock failure test imports a valid exported active save with 0.15 seconds remaining through the normal file chooser, observes the real deadline loss without reward, then retries; it does not pretend to have waited the entire fifteen-minute deadline. No page errors were recorded. A separate local phone test verified actual Save/Reload for all four text choices with German retained independently as the spoken choice.

Receipts: [public browser](previews/bremen-live-evidence.json), [public file hashes](previews/bremen-live-files.json), [keyboard round](previews/bremen-live-driving-evidence.json), [local lifecycle](previews/bremen-lifecycle-evidence.json), [language persistence](previews/bremen-language-persistence.json). Actual captures include `previews/bremen-live-studio.png`, `bremen-live-won.png`, `bremen-live-deadline-phone.png` and the four `bremen-live-*-phone.png` language views.

`verify-bremen-release.mjs` verifies the pilot. `verify-bremen-source-release.mjs` remains an explicitly historical foundation-only verifier; its receipt must not be overwritten with a later playable release.
