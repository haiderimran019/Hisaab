# Phase 2 — localhost review candidate

1 November 2026. Branch `codex/hisaab-phase1`; no commit, push or public UI deployment. The approved decisions in PHASE2-BRIEF.md control this candidate. This report separates local implementation from operational readiness.

## Implemented locally

- Four destinations (Money, Tax, Pack, Settings), persistent desktop rail/context panel and phone navigation/composer. Record lists, source sheets, financial proposal review, chart drill-down and bounded delete Undo remain reachable. Source-sheet lazy loading retains keyboard focus, Undo accepts pointer taps, and table headers no longer obscure row actions.
- Existing brand hue retained; frozen theme tokens, self-hosted Figtree and IBM Plex Mono, consistent Pakistani money grouping and dated provenance. English default and a lazy Roman Urdu catalogue; unreviewed tax/legal strings stay English. Legacy string migration is incomplete.
- Deterministic read-only answer cards, source records, scope/refusal rules and basic finance explanations. No model arithmetic. Local JSON-report comparison does not assert document authenticity or save records.
- Explicit memory candidates with accept/edit/reject; confirmed memories stay in the vault. No automatic learning or training from user chats.
- Encrypted per-record jurisdiction labels, year-specific registration declarations, client filtering and reviewed-only local obligation calendar. Label backfills require confirmation and change no financial amounts or federal calculations. Metadata changes invalidate Pack review where relevant.
- Provider-neutral Gemini adapter and disabled second-provider stub; conservative atomic quota/budget reservation tests. Hosted assistant remains disabled and unreachable from the application entry graph.

## Company access decision and hosted change

Section 7.3 and Decisions taken now state company-only RLS over one opaque encrypted workspace. Customer jurisdictions and private obligation rows remain inside that ciphertext; the server cannot filter or authorize individual provinces. Province-scoped member access is deferred to a separately designed per-jurisdiction key and per-member wrapping scheme.

Applied `20261101150037_public_obligation_reference.sql` to Supabase project `smdyzfqhborabxqslkye`. The new reference table contains published-law metadata only, with RLS and reviewed-only SELECT for anonymous/authenticated users; client INSERT/UPDATE/DELETE privileges are absent. Synthetic transactional checks were rolled back. The table is empty because no practitioner-reviewed seeds have been supplied. Post-migration security advisor returned no lints. Existing company policies were unchanged. Local rollback SQL is in `docs/proposals/phase2/`.

The client has a typed empty bundled catalogue and pure reference-to-private-candidate conversion. Whole-version remote reference loading/cache is not connected yet; do not describe the empty reference store as a live deadline service.

## Verification

- 413 app tests; 75 service tests.
- Build passes TypeScript, privacy/IRIS document consistency, plain-language and contrast checks, model/fixture release-graph exclusions, shell-size and overflow gates.
- Initial shell 193.9KiB gzipped including initial fonts, under the 200KiB gate.
- 108 viewport/theme/locale combinations checked for horizontal overflow (320/768/1440px).
- Axe checks 16 core states plus 200% text stress. Eight interaction cases pass and cover keyboard chart filters, source panels/sheets, confirmation/Undo and long record values.
- Ten synthetic workspace fixtures match published `f37f897` estimates, receipt settlements, business costs and reconciliation exactly.
- Runtime dependency audit: zero vulnerabilities at this check. This is not a penetration test.

Screenshots and JSON evidence are in `../outputs/hisaab-phase2/`. These are isolated synthetic browser contexts; no real vault was unlocked or replaced. Local browser preview: `http://127.0.0.1:5173/?qa-fixture=missing-prc`.

## Prepared, not operational

- USD40/month global ceiling and 30 messages/user/month are prepared in the separate Worker relay, which is disabled. Its identity wiring, deployment bindings, paid-model/pricing approval and actual-provider invoice reconciliation remain before activation. No model request was made.
- Weekly spend SQL exists; automatic weekly reporting is not scheduled.
- Public source-change watcher and curated-feed schemas exist; no scheduled watcher, approved feed or offers are deployed. Changes require human rule review and never update tax rates automatically.
- Third-party document reader remains disabled. Only structured local JSON report comparison was added here.

## Gates still open

- Owner review of localhost UI before any publication.
- Human IRIS transcription and practitioner review; unverified codes and provincial liability/deadlines must not be invented. `phase1:check` deliberately remains blocked on unverified IRIS evidence.
- Paid Gemini billing, current provider/privacy terms and server-side key/config review before activation. Paid terms exclude model training but do not promise zero safety/legal retention.
- Native-language review, full legacy-string migration, physical Android/Safari keyboard/gesture checks, colour-vision-deficiency review and normalized font fallback metrics.
- First-visit offline behavior, real-device 3G performance and Lighthouse targets have not been established by the desktop headless checks.
- This work does not establish completion of the earlier expanded age/consent/legal/admin-metrics scope. Legal drafts require human review. Do not call the product production-ready from these local results.
