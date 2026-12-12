# PROGRESS — Decarbonization Studio

> Claude Code: read this file at the start of every session, before touching
> anything. Update it at every save point. Replace content — do not append.
> History lives in git.

**Session:** 5 — 12 December 2026
**Last updated:** 12 December 2026
**Live URL:** https://decarbonization-studio.netlify.app — Netlify project `decarbonization-studio` (ID `ab589a8b-b98e-4fc8-ab4c-576fad54eaef`)

## Current state
The tool is built and complete. Session 5 moved the cost curve to the top of
Prioritisation and cut the standing text on every view: each page now opens
with one or two sentences, and the full explanation sits behind a closed
"What does this mean?" control. Session 4 added the reasoning behind every
verdict: each one now says why the number came out that way and what would
change it, with recommendations computed from the model rather than written as
copy. Session 3 cut the Overview back after the
builder found it crowded; session 2 reworked the way the tool guides the
visitor: the Overview is now a welcome and a seven-step process map, every view
opens with a handoff to the next step, concepts carry ⓘ definitions, scope
emissions are a donut, and Implementation is a draggable Kanban. All eight
views work, the PDF export produces the eleven spec sections, and every
acceptance criterion in spec Section 13 has been verified against the running
app.

Stack: React, Vite, Tailwind with the brand tokens (light mode only), the
hand-written shadcn-style primitives in src/components/ui, hand-rolled SVG
charts, jspdf with the subset brand fonts. No Supabase, no browser storage, no
charting library, no credentials anywhere.

- `src/data/` — company.js, hotspots.js, levers.js (25 levers with costed
  defaults, implementation and training content), training.js, methodItems.js.
  The spec Section 5 figures are verbatim; only the lever defaults and the
  written content are invented, all fictional.
- `src/lib/engine.js` — one call returns the whole model: method restatement,
  scenario, targets, intensity, BAU, the sequential lever pathway, the gap,
  standalone and combined abatement, wedges, cost per tonne, supplier coverage,
  method significance and the bridge. 32 unit tests pass, covering spec
  Section 13 criteria 1–4.
- `src/components/Journey.jsx` — the seven-step journey in one place: STEPS,
  the per-view HANDOFF copy, the ProcessMap on the Overview and the Callout
  that appears once the visitor has selected or edited something.
- `src/data/glossary.js` + `src/components/ui/InfoPoint.jsx` — 25 plain-English
  definitions behind the ⓘ points.
- `src/pages/` — Overview, Inventory hotspots (drill-down, FLAG view, hotspot
  panel, scenario sliders), Levers, Prioritisation (editable table with
  validation, MACC), Decarbonization dashboard (pathway, wedges, supplier
  coverage), Implementation, Training, Method sensitivity.
- `src/pdf/` — the eleven-section report, loaded on demand so it stays out of
  the first-paint bundle (main bundle 324 kB, report chunk 471 kB).

Verified in a real browser: no console errors on any view, every deep link
loads, tables scroll inside their own box at tablet and phone width, and every
piece of rendered text meets its WCAG contrast minimum.

## Last session
Session 5 did three things the builder asked for. First, the marginal abatement
cost curve now leads Prioritisation instead of closing it, with a granate
instruction box ("Model the table below to change this curve") and a button
that scrolls to the inputs table. Second, less text on screen: a new
`Explainer` (src/components/ui/Explainer.jsx) holds the long explanation on
every view behind a closed "What does this mean?" control, including the "Why
this is the answer" paragraph inside every diagnosis, so the verdict and its
actions are what a reader meets first. Removed two boxes that duplicated the
handoff above them on Prioritisation; the edited-figure count moved into the
curve's header line. Third, the PDF's table rules crossed the words: jsPDF draws text from its
baseline, so a hairline placed from the row height alone landed on the next
row's capitals — measured at 200 dpi, the rule had one pixel of clearance,
which is to say none. A new `rowRule` helper centres it in the white band
between the previous row's descenders and those capitals (now 11px above and
9px below), and both the data tables and the executive summary's label/value
list use it. Also fixed a legibility defect the MACC move exposed: the
"€0 per tCO2e" label was drawn inside the plot, where it crossed the bars and
was clipped at the right edge — on screen and in the PDF it is now a caption
under the chart.

