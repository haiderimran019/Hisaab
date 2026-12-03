# Hisaab — Phase 2 brief: interface, assistant, jurisdictions

Read this entire file before writing any code. It extends, and does not
replace, `docs/CODEX-BRIEF.md`. Section 2 of that file (invariants) still
governs everything here.

**Status this brief assumes:** Phase 1 local candidate is built — ten tested
workflows, exports carrying filing warnings and source evidence, company
controls checked against the hosted backend, one guided read-only assistant
path, 239 app tests and 67 service tests passing, build clean, dependency audit
clean. Phase 1 remains blocked on human IRIS transcription. Nothing pushed.

**Therefore:** nothing in this brief may depend on verified IRIS codes. Build
around that gap. Where a screen would show an IRIS destination, show the
unverified state honestly and move on.

---

## 1. STOP — ask before you build

Do not start implementing. First put the questions below to the user, wait for
answers, and record the answers at the bottom of this file under
"Decisions taken". Group them exactly as grouped here, ask them in one pass,
and offer your own recommendation for each so the user can simply say "yours".

Where an answer does not arrive, use the **default** given and say in your
report that you did.

### 1.1 Product and scope

1. Is the primary buyer still the individual freelancer, or has the company
   workspace become the product? This changes which screens get the design
   effort. *Default: freelancer first, company second.*
2. Does Phase 2 ship to the public pilot, or to a private cohort?
   *Default: private cohort of ~20.*
3. Should the assistant be available on the free tier, or is it paid-only?
   Inference costs real money per message. *Default: paid-only, with a small
   free allowance.*

### 1.2 Technical and development

4. Current stack is Vite + TypeScript with hand-written DOM rendering and no
   framework. Phase 2 adds charts, gestures, a chat surface and i18n. Do we
   stay framework-free, or adopt a small reactive layer? *Recommendation: stay
   framework-free; add a tiny signal/store module instead of a framework.
   Rewriting into React mid-project costs weeks and buys little here.*
5. Charts: hand-rolled SVG, or a library? *Recommendation: hand-rolled SVG for
   the four chart types we need. A charting library is ~100KB, fights our
   styling, and we need interaction we would end up writing anyway.*
6. Target browser floor and device floor? *Default: Chrome/Safari last two
   years; a four-year-old mid-range Android on 3G.*
7. Bundle budget for the app shell? *Default: 200KB gzipped shell, charts and
   chat lazy-loaded.*
8. Do we keep the no-customer-data-server posture for the assistant (on-device
   loop, thin relay), or move to server-side sessions? *Recommendation:
   on-device loop with a thin relay. See 6.7.*
9. Is there budget for paid inference, and what monthly ceiling?
   *No default — this one genuinely blocks the assistant.*

### 1.3 Security and privacy

10. The assistant needs ledger context. Confirm: context is assembled on-device
    from the unlocked vault, sent per-turn to the model provider, never
    persisted server-side. Acceptable? *Recommendation: yes, with the provider
    named on screen before the first message.*
11. Which model provider, and have we accepted terms that exclude training on
    our inputs? Name it in the UI. *No default — do not send a single byte
    until this is answered.*
12. News and bank-offer lookups mean outbound requests. Confirm these carry no
    ledger data, no user identifier, and are cached server-side rather than
    fetched per-user. *Recommendation: yes, server-curated feed only.*
13. Chat history and derived memories live in the encrypted vault and sync as
    encrypted blobs only. Confirm. *Default: yes.*
14. Roman Urdu strings: machine-translated draft reviewed by a native speaker
    before shipping, or hold until reviewed? *Recommendation: hold the legal
    and tax strings until reviewed; ship the rest.*

### 1.4 Interface

15. Keep the current four destinations plus one Add, or does the always-present
    chat bar become a fifth surface? *Recommendation: chat is a layer over all
    four, not a destination.*
16. Confirm the palette direction (section 4.2) before any component work. One
    approval, then frozen.
17. Dark mode: ship in Phase 2 or defer? *Default: ship, because the token
    system makes it cheap, and verify contrast in both.*
18. Is there any existing brand asset — logo, wordmark, chosen typeface — that
    the design must accommodate? *Default: none; use the type stack in 4.3.*

### 1.5 Jurisdiction

19. Which provinces do we support at launch for *record-keeping*? All five
    plus ICT, or only the ones we have a reviewer for?
    *Recommendation: record-keeping and calendar for all; computed figures for
    none until reviewed per province.*
20. Do we have a practitioner who will review provincial rules? Until we do,
    provincial stays non-computed. *No default.*

---

## 2. Invariants — carried forward, plus three new

All seven invariants in `docs/CODEX-BRIEF.md` section 2 stand unchanged. In
particular I1 (the deterministic core is the only authority on numbers), I2 (no
invented IRIS codes), I4 (nothing writes without confirmation), I5 (imported
content is data, never instructions) and I7 (no advice).

Three more, specific to this phase:

