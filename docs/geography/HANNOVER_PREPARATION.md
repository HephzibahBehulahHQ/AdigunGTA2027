# Hannover Mitte — source preparation

**Current promotion:** this page records the historical data-only foundation. The geometry is now part of the published sixth bounded pilot; see [native scope and public release evidence](../HANNOVER_PILOT.md). This does not turn the original foundation checks into gameplay acceptance.

This is a bounded **data foundation**, not a playable sixth destination or coverage of Lower Saxony. At this foundation release, the live game had five bounded city pilots and four standalone games. No Hannover button, mission, voice, shared save slot or public runtime map is added by this increment.

The four OpenStreetMap API extracts cover longitude 9.716–9.755, latitude 52.359–52.384. The source receipt records each tile's SHA-256, retrieval time, requested bounds and attribution. Derived data was prepared as `preparation/hannover.json` and is now promoted without geometry changes to `public/maps/hannover.json` in the published bounded pilot, under ODbL 1.0, © OpenStreetMap contributors; see https://www.openstreetmap.org/copyright and https://opendatacommons.org/licenses/odbl/1-0/ . Source data changes over time; a new download is not expected to reproduce an older source hash.

Current import counts: 6,236 road segments, 5,811 graph nodes, 7,016 building footprints, 21 water polygons, 25 parks, 6,800 street-feature records, 8,537 walkway segments and 291 traffic controls. These are source records, not counts of distinct roads or exact completed models. Height provenance is explicit: 3,119 footprints have height tags, 2,414 use levels × 3.2m and 1,483 use the default estimate. Heights use source tags/levels where available and estimates otherwise; footprints do not establish exact facades or photorealism. Water relation handling and omitted covered passages follow the existing importer and retain its limits.

The public access anchors are on Am Hohen Ufer, Schiffgraben and Friederikenplatz. They are snapped connected road nodes, not promised building entrances: respective distances from the requested reference are 97.2m, 80.0m and 17.2m. At a multi-road junction the importer now reports the requested connected street, rather than whichever adjacent road happened to be first.

## Reproduction and checks

Use `regions/hannover.json` as the import configuration. Download the four API URLs in `hannover-source.json` to a temporary directory, retaining the recorded `.osm` filenames. The 2×2 request grid uses longitude edges `[9.716, 9.7355, 9.755]` and latitude edges `[52.359, 52.3715, 52.384]`; filename `hannover-i-j.osm` identifies each zero-based longitude/latitude cell. The importer regenerates the source receipt, so retain the request-grid description here when refreshing the dataset. Then run:

```sh
python scripts/import-region.py --config docs/geography/regions/hannover.json --tiles /tmp/adigun-hannover-osm --output docs/geography/preparation --provenance docs/geography
node scripts/check-hannover-source.mjs
npm test
```

The source checker actually drives the shared simulation with acceleration/steering/braking inputs against source building colliders. All three sequential legs and parked/on-foot exits passed with 100% vehicle condition. See `hannover-driving.json`. This harness has no dynamic NPC traffic, browser renderer or playable regional mission; it is not acceptance of an available destination. The same shared harness preserves the existing Bremen source check and its historical receipt wording.

Next gates are a distinct playable objective, EN/DE character briefings, four-language UI, guarded isolated/connected saves, actual keyboard and phone success/failure/recovery, imagery/asset provenance and public release verification. The later pilot’s release receipt records which native checks passed, including phone controls/pickup rather than a whole phone-driven mission; broader realism and voice requirements remain incomplete.

## Source visualization

![Actual bounded source footprint/road visualization, not a game screenshot](hannover-source-preview.png)

This developer visualization draws the imported source polygons, drivable graph and three selected access nodes. It does not show a released 3D city, reconstructed facades or new gameplay.

## Merged foundation evidence

PR #28 merged as `7da4a88e289eeb122d5f52c81315c340a6be5541`, with the same tree as tested head `fed1c12b17a7e36fee965e45b8c1cb54eeb21f01`. CI `49974471094` passed all 104 pure tests and all 16 browser suites. Pages `49975400579` succeeded. An actual HTTPS check matched all 116 existing public game files and the release marker without fixtures or disabled certificate validation. See `hannover-foundation-release.json`. The runtime remains unchanged; this confirms publication of the repository foundation, not a Hannover gameplay release.
