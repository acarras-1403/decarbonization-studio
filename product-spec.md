# Product Spec — Decarbonization Studio

**Version:** 1.0
**Date:** 10 December 2026
**Author:** Andrea Carrascosa
**Status:** Confirmed
> The Tool Architect sets this to **Confirmed** when the builder confirms the Phase 10 summary. The Project Governor will not accept a spec in any other status.

---

> **How to use this template**
> Fill in every section that applies to your tool. Sections marked **CONDITIONAL** can be skipped if the condition does not apply. Text in `[brackets]` is a placeholder — replace it. When complete, this document is handed to the Project Governor skill to produce a CLAUDE.md. For Tier 2 and Tier 3 tools, Claude Code builds all Supabase infrastructure via MCP during the build session using the information in this spec. A Supabase QA skill can be used after the build to verify the setup.

---

## Section 1 — Tool Summary

**Tool name:** Decarbonization Studio (spelled with a "z" in the name; all other interface copy uses British English, e.g. "decarbonisation", "organisation").

**What it does:** An interactive, SBTi-aligned decarbonisation strategy for one fictional garment manufacturer, **Garment Corp**. It walks from targets and revenue, through a clickable inventory of hotspots (including FLAG emissions split by the GHG Protocol Land Sector and Removals Standard), to decarbonisation levers per hotspot, a prioritisation table with a marginal abatement cost curve, a modelled reduction pathway against the SBTi targets with the remaining gap, a supplier engagement target, read-only implementation and training views, a method-sensitivity screen with base-year restatement toggles, and a branded PDF strategy report.

**Who uses it:** Andrea Carrascosa and the interviewers of a product case interview. The case: a decarbonisation strategy designed for one garment client worked well; how can it be scaled into a platform feature for 10 more garment clients? Users understand GHG accounting and SBTi; the tool can use professional terminology.

**Why it exists:** To show, in a working product built in 24 hours, how a one-off consulting strategy becomes a repeatable feature: same structure, same lever library, same logic, applicable to any garment manufacturer by swapping the baseline data. **All data is fictional.**

**Build status:** First build — no prior version. Built in one day, reusing as much as possible from the LCA Studio build (`https://github.com/acarras-1403/LCA-Studio`, public repo, same builder, same brand, same stack). Efficiency and low credit use are explicit priorities.

---

## Section 2 — Classification

### Data Model

**Decision:** D2

| Label | What it means | This tool? |
|-------|--------------|-----------|
| D1 — Hardcoded | All data is written into the code by the developer. Users cannot input anything that persists. The tool displays what the developer put in. | No |
| D2 — Session | Data enters the tool during use and disappears when the tab closes. No database. Covers both uploaded files and form inputs. | Yes |
| D3 — Persisted | Data is written to a database and survives after the session ends. Supabase is required. | No |

**Reason:** The baseline company data is written into the code; during a visit the user edits lever inputs, selects levers, runs a scenario and toggles method restatements, and none of this needs to survive closing the tab (confirmed by the builder).

**D3 is triggered if any of the following are true — check all that apply:**
- [ ] Data must be retrievable after the session ends
- [ ] Multiple sessions contribute to the same dataset
- [ ] An audit trail or history is needed
- [ ] Data submitted by one person must be visible to another
- [ ] Results must be accessible via a URL after the session ends
- [ ] Files uploaded by users must be stored and retrievable later

---

### Access Model

**Decision:** A1

| Label | What it means | This tool? |
|-------|--------------|-----------|
| A1 — Public | Anyone with the URL can use it. No login, no account required. | Yes |
| A2 — Authentication | Users must log in. All logged-in users see the same thing and have the same permissions. | No |
| A3 — Authorization | Users must log in and have different roles. Different roles see different data or have different permissions. | No |

**Reason:** A demo for one fictional client, shared by link with interviewers; the builder explicitly wants no permissions.

> **Promotion rule:** Auth requires a database. If the access model is A2 or A3, the data model is D3 — even when all displayed content is fixed. D1/D2 combined with A2/A3 are not valid classifications; they resolve to D3.

---

### If Access Model is A2 — complete both questions

Not applicable — the access model is A1.

---

### If Access Model is A3 — define all roles

Not applicable — the access model is A1.

---

### Tier

**Tier:** 1

| Tier | D+A combination | Stack | Deployment |
|------|----------------|-------|------------|
| 1 | D1+A1 or D2+A1 | Netlify only | Netlify |
| 2 | D3+A1 | Netlify + Supabase (no auth) | Netlify |
| 3 | D3+A2 or D3+A3 | Netlify + Supabase (auth + RLS) | Netlify |

---

### Standalone or Stack

**This tool is:** Standalone — no database at all. It does not use Supabase.

---

## Section 3 — Arms

Arms are capabilities added to the tool. They do not change the tier.

> **Document search and AI knowledge bases are outside this framework version.**

---

### AI API Arm

**Active:** No

---

### Export Arm

**Active:** Yes

