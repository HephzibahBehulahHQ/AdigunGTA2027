# Character speech and Nigerian Pidgin direction

The owner requires understandable, natural conversation, not merely correct words or translated monologues. New text continues to support English, German, Yorùbá and Nigerian Pidgin. Published recordings remain the existing 58 EN/DE clips until additional performances pass actual listening checks.

## Owner's listening feedback

The first Pidgin SpeechT5 samples were rejected as unclear/inaudible and unintelligible. A second synthesis used a properly extracted embedding of the licensed stock-synthetic Nia clip and loudness normalization. The owner confirmed the introduction's words were right but rejected its audio quality. These are separate findings: correct wording does not approve timbre, noise, naturalness or overall sound quality. The second Hamburg sample has not been approved and still has a fast apparent pace. Neither set belongs in a gameplay voice pack.

The owner's uploaded voice note is **only a pronunciation and quality reference**. The owner explicitly chose a different character voice for Isaac. Do not extract a cloning embedding from the owner recording, clone its speaker, publish the raw recording, or label a synthetic stock voice as the owner's actual voice. Keep uploaded source media and private transcripts outside this public repository. Existing stock-synthetic speaker-conditioning research uses the licensed game clip, not the owner recording.

A separate Piper 1.3.0 / English-trained stock speaker 3 comparison then received owner approval for the introduction’s sound and proper-name pronunciation (“super”). Its exact approved file hash/settings are in `docs/voice-review/character-comparison/validation.json`. Use that selected character-voice direction for Isaac’s Pidgin work; do not extend one-line approval to an untested full pack or claim it is the owner’s voice. The clip is still a review artifact until explicitly integrated into the game.

## Conversation reference

The owner supplied a 22.29-second vertical social-conversation clip as a Pidgin example. Nine frames spanning 0–20 seconds were inspected. The visuals show a close conversational interaction, brief gestures/reactions and other people socializing, followed by an app end card. An approximate local ASR transcript of the first 19 seconds captures short greetings/replies and casual remarks; it misrecognizes some Pidgin wording and is not an authoritative transcript. No claim is made of directly hearing the tool's soundtrack or identifying people in the footage. The third-party media/voices are references, not licensed game assets; do not copy them into the game or clone their speakers.

Use the conversational structure for original dialogue:

- Short questions and replies with genuine reasons to speak: confirm the destination, ask for a junction, acknowledge a delivery, react to damage or a missed deadline.
- Natural Nigerian Pidgin wording and rhythm, preserving proper names and place names. Do not mechanically replace English words or strip Yorùbá tone marks to accommodate a broken tokenizer.
- Distinct licensed character voices for Isaac, Oluwole, Hephzibah and Behulah as appropriate; no claim that these are the owner's real performances. Retain existing cast/recording consistency until a replacement is actually delivered.
- A turn starts when its speaker actually plays. Pauses, reactions and gestures follow the conversation rather than every character speaking at once. Player/mission clocks continue to obey the modal pause rules.
- Clear audio with stable listening level, no clipping, excessive noise, harshness, missing words or extreme pace. Signal metrics help locate defects; they do not prove intelligibility, accent or native fluency.

For each candidate, retain the exact original script, model/voice origin and licence, generation settings, hashes and separate word/quality review results. English-trained synthesis reading newly authored Pidgin text must be described truthfully; it is not proof of a native Nigerian accent. Never relabel an existing English/German recording as a Pidgin/Yorùbá performance. Keep rejected clips out of gameplay and require a new listening check for an improved candidate.


## Integrated approved introduction

PR #18 merged as `b1ac3b73c95c2705ebe33186b56ecfa6d28316b7`; CI `49909967189` and Pages `49911552369` succeeded. The approved stock-character introduction is playable from Hamburg/training's pause menu, with actual Pidgin audio and four-language subtitle controls. Its SHA-256 remains `f11a0287e619ff9be41a41c39afdbdab015a43083869392b910e3b0763ad4e64`. There are now 59 gameplay clips: 58 existing EN/DE clips plus this introduction. The Hamburg comparison sample remains unapproved; this does not approve or deliver a full Pidgin/Yorùbá voice pack. Five public character/browser checks and byte equality of 93 game files plus the release marker are recorded in `docs/previews/isaac-pidgin-live-*`. No owner recording was cloned or published.
