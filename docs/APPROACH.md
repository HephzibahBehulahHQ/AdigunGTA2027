# Playable city approach

The supplied README, README1/2/3/9 describe a Unity 6 third-person crime/driving sandbox. The separate pasted file describes a different 2D Gran Turismo-style racer. GamesBank requires actual 3D and its Universal Game Studio layout. This milestone therefore uses Three.js/WebGL for a directly reviewable browser city, with original vehicles, city geometry and synthesized audio. It incorporates driving/racing mechanics without copying either commercial game's assets, map, characters or branding.

Architecture: pure deterministic simulation and contract generation in web/src/simulation.js; original procedural 3D scene in web/src/world.js; browser/input/audio/HUD integration in web/src/main.js. Unit tests cover physics, collisions, ordered checkpoints, rewards, progression and save validation. Browser checks cover real controls, completion/failure, pause, persistence, screen sizes and an actual 3840 × 2160 drawing buffer. Public preview images must be captures of the running game.

This is a finite playable first milestone, not a claim of AAA production quality. Unity native builds, weapons/combat, helicopter boss, all seven advanced scenarios and platform certification require separate implementation/qualification. The original source documents are preserved unmodified in docs/source-specifications; their claims of production-readiness have not been independently established. Modules 4–8 were not supplied.

## Landing page and studio boundary

The landing page presents the unmodified corporate mark, an actual live city view, game identity, Enter City, Continue (only for valid saved progress), and an on-demand guide. It does not expose a dashboard as the play experience.

Enter City hides the landing layer and reveals the full-viewport studio. The world is the primary surface. Four small live readouts, map/speed, three utility icons, and two actions stay compact. Touch steering/throttle adapt to portrait and landscape. Dialogs pause the simulation, trap focus through the native dialog element, and close with Escape. Tests measure conservative HUD rectangle coverage and require at most 15% for each tested touch viewport. Performance mode and reduced-motion behavior are explicit; reduced motion disables the landing camera orbit.

## Native source integration caution

README1 repeats class names from README.md but with a smaller/different API. The expansions reference the full base classes, and the uploaded set skips modules 4–8. Blindly extracting every C# fence into one Unity project would therefore risk duplicate class/type errors or incompatible dependencies. This preview uses newly written, executable browser modules rather than claiming those reference listings are a compiled native game.