| Detail | Answer |
|--------|--------|
| Format | PDF only, generated in the browser (no server function). |
| What is exported | The current state of the session: baseline (or restated baseline if method toggles are on), active scenario values, the selected levers with their (possibly edited) inputs, and every result derived from them. |
| PDF design intent | **A4 portrait, brand-styled** (Section 10), built by reusing LCA Studio's PDF approach: `jspdf`, the embedded subset fonts produced by `scripts/build-pdf-fonts.py`, and hand-drawn vector charts. Headings Source Serif 4 600 in granate, body Source Sans 3, sage accents, generous white space, no gradients or shadows. Footer on every page: "Decarbonization Studio", "Garment Corp", page X of Y, "Fictional data — demonstration only". If a scenario or method restatement is active, a granate label on the cover and in the footer says so ("Scenario: revenue growth 8%/yr, 2 hotspots adjusted" / "Base year restated: 3 method changes applied"). **Sections in order:** (1) **Cover** — Andrea Carrascosa text wordmark (Source Serif 4 600, granate), title "Decarbonisation strategy — Garment Corp", base year 2024, target year 2032, report date, "Fictional data — demonstration only". (2) **Executive summary** — targets per bucket (Scope 1+2, Scope 3 non-FLAG, FLAG), required absolute and intensity reduction per year, modelled 2032 emissions with selected levers, gap to target per bucket, supplier engagement coverage vs target, total yearly investment, total yearly savings, weighted average cost per tonne. (3) **Baseline inventory and hotspots** — table by scope and category, the hotspot breakdown of Category 1, top 10 hotspots with share. (4) **FLAG split and no-deforestation** — FLAG share of total and the ≥ 20% check result, FLAG emissions by LSRS category, removals line (reported separately, not netted), no-deforestation commitment card content. (5) **Selected levers** — table: type, lever, hotspot(s), control, time horizon, reduction %, start year, yearly investment, yearly savings, tCO2e avoided per year (2032, standalone), cost per tonne. (6) **Marginal abatement cost curve** — redrawn as vector, same encoding as the screen. (7) **Pathway against target and gap** — one chart per bucket (BAU, modelled pathway, target line, gap in 2032), plus the supplier engagement coverage line against its target. (8) **Implementation and risks** — one block per selected lever: project, owner role, status, risk level, top risks, actionable advice, investment, cost per tonne. (9) **Training plan** — the training package for the selected levers, grouped by audience. (10) **Method sensitivity and rebaselining risk** — the method items, their base-year effect, which are applied, cumulative significance vs the 5% threshold, recommended actions, client communication text. (11) **Assumptions and disclaimer** — the assumptions list from Section 9 and: "All figures in this report are fictional and for demonstration only. They must not be used for decisions, claims or communication." |

---

### Email Arm

**Active:** No

---

### Scheduled Automation Arm

**Active:** No

---

## Section 4 — Stack and Deployment

### All Tiers

| Detail | Answer |
|--------|--------|
| Frontend framework | React + Vite + Tailwind |
| Deployment target | Netlify |
| Netlify MCP | Active — Netlify is connected via Claude Desktop Connectors. The Netlify project already exists and is linked to the GitHub repo: name `decarbonization-studio`, ID `ab589a8b-b98e-4fc8-ab4c-576fad54eaef`, URL https://decarbonization-studio.netlify.app. Claude Code deploys to this project only and never creates another site. Configure SPA routing so deep links to every menu section (e.g. `/levers`, `/dashboard`) load: redirect all paths to `index.html` with status 200. |

**Netlify credits — binding constraint:** the builder's Netlify account is on the free plan (300 credits per month, hard limit, shared with two other live sites). Each successful production deploy costs about 15 credits. Test locally with `npm run dev` / `npm run preview`; deploy to production **at most three times** in this build (first live version, one fix round, final). Do not create extra sites or branch deploys.

**GitHub — pre-build requirement for all Tier 1, 2, and 3 tools:**
The user creates the GitHub repo before the first Claude Code session. The product-spec.md, CLAUDE.md, and PROGRESS.md must be uploaded to the repo root before Claude Code opens. Claude Code assumes the repo exists, commits changes regularly, and pushes to main. It does not create or configure the repo.

**Additional files uploaded flat to the repo root:** `brand-system.md` (portable brand system from the LCA Studio build) and `build-lessons.md` (lessons from the LCA Studio build — read before building).

**Reuse from LCA Studio (public repo `acarras-1403/LCA-Studio`, branch main) — copy, adapt, do not rewrite from scratch:**
- `tailwind.config.js`, `postcss.config.js`, `vite.config.js`, the brand tokens in `src/index.css` (light mode only), `netlify.toml` (SPA redirect, asset caching).
- `src/components/ui/` hand-written shadcn-style primitives (the shadcn CLI cannot reach its registry from a cloud session).
- `src/pdf/` report scaffolding and `scripts/build-pdf-fonts.py` with the embedded, subset Source Serif 4 / Source Sans 3 fonts (including the synthesised superscripts).
- Number formatting helpers (3 significant figures, en-GB) from `src/lib`.
- Hand-rolled SVG chart approach (no charting library).
- Remove everything LCA-specific (Supabase client, Excel, i18n ES, dark mode, studies routing). The `.env.example` and Supabase packages are **not** needed.

---

### CONDITIONAL: Supabase project — only complete if Tier 2 or Tier 3

Not applicable — Tier 1, no database.

---

### CONDITIONAL: Only complete if this tool is part of a stack

Not applicable — standalone.

---

## Section 5 — Data Architecture

### CONDITIONAL: Only complete if Data Model is D3

Not applicable — D2. All baseline data lives in versioned data modules in the code (e.g. `src/data/company.js`, `hotspots.js`, `levers.js`, `methodItems.js`). Session state (lever selections and edits, scenario values, method toggles) lives in React state and resets on reload. A visible **"Reset all"** control in the header restores the defaults. Do not use browser storage.

**Fixed company data (fictional, base year 2024) — use exactly these figures:**

- Company: **Garment Corp**, garment manufacturer: owns one cut-and-sew and finishing site; most fabric and part of garment assembly are outsourced to Tier 1 and Tier 2 suppliers.
- Revenue 2024: **€250 million**. Default revenue growth: **10% per year**.
- Scope 2 reported market-based.

**Baseline inventory 2024 (tCO2e) — hotspots are the clickable leaves:**