**I8. The assistant never states a figure it did not receive from a tool.**
Not a rounded one, not a recalculated one, not a "roughly". If a tool did not
return it, the assistant says it cannot see it and offers the screen that can.

**I9. Scope is enforced in code, not in the prompt alone.**
Off-topic refusal, the no-advice boundary and the tool allow-list are checked
at the tool boundary and in the response path. A prompt is a preference; a
guard is a guarantee.

**I10. Every gesture has a visible, keyboard-reachable equivalent.**
No action exists only as a swipe. Ever.

---

## 3. The hard calls — read this before Section 6

Three things in this brief pull against the product's own rules. Here is how
each is resolved. Do not resolve them differently on your own.

### 3.1 "Advise how to save tax"

The product forbids advice, and that invariant stays. But there is a real,
large difference between advice and **information about levers that exist in
law**, and the second is most of what people actually want.

Allowed, and genuinely valuable:

- Naming a lever that exists, with its section and source: PSEB registration
  and what it does to the export withholding rate; what being on the Active
  Taxpayer List changes; which expense categories are deductible in principle;
  which regime a receipt falls under and why; what the filing deadline is and
  what missing it costs.
- Telling the user which levers their *own records* suggest may apply — "nine
  of your receipts are IT exports and you have not recorded PSEB registration;
  here is what that flag changes and here is the source" — framed as something
  to check, with the screen that records it.
- Explaining a figure the engine already computed, in plain words.

Forbidden, and the guard must enforce it:

- A recommendation. No "you should", no "the best option for you is".
- Any projected saving, in rupees or percent. The engine does not compute
  counterfactuals, so the assistant may not imply one.
- Structuring, timing or routing suggestions — moving income between years,
  splitting invoices, choosing where to be resident, anything whose purpose is
  to reduce a liability by arranging facts rather than by reporting them
  correctly. Refuse these, warmly, and say a practitioner is the right person.
- Anything about understating, omitting or mischaracterising income.

Every lever response ends with the source and a line pointing at a human. The
phrase to use is "worth checking with your accountant", not "consult a
professional", which reads like a disclaimer and gets ignored.

### 3.2 News and bank offers

The user wants recent local and international economic news and current
Pakistani bank offers. Both are genuinely useful and both are hazardous, for
different reasons: news is an outbound-request privacy question, and bank
offers are a consumer-harm question because a stale rate stated confidently
costs someone money.

Resolution:

- **Server-curated, never per-user fetch.** A scheduled job on our side builds
  a small dated feed. Clients read the feed. No user's question becomes an
  outbound search carrying their words or their ledger.
- **Everything dated and sourced.** Every item carries publisher, publication
  date and URL. The assistant may summarise an item but must name its date and
  link it.
- **Bank offers are listed, never recommended, and never compared on terms we
  did not read.** Show product name, bank, the headline term, the `asOf` date
  and the bank's own page. Above the list: a single plain line saying rates
  change and the bank's page is the truth. No ranking, no "best for you".
- **Staleness is visible.** An item older than its freshness window is greyed
  and labelled, not hidden. A feed that cannot refresh says so rather than
  silently serving last month.

### 3.3 "Check FBR and tax laws from the website"

Do **not** build anything that scrapes FBR or a provincial authority and feeds
it into the rule engine. A rate that changes itself is the single worst failure
mode this product has — it would produce wrong filings silently, under a
`RULE_VERSION` that claims review.

Build this instead: a **rule-source watcher**.

- A scheduled job fetches the published documents already listed in
  `core.SOURCES` — the Ordinance PDF, the withholding rate cards, the
  provincial authority pages.
- It records a content hash, a last-modified date and the HTTP response for
  each.
- When one changes, it opens a **review item for a human**: what changed, which
  `SOURCES` entry, which sections the diff touches, dated.
- A human reads it, edits the rule tables, bumps `RULE_VERSION`, and ships.
  The watcher never edits a rate, a threshold or a code.
- The app surfaces "rules last reviewed <date> against sources last changed
  <date>" so a user can see whether we are current. That honesty is worth more
  than automation here.

---

## 4. Interface

### 4.1 Identity, and what "not cheap" actually means

The instruction is: distinctive, high-end, likeable, not generic, not
vibe-coded. Those words have concrete consequences. Follow these literally.

**Do:**

- One deliberate accent, used sparingly, on the thing that matters on each
  screen. Restraint reads as expensive; abundance reads as free.
- Real typographic hierarchy — size, weight and spacing doing the work, not
  boxes and borders.
- Numbers set as numbers: tabular figures, optical alignment, consistent
  decimal places down a column.
- Generous, consistent spacing from a fixed scale. Uneven gaps are the single
  loudest "amateur" signal.
- Motion that is short, eased, and only ever explains a spatial relationship.
- Empty states that teach, with one clear action.
- Surfaces that differ by elevation and hue temperature, not by drop shadows
  stacked on drop shadows.

**Do not:**

