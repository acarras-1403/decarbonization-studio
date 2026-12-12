// Plain-English definitions behind the ⓘ points. Two sentences each: what it
// is, and why it matters here. Written for a reader who knows the business but
// not necessarily the GHG Protocol chapter and verse.

export const GLOSSARY = {
  scope1: {
    term: 'Scope 1',
    text: 'Emissions from fuel Garment Corp burns itself — its own boilers, furnaces and vehicles. '
      + 'Small here, at 2,400 tCO2e, but it is the part the company controls outright.',
  },
  scope2: {
    term: 'Scope 2',
    text: 'Emissions from the electricity, steam and cooling Garment Corp buys. Reported '
      + 'market-based, which means the contracts it signs count — so a renewable tariff moves this '
      + 'number without changing a single machine.',
  },
  scope3: {
    term: 'Scope 3',
    text: 'Everything in the value chain the company does not own: growing the fibre, spinning, '
      + 'dyeing, shipping, washing the garment at home, landfilling it. 94% of this footprint, '
      + 'which is normal for a garment business and the reason suppliers matter more than factories.',
  },
  marketBased: {
    term: 'Market-based',
    text: 'One of two ways to report purchased electricity. Market-based uses the emission factor '
      + 'of the contract Garment Corp actually signed; location-based uses the average of the grid '
      + 'it sits on. Switching between them changes the number without changing the kilowatt-hours.',
  },
  flag: {
    term: 'FLAG',
    text: 'Forest, Land and Agriculture: emissions from the land behind the materials — grazing '
      + 'the sheep, growing the cotton, logging for viscose pulp. The SBTi treats it separately '
      + 'because land emissions behave differently from burning fuel, and because they can be '
      + 'reversed.',
  },
  flagThreshold: {
    term: 'The 20% rule',
    text: 'If FLAG emissions reach 20% of the total footprint, the SBTi requires a separate FLAG '
      + 'target alongside the energy and industry one. Garment Corp is at 23.1%, so it is not '
      + 'optional.',
  },
  lsrs: {
    term: 'LSRS categories',
    text: 'The GHG Protocol Land Sector and Removals Standard splits land emissions three ways: '
      + 'land use change, net biogenic CO2 from managing land, and production emissions such as '
      + 'methane and fertiliser. They are reported apart because each one needs a different fix.',
  },
  luc: {
    term: 'Land use change',
    text: 'The carbon released when land is converted — forest to pasture, grassland to cropland. '
      + 'The only cure is to stop sourcing from converted land, which is why the no-deforestation '
      + 'commitment sits beside the FLAG target.',
  },
  removals: {
    term: 'Removals',
    text: 'Carbon taken back out of the atmosphere and stored, for example by restoring soil '
      + 'carbon. Reported as a separate line and never subtracted from gross emissions — Garment '
      + 'Corp has none in the base year.',
  },
  bau: {
    term: 'Business as usual',
    text: 'What emissions do if Garment Corp grows as planned and changes nothing. Revenue '
      + 'compounds at the growth rate, so BAU climbs — the dashed line on every pathway chart.',
  },
  linearContraction: {
    term: 'Linear absolute contraction',
    text: 'The SBTi method used here: cut a fixed percentage of the base year every year, not a '
      + 'percentage of last year. 4.2% a year for eight years means a 33.6% cut, and the line is '
      + 'straight by construction.',
  },
  intensity: {
    term: 'Emissions intensity',
    text: 'Emissions per million euros of revenue. It falls faster than absolute emissions '
      + 'whenever the business is growing, which is why a 33.6% absolute cut needs a far steeper '
      + 'intensity cut to match it.',
  },
  bucket: {
    term: 'Target buckets',
    text: 'The three groups the SBTi sets separate rates for: Scope 1+2 at 4.2% a year, Scope 3 '
      + 'excluding FLAG at 2.5%, and FLAG at 3.03%. A lever only counts against the bucket its '
      + 'hotspot sits in.',
  },
  lever: {
    term: 'Lever',
    text: 'One decarbonisation action, tied to the hotspots it affects and the share of them it '
      + 'removes. Levers acting on the same emissions multiply rather than add, so two 30% levers '
      + 'leave 49%, not 40%.',
  },
  control: {
    term: 'Control',
    text: 'How much of the outcome Garment Corp decides on its own. High means it can simply do '
      + 'it; low means it depends on a supplier, a landlord or a government. Low control is where '
      + 'strategies quietly fail.',
  },
  horizon: {
    term: 'Time horizon',
    text: 'How long the lever takes to bite: short is inside two years, long is most of the '
      + 'decade. A pathway made only of long-horizon levers misses its early years even when the '
      + '2032 figure works.',
  },
  costPerTonne: {
    term: 'Cost per tonne',
    text: 'Yearly investment minus yearly savings, divided by the tonnes avoided each year. '
      + 'Negative means the lever pays for itself — it saves more than it costs and still cuts '
      + 'emissions.',
  },
  macc: {
    term: 'MACC',
    text: 'The marginal abatement cost curve. Bar width is tonnes avoided, bar height is cost per '
      + 'tonne, sorted cheapest first. Everything below the zero line should be done whether or '
      + 'not there is a climate target.',
  },
  standalone: {
    term: 'Standalone vs combined',
    text: 'Standalone abatement is what a lever delivers on its own; combined is what the whole '
      + 'portfolio delivers once overlaps are taken out. The cost curve uses standalone, so each '
      + 'bar is comparable; the pathway uses combined, so the total is honest.',
  },
  wedges: {
    term: 'Wedges',
    text: 'The gap between business as usual and the modelled pathway, split by what closed it. '
      + 'Each wedge is one lever type, and together they add up to the whole reduction.',
  },
  gap: {
    term: 'Gap to target',
    text: 'Modelled 2032 emissions minus the 2032 target, per bucket. Positive is a shortfall, '
      + 'negative is headroom. This is the one number that says whether the strategy works.',
  },
  supplierCoverage: {
    term: 'Supplier engagement coverage',
    text: 'The share of Category 1 purchased-goods emissions covered by suppliers with their own '
      + 'science-based targets. Garment Corp starts at 10% and must reach 70% by 2031 — a target '
      + 'about relationships, not tonnes.',
  },
  restatement: {
    term: 'Base-year restatement',
    text: 'Recalculating the base year when the method changes — a better emission factor, a '
      + 'corrected boundary. The emissions never happened differently; only the measurement did.',
  },
  significance: {
    term: 'Significance threshold',
    text: 'Add up the absolute size of every method change against the original base. Cross 5% '
      + 'and the SBTi requires the base year and all the targets to be recalculated, not just '
      + 'noted in a footnote.',
  },
  scenario: {
    term: 'Scenario sliders',
    text: 'A what-if layer on top of the model: faster revenue growth, or a hotspot plus or minus '
      + 'half. The locked 2024 baseline on screen never changes — only the modelled future does.',
  },
}

export function glossaryEntry(key) {
  return GLOSSARY[key] || null
}
