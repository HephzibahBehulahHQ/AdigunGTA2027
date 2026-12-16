# Vehicle fuel and charging

This is the original browser adaptation of supplied Lua scenario 10. It does not execute FiveM code or use GTA assets. All six cars retain independent percentage levels; Isaac Volt R uses electricity, the other five use fuel. Actual movement consumes energy, with a small additional fuel cost under throttle. Full-tank game ranges are approximately 20km for fuel and 30km for the EV before throttle overhead. These are balancing values, not real vehicle specifications. A parked EV does not discharge. At zero, acceleration and powered reverse stop; momentum coasts down and walking still works. Fuel does not replace existing vehicle-body damage or health.

## Play

Each city entrance has an original gold **ADIGUN ENERGY** ring and sign. This is a fictional game service point, not a claim about a real station. In Hamburg, Berlin, Frankfurt or training, open Escape → **Adigun Energy**. Stop within 18m of the city entrance in your car, without pursuit and with the car/player intact. The menu shows distance, current energy and any failed eligibility condition. Keyboard/mouse and touch use the same validated action. New service text is authored in English, German, Yorùbá and Nigerian Pidgin; the compact HUD identifies fuel or battery energy and remaining percent. The service panel includes its own text-language selector, independent of spoken language.

A purchase instantly adds up to **25 percentage points**, capped at 100. Fuel costs $3 per point; electricity costs $2 per point; fractional final fills round the total price up. Prices use the existing fictional dollar economy. There is no claim of real-time charging simulation. The exact top-up and price appear before purchase. Insufficient cash, wrong location, movement, being on foot, pursuit, disabled vehicle/player or a full tank reject without charging or refilling. Only the selected car changes. Menus pause simulation as elsewhere in the game.

Stranded players can use the existing Recover command: it cancels the active objective, returns to the city entrance, restores the existing health/body behavior and provides a free reserve **up to 20% for the selected car**. It does not reduce a higher level or fill other cars. Car selection, connected travel, repairs, tuning and safehouse rest do not refill energy. Newly purchased cars have their initial full level once; selecting an owned car retains its previous level.

## Persistence

An additive `energy` array stores six finite numbers between 0 and 100. Hamburg/training snapshots, both regional save formats, the shared connected-player profile and exported JSON retain it. Older saves without the field migrate to full levels once; subsequent saved fields are authoritative. Explicit null, bad length, holes, nonnumbers, negative/nonfinite/overfull entries fail validation. City snapshots clone the array. Connected save capture also clones it before awaiting the existing Web Lock, and travel/arrival does not supply energy. Existing stale-tab and single-record authority checks remain in force.

## Verification and limits

Five focused pure tests cover actual driving inputs/depletion, walking and empty forward/reverse, fuel/EV payment and per-car switching, rejected actions without mutation, capped fractional fills, reserve behavior, legacy migration and malformed values, both region save formats, and connected arrival. The focused browser suite starts with explicitly controlled valid local saves and exercises keyboard depletion/recovery, actual paid refills, remote denial, reload, German mobile touch charging, independent car levels and transfer through Berlin/Frankfurt. All previous gameplay, audio, mobile and connected-world suites remain required before publication. Captures/receipts under `docs/previews/energy-*` record completed checks only.

This increment provides one energy system, not the remaining race, witness, interior, combat, boat, aircraft or cooperative scenarios. There is no real station database, pump-hose/charging-cable animation, realistic battery thermal model or server economy. Source road/building approximation and the wider geographic limits remain unchanged.

Four-language correction: all energy-panel fields and story drafts have authored en/de/yo/pcm text. Berlin/Frankfurt briefing and action text also support all four, with separate EN/DE recording selection. Selecting Yoruba/Pidgin text preserves the actual available spoken selection; no Yoruba/Pidgin recording is fabricated or relabelled. Native-speaker review of the new authored translations remains valuable.
