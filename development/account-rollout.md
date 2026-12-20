# Product-owned account foundation — review only

Base: `694904a36b73cb63997136e0df2ac52d74b2f0f9`. The HB account-and-saving standard 20December2026v1 and hallo/account-login-proposal are documentation references only; neither is a runtime/build dependency. No game content, engine, artwork, generated deployment file or current publisher was modified.

## What the source does

The independent Worker implements genuine product-password registration → provider email OTP → account created, then a separate password + fresh OTP sign-in. Recovery requires a fresh email code and does not auto-login. HttpOnly encrypted sessions contain the verified UID/provider token, random epoch and provider-bounded expiry. Restore revalidates the provider user and this product's live provider-session binding; no credentials appear in response JSON. Unknown legacy sessions cannot act as verified users. Guest trial cookies have one signed absolute four-minute deadline, unchanged by reload. A public per-attempt challenge identifier binds begin/verify and resume to the same sealed challenge; cross-tab replacement or a missing identifier is rejected before contacting the provider. Credible provider Retry-After headers are forwarded, with no fabricated countdown. Any future guest import must bind only to the provider-confirmed email and current challenge, never to an unverified typed address. Streamed request limits, Origin checks, product-specific password proofs, pre-email rejection of incomplete secret/HTTPS configuration, rate limiting, compact cookie-size limits and truthful remote-revocation acknowledgement are included.

The atomic SQL proposal creates only this product's production/preview private account schemas. Product membership, password hashes, verified provider sessions and trusted Worker proof hashes have no direct anonymous/authenticated table access. Own fresh OTP/password checks establish product sessions; provider expiry, deletion, confirmation, revocation and mismatched subjects deny access. Production and preview memberships are separate. Public RPCs do not confer arbitrary user-ID authority. The proof value and session credentials must never be published.

## Verification

Nine actual Worker transport tests pass using explicitly synthetic provider responses, including registration/separate sign-in/recovery, immutable guest lease, stable owner/session restore, false/legacy logout acknowledgement, streaming cancellation and real Set-Cookie byte limits. The disposable pinned PostgreSQL16 harness tests actual grants, A/B subject isolation, separate preview membership, provider JWT expiry, confirmation, revocation and own recovery. These fixtures are not real hosted email/identity/privacy certification.

## No live changes / outstanding release gates

Root's read-only discovery found no GTA/FIFA schemas on either existing Supabase project. Root independently reviewed and installed exact SQL SHA256 `2138ee430fbc18adc977f370b6bffc937878389100f25fa8bd01fa296c4c17d8` on HQ `fqcbfnktdvqojyezxeis` as `20261220124650_adigungta2027_product_accounts`. DO NOT REPLAY the proposal migration. Root verified each production/preview schema has three RLS tables with no direct anonymous/member access, and authenticated-only revoke. No Worker or route was deployed. `wrangler.accounts.toml` deliberately has no public routes, workers.dev or preview URLs; its proposed rate-limit IDs need central collision review. The live static Pages game remains unchanged.

Before activation, root must configure product-owned protected `ACCOUNT_SECRET`, a distinct 72-character `ACCOUNT_RPC_PROOF` (store only its hash in the private database), public provider URL/key, and review limiter namespaces. A same-origin account route must be explicitly configured without replacing the game publisher. No new paid service/project is proposed.

The native four-locale themed account UI, owner-scoped game save adapters, unknown-legacy quarantine, explicit project naming/browser/native-file destinations, profile/image and real cloud project CRUD still need implementation and native tests. Existing game saves are not claimed account-isolated or cloud-backed. No fake account/cloud buttons were added. Two real controlled accounts and actual hosted denial tests are required before privacy certification. External game work must be fetched and preserved before integrating any account entry point; no uncoordinated deployment is permitted.


## Account-only native UI / storage candidate (not activated)

Integrated external game main `ba277b6ab028dfbd0993143ce332fa351cef859e` normally, preserving the incident/watch and driving releases. New product-local bootstrap and four-locale accessible modal implement actual begin/verify/created/fresh-sign-in/recovery flows against the product API. Restore explicitly sends `allowStart:false`, never requests another email or silently starts a trial. Pending verification resumes its server challenge identifier. Inline errors preserve native saves. A synchronous local denial plus denial-only host cookie precedes remote logout; server session checks honor that cookie and only a fresh verified sign-in clears it.

All 21 native storage consumers receive only a persistence adapter import; their gameplay/engine/content logic is unchanged. The immutable document lease scopes native keys to the freshly verified UID, suspends for foreground/BFCache checks, and permanently rejects an owner or session-epoch change until a fresh document. Old callbacks cannot follow A→B→A into a new account. Unknown existing keys are retained but never read, previewed, imported or assigned by this adapter. Browser storage errors propagate to the original native save-error handling. No global Storage/RAF/timer monkeypatch is used.

