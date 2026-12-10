# PROGRESS — Decarbonization Studio

> Claude Code: read this file at the start of every session, before touching
> anything. Update it at every save point. Replace content — do not append.
> History lives in git.

**Session:** 1 — 10 December 2026
**Last updated:** 10 December 2026
**Live URL:** https://decarbonization-studio.netlify.app — Netlify project `decarbonization-studio` (ID `ab589a8b-b98e-4fc8-ab4c-576fad54eaef`)

## Current state
The tool is built and complete. All eight views work, the PDF export produces
the eleven spec sections, and every acceptance criterion in spec Section 13 has
been verified against the running app.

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
Session 1 built the whole tool: First Session Setup, the reuse pass from LCA
Studio, the data modules and engine with the Section 13 unit tests, the eight
views and charts, and the PDF report. Fixed four defects found by driving the
app: the inventory tree mislabelled node levels so an Area opened as a hotspot,
years rendered as "2,050", the method table footer mixed the scenario into the
method total, and three charts collided their end labels.

## Remaining work
- [ ] Builder review in the browser: the invented lever numbers, implementation
      statuses, risks, advice and training modules are Claude Code's, and spec
      Section 15 leaves them for the builder to check.
- [ ] Merge `claude/ecstatic-sagan-c8raod` into main once reviewed. Pause
      automatic builds in the Netlify project first, or the merge spends a
      deploy.

## Build decisions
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
- Netlify free plan: 300 credits/month shared with two live sites, ~15 credits per production deploy. One of the three allowed deploys has been used.
- The repo is linked to Netlify, so pushes to main can trigger builds. Builder: pause automatic builds in the Netlify project before merging this branch to main, or that merge spends a second deploy.
- Session state is React state by design (D2), so a browser reload resets selections, the scenario and the restatements. Deep links open at defaults — that is intended, not a bug.

## Notes for next session
None.
