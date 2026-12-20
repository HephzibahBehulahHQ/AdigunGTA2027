# Standalone scenario games — owner's clarified delivery structure

The owner clarified that the supplied scenario collection means **separate playable experiences** (for example crime/theft/heist games), not every scenario added to Hamburg's main story. Preserve the existing city pilots, but deliver the collection through a distinct Scenario Library on the branded landing. A location can be reused by an independent scenario; it does not make that scenario a campaign chapter or force every game into Hamburg.

## Counts and current state

The two inventoried scenario documents contain 40 numbered source entries: 20 Lua/FiveM systems and 20 JavaScript mission descriptions, with some overlapping mechanics. This is not proof of 40 complete independent games. The owner's 50+ target remains broader than that verified inventory. The energy system has a published browser adaptation as a shared mechanic; it is not a finished standalone heist game. The first standalone Library entry is the parked-depot variant documented in `ARMORED_HEIST.md`; its release receipt records publication status. The second entry is the independent neon race documented in `NEON_CIRCUIT.md`. The third entry is the independent gallery stealth game documented in `GALLERY_STEALTH.md`. The fourth entry is the independent drawbridge stunt documented in `DRAWBRIDGE_STUNT.md`. The fifth entry is the independent underwater salvage trial documented in `SALVAGE_TRIAL.md`. The sixth entry is the signal tower documented in `SIGNAL_TOWER.md`. The seventh is the local two-character relay documented in `COOPERATIVE_RELAY.md`. The remaining collection is unfinished. Do not equate the generated 10,000 contract configurations, city pilots or new voice recordings with this scenario collection.

## Required experience

Each published entry needs its own identity, setup and rules, setting/map, characters, objectives and working interaction mechanics, success/failure, retry/replay and teardown. It should open from the Library into its own branded setup and full-viewport 3D studio. Make the game type obvious: heist, theft/escape, race, stealth or another genuinely implemented mode. Reusing the engine/art is appropriate; replacing a title on the same generic checkpoint route is not a complete adaptation.

Use a separate save namespace and run state for each standalone game. Starting/replaying must not reset or modify the Hamburg/Berlin/Frankfurt/Lübeck/Bremen/Hannover connected journey. Campaign completion must not be required to launch an independent game. A game may offer its own Continue and records. Rewards remain in that game's economy/score unless a shared progression design is explicitly requested. Test that existing world saves remain byte-for-byte unchanged.

List actual playable entries in the public Library. Keep the full source inventory/implementation work list in developer documentation. Do not fill the Library with dead Play buttons, scenario-description modals masquerading as games, unimplemented places or a false 50+ completed count.

Keep English, German, Yorùbá and Nigerian Pidgin text throughout new setup screens, instructions, objectives, results and recovery messages. Voice capabilities must match actual generated/licensed recordings. The owner recording is pronunciation/quality reference only; use a different character voice. Preserve the approved stock-voice introduction's exact bytes/settings and the voice direction in `VOICE_DIRECTION.md`. Never copy reference-video voices or GTA assets into a release.

## First implementation order

1. **Armored-truck theft/heist** — original single-player adaptation of Lua system 07. Real truck/cargo interaction, abstract game-tool progress with interruption, opened cargo/loot state, alarm/pursuit, a driveable escape and stash/drop-off, loss/retry and a complete replay lifecycle. Use an original fictional setting/contacts; don't invent a real venue's involvement. No multiplayer or authoritative-server economy claim.
2. **Neon circuit** — adapt JS mission 03 and the related Lua race/roadblock concept. Actual racing rivals, ordered lap/checkpoint verification, places/loss and physical roadblock/route choices. The source opponent count is a requirement to evaluate, not a feature delivered by a config key.
3. **Gallery stealth/heist** — adapt JS mission 10's concept after repairing its source quoting. Original interior, actual patrol/vision/occlusion/suspicion, loot ownership and escape. No claims of completed mechanics before a full successful/failed run is tested.

Then deliver the remaining distinct scenarios incrementally. Some source systems belong as shared mechanics or require a real objective wrapper before they become standalone games. Retain source IDs and explain adaptations/rebalanced numbers; never manufacture missing source entries to reach the 50+ target.

## Per-game acceptance

Use actual keyboard/touch controls through the whole run against collision geometry. Verify success, at least one real failure, cancellation, retry and replay, timer/pause rules, NPC/vehicle behavior, save/reload/malformed data and score/reward consistency. Check all four text languages and reachable phone dialogs, no document scrolling in the studio, and compact HUD. Teardown must remove that scenario's actors, police, props, timers and media before another game starts. Record actual captures and provenance; publish/verify each working increment rather than waiting for the entire collection.

This changes delivery structure, not the completed-state claims of existing city pilots. Geographical expansion remains a longer-term target; standalone games must have truthful explicit settings rather than presenting all Germany/world locations as complete.


## Fourth published game: Behulah drawbridge

The Lua 12 browser adaptation is an independent short stunt trial with moving-deck contact, traffic closure/warnings, ballistic flight, physical loss, marked-zone braking and isolated records. It does not reuse a courier route under a new title. Written controls and recovery support all four languages. [Public acceptance and release evidence](DRAWBRIDGE_STUNT.md) record its verified publication. At that release, four standalone games were live; the rest of the source collection remained unfinished.

## Fifth published game: Behulah salvage

The Lua 18 browser variant provides actual three-dimensional swimming/diving, oxygen and depth, stationary cargo recovery, solid wreck contact, two scheduled wildlife actors and boat extraction. Native keyboard and multi-touch success, physical failure, isolated records and all four text languages are publicly verified. It is an original fictional arcade field with approximate models, not real ocean geography or the full native-engine implementation. [Actual release evidence and limits](SALVAGE_TRIAL.md). At that release, five standalone games were live; this does not complete the 40-entry inventory or the owner’s broader 50+ target.

