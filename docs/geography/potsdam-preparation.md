# Potsdam Innenstadt — three gates

The Brandenburg pilot uses the following bounded Potsdam extract. The district covers 13.037–13.069° E, 52.393–52.411° N, with east/south game metres relative to the configured origin. See the [config](potsdam-config.json), [source URLs, download times, tile hashes and derived hash](potsdam-source.json) and [input-driven checks](potsdam-driving.json).

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The four local XML extracts are excluded from publication. Player-facing maps require visible attribution. The original source includes road names and gate footprints. The generic importer estimates each gate's height at 13 m. Accurate arch openings, roof shapes, surface details and modern facade materials need further sourced work. The retained road network is a game graph with incomplete restrictions.

## Public landmarks and mission proposal

| Checkpoint | Gate footprint | Nearby road access | Pedestrian point source |
| --- | --- | --- | --- |
| brandenburg | [Brandenburger Tor](https://www.openstreetmap.org/way/50637691) | [Schopenhauerstraße](https://www.openstreetmap.org/way/52824389) | [Brandenburger Straße](https://www.openstreetmap.org/way/1410049228) |
| hunter | [Jägertor](https://www.openstreetmap.org/way/28400919) | [Hegelallee](https://www.openstreetmap.org/way/350169731) | [Pedestrian path](https://www.openstreetmap.org/way/671021509) |
| nauen | [Nauener Tor](https://www.openstreetmap.org/way/28400920) | [Hegelallee](https://www.openstreetmap.org/way/223164760) | [Friedrich-Ebert-Straße](https://www.openstreetmap.org/way/28428568) |

A fictional lighting crew calibrates three independent festival beacons. Start at Brandenburger Tor, drive to Jägertor and Nauener Tor, then return to the start for the last calibration. At each pedestrian location, match a distinct pulse pattern using tempo and phase controls before the clock runs out. The game uses numerical controls and separates the equipment from the real monuments. No real-world event, installation or commercial use is implied.

The game road nodes are 10, 15 and 7 m from their nearest retained gate vertices respectively. The Nauen road segment has foot=no. Its separate pedestrian area has foot=designated. Do not treat road nodes as real parking places or advise walking along the road. Independent path sampling checks only modeled static collision. Actual parking, access, pedestrian safety and traffic controls are outside this source test.

## Reproduction

Run from the repository root with Python 3 and Node.js. Use a fresh tile directory. The source server can change its data between runs.

~~~sh
python scripts/fetch-region.py --config docs/geography/potsdam-config.json --output test-results/potsdam
python scripts/import-potsdam.py test-results/potsdam
node scripts/check-potsdam-source.mjs
~~~

The three measured legs were 623, 368 and 991 m. The existing source harness drove all legs with simulated inputs against static map obstacles, stopped, exited within 9 m and reentered with vehicle condition 100. The checks include SHA-256, attribution, counts, named graph nodes, way IDs, pedestrian vertices and sampled collision clearance. Dynamic traffic, controls, dialogue, persistence, the proposed mission, quality and publication remain separate requirements. After promotion the checker accepts the target map path as its argument.