| Scope / category | Area | Hotspot (id) | tCO2e | FLAG share | LSRS split of the FLAG part (LUC / LM net biogenic CO2 / LM production) |
|---|---|---|---|---|---|
| Scope 1 | Own site | Natural gas boilers (`s1_gas`) | 1,600 | 0% | — |
| Scope 1 | Own site | Company vehicles (`s1_fleet`) | 500 | 0% | — |
| Scope 1 | Own site | Refrigerant leaks (`s1_refrig`) | 300 | 0% | — |
| Scope 2 | Own site | Purchased electricity (`s2_elec`) | 3,600 | 0% | — |
| Scope 3 Cat 1 | Raw materials | Wool (`c1_wool`) | 12,000 | 95% | 5% / 15% / 80% |
| Scope 3 Cat 1 | Raw materials | Cotton (`c1_cotton`) | 9,000 | 70% | 20% / 25% / 55% |
| Scope 3 Cat 1 | Raw materials | Polyester (`c1_poly`) | 10,000 | 0% | — |
| Scope 3 Cat 1 | Raw materials | Leather (`c1_leather`) | 4,000 | 90% | 45% / 5% / 50% |
| Scope 3 Cat 1 | Raw materials | Viscose (`c1_viscose`) | 3,000 | 60% | 70% / 20% / 10% |
| Scope 3 Cat 1 | Tier 2 fabric production | Process heat — dyeing and finishing (`c1_t2_heat`) | 15,000 | 0% | — |
| Scope 3 Cat 1 | Tier 2 fabric production | Electricity — spinning, weaving, knitting (`c1_t2_elec`) | 11,000 | 0% | — |
| Scope 3 Cat 1 | Tier 1 garment assembly | Electricity (`c1_t1_elec`) | 5,000 | 0% | — |
| Scope 3 Cat 1 | Tier 1 garment assembly | Heat (`c1_t1_heat`) | 3,000 | 0% | — |
| Scope 3 Cat 1 | Trims and packaging | Trims and packaging (`c1_pack`) | 6,000 | 0% | — |
| Scope 3 Cat 3 | Fuel and energy | Fuel- and energy-related activities (`c3_fera`) | 2,000 | 0% | — |
| Scope 3 Cat 4 | Upstream transport | Air freight (`c4_air`) | 4,500 | 0% | — |
| Scope 3 Cat 4 | Upstream transport | Sea and road freight (`c4_sea`) | 2,500 | 0% | — |
| Scope 3 Cat 5 | Waste | Production waste (`c5_waste`) | 1,000 | 0% | — |
| Scope 3 Cat 6 | Business travel | Business travel (`c6_travel`) | 500 | 0% | — |
| Scope 3 Cat 7 | Commuting | Employee commuting (`c7_commute`) | 500 | 0% | — |
| Scope 3 Cat 9 | Downstream transport | Downstream transport (`c9_down`) | 1,500 | 0% | — |
| Scope 3 Cat 12 | End of life | End-of-life treatment of sold garments (`c12_eol`) | 3,500 | 0% | — |

Checks Claude Code must verify in a unit test: Scope 1 = 2,400; Scope 2 = 3,600; Scope 3 = 94,000; total = 100,000. FLAG = 11,400 + 6,300 + 3,600 + 1,800 = **23,100** (23.1% of total → FLAG target required). FLAG by LSRS category: LUC = 570 + 1,260 + 1,620 + 1,260 = 4,710; LM net biogenic CO2 = 1,710 + 1,575 + 180 + 360 = 3,825; LM production = 9,120 + 3,465 + 1,800 + 180 = 14,565. Non-FLAG Scope 3 = 70,900. Land management CO2 removals reported in 2024: **0** (shown as a separate line, "not claimed in base year").

**Supplier engagement baseline:** 10% of Category 1 emissions (by tCO2e) come from suppliers with validated science-based targets in 2024. Target: **70% by 2031** (within 5 years of target submission).

**No-deforestation commitment (fixed content):** commodities in scope: leather (cattle) and viscose (wood pulp); cotton monitored. Deforestation and conversion cutoff date **2020**. Target date: within two years of FLAG target submission and no later than **31 December 2030** (SBTi FLAG Guidance v1.2, March 2026). Status shown as "Commitment drafted — traceability for leather at 40%, viscose at 65%" (fictional). Aligned with the Accountability Framework initiative.

**Lever library (pre-filled, editable in the session):** each lever has: id, name, type, target hotspot id(s), `applies_to` (`total` / `non_flag` / `flag` / `flag_luc` / `flag_lm_co2` / `flag_lm_prod`), reduction % on that portion, start year, control (High / Medium / Low), time horizon (Quick win / Short-term / Medium-term / Long-term), yearly investment (€), yearly savings (€), supplier engagement coverage gained (percentage points of Category 1, supplier engagement levers only), plus read-only implementation and training content. Claude Code invents the numeric defaults within these rules: reduction 5–90%, start years 2025–2030, at least five levers with negative cost per tonne (net saving), at least three above €100 per tonne, all values plausible for the garment sector and labelled fictional. **Levers by type:**

