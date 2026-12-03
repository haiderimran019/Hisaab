# Public obligation references — SQL review

Owner correction, 1 November 2026: company-only RLS protects the opaque encrypted workspace. A customer's per-record jurisdictions and personal obligation rows never become server rows.

The applied migration is `supabase/migrations/20261101150037_public_obligation_reference.sql`. It creates only published-law metadata, enables RLS, grants read access to `anon`/`authenticated` **only for verified entries**, and gives no client write policy. Reviewer initials/date are required to publish a row. A rollback script is alongside this note. No seeds are fabricated; no provincial reviewer is available yet. Applied to hosted project `smdyzfqhborabxqslkye` on 1 November 2026 (migration `20261101150037`). Transactional synthetic checks verified reviewed-only reads and client write restrictions; all synthetic rows were rolled back. The table remains empty. Security advisor returned no lints.

Clients should download a whole approved reference version or use its bundled cache. Never query by a customer's record, company or selected province. `src/obligation-reference.ts` holds the schema and an intentionally empty bundled catalogue. `obligationCandidate()` constructs a private candidate, never writes it; adding it to the encrypted workspace requires an explicit user decision.

Do not connect provincial customer obligations to the server push queue. Local calendar files can carry the user's dates after export; existing generic push can ask them to review their books without revealing a province.

Province-scoped member access is deferred. It requires a separately designed data key per jurisdiction and per-member key wrapping, not plaintext jurisdiction columns or pretend row-level isolation over one ciphertext.
