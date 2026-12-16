# Hamburg district population and travel

This release extends the living population across the existing bounded Hamburg extract. It adds no new city or geographic coverage. The geometry/asset dataset is still loaded as a single local map; this is in-memory population management, not network map-tile streaming.

## Population behavior

The pool remains 36 civilian cars and 48 walkers. Safe pedestrian paths are prepared across the extract from source footways and approximate modeled pavements. Directed road candidates retain source one-way/speed/control metadata. The population anchor follows actual player movement in 240m steps. During continuous travel, only distant actors are reassigned: cars at least 650m away return outside the 350m rendering range, and walkers at least 520m away return outside their 230m range. Nearby actors keep their position and identity. Reassignment does not add fake walked/driven distance to movement statistics.

Explicit fast-travel/load arrivals may populate closer paths immediately, with a clear space around the player. The renderer reuses the same actor objects and moves the camera to the arrival rather than showing it sweep across the city. Street-name plates now cover named roads across the extract, with distance culling. Shapes, dimensions, sidewalks and traffic timing remain original approximations on sourced geography.

## Actual map controls

Press **M**, or Escape → City map. The map offers exactly the three imported Hamburg hubs: HafenCity, Jungfernstieg and Berliner Tor. Fast travel costs $100 and moves the player and selected vehicle to the source hub facing a legal outgoing source-road direction. It preserves health, vehicle damage, inventory, property, mission progression, discoveries and dialogue settings. Position and payment save immediately and survive Continue. No train ride or simulated physical road journey is claimed.

Travel is blocked during an active chapter/contract/Harbor lights job or landmark GPS route, pursuit, movement, a disabled player/vehicle, insufficient cash, or an unknown destination. The current district cannot charge the player again. The controls explain their state in the four core UI languages; English/German functionality is verified. No unavailable German/world destinations are listed.

## Acceptance

Unit checks cover actual source-hub placement and collision clearance, exact single charging, damage preservation, save/load, denial without mutation, bounded/reused actors at every arrival, off-screen continuous reassignment and distance accounting. An additional integration test drives a car more than 450m through actual Hamburg roads/building/water collisions and verifies that the population follows automatically while the original mission stays active. Browser checks use only public map controls to visit all three districts, observe actual actor movement, save/reload, preserve an active job, use German controls and travel by touch without document scrolling. Existing chapter, Harbor lights, landmark, voice, phone-HUD and 4K checks remain required before merging. Exact deployed-file/browser-response checks and actual screenshots are recorded after publication in PROJECT_STATUS.md.

Wider Hamburg and Germany/Europe/global work remain active and unfinished. New-region data, recognizable assets, streaming/travel and playable content must pass the owner requirements before new destinations become available.
