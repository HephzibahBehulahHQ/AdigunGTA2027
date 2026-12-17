# Bremen Altstadt — geographic source preparation

This increment adds bounded source data and physical route-feasibility evidence. It does **not** add a playable destination, a mission, a landing button or a connected-travel entry. Existing four city pilots and three standalone games remain the playable release scope. Bremen's mission, EN/DE interactions/recordings, visual review, saved progression, travel integration and browser/public acceptance are still required.

## Source and bounds

The existing OSM importer processes four public API tiles covering longitude 8.792–8.828, latitude 53.066–53.088. Config: `docs/geography/regions/bremen.json`; provenance: `docs/geography/bremen-source.json`; output: `public/maps/bremen.json`. The original four XML tile SHA256 hashes were checked against the preparation records before import. Fetch/import scripts retain exact source bounds, attribution, tile hashes, output counts, source time and projection. Re-fetching a live OSM API may return a newer source revision; the recorded hashes identify this snapshot, not an immutable live API response.

The extract contains 5,982 road segments, 5,471 graph nodes, 7,316 building footprints, 11 water polygons, 11 parks, 4,709 street-feature records, 5,902 walkway segments and 178 traffic-control records. These are dataset counts, not a claim that every feature is rendered or interactive. Unknown heights use the existing 13m default and 160m cap. No exact facade, monument scan, whole-city or whole-state coverage is claimed. Data remains ODbL 1.0, © OpenStreetMap contributors.

## Physical access points

| ID | Actual incident source road | Offset from requested reference |
| --- | --- | --- |
| wall | Am Wall | 29.7m |
| ostertor | Ostertorsteinweg | 8.2m |
| tiefer | Altenwall | 130.8m |

The internal `tiefer` ID preserves the initial requested-reference association. Its displayed data label is **Altenwall / Weser road access**, because the selected drivable graph node lies on Altenwall. It is not an exact Tiefer entrance marker. Hubs are public road points, not private residential addresses or claims of a real business's participation.

## Verification

`node scripts/check-bremen-source.mjs` drives the existing player simulation through actual imported building/water collision geometry using throttle, steering, braking and vehicle exit. It does not teleport the player to goals. The three legs passed in 2,706, 1,909 and 2,197 frames respectively, with final walking distances 8.12m, 4.76m and 4.86m; all exits were outside collision geometry and vehicle condition remained 100%. This proves route feasibility, not a complete mission or browser release.

`tests/bremen-source.test.js` checks source counts, attribution, named incident roads, source/hub consistency and the complete driving round trip. `docs/geography/bremen-driving.json` records timestamp, output-map hash and actual observations. The importer can be rerun with:

```sh
python scripts/fetch-region.py --config docs/geography/regions/bremen.json --output /tmp/bremen-osm
python scripts/import-region.py --config docs/geography/regions/bremen.json --tiles /tmp/bremen-osm --output public/maps --provenance docs/geography
node scripts/check-bremen-source.mjs
```

This is the next source foundation for the Germany/world goal. It does not complete Bremen, all sixteen German states, Europe or global coverage.

## Publication receipt

PR #25 merged as `ab0d28c555c821185cd5358bc14c893d16dcaed8`. The exact tested head `7a96578817221d48e6c6fb1716dd9016a142d483` matches the merged tree; compiled source is `2df6dbac7e17ac1eade6f3ac1b901517dcc25ea5`. CI `49945912571` passed all 89 pure tests and all fourteen existing browser suites. Pages `49947553982` succeeded.

`node scripts/verify-bremen-source-release.mjs` then matched 107 actual public HTTPS game/data files plus the release marker to the staged bytes, verified Bremen attribution and confirmed that Bremen remains absent from the available-region registry. Results are in `docs/geography/bremen-live-files.json`. This publishes the source foundation, not a Bremen game or another completed state.
