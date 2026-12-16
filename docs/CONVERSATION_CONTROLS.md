# Harbor crew playback controls

The existing original Harbor lights scenes retain their 18 authored turns, English/German recordings and distinct synthetic cast. This increment changes playback controls; it adds no new actors, missions or geography.

- Play conversation runs the scene in order.
- Pause conversation holds the current recording. Resume continues from the same time and then continues the sequence.
- Replay line plays only the selected numbered line. It cancels any current sequence and stops after that line.
- Stop voice cancels playback and clears the active speaker highlight and accessibility marker.
- Changing the spoken language cancels playback. The transcript still follows the separate text-language setting, allowing bilingual listening.
- Finishing a scene, encountering an audio error, closing the dialog or switching dialogs cannot continue the cancelled sequence.

The controls use actual recorded MP3 playback in the browser. Voices are synthetic, not human actors or an AI conversation service. No paid dependency or remote chat connection is added. Dialogue choices still lead to the existing Careful/Express mission variants.

Verification: `tests/harbor-browser.mjs` measures audio time during pause/resume, waits for actual single-line completion, checks speaker cleanup, then tests English/German sequence playback and the playable delivery/save loop. The other browser suites guard the chapter, district travel and versioned public assets.

The Harbor crew menu invokes the briefing without forwarding its click event as a mode. Begin mission therefore starts the default Careful run immediately; selecting Express remains optional. The focused browser suite starts this default route before checking the explicit variant. This existing issue was exposed by the post-deploy audit and corrected in the next increment.
