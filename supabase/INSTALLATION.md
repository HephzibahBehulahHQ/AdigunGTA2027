# Existing installation — do not replay

Root reviewed and installed the exact bytes of `migrations/20261220120500_adigungta2027_product_accounts.sql` on the existing HQ project `fqcbfnktdvqojyezxeis`.

- Provider migration: `20261220124650_adigungta2027_product_accounts`.
- SQL SHA256: `2138ee430fbc18adc977f370b6bffc937878389100f25fa8bd01fa296c4c17d8`.
- Production and preview each contain three RLS-protected tables, no direct anonymous/member table access, and authenticated-only session revoke.

The repository proposal filename and provider-assigned migration version differ. They describe the same verified SQL. Do not execute the proposal again, batch-push it, or repair shared migration history without central review. The SQL file remains immutable so its reviewed hash and the paired product normalisation proof remain verifiable.

No protected Worker secret/proof hash, public route or UI activation was provisioned by this installation. The existing game and publisher remain unchanged. Review `../development/account-rollout.md` for the remaining setup, native ownership, cloud/save and real two-owner acceptance gates. Private schemas must not be added to public PostgREST exposure.
