# Historical character asset preparation

This historical note records source inspection before implementation. The mapped-city replacement is documented in [RIGGED_CHARACTERS.md](RIGGED_CHARACTERS.md); PROJECT_STATUS.md records publication. A free licensed base was checked:

- Creator: Quaternius.
- Product: Universal Base Characters, **Standard FREE** edition.
- Official page: https://quaternius.com/packs/universalbasecharacters.html
- Official download page: https://quaternius.itch.io/universal-base-characters
- License inside the downloaded archive: `License_Standard.txt`, explicitly **CC0 1.0 Universal / Public Domain Dedication**, https://creativecommons.org/publicdomain/zero/1.0/ . The official product page also identifies CC0 and personal/educational/commercial use.
- Original archive: `Universal Base Characters[Standard].zip`, 128,968,391 bytes; SHA256 `fdbf1804c90dfc1ea03e992bff7da2dfd1a79318e13270a660180f9308455f40`.
- Downloaded through the site's free download flow. No purchase, donation, account, subscription or billing request was submitted. The paid Source edition was not obtained.

The glTF files were actually inspected. The female full-body base has 15,060 indexed triangles; the male base has 14,318. Each has three meshes, seven textures, one skin, 65 joints and **zero animation clips**. The archive includes separate hairstyle assets. These are rigged bases, not clothed/animated street characters or the owner's likeness.

Before shipping, create suitable original street clothing and character variation, obtain/create compatible licensed locomotion and interaction animation, bake browser-ready materials, reduce texture/memory cost and provide distance LODs. Retarget and check foot placement, hands/gestures, vehicle entry/exit, facial appearance, skinning, shadows and collision/camera integration. Measure real device rendering with the existing traffic/pedestrian counts. Do not silently replace all people with untested heavy skeletons.

The original archive and extracted base glTF source are staged under `/tmp/adigun-character-standard.zip` and `/tmp/adigun-character-source` in this environment, outside the shipped game. Temporary paths may not survive a fresh environment; the official free source and hash above permit reacquisition. No signed download links, session keys or web cookies belong in the repository. No new character model is published or advertised by this preparation note.

The owner-provided names and biographical background are recorded in `docs/story/ISAAC_JOURNEY.md`. A base mesh is not a verified likeness; no owner photo or voice recording has been supplied for this request. Keep existing synthetic-voice attribution and distinguish original fictional game roles from confirmed personal history.

Local import check: Blender 4.3.2 loaded both base rigs. The supplied glTF image URIs contained two male and one female `_png.png` suffix errors; local working copies were corrected to the matching `.png` files already present in the archive. The original archive/hash remains intact. These repairs are staged only in `/tmp`; reproduce them before importing a fresh source copy. No animation/likeness readiness is implied.
