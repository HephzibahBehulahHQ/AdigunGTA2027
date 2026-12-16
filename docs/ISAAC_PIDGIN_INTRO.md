# Isaac introduction — approved Nigerian Pidgin recording

This increment adds the exact owner-approved introduction as a real optional recording: **Enter Hamburg → Pause → Isaac’s introduction (Pidgin)** (also available in training). The player can play, pause/resume, stop and replay it; closing or changing dialogs cancels playback. The underlying player/mission simulation stays paused. On foot in Hamburg, Isaac's existing rig can use its speaking gesture while audio plays. It does not claim lip synchronization or facial capture.

The Pidgin script is “My name na Isaac. I come from Ikare Akoko for Nigeria.” English, German and Yorùbá subtitles are authored separately; the Pidgin wording remains visible and explicitly labelled. This is one Pidgin recording, not an entire conversation pack. Existing conversation language selections and save formats remain EN/DE and are not changed by playing it. The release separately reports the Pidgin introduction as a spoken extra and counts 59 actual game recordings.

## Source and approval

The owner approved this exact alternative sample's sound and the pronunciation of Isaac/Ikare Akoko (“super”). Its SHA-256 is `f11a0287e619ff9be41a41c39afdbdab015a43083869392b910e3b0763ad4e64`. The game file is copied byte for byte from the approved artifact; it has not been regenerated or time-stretched after approval.

Piper 1.3.0 / English-trained `en_US-libritts_r-medium`, stock speaker 3, length scale 1.18, noise 0.6/0.65, 65Hz high-pass and loudness normalization. This is newly generated Pidgin text, not an existing English recording relabelled Pidgin. It is not proof of a native Nigerian accent. The model/data are attributed under CC BY 4.0 to the Rhasspy/Piper contributors and LibriTTS-R / OpenSLR 141. `public/voices/isaac-intro-credits.json` retains exact source/settings and approval; `public/licenses/voices.md` contains the public credits.

The owner explicitly chose a different character voice. Their uploaded recording remains a pronunciation/quality reference outside the public repository and was not used for cloning/generation. The earlier SpeechT5 samples were rejected; those files are not included in the game's voice directory. See [voice direction](VOICE_DIRECTION.md).

## Playback behavior

A per-play serial and conversation token prevent delayed playback/rejection callbacks from a cancelled request from overriding a newer clip or leaving a stopped player marked blocked. Pause holds the current recording position and character speaking animation; Resume continues the recording. Natural completion restores the replay control. Selected conversation language, progress, money and mission clocks are not changed by this introduction. Diagnostics report the actual clip language as `pcm` while it plays, independently of the persistent EN/DE conversation selection.

## Acceptance

Two pure tests verify the exact approved file hash, script/credits/stock source/language, finite short duration and authored four-language text. The character browser suite exercises actual decoding, versioned asset requests, speaking gesture, pause/resume and natural completion, stop/replay/close, and an intentionally held audio request followed by Stop. The latter is local fault injection, not a claim that the public network failed. A phone case verifies the Yorùbá translated subtitle with actual Pidgin playback and reachable touch controls without document overflow. Existing character, conversation and save checks remain required. Release/live receipts are added after publication.


## Published receipt

Merged PR #18 as `b1ac3b73c95c2705ebe33186b56ecfa6d28316b7`. CI `49909967189` and Pages `49911552369` succeeded. Exact tested head `d06758d038f37f57086ef201c22568b6f544bab1`; compiled runtime source `d5ac0b4b9ec80ca1635e84931e911820b8077079`. The public audit verified 93 game files plus `release.json` byte-for-byte, and five actual browser checks including decoded Pidgin playback, gestures and phone controls. See `docs/previews/isaac-pidgin-live-files.json` and `isaac-pidgin-live-browser-evidence.json`.
