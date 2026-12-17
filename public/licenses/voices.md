# Voice recording attribution

Original AdigunGTA2027 scripts, fictional characters and dialogue. Recordings are offline neural synthetic performances, not human actors, impersonations or live AI conversations. Voice profiles differ by character; no personal voice sample was used to generate or clone these performances.

Generated with Piper 1.9.2 and ONNX Runtime. The generation tool is not included in the shipped game. English uses the Piper `en_US-libritts_r-medium` model and the LibriTTS-R dataset (OpenSLR 141), CC BY 4.0. German uses `de_DE-mls-medium` and the Multilingual LibriSpeech dataset (OpenSLR 94), CC BY 4.0. Models were provided by the Rhasspy/Piper contributors. Attribution and license: https://creativecommons.org/licenses/by/4.0/ . Dataset creators and sources: https://www.openslr.org/141/ and https://www.openslr.org/94/ . Model cards, exact model SHA-256, source URLs and character voice IDs are retained in `voices/manifest.json`.

The voice models and generation dependencies are not downloaded by players. Only generated MP3s and their provenance manifest ship. Regenerate with `scripts/generate-neural-voices.py --models /path/to/models` using a local environment containing piper-tts==1.9.2 and ffmpeg. Model cards are preserved in the manifest. Earlier eSpeak-generated performances were replaced in this release.

Pacing modification: conversational-pace outliers are adjusted using pitch-preserving FFmpeg atempo, with per-character targets. Script-word rates, output duration, adjustment factor and resulting audio SHA-256 are retained in the voice manifest. These adjustments do not turn synthetic speech into actor performances.

## Berlin dispatcher Ada

Two additional original EN/DE briefings use the same CC BY 4.0 LibriTTS-R and MLS medium models above, generated offline with Piper 1.3.0, speaker ID 0. See [Berlin script, model/output hashes and source URLs](../voices/berlin-credits.json). These are synthetic recordings, not a human actor or live AI service. Reproduce with scripts/generate-berlin-voices.py and the documented model files; no service key is needed.

## Frankfurt coordinator Jonas

Two additional original EN/DE briefings use the same CC BY 4.0 LibriTTS-R and MLS medium models above, generated offline with Piper 1.3.0, speaker ID 1. See [Frankfurt scripts, model/output hashes and sources](../voices/frankfurt-credits.json). Synthetic recordings, not a human actor or live AI service. Reproduce with scripts/generate-frankfurt-voices.py.

## Isaac introduction — Nigerian Pidgin

`isaac-intro-pcm.mp3` is newly synthesized from the original Pidgin script “My name na Isaac. I come from Ikare Akoko for Nigeria.” It is not a relabelled English recording. The owner approved this exact introduction's sound and proper-name pronunciation. SHA-256: `f11a0287e619ff9be41a41c39afdbdab015a43083869392b910e3b0763ad4e64`.

Piper 1.3.0, `en_US-libritts_r-medium`, stock speaker 3, length scale 1.18, noise 0.6/0.65; 65Hz high-pass and FFmpeg loudness normalization. This is an English-trained synthetic voice reading Pidgin text; no verified native accent, owner's voice, human performance or full Pidgin conversation pack is claimed. The owner's personal recording was a pronunciation/quality reference only and was not used to generate or clone this voice. Model/data attribution remains Rhasspy/Piper contributors and LibriTTS-R / OpenSLR 141 under CC BY 4.0. Exact source/settings and approval are in `voices/isaac-intro-credits.json`.

## Bremen coordinator Oluwole

Two original synthetic English/German briefings use the same CC BY 4.0 LibriTTS-R and MLS medium models above, offline Piper 1.3.0, stock speaker ID 2. See [scripts, model/output hashes and sources](../voices/bremen-credits.json). Synthetic recordings, not a human actor, owner-voice clone or live AI service. Reproduce with scripts/generate-bremen-voices.py. Written text also supports Yorùbá and Nigerian Pidgin; new recordings in those languages are not claimed.
