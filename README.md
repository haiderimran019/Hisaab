# Hisaab

> Unpublished Phase 2 candidate: [implementation and verification report](docs/PHASE2-REPORT.md). The localhost interface differs from the public release described below; hosted AI remains disabled.

**Free, private bookkeeping for Pakistani freelancers.**

[Open Hisaab](https://haiderimran019.github.io/Hisaab/). No purchase, GitHub account, API key or sign-up is needed. Start with the labelled demo, then create an empty encrypted workspace with a passphrase. Each browser holds its own separate workspace.

## Current release

- Muse-inspired chat interface, light/dark themes, self-hosted Figtree, pinned composer and direct record navigation. Income and expense graphs, source-linked analysis and latest-five record previews.
- Guided finance chat works without a model. English, Roman Urdu and Urdu routing; PKR with lakh/crore input, DD/MM/YYYY display, July–June tax years.
- “I got paid $500” or “bijli ka bill 8000” opens a prefilled review form. Missing settlement rates and evidence are never guessed. Chat changes become Confirm / Edit / Reject proposals; conflict-checked undo and activity are encrypted with the workspace.
- Local income, expenses, invoices, statement CSV import, user-confirmed classification and reconciliation. Existing money/tax/reconciliation calculations remain deterministic.
- Monthly, client, source, category and account analysis; duplicates, unexplained balances, unmatched Sent invoices and unusual charges. Saving estimates use the customer's own records, with sources and review actions.
- Local Filing Pack PDF; Excel, CSV and PDF report exports; existing tax worksheet JSON. Chat document cards preserve a snapshot and offer local preparation, download and native file sharing where supported. Invoice printing remains available; an invoice-specific PDF from chat currently needs a single invoice in the selected year.
- Encrypted current/recent chats, editable profile memory, and user-provided IRIS codes labelled **From you, not verified**. Removing an IRIS memory removes its dynamic presentation from help answers. No verified IRIS code is fabricated.
- One reachable assistant path: deterministic guided local tools. Hosted chat, on-device Qwen and the developer model gateway are excluded from the application entry graph. No free inference provider is a product dependency.
- Settings offers an offline app-shell download and local calendar reminders for monthly statements and statutory filing dates. Calendar software controls notifications. Check FBR for extensions.

## Run and check

```sh
npm ci
npm run dev
npm test
npm run build
npm audit --omit=dev --audit-level=high
node --import tsx --test server/test/*.test.ts
npm run preview
```

The production build is static and publishes through GitHub Pages on a push to `main`. AI, PDF and Excel code are loaded on demand. `dist/` contains the generated site and offline shell worker.

## Privacy and tax boundaries

Records, chats, memories, file snapshots and proposal activity use the existing AES-GCM vault. The unsaved demo lives in memory. Locking clears decrypted state and terminates the on-device model. Back up the encrypted workspace; a forgotten passphrase has no publisher reset.

`Never touch the network` blocks optional account/sync and reference-rate requests. Guided tools work offline without a model download. No browser API key or private-data training endpoint exists. Personal history is context, not automatic shared-model fine-tuning.

Tax answers use the checked application rule register for supported TY 2026/2027 scenarios, with eligibility gates and FBR sources. Estimates need review. Hisaab does not submit returns, pay tax, verify taxpayer status or claim complete current-law coverage. All catalogue IRIS codes remain unavailable until exact tax-year provenance is supplied and checked.

See [SECURITY.md](SECURITY.md), [privacy](docs/PRIVACY.md), [tax rules](docs/TAX-RULES.md), [IRIS map](docs/IRIS-MAP.md), and [design](DESIGN.md).

## Connected web backend

Hisaab now has a provisioned Free Supabase project with company-scoped RLS, Owner/Editor/Viewer database roles, encrypted sync RPCs, company access controls and a scheduled Web Push sender. Account, company and notification controls are in Settings and the sidebar. The frontend uses only a public publishable key; private credentials remain in server secrets.

Google OAuth is configured. A complete live Google browser login still needs verification; current company-client tests use disposable authenticated fixtures. The Phase 1 app build excludes hosted inference and model downloads, so no free inference provider is a product dependency. Guided local tools work offline.

See [cloud setup and boundaries](docs/CLOUD-SETUP.md). Company invitations, roles, confirmed company/account deletion and reminder retries are implemented on the local branch. Automatic key distribution and Gmail imports remain out of scope. Company grouping does not add corporate/AOP tax calculations: the existing tax rules support selected individual freelancer scenarios only.

The legacy `server/` Worker is a separate optional service and continues rejecting plaintext ledger fields. The new Supabase service stores encrypted envelopes and separate account/membership/delivery metadata. Never put personal secrets in the browser bundle or Git.

The editable assistant policy is in `supabase/functions/finance-chat/policy.ts`; local routing is in `src/assistant-contract.ts`, checked explanations in `src/tax-help.ts`, calculations in `src/core.ts`, and verified IRIS retrieval in `src/iris-assistant.ts`. Improve these using reviewed sources and synthetic multilingual tests. Private history is context, not automatic shared-model training.

## Current build order

[The consolidated build brief](docs/BUILD-BRIEF.md) supersedes the earlier redesign/consent plans. Work stays on the local Phase 1 branch and is not published until preview review. Verified IRIS transcription is pending the owner/accountant. Phase 2 connectors do not begin until the Phase 1 gate is met.
