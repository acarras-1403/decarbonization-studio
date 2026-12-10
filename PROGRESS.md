# PROGRESS — Decarbonization Studio

> Claude Code: read this file at the start of every session, before touching
> anything. Update it at every save point. Replace content — do not append.
> History lives in git.

**Session:** 1 — 10 December 2026
**Last updated:** 10 December 2026
**Live URL:** none yet — Netlify project `decarbonization-studio` (ID `ab589a8b-b98e-4fc8-ab4c-576fad54eaef`) exists and is linked to the repo; it will serve https://decarbonization-studio.netlify.app

## Current state
First Session Setup done: product-spec.md, brand-system.md and build-lessons.md
are in docs/. The project scaffolding is in place, copied and stripped from
LCA Studio: Vite, Tailwind with the brand tokens (light mode only), PostCSS,
netlify.toml with the SPA redirect, the hand-written shadcn-style primitives in
src/components/ui, the subset PDF fonts in src/pdf/fonts and
scripts/build-pdf-fonts.py. No Supabase client, no Excel, no i18n, no dark mode.

Data modules are complete and verified: src/data/company.js, hotspots.js,
levers.js (25 levers with invented, costed defaults), training.js, methodItems.js.
The calculation engine src/lib/engine.js computes the whole model in one call
and 32 unit tests pass, covering spec Section 13 criteria 1–4 plus method
significance, supplier coverage, scenario and gap behaviour.

## Last session
Session 1: ran First Session Setup, pulled the reusable parts of LCA Studio,
wrote the four data modules and the calculation engine, and got the Section 13
criteria 1–4 unit tests passing (32 tests). Views, charts and the PDF are next.

## Remaining work
- [ ] App shell — left menu with its own URL per view, header, status chips, fictional-data banner, selected-levers badge, Reset all
- [ ] Shared SVG chart components (no charting library)
- [ ] Build Overview — targets, revenue journey, intensity rates, FLAG check, no-deforestation and supplier engagement cards, gap tiles
- [ ] Build Inventory hotspots — clickable drill-down, FLAG/LSRS view, hotspot panel with levers, scenario sliders
- [ ] Build Levers — library by hotspot and by type, multi-select synced everywhere
- [ ] Build Prioritisation — editable pre-filled table, cost per tonne, MACC
- [ ] Build Decarbonization dashboard — BAU, pathway and target per bucket, 2032 gap, wedges, supplier coverage
- [ ] Build Implementation — read-only project cards for selected levers
- [ ] Build Training — read-only training package for selected levers, by audience
- [ ] Build Method sensitivity — restatement toggles, significance meter, bridge chart, client messages
- [ ] Wire the PDF export: 11-section strategy report from the current session state
- [ ] Local test pass — full walkthrough of every view, with and without scenario and restatements
- [ ] Acceptance criteria pass — verify every criterion in spec Section 13 before deploy
- [ ] Deploy to the existing Netlify project ab589a8b-b98e-4fc8-ab4c-576fad54eaef via MCP (production deploy 1 of 3 max)

## Build decisions
- Branch: this session committed to `claude/ecstatic-sagan-c8raod`, not main — the cloud harness restricts pushes to that branch without explicit permission. Side benefit: nothing triggers the linked Netlify build until the builder merges.
- Percentage method items are applied additively against the original baseline (restated = original × (1 + Σ effects)). Only polyester carries two percentage items, and this keeps the restated base in exact agreement with the significance meter.
- Significance is always measured against the original locked base, never the current one, so the meter does not move when a scenario is running.
- Supplier engagement coverage gained: Tier 2 programme 35pp, Tier 1 programme 28pp. Both selected reaches 73%, so the 70% by 2031 target can be met or missed depending on the selection — a better demo than a target that can never be reached.
- Favicon is a descending-bars mark, not LCA Studio's tree-ring recreation, because the brand file forbids recreating or imitating the icon.
- Wedge attribution allocates the combined reduction on each portion in proportion to −ln(1 − p), so wedges sum exactly to the combined abatement (unit tested).
- PDF text is limited to the subset charset already embedded in src/pdf/fonts (no arrow, no U+2212 minus, no division sign), so the font subset does not have to be rebuilt.

## Known issues
- Netlify free plan: 300 credits/month shared with two live sites, ~15 credits per production deploy. Keep to three deploys.
- The repo is linked to Netlify, so pushes to main can trigger builds. Builder: pause automatic builds in the Netlify project before merging this branch to main.

## Notes for next session
None.