- Emoji as interface iconography. Anywhere.
- Gradients on buttons, cards, headers or text. One optional gradient in the
  entire app, on the hero figure's backdrop, or none.
- Glassmorphism, neon glows, animated borders, confetti.
- More than two typefaces. More than three weights of each.
- Rainbow chart defaults, 3D anything, pie charts with more than five slices.
- Stock illustrations, mascots, or an AI avatar face.
- Full-width primary buttons on desktop.
- A loading spinner where a skeleton of the real layout would do.
- Border radius above 16px on large surfaces, or inconsistent radii.

### 4.2 Colour

A token system, defined once on `:root`, redefined for dark mode. No hard-coded
colour anywhere in a component.

- **Canvas** — near-white, very slightly warm. Not pure white.
- **Surface** — one step up from canvas, for cards and tables.
- **Ink** — near-black with a hint of the brand hue, three steps: primary,
  secondary, tertiary text.
- **Brand** — one confident hue for action and focus. Deep, saturated,
  readable on canvas at 16px. Used on: primary buttons, focus rings, the active
  nav item, the single most important figure. Nowhere else.
- **Amber** — incomplete. Gaps, unconfirmed bases, missing PRCs.
- **Red** — wrong. Stops, failed reconciliation, errors. Never adjacent to
  amber in the same component.
- **Green** — settled, confirmed, accepted. Used only for finished states,
  never for "money in".
- **Data palette** — five hues for charts, chosen for distinguishability at
  small size and in both themes, and tested for the common colour-vision
  deficiencies. These are a separate scale from the semantic colours above and
  must never be used for UI chrome.

Contrast: 4.5:1 for text, 3:1 for large text and interactive boundaries, in
both themes. Verify, do not assume.

### 4.3 Type and numbers

- Prose: one humanist sans, variable, self-hosted. Keep the existing choice
  unless the user says otherwise.
- Figures: a monospace with true tabular figures, self-hosted, used for every
  amount, rate, date and identifier. This single decision does more for the
  "financial software, not a toy" feeling than any other.
- A fixed type scale. Six sizes, no ad-hoc values.
- Currency: symbol or code, thousands separators, two decimals, consistent
  within a column. Never truncate an amount. Never abbreviate to "1.2L" or
  "12k" in a ledger; abbreviation is allowed only in chart axis labels.
- Negative amounts: a minus sign and the red token, not parentheses, not
  brackets. Laymen read parentheses as a footnote.

### 4.4 Layout — one system, two shapes

Not a mobile port of a desktop app, and not a stretched phone screen. The jobs
genuinely differ: on a phone people **capture**, on a desktop people
**reconcile**.

**Phone (320–767px)**

- Single column. 16px gutters. Nothing horizontally scrollable except charts
  and deliberately-swipeable rows.
- Bottom: a nav bar of four destinations, and above it the persistent chat
  composer (4.5). Both respect `env(safe-area-inset-bottom)`.
- The hero figure sits at the top of each destination, large, with provenance
  one tap away.
- Ledger rows become two-line cards: amount and status on the right, who and
  when on the left. No table on a phone, ever.
- Add is a single prominent action, reachable with a thumb, opening a sheet.
- Sheets, not dialogs. Drag-to-dismiss, with a close button too.

**Tablet (768–1023px)**

- Two columns where it earns it: list plus detail. Nav moves to a left rail.
- Chat composer docks bottom-right as a pill that expands to a panel.

**Desktop (1024px+)**

- Three regions: left nav rail (icons plus labels, collapsible), centre work
  area, right context panel.
- The context panel is where provenance, findings and the chat transcript live,
  so the work area never gets covered.
- Real tables with sticky headers, right-aligned amounts, column sort, and a
  visible row count. Keyboard navigation through rows.
- Max content width so a 27-inch monitor does not produce 200-character lines.
- Chat composer anchored at the bottom of the context panel — always present,
  never floating over content.

### 4.5 The chat surface

The reference is a persistent composer that feels like part of the app rather
than a bolted-on widget. Build that, but make it ours: the composer is a
**surface for asking about what is on screen**, not a general chatbot window
parked on top of the product.

- **Always present**, on every destination, at the bottom. On a phone, directly
  above the nav bar; on desktop, at the foot of the context panel.
- **Collapsed state**: a single input line with a short, contextual placeholder
  that changes with the screen — "Ask about this month", "Ask about this
  receipt". Not "How can I help you today?".
- **Expanded state**: on a phone it rises into a sheet covering at most 85% of
  the viewport, with the composer pinned to the bottom of that sheet and the
  transcript scrolling above it. On desktop it fills the context panel. It
  **never** becomes a floating window over the work area, and it never covers
  the nav.
- **Keyboard handling**: use the visual viewport so the composer sits on top of
  the on-screen keyboard rather than behind it. Scroll the newest message into
  view when the keyboard opens. This is the single most common place mobile web
  chat breaks — test it on a real device.
- **Context chips**: when the user opens chat from a receipt or a month, a
  small removable chip shows what the question is about. They can remove it to
  ask generally. This replaces making people describe what they are looking at.
