# Step 0 — Ink & Brass + consent layer

Status: REVIEW ONLY. 1 November 2026. No consent migration, new legal gate, analytics tracking or Ink & Brass UI has been applied. This brief supersedes the Muse/Figtree visual contract. It does not authorize changing financial, tax, encryption or reconciliation algorithms.

## Current implementation

- Vite 7 + TypeScript, not React. `src/main.ts` owns page state, rendering, drawers, chat and event wiring. `ui-home.ts`, `ui-analysis.ts`, `ui-statements.ts`, `ui-privacy.ts` render HTML strings. Build reusable string-rendering components rather than replace the framework.
- Styling: `tokens.css` roles + compatibility aliases, `style.css` controls, `studio.css` shell, `print.css` paper. Current Figtree/blue palette is the previous approved design. Theme selection is in `theme.ts`; HTML meta theme colors are static.
- Routes are in-memory pages. `/design` needs a location-aware entry that works under the GitHub Pages `/Hisaab/` base; use `?view=design` as the reliable static-host entry, with a development `/design` alias. Legal pages use versioned local markdown and a sheet.
- Home uses `estimate(...).balance` for money still to keep aside. Tax currently headlines `estimate(...).reserve`, the amount before withholding. This is the reported mismatch. A read-only presentation selector will use `balance` on BOTH headlines and show `reserve`, `paidExport` and `paidLocal` separately without changing `estimate()`.
- PDF is local, lazy-loaded jsPDF; current pack is flattened text painted to a canvas. Reports use `exports.ts`, CSV and lazy-loaded write-excel-file. Replace document layout only; keep report data and totals.
- Auth: Google OAuth/PKCE through Supabase; `cloud.ts` lazy-connects, keeps session metadata in tab storage, and synchronizes encrypted envelopes by revision. Google sign-in does not decrypt the workspace. No Gmail scope is requested.
- Live public tables: companies, company_memberships, encrypted_workspaces, company_invitations, push_subscriptions, ai_rate_limits. All have RLS. Private operational tables hold push config and account deletion guards. Profiles, versioned consents, legal documents and product analytics do not exist yet.
- Work started BEFORE this expanded brief: invitation/role/deletion and reminder-queue backend changes were applied and tested using synthetic users. The associated frontend remains uncommitted/unpublished. This work must be reconciled into a separate reviewed commit; it is not the proposed consent migration. Synthetic Auth accounts were removed. The published frontend is still commit f37f897.
- Current app checks: 222 unit tests passed after that in-progress work. Build passed. Hosted free-model requests still fail upstream or fail checked-output validation; do not call hosted AI reliable. Browser checks are intentionally excluded because the user chose code/backend checks only.

## Scope boundary

The UI track will not modify core.ts, reconciliation, vault cryptography, existing Supabase queries or membership RLS. The separately requested consent/backend track adds reviewed tables/RPCs and post-login gates; existing OAuth mechanics and company isolation remain intact. No consent SQL is applied before this proposal is reviewed.

Account identity/consents are USER scoped across the user's companies; legal documents are shared reference data. These are not company financial tables. Customer books stay encrypted and company-scoped. Analytics contain no org/company financial fields.

## Implementation commits, after review

| Commit | Files / work | Acceptance |
| --- | --- | --- |
| 1. Tokens and primitives | tokens.css, theme.ts, index.html, style.css, studio.css; new ui/components.ts and ui/sheets.ts; locally bundled Inter, Source Serif 4 and Noto Sans Arabic subsets; docs/design-system.md | Both themes, focus/contrast, 360px and 200% zoom; Google sign-in asset retains official branding |
| 2. Presentation and language | format.ts, new presentation/tax-summary.ts, i18n/en.ts, ur.ts, roman.ts, locale.ts; main.ts, ui-home.ts, ui-analysis.ts | Shared tax headline; money formatter whole/detail modes; all UI strings extracted; Urdu RTL and numeral preference |
| 3. Main surfaces | main.ts, ui-home.ts, ui-analysis.ts, ui-statements.ts, studio.css | Chat-first home, summary buttons, tappable source bars, persistent desktop sidebar, grouped records/chats, sheets/skeletons and clear offline/error states |
| 4. Document presentation | pack-pdf.ts, print.css, pack preview only, exports presentation | Cover/period/date, tabular tables, local embedded fonts, per-page disclaimer and page numbers; report-function totals unchanged |
| 5. Legal foundations | reviewed up/down SQL promoted via Supabase CLI migration new; legal markdown + manifest; new legal renderer and onboarding/age.ts | Draft documents cannot become mandatory live contracts; schemas/RLS/rollback tested in isolated DB first |
| 6. Onboarding and rights | new onboarding/state.ts + ui.ts, consent.ts, legal.ts; targeted cloud post-login coordinator; account-delete function integration | DOB transiently validated server-side; adult flag only persisted; legal versions checked after login; granular optional consent; encrypted export and own-account deletion |
| 7. AI and consent enforcement | finance-chat gate; assistant labels/proposal presentation; Settings AI toggle | Same global opt-out enforced on server AND device; guided mode always available; local guide never described as a model answer; no silent financial writes |
| 8. Metrics and admin | consent-guarded activity RPC + service-only onboarding writer; private admin allowlist + aggregate RPC; admin UI | Opt-out sends no analytics; operation-only last-seen separate; no raw IP/UA by default; no client-side admin authorization |
| 9. PWA and quality | manifest, maskable icons, offline-build, theme-color, design gallery; tests/format, age, consent, analytics; SQL isolation tests; visual fixtures | Existing tests/build/audit pass per commit; before/after captures and visual regression; measured Lighthouse targets, not invented scores |

## Flow decisions

