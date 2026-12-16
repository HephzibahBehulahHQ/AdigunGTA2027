# Mapped-city human character increment

This increment replaces the nearest mapped-city figures with clothed, skinned characters derived from the licensed Quaternius CC0 Standard bases. The player is labelled **Isaac**, as requested. The source provides two stock faces/bodies, not a reconstruction of the owner or uniquely scanned cast members. Existing Nia/Emil/Mara/Kade/Leonie names remain consistent with the recorded dialogue. Training-city geometry is unchanged.

## Assets and rendering budget

`public/characters/manifest.json` records exact generated file sizes, hashes, triangle counts, joints and clip durations. There are two bases and four asset variants:

| Variant | Triangles | File bytes |
| --- | ---: | ---: |
| adigun-man | 15,256 | 1,678,692 |
| behulah-woman | 18,086 | 1,902,532 |
| adigun-man-mobile | 4,876 | 874,112 |
| behulah-woman-mobile | 5,782 | 954,236 |

Desktop loads the two standard models, approximately 3.58MB together. Coarse-pointer devices load only the two compact models, approximately 1.83MB together, and use simpler diffuse lighting. Both variants retain a 65-joint rig and five licensed clips: idle, walk, jog, talking and interaction. Original Adigun shirts, Behulah trousers and Oluwole shoes cover the source bases; concealed skin is removed. Hair is tinted dark, images are reduced/deduplicated and skin albedo is compressed. Scripts reproduce geometry/texture/animation conversion from the official free source archives; no paid edition is used. See [character credits](../public/licenses/characters.md).

The player and nearby crew use the detailed rigs. At most eight nearest ambient pedestrians inside 35m use rigs on desktop; phones use two. Crew detail ranges are 42m on desktop and 28m on phones. Distant figures retain the existing procedural representation. Actor identity, source positions and traffic/walking simulation are not teleported or replaced by the detail selector. Rig objects are pooled by base type; unused pool members are detached and do not animate. Stats report loading state, actual model variant, active/allocated rigs and each active clip/time. Detailed mode is not reported ready before both real assets parse.

## Animation and controls

Walking/jogging follows actual player/pedestrian speed, with idle when stationary. Skinning and animation operate on cloned skeletons with shared geometry/textures. Animation rotation is retargeted to each rig; only bounded pelvis bob is copied, so animation root motion cannot move the physics position. The on-foot chase camera is lower/closer; existing source-building camera collision checks remain. NPCs nearby turn toward the player. Name labels are smaller at close range.

The actual playing recording sets the speaker's talking clip. The selected speaker can animate behind the conversation while player, traffic, weather and mission clocks remain paused. Conversation Pause holds the same rig time, Resume continues it, and Stop/close/language cancellation clears the speaker. Successful Harbor handoffs can play an interaction gesture. This does not claim lip synchronization, face capture, a physical case transfer or smooth vehicle-boarding animations. Audio recordings and their language labels are unchanged; text remains available in all four brand languages. All new failed-download messages have en/de/yo/pcm text. A failed asset request retains the existing playable low-detail figures and reports a reload option.

## Verification

Three focused pure tests validate generated hashes, binary/accessor bounds, clothing materials, five normalized/finite motion clips, bounded pelvis translations, model budgets, deterministic nearest-pedestrian selection without state mutation, and four distinct download-error messages. Existing simulation/save/economy/language/audio checks remain required.

The character browser suite loads real versioned GLBs, uses keyboard walking and touch driving/exit, observes actual idle/jog/talking clips and a closer camera, verifies audio Pause/Resume/Stop against rig time while mission/ambient clocks remain held, measures phone HUD/overflow, and deliberately fails model transport to verify truthful fallback. Live receipts are added only after publication and actual public verification.

Initial software-renderer evidence recorded a substantial cost for full rigs on a phone layout; compact geometry and diffuse materials were added in response. The initial and final controlled samples are retained separately in `docs/previews`. Startup-inclusive frame-time averages must not be presented as steady rendering, and SwiftShader measurements do not establish physical-device FPS. Approximate city facades, two shared stock character bases, distant procedural figures, limited speech languages and missing facial/boarding animation remain explicit limits. This release does not complete the wider GTA-style/world specification.

## Published receipt

PR #16 merged as `76c8e0fb29a493e7fa9a8d79a5957bc8cedbfcc2`; CI run 49886325830 passed 59 pure tests and all nine browser suites. Pages run 49889133675 succeeded. The exact public release and 88 game files were verified byte for byte, followed by three real public browser checks without uncaught errors. See `docs/previews/characters-live-files.json`, `characters-live-browser-evidence.json` and the three `characters-live-*.png` captures. The phone HUD measured 12.99% with no document overflow. Local acceptance additionally exercises an intentionally failed asset download. These results validate this finite increment, not a fully realistic worldwide game or native-device frame rate.