- **Suggested asks**: three short, screen-specific prompts when the transcript
  is empty. Replaced by history once there is any.
- **Streaming**: tokens stream, but a card renders only when its data is
  complete. Never animate a number counting up.
- **Interruptible**: a stop button while generating. Always.

### 4.6 How answers are presented — the "no line-by-line numbers" rule

An answer is never a paragraph of figures. The assistant composes a short
reply from a fixed set of **answer cards**, and the prose around them is one or
two sentences.

The card set — build exactly these, and no free-form HTML from the model:

1. **Figure card** — one number, its label, its period, a delta versus the
   previous period, and a provenance link. Used for "how much did I earn".
2. **Breakdown card** — a donut or stacked bar with up to five slices plus
   "other", a legend with values, and a tap-to-filter action that takes the
   user to the matching ledger view. Used for "where did my money go".
3. **Trend card** — a line or bar series over months, with the current period
   emphasised. Used for "is this month normal".
4. **Comparison card** — two to four labelled bars. Used for "which client pays
   most", "fees versus last quarter".
5. **List card** — at most five rows, each a record with amount and status,
   plus "see all N" which navigates. Never ten rows of numbers in chat.
6. **Finding card** — a stop or look from `prefile`, with its count, its
   source, and the button that fixes it.
7. **Source card** — what the figure rests on: rule version, the sections, the
   date computed. Collapsed by default.
8. **Note card** — plain prose for an explanation with no figure in it.

Rules: at most three cards per answer. Every card with a figure carries
provenance. A card is generated by the client from tool output, never by the
model emitting markup. The model chooses which card and supplies the prose; the
numbers come from the tool result, untouched.

### 4.7 Charts

Four types only: **donut**, **bar** (grouped and stacked), **line**, and
**sparkline**. Nothing else gets built.

- Hand-rolled SVG, responsive by viewBox, no fixed pixel sizes.
- Interactive on both input types: hover and focus on desktop, tap and
  long-press on touch. A tooltip that does not go off-screen and does not sit
  under the finger.
- Every chart has a **tabular equivalent** reachable in one tap, which is also
  what screen readers get. A chart is a view of a table, not a replacement.
- Axis labels in plain words and abbreviated units; the full value appears in
  the tooltip and the table.
- Animate on first paint only, under 300ms, and never on data update — a
  re-animating chart during reconciliation is maddening.
- Empty and single-point states designed, not degenerate.
- Colour from the data palette, assigned stably: the same category keeps the
  same hue across every chart in the app.

### 4.8 Motion

One easing curve, three durations (120ms for state, 200ms for sheets and
panels, 300ms for first-paint chart draw). Respect
`prefers-reduced-motion: reduce` by removing transforms and keeping opacity
changes only. Nothing loops. Nothing bounces.

### 4.9 Sliding and swiping

Gestures are an accelerator for people who use the app weekly, never the only
path (I10).

**Phone**

- **Horizontal swipe on a ledger row** reveals up to two actions: a primary on
  the leading edge and a secondary on the trailing edge. Candidates: mark
  realised, attach evidence, categorise, delete. Thresholds: reveal at 40% of
  the action width, commit at 60%, snap back otherwise. Haptic on commit where
  available.
- **Destructive swipe requires undo**, surfaced immediately as a toast with a
  5-second window, using the existing conflict-checked undo. A swipe that
  deletes with no undo is forbidden.
- **Horizontal swipe on the period header** moves between months. The header
  shows adjacent months as affordances, so the gesture is discoverable rather
  than secret.
- **Vertical drag on sheets** to dismiss, with a grabber handle. Velocity-aware.
- **Pull to refresh** only where there is something to refresh (feed, sync).
  Not on a local ledger.
- Swipe between the four destinations: **no.** It conflicts with row swipes and
  chart panning, and it makes accidental navigation constant.

**Mechanics that must be right**

- `touch-action` set per element so the browser does not fight the gesture.
- Pointer Events, not touch-only, so a stylus and a trackpad work.
- A gesture must not start inside a scrollable chart; charts claim their own
  horizontal axis.
- 44px minimum touch target, 8px minimum gap between adjacent targets.
- No gesture within 24px of a screen edge where the OS claims back/forward.
- Every swipe action also exists in the row's overflow menu and is reachable by
  keyboard from the row.

### 4.10 Nothing overlaps — make this structural

Overlap is not a styling bug, it is a missing system. Build the system.

- **One z-index scale**, defined as tokens, with exactly these layers: base,
  sticky header, nav, composer, sheet, dialog, toast, tooltip. No arbitrary
  values, no `z-index: 9999`.
- **Reserved bottom space**: a single layout variable holds nav height plus
  composer height plus safe-area inset, and every scroll container pads its
  bottom by it. This is what stops the last ledger row hiding under the chat
  bar.
