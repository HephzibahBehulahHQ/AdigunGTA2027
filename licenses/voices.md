# Voice recording attribution

Original AdigunGTA2027 scripts, fictional characters and dialogue. Recordings are offline neural synthetic performances, not human actors, impersonations or live AI conversations. Voice profiles differ by character; no personal voice sample was supplied or cloned.

Generated with Piper 1.9.2 and ONNX Runtime. The generation tool is not included in the shipped game. English uses the Piper `en_US-libritts_r-medium` model and the LibriTTS-R dataset (OpenSLR 141), CC BY 4.0. German uses `de_DE-mls-medium` and the Multilingual LibriSpeech dataset (OpenSLR 94), CC BY 4.0. Models were provided by the Rhasspy/Piper contributors. Attribution and license: https://creativecommons.org/licenses/by/4.0/ . Dataset creators and sources: https://www.openslr.org/141/ and https://www.openslr.org/94/ . Model cards, exact model SHA-256, source URLs and character voice IDs are retained in `voices/manifest.json`.

The voice models and generation dependencies are not downloaded by players. Only generated MP3s and their provenance manifest ship. Regenerate with `scripts/generate-neural-voices.py --models /path/to/models` using a local environment containing piper-tts==1.9.2 and ffmpeg. Model cards are preserved in the manifest. Earlier eSpeak-generated performances were replaced in this release.

Pacing modification: conversational-pace outliers are adjusted using pitch-preserving FFmpeg atempo, with per-character targets. Script-word rates, output duration, adjustment factor and resulting audio SHA-256 are retained in the voice manifest. These adjustments do not turn synthetic speech into actor performances.

## Berlin dispatcher Ada

Two additional original EN/DE briefings use the same CC BY 4.0 LibriTTS-R and MLS medium models above, generated offline with Piper 1.3.0, speaker ID 0. See [Berlin script, model/output hashes and source URLs](../voices/berlin-credits.json). These are synthetic recordings, not a human actor or live AI service. Reproduce with scripts/generate-berlin-voices.py and the documented model files; no service key is needed.

## Frankfurt coordinator Jonas

Two additional original EN/DE briefings use the same CC BY 4.0 LibriTTS-R and MLS medium models above, generated offline with Piper 1.3.0, speaker ID 1. See [Frankfurt scripts, model/output hashes and sources](../voices/frankfurt-credits.json). Synthetic recordings, not a human actor or live AI service. Reproduce with scripts/generate-frankfurt-voices.py.
