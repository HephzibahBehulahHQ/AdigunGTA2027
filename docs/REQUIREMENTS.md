# Supplied requirements → implementation

The attachments are source requirements/reference code. Their installation commands, production-ready labels and code comments do not establish that they compile or work. No attachment instruction overrides the user's request or grants access to unrelated repositories/services.

| Source | Requirement | Browser milestone |
| --- | --- | --- |
| README.md / README1.md | Third-person/on-foot camera and movement | Working high/chase view; walking/sprint; orbit, jump and camera wall avoidance still pending |
| README.md | WheelCollider driving and carjacking | Working browser arcade physics, handling/damage, six cars, parked-car entry/exit; Unity WheelColliders and hijacking arbitrary traffic pending |
| README.md / README1.md | Police dispatch, five stars and wanted decay | Working grid-routed police, contact damage and heat decay; firearms/NavMesh not implemented |
| README.md | Weapons, inventory, armor and shooting | Breakwater Watch has independent ammunition, healing, reloading, incoming fire and armored opponents. City armor remains a recovery stat. |
| README.md / README1.md | Timed mission, HUD and minimap | Working ordered contracts, deadlines, real rewards/failure/retry and live maps |
| README2.md | Save/load and expansion HUD | Working validated browser save/load and JSON import/export; not a Unity persistentDataPath save |
| README2.md | Day/night/weather and procedural vehicle radio | Working time/light changes, rain, synthesized engine/radio; full environmental realism pending |
| README2.md | Civilians and traffic AI | Moving sidewalk civilians and traffic; panic, injury, arbitrary carjacking and obstacle-aware traffic pending |
| README2.md | Garage repair/paint, cash, safe recovery | Working car selection, repairs, heat clearing and engine tuning; free-form paint and spatial shop triggers pending |
| README2.md | Turf wars, income, armored van, bounty and random event director | Not implemented |
| README3.md | Bank hold, checkpoint escape and police | Working abstract hold/route/evade contract; actual bank interior, drill, security combat and localized start trigger pending |
| README3.md | Contraband four-gate run | Ordered route mechanic works; distinct contraband scenario and narrative pending |
| README3.md | VIP escort, fight club, helicopter/roadblocks, stunt ramps | Not implemented |
| README3.md | Purchasable $10,000 safehouse, recovery and saving | Working via city-services menu; physical penthouse/interior trigger pending |
| README9.md | Pause/settings/F1 guide | Working browser dialogs and keyboard controls |
| README9.md | HESOYAM / AEZAKMI / TURBO / CHAOS | Working single-player sandbox codes; save is marked modified |
| README9.md | FULLCLIP and gunship finale | Pending combat/boss system; not exposed as working features |
| Racing reference | Six cars, tuning, handling and AI rivals | Working six-car garage, handling, three tune levels and independent rivals |
| Racing reference | Four tracks and eight career events | Four base road routes and generated contracts; separate closed tracks, laps, championship/8-event career and per-track best laps pending |
| Racing reference | Sound, controls and save | Working browser synth audio, keyboard/touch and validated save |
| GamesBank | Actual 3D, full viewport, compact studio, touch | Implemented; rendering and responsive evidence recorded after browser verification |
| GamesBank | Actual 4K | Actual buffer tested; gaming-hardware performance, universal device support and production qualification remain unverified |
| GamesBank | 10,000 meaningful levels | 10,000 distinct road objective/route configurations structurally tested. Four mechanics; difficulty tiers. Balance, full completion trials and professional mastery qualification remain pending |
| GamesBank | Asset rights/accessibility/localization/native consoles | Original game assets and retained software licenses; named controls/focus/reduced-motion/touch. Full accessibility audit, non-English localization and native consoles remain pending |

## Next bounded increments

1. Qualify driving/racing handling on real desktop/mobile hardware and add traffic avoidance/collisions.
2. Quay Vault supplies the solo spatial bank approach, hold, pursuit and safehouse handoff. Keyboard and simulated touch playthroughs are covered by tests/quay-browser.mjs. Networked crew systems remain pending.
3. Implement an original combat/inventory system and one contained enemy scenario before expanding turf, VIP, fight-club and gunship missions.
4. Add track/lap validation and the eight-event racing career.
5. Reassess native Unity scope after the browser mechanics and acceptance criteria are approved. Do not copy uncompiled attachment scripts into a supposedly released native project.
