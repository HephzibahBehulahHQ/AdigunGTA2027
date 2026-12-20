# Schwerin Altstadt source geometry

The district uses four [OpenStreetMap API extracts](https://api.openstreetmap.org/api/0.6/map?bbox=11.401,53.622,11.413,53.630), © OpenStreetMap contributors, under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [attribution](https://www.openstreetmap.org/copyright), [tile URLs, bounds, timestamps and SHA-256](schwerin-source.json) and [configured reference points](schwerin-config.json). The import keeps coordinates and road/building metadata used by the game. Raw tile files, which include editor metadata, stay out of version control.

The district covers 11.401–11.425° E, 53.622–53.638° N. Public road access is represented by the following nodes.

| Stop | Source street | Road node | Nearby feature | Nearest source vertex |
| --- | --- | --- | --- | --- |
| Station | Grunthalplatz | [832459305](https://www.openstreetmap.org/node/832459305) | [Hauptbahnhof Schwerin](https://www.openstreetmap.org/way/49042737) | 11 m |
| Lake | Alexandrinenstraße | [332503084](https://www.openstreetmap.org/node/332503084) | [Pfaffenteich](https://www.openstreetmap.org/way/4082599) | 17 m |
| Palace | Lennéstraße | [12570852246](https://www.openstreetmap.org/node/12570852246) | [Schweriner Schloss](https://www.openstreetmap.org/relation/20744) | 104 m |

The shared importer handles buildings tagged directly on ways. The Schwerin wrapper also imports the palace relation's 145-vertex outer ring and 17 m height tag. The courtyard, towers and facade details are omitted. The water layer includes the Pfaffenteich polygon. Other water relations can omit inner islands or multipart coastlines. Building heights elsewhere can be estimates. This geometry does not establish exact sight lines, photography, complete traffic restrictions or coverage beyond the extract.

## Reproduction

Run from the repository root with Python 3 and Node.js. Use a fresh, empty tile directory for a new snapshot. Later source edits may change hashes, access and routing.

~~~sh
python scripts/fetch-region.py --config docs/geography/schwerin-config.json --output test-results/schwerin
python scripts/import-schwerin.py test-results/schwerin
node scripts/check-schwerin-source.mjs
~~~

The importer writes a draft to docs/geography/schwerin-map.json and refreshes the source receipt. Review before promotion. Check the promoted copy with the following command.

~~~sh
node scripts/check-schwerin-source.mjs public/maps/schwerin.json
~~~

[Source-driving evidence](schwerin-driving.json) records the station → lake → palace → station loop. The common harness uses simulated driving inputs and static building/water collision, then brakes and checks foot exits. All three legs retained 100 vehicle condition. Dynamic traffic, mission mechanics, native controls and public deployment require separate acceptance.