The account feature is explicitly compile-time **OFF** in `vite.config.js`. With that setting every original scene runs and saves as before; the new modal is not shown and existing private-game account isolation is **not** claimed live. The unrouted account Worker config remains unchanged. This bounded candidate must not be enabled until the API and additional native acceptance gates below pass.

Measured checks: 22 Node tests pass (existing nine actual Worker transport tests plus controller, immutable storage lease, all-entry integration and complete four-locale copy). A real Chromium DOM/localStorage test passes restore→offline logout→reload denial→fresh synthetic B OTP→no A native save, four locale controls in both inherited color schemes, concealment of dynamically added/late native HUD nodes and no mobile overflow. Its account transport is explicitly synthetic; this is not live email, real two-account proof or full 3D-game privacy certification. It caught and fixed the browser required-password validation that initially blocked OTP submission after the password had been cleared. The normal complete game suite remains mandatory in hosted CI; local sparse checkout lacks some original MP3 assets and installed Three.js, so that full local attempt did not pass and is not reported as passing. No dummy assets were substituted.

Remaining before activation: real protected Worker provisioning and same-origin route; genuine timed guest-lease/native memory lifecycle; actual original-game A/B/A and input/audio/state suspension coverage across all 19 scenes; explicit named native project destinations/rename and computer file picker; profile/avatar and real private cloud CRUD; real controlled two-account hosted authorization and remote-revocation checks. The present browser test exercises the actual account modules and actual browser storage against a small native-storage test surface, not the original 3D simulation. Existing game tests and source assertions remain intact. No migration is replayed and no mail is sent by these fixtures.

The lease also schedules concealment at the actual provider-bounded expiry, without waiting for another autosave/focus. Browser-storage getter failures cannot prevent rendering the truthful account error UI. Native element visibility and inert states are restored exactly after successful same-owner revalidation.

The repository requires committed main/root Pages outputs to match its exact Vite build. The first hosted full game source/unit suite and Vite build passed; `check:pages` then correctly rejected the unstaged account-entry outputs. The account workflow produces a small genuine generated-pages artifact for staging; large public game assets remain unchanged. No check is weakened or bypassed.

Staged genuine generated HTML/JS/CSS from hosted account workflow `50644967029`, artifact `17373886572`, source `1e895c5686d30b3231c63f66d25d1d0fdc2d5e1b`. The original public asset revision matches; no public photos/maps/voices/characters were modified. Exact-current-source `check:pages` and all original browser groups must pass before any merge. Follow-up account-only copy/form clearing is also tested: signed-in views hide obsolete verification inputs and changing locale immediately translates the current status.

Artifact provenance: workflow head `1e895c5`, actual GitHub synthetic merge `e62ae58312537dec6fb4bca7bf7f290d26117c70`, with parents external-main `6ffbc8b25074b110e9bda36b45804167192fe7e3` and account-source `1e895c5686d30b3231c63f66d25d1d0fdc2d5e1b`. ZIP SHA256 `d6717efea1983c61e22901710f48110fdafd164f6b46b80333de2be024a41e57`. Latest external street-visibility source was then merged normally. Generated-only merge conflicts were resolved using that genuine combined build artifact; no gameplay source was selected away. Exact-current-source gates must still pass.

## Next native lifecycle slice — not activated

Finite guest leases now have document-owned memory storage only. They never touch persistent private/unowned native keys, cannot resume another document's guest memory, and cannot silently become an account save or acquire prior owner data. Foreground responses can shorten but never extend the original document deadline; invalid, expired or overlong replies deny play. The controller starts a guest lease only through its explicit start method; restore still sends allowStart:false. This groundwork is not yet a complete guest UI/import/cloud implementation.

Account opening/suspension delegates to each scene's existing pause/menu button, preserving its own simulation/clock rather than monkeypatching RAF or gameplay. Static audit covers all 19 source entries; actual per-scene pause and input/audio-state acceptance remains required. These source changes are separate from the frozen bounded release candidate and do not activate accounts, routes or provider mail.


### Native entry timing correction

A delayed-import Chromium regression reproduced a real OFF-mode ordering difference: the dynamic wrapper could fire DOMContentLoaded before original native handlers were ready; the original static module correctly waited. The product-local Vite HTML transform now retains every original static module entry when the canonical source flag in `scripts/account-entry.mjs` is OFF. Enabled account builds retain the gated entry. No environment variable can silently enable it. The original simulation/engine is unchanged.

