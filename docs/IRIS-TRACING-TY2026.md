# TY2026 IRIS tracing — local review candidate

## Primary source

Final notified return form: **SRO 1495(I)/2026, 2 September 2026**. Page 1 says the amendments were previously published as SRO 835(I)/2026, dated 7 May 2026. This is the final notification, not that draft.

Official source: https://download1.fbr.gov.pk/SROs/2026921792446743SRO1495.pdf

The official PDF has 111 physical pages across taxpayer types. All references below use **one-based PDF pages including the notification cover**, within the individual-return portion. They do not use the PDF viewer's subsection labels.

Downloaded 1 November 2026. SHA-256: `7a5d900fcfb08213e35e9441a126de827811af6f6c7ffbc3745acf91ad069234`. Its embedded OCR is unreliable; the rows were read from rendered page images. A third-party link was used only to discover the official PDF URL; no third-party codes or transcription supplied the map.

## What was traced

25 printed rows in `src/iris.ts`, each with state `traced`, exact printed description (line wrapping normalized), form section, SRO number/date/URL, PDF page and source digest:

| Area | Codes | PDF pages |
| --- | --- | --- |
| 154A export rows | 64060290 (IT/ITeS 0.25%); 64060285 (services 1%) | 15; also visible in the withholding overview on 31 |
| 153 service withholding variants | 64060116; 64060151; 64060152; 64060153; 64060555; 64060158; 64060162; 64060186; 64060156 | 14 and 17 |
| Business income, revenue and expense references | 3000; 3009; 3101; 3199; 3200 | 7 and 8 |
| Wealth totals and reconciliation references | 7019; 7029; 703001; 703002; 703003; 7031; 7033; 7089; 703000 | 38 and 40 |

Full printed labels and individual citations: generated [IRIS-MAP.md](IRIS-MAP.md).

## State boundary

- `unverified`: no code or exact IRIS label may be present.
- `traced`: a printed row from the final notified form; not confirmation of a live destination, applicable rate, column, final/minimum/adjustable regime, or a match to a user's aggregate.
- `verified`: complete code/label/path/source with reviewer initials in `checkedBy` and valid `checkedOn`. Traced entries are never promoted automatically. The legacy `verified` boolean must agree with the explicit state.

These are reference rows related to existing Hisaab fields, rather than a guessed one-to-one allocation. In particular, `paidLocal` cannot select one of the many 153 rows from its amount; `expenseDeduction` is not automatically code 3199; and accounting profit is not automatically the same as taxable profit. A displayed percentage in the form is a transcription, not a new calculation rule.

The Filing Pack JSON, printable HTML, browser PDF and tax-worksheet CSV/Excel table may include these reference rows, always with the SRO/page citation and **Confirm in IRIS before filing**. No financial amounts are assigned to traced rows. Source paragraphs are kept together on PDF pages where they fit. The app's destination lookup and IRIS answer cards continue to accept **verified entries only**. Zero entries were verified in this work.

## Still unavailable

- Live TY2026 navigation, column selection and practitioner-verified destinations.
- Automatic splitting of 154A bases/withholding/tax among appropriate rows, particularly non-PSEB IT cases, and 153 amounts among withholding variants.
- A single exact destination for Hisaab's combined deduction figure, business-tax calculation or surcharge. Those were not populated from inference.
- Wealth amounts and a complete wealth reconciliation. Hisaab does not hold all personal assets, liabilities, inflows or expenses. Only printed reference rows are supplied.
- TY2027 traces: this task did not establish a final notified TY2027 form, and TY2026 codes are not copied into it.
- PSEB registration, ATL status and return-filing declarations are not assigned invented codes.

## Interface cleanup

Shared composer: removed the repeated mode sentence and global Calculation and sources control; retained a labelled conversation icon, Add, input and Send. Mode/privacy explanation and the global calculation entry live in Settings; answer-specific source controls remain beside answers. Removed the redundant empty-chat title, dashed demo outline and generic Filing Pack footer from the app screen. The exported document retains filing/review limitations. Record-specific unresolved-line and tax-review actions remain visible.

All UI changes remain local, with no commit or GitHub push. No changes were made to tax/money/reconciliation/encryption calculations, Supabase auth or company access policies.

## Verification, 1 November 2026

- 417 app tests pass, including invalid trace provenance, verified-date/reviewer requirements, year isolation, verified-only destinations, export parity and PDF paragraph pagination.
- `npm run iris:check` and `npm run build` pass. Initial shell 195.7KiB gzipped including fonts.
- 108 screen/viewport/theme/locale combinations pass overflow checks; eight interaction cases pass; axe passes 16 core states plus 200% text stress.
- Ten synthetic workspaces still match the published federal estimate, receipt, expense and reconciliation outputs exactly.
- Browser-generated TY2026 demo PDF downloaded and rendered for visual inspection. 390px and 1440px light/dark screenshots are in `../outputs/hisaab-traced/`. This synthetic export is a template check, not a person's tax return.
