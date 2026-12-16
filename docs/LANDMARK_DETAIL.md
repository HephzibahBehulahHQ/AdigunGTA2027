# HafenCity landmark detail milestone

This increment improves the existing Hamburg district instead of claiming new cities. Targets: Maritime Museum/Kaispeicher B, SPIEGEL-Verlag at Ericusspitze, and Lohsepark. OSM footprints, public park outlines and mapped street-feature coordinates remain the geographic foundation. Models and materials are original reference-based approximations, not survey-grade or photogrammetric replicas. No personal residential marker is introduced.

The visual work separates roof and wall materials and gives wall texture coordinates meter-based window/storey spacing. The museum receives a brick/gabled warehouse profile and SPIEGEL a glass/mullion office profile. Where no measured height exists, model estimates must be stated explicitly. Parks and source-position trees, lamps and benches are rendered with original approximate prop models, without claiming their exact real-world dimensions.

Optional landmark GPS routes provide connected street guidance and one-time discovery rewards. They cannot replace an active story/contract route. Discoveries and an active optional destination are saved; existing save versions continue to load. Repeated visits do not farm rewards. The new journal stays in an on-demand dialog, with the existing compact HUD retained.

Reference photographs retain author, source and license information in `public/photos/credits.json`, and that attribution must be shown wherever the photos are displayed. Images are location references, not fake game screenshots. Gameplay and publication require unit/route/collision checks, existing chapter regressions, browser checks, responsive HUD verification and exact deployed-file verification.

## Implemented source detail

- 60 park polygons; 11,592 tagged feature records: 8,734 trees, 1,213 lamps, 882 benches and 763 crossings. Trees/lamps/benches are instanced by 180m cells after building/water filtering. Crossing records are not rendered as invented road markings. Props are visual detail, not new collision obstacles.
- Museum source footprint `25337154`: original brick/window material, **estimated 32m wall height and 8m roof rise**. The gable is an oriented-bound approximation. No measured facade-height claim is made.
- SPIEGEL source footprint `81826806`: original glass/mullion material, 41.6m floor-derived source height retained.
- Lohsepark source polygon `316358722`: actual mapped park boundary, not a generic replacement rectangle.
- Three real reference photographs have visible author, source and CC BY-SA 4.0 links in the journal. `public/photos/credits.json` preserves the full source inventory; photos are unmodified thumbnails, never presented as in-game captures.
- Optional GPS routes are computed on the connected drivable graph. Each visited ID awards $250 once, then persists. Loaded destinations rebuild canonical routes from the saved position; arbitrary saved checkpoints/rewards are not trusted. Existing schema-v1/v2 saves without exploration fields migrate with no discoveries.
- The journal lives in the pause dialog. It cannot replace an active story/contract route. Closing a dialog does not cancel GPS; its explicit cancel button does. Recovering or starting a story/contract clears the optional route.

## Verification

Four additional automated tests compare the road-distance index to exhaustive measurements, check footprint/facade geometry, drive to every landmark through actual steering/throttle/braking against building/water collisions, verify one-time payouts and save/resume, and reject invalid discovery data or objective conflicts. The existing five-objective chapter driving test remains required. Browser coverage adds real credited photo loading plus journal/GPS save/resume/cancel and source-render statistics. Publication receipts are recorded in PROJECT_STATUS.md once the deployed build is verified.