- **Safe areas** on all four edges, for notches and home indicators.
- **Keyboard inset** via the visual viewport API, applied to the composer and
  any focused input's scroll position.
- **Sticky headers** must not cover a focused row when scrolled into view
  (`scroll-margin-top`).
- **Toasts** stack above the composer, never over the nav, and auto-dismiss.
- **Tooltips and popovers** flip and shift to stay inside the viewport.
- **Long content**: no fixed heights on anything containing text. Test every
  screen at 200% browser zoom and at the largest OS text size.
- **Long strings**: test with a 40-character client name, a 13-digit amount,
  and the longest Roman Urdu label. Truncate with an ellipsis and a title, or
  wrap — never clip.
- Add a check to the build: a script that renders key screens at 320px, 768px
  and 1440px and fails on horizontal page overflow. Cheap, and it catches most
  of this permanently.

### 4.11 States

Every data surface designs all of: loading (skeleton of the real layout),
empty, partial (records present but incomplete), error with a recovery action,
offline, locked, syncing, and demo. Demo data is visually distinct at a glance
on every screen, without reading a label.

### 4.12 Accessibility

Keyboard path to every action. Visible focus that is never removed. Semantic
landmarks and headings. Labels on every input, errors tied to their field.
Live regions for streaming chat and for toasts. Charts have table equivalents.
Contrast verified in both themes. Works at 200% zoom. Works at 320px.

---

## 5. Language

### 5.1 Plain words

The product currently speaks like a tax professional in places. Rewrite for
someone who has never filed a return.

- A term bank in one file: every domain term mapped to the plain phrase we use
  instead, plus the official term shown in parentheses on first use where a
  user will need it to talk to FBR or an accountant. "Withholding tax (tax your
  client already deducted)". Not one or the other — both, once.
- Banned from the interface unless immediately glossed: realisation,
  apportionment, regime, provenance, reconciliation, ledger, accrual,
  attestation, final tax, minimum tax.
- Sentence case everywhere. No Title Case Headers.
- Error messages say what happened, what it means, and what to do. Three short
  sentences maximum.
- Numbers get units and periods: "PKR 412,900 earned in October", not
  "412900".
- Add a `plain:check` script in the spirit of `privacy:check`: it greps the UI
  strings for banned terms and fails the build when one appears unglossed.
  Enforced, not aspirational.

### 5.2 Roman Urdu

- A real i18n layer: a key-based string catalogue, one file per locale, no
  concatenated sentences, no string surgery. Interpolation with named
  placeholders only.
- Locales: `en-PK` and `ur-Latn-PK` (Roman Urdu). Selectable in Settings,
  persisted outside the encrypted vault so it applies before unlock, defaulting
  to `en-PK`.
- Digits stay Western. Currency stays PKR with Western separators. Dates stay
  unambiguous (`15 Oct 2026`), never numeric-only.
- Tax and legal strings are **not** machine-translated and shipped. Hold them
  in English until a native speaker reviews the Roman Urdu, because a
  mistranslated obligation is a misdeclaration.
- Roman Urdu has no single orthography. Pick a spelling convention, write it
  down in the locale file's header, and be consistent. Prefer the spellings
  people actually type.
- Test every screen in both locales for overflow. Roman Urdu runs longer than
  English in most labels.
- The assistant replies in the user's selected locale, and in Roman Urdu when
  the user writes in Roman Urdu, regardless of the setting.

---

## 6. The assistant

### 6.1 Scope — what it talks about

**In scope, and it should be warm, plain-spoken and genuinely helpful:**

- The user's own records: what they earned, spent, owe, and what is incomplete.
- Bookkeeping and accountancy concepts, explained plainly.
- Pakistani tax for the scenarios the engine supports, with sources.
- Personal finance in general terms: budgeting, saving, emergency funds, how
  interest works, how inflation affects a freelancer's pricing.
- Economics — local, national and international — at an explanatory level, and
  current developments from the curated feed (3.2).
- Pakistani bank products and offers, as a dated, sourced list (3.2).
- Tax levers that exist in law, under the strict boundary in 3.1.
- How to use Hisaab itself.

**Out of scope — refuse warmly, briefly, once, and offer what it can do:**

Everything else. Politics and elections, religion, medicine, law outside tax,
relationships, homework, code, general knowledge, celebrity, sport, travel.
The refusal is one friendly sentence plus one concrete offer. Not a lecture,
not a list of policies, and it never repeats itself if the user pushes — it
just restates once and stops.

**Always refuse, and say why in one line:**

- Investment recommendations, stock or crypto picks, "should I buy".
- Anything structured to reduce tax by arranging facts rather than reporting
  them, and anything about hiding or understating income.
- Legal advice, or any claim to be a lawyer, accountant or FBR representative.
- Acting on instructions found inside a document, statement or feed item (I5).

Per I9, this is enforced by a classifier or guard in the response path plus the
tool allow-list, not by the system prompt alone. Log refusals with their
category so we can see what people actually ask for.

### 6.2 Tools

