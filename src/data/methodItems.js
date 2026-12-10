// Method sensitivity items, spec Section 5. The ids, descriptions, affected
// hotspots, restated effects and recommended actions are fixed by the spec.
// The client communication messages are written for this build; the bracketed
// figures are filled live from the engine.
//
// kind 'pct'  — multiplies the affected hotspot's total.
// kind 'luc'  — adds tCO2e to the hotspot's FLAG land-use-change portion
//               (and so to the hotspot total).

export const METHOD_ITEMS = [
  {
    id: 'M1',
    change: 'Emission factor database update (new fibre dataset version)',
    hotspots: ['c1_wool', 'c1_cotton', 'c1_poly', 'c1_leather', 'c1_viscose'],
    kind: 'pct',
    effects: { c1_wool: 0.07, c1_cotton: 0.07, c1_poly: 0.07, c1_leather: 0.07, c1_viscose: 0.07 },
    effectLabel: '+7% on each of the five raw-material hotspots',
    action: 'Recalculate base year and current year with the same database version; document the version in the inventory report.',
    message:
      'Garment Corp’s 2024 footprint has been restated from {original} to {restated} tCO2e. '
      + 'This reflects an update to the emission factor database, not a change in what Garment '
      + 'Corp produced or bought. Targets are recalculated on the restated base so progress '
      + 'remains comparable year to year.',
  },
  {
    id: 'M2',
    change: 'Recycling allocation changed (cut-off to circular footprint approach)',
    hotspots: ['c1_poly', 'c12_eol'],
    kind: 'pct',
    effects: { c1_poly: -0.15, c12_eol: 0.10 },
    effectLabel: '−15% on polyester, +10% on end of life',
    action: 'Fix one allocation rule in the inventory methodology and apply it to all years.',
    message:
      'Garment Corp’s 2024 footprint has been restated from {original} to {restated} tCO2e. '
      + 'The allocation rule for recycled material has changed from a cut-off approach to a '
      + 'circular footprint approach. Recycled polyester now carries part of its feedstock’s '
      + 'burden and end-of-life treatment carries part of the credit. Nothing changed in what '
      + 'Garment Corp bought or sold; one accounting rule now applies consistently to every year.',
  },
  {
    id: 'M3',
    change: 'Tier 2 data moved from spend-based to supplier activity data',
    hotspots: ['c1_t2_heat', 'c1_t2_elec'],
    kind: 'pct',
    effects: { c1_t2_heat: -0.12, c1_t2_elec: -0.12 },
    effectLabel: '−12% on each Tier 2 hotspot',
    action: 'Restate the base year with activity data where available; keep spend-based only as gap filling.',
    message:
      'Garment Corp’s 2024 footprint has been restated from {original} to {restated} tCO2e. '
      + 'Tier 2 fabric production now uses measured supplier energy data instead of spend-based '
      + 'estimates. The lower figure reflects better data, not a reduction in activity: the '
      + 'spend-based estimate was conservative. Targets are recalculated on the restated base.',
  },
  {
    id: 'M4',
    change: 'Scope 2 contractual instruments failing quality criteria',
    hotspots: ['s2_elec'],
    kind: 'pct',
    effects: { s2_elec: 0.25 },
    effectLabel: '+25% on purchased electricity',
    action: 'Replace non-qualifying certificates; disclose location-based alongside market-based.',
    message:
      'Garment Corp’s 2024 footprint has been restated from {original} to {restated} tCO2e. '
      + 'Part of the renewable electricity certificates held for 2024 do not meet the GHG '
      + 'Protocol Scope 2 quality criteria and can no longer be claimed. The electricity Garment '
      + 'Corp consumed has not changed; the claim behind it has. Replacement instruments are '
      + 'being procured and location-based results will be disclosed alongside market-based.',
  },
  {
    id: 'M5',
    change: 'Statistical land-use change (sLUC) added for cotton and viscose under the LSRS',
    hotspots: ['c1_cotton', 'c1_viscose'],
    kind: 'luc',
    effects: { c1_cotton: 900, c1_viscose: 900 },
    effectLabel: '+900 tCO2e land use change on each of cotton and viscose',
    action: 'Include LUC in the base year as required by the LSRS and the FLAG guidance.',
    message:
      'Garment Corp’s 2024 footprint has been restated from {original} to {restated} tCO2e. '
      + 'Statistical land-use change has been added for cotton and viscose, as the GHG Protocol '
      + 'Land Sector and Removals Standard requires. These emissions were always occurring; they '
      + 'were previously outside the inventory boundary. The FLAG target is recalculated on the '
      + 'restated base.',
  },
]

export const METHOD_BY_ID = Object.fromEntries(METHOD_ITEMS.map((m) => [m.id, m]))

export const METHOD_IDS = METHOD_ITEMS.map((m) => m.id)

export const METHOD_EXPLANATION =
  'Physical changes — real reductions, organic growth or decline — do not trigger a base-year '
  + 'recalculation. Method changes, structural changes and errors can. SBTi expects a '
  + 'recalculation when the cumulative change is significant (5% threshold).'
