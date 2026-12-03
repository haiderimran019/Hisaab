# Phase 1 verification — 1 November 2026

Status: **local candidate, not released; Phase 1 remains blocked on verified IRIS transcription.**

The controlling specification is [BUILD-BRIEF.md](BUILD-BRIEF.md). Work is on `codex/hisaab-phase1`; no commit, push or public UI deployment was performed for this candidate. Existing visual tokens and fonts remain. Functional UI changes are available at `http://127.0.0.1:5173/` for review. Older Ink & Brass, onboarding, consent and analytics proposals remain drafts and were not applied.

## Attempted items

| Item | Built | Verified | Still needed |
| --- | --- | --- | --- |
| TY2026 individual-return IRIS map | Separate `phase1:check` launch gate; existing provenance and generated-map checks retained | `iris:check` passes consistency checks; `phase1:check` deliberately exits 2 because 12 required destinations are unverified | User/accountant transcription from a real return, exact path/label/code, reviewer initials and date. User will arrange it. No codes were guessed. |
| Messy workflow verification | Ten synthetic workspaces, source-row accounting, encryption round trips, Pack and worksheet findings | All ten invoice → confirmed receipt → reconciliation → prefile → Pack paths pass. Actual browser PDF downloads generated for every fixture | Real bank/rail export and practitioner acceptance remain unverified. Synthetic tests are not a substitute. |
| Company controls | Frontend invitations, role management, revoke, confirmed company/account deletion; backend retry queue | Hosted SQL isolation/access/queue checks and actual frontend-client module integration checks pass | Controls are unpublished. Google browser sign-in and real-device notification delivery are not verified here. |
| One assistant path | Read-only guided routing; no hosted or on-device model reachable in the new build | Release graph gate, no-fetch routing tests and injected instruction-text tests pass | Legacy deployed hosted endpoint remains for the older public frontend until a coordinated release. Dormant model sources/packages are not part of the built app. |

## Repairs made without changing tax outputs

- `prefile()` inspected copies when checking balances, preventing its duplicate-rescue helper from mutating saved statement classifications during a read.
- Rejected statement rows now retain row/reason/raw evidence in the encrypted workspace, appear in import history and block reliance until reviewed. A confirmed resolution note is explicitly a **User declaration**; it cannot conceal a remaining reconciliation difference or change amounts.
- Partial statement periods produce a review finding and no longer imply full-year coverage.
- Pack JSON, HTML, PDF and tax worksheets carry every prefile stop/look. Receipt realisation, base-confirmation and evidence gaps remain visible with their records.
- Home and Tax display the existing remaining-reserve result consistently, after recorded withholding. Withholding totals use the existing decimal-safe sum.
- Existing PSEB, comparison and FX arithmetic was moved into `core.ts` and called by presentation modules. No rate, eligibility gate, rule version or rounding method was added or changed. All ten fixtures' estimates, receipt settlements, expense costs and reconciliations compare exactly with published `f37f897`.
- A source panel exposes rule version, computed time, rule-register sources and record links. Exports carry the same provenance. Source links do not verify customer declarations.

## Ten synthetic workspaces

All fixtures have the additional `iris-draft` LOOK. A fixture with no automated STOP is still not a practitioner-reviewed return.

| Fixture | Expected findings beyond IRIS | Observed row accounting |
| --- | --- | --- |
| Wrong-order running balances | STOP omitted import rows; STOP reconciliation gap | 2 input, 1 retained, 1 explicitly rejected |
| Duplicate rows | Duplicate excluded from balances | 3 retained including 1 marked duplicate |
| Partial month | LOOK statement period coverage | 2 retained |
| Mixed currencies | Separate PKR and GBP account reconciliation | 2 PKR + 1 GBP retained |
| Missing PRC/evidence | STOP missing evidence; LOOK estimate limitations | 2 retained |
| Refund | STOP human classification of negative line | 3 retained |
| Chargeback and fee | STOP human classification | 4 retained |
| Client withholding | LOOK eligibility; no automatic Pakistani tax credit | 2 retained |
| Unrealised export | STOP banking realisation, confirmed base and evidence; LOOK estimate limitations | 1 retained |
| PKR-only month | No export treatment or reference FX invented | 2 retained |