| Type | Lever | Hotspot(s) | applies_to |
|---|---|---|---|
| Quick win | Renewable electricity at own site (green tariff / PPA) | `s2_elec` | total |
| Quick win | Refrigerant leak management and low-GWP refrigerants | `s1_refrig` | total |
| Quick win | Shift air freight to sea | `c4_air` | total |
| Quick win | Recycled and reduced packaging | `c1_pack` | total |
| Technical | Electrify own-site heat (heat pumps) | `s1_gas` | total |
| Technical | Electric company fleet | `s1_fleet` | total |
| Technical | Reduce Tier 2 heating demand (heat recovery, low-temperature dyeing, coal phase-out) | `c1_t2_heat` | total |
| Technical | Cleaner electricity mix at Tier 2 mills (on-site solar, renewable sourcing) | `c1_t2_elec` | total |
| Technical | Tier 1 energy efficiency and rooftop solar | `c1_t1_elec`, `c1_t1_heat` | total |
| Materials | Recycled polyester | `c1_poly` | total |
| Materials | Preferred cotton (organic / certified) | `c1_cotton` | total |
| Materials | Recycled wool | `c1_wool` | total |
| Materials | Lower-impact leather | `c1_leather` | total |
| Design | Lighter fabrics | `c1_wool`, `c1_cotton`, `c1_poly`, `c1_t2_heat`, `c1_t2_elec` | total |
| Design | Fewer blends (mono-material, recyclable) | `c12_eol` | total |
| Design | Durability standards | `c1_wool`, `c1_cotton`, `c1_poly` | total |
| Volume | Repair and resale programme | `c1_wool`, `c1_cotton`, `c1_poly`, `c12_eol` | total |
| Volume | Less overproduction (demand planning, made-to-order lines) | all Category 1 hotspots | total |
| Supplier engagement | Tier 2 supplier SBT programme (capacity building, data sharing, co-investment) | `c1_t2_heat`, `c1_t2_elec` | total |
| Supplier engagement | Tier 1 supplier SBT programme | `c1_t1_elec`, `c1_t1_heat` | total |
| Land and agriculture (FLAG) | Regenerative grazing for wool | `c1_wool` | flag_lm_co2 and flag_lm_prod (two portions, same %) |
| Land and agriculture (FLAG) | Reduced synthetic fertiliser and precision nitrogen for cotton | `c1_cotton` | flag_lm_prod |
| Land and agriculture (FLAG) | Regenerative cotton (soil carbon) | `c1_cotton` | flag_lm_co2 |
| Land and agriculture (FLAG) | Deforestation- and conversion-free sourcing (2020 cutoff) | `c1_leather`, `c1_viscose` | flag_luc |
| Land and agriculture (FLAG) | Certified low-risk pulp for viscose (FSC / PEFC) | `c1_viscose` | flag_luc |

A lever may cover several hotspots; its reduction % applies to the named portion of each. Hotspots with no lever in this list (Cat 3, 5, 6, 7, 9) show "No lever in this version" when opened.

**Method sensitivity items (fixed content, each with an on/off toggle, default off):**

| Id | Method change | Affected hotspots | Restated effect on base year | Recommended action |
|---|---|---|---|---|
| M1 | Emission factor database update (new fibre dataset version) | all five raw-material hotspots | +7% on each | Recalculate base year and current year with the same database version; document the version in the inventory report |
| M2 | Recycling allocation changed (cut-off → circular footprint approach) | `c1_poly`, `c12_eol` | −15% on `c1_poly`, +10% on `c12_eol` | Fix one allocation rule in the inventory methodology and apply it to all years |
| M3 | Tier 2 data moved from spend-based to supplier activity data | `c1_t2_heat`, `c1_t2_elec` | −12% on each | Restate the base year with activity data where available; keep spend-based only as gap filling |
| M4 | Scope 2 contractual instruments failing quality criteria | `s2_elec` | +25% | Replace non-qualifying certificates; disclose location-based alongside market-based |
| M5 | Statistical land-use change (sLUC) added for cotton and viscose under the LSRS | `c1_cotton`, `c1_viscose` | +900 tCO2e LUC on each (added to the FLAG LUC portion) | Include LUC in the base year as required by the LSRS and the FLAG guidance |

Each item also carries a **client communication message** (fixed text, written by Claude Code in plain professional English), e.g. for M1: "Garment Corp's 2024 footprint has been restated from 100,000 to [restated] tCO2e. This reflects an update to the emission factor database, not a change in what Garment Corp produced or bought. Targets are recalculated on the restated base so progress remains comparable year to year." The bracket is filled live.

**File storage:** No.

**Derived or calculated data:** Yes — every chart, total, target, gap, cost per tonne, coverage and significance check in Section 9, recomputed live from the fixed data plus the session state.

---

## Section 6 — Access and Permissions

### CONDITIONAL: Only complete if Access Model is A2 or A3

Not applicable — the access model is A1.

---

## Section 7 — GDPR

### MANDATORY DECISION: Complete this section for every D3 tool.

Not applicable — this is a D2 tool: nothing is stored, and the tool collects no personal data.

---

## Section 8 — Screen and UI Structure

**Global elements (every view):**
- **Left menu** (collapsible to icons on narrow screens), in this order: Overview, Inventory hotspots, Levers, Prioritisation, Decarbonization dashboard, Implementation, Training, Method sensitivity. Each item has its own URL path.
- **Header:** "Decarbonization Studio" (Source Serif 4 600), company name "Garment Corp — garment manufacturer", a **Download PDF** button (primary, granate), a **Reset all** button (secondary).
- **Status chips under the header**, shown only when active: "Scenario active" (with "Reset scenario"), "Base year restated (n method changes)". Both stay visible on every view so the interviewer always knows which numbers they are seeing.
- **Fictional-data banner** (slim, sage light background): "Fictional data — demonstration only."
- **Selected levers counter** in the menu next to "Levers" (a count badge, e.g. "Levers" with a badge "12").
- **Footnote** on Overview and in the PDF: "Targets follow SBTi Corporate Net-Zero Standard V1.3.1 and FLAG Guidance v1.2. Corporate Net-Zero Standard V2.0 applies to target submissions from 2027."
- Language: British English only. Light mode only. Desktop and laptop first (interview setting); usable on tablet; on phone the layout stacks and tables scroll inside their own box.

### Overview