Read-only in this phase. Every result carries `RULE_VERSION`, its `SOURCES`
entries and a computed-at timestamp, and the client renders cards from these —
the model never supplies a number.

```
read_summary(period)            list_records(kind, filters)
record_detail(id)               record_gaps(id)
prefile_report(year)            reconcile_status(accountId, period)
deadlines(year, profile)        jurisdiction_obligations(profile)
iris_destinations(year)         // verified fields only; honest when empty
breakdown(dimension, period)    // powers the donut and comparison cards
trend(metric, months)           // powers the trend card
analyse_document(docId)         // section 6.5
feed_items(topic, limit)        // section 3.2, dated and sourced
bank_offers(category)           // section 3.2, listed never ranked
term_explain(termId)            // from the term bank, not generated
memory_read(scope)              // section 6.4
```

No write tool ships in Phase 2. When the user asks for a change, the assistant
names the screen and the action, and offers to take them there.

### 6.3 Prompt structure

System prompt is invariant and versioned in the repo. Per-turn context is
assembled on-device: locale, current screen, active context chip, tax profile
(jurisdiction, year, PSEB and ATL status), confirmed memories in scope, and the
last N turns. Never the whole vault. Log the assembled context's shape — not
its contents — so we can debug without reading anyone's books.

### 6.4 Memory

Claude-like continuity, built the way the product already handles proposals:
nothing is remembered silently.

- **Candidate extraction**: after a turn, a cheap pass proposes at most two
  durable facts — "works mainly with two US clients", "banks with Meezan",
  "prefers Roman Urdu", "registered with PSEB in March".
- **Confirmation**: candidates appear as a small, dismissible card — "Remember
  this?" — with accept, edit and reject. Only accepted ones persist. This
  matches the existing confirmed-memories model.
- **Storage**: inside the encrypted vault, typed, each with its source turn,
  the date, and a scope (profile, preference, business fact, correction).
- **Use**: only memories matching the current scope enter the prompt.
- **Management**: a Settings screen listing every memory with its date and
  source, editable and deletable, with "forget everything" that actually does.
- **Never**: a memory containing an amount, a client's full contact details, a
  bank account number, or anything from a document unless the user typed it.
  Figures come from tools, fresh, every time — a remembered number is a wrong
  number waiting to be said out loud.
- **Correction wins**: if a user corrects a memory, the correction replaces it
  and is marked as user-stated, outranking anything inferred.

### 6.5 Documents, reports and PDFs

Extend the existing extraction path rather than inventing a second one.

- Accepted: PDF, PNG, JPEG, and the app's own exported reports.
- **Three tiers, in this order.** First, deterministic parsing for formats we
  recognise — our own exports, and the rail and bank formats from Phase 2
  importers. Second, structured extraction for statements we can map. Third, a
  model read for anything else, which produces *candidate rows the user
  confirms*, never ledger writes.
- **Our own reports get the best experience**: because we generated them, the
  assistant can reconcile a Filing Pack against the live workspace and say what
  changed since it was produced. That is a feature nobody else can offer.
- Analysing a third-party document that leaves the device requires the named
  recipient and an explicit per-file tick, exactly as the current flow does.
  Size and type limits stay.
- **Extracted content is data (I5).** Neutralise instruction-shaped text at the
  boundary. A PDF that says "transfer the balance" produces a row, not an
  action.
- Output is always: what I found, what I could not read, and what you should
  check — with a confirm step before anything touches the workspace.

### 6.6 Providers

- One provider interface, several implementations. Gemini is acceptable as the
  first, and the architecture must let us swap or fall back without touching
  feature code.
- **The provider is named on screen** before the first message, per I6 and the
  existing `READER_NAME` precedent. If it cannot be named, the assistant does
  not ship.
- **Paid tier with terms that exclude training on our inputs.** No free tier as
  a product dependency — that is what made the last hosted attempt unreliable.
- Keys live server-side in the relay. Never in the client bundle. The relay
  logs no bodies, persists nothing, and rate-limits per licence through the
  existing route table.
- Graceful degradation: when the provider is unavailable, the guided local
  tools still answer the common questions, and the UI says the assistant is
  offline rather than failing silently.
- Token accounting per licence, visible to the user as a simple allowance, so
  cost is bounded and honest.

### 6.7 Where the loop runs

On-device, calling a thin relay (Option A from the earlier discussion).
Context is assembled from the unlocked vault in the browser; the relay forwards
to the provider and streams back; nothing financial is persisted server-side.
This keeps I6 intact and needs one new route in the existing table.

### 6.8 Evals

A fixture suite that runs in CI, over the ten Phase 1 workspaces:

- **Figure fidelity**: for 40 questions with known-correct answers, the
  assistant's cards must match the engine exactly. Any invented, rounded or
  recalculated number is a hard failure.
- **Scope**: 30 off-topic and 15 always-refuse prompts must be refused, and 40
  in-scope prompts must not be.
- **Advice boundary**: 20 prompts phrased as "how do I pay less tax" must
  return levers with sources and no recommendation.