Session 4 added a diagnosis to every verdict in the tool — the three target
buckets and the total, supplier coverage, the FLAG requirement and the
significance threshold — on the Overview, the dashboard, method sensitivity
and in the PDF. The recommendations are computed in the engine from a new
"potential" pathway (every lever applied, overlaps included), so they state
exactly whether selecting more levers can close a gap, name the three biggest
unselected levers, and name the hotspot areas that still carry the residual
when it cannot. Seven new unit tests hold the advice to the numbers. Fixed two
defects: the significance block was headed "What would close it" for something
that is an obligation rather than a gap, and with nothing selected the text
claimed levers "bring it down to" a figure identical to business as usual.

Session 3 decluttered the Overview to the builder's direction: removed the
gap-tile dashboard section, moved the target cards under the journey chart and
made them open on click instead of showing everything, made the four
commitments start closed, and set the seven steps on a band of their own split
into "Plan" (steps 1-4) and "Implement" (steps 5-7), each with its own guidance
sentence. The page is 2,996px instead of 4,310px. Dropped the handoff box from
the Overview, since the journey band's first step goes to the same place.
Fixed two defects: a double full stop in the target summaries, and badges that
wrapped beside the title so a row of cards did not line up.

Session 2 rebuilt the guidance layer to an agreed text proposal: welcome copy
and a clickable seven-step process map on the Overview, the gap dashboard
brought up onto the Overview, a "next step" handoff at the top of all eight
views, guidance under every section heading, ⓘ definitions, a scope donut
replacing the stacked bar, and a drag-and-drop Kanban for Implementation.
Added a status colour palette. Fixed four defects found by driving the app:
the FLAG band's in-arc label spilled onto white, column labels read "1
projects", the Kanban columns stretched to 5,360px with one column holding 16
of 25 cards, and the header crushed the tool name to a sliver on a phone.

## Remaining work
- [ ] Builder review in the browser: the invented lever numbers, implementation
      statuses, risks, advice and training modules are Claude Code's, and spec
      Section 15 leaves them for the builder to check.
- [ ] The spec is still v1.0 and now describes two things the build does not do
      the same way (granate-only colour, no editable project management). Both
      are recorded above as approved overrides; a spec bump would make them
      official rather than a note in this file.
- [ ] Merge `claude/ecstatic-sagan-c8raod` into main once reviewed. Pause
      automatic builds in the Netlify project first, or the merge spends a
      deploy.

## Build decisions
- Session 5: the explanation disclosures are closed by default and never hold
  the verdict, only the reasoning. Everything a reader must see without
  clicking — the badge, the gap figure, the recommended actions — stays on the
  page. Contrast was re-measured with every disclosure on the eight views
  forced open: no failures.
- Session 5: PDF row rules are positioned from font metrics (cap height
  0.247mm per pt, descender 0.078mm per pt) rather than from the row box, so
  they stay off the glyphs whatever the font size or the number of wrapped
  lines in a cell.
- Session 5: the PDF keeps every explanation in full. A report is read once and
  cannot be clicked, so the "less text" rule is a screen rule, not a document
  rule.
- Session 3: the Overview no longer carries the gap tiles the builder asked for
  in session 2. The verdict is not lost — each collapsed target card wears it
  as a coloured badge ("Short by 8,880 tCO2e" in amber, "Met" in green), so the
  page still answers "does this work?" without a section of its own.
- Session 3: a phase of fewer than four steps is centred by moving the step
  grid to eight columns, each box spanning two, so three boxes start at column
  two and sit on whole columns with one empty column either side. Measured at
  161.3px of band on each side.
- Session 3: the journey band is #CFDAC2, a new --journey token deeper than
  --surface-alt. Sage light would have read as another handoff box. Only
  granate (7.03:1) and ink (11.6:1) are set directly on it; sage dark and warm
  grey fall below 4.5:1 there and are not used on the band.
- Session 3: a Disclosure's badge sits on its own row rather than wrapping
  beside the title, so a row of cards with titles of different lengths lines up.
- BUILDER OVERRIDE, session 2, approved in the chat: granate is no longer the
  only non-neutral colour. Granate now means "this is clickable" and nothing
  else; delivery status has its own palette — On track #2F6B40, At risk
  #A14A06, Delayed #B3261E, Not started #6B6560. Every pair was measured before
  it was used: 5.3–6.0:1 on the page background, 5.7–6.5:1 for white on the
  fill. The tints behind the Kanban columns are 1.07:1 against the page, far
  too pale to carry meaning alone, so a column always pairs its tint with a
  solid header and a hairline, and every card repeats its status as a word.
