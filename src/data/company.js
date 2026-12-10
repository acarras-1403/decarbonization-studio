// Fixed company data, spec Section 5. Fictional throughout. These figures are
// never invented, rounded or changed by the build (CLAUDE.md hard rule).

export const COMPANY = {
  name: 'Garment Corp',
  descriptor: 'garment manufacturer',
  profile:
    'Owns one cut-and-sew and finishing site. Most fabric and part of garment '
    + 'assembly are outsourced to Tier 1 and Tier 2 suppliers.',
  baseYear: 2024,
  targetYear: 2032,
  revenueBase: 250, // € million, 2024
  revenueGrowthDefault: 0.10,
  scope2Basis: 'market-based',
}

export const YEARS = Array.from({ length: 9 }, (_, i) => 2024 + i) // 2024…2032

/** The three target buckets and their linear absolute contraction rates. */
export const BUCKETS = [
  {
    id: 's12',
    name: 'Scope 1+2',
    rate: 0.042,
    ambition: '1.5°C',
    note: 'Linear absolute contraction, 4.2% a year.',
  },
  {
    id: 's3nonflag',
    name: 'Scope 3 non-FLAG',
    rate: 0.025,
    ambition: 'Well below 2°C',
    note: 'Linear absolute contraction, 2.5% a year.',
  },
  {
    id: 'flag',
    name: 'FLAG',
    rate: 0.0303,
    ambition: 'FLAG pathway',
    note: 'Linear absolute contraction, 3.03% a year.',
  },
]

export const BUCKET_IDS = BUCKETS.map((b) => b.id)

/** FLAG target is required when FLAG is at least this share of the total. */
export const FLAG_THRESHOLD = 0.20

/** SBTi base-year recalculation significance threshold. */
export const SIGNIFICANCE_THRESHOLD = 5 // % of the original base

export const SUPPLIER_ENGAGEMENT = {
  baseShare: 10, // % of Category 1 emissions covered by validated SBTs in 2024
  targetShare: 70,
  targetYear: 2031,
  basis: 'Share of Category 1 emissions, by tCO2e, from suppliers with validated science-based targets.',
}

export const NO_DEFORESTATION = {
  commodities: 'Leather (cattle) and viscose (wood pulp) in scope; cotton monitored.',
  cutoff: '2020',
  targetDate: '31 December 2030',
  targetBasis:
    'Within two years of FLAG target submission and no later than 31 December 2030 '
    + '(SBTi FLAG Guidance v1.2, March 2026).',
  status: 'Commitment drafted — traceability for leather at 40%, viscose at 65%',
  framework: 'Aligned with the Accountability Framework initiative.',
}

export const NET_ZERO = {
  year: 2050,
  text:
    'Net zero by 2050. Long-term ambition shown for context only — this tool models '
    + 'the near-term 2032 targets. Long-term pathway modelling is out of scope.',
}

export const STANDARDS_FOOTNOTE =
  'Targets follow SBTi Corporate Net-Zero Standard V1.3.1 and FLAG Guidance v1.2. '
  + 'Corporate Net-Zero Standard V2.0 applies to target submissions from 2027.'

export const FICTIONAL_BANNER = 'Fictional data — demonstration only.'

export const REMOVALS_2024 = {
  value: 0,
  label: 'Land management CO2 removals',
  note:
    'Not claimed in base year — removals are reported separately and never netted '
    + 'against emissions.',
}

/** Assumptions list, shown on screen and in PDF section 11 (spec Section 9). */
export const ASSUMPTIONS = [
  'All figures in this tool are fictional and built for a product demonstration.',
  'Base year 2024; target year 2032.',
  'Targets use linear absolute contraction from the base year in force.',
  'Business as usual grows with revenue; no exogenous grid or supplier decarbonisation is assumed.',
  'Levers reach their full effect in their start year.',
  'The marginal abatement cost curve uses standalone abatement; the pathway uses combined, sequential abatement.',
  'Costs are yearly and undiscounted.',
  'Scope 2 is reported market-based.',
  'Removals are reported separately and are never netted against emissions.',
]

export const DISCLAIMER =
  'All figures in this report are fictional and for demonstration only. They must '
  + 'not be used for decisions, claims or communication.'
