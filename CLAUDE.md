# Decarbonization Studio

## Identity
Interactive SBTi decarbonisation strategy for the fictional garment manufacturer Garment Corp, shown by Andrea Carrascosa to interviewers via a public link. All data is fictional.
Tier: 1 — public tool, no login, no database; edits live only for the visit (D2+A1)
Spec version governed: v1.0 — the version of docs/product-spec.md these rules were derived from.
Position: Standalone. No Supabase.

## Session Protocol
At the start of every session:
1. Pull the latest from main before reading anything else.
2. Check docs/product-spec.md: if its version is newer than the "Spec version governed" line, STOP and tell the builder: "The spec has changed since this CLAUDE.md was written — re-run the Project Governor on the revised spec before building, or these rules may contradict it."
3. Read PROGRESS.md in the root — the current state of the build. If missing, recreate it with the structure below, then continue.
4. Increment the session number and update the date in PROGRESS.md.
5. If "Notes for next session" has content: repeat it to the builder, treat it as this session's priorities, then clear it.
6. If this is session 1, run First Session Setup before any build work.

Save point — after completing any module, feature or fix:
1. Update PROGRESS.md: current state, remaining work, build decisions, known issues.
2. Commit and push to main.
3. Tell the builder in one line: "Save point committed: [what changed]."
Do not start the next piece of work before the save point is pushed. An ending session is a save point.

First Session Setup (session 1 only):
1. Create docs/ and move product-spec.md, brand-system.md and build-lessons.md into it.
2. Announce what moved, then commit and push before building anything.

PROGRESS.md structure (for the recreate rule): status header (Session / Last updated / Live URL), Current state, Last session (3–5 lines, replace each session), Remaining work (shrinking checklist), Build decisions (one line each), Known issues, Notes for next session.

## Commands
```
npm install
npm run dev
npm run build
npm test
```

## Tech Stack
React · Vite · Tailwind CSS · shadcn/ui (hand-written in src/components/ui) · Netlify
Deployment: GitHub → Netlify. The Netlify project already exists and is linked to this repo: "decarbonization-studio" (ID ab589a8b-b98e-4fc8-ab4c-576fad54eaef, https://decarbonization-studio.netlify.app). Never create another site; deploy only to this one, via MCP. SPA redirect /* → /index.html 200 so every menu path loads directly.

## Arms
Export — browser only, no server function — PDF strategy report, 11 sections: design per spec Section 3, Export Arm.

## Hard Rules
- No API key, token or credential in any file or commit. This tool needs none.
- Netlify free plan, 300 credits/month shared with two live sites: test locally (npm run build && npm run preview); at most three production deploys this build; no extra sites, no branch deploys. The repo is linked, so every push to main can trigger a build: confirm with the builder at session start that automatic builds are paused.
- Never invent, round or change the baseline inventory, revenue, target rates, method-item effects or supplier figures in spec Section 5. Invent only the lever defaults, implementation, training and message texts, within the spec's rules, all labelled fictional.
- No database, no Supabase client, no browser storage. Session state lives in React state; "Reset all" restores defaults.
- Reuse from the public repo acarras-1403/LCA-Studio (main) before writing anything new: Tailwind/PostCSS/Vite config, index.css tokens (light mode only), src/components/ui, src/pdf, scripts/build-pdf-fonts.py, number formatting, hand-rolled SVG charts, netlify.toml. Strip all LCA-specific code. No charting library.
- Read docs/build-lessons.md before building; it records fixes already paid for.

## Brand
Brand is governed by docs/brand-system.md (approved and derived rules, tokens, contrast checker). Light mode only. Hard rules that always hold:
- Background #F7F5F2, text #1F1D1B. Granate #7A1F2B is the only action colour (buttons, links, active menu, headings); hover #5C1520. Never Tailwind blue or gray defaults.
- Sage #8A9A7B for accents only, never text or buttons; sage dark #5E6E52 secondary text; sage light #E6EBE1 cards.
- Source Serif 4 600 headings, Source Sans 3 400/600 body, self-hosted via Fontsource. Radius 7 px, hairlines not shadows, no gradients, no flashy animation. Text contrast ≥ 4.5:1; every chart mark carries a text label.
- Tool name "Decarbonization Studio" with a z; all other copy British English. No middle dots as separators. Wordmark "Andrea Carrascosa" as text in granate.

## Business Rules
- Baseline 2024 must total 100,000 tCO2e (S1 2,400; S2 3,600; S3 94,000); FLAG 23,100 split LUC 4,710 / LM net biogenic CO2 3,825 / LM production 14,565; removals 0, shown separately, never netted.
- Buckets: Scope 1+2, Scope 3 non-FLAG (S3 − FLAG), FLAG. Targets linear absolute from 2024: 4.2%, 2.5%, 3.03% per year, to 2032. FLAG target required when FLAG ≥ 20% of total.
- Revenue €250M in 2024, growth g default 10%/yr. Required intensity reduction/yr = 1 − (I_target2032 ÷ I_2024)^(1/8).
- BAU per hotspot portion = base × (1+g)^(t−2024). Levers act from their start year; levers on the same portion multiply: BAU × Π(1 − p). "total" levers reduce FLAG and non-FLAG portions alike.
- MACC and cost per tonne use standalone 2032 abatement; pathway, gap and wedges use combined abatement. Cost per tonne = (yearly investment − yearly savings) ÷ tCO2e avoided per year; negative = net saving.
- Gap = modelled 2032 − target 2032 per bucket; positive = shortfall.
- Supplier engagement: 10% of Category 1 emissions in 2024 → 70% by 2031; modelled = 10% + coverage of selected supplier levers by start year, capped at 100%.
- Method toggles restate the base year everywhere (targets, BAU, pathway, PDF). Significance = Σ |tCO2e change per affected hotspot| ÷ original base; ≥ 5% → "recalculate base year and targets".
- Scenario sliders (revenue growth, hotspot ±50%) never alter the locked baseline display; show the global "Scenario active" / "Base year restated" chips while active.
- 3 significant figures on screen and in the PDF; full precision in calculations. "Fictional data" banner on every view and in the PDF footer.
- Unit tests must reproduce spec Section 13 criteria 1–4 exactly.

Out of scope — do not build: login or permissions; multiple clients or client switching; saving anything after the tab closes; editable project management; real client data or real factors; Excel or CSV export; target setting under Net-Zero Standard V2.0 (note only); 2050 pathway modelling; Spanish interface; dark mode; AI features.

## Reference Docs
Read before building the related part:
- docs/product-spec.md — data tables, lever library, method items, views, logic, PDF design, acceptance criteria
- docs/brand-system.md — full brand system and tokens
- docs/build-lessons.md — lessons from the LCA Studio build
PROGRESS.md in the root is read at every session start per the Session Protocol.
