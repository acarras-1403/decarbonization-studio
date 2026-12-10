// Baseline inventory 2024, spec Section 5, verbatim. Hotspots are the
// clickable leaves of the drill-down: Total → Scope → Category → Area →
// Hotspot. Never invent, round or change these figures.
//
// flagShare is the FLAG portion of the hotspot; lsrs splits that portion into
// Land use change / Land management net biogenic CO2 / Land management
// production emissions, per the GHG Protocol Land Sector and Removals Standard.

/** LSRS portion ids, in reporting order. */
export const LSRS = [
  { id: 'luc', name: 'Land use change', short: 'LUC' },
  { id: 'lm_co2', name: 'Land management net biogenic CO2', short: 'LM net biogenic CO2' },
  { id: 'lm_prod', name: 'Land management production emissions', short: 'LM production' },
]

export const LSRS_IDS = LSRS.map((l) => l.id)

/** Every portion a lever can act on: the non-FLAG part plus the three FLAG parts. */
export const PORTIONS = ['non_flag', ...LSRS_IDS]

export const HOTSPOTS = [
  { id: 's1_gas', name: 'Natural gas boilers', scope: 1, category: 'Scope 1', area: 'Own site', value: 1600, flagShare: 0, lsrs: null },
  { id: 's1_fleet', name: 'Company vehicles', scope: 1, category: 'Scope 1', area: 'Own site', value: 500, flagShare: 0, lsrs: null },
  { id: 's1_refrig', name: 'Refrigerant leaks', scope: 1, category: 'Scope 1', area: 'Own site', value: 300, flagShare: 0, lsrs: null },
  { id: 's2_elec', name: 'Purchased electricity', scope: 2, category: 'Scope 2', area: 'Own site', value: 3600, flagShare: 0, lsrs: null },

  { id: 'c1_wool', name: 'Wool', scope: 3, category: 'Scope 3 Cat 1', area: 'Raw materials', value: 12000, flagShare: 0.95, lsrs: { luc: 0.05, lm_co2: 0.15, lm_prod: 0.80 } },
  { id: 'c1_cotton', name: 'Cotton', scope: 3, category: 'Scope 3 Cat 1', area: 'Raw materials', value: 9000, flagShare: 0.70, lsrs: { luc: 0.20, lm_co2: 0.25, lm_prod: 0.55 } },
  { id: 'c1_poly', name: 'Polyester', scope: 3, category: 'Scope 3 Cat 1', area: 'Raw materials', value: 10000, flagShare: 0, lsrs: null },
  { id: 'c1_leather', name: 'Leather', scope: 3, category: 'Scope 3 Cat 1', area: 'Raw materials', value: 4000, flagShare: 0.90, lsrs: { luc: 0.45, lm_co2: 0.05, lm_prod: 0.50 } },
  { id: 'c1_viscose', name: 'Viscose', scope: 3, category: 'Scope 3 Cat 1', area: 'Raw materials', value: 3000, flagShare: 0.60, lsrs: { luc: 0.70, lm_co2: 0.20, lm_prod: 0.10 } },
  { id: 'c1_t2_heat', name: 'Process heat — dyeing and finishing', scope: 3, category: 'Scope 3 Cat 1', area: 'Tier 2 fabric production', value: 15000, flagShare: 0, lsrs: null },
  { id: 'c1_t2_elec', name: 'Electricity — spinning, weaving, knitting', scope: 3, category: 'Scope 3 Cat 1', area: 'Tier 2 fabric production', value: 11000, flagShare: 0, lsrs: null },
  { id: 'c1_t1_elec', name: 'Electricity', scope: 3, category: 'Scope 3 Cat 1', area: 'Tier 1 garment assembly', value: 5000, flagShare: 0, lsrs: null },
  { id: 'c1_t1_heat', name: 'Heat', scope: 3, category: 'Scope 3 Cat 1', area: 'Tier 1 garment assembly', value: 3000, flagShare: 0, lsrs: null },
  { id: 'c1_pack', name: 'Trims and packaging', scope: 3, category: 'Scope 3 Cat 1', area: 'Trims and packaging', value: 6000, flagShare: 0, lsrs: null },

  { id: 'c3_fera', name: 'Fuel- and energy-related activities', scope: 3, category: 'Scope 3 Cat 3', area: 'Fuel and energy', value: 2000, flagShare: 0, lsrs: null },
  { id: 'c4_air', name: 'Air freight', scope: 3, category: 'Scope 3 Cat 4', area: 'Upstream transport', value: 4500, flagShare: 0, lsrs: null },
  { id: 'c4_sea', name: 'Sea and road freight', scope: 3, category: 'Scope 3 Cat 4', area: 'Upstream transport', value: 2500, flagShare: 0, lsrs: null },
  { id: 'c5_waste', name: 'Production waste', scope: 3, category: 'Scope 3 Cat 5', area: 'Waste', value: 1000, flagShare: 0, lsrs: null },
  { id: 'c6_travel', name: 'Business travel', scope: 3, category: 'Scope 3 Cat 6', area: 'Business travel', value: 500, flagShare: 0, lsrs: null },
  { id: 'c7_commute', name: 'Employee commuting', scope: 3, category: 'Scope 3 Cat 7', area: 'Commuting', value: 500, flagShare: 0, lsrs: null },
  { id: 'c9_down', name: 'Downstream transport', scope: 3, category: 'Scope 3 Cat 9', area: 'Downstream transport', value: 1500, flagShare: 0, lsrs: null },
  { id: 'c12_eol', name: 'End-of-life treatment of sold garments', scope: 3, category: 'Scope 3 Cat 12', area: 'End of life', value: 3500, flagShare: 0, lsrs: null },
]

export const HOTSPOT_IDS = HOTSPOTS.map((h) => h.id)

export const HOTSPOT_BY_ID = Object.fromEntries(HOTSPOTS.map((h) => [h.id, h]))

/** Category 1 hotspots — the scope of the "less overproduction" lever. */
export const CATEGORY_1_IDS = HOTSPOTS
  .filter((h) => h.category === 'Scope 3 Cat 1')
  .map((h) => h.id)

/** Hotspots with no lever in this version show a notice when opened. */
export const HOTSPOTS_WITHOUT_LEVERS = ['c3_fera', 'c4_sea', 'c5_waste', 'c6_travel', 'c7_commute', 'c9_down']

/** Scope labels for grouping and charts. */
export const SCOPE_LABELS = { 1: 'Scope 1', 2: 'Scope 2', 3: 'Scope 3' }
