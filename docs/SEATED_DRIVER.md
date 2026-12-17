# Seated driver increment

Candidate work, not yet published. The shared sourced-city renderer now keeps Isaac's existing licensed skinned character visible while driving, with a two-segment seated limb pose. On leaving the vehicle, the same character returns to the authored idle/walk/jog animations and normal scale. No additional character downloads are needed.

The original car gains transparent cabin glazing, two front seats, structural posts, a dashboard and a steering wheel. Its collision envelope, handling, save schema, cash and mission rules are unchanged. This is a stylised original vehicle interior, not a licensed real-car replica or photoreal cabin. Passengers, wheel/steering animation, cockpit camera and driver changes remain pending.

The default chase view remains unchanged. A development-only close-up of the actual car/character modules is used to inspect seating; this is not evidence of a player-selectable showroom or camera. Native browser acceptance must separately verify entering/leaving, animation restoration, preserved progression and phone controls. All six city pilots share the renderer; training-city presentation remains separate.

Validation so far: static build and existing 138 source tests pass. The native phone-size five-city regression passes seated pose → keyboard exit → standing animation → keyboard return → seated pose → touch exit, with unchanged cash and clear foot placements. It uses explicitly declared source-geometry imports, not a fully driven mission. Desktop walking/conversation checks passed; the first combined character run timed out at the fresh phone landing selector under concurrent browser work. An isolated phone landing check passes and the full character run is being repeated alone. No production release is claimed here.

[Development module close-up](previews/driver-module-closeup.png) uses the real shared car/character modules in a separate close-up scene; it is not the native chase camera.
