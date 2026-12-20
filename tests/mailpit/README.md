# Isolated GTA account acceptance

Dedicated disposable GitHub runner only; never run the stack locally or against HQ.
The product-local configuration uses Supabase CLI 3.7.0/Node24 and Mailpit. Only
`20261220120500_adigungta2027_product_accounts.sql` and the additive GTA workspace
proposal may enter its fresh migration directory. No linked project, production
configuration, personal mailbox or application runtime from another product is used.

The native harness accepts product-local `GTA_TEST_*` configuration only. Provider,
app and Mailpit URLs must be exact loopback origins. The app and provider proxy
require HTTPS certificates signed by a disposable local CA; Node and Chromium must
trust that CA normally. Never disable TLS verification. New random test-only Worker
secrets/proofs stay in memory; the database receives only the proof hash. Fresh
`@gta-native.invalid` addresses go exclusively to the disposable Mailpit service.

Mailpit messages, codes, passwords, cookies, status output and keys must not be
logged or placed in screenshots/artifacts. The harness must run actual assertions;
skips do not establish acceptance. Stop only this job's unique ephemeral stack with
`--no-backup`. This test-only workflow has no release permissions and does not change
the existing native/account release gates or activate accounts.

Required runner clients: Node24, pinned Supabase CLI3.7.0, Docker on the dedicated
hosted runner, PostgreSQL client, OpenSSL, NSS certutil and the original Chrome.
The setup verifies mounted confirmation/magic_link/recovery templates after Kong
readiness and restarts only its disposable Auth once before testing. The native
case also verifies valid session restoration sends no mail and rejects a stale
A session epoch before any new-project write with B's cookie.