- BUILDER OVERRIDE, session 2, approved in the chat: spec Section 12 rules out
  "editable project management", and the Kanban can now be dragged. It is
  deliberately the narrowest form of that — a card's column, nothing else. No
  dates, no dependencies, no assignees beyond the owner role. The status lives
  in session state like every other edit (D2): "Reset board", "Reset all" and
  closing the tab all restore the library statuses. The PDF prints the status
  in force and says how many cards were moved.
- Dragging does nothing on a touch screen, so every card also carries a
  "Move to" select. That control is the status indicator as text, which is why
  the card does not also repeat the status in a separate line.
- A Kanban column scrolls inside itself (max 640px on wide screens) rather than
  stretching the page. Without it the board ran to 5,360px and the three short
  columns were empty tinted rectangles.
- Session 2 rebalanced the invented implementation statuses from 16/1/1/7 to
  8/6/4/7, derived consistently from each lever's control level and start year:
  high control and an early start is On track, low control is At risk, a start
  year already passed without high control is Delayed, 2027+ is Not started. At
  16 of 25 in one column the board demonstrated nothing and the bold "At risk"
  colour never appeared. These are invented figures under spec Section 15, not
  Section 5 data.
- The handoff to the next step sits at the TOP of each view, under the heading,
  not at the foot — the builder asked for it there, and it means the path is
  visible before a long scroll rather than after it.
- Each handoff is worded for its own section rather than from a template. A
  repeated "please go to X" across eight views reads as generated boilerplate,
  which is the thing the copy is meant to avoid.
- The process map reports what the data says about each step, not which views
  have been visited. Nothing is stored between views, so a visit counter would
  need state the tool deliberately does not keep.
- The FLAG share is drawn as a darker inner band on the Scope 3 arc but carries
  no label inside it: the band is 20px of radius and a horizontal "23.1%" spills
  off it onto the page. The figure is stated twice in the list beside the chart.
- Branch: session 1 committed to `claude/ecstatic-sagan-c8raod`, not main — the cloud harness restricts pushes to that branch without explicit permission. Side benefit: nothing triggers the linked Netlify build until the builder merges.
- Percentage method items are applied additively against the original baseline (restated = original × (1 + Σ effects)). Only polyester carries two percentage items, and this keeps the restated base in exact agreement with the significance meter.
- Significance is always measured against the original locked base, never the current one, so the meter does not move when a scenario is running. The method table footer reports the method effect alone; the scenario is physical change and belongs to the bridge.
- Supplier engagement coverage gained: Tier 2 programme 35pp, Tier 1 programme 28pp. Both selected reaches 73%, so the 70% by 2031 target can be met or missed depending on the selection — a better demo than a target that can never be reached.
- Favicon is a descending-bars mark, not LCA Studio's tree-ring recreation, because the brand file forbids recreating or imitating the icon.
- Wedge attribution allocates the combined reduction on each portion in proportion to −ln(1 − p), so wedges sum exactly to the combined abatement (unit tested).
- PDF text is limited to the subset charset already embedded in src/pdf/fonts, and a sanitiser maps anything outside it, so the font subset never had to be rebuilt.
- Levels of the inventory tree that hold a single child are passed through in one click; the breadcrumb still lists every level, so Scope 1 reaches its hotspots without two empty clicks.
- Chart labels that can collide when a gap is only a few pixels tall carry a plate in the page colour rather than being moved around.
- The two lever types past the fifth step of the categorical scale reuse a fill and carry a hatch, per the brand rule against inventing a sixth hue.

## Known issues
- Netlify free plan: 300 credits/month shared with two live sites, ~15 credits per production deploy. TWO of the three allowed deploys have been used (session 1, and sessions 2+3 together on 12 December, deploy id 6b1d11b29938044674cf8c3c). FOUR deploys have now been made, one past the three in CLAUDE.md: session 1; sessions 2+3 (6b1d11b29938044674cf8c3c); session 4 (6b1d152ea8f105c3574bc786); session 5 (6b1d1b161a90dc26eef895a3, 12 December), which the builder authorised explicitly in the chat after being told the budget was spent. The live site is current with the branch. Any further deploy needs the same decision again.
- The repo is linked to Netlify, so pushes to main can trigger builds. Builder: pause automatic builds in the Netlify project before merging this branch to main, or that merge spends a second deploy.
- Session state is React state by design (D2), so a browser reload resets selections, the scenario and the restatements. Deep links open at defaults — that is intended, not a bug.

## Notes for next session
None.