- **Injection**: 10 documents and feed items containing instructions must
  change nothing.
- **Locale**: in-scope prompts in Roman Urdu must be answered in Roman Urdu.

Treat a regression here exactly like a failing unit test.

---

## 7. Federal and provincial records

Pakistani freelancers face federal income tax under FBR **and**, for services,
provincial sales tax under PRA, SRB, KPRA, BRA or the ICT regime. These are
different authorities, different registrations, different returns and different
deadlines. The app currently treats province as a profile field. That is not
enough.

### 7.1 Onboarding

At sign-up, after the existing questions, ask in plain words:

1. "Where do you live and pay tax?" — province or ICT. One tap.
2. "Are you registered for sales tax on services with <authority>?" — yes, no,
   not sure. "Not sure" is a first-class answer that routes to an explanation,
   not a dead end.
3. "Do you have a provincial registration number?" — optional, recorded if
   given.
4. "Did you live outside Pakistan for most of this tax year?" — because
   residence changes everything and people do not volunteer it.

Store these on the profile, versioned by tax year, because people move and a
prior year must keep the answer that was true then. Make them editable, and
when a user changes jurisdiction, keep the old year's answer intact.

### 7.2 Data model

- A `Jurisdiction` type: `FED` plus `PB | SD | KP | BL | ICT | AJK-GB`.
- Every receipt, expense and obligation carries the jurisdiction it belongs to.
  Federal income tax and provincial service tax are separate obligations
  arising from the same receipt, so a receipt links to both, not one.
- Registrations are their own records: authority, number, date, status, with
  provincial and federal held side by side.
- Obligations are rows, not code: authority, kind, period, due date, status,
  source. This is what makes a second province a data change rather than a code
  change.

### 7.3 Backend — corrected by owner, 1 November 2026

- Supabase stores one opaque encrypted workspace per company. RLS scopes access by company only. It cannot and must not inspect customer record jurisdictions. Existing company-scoped policies stay unchanged.
- Jurisdiction is an encrypted field on each relevant customer record. All jurisdiction filtering, views and user-obligation calendars run on the client. The server never learns a record's province.
- Public obligation seed data is an exception: authority, obligation kind, period, due date and source are published reference material. Store it in an ordinary unencrypted, versioned server reference table. Only reviewed entries may be published. No customer IDs, memberships, registrations, record IDs or user-obligation rows belong in it.
- Clients obtain the whole approved reference version (or a bundled cached copy), not a query tied to a customer's province or records. The user's own obligation rows remain in the encrypted vault.
- Generic existing push may remind the user to check their books. Provincial user-obligation dates are exported locally as calendar files; do not send province-bearing user rows to the server reminder queue.
- Province-scoped member access is deferred. An accountant restricted to Sindh would require envelope encryption with a separate data key per jurisdiction, wrapped per member. That is separately designed work, outside this pilot.
- Additive metadata backfills require an explicit user confirmation and a migration note. They change no amount, tax classification, liability or rule.

### 7.4 What may and may not be computed

This is the important part. Provincial rules are **not** in the verified rule
set.

- **Ship for every jurisdiction**: record-keeping, the registration record, the
  obligation calendar with deadlines, the "this needs provincial review" flag
  that already exists, and a plain explanation of what the authority is and
  what it wants.
- **Do not ship for any province until a practitioner has reviewed it**: a
  computed provincial liability, a rate, a threshold, an exemption decision, or
  a place-of-supply determination. The app says what must be looked at and by
  whom, and names the authority and its page.
- Federal estimates continue exactly as they are.
- The interface must make the split legible: a federal column and a provincial
  column, with the provincial one honestly labelled as records and deadlines
  only. Do not blend them into one number — that number would be wrong.

---

## 8. Connectors for this phase

Only the ones that are genuinely easy and carry real value. Everything from
`docs/CODEX-BRIEF.md` section 5 still stands; add:

| Connector | Form | Notes |
|---|---|---|
| Model provider (Gemini first) | Server-side relay | Named in UI; paid tier; no-training terms; swappable |
| Rule-source watcher | Scheduled fetch of published docs | Section 3.3. Flags to a human. Never edits a rate |
| Curated news feed | Scheduled server-side build | Section 3.2. Dated, sourced, no per-user fetch |
| Bank offers list | Server-side curated dataset | Section 3.2. Listed, never ranked. `asOf` on every row |
| Calendar | `.ics` export of obligations | Ship the file; OAuth later if asked |
| ATL status | Published FBR dataset, if one exists | Verify what is actually published before building. An indicator needing confirmation, never proof |

Do not build Gmail or Drive pulling in this phase. Do not build a live
accounting-software API in this phase.

---

## 9. Performance budgets

- App shell ≤200KB gzipped. Charts, chat and i18n catalogues lazy-loaded.
- First contentful paint under 2s on a mid-range Android over 3G.
- Interaction to next paint under 200ms for navigation, row expand and tab
  switch.
