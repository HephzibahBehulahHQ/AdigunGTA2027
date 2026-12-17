# Hannover Mitte — source preparation

This is a bounded **data foundation**, not a playable sixth destination or coverage of Lower Saxony. The live game remains five bounded city pilots and four standalone games. No Hannover button, mission, voice, shared save slot or public runtime map is added by this increment.

The four OpenStreetMap API extracts cover longitude 9.716–9.755, latitude 52.359–52.384. The source receipt records each tile's SHA-256, retrieval time, requested bounds and attribution. Derived data is in `preparation/hannover.json`, under ODbL 1.0, © OpenStreetMap contributors; see https://www.openstreetmap.org/copyright and https://opendatacommons.org/licenses/odbl/1-0/ . Source data changes over time; a new download is not expected to reproduce an older source hash.

Current import counts: 6,236 road segments, 5,811 graph nodes, 7,016 building footprints, 21 water polygons, 25 parks, 6,800 street-feature records, 8,537 walkway segments and 291 traffic controls. These are source records, not counts of distinct roads or exact completed models. Heights use source tags/levels where available and estimates otherwise; footprints do not establish exact facades or photorealism. Water relation handling and omitted covered passages follow the existing importer and retain its limits.

The public access anchors are on Am Hohen Ufer, Schiffgraben and Friederikenplatz. They are snapped connected road nodes, not promised building entrances: respective distances from the requested reference are 97.2m, 80.0m and 17.2m. At a multi-road junction the importer now reports the requested connected street, rather than whichever adjacent road happened to be first.

## Reproduction and checks

Use `regions/hannover.json` as the import configuration. Download the four API URLs in `hannover-source.json` to a temporary directory, retaining the recorded `.osm` filenames. Then run:

```sh
python scripts/import-region.py --config docs/geography/regions/hannover.json --tiles /tmp/adigun-hannover-osm --output docs/geography/preparation --provenance docs/geography
node scripts/check-hannover-source.mjs
npm test
```

The source checker actually drives the shared simulation with acceleration/steering/braking inputs against source building colliders. All three sequential legs and parked/on-foot exits passed with 100% vehicle condition. See `hannover-driving.json`. This harness has no dynamic NPC traffic, browser renderer or playable regional mission; it is not acceptance of an available destination. The same shared harness preserves the existing Bremen source check and its historical receipt wording.

Next gates are a distinct playable objective, EN/DE character briefings, four-language UI, guarded isolated/connected saves, actual keyboard and phone success/failure/recovery, imagery/asset provenance and public release verification. Until those pass, Hannover remains developer source preparation.
