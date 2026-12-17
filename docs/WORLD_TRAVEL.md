# Connected published regions

The pause menu in Hamburg, Berlin, Frankfurt, Lübeck, Bremen and Hannover has **Connected regions**. Select one of the other published pilot regions to transfer. This is free fast travel through a new page, not continuous intercity driving or streaming. Unimplemented regions are not offered.

## Player and city progression

The departing player's cash, selected car, owned cars, engine tuning, health, vehicle condition, armor and language preferences carry to the destination. Arrival puts the player and selected car at the mapped city entrance with zero speed. Travel does not repair, heal or pay rewards. Existing city-specific chapter/Harbor/discovery/property progress or courier completion remains in that city's slot. Berlin and Frankfurt now serialize the six supported vehicle selections and shared player fields; earlier car-0 saves still restore.

The first connection adopts the player/balance from the region being left. Separate legacy cash balances and vehicles in other regions are not added together; this avoids multiplying the initial allowance. The travel dialog explains this before selection. Legacy city mission progress is retained. Export any standalone save you want to keep before connecting. First connection is blocked while any legacy city has an active saved objective, allowing the player to resume/finish or cancel it first through its existing entry.

Active jobs, chapter objectives, GPS routes, pursuit, disabled player/vehicle, movement, training mode, current/unknown destinations, invalid profiles and unresolved destination jobs block transfer without changing the journey. Each city's existing Recover command can cancel an objective; its normal repair/recovery behavior is unchanged.

## Save consistency

Once connected, `hb-adigungta2027-world-v1` is authoritative: one JSON record contains the current region, a transfer epoch, arrival marker, shared player and all city snapshots. A single storage write changes regions, so city progress and player state cannot be half-written to different authoritative keys. Standalone keys remain compatibility mirrors; failure to update a mirror does not invalidate the successful world write.

Web Locks serialize connected saves, imports and transfers across tabs. Epoch checks run inside the lock. The most recently entered connected game tab claims a fresh epoch, even in the same city. A stale page cannot overwrite that owner or redirect its journey; reload resumes the current region. Direct city links resume the connected current city rather than forking its finances. The main branded landing remains available. Training uses a separate local key after connection and cannot contribute money to the journey.

An interrupted arrival is replayable without a second charge or reward. The arrival marker clears only when the destination state and shared player are saved together. Malformed connected data stops loading instead of silently replacing progress. Unsupported/insecure browsers without Web Locks can still play standalone city saves, but cannot create or modify a connected journey.

**World saves** on the main landing and **Connected save files** in travel menus export/import the whole journey, including all city slots. Import validates the envelope/profile and assigns a fresh epoch before resuming the recorded current region; each city's existing validator checks its snapshot when loaded. Invalid imports leave the old journey intact. The landing tools also permit restoring a valid exported journey if connected data is corrupt. City export/import remains scoped to the current city's save. Explicit save confirmation appears only after successful persistence; abrupt closing can retain the previous completed autosave rather than the newest frame. No account, server wallet, cloud save, multiplayer synchronization or purchased service is added.

## Verification

The initial four pure tests verify shared player/damage and city progression, repeatable arrivals, stale-tab rejection, all travel guards, invalid profiles and storage failure without overwriting the authoritative record. The original browser suite uses real navigation across its first three maps, an owned/tuned vehicle, damage, existing chapter/courier progress, reload, active-mission locks and a complete exported/imported journey. A further pure test validates older three-city saves entering Lübeck without losing their older slots or shared profile. The Lübeck browser suite additionally checks guarded actual Lübeck–Hamburg round trips, reload and four-language controls. All current browser groups remain required; release receipts record the exact tested counts and scope. Captures/receipts under `docs/previews/world-*` describe only completed checks.

Hamburg, Berlin, Frankfurt, Lübeck, Bremen and Hannover remain bounded source extracts with approximate models. Connected progression does not complete their cities/states, Germany or the global objective. Physical character customization, seamless streaming, native builds and broader regional content remain unfinished.

## Fourth destination: Lübeck

Lübeck Altstadt adds a bounded Schleswig-Holstein pilot and independent courier slot using the same schema version. Existing valid saves without a Lübeck slot remain valid; the destination creates it on first arrival. No stored balances are combined or reset. Native-language connected-travel descriptions and messages now support German, Yorùbá and Nigerian Pidgin as well as English, without hardcoded three-city counts. [Lübeck scope](LUBECK_PILOT.md).


## Fifth destination: Bremen

Bremen Altstadt uses the same validated world schema and adds its own lighting-inspection slot. Older valid four-city journeys remain readable; no existing slot is discarded and balances are not summed. The active inspection job blocks transfers. The published pilot passed an actual public Bremen → Hamburg → Bremen round trip retaining the first-completion record and $3,100 balance, together with all fifteen browser suites and 96 pure tests. See [Bremen release evidence](BREMEN_PILOT.md). This adds a bounded pilot, not completed city/state or seamless intercity coverage.


## Sixth destination: Hannover

Hannover Mitte adds its own validated toolkit-return slot. Older valid five-city saves remain readable, with earlier slots and shared profile preserved. Actual public Hannover → Hamburg → Hannover retained completion and $3,300 cash; an active job blocked transfer and a stale tab could not overwrite the authoritative record. [Pilot scope and exact release proof](HANNOVER_PILOT.md). This is free page-based travel among six bounded pilots, not continuous intercity driving or a server wallet.