- **Purpose:** The first picture: where Garment Corp stands, where it must be by 2032, and how steep the journey is.
- **What is visible:**
  - Target cards for three buckets — **Scope 1+2** (−4.2%/yr linear, 1.5°C), **Scope 3 non-FLAG** (−2.5%/yr linear, well-below 2°C), **FLAG** (−3.03%/yr linear) — each with base 2024 emissions, 2032 target, absolute reduction required (% and tCO2e), and the **required intensity reduction per year** (tCO2e per €M revenue), with a one-line explanation: "Revenue grows 10% a year, so intensity must fall faster than absolute emissions."
  - Net-zero card: net zero by 2050 (long-term ambition shown as text only).
  - Chart "Journey to 2032": revenue (bars, €M, 2024–2032) and the three absolute target lines (tCO2e), plus the intensity target line on a second axis or a separate small chart.
  - Emissions by scope (stacked bar or three tiles): Scope 1, Scope 2, Scope 3 (with FLAG share marked).
  - **FLAG check card:** FLAG share of total vs the 20% threshold → "FLAG target required" (or "not required" if a scenario drops it below 20%).
  - **No-deforestation commitment card** (content from Section 5).
  - **Supplier engagement card:** 10% today → 70% by 2031; modelled coverage from selected supplier engagement levers.
  - Headline gap tile: "Gap to 2032 target with selected levers" per bucket (links to the dashboard).
- **User actions:** Click any card to jump to the related view.
- **What happens next:** Values recalculate whenever the scenario, the method toggles or the selected levers change.

### Inventory hotspots

- **Purpose:** Show where emissions come from, visually, and open the levers for any hotspot.
- **What is visible:**
  - A **clickable drill-down** (treemap preferred; Claude Code may choose an equivalent such as nested horizontal bars) with a breadcrumb: Total → Scope → Category → Area → Hotspot. Each block shows name, tCO2e and % of the current level and of the total. Scope 3 Category 1 must be the visually dominant block and drill into Raw materials (wool, cotton, polyester, leather, viscose), Tier 2 fabric production, Tier 1 garment assembly, Trims and packaging.
  - A **"Locked baseline"** label with a lock icon.
  - A **FLAG view** toggle: colours the tree by FLAG vs non-FLAG and shows a side panel with FLAG emissions by LSRS category (Land use change / Land management net biogenic CO2 / Land management production emissions) and a separate "Land management CO2 removals: 0 (not claimed in base year — removals are reported separately and never netted against emissions)".
  - **Hotspot panel** (opens on clicking a leaf): emissions, share of total, FLAG portion and its LSRS split, and the list of levers for this hotspot with their type badge, each with a checkbox (select / deselect) and a link "Open in Levers".
  - **Scenario panel** (collapsible, closed by default): "Run a scenario — the baseline stays locked." Slider for revenue growth (0–20%/yr, default 10%) and one slider per hotspot (−50% to +50% of its baseline, default 0), plus "Reset scenario". While any value differs from default, the "Scenario active" chip shows globally.
- **User actions:** Drill down and back up, switch FLAG view, open a hotspot, select levers, adjust scenario sliders, reset.
- **What happens next:** Selecting a lever here selects it everywhere. Scenario changes propagate to all views and the PDF.

### Levers

- **Purpose:** The full lever library, browsable by hotspot or by type.
- **What is visible:** Two grouping options (tabs): **By hotspot** (default — hotspots ordered by emissions, each listing its levers) and **By type** (Quick win, Technical, Materials, Design, Volume, Supplier engagement, Land and agriculture (FLAG)). Each lever card: name, type badge, hotspot(s), one-line description, reduction %, cost per tonne, control, time horizon, and a checkbox. Filter chips by type; "Select all quick wins" shortcut. Opening from a hotspot scrolls to and highlights that hotspot's group.
- **User actions:** Multi-select levers, filter, open a lever (expands description).
- **What happens next:** "Go to prioritisation" button carries the selection.

### Prioritisation

- **Purpose:** Compare and choose levers on control, time and cost.
- **What is visible:**
  - **Table** with one row per lever (all levers, selected ones highlighted): select checkbox, type, lever, hotspot(s)/area, control (dropdown High/Medium/Low), time horizon (dropdown), reduction % (number), start year (2025–2032), yearly investment € (number), yearly savings € (number), tCO2e avoided per year in 2032 (calculated, standalone), **cost per tonne** (calculated, € per tCO2e; negative values shown in sage dark with "net saving"). All editable cells are pre-filled. Sortable by any column; filter by type, control and horizon. A small "edited" marker on changed cells and a "reset this lever" action.
  - **Marginal abatement cost curve (MACC):** one bar per **selected** lever, width = tCO2e avoided per year in 2032 (standalone), height = cost per tonne, ordered from lowest to highest cost, bars below zero = net saving. Bar colour by lever type (categorical scale from brand-system.md). Hover/click shows the lever; a toggle "Show all levers" includes unselected ones in grey.
  - Summary row: total yearly investment, total yearly savings, total tCO2e avoided (combined, from the pathway model), weighted average cost per tonne.
- **User actions:** Edit inputs, select/deselect, sort, filter, reset.
- **What happens next:** Every change updates the dashboard, implementation, training and PDF immediately.

### Decarbonization dashboard

- **Purpose:** Model the reductions of the chosen levers against the targets and show the gap.
- **What is visible:**
  - Bucket switch: **Scope 1+2 / Scope 3 non-FLAG / FLAG / Total**.
  - **Gap-to-target chart** (2024–2032): BAU line (dashed, grows with revenue), modelled pathway with selected levers (solid granate), SBTi target line (sage dark), and the 2032 gap shaded and labelled in tCO2e and % of target ("Shortfall 4,300 tCO2e" or "Target met with 1,200 tCO2e headroom").
  - **Wedge view** (stacked areas under BAU) of reductions by lever type, so the interviewer sees which types close the gap.
  - **Supplier engagement chart:** coverage % 2024–2031 from selected supplier engagement levers vs the 70% target line.
  - Tiles: 2032 modelled emissions, % reduction vs base, required intensity reduction per year vs achieved intensity reduction per year.
