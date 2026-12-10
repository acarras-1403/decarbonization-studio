# PROGRESS — Decarbonization Studio

> Claude Code: read this file at the start of every session, before touching
> anything. Update it at every save point. Replace content — do not append.
> History lives in git.

**Session:** 0 — build not started
**Last updated:** 10 December 2026 — by Project Governor, pre-build
**Live URL:** none yet — Netlify project `decarbonization-studio` (ID `ab589a8b-b98e-4fc8-ab4c-576fad54eaef`) exists and is linked to the repo; it will serve https://decarbonization-studio.netlify.app [Rule: fill in after the first successful deploy of the built tool]

## Current state
Nothing built. GitHub repo `decarbonization-studio` created and linked to the Netlify project above. Repo contains CLAUDE.md, PROGRESS.md, product-spec.md, brand-system.md (brand file, moved to docs/ in session 1) and build-lessons.md.
[Rule: this section describes what exists and works right now — never what is planned. Completed checklist items get absorbed here in compressed form.]

## Last session
None — the first build session has not happened yet.
[Rule: 3–5 lines maximum. Replace each session — what was built, changed, or fixed.]

## Remaining work
- [ ] First Session Setup: create docs/, move product-spec.md, brand-system.md and build-lessons.md, commit (see CLAUDE.md Session Protocol)
- [ ] Copy the reusable parts of acarras-1403/LCA-Studio (spec Section 4) and strip everything LCA-specific
- [ ] Data modules (company, hotspots, levers, method items) and calculation engine, with unit tests for spec Section 13 criteria 1–4
- [ ] Build Overview — targets, revenue journey, intensity rates, FLAG check, no-deforestation and supplier engagement cards, gap tiles
- [ ] Build Inventory hotspots — clickable drill-down, FLAG/LSRS view, hotspot panel with levers, scenario sliders
- [ ] Build Levers — library by hotspot and by type, multi-select synced everywhere
- [ ] Build Prioritisation — editable pre-filled table, cost per tonne, MACC
- [ ] Build Decarbonization dashboard — BAU, pathway and target per bucket, 2032 gap, wedges, supplier coverage
- [ ] Build Implementation — read-only project cards for selected levers
- [ ] Build Training — read-only training package for selected levers, by audience
- [ ] Build Method sensitivity — restatement toggles, significance meter, bridge chart, client messages
- [ ] Wire the PDF export: 11-section strategy report from the current session state, reusing LCA Studio's PDF approach
- [ ] Local test pass — full walkthrough of every view, with and without scenario and restatements
- [ ] Acceptance criteria pass — verify every criterion in spec Section "Acceptance Criteria" before deploy
- [ ] Deploy to the existing Netlify project ab589a8b-b98e-4fc8-ab4c-576fad54eaef via MCP (no environment variables needed; production deploy 1 of 3 max)
[Rule: completed items leave this list and are absorbed into Current state. This list only shrinks.]

## Build decisions
None yet.
[Rule: one line per decision made during the build that is not in the spec — prompt structures, field formats, naming choices, library picks. Future sessions depend on these to stay consistent.]

## Known issues
- Netlify free plan: 300 credits/month shared with two live sites, ~15 credits per production deploy. Keep to three deploys.
- The repo is linked to Netlify, so pushes to main can trigger builds. Builder: pause automatic builds in the Netlify project until the final version.
[Rule: bugs, edge cases, and deferred fixes. One line each. Remove when resolved.]

## Notes for next session
None.
[Rule: the builder writes here between sessions. Claude Code reads these aloud at session start, acts on them, then clears this section.]
