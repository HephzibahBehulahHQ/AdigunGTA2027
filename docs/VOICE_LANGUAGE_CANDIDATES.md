# Yorùbá and Nigerian Pidgin speech candidates — not shipped

## Executed candidate evaluation

The pinned candidates have now been tested locally, not merely inspected. The Yorùbá tokenizer rejects correctly accented test lines with 5/11 unknown tokens; no audio was generated for them. Pidgin produced two review MP3s but quiet output and one very fast apparent pace require listening checks. Neither is approved for the game. [Samples, measured evidence, reproducible scripts and next alternatives](voice-review/README.md). Production speech remains EN/DE. The original metadata investigation below is preserved as context.

Four-language text is required throughout new work. Actual published speech remains English/German until additional recordings are generated, licensed, checked and integrated. The following public model metadata was inspected while correcting the missing Yorùbá/Pidgin text. A model card is not evidence of intelligibility or a finished voice pack.

| Candidate | Inspected revision | Model card | Training source |
| --- | --- | --- | --- |
| https://huggingface.co/oyemade/speecht5_tts_cv_16_1_yoruba | `4f0c3af57650659e59f65f498b38d5fcf3f127ad` | MIT; Yoruba SpeechT5 fine-tune; safetensors available | Card names Mozilla Common Voice 16.1 Yoruba. Direct dataset metadata request returned HTTP 401; verify the exact dataset release/licence and attribution separately before integration. No gated access was bypassed. |
| https://huggingface.co/olawale-ahmed/pidgin_speecht5_tts_nigerian-pidgin-1.0 | `02abe32b9efb189f29aa3a852ed3efe39590414a` | MIT; Nigerian Pidgin SpeechT5 fine-tune; safetensors available | `asr-nigerian-pidgin/nigerian-pidgin-1.0`, dataset metadata revision `87c615091844ac1b44b91d8831683641b02df447`, identifies CC BY 4.0, ungated. Retain appropriate source attribution. |

Both cards are largely generated templates with incomplete intended-use/data sections. The exact Microsoft SpeechT5 base/vocoder, speaker-embedding origin/rights and all distribution conditions still need checking. Do not execute arbitrary model-repository code, load untrusted training pickles or copy private speaker material. Prefer pinned revisions, safetensors and explicit licences. Do not infer native pronunciation quality from a model name or training loss.

Next validation: obtain only permitted model components; generate short original Yorùbá/Pidgin lines including the owner's proper names; inspect clipping, duration and intelligibility; obtain fluent-speaker pronunciation review; retain scripts/hashes/model cards and attribution; then add actual clips, missing-audio handling and truthful independent spoken-language options. Never relabel English/German audio as Yorùbá/Pidgin. Do not claim a stock synthetic speaker is the owner's real voice. No model weights, additional native-language recordings or hosted inference service have been added to the runtime by this research note, and no purchase/subscription/billing change was made.