Fixture identifiers are stable between browser and Node export runs. PDF generation time can differ from the JSON/CSV generation time; each artifact states its own timestamp.

Artifacts are outside the repository at `../outputs/hisaab-phase1/`:

- `workflows/`: ten Pack JSON files, HTML previews, CSV worksheets and `verification.json`.
- `pdf/`: ten PDFs downloaded through the actual local UI, 3–4 pages each; rendered cover contact sheet in `pdf/rendered/contact-sheet.png`.
- `screenshots/`: labelled synthetic local previews, including `pack-390-light.png`, `pack-390-dark.png`, and `company-mobile-dark.png`. The company screenshot is a disabled synthetic preview, not a real customer team.

PDF covers were rendered and visually inspected together; the missing-evidence pack's final-page sources/footer were also inspected. These are the existing text-oriented templates, not a new premium document redesign. The current renderer produces image-based PDFs; searchable text is not claimed.

## Checks

| Check | Result |
| --- | --- |
| `npm test` | 239 passed, 0 failed |
| `npm run test:service` | 67 passed, 0 failed |
| `npm run build` | Pass: TypeScript, privacy consistency, IRIS consistency, production build, offline shell, guided-only release gate |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities reported |
| `git diff --check` | Pass |
| Published-core comparison | Exact equality on all ten fixtures |
| `npm run phase1:check` | Expected BLOCKED exit 2: verified IRIS destinations missing |
| Hosted company isolation/access SQL | Pass; rollback test transactions |
| Hosted reminder queue SQL | Pass; batch draining, retry backoff, caps and due dates |
| Frontend-client/hosted-backend integration | Pass: encrypted sync, Viewer/Editor/Owner permissions, last-owner guard, stale-write conflicts, invitations/revocation and confirmed deletion |
| Supabase security advisors | No lints returned at verification time |

Disposable synthetic backend accounts were removed after integration checks. No customer vault was unlocked or replaced. No WhatsApp message or real push notification was sent.

## Invariant review and limits

- **I1:** No model maths. Existing arithmetic was centralised in core. Targeted search for arithmetic on `taxBase`, `exportTax`, `reserve`, `liability`, `atPseb`, `atOther`, `saving`, and `itRate` outside the five authority modules returned no matches. This search is supporting evidence, not a proof of correctness. Chart geometry, formatting and form validation remain presentation concerns.
- **I2:** No verified IRIS entry was added. Map consistency passing does not imply verified destinations; the separate launch gate reports the missing map.
- **I3:** Source/time/version metadata is exposed on the screen and carried in exports. Legacy saved export snapshots without timestamps explicitly say that the time was not recorded. Rule references never upgrade user evidence to verified evidence.
- **I4:** Guided routing is read-only. Existing user-entered forms create confirmation proposals; tests exercise confirm-before-write and conflict-aware undo. Import-resolution acknowledgement stores a declaration only after a confirmation sheet.
- **I5:** A statement description shaped like an instruction does not alter records or bypass unrealised-income stops in the tested read path. It is treated as inert text, never executed or passed to a model.
- **I6:** Passphrase/encryption behaviour is retained and exercised through fixture round trips and hosted ciphertext sync. New QA preview hooks only load synthetic data into demo memory and are absent from the production build.
- **I7:** Guided responses explain checks and estimates; classification, apportionment and provincial decisions route to a person. No advice or filed-return claim was introduced.

No invariant exception was taken. In particular, neither an internet-sourced IRIS guess nor a free hosted inference provider was used to make the readiness checks appear complete.

## Release boundary

Do not call the whole product ready. Verified IRIS transcription and local UI review are still outstanding. Real rail samples, practitioner acceptance, the full Google browser flow, real-device push delivery, Lighthouse targets, broad visual regression and older-device performance are not established by these checks.

Phase 2 rail importers, dated SBP tables, expiring accountant share links and PRC chase workflows have not started. The older redesign, consent system, analytics and connector requests remain superseded/out of scope under the controlling brief. Four-destination restructuring and other visual redesign are held under the current visual freeze.

Review intended paths explicitly before any eventual commit: the workspace also retains earlier unpublished hosted-chat experiments and superseded proposal documents. Nothing should be indiscriminately staged or pushed.