- **User actions:** Switch bucket, hover for values, click a wedge to go to its levers.
- **What happens next:** Recalculates live.

### Implementation (read-only)

- **Purpose:** Very high-level snapshot of how the strategy would be run once adopted.
- **What is visible:** One card per **selected** lever, grouped by status: project name, owner role (e.g. "Head of Sourcing" — no personal names), status (Not started / On track / At risk / Delayed — fictional), risk level (High / Medium / Low), top 2–3 risks, actionable advice (2–3 bullets), yearly investment, cost per tonne, start year. Summary bar: number of projects by status and by risk level.
- **User actions:** Filter by status or risk; nothing editable.
- **What happens next:** Empty state if no levers are selected, with a link to Levers.

### Training (read-only)

- **Purpose:** The training package the client needs to deliver the selected levers.
- **What is visible:** Training modules derived from the selected levers, grouped by audience (Sourcing and buying, Design and product, Operations / own site, Tier 1 suppliers, Tier 2 suppliers, Farm and fibre suppliers, Leadership). Each module: title, linked lever(s), learning objective (one line), format (workshop / e-learning / on-site coaching), duration, priority (from the lever's time horizon). Modules shared by several levers appear once with all levers listed.
- **User actions:** Filter by audience; nothing editable.

### Method sensitivity

- **Purpose:** Separate physical change (what the company actually does) from method change (how it is measured), and show the rebaselining risk.
- **What is visible:**
  - Short explanation: "Physical changes — real reductions, organic growth or decline — do not trigger a base-year recalculation. Method changes, structural changes and errors can. SBTi expects a recalculation when the cumulative change is significant (5% threshold)."
  - Table of M1–M5: method change, affected hotspots, effect on the 2024 base (tCO2e and % of total), recommended action, and a **toggle "Apply restatement"**.
  - **Significance meter:** cumulative absolute effect of the applied items as % of the original base, against the 5% threshold → "Below threshold — no recalculation required" or "Above threshold — base year and targets must be recalculated".
  - **Bridge chart:** Original 2024 base → one bar per applied method item (up/down) → Restated 2024 base → physical change to 2032 (BAU growth, then lever reductions) → Modelled 2032. Method bars in one colour, physical bars in another.
  - For each applied item, the **client communication message** in a copyable box.
- **User actions:** Toggle items, copy messages.
- **What happens next:** When any toggle is on, the restated base replaces the original base everywhere (targets, BAU, pathway, PDF) and the "Base year restated" chip shows globally.

---

## Section 9 — Logic and Calculations

**What is calculated or scored:** SBTi near-term targets per bucket, required absolute and intensity reductions, BAU and lever-modelled pathways, the 2032 gap, cost per tonne per lever, the MACC, supplier engagement coverage, FLAG share and LSRS split, and the method restatement and its significance.

**Inputs:** Fixed data (Section 5) plus session state: revenue growth g (default 0.10), hotspot scenario adjustments a_h (default 0), lever selections and edited lever inputs, method toggles.

**Formula or rules:**

1. **Base (with method restatements):** for each hotspot h, E_h = baseline_h adjusted by every applied method item (percentage items multiply that hotspot; M5 adds tCO2e to the FLAG LUC portion and to the hotspot total). Then apply the scenario: E_h ← E_h × (1 + a_h). The FLAG part of h is E_h × flag_share_h, split by the hotspot's LSRS shares; M5 additions go to LUC. Recompute flag_share and the LSRS split from the resulting portions.
2. **Buckets:** Scope 1+2 = Scope 1 + Scope 2 hotspots; FLAG = sum of FLAG portions; Scope 3 non-FLAG = Scope 3 total − FLAG.
3. **FLAG check:** FLAG ÷ total ≥ 20% → "FLAG target required".
4. **Targets (linear absolute contraction from base year 2024):** T_b(t) = E_b(2024) × (1 − r_b × (t − 2024)) for t = 2024…2032, with r = 0.042 (Scope 1+2), 0.025 (Scope 3 non-FLAG), 0.0303 (FLAG). Total target = sum of buckets. Targets are always computed on the base currently in force (original or restated) — that is what recalculation means.
5. **Revenue:** R(t) = 250 × (1 + g)^(t − 2024), € million.
6. **Intensity:** I_target_b(t) = T_b(t) ÷ R(t). **Required intensity reduction per year** = 1 − (I_target_b(2032) ÷ I_b(2024))^(1/8). Check at defaults: Scope 1+2 → 13.6%/yr; Scope 3 non-FLAG → 11.6%/yr (absolute 2032 = 66.4% and 80.0% of base; revenue factor 1.1^8 = 2.1436).
7. **Business as usual:** BAU_h(t) = E_h × (1 + g)^(t − 2024), applied to every portion of the hotspot (activity grows with revenue; no exogenous grid or supplier decarbonisation assumed — conservative).
8. **Lever effect:** a selected lever with reduction p on portion P of hotspot h is active from its start year s: factor = (1 − p) for t ≥ s, 1 before. **Several levers on the same hotspot are applied one after the other** to the remaining emissions: modelled portion = BAU portion × Π(1 − p_i) over active levers on that portion. (Multiplication is order-independent, so the result does not depend on selection order.) A lever with `applies_to = total` reduces every portion (FLAG and non-FLAG) of the hotspot proportionally. Modelled bucket and total emissions are sums of modelled portions.
9. **Gap:** Gap_b(2032) = Modelled_b(2032) − T_b(2032). Positive = shortfall; negative = target met with headroom. Shown in tCO2e and as % of T_b(2032).
10. **Avoided emissions per lever (for MACC and cost per tonne):** standalone, in 2032: A_l = BAU(2032) of the lever's portions × p_l (as if it were the only lever). **Combined avoided** (summary and wedges) = BAU(2032) − Modelled(2032). Wedge attribution by type: allocate combined avoided on each portion to its active levers in proportion to −ln(1 − p_i), so wedges sum exactly to the combined total.
11. **Cost per tonne:** C_l = (yearly investment_l − yearly savings_l) ÷ A_l, € per tCO2e avoided per year. Negative = net saving. If A_l = 0, show "—". Weighted average cost = Σ(investment − savings) over selected levers ÷ combined avoided.
12. **Supplier engagement coverage:** coverage(t) = 10% + Σ coverage gained by selected supplier-engagement levers with start year ≤ t, capped at 100%; compared with the 70% target in 2031 (target line linear from 10% in 2024 to 70% in 2031).
13. **Method significance:** cumulative = Σ over applied items and their affected hotspots of |tCO2e change| ÷ original total base × 100 (an item that raises one hotspot and lowers another counts both changes). ≥ 5% → "Above threshold — recalculate base year and targets". Show each item's own % too (at defaults: M1 ≈ 2.7%, M2 ≈ 1.85%, M3 ≈ 3.1%, M4 0.9%, M5 1.8%; all applied ≈ 10.3% — individually small, cumulatively significant: the key demo point).
14. **Display:** 3 significant figures for tCO2e and €, whole percentages with one decimal where below 10%, en-GB number format. Full precision in all intermediate calculations.

**Output:** Target cards, intensity rates, pathway and gap charts, wedges, MACC, supplier coverage, FLAG check and LSRS panel, implementation and training lists, significance result, bridge chart, PDF.

**Edge cases:**
- No levers selected → modelled = BAU; dashboard shows the full gap; Implementation, Training and MACC show empty states with a link to Levers; PDF still downloads with "No levers selected" in sections 5–9.
- Reduction % outside 0–100, negative investment or savings, start year outside 2025–2032 → the cell is rejected with an inline message and keeps its previous value.
- Scenario pushes FLAG share below 20% → FLAG check flips to "not required"; FLAG target still shown, labelled "voluntary".
- Revenue growth 0% → intensity rates equal absolute rates; formula must still work.
- Gap exactly 0 → "Target met".
- A hotspot slider at −50% plus levers → modelled values never below 0.

**Assumptions (shown in the PDF, section 11):** all figures fictional; base year 2024; linear absolute contraction; BAU grows with revenue; no exogenous decarbonisation; levers reach full effect in their start year; MACC uses standalone abatement, the pathway uses combined (sequential) abatement; costs are yearly and undiscounted; Scope 2 market-based; removals reported separately and not netted.

---

## Section 10 — Brand and Visual Direction

**Brand reference:** `brand-system.md` uploaded flat to the repo root — the portable brand of Andrea Carrascosa from the LCA Studio build. Not a skill file: Claude Code moves it to `docs/` in First Session Setup and follows it as binding. Use **light mode only** (ignore its dark-mode tokens).

Key rules repeated so they cannot be missed:
- **Primary colour:** Granate `#7A1F2B` — the only action colour (buttons, links, active menu item, headings); hover `#5C1520`; primary button granate with white text.
- **Secondary colour:** Sage `#8A9A7B` for accents only, never text or buttons; sage dark `#5E6E52` secondary text; sage light `#E6EBE1` card backgrounds.
- **Other:** background `#F7F5F2`, ink `#1F1D1B`, warm grey `#6B6560` metadata. Text contrast ≥ 4.5:1.
- **Charts:** use the derived categorical scale (granate → sage, five steps, increasing lightness) for lever types (cycle beyond five, per the brand rule — Supplier engagement and Land and agriculture reuse steps with a pattern or outline), the three-level ramp for High/Medium/Low, and a text label on every data mark.
- **Font:** Source Serif 4 600 headings, Source Sans 3 400/600 body, self-hosted via Fontsource. Base 17 px, line height 1.6.
- **Logo:** text wordmark "Andrea Carrascosa" in Source Serif 4 600 granate (logo files not available); do not imitate the tree-ring icon.

**Visual feel:** Clean, sober, technical; generous white space; 7 px radius; hairline borders instead of shadows; no gradients, no flashy animation, no stock imagery. Data views precise and calm. No middle dots as separators in interface copy.

**Reference or inspiration:** LCA Studio (live at lca-studio.netlify.app) and andreacarrascosa.com.

---

## Section 11 — API and Credentials

| Service | What it does in this tool | Key required | Where key is stored |
|---------|--------------------------|-------------|-------------------|
| Netlify | Hosting and deployment | Handled by the Netlify MCP connection | — |

No database, no AI API, no email service. No environment variables are needed.

> **Security rule — no exceptions:** No API key, token, password, or credential may appear in any HTML file, any JavaScript file, or any file committed to GitHub.

**Credentials readiness:**

| Credential | Status | Where to get it |
|-----------|--------|----------------|
| None required | — | — |

---

## Section 12 — Out of Scope — Phase 2

| Deferred feature | Reason it is deferred |
|-----------------|----------------------|
| Login, accounts, roles, permissions | Builder decision: demo for one fictional client, no permissions |
| Multiple clients / client switching (the "10 clients" scale-up) | Demonstrated conceptually by the data-module structure; not built |
| Saving scenarios, selections or edits after the tab closes (database) | Builder decision: nothing needs to persist |
| Editable project management (tasks, dates, owners) | Builder decision: implementation is a read-only, high-level view |
| Real client data or real emission factors | Interview demo; all data fictional |
| Excel or CSV export | PDF covers the need |
| Target setting under Corporate Net-Zero Standard V2.0 | Applies from 2027; shown as a note only |
| Long-term (2050) pathway modelling | Net zero shown as a text card; near-term 2032 is the focus |
| Spanish interface and dark mode | Saves build time; English and light mode only |
| AI features | Not needed for the demo |

---

## Section 13 — Acceptance Criteria

| # | What to verify | Expected result | Done? |
|---|---------------|-----------------|-------|
| 1 | Baseline data | Unit test: Scope 1 = 2,400, Scope 2 = 3,600, Scope 3 = 94,000, total = 100,000; FLAG = 23,100 with LSRS split 4,710 / 3,825 / 14,565 | [ ] |
| 2 | Targets and intensity | Unit test at defaults: 2032 targets 3,984 (Scope 1+2), 56,720 (Scope 3 non-FLAG), 17,501 (FLAG, rounded); required intensity reduction 13.6%/yr (Scope 1+2) and 11.6%/yr (Scope 3 non-FLAG) | [ ] |
| 3 | Sequential levers | Unit test: two levers of 30% and 20% on the same portion leave 56% of BAU, regardless of selection order | [ ] |
| 4 | Cost per tonne | Unit test: investment €200,000, savings €50,000, 1,000 tCO2e avoided → €150/t; savings above investment gives a negative value labelled "net saving" | [ ] |
| 5 | Overview | Target cards, journey chart, FLAG check ("required" at 23.1%), no-deforestation card, supplier engagement card and gap tiles present and live | [ ] |
| 6 | Inventory drill-down | Every level clickable with breadcrumb; FLAG view shows LSRS split and removals line; hotspot panel lists its levers with working checkboxes; baseline labelled locked | [ ] |
| 7 | Scenario | Sliders change all views and the PDF; "Scenario active" chip shows; reset restores defaults | [ ] |
| 8 | Levers | By hotspot and by type views; multi-select syncs with inventory, prioritisation and dashboard | [ ] |
| 9 | Prioritisation and MACC | All inputs pre-filled and editable with validation; cost per tonne recalculates; MACC orders bars by cost with width = abatement | [ ] |
| 10 | Dashboard | BAU, modelled and target lines per bucket; 2032 gap labelled; wedges sum to combined abatement; supplier coverage vs 70% by 2031 | [ ] |
| 11 | Implementation and Training | Read-only cards for selected levers only; empty states when none selected | [ ] |
| 12 | Method sensitivity | Toggles restate the base everywhere; significance meter crosses 5% when all five are on (10.3%); bridge chart separates method and physical change; messages copyable with live numbers | [ ] |
| 13 | PDF export | 11 sections in order, brand fonts embedded (superscripts render), vector charts, footer with fictional-data text, scenario/restatement labels when active | [ ] |
| 14 | Brand | Granate the only action colour; no Tailwind default blue/grey; contrast ≥ 4.5:1; no middle-dot separators | [ ] |
| 15 | Deployment | Live at the Netlify URL; deep links to every menu section load; at most three production deploys used; no credentials in the repo | [ ] |

---

## Section 14 — Build Path

**This tool's tier:** Tier 1

---

### Pre-build steps — complete these before opening Claude Code

- [x] Tool Architect skill — interview complete, this spec is written and confirmed by the builder
- [ ] Project Governor skill — CLAUDE.md and PROGRESS.md produced from this spec
- [ ] GitHub repo created by the builder
- [ ] product-spec.md uploaded to the GitHub repo root
- [ ] CLAUDE.md uploaded to the GitHub repo root
- [ ] PROGRESS.md uploaded to the GitHub repo root
- [ ] Brand file uploaded to the GitHub repo root — `brand-system.md` (not a skill file; moved to docs/)
- [ ] **Tool-specific:** `build-lessons.md` uploaded to the GitHub repo root
- [ ] Netlify connected to the GitHub repo (skip if Netlify MCP is active) — skipped, Netlify MCP is active
- [ ] All credentials identified — none required

> Claude Code organizes these files into the correct folder structure (docs/) automatically at the start of the first session.

---

### Tier 1 — build session

- [ ] Open Claude Code in the project folder
- [ ] Claude Code runs First Session Setup: creates docs/, moves product-spec.md, brand-system.md and build-lessons.md into it
- [ ] Claude Code reads product-spec.md, CLAUDE.md, PROGRESS.md, docs/brand-system.md and docs/build-lessons.md
- [ ] Claude Code copies the reusable parts of `acarras-1403/LCA-Studio` listed in Section 4
- [ ] Claude Code builds the data modules and the calculation engine first, with the unit tests of Section 13 (criteria 1–4)
- [ ] Claude Code builds the views, then the PDF
- [ ] Test locally before deploying (`npm run build && npm run preview`)
- [ ] **Netlify MCP active:** Claude Code deploys to the existing project `ab589a8b-b98e-4fc8-ab4c-576fad54eaef` — no more than three production deploys

---

## Section 15 — Open Questions

| Question | Who answers it | Blocking? |
|----------|---------------|-----------|
| Exact implementation statuses, risks, advice and training modules per lever | Claude Code invents them (fictional, plausible for garment manufacturing); builder reviews in the browser | No — can resolve during build |
| Repo name and Netlify site name | Builder — resolved: both `decarbonization-studio` | No |
| If the deploy budget runs out (credits), deploy the final version only and demo locally | Builder | No |

---

## Section 16 — Tool Version History

| Version | Date | What changed in the tool |
|---------|------|--------------------------|
| v1.0 | 10 December 2026 | Initial build |

---

*This spec is written for Claude Code. It assumes zero prior context. Every decision, rule, and requirement must be explicit enough that the builder can hand this document to Claude Code without a single verbal explanation.*
