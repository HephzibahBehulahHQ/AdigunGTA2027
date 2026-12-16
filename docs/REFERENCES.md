# Reference provenance and rights

- branding: `8d748f687bc875b24e108499d2e7a3cce3e6ecfb`. Read-only reference.
- game-rules: `02bf81e08672da4cb428bf21e7a1fd3157985165`. Read-only reference.

Branding source: https://github.com/HephzibahBehulahHQ/Hephzibah-Behulah-Global, `packages/shared-ui/assets/hb-logo.svg`, copied unmodified to `public/brand/hb-logo.svg` for the owner-authorized product. This corporate artwork is not relicensed by this game.

Game rules source: https://github.com/HephzibahBehulahHQ/AdigunGamesBank, `docs/GAME_TEMPLATE.md`, `docs/STANDARDS.md` and `Adigun Game bank pursuing goals and template.md`. Inherited references are recorded as provenance, not proof this product has met every gate.

Original game geometry, procedural city, vehicles, textures/signs and synthesized audio: authored for this product by Codex under the owner's request. No third-party game assets, player likenesses or commercial audio recordings. System fonts only.

Runtime dependency: Three.js 0.183.2, MIT. Build dependency: Vite 6.4.1, MIT; test dependency: Playwright 1.58.2, Apache-2.0. Installed license files are in each package; Three.js license is shipped in `public/licenses/three-LICENSE.txt`. Dependency lockfile pins the resolved packages.

The uploaded source documents are owner-supplied reference material, preserved in `docs/source-specifications` without adopting their unverified production claims. Rights to those documents remain with their respective owners.

## Hamburg chapter additions

- OpenStreetMap API extracts: bounded Hamburg geometry, ODbL 1.0. The distributed derivative dataset, bounds, counts, source hashes and attribution links are in `public/maps/hamburg.json` and `docs/geography/hamburg-source.json`. Public game minimap/map credits retain the attribution. Heights and textures have the accuracy limits documented in `docs/HAMBURG_CHAPTER.md`.
- Shanghaiallee location photograph: Hinnerk11, CC BY-SA 4.0, Wikimedia Commons; unmodified supplied thumbnail. Full attribution/license/source receipt: `public/photos/credits.json` and `docs/geography/PHOTOGRAPHY.md`.
- Spoken dialogue: original scripts synthesized offline with Piper 1.9.2 using licensed LibriTTS-R/MLS multispeaker models (CC BY 4.0), encoded with FFmpeg/libmp3lame. Model source URLs/cards, SHA-256 and per-character speaker IDs are retained in the voice manifest and `public/licenses/voices.md`. No commercial voice recordings, cloned voices or API credentials. The speech engine is not bundled in the game; output recordings and their scripts are in `public/voices/manifest.json`.