Use the latest detailed sequence: Google → DOB → country/currency/language → account type → legal consent → AI notice. One idea per screen; progress dots group these into Identity / Profile / Choices. Tax year and income scenario are a later optional setup sheet; do not make these additional signup blockers. Account type can be skipped and changed later. DOB, country and required consent are the mandatory inputs; language/currency have editable defaults.

- Google cancellation, network failure, loading, expired session and offline each get a designed state and one recovery action. The local demonstration remains reachable offline. Cloud signup cannot complete offline.
- Ask DOB using a date field, validate calendar date server-side, then discard it; store only `age_verified_adult=true` and `age_verified_at`. No birth year is needed. Do not trust a client-supplied adult boolean. Under 18: no profile/consents, no DOB logging, sign out. Google may already have created an Auth identity: its cleanup/retention needs an explicit reviewed policy; never silently delete an existing adult's books because of one DOB entry.
- Use the Pakistan date for age boundaries. A 29 February birthday in a non-leap year needs a documented policy before release; propose 1 March pending legal review. Test exact 18th birthday, the day before, invalid/future dates and leap years.
- Country defaults from locale only as an editable guess; no location/IP geolocation. Validate against a bundled ISO alpha-2 allowlist server-side. Currency preference does not silently convert books; existing source currencies and PKR tax calculations remain authoritative.
- Non-Pakistan country selection does not imply foreign tax support. Business profile means bookkeeping; existing individual-freelancer rules do not become company/AOP calculations.
- Terms + Privacy required unchecked box with independent versioned decisions. Analytics and marketing are separate unchecked boxes. AI notice is an acknowledgement, not permission for all future transmissions; exact request previews remain.
- Seed legal versions as DRAFT. Publishing after legal review is a separate owner action. A new published Terms/Privacy/AI-notice version gates connected features on next login; optional consent never becomes required. Users can withdraw optional consent even when a newer required document awaits acceptance.

## Data and security design

Proposed SQL: `001-consent-foundation.up.sql` and matching `.down.sql`. These live OUTSIDE `supabase/migrations` and are not part of deployment.

- profiles: adult verification, country/currency/language, account type, AI switch, timestamps. Validated onboarding writes only from a server handler after Auth.getUser; browser cannot set adult status or last-seen arbitrarily.
- legal_documents: versioned content URL/hash, draft/published status, effective date and current marker. No client writes. Published content is immutable; corrections use a new version.
- consents: append-only typed decisions tied to document version/hash. Server-stamped times; withdrawal adds a row. UA and IP hash nullable and NOT collected by default. A stable IP hash is still linkable data, not anonymous data.
- product_activity: only signup, first_record_created and active; one active row per user/day, server timestamps, AI-on boolean. No arbitrary payload/JSON. Insert RPC checks current analytics opt-in and required legal acceptance. No backfill from before opt-in.
- Operational last_seen updates only during an actual authenticated service operation, at most once per Pakistan day. It is excluded from analytics/retention computations for opted-out users.
- Private admin allowlist uses database state, not user_metadata. Aggregate metrics show coverage and mature D1/D7/D30 cohorts. Total registered users is an operational count; DAU/WAU/MAU and retention use consented events.
- Proposed raw analytics retention: 90 days; service cleanup job to be reviewed. No universal legal retention obligation has been established. Account deletion removes identified profile/consent/event rows by default. Retain anonymised proof only if legal review identifies a specific obligation and a separate de-identification design.
- Account export must include account profile, consent decisions, consented activity, membership metadata, locally decrypted books/chats/memory and files. Keep plaintext exports behind an explicit user action. The owner cannot decrypt cloud books on behalf of users.
- Account deletion cannot erase another company's books or colleagues' exported copies. Delete or transfer owned companies first; revoke sessions/reminders, delete own identity and cascaded account rows. Existing copies/backups and provider backup retention need truthful disclosure.

## Risks and human decisions

1. Draft legal text needs operator identity, contact/address, governing law, retention and counsel approval. These files are starter text, not a claim of legal compliance.
2. The free provider currently lacks reliable successful inference. Keep local guided help, do not loosen privacy or enable paid fallback. Provider/host choice remains a launch dependency.
3. IRIS codes cannot be manufactured by a redesign. Need the exact tax-year return screen or final official form. The located TY2026 SRO 835 document is explicitly a draft; do not publish its codes as verified final mappings.
4. Gmail read-only access is a restricted Google scope. Keep it separate from basic sign-in, with a verified consent screen and narrowly reviewed import/token lifecycle; it is not enabled by these migrations.
5. Existing rendered UI before/after screenshots and Lighthouse require permitted browser access. No new screenshots or scores will be claimed from backend tests.
6. Data-bearing rollback needs a backup and recovery plan. The down file removes only new objects; schema rollback does not recover erased rows and never rewrites existing financial/company tables.

## Diagram

```mermaid
erDiagram
  AUTH_USER ||--o| PROFILE : has
  AUTH_USER ||--o{ CONSENT : decides
  LEGAL_DOCUMENT ||--o{ CONSENT : versions
  AUTH_USER ||--o{ PRODUCT_ACTIVITY : opts_in
  AUTH_USER ||--o| PRIVATE_ADMIN_ALLOWLIST : may_have
  AUTH_USER ||--o{ COMPANY_MEMBERSHIP : joins
  COMPANY ||--o{ COMPANY_MEMBERSHIP : isolates
  COMPANY ||--o| ENCRYPTED_WORKSPACE : stores
```

## Checked primary sources

- Google button branding: https://developers.google.com/identity/branding-guidelines
- Google Gmail scope classes: https://developers.google.com/workspace/gmail/api/auth/scopes
- OpenRouter retention settings and legal/security exceptions: https://openrouter.ai/docs/guides/features/zdr
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
