# Hisaab visual contract — Muse-inspired local preview

On 1 November 2026 the owner requested a Muse-inspired visual restyle only. `src/muse.css` supplies the current visual treatment over the existing shell: neutral light/dark surfaces, rounded messaging and document cards, pill controls, quiet navigation and a soft composer. It takes precedence over earlier geometry described below. Product behavior, four destinations, confirmation flows, IRIS states and calculations remain unchanged. This is a localhost review candidate, not a published release.

## Identity and tokens

`src/tokens.css` is the palette and scale source. Existing property names are compatibility aliases. Keep the round cream/brown ح mark and existing brand hue. Light action accent is #2563eb; dark uses the same hue at #86aeff for readable contrast. Canvas is neutral #f6f6f4 in light mode and #181818 in dark. Text, action, focus, semantic and paper roles are separate. Five chart roles remain distinct from the action accent. Green is reserved for confirmed states, not every money amount.

`npm run contrast:check` checks text/action contrast and chart-to-canvas contrast in both themes. It does not replace visual colour-vision-deficiency review. The updated neutral palette is pending owner review.

## Type, figures and copy

Self-hosted Figtree Latin 400–600 is the UI and display face. Self-hosted IBM Plex Mono 400 supplies figures, with tabular numerals. Urdu uses system glyph fallback; native-script typography and translations still require review. Font fallback metrics have not yet been normalized.

Rem scale: caption .75, small .875, body 1, headline 1.125, large 1.5, hero 2. Financial prose uses at least 1rem; captions cannot carry essential instructions. Money uses `src/format.ts`: currency code, thin space, Pakistani grouping, two decimals consistently, true minus. Civil dates use D Mon YYYY; timestamps identify Pakistan time. Formatting never changes stored values.

English is the default. Roman Urdu catalogue is lazy-loaded, with unreviewed tax/legal copy held in English. Not all legacy UI strings are catalogued yet. `plain:check` checks authored labels and glossary use; imported/user text is never rewritten.

## Composition and interactions

Four destinations: Money, Tax, Pack, Settings. Chat and Add are layers, not destinations. Desktop uses a persistent rail and a right context panel; phones use bottom navigation, reserved composer space and sheets. Content column is approximately 720px. Money defaults to Statements on desktop and Income on phones.

Spacing: 4/8/12/16/20/24px. Radii: 14/22/28px with a 6px bubble tail; buttons, tabs and the composer use pill shapes. Tap targets at least 44px, visible focus and equivalent labelled buttons for gestures. Do not require a swipe to use a feature. Sheets trap keyboard focus and support Escape and a close button. Return-focus behavior needs further review.

Income is a table on desktop and two-line rows on phones. Records stay reachable from cards and charts. Chart drill-down filters the actual list and provides a clear reset. Charts have an accessible table alternative. Sources open the context panel or phone sheet. Financial changes require explicit confirmation. Delete Undo is bounded and conflict-aware.

## Motion and layers

120ms feedback, 200ms panels, 300ms charts, easing token. Reduced motion disables nonessential animation. Layer tokens order header, navigation, composer, sheet, dialog and toast. Keyboard viewport and measured navigation/composer heights reserve phone content space. Physical Android/Safari gesture and keyboard checks remain necessary.

## Safety and verification

No UI rewrite may alter money, tax, encryption or reconciliation results. Statement text is data, never instructions. Local deterministic tools supply all figures; proposed changes require user action. Hosted Gemini remains disabled. Confirmed memories and jurisdiction labels stay inside the encrypted vault. Server access is company-scoped, never province-scoped over a single opaque ciphertext.

Run `npm test`, `npm run test:service`, `npm run build`, `npm run test:interactions` and `npm run test:a11y`. Build includes plain-language, contrast, release-graph, 200KiB initial-shell and 108 viewport/theme/locale overflow checks. Passing checks establish a local review candidate, not production readiness.

## Muse restyle verification

Visual changes are limited to tokens, `src/muse.css`, and its stylesheet import. Hero figures use Figtree with tabular numerals; detailed figures keep the existing monospace. No business, tax, auth, storage or navigation behavior is changed. Tests/build, contrast, responsive checks, source interactions and accessibility must pass before review.
