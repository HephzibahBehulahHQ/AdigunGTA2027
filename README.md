# AdigunGTA2027 · Behulah City

An original Hephzibah Behulah 3D city-driving browser game. **Playable first milestone; the full Unity/open-world specification is not complete.**

![Actual game landing screen](docs/previews/landing.png)

![Actual game studio](docs/previews/studio.png)

## Run the game

Use Node.js 22+ and a current browser with WebGL enabled.

```sh
npm ci
npm run dev -- --port 3000
```

Open http://localhost:3000. Choose **Enter the city** for a fresh game or **Continue saved game** for local progress. The landing page and the full-viewport studio are separate views. Gameplay has a compact HUD; help, settings and detailed information open in dialogs. No browser account or cloud service is required.

```sh
npm test
npm run build
npm run test:browser
npm run preview
```

Browser checks use `/usr/bin/chromium`; set `BROWSER_EXECUTABLE_PATH` if needed. The test runner starts its own preview server and captures the running game. The production static site is built into `dist/`; it can be served by any static host. Preserve the existing custom-domain CNAME when configuring deployment. The editable game lives in `web/`. `npm run stage:pages` copies a verified production build to the existing main/root Pages site. Root `index.html`, `assets/`, `brand/`, `licenses/`, and `release.json` are generated deployment files; edit `web/` and rebuild rather than editing those outputs.

## Playable now

- Actual Three.js/WebGL 3D city: 136 buildings, waterfront, parks, street markings, pedestrians and 32 moving traffic vehicles.
- Keyboard and touch driving, braking, reverse, boost and handbrake. Six original vehicles with different stats, purchases and three engine upgrades.
- On-foot movement, sprint and entry/exit of your parked car.
- Building/world-boundary collisions and vehicle damage; police pursuit along the street grid, contact damage, five wanted levels and heat decay.
- Four contract mechanics: ordered delivery, a race against three independent rival vehicles, route-plus-evasion getaway, and timed hold-plus-escape reserve run. Real rewards, deadlines, loss, retry and progression.
- 10,000 deterministic contract configurations with distinct objective/route sequences. Difficulty changes route length, deadlines and rivals. Automated structural validation does not establish that every contract is balanced or enjoyable.
- Garage repair/heat clearing, purchasable safehouse recovery, local save/load, validated JSON import/export and malformed-save recovery.
- Live minimap and city map, chase/high camera, time of day, rain, synthesized engine/radio audio and four sandbox codes.
- Adaptive/performance rendering and a real 3840 × 2160 buffer option. Actual test evidence and software-renderer limitations are recorded in [the evidence file](docs/previews/browser-evidence.json).

## Controls

| Action | Key |
| --- | --- |
| Drive / walk | WASD or arrow keys |
| Handbrake | Space |
| Boost / sprint | Shift |
| Stop then enter/exit car | F |
| Contract board | Tab |
| City map | M |
| Switch camera | C |
| Synthesized radio station | Q |
| Pause / close dialog | Escape |
| Controls | F1 |
| Save / load local progress | F5 / F9 |

Enable audio with the music button. Touch controls appear on touch devices. Missions pause in menus and when the page loses focus. Local saves are browser-profile data; export a save to move it to another browser or device. There is no authentication or cloud-save integration.

## Source requirements and scope

All six uploaded specifications are preserved in [docs/source-specifications](docs/source-specifications). Five describe a Unity 6 C# game; the pasted text describes a separate 2D racer. [The approach](docs/APPROACH.md) explains why this preview follows the GamesBank 3D requirement. [The requirements matrix](docs/REQUIREMENTS.md) distinguishes working browser mechanics from unfinished Unity, combat, scenario and native-platform work. Modules 4–8 were not supplied.

This original game uses its own city, characters, car names, geometry and audio. No Rockstar/Take-Two maps, logos, characters, vehicle models or commercial-game assets are included; this is not an official Grand Theft Auto release.

## Branding and assets

Official unmodified HB SVG from the supplied corporate repository; corporate navy `#0B1220`, royal blue `#2563EB`, gold `#D4AF37`, ivory `#F8FAFC`, with division cyan/violet accents. [Reference revisions and rights](docs/REFERENCES.md). All code and game work stay in this repository; reference repositories are unchanged.

Current acceptance and verification are recorded in [PROJECT_STATUS.md](PROJECT_STATUS.md). Preview captures show the actual browser build; they are not generated concept art. Full AAA realism, combat, expanded scenarios, multiplayer, Unity native builds and console certification are not delivered by this milestone.
