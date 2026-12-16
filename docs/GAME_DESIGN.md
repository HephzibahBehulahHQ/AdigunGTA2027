# Per-game design and evidence record · AdigunGTA2027

## Identity and playable rules

- Stable ID: `adigungta2027`; title: AdigunGTA2027 — Behulah City.
- Owner: Hephzibah Behulah; original cross-division Adigun Games product.
- Genre: original 3D city-driving / contract sandbox. Platform delivered: browser/WebGL. Native Unity/console releases: not built or certified.
- Objective: explore the city, accept contracts, follow ordered road beacons and earn money for cars, engine upgrades and safehouse recovery.
- Decisions: route/steering speed, braking and corner entry, vehicle choice, repairs versus upgrades, pursuit evasion and contract risk.
- Success: visit every gate in order within the deadline; races must beat three opponents; getaway/reserve contracts also require evading police. Failure: expired deadline, rival finish, zero player health or disabled vehicle. Retry and free roam are real result-screen actions.
- Content: six original cars; four base routes; four contract mechanics; 10,000 distinct seeded objective/route configurations. The generator is structurally validated, not 10,000 authored stories or manual playtests. Difficulty increases route length and affects deadlines/rivals. Professional-mastery balance qualification remains open.

## Studio and rendering

Landing view and studio are distinct layers. Actual Three.js WebGLRenderer, perspective camera, meshes/instanced geometry and lighting. The original training city has 136 buildings, 32 traffic cars, 32 pedestrians, seven roads per axis, two parks and a waterfront. The Hamburg chapter uses 3,458 sourced building footprints, 8,782 mapped road segments, four named contacts and 24 traffic vehicles. A high city camera and chase camera are selectable. Full-viewport canvas and hidden document overflow; compact HUD; dialogs pause the simulation.

Actual 3840 × 2160 buffer asserted through `getDrawingBufferSize` and captured directly from the rendered canvas in `studio-4k.png`. Desktop/phone captures and browser receipts are in `docs/previews`. The headless browser uses SwiftShader software rendering; this proves dimensions and functionality, not gaming-GPU performance. Frame-time diagnostics are rolling samples, not a standardized benchmark.

First-playable target: under five seconds on a modern hardware-accelerated browser with a warm local HTTP connection. This target is not hardware/network qualified. Approximate built JavaScript: 630 kB raw / 172 kB gzip; exact values are available from `npm run build`. The landing scene itself uses 3D, so the renderer loads at entry. Offline installation/build still needs npm dependencies initially; compiled gameplay uses local assets and has no script CDN or paid provider.

## Input, accessibility and privacy

- Keyboard: WASD/arrows, Space, Shift, F, Tab, M, C, Q, Escape, F1, F5/F9. Named HTML controls and native keyboard-trapping dialogs, with focus restored to the canvas or previous landing control.
- Touch: real held-touch steering/acceleration and reachable menu buttons; portrait, landscape and 320px layout checks. Conservative panel/readout rectangle coverage must stay at or below 15%.
- Reduced motion: disables the landing camera orbit and CSS transitions. Gameplay motion remains essential to driving; high-view camera is selectable.
- Audio: opt-in WebAudio synthesis; no downloaded music recordings. Full hearing/screen-reader game equivalence and audited WCAG conformance remain pending. Canvas scene content is not a screen-reader equivalent simulation.
- Language: English only; no unimplemented language selector. Gamepad support is not claimed.
- Saves: browser-profile localStorage, schema v1, validated numbers/identifiers, malformed-storage recovery and JSON export/import. No account, telemetry upload, multiplayer, backend or cloud save. Clearing browser data removes local progress unless exported. Save data contains game state, not personal document files.

## Rights and references

See `REFERENCES.md` for exact corporate/GamesBank revisions and dependency rights. Official HB artwork is copied unmodified with owner authorization; original geometry, car names, signs and synthesized audio were created for this game. No commercial-game characters, maps, music, licensed vehicle models or commercial-game logos are included.

GamesBank's Universal Game Studio rules and corporate palette are adopted as product requirements. Its policy/design-system revision pointers are provenance from that reference, not a declaration that all of this product's long-term gates have passed. Full native/Unity and advanced scenario requirements are explicitly tracked in `REQUIREMENTS.md`.

## Acceptance

**Playable browser milestone; full specification remains In progress.** Current test commands, source revisions, evidence and publication state belong to `PROJECT_STATUS.md`. A successful image capture is not proof of all gameplay, balance, performance, accessibility or console requirements. Code on the preview branch is not a live deployment.

## Hamburg chapter extension

The next release adds a bounded real-map Hamburg district and five linked story objectives. See `HAMBURG_CHAPTER.md` for current gameplay, actual geography, speech assets, localization and accuracy limits. The original Behulah City implementation is retained as the Training city. Persistent global world requirements are in `WORLD_REQUIREMENTS.md`; wider geography is not implemented by relabeling this district.
