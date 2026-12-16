# Yorùbá and Nigerian Pidgin voice evaluation

These are developer/owner review artifacts, **not an integrated game voice pack**. The production game's 58 English/German recordings and four text languages are unchanged. No model weights or Python inference dependencies are included in the website.

## Actual result

| Candidate | Measured result | Decision |
| --- | --- | --- |
| oyemade Yorùbá SpeechT5, revision `4f0c3af57650659e59f65f498b38d5fcf3f127ad` | Two correctly accented NFC test lines contain 5 and 11 unknown tokens. | Rejected before synthesis. No Yorùbá clip was generated. Do not strip tone marks/underdots to conceal this defect. |
| olawale-ahmed Nigerian Pidgin SpeechT5, revision `02abe32b9efb189f29aa3a852ed3efe39590414a` | Two lines encode without unknown tokens and produce finite non-silent 16kHz mono audio, 3.264s and 2.816s long. Both are quiet; the second has an apparent 277 words/minute. | Samples only. Owner listening review rejected these samples: not clear, cannot hear or understand the voice. Not approved for gameplay. |

Listen while reading the exact script:

- [Pidgin introduction](pcm-introduction.mp3): “My name na Isaac. I come from Ikare Akoko for Nigeria.”
- [Pidgin Hamburg line](pcm-hamburg.mp3): “I dey live for Hamburg. I learn German, and now I dey work.”

The scripts are authored adaptations of the owner's supplied account, not verbatim quotations. Both use a seeded synthetic unit-vector speaker reference, **not the owner's voice or a recording of any named person**. That constructed reference is itself a possible quality limitation. The owner rejected these samples as inaudible/unintelligible; see [the listening review](listening-review.json). They have not received fluent-speaker approval; waveform metrics and a model name cannot establish pronunciation. [Evidence](evidence.json) contains original text, exact component URLs/revisions/file hashes, token counts, durations, raw peaks/RMS, clipping fractions and sample hashes. [Validation](validation.json) verifies the two MP3s decode and match their hashes, and that rejected Yorùbá lines have no generated audio.

## Reproduce outside the game

Use a temporary Python 3.12 environment. The two fine-tune weights are approximately 578MB each; download only if that local space is available. The fetcher pins model revisions, allows only inference/tokenizer/config/model-card files and verifies the publishers' LFS SHA-256 values. It never fetches training arguments, optimizer state or training event logs.

```sh
python -m venv /tmp/adigun-native-voice-env
/tmp/adigun-native-voice-env/bin/pip install torch==2.5.1 --index-url https://download.pytorch.org/whl/cpu
/tmp/adigun-native-voice-env/bin/pip install transformers==4.49.0 sentencepiece==0.2.0 soundfile==0.13.1 protobuf==5.29.3
python scripts/fetch-native-voice-candidates.py
/tmp/adigun-native-voice-env/bin/python scripts/review-native-voices.py --models /tmp/adigun-native-voice-models --out /tmp/adigun-native-voice-review
```

The evaluator verifies downloaded component hashes before loading, uses safetensors for both fine-tunes and tensor-only `torch.load(weights_only=True)` for the pinned official Microsoft vocoder, which has no safetensors file. It executes no downloaded model code. FFmpeg is required. Review results must never automatically enable a spoken-language choice.

## Sources and next decision

The two publishers declare MIT for the fine-tunes; their original model cards are preserved in [sources](sources). The shared Microsoft SpeechT5 base/vocoder declare MIT; vocoder revision is `bb6f429406e86a9992357a972c0698b22043307d`. The Pidgin training dataset by the Nigerian Pidgin Project declares CC BY 4.0; its [original card and citation](sources/pidgin-dataset-card.md) are retained from revision `87c615091844ac1b44b91d8831683641b02df447`. Its recorded people are not used as speaker references here. Exact Common Voice 16.1 Yorùbá release rights/attribution still need verification before integrating that candidate; the earlier metadata request was gated and no access was bypassed.

Alternative Yorùbá model cards were inspected, not executed or endorsed: `FloatinggOnion/yoruba-cfm-dit` revision `f1200eeb717b54bacc0795ae87f41831927bdf68` declares Apache 2.0 but requires custom code/EnCodec and data-rights review; `multilingual-tts/VITS-OpenBible-Yoruba` revision `411ab9ad66b91ca353744dc730ee6a3830423c96` declares CC BY-SA 4.0 and requires Coqui plus training-speaker/licence review. `Sam4rano/omnivoice-yoruba-tts` revision `921de7d7364c308c83eb3a857370d288deb68427` declares Apache 2.0 and requires an authorized voice reference, source/data checks and a different inference stack. No automatic remote-code install or voice cloning was run. Model-card quality claims are unverified.

Next: evaluate an accent-preserving Yorùbá candidate, resolve its components/data licences and voice reference, and obtain fluent Yorùbá/Pidgin listening review before producing a game pack. Keep all four text languages, native voice work and its unfinished status visible in developer planning. No purchase, hosted inference subscription or billing change was made.

## Follow-up: accent-preserving VITS configuration check