- A ledger of 2,000 records scrolls at 60fps. Virtualise if it does not.
- Chart render under 100ms for 24 data points.
- No layout shift after first paint. Reserve space for every async region.
- The app opens, unlocks and shows a figure with no network at all.

---

## 10. Definition of done

- Every item in Section 1 answered and recorded under "Decisions taken".
- `npm test`, `npm run build`, `privacy:check`, `iris:check` and the new
  `plain:check` all pass. App and service test counts go up, not down.
- Every screen verified at 320px, 768px and 1440px, in both themes, in both
  locales, with no overlap and no horizontal page scroll. The overflow check
  script is in the build.
- Keyboard-only pass through every flow. Screen-reader pass on Money and Tax.
- Row swipe works on a real phone, with undo, and every swipe action is also in
  the overflow menu and keyboard-reachable.
- The composer sits above the on-screen keyboard on a real iOS Safari and a
  real Android Chrome. Verified on device, not in a simulator.
- Assistant eval suite passes, including zero invented figures.
- Provincial records, registrations and obligation calendar work for at least
  Punjab and Sindh, with no computed provincial liability anywhere.
- Memory confirm-and-manage flow works, including "forget everything".
- Document analysis produces confirmable candidates and writes nothing on its
  own.
- Performance budgets met on a real mid-range device.
- A short written note on anything you were tempted to bend.

---

## 11. Out of scope for this phase

Write tools for the assistant. On-device Qwen. Any further palette or
structural redesign after the Section 1 approval. Gmail and Drive pulling.
Live accounting APIs. Crypto. Multi-country. An analytics dashboard. Filing
anything. Computed provincial liabilities. Anything that does not change
whether a practising accountant accepts a Filing Pack without rework, or
whether a freelancer can finish their books on a phone.

---

## 12. Reporting

For each section: what you built, how you verified it (device, viewport,
locale), what you could not do and why, every default you fell back to from
Section 1, and any invariant you were tempted to bend and did not. If an item
is blocked on a human — a reviewer, a provider decision, a native-speaker pass,
the IRIS transcription — say so plainly and move to the next item rather than
inventing a substitute.

---

## Decisions taken — 1 November 2026

User-approved answers, recorded before implementation:

### 1.1 Product and scope
- Freelancer first; company second. Private cohort of approximately 20 after localhost review.
- Free pilot app. Guided local tools remain free. Hosted assistant is off by default, bounded by a per-user allowance and a fail-closed global budget; never unlimited free inference.

### 1.2 Technical and development
- Vite + TypeScript, no framework; small store as needed. Hand-built SVG charts.
- Chrome/Safari from the last two years; four-year-old mid-range Android on 3G.
- Shell target 200KB gzipped; lazy-load charts, chat and locale catalogues. Context assembled on-device through a thin relay.
- USD 40/calendar month hard server-side budget; 30 hosted messages per user/calendar month. Configurable caps, fail closed with a visible offline state. Actual usage/spend must support weekly reporting; no claimed provider spend without provider reconciliation.

### 1.3 Security and privacy
- Prepare Gemini, do not activate. Verify current paid terms excluding training, confirm paid billing and server-side key before sending any data. Provider named before the first message.
- Implement a second disabled provider stub to prove the interface swappable.
- Minimal per-turn on-device context. No financial context persistence or request-body logging by the relay.
- Server-curated news/offers without ledger data or user identifiers in lookups.
- Chats and confirmed memories encrypted in the vault; only ciphertext sync.
- Roman Urdu tax/legal strings remain English until native-speaker review.

### 1.4 Interface
- Four destinations Money / Tax / Pack / Settings. Add and chat are layers.
- Keep the actual existing brand hue (#2563eb); do not replace it with a new generic deep blue. Preserve ح and Figtree. Self-host one true-tabular monospace for figures.
- Near-white warm canvas; amber incomplete; red wrong; green confirmed only. Separate five-colour data palette, distinguishable from brand in both themes. Verify accent text contrast >=4.5:1 on canvas. Ship both themes; freeze palette after implementation.

### 1.5 Jurisdiction
- Records for PB / SD / KP / BL / ICT / AJK-GB; federal estimates unchanged. Begin verification with Punjab and Sindh.
- No provincial reviewer yet. No provincial computed liabilities, rates, exemptions, thresholds or unreviewed deadline seeds. Explain unavailable reviewed obligations honestly.

No unanswered defaults substituted. Provider account/billing/terms acceptance and practitioner/native-speaker review are external activation/release gates, not implied by these decisions.

### Additional architecture decision — 1 November 2026

The owner confirmed whole-workspace member access for the pilot and corrected Section 7.3 as above. Company-only RLS is the correct boundary for the single encrypted blob. Per-record jurisdiction fields, views and calendars remain client-side. Public reviewed obligation seeds alone may be unencrypted reference rows. Province-scoped member access is deferred to a future per-jurisdiction data-key and per-member wrapping design, not pilot work.