For enabled account mode, native UI remains concealed until the actual engine module promise has completed and the originally verified UID/session epoch is still current. A late A engine completion after foreground revalidation as B cannot reveal A. Failed native imports stay concealed and offer reload. Targeted Node and actual Chromium tests verify all 19 OFF/ON transforms, delayed-module DOM readiness and held engine load across an account change. Full native game and exact-build gates remain mandatory for the new source; prior green results are not relabelled.

The timing-fix outputs were compiled using the actual locked Vite toolchain from source `0b0640f101445f2c07dc7dae6c985fca20775813`. To fit the local workspace, the temporary build skipped copying unchanged large public assets and reused their independently verified `88c4521fe9f122cade55` revision after checking the public Git tree was unchanged. This temporary config is not committed; normal hosted Vite/full public hashing and unchanged exact Pages check must independently reproduce all outputs before release.

The entry timing regression now runs through an actual Vite dev-server HTML pipeline and delayed network module, rather than only testing string replacement. The transform is explicitly a pre-HTML hook, before Vite builds its module graph. Actual production output is also checked locally for the original static main entry and absence of an OFF-mode bootstrap chunk.


### Typed native training project groundwork (UI not yet wired)

The next source slice uses the ORIGINAL training-game version2 snapshot/validateSave functions, with a strict typed internal envelope. Device files contain the original native save JSON, so the existing game importer can reopen them; no invented generic document is substituted. Picker invocation is synchronous from the caller gesture; cancel does not trigger a download/browser write, and stale-owner checks abort a pending file before commit. Titles are required and filenames handle Windows reserved names and UTF-8 byte limits. Four locales cover the native file chooser description.

The one read-only main integration import and registerNativeProjectSource(()=>snapshot(state)) call make current unsaved native state available to account-owned saves. They do not change simulation, render, controls, geography or game state. Captures bind the verified owner/epoch/guest continuity; suspension invalidates pending operations, while a fresh same-owner verification can capture again. This remains groundwork: named browser storage/UI, cloud/profile, actual native OS chooser focus/revalidation and the other scene adapters are not yet certified or activated.

Native pause is requested before storage suspension so existing menus can read their own data; a pause/UI failure must still suspend access and attempt remote logout. Signout copy distinguishes confirmed remote revocation, unconfirmed revocation and unavailable local lock storage without retaining a signed-in status. Forty-one focused Node tests currently pass for this separate source slice; real hosted two-account authorization and all scene-specific acceptance remain pending.

The proposed extra main snapshot registration was subsequently removed: account code now consumes the game’s EXISTING read-only __ADIGUN_DIAGNOSTICS__().state contract after native load. Thus every native game consumer again differs only by its original storage-adapter import; no new game hook or gameplay/test change is required.


### Frozen next-slice inventory (review required)

Forty-four focused Node tests and a real IndexedDB browser fixture pass for these account-only modules. The browser test verifies stable rename IDs/new copy IDs, stale-delete rejection, A/logout/B/A namespace isolation, transaction abortion on suspension, truthful storage denial and retained/unread unknown legacy data. Named records use the original native training schema; writes acknowledge only transaction completion. This is local browser storage, never a computer file or cloud claim.

Known current-document guest drafts can be exported read-only after expiry via a non-serialised continuity capability; this grants no play, cloud access or account authority and is invalidated on account transition. Guest UI/navigation/adoption remains BLOCKED for policy review: per-document RAM intentionally quarantines reload/duplicate, but existing connected-region page transfers require a deliberate preservation design. No game function is disabled or silently changed.

The coordinating Root reviewer became unavailable. No replacement approval/signature is assumed, no migration/provider changes are made, and this follow-up is not merged or activated. The separate PR55 candidate remains frozen at 998a35b, with normal game validation blocked by the unchanged mobile vehicle-motion cash assertion on attempts1 and2. Existing gameplay/tests remain untouched; no further blind reruns.

### Upstream integration after the exact failed retry

Normal run50648145665 on account head998a35b failed its unchanged mobile vehicle-motion cash assertion on attempts1 and2; every other26 job passed. No further retries or account-authored gameplay/test changes were made.

The independent game owner subsequently published road-guidance PR61/main9240ca570d58c1180b0f03301b5a301f2dfcd060. That upstream change includes a bounded mobile pedal-duration fixture, retains the cash assertion and adds vehicle/wanted assertions. It is preserved by a normal upstream merge, not a local test relaxation. New full validation is required for the integrated account source; old successes are not relabelled. Game source consumers differ only by their storage-adapter import, and the vehicle test/simulation/incident code match published upstream exactly. Generated-only merge conflicts were resolved with published upstream outputs before regeneration from the combined source.

Coordinating Root review is currently unavailable. No Root approval is assumed and no merge/deployment/provider activation is performed on that basis.
