# Hannover Mitte — unpublished playable-pilot implementation

This feature branch builds on the verified ODbL Hannover source foundation. It is not a sixth published destination yet. Current production remains five bounded city pilots and five standalone games.

The new **Leine toolkit return** core has three source-grounded legs: collect the crew case near Schiffgraben, hand it over near Friederikenplatz, then report back at Am Hohen Ufer. Each contact is selected on an actual public walkway near its road anchor, outside building/water geometry and driving lanes, with a clear on-foot approach. The road and foot points remain separate. The player must park, leave the vehicle, walk within three metres and hold the interaction for two stationary seconds. Cargo ownership changes only at pickup/delivery. A fifteen-minute deadline, actual failure, recovery and a first-only 1,800 reward are implemented; replay retains history and pays zero. The job and contacts are fictional, not employment for a real public institution.

Five focused core tests currently pass, including the complete input-driven two-round journey, physical on-foot approaches, interrupted holds, cargo/history validation, deadline failure/recovery and four authored written briefings. These are simulation checks against source building colliders, not public/browser acceptance.

Still required: the 3D toolbox/contact presentation, four-language studio, EN/DE synthetic recordings, guarded sixth-region travel and legacy-save checks, actual desktop/phone playback and success/failure, provenance/captures, CI and public release verification. Source street/building geometry does not mean exact facades, all Hannover or completed Lower Saxony.

## Unpublished presentation assets

The feature branch now includes authored EN/DE/YO/PCM semantic UI dictionaries, original fictional crew/toolbox meshes, and two offline stock-synthetic EN/DE briefing recordings. Exact scripts, model licences and recording hashes are in `public/voices/hannover-credits.json`. These are candidate assets; they have not passed in-browser playback or listening acceptance and are not live. No owner recording was used. Toolbox presentation follows pickup/carriage/delivery/failure state, and its owned geometry/materials have a disposal regression check. This does not yet constitute a playable Hannover browser release. The regional controller, public controls, travel/save integration and full native/public acceptance remain required before exposing Hannover as a destination.
