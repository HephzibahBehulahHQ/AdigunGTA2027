# Berlin navigation increment

The owner could not identify streets or navigate from Ada’s briefing. This candidate adds a local sourced city map, visible player heading/position, named public destination/source street and the running mission checkpoint route. The pickup reference is Friedrichstraße; its actual mapped handoff node is on adjacent Unter den Linden, which is now shown explicitly. It does not move the saved handoff or change mission progression.

A small map button opens a paused readable map. Zoom, pan and fit operate on the map only. Free roaming allows selection among the three actual mission hubs, using the existing road graph; an active job locks the destination to the current handoff. Closing restores native driving. Written controls support English, German, Yorùbá and Nigerian Pidgin. Current-street HUD text is enlarged. No additional map provider, key, remote asset, backend, purchase or cross-product dependency is introduced.

The road graph is the existing game graph; this increment does not establish a complete one-way/turn-restriction or traffic-law navigation system. Source labels are not evidence of exact building facades, shops, house numbers, interiors, passengers, visible seated drivers or police interactions. Those remain owner requirements. Route lines and map actions never award money, complete a mission or replace native driving. A route selection is transient and does not rewrite a save.

Validation status: production build passes. Initial four-language phone map/pause/resume test passed; expanded zoom/free-destination cases are running. No production deployment has occurred. Native UI evidence will be recorded after the expanded gate passes.