## Sixth published game: Behulah signal tower

The Lua19 single-player variant has a distinct tower/tool/broadcast/escape lifecycle with licensed visible characters, actual cabinet/mast collision, local synthesized radio, pursuing patrol, isolated validated records and four written languages. All 16 exact-head CI jobs and actual public normal-CA byte/native keyboard and CDP multi-touch acceptance passed. At that release, six standalone games were live; the wider 40-entry inventory and owner’s 50+ target remain unfinished. It is not a connected-client radio service or real transmitter. [Scope and proof](SIGNAL_TOWER.md).

## Seventh published game: Behulah cooperative relay

The Lua13-inspired local variant switches control and camera between Isaac and Hephzibah. One holds a physical gate while the other retrieves a case; both must escape a guard with occluded sight. Visible licensed characters, hand attachment, real body collision, keyboard/CDP multi-touch success, capture/retry, isolated saves and four written languages are publicly verified. It replaces source suppressive fire with original gate assistance and does not implement multiplayer. [Actual release evidence and limits](COOPERATIVE_RELAY.md). Seven standalone games are live under Trading; the full source collection and world remain unfinished.

## Adigun · Quay Vault

The eighth [Scenario Library](../web/scenarios.html) entry adds an independent solo bank escape at a fictional port. Enter the gold ring, stand still and hold E for three seconds. Collect both cases with E, then use either side pier. On the water, accelerate with ↑, steer with ← → and brake with ↓ at the gold buoys. Stop in a green ring and press E. The run ends on capture, collision or timeout. Records are separate from city saves.

This JS-01 adaptation includes a bank interior, interrupted vault hold, two cases, a pursuing guard, two boat routes, a patrol and a safehouse delivery. Networked crew roles, the wider city, five-star dispatch and account payouts remain outside this version.

Local Chrome passed full keyboard and simulated phone playthroughs on opposite routes. Checks covered guard capture and replay, four translated setups, cancellation, pause, reload and independent records. The simulation tests additionally cover water capture, island impact, missed landing and timeout. [Phone start](previews/quay-phone-start.png) · [Vault](previews/quay-desktop-vault.png) · [Channel](previews/quay-phone-channel.png) · [Delivery](previews/quay-phone-won.png)

## Adigun · Harbour Pulse

The ninth Scenario Library game adapts Lua 20 as a solo hydraulic rhythm challenge. Use D, F, J and K or the four touch pads to lift individual suspension corners on the beat. Three charts run at 60, 88 and 115 BPM. Personal scores and wins stay separate from the city wallet. This is a fictional dockside meet with original rhythm audio and no multiplayer synchronization.

Local Chrome checks launched the game from the library, completed all eight opening beats via keyboard and simulated touch, and tested failure, pause, replay and record recovery.

## Adigun · Sky Freight

The tenth independent game adapts Lua 15 as a solo aerial delivery. Enter through the Scenario Library or freight.html. Use ↓ or S to walk to the truck, E to board, E to open the cargo ramp, then E when the release cue turns gold. Deploy with E as soon as the truck clears the ramp. Arrow keys or WASD steer the canopy. Keep the amber dot centred on the landing circle. Hold Space or ■ below eight metres to flare. Drive between the containers to the hangar and brake inside the pad for one second.

Three levels vary horizontal wind and mission time. The truck inherits aircraft velocity at ramp exit. A fixed substep integrates gravity, drag, wind and limited flare. The fictional airfield uses an original vehicle, plane, ramp and canopy with the project's licensed animated driver. The plane follows a controlled approach. The player controls cargo deployment and recovery, not the aircraft. Audio consists of action cues. Best scores live in adigun.sky-freight.v1, separate from city saves.

Run node --test tests/freight-game.test.js for physics, losses and persistence. After building, run node tests/freight-browser.mjs for the library, keyboard, simulated touch, missed drop, delivery, pause and reload. Run node tests/freight-wind-browser.mjs for keyboard flights in crosswind and strong wind. Set FREIGHT_ORIGIN for deployed checks. The source inventory records the supplied systems. The release manifest identifies playable adaptations.

## Adigun · Breakwater Watch

The eleventh game adapts Lua 17 as a single-player defense of one owned waterfront loft. The property is included with the game. There is no property marketplace or multiplayer session. Each difficulty has three waves. The last difficulty requires collecting supplies from the southwest locker. Keep both the player and console intact. The game ends if either reaches zero health. A new run resets each wave, opponent, projectile, supply and inventory counter. The separate adigun.breakwater-watch.v1 record holds the property ID, language, difficulty and best scores only.

Use WASD, arrows or the touch stick to move. Hold Space or the fire button to engage visible rivals, or press and drag on the scene to aim. Press R or ↻ to reload and H or ✚ to heal. Solid furniture and walls block movement and shots. The camera follows the player horizontally on narrow screens. The cyan shield marks the console, amber rounds mark the locker, and red edge indicators count opponents beyond the portrait view.

The waterfront and interior are fictional. The game uses the existing licensed character rigs with new animation adjustments and original action sounds. It has no voice recordings. The main city campaign does not gain these combat mechanics.

Run node --test tests/watch-game.test.js for simulation coverage. Run node tests/watch-browser.mjs for the library launch, four languages, keyboard and simulated touch, loss, pause, replay and record isolation. Run node tests/watch-advanced-browser.mjs for the two higher levels using keyboard inputs. Set WATCH_ORIGIN to check the public site.