[Measured preflight](yoruba-vits-preflight.json) and the [pinned source configuration](sources/yoruba-vits-config.json) inspect VITS revision `411ab9ad66b91ca353744dc730ee6a3830423c96` without downloading its 997,744,579-byte checkpoint. With NFC/lowercase text, its declared alphabet covers the complete accented greeting and Hamburg sentence. It does **not** cover `c` in Isaac, `z` in Hephzibah, or `c`/`v` in the school names. This is a declared-alphabet check, not an executed Coqui tokenizer, inference result or pronunciation assessment. Do not silently drop those names or characters. A pronunciation spelling/dictionary would require review while visible names remain unchanged.

The model card describes multiple speakers, but its config reports `num_speakers: 0`, `use_speaker_embedding: false` and `use_d_vector_file: false`, with a training-machine speaker-file path. Do not treat that path as a local file or assume the card's loading snippet works. Check the actual checkpoint shapes and speaker setup before synthesis. Its linked dataset card at revision `7fbf0a1fea60bea76dc93a9f82156fdda2ddcac7` does not provide an explicit licence declaration; the model's CC BY-SA declaration alone does not resolve source-recording attribution.

The `Toadoum/yoruba_qwen` card at revision `ee3d0daae60bc79ee16919a7e1aa26e34c36fc4f` lists ten languages without Yorùbá and repeats the Qwen base-model instructions. Its repository name is not proof of Yorùbá support; approximately 2.49GB of weights were not downloaded on that basis. The CFM candidate's linked `PlotweaverAI/yoruba-tts-selected-speakers` card request returned HTTP 401; no restricted access was bypassed. Those checks leave alternatives pending, not production-approved.

## Properly conditioned follow-up: words confirmed, sound quality rejected

The second experiment replaced the random vector with an embedding extracted from the existing licensed **synthetic** Nia English clip; no owner recording or third-party video voice was used. The pinned SpeechBrain x-vector encoder was instantiated from an explicit inspected architecture, loaded tensor-only and hash checked. No HyperPyYAML constructors, remote model Python, identity classifier or celebrity example recording were executed/used. [Source provenance](conditioned/speaker-source.json) and [encoder card](sources/speaker-encoder-model-card.md) are retained.

[Generated evidence](conditioned/evidence.json) and [decoded validation](conditioned/validation.json) record the new files, exact scripts, source licences, hashes, raw/decoded levels and FFmpeg normalization recipe. The introduction's decoded RMS is about 0.123 and peak 0.757; no approval follows from those measurements. The owner confirmed that its words are right **but its audio quality is bad**. The Hamburg sample is unapproved and remains fast (about 259 apparent words/minute). Neither is integrated into the game. [Listening record](listening-review.json).

Reproduce the stock conditioning using `scripts/prepare-stock-speaker.py` with SpeechBrain 1.0.3 and CPU torchaudio 2.5.1. Download only `embedding_model.ckpt` from `speechbrain/spkrec-xvect-voxceleb` revision `56895a2df401be4150a159f3a1c653f00051d477` to a temporary model directory; its expected SHA-256 is `9d96cafa0ede1a84799b67dc9b5645f31f5b7d094e7e4775e5d5c12547883a93`. The script verifies that hash and the fixed stock game reference. Pass its `speaker.npy` and `speaker.json` to `review-native-voices.py --speaker-embedding ... --speaker-provenance ... --language pcm --loudness-normalize`, alongside the existing `--models` and `--out` paths. The original default experiment remains reproducible without those flags.

The owner recording is only a pronunciation/quality reference; Isaac should use a different character voice. See [the persistent voice direction](../VOICE_DIRECTION.md). Uploaded personal recordings and third-party reference video have not been copied into this repository.

## Alternative stock character voice — introduction approved

[Introduction](character-comparison/pcm-introduction.mp3) · [Hamburg](character-comparison/pcm-hamburg.mp3). These read the same original Pidgin scripts using Piper **1.3.0**, `en_US-libritts_r-medium` stock speaker **3**, length scale 1.18, noise 0.6/0.65, a 65Hz high-pass and loudness normalization. This is an **English-trained stock voice reading Pidgin text**, not a verified native Nigerian accent or the owner's voice. No owner recording or reference-video speaker was cloned. The owner approved the introduction in its separate sound/pronunciation check (“super”). The Hamburg comparison is also unapproved. Nothing was added to the gameplay voice selector.

[Evidence](character-comparison/evidence.json) and [decoded validation](character-comparison/validation.json) retain the exact model hash, CC BY 4.0 source/attribution, scripts, settings and file hashes/levels. `scripts/review-pidgin-character.py` reproduces this offline comparison with the matching English model/config at `/tmp/gta-en.onnx` and `/tmp/gta-en.onnx.json`, Piper 1.3.0, ONNX Runtime and FFmpeg. It writes temporary review files only. Keep the model/runtime dependencies outside the website. The approval applies to the exact introduction hash recorded in validation.json. It does not approve every future line or prove a native accent. Current listening status must follow actual owner responses.


## Gameplay publication update

Only the owner-approved stock-character Pidgin introduction has been integrated, in PR #18. The exact approved bytes are at `public/voices/isaac-intro-pcm.mp3`, SHA-256 `f11a0287e619ff9be41a41c39afdbdab015a43083869392b910e3b0763ad4e64`. The Hamburg comparison is still unapproved and the earlier experiments remain rejected. See `docs/ISAAC_PIDGIN_INTRO.md` and the public `isaac-pidgin-live-*` receipts. This publication annotation does not change the original experiment measurements or approve a full voice pack.
