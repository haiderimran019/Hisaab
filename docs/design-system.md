> Historical proposal, superseded by the approved Phase 2 decisions. Current contract: [DESIGN.md](../DESIGN.md), implementation: `src/tokens.css`. Do not implement this earlier palette or typography.

# Hisaab — Ink & Brass (PROPOSED)

Status: Step 0 design contract for review; current application tokens have not been replaced.

A private ledger from a trusted accountant. Chat is the entry point, evidence is visible, and every change has a deliberate user action. Preserve the round cream/brown ح mark; do not reproduce another product's layout or assets.

## Roles

| Token | Light | Dark |
| --- | --- | --- |
| bg | #F7F3EA | #0F0E0C |
| surface | #FFFFFF | #181613 |
| surface-raised | #FBF8F1 | #211E1A |
| text | #1A1713 | #F3EEE4 |
| text-secondary | #6B645A | #A39B8E |
| hairline | rgba(26,23,19,.08) | rgba(243,238,228,.08) |
| accent | #B8935A | #D4B075 |
| income | #2F7D5B | #5DBB8D |
| expense | #B5523B | #E08468 |

`src/tokens.css` will be the single color source, including paper/export, chart, focus, material, shadow and semantic variants. Existing property names remain aliases. Do not scatter palette literals into views or scripts. Google's official multicolor identity asset is a brand-asset exception, not an app accent.

Use ink text on brass buttons: light ratio 6.26:1; dark ratio 9.43:1. White text on light brass is 2.85:1 and fails AA. Brass on ivory is 2.58:1: use it for decoration/fill, not small text. The supplied light terracotta on ivory is 4.48:1: add a darker expense-text token for small labels; keep the requested base hue for chart fill. Hairlines are decorative separators; interactive control boundaries need a separately contrast-tested token.

## Type and numbers

UI: locally bundled Inter/system. Display: locally bundled Source Serif 4 with ui-serif fallback. Urdu: Noto Sans Arabic subset and tested line-height; avoid clipping Urdu glyphs. Font loading must not shift controls.

Scale in rem at a 16px reference: large title 2.125, title 1.75 / 1.375, headline/body 1.0625, callout 1, subhead .9375, footnote .8125, caption .75. Use responsive clamping and line heights; large display tracking slightly negative.

MoneyText uses one formatter, tabular-nums, a thin space after Rs, Pakistani grouping, whole rupees in summaries and exactly two decimals in detail lists. Do not convert or round stored values. Urdu numerals are an explicit presentation setting. A shared taxSummary selector exposes `estimate.balance` for both Home and Tax; show withheld and gross reserve separately. Respect unsupported-case review gates.

## Components and layout

Pure render functions in ui/components.ts: Card, Chip, MoneyText, SectionHeader, EmptyState, Skeleton. Sheet has accessible focus management, medium/large detents, keyboard dismissal, grabber, swipe threshold and an always-reachable close button. Avoid requiring a gesture.

Use 20/24/28px card and 14/16px control radius roles, 4/8/12/16/20/24 spacing, 44px minimum targets and safe-area insets. Center ~720px content. At >=1024px show a persistent sidebar. Materials use a solid fallback, then progressive backdrop blur; never blur essential text. Disable blur on constrained devices or reduced-transparency settings when exposed.

Header: menu, screen title, new chat. Skeletons reserve final layout. Empty, loading, offline, auth-cancelled and retry states use one clear action. Sheets confirm destructive changes. A success toast offers Undo only when a real inverse operation exists; never offer Undo for permanent account deletion.

## Motion and feedback

Spring-like cubic easing, ~180–240ms surfaces, <=40ms list stagger capped to avoid long lists delaying interaction. Count-up is presentation-only with immediate accessible final value. Reduced motion removes travel, stagger and count-up. Pressed scale .98; focus remains visible. Optional haptics only after a user action and feature detection.

Pull-to-refresh explicitly refreshes read-only/current account state; it must not replace local unsynced books or replay record writes. Native browser refresh remains available. Record swipe actions also have labelled buttons. Tax review and source records always remain tappable.

## Quality gate

Design gallery `?view=design` previews all primitives/states in both themes, with RTL and long labels. Visual baselines: Home, Tax, answer card, sidebar, sheet at desktop and 390px (also audit 360px and 200% zoom). Freeze date and synthetic data; disable animations/fonts races for snapshots. Run unit tests, build, audit, money formatter tests and consent/RLS tests per relevant commit.

Lighthouse goals are Performance >=90 and Accessibility 100 on the agreed mobile profile. Record actual measured results and limitations; neither score substitutes for keyboard/screen-reader or real-device checks. No score or new screenshot has been produced for this proposed design.
