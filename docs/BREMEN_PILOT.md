# Bremen Altstadt pilot — candidate under browser verification

This work extends the published Bremen source foundation into a bounded playable studio. It is not yet a published destination. The current public scope remains four city pilots and three standalone games. Mission and UI changes are isolated on `codex/bremen-mission`; release receipts belong here only after actual checks pass.

## Weser lighting inspection

Oluwole is the fictional coordinator for a game inspection round. Start at the Am Wall access, drive to Ostertorsteinweg, then the selected Altenwall/Weser road access, and return to Am Wall. These are public mapped access points, not exact building entrances or real companies' assignments. The `tiefer` internal ID retains the original requested-reference association, but the selected point is on Altenwall, 130.8m from the requested Tiefer reference; its UI data label says Altenwall.

The fifteen-minute mission requires three ordered road legs followed by stationary on-foot actions. Park within 25m, exit with F, approach within 18m and hold E or the inspection button for three seconds. Releasing the action or moving resets partial progress. The gold target stays at the current inspection access during the action. Completion pays $1,600 once; replays retain the completion record and pay $0. Timeout, disabled player/vehicle and recovery/cancellation have actual outcomes. This is an abstract game mechanic, not a real electrical procedure.

The same bounded real-map renderer provides building/water collision geometry, source-directed traffic, actual traffic collision, signals, walking population and nearby licensed human rigs. Geometry uses the approximate source/height limitations in `BREMEN_PREPARATION.md`; no exact facades, full-city/state coverage or seamless Germany/world streaming are claimed.

## Languages and recordings

Written mission/interface text supports English, German, Yorùbá and Nigerian Pidgin. New synthetic English/German briefings are generated offline with Piper 1.3.0, stock speaker ID 2, using the existing attributed CC BY 4.0 LibriTTS-R and MLS medium models. Model/output hashes, scripts and actual paced durations are in `public/voices/bremen-credits.json`; credit links are in `public/licenses/voices.md`. The recorded English/German scripts are about 29 seconds and 155 words per minute. These are synthetic briefings, not human performances, owner-voice clones, a full conversation tree or new Yorùbá/Pidgin speech packs.

## Saves and travel

The new local key is `hb-adigungta2027-bremen-v1`. Validated snapshots retain player profile, ordered inspection history, stage, remaining time and partial action progress. Impossible histories, unknown phases/languages, invalid finances and malformed imports are rejected. Releasing an interrupted action resets progress when play resumes. Recovery retains the historical paid-completion flag.

Connected travel uses the existing atomic world-save/Web Locks/epoch protections. Older valid four-city journeys can enter Bremen without discarding existing slots or summing legacy balances. Active inspection jobs block travel. Transfers reload pages; this does not add seamless streaming. Existing world profiles and per-city progress remain the source of truth.

## Acceptance status

Six focused simulation/voice tests pass: full input-driven two-round completion and first-only payment, timed-interaction interruption, canonical restoration, invalid histories, timeout/recovery, authored briefings, older-world preservation and audio/provenance checks. All 96 repository pure tests passed, including a full simulation round with live traffic and collision enabled. The input driver uses the mapped lane direction, brakes for observed cars and reverses/steers around a stopped queue; it never changes game or traffic state. The earlier prototype check rendered the actual map, selected all four text languages, played both recordings and observed keyboard acceleration without page errors.

The full browser suite is still under development. It uses actual keyboard/touch controls and read-only diagnostics. Native-clock navigation/audio are separate from controlled-clock full driving. The driving viewport is 720×450 for software-rendering throughput; native desktop checks use 1280×800 and phone checks use 390×844. Result screenshots may be resized after completion, with both viewports recorded; this is not 4K or physical-console certification. Live traffic can block the test driver and must not be disabled or bypassed by state injection. Real failure, save/reload/import protection, connected round trips and four-language phone layout checks must pass before publication.


### Local browser driving checkpoint

The browser completed all three road legs and inspections with actual keyboard controls, live traffic and collision, retained 92.44% vehicle condition, awarded $1,600 and restored the paid completion/cash through reload. The first combined run then stopped at a test assertion that read Hamburg's default entrance-screen balance before entering Hamburg. Hamburg applies the travelling profile when the player enters the studio. The corrected test waits for that actual entry before asserting the balance; this is not yet a full-suite or public-release pass. The native-clock near-deadline file-import failure case and four phone languages remain required in the current suite.
