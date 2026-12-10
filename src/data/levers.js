// Lever library, spec Section 5. The lever names, hotspots, types and
// applies_to portions come from the spec and are fixed. Every numeric default,
// description, implementation block and training link is invented for this
// build within the spec's rules, and is fictional:
//   reduction 5–90%, start years 2025–2030, at least five levers with a
//   negative cost per tonne, at least three above €100 per tCO2e.
//
// applies_to values: total | non_flag | flag | flag_luc | flag_lm_co2 | flag_lm_prod
// A lever with applies_to 'total' reduces every portion of the hotspot.

import { CATEGORY_1_IDS } from './hotspots.js'

export const LEVER_TYPES = [
  'Quick win',
  'Technical',
  'Materials',
  'Design',
  'Volume',
  'Supplier engagement',
  'Land and agriculture (FLAG)',
]

export const CONTROL_LEVELS = ['High', 'Medium', 'Low']
export const HORIZONS = ['Quick win', 'Short-term', 'Medium-term', 'Long-term']

export const LEVERS = [
  {
    id: 'l_re_elec', type: 'Quick win', name: 'Renewable electricity at own site (green tariff / PPA)',
    hotspots: ['s2_elec'], appliesTo: 'total', reduction: 90, startYear: 2025,
    control: 'High', horizon: 'Quick win', investment: 180000, savings: 40000,
    description: 'Move the finishing site onto a renewable power purchase agreement, with a certified green tariff covering the remainder until the agreement starts.',
    implementation: {
      project: 'Renewable power agreement — finishing site',
      owner: 'Head of Operations', status: 'On track', risk: 'Low',
      risks: ['Contractual instruments may fail the Scope 2 quality criteria if certificates are not market-boundary matched.', 'Tariff prices move with the wholesale market between tender and signature.'],
      advice: ['Tender the agreement and the bridging tariff together so there is no uncovered month.', 'Keep location-based figures reported alongside market-based from the first year.'],
    },
    training: ['t_ppa'],
  },
  {
    id: 'l_refrig', type: 'Quick win', name: 'Refrigerant leak management and low-GWP refrigerants',
    hotspots: ['s1_refrig'], appliesTo: 'total', reduction: 60, startYear: 2025,
    control: 'High', horizon: 'Quick win', investment: 45000, savings: 12000,
    description: 'Quarterly leak detection on all cooling plant, with low-GWP refrigerants specified at every replacement.',
    implementation: {
      project: 'Refrigerant leak programme', owner: 'Site Engineering Manager',
      status: 'On track', risk: 'Low',
      risks: ['Older plant may need full replacement rather than a refrigerant change.', 'Leak rates are estimated until metering is in place.'],
      advice: ['Log every top-up by mass so the inventory stops relying on default leak rates.', 'Specify low-GWP as a purchasing rule, not a case-by-case decision.'],
    },
    training: ['t_refrig'],
  },
  {
    id: 'l_air_to_sea', type: 'Quick win', name: 'Shift air freight to sea',
    hotspots: ['c4_air'], appliesTo: 'total', reduction: 70, startYear: 2026,
    control: 'High', horizon: 'Quick win', investment: 60000, savings: 900000,
    description: 'Move the majority of inbound volume from air to sea by extending lead times and planning the buying calendar around sailing schedules.',
    implementation: {
      project: 'Air to sea mode shift', owner: 'Head of Logistics',
      status: 'On track', risk: 'Medium',
      risks: ['Late design sign-off pushes orders back onto air freight.', 'Longer lead times raise working capital tied up in stock.'],
      advice: ['Make air freight an exception that needs sign-off at director level.', 'Publish a cut-off calendar to design and buying before each season opens.'],
    },
    training: ['t_freight'],
  },
  {
    id: 'l_pack', type: 'Quick win', name: 'Recycled and reduced packaging',
    hotspots: ['c1_pack'], appliesTo: 'total', reduction: 35, startYear: 2025,
    control: 'High', horizon: 'Quick win', investment: 120000, savings: 310000,
    description: 'Cut packaging weight per garment and move polybags, cartons and trims to recycled content.',
    implementation: {
      project: 'Packaging redesign', owner: 'Packaging and Trims Manager',
      status: 'On track', risk: 'Low',
      risks: ['Thinner polybags raise damage rates if handling is not adjusted.', 'Recycled carton supply is concentrated in a few mills.'],
      advice: ['Run a damage trial on one high-volume line before rolling out.', 'Write recycled content into the specification, not into a side letter.'],
    },
    training: ['t_pack'],
  },
  {
    id: 'l_heat_pump', type: 'Technical', name: 'Electrify own-site heat (heat pumps)',
    hotspots: ['s1_gas'], appliesTo: 'total', reduction: 75, startYear: 2027,
    control: 'High', horizon: 'Medium-term', investment: 520000, savings: 150000,
    description: 'Replace the gas boilers serving finishing and space heating with high-temperature heat pumps, on renewable electricity.',
    implementation: {
      project: 'Heat pump conversion — finishing', owner: 'Head of Operations',
      status: 'Not started', risk: 'Medium',
      risks: ['Peak steam demand in finishing may exceed what the heat pumps deliver.', 'A grid connection upgrade can take longer than the plant order.'],
      advice: ['Measure the real load profile for a full season before sizing.', 'Apply for the connection upgrade in parallel with procurement, not after it.'],
    },
    training: ['t_heatpump'],
  },
  {
    id: 'l_fleet', type: 'Technical', name: 'Electric company fleet',
    hotspots: ['s1_fleet'], appliesTo: 'total', reduction: 80, startYear: 2026,
    control: 'High', horizon: 'Short-term', investment: 140000, savings: 60000,
    description: 'Replace company cars and site vans with electric vehicles as leases end, with depot charging.',
    implementation: {
      project: 'Fleet electrification', owner: 'Facilities Manager',
      status: 'On track', risk: 'Low',
      risks: ['Lease end dates spread the change over several years.', 'Depot charging capacity limits how many vehicles charge overnight.'],
      advice: ['Replace at lease end only — early termination costs more than it saves.', 'Install charging for the full planned fleet, not for the first wave.'],
    },
    training: ['t_fleet'],
  },
  {
    id: 'l_t2_heat', type: 'Technical', name: 'Reduce Tier 2 heating demand (heat recovery, low-temperature dyeing, coal phase-out)',
    hotspots: ['c1_t2_heat'], appliesTo: 'total', reduction: 45, startYear: 2027,
    control: 'Low', horizon: 'Medium-term', investment: 1900000, savings: 1350000,
    description: 'Co-invest with the main dyehouses in heat recovery, low-temperature dyeing chemistry and replacement of coal-fired steam.',
    implementation: {
      project: 'Tier 2 thermal programme', owner: 'Head of Sourcing',
      status: 'At risk', risk: 'High',
      risks: ['Garment Corp is a minority customer at several mills and cannot compel investment.', 'Coal replacement depends on local gas or biomass availability.', 'Low-temperature chemistry needs requalification of shade standards.'],
      advice: ['Concentrate volume on the three mills willing to co-invest rather than spreading it thin.', 'Share the capital cost against a multi-year volume commitment.', 'Requalify shades on one colour family first to prove the quality case.'],
    },
    training: ['t_t2heat', 't_supplier_data'],
  },
  {
    id: 'l_t2_elec', type: 'Technical', name: 'Cleaner electricity mix at Tier 2 mills (on-site solar, renewable sourcing)',
    hotspots: ['c1_t2_elec'], appliesTo: 'total', reduction: 55, startYear: 2027,
    control: 'Low', horizon: 'Medium-term', investment: 1450000, savings: 780000,
    description: 'Rooftop solar and renewable electricity sourcing at the spinning, weaving and knitting mills, supported by co-investment.',
    implementation: {
      project: 'Tier 2 renewable electricity', owner: 'Head of Sourcing',
      status: 'Delayed', risk: 'High',
      risks: ['Rooftop ownership and lease terms block solar at rented mills.', 'Renewable instruments are thin or unavailable in some sourcing markets.'],
      advice: ['Start where the mill owns its roof — that is where the project closes fastest.', 'Where instruments do not exist, fund efficiency instead and say so in the inventory.'],
    },
    training: ['t_t2elec', 't_supplier_data'],
  },
  {
    id: 'l_t1_energy', type: 'Technical', name: 'Tier 1 energy efficiency and rooftop solar',
    hotspots: ['c1_t1_elec', 'c1_t1_heat'], appliesTo: 'total', reduction: 30, startYear: 2026,
    control: 'Medium', horizon: 'Short-term', investment: 390000, savings: 520000,
    description: 'Lighting, compressed air, motor and steam-trap work at the assembly units, with rooftop solar where the building allows it.',
    implementation: {
      project: 'Tier 1 energy programme', owner: 'Supplier Development Manager',
      status: 'On track', risk: 'Medium',
      risks: ['Savings accrue to the supplier, so the business case has to be made to them.', 'Unit closures and relocations reset the work.'],
      advice: ['Fund the audit, let the supplier fund the payback measures.', 'Prioritise units with a three-year or longer contract.'],
    },
    training: ['t_t1energy', 't_supplier_data'],
  },
  {
    id: 'l_rec_poly', type: 'Materials', name: 'Recycled polyester',
    hotspots: ['c1_poly'], appliesTo: 'total', reduction: 45, startYear: 2026,
    control: 'Medium', horizon: 'Short-term', investment: 1250000, savings: 260000,
    description: 'Replace virgin polyester with mechanically recycled polyester on the lines where performance allows it.',
    implementation: {
      project: 'Recycled polyester conversion', owner: 'Head of Materials',
      status: 'On track', risk: 'Medium',
      risks: ['Recycled feedstock prices sit above virgin for most of the period.', 'Chain-of-custody claims need certification at every converter.'],
      advice: ['Convert the highest-volume base fabrics first — the price premium is smallest there.', 'Hold certification at yarn level so the claim survives a converter change.'],
    },
    training: ['t_recycled', 't_materials'],
  },
  {
    id: 'l_pref_cotton', type: 'Materials', name: 'Preferred cotton (organic / certified)',
    hotspots: ['c1_cotton'], appliesTo: 'total', reduction: 25, startYear: 2026,
    control: 'Medium', horizon: 'Short-term', investment: 680000, savings: 90000,
    description: 'Move the cotton portfolio to certified and organic programmes with farm-level data behind the factor.',
    implementation: {
      project: 'Preferred cotton programme', owner: 'Head of Materials',
      status: 'On track', risk: 'Medium',
      risks: ['Certified volume is limited and allocated a season ahead.', 'A certificate alone does not give the farm-level data the FLAG inventory needs.'],
      advice: ['Contract volume a year ahead rather than buying on the spot market.', 'Ask for the programme data set, not only the certificate.'],
    },
    training: ['t_materials'],
  },
  {
    id: 'l_rec_wool', type: 'Materials', name: 'Recycled wool',
    hotspots: ['c1_wool'], appliesTo: 'total', reduction: 40, startYear: 2027,
    control: 'Medium', horizon: 'Medium-term', investment: 1420000, savings: 480000,
    description: 'Blend mechanically recycled wool into knitwear and outerwear, replacing virgin fibre on the heaviest lines.',
    implementation: {
      project: 'Recycled wool introduction', owner: 'Head of Materials',
      status: 'Not started', risk: 'Medium',
      risks: ['Recycled wool shortens staple length, which limits fine-gauge use.', 'Colour consistency across batches is harder than with virgin fibre.'],
      advice: ['Target heavy gauge and melton first, where staple length matters least.', 'Agree a wider shade tolerance with design before the first order.'],
    },
    training: ['t_recycled', 't_materials'],
  },
  {
    id: 'l_leather', type: 'Materials', name: 'Lower-impact leather',
    hotspots: ['c1_leather'], appliesTo: 'total', reduction: 35, startYear: 2028,
    control: 'Medium', horizon: 'Medium-term', investment: 460000, savings: 95000,
    description: 'Concentrate leather buying on tanneries with renewable energy, efficient chemistry and herd-level data from low-risk regions.',
    implementation: {
      project: 'Leather sourcing consolidation', owner: 'Head of Sourcing',
      status: 'Not started', risk: 'High',
      risks: ['Hide origin is often unknown beyond the slaughterhouse.', 'Consolidating onto fewer tanneries raises supply concentration risk.'],
      advice: ['Make traceability to region a condition of the order, with a dated deadline.', 'Keep a second qualified tannery per article to limit concentration.'],
    },
    training: ['t_leather', 't_traceability'],
  },
  {
    id: 'l_light_fabric', type: 'Design', name: 'Lighter fabrics',
    hotspots: ['c1_wool', 'c1_cotton', 'c1_poly', 'c1_t2_heat', 'c1_t2_elec'], appliesTo: 'total', reduction: 7, startYear: 2026,
    control: 'High', horizon: 'Short-term', investment: 240000, savings: 1650000,
    description: 'Reduce grams per square metre across the core fabric platform, cutting fibre volume and the processing energy that goes with it.',
    implementation: {
      project: 'Fabric weight reduction', owner: 'Head of Design',
      status: 'On track', risk: 'Low',
      risks: ['Lighter fabric can read as lower quality to the customer.', 'Some performance claims depend on fabric weight.'],
      advice: ['Set a weight target per platform rather than per style, so design keeps room to work.', 'Test returns and wear complaints on the first season before extending it.'],
    },
    training: ['t_design_weight'],
  },
  {
    id: 'l_mono', type: 'Design', name: 'Fewer blends (mono-material, recyclable)',
    hotspots: ['c12_eol'], appliesTo: 'total', reduction: 30, startYear: 2028,
    control: 'High', horizon: 'Medium-term', investment: 180000, savings: 70000,
    description: 'Design out fibre blends and non-separable trims so garments can be recycled instead of incinerated or landfilled.',
    implementation: {
      project: 'Mono-material design standard', owner: 'Head of Design',
      status: 'Not started', risk: 'Low',
      risks: ['Recycling infrastructure for the relevant fibres is not yet available in every market.', 'Performance styles depend on blends.'],
      advice: ['Write the standard for the lines where blends add nothing, and exempt performance styles openly.', 'State the end-of-life assumption in the inventory — it drives the whole Category 12 figure.'],
    },
    training: ['t_design_circ'],
  },
  {
    id: 'l_durability', type: 'Design', name: 'Durability standards',
    hotspots: ['c1_wool', 'c1_cotton', 'c1_poly'], appliesTo: 'total', reduction: 6, startYear: 2027,
    control: 'High', horizon: 'Medium-term', investment: 310000, savings: 180000,
    description: 'Raise minimum abrasion, pilling and seam-strength requirements so garments last longer and replacement volume falls.',
    implementation: {
      project: 'Durability specification', owner: 'Head of Product Quality',
      status: 'On track', risk: 'Medium',
      risks: ['The emission benefit depends on customers replacing garments less often, which is hard to evidence.', 'Higher standards raise reject rates at first.'],
      advice: ['Keep the modelled benefit conservative and label it as an assumption.', 'Give suppliers the test protocol and a trial season before it becomes binding.'],
    },
    training: ['t_durability'],
  },
  {
    id: 'l_resale', type: 'Volume', name: 'Repair and resale programme',
    hotspots: ['c1_wool', 'c1_cotton', 'c1_poly', 'c12_eol'], appliesTo: 'total', reduction: 8, startYear: 2028,
    control: 'High', horizon: 'Medium-term', investment: 850000, savings: 1240000,
    description: 'Take back, repair and resell garments, so part of revenue comes from existing stock rather than new production.',
    implementation: {
      project: 'Repair and resale service', owner: 'Head of Retail Operations',
      status: 'Not started', risk: 'Medium',
      risks: ['Resale can add to consumption instead of displacing new production.', 'Reverse logistics and repair labour are costly at low volume.'],
      advice: ['Model displacement conservatively and state the rate used.', 'Start in two markets with owned stores before franchising it.'],
    },
    training: ['t_resale'],
  },
  {
    id: 'l_overproduction', type: 'Volume', name: 'Less overproduction (demand planning, made-to-order lines)',
    hotspots: [...CATEGORY_1_IDS], appliesTo: 'total', reduction: 10, startYear: 2025,
    control: 'High', horizon: 'Quick win', investment: 420000, savings: 3100000,
    description: 'Cut the volume that is produced and never sold at full price, through better demand planning and made-to-order capsules.',
    implementation: {
      project: 'Demand planning and made-to-order', owner: 'Chief Commercial Officer',
      status: 'On track', risk: 'Medium',
      risks: ['Buying and merchandising incentives reward availability, not accuracy.', 'Made-to-order needs shorter supplier lead times than Tier 1 currently offers.'],
      advice: ['Change the buying targets first — the planning tool follows, not the other way round.', 'Pilot made-to-order on high-margin, low-variance styles.'],
    },
    training: ['t_demand'],
  },
  {
    id: 'l_t2_sbt', type: 'Supplier engagement', name: 'Tier 2 supplier SBT programme (capacity building, data sharing, co-investment)',
    hotspots: ['c1_t2_heat', 'c1_t2_elec'], appliesTo: 'total', reduction: 20, startYear: 2026,
    control: 'Low', horizon: 'Medium-term', investment: 560000, savings: 140000,
    coverageGained: 35,
    description: 'Bring the main fabric mills to validated science-based targets through training, shared data and co-investment.',
    implementation: {
      project: 'Tier 2 science-based target programme', owner: 'Head of Sustainability',
      status: 'On track', risk: 'High',
      risks: ['Mills serve many brands and may not prioritise one customer’s programme.', 'Target validation takes longer than the engagement window.', 'Data sharing is treated as commercially sensitive.'],
      advice: ['Run the programme jointly with other brands buying from the same mills.', 'Count a committed target as progress, and report validated separately.'],
    },
    training: ['t_sbt_t2', 't_supplier_data'],
  },
  {
    id: 'l_t1_sbt', type: 'Supplier engagement', name: 'Tier 1 supplier SBT programme',
    hotspots: ['c1_t1_elec', 'c1_t1_heat'], appliesTo: 'total', reduction: 15, startYear: 2026,
    control: 'Medium', horizon: 'Short-term', investment: 290000, savings: 60000,
    coverageGained: 28,
    description: 'Bring the assembly units to validated science-based targets, using the closer commercial relationship at Tier 1.',
    implementation: {
      project: 'Tier 1 science-based target programme', owner: 'Supplier Development Manager',
      status: 'On track', risk: 'Medium',
      risks: ['Smaller units lack the staff to build an inventory alone.', 'Supplier rotation between seasons loses the work already done.'],
      advice: ['Provide the inventory template and a named contact, not only the training.', 'Tie the programme to the units with multi-season contracts.'],
    },
    training: ['t_sbt_t1', 't_supplier_data'],
  },
  {
    id: 'l_regen_wool', type: 'Land and agriculture (FLAG)', name: 'Regenerative grazing for wool',
    hotspots: ['c1_wool'], appliesTo: ['flag_lm_co2', 'flag_lm_prod'], reduction: 30, startYear: 2027,
    control: 'Low', horizon: 'Long-term', investment: 720000, savings: 150000,
    description: 'Rotational and adaptive grazing on supplying farms, reducing land management emissions and building soil carbon.',
    implementation: {
      project: 'Regenerative wool programme', owner: 'Raw Materials Manager',
      status: 'Not started', risk: 'High',
      risks: ['Soil carbon gains reverse if practices lapse, and must be monitored for decades.', 'Farms sell into a pooled clip, so the fibre cannot always be traced to the practice.', 'Measurement cost per farm is high relative to the volume bought.'],
      advice: ['Work through an existing grower group rather than farm by farm.', 'Separate the removals claim from the emission reduction — the two are reported differently.'],
    },
    training: ['t_flag_graze', 't_flag_board'],
  },
  {
    id: 'l_cotton_fert', type: 'Land and agriculture (FLAG)', name: 'Reduced synthetic fertiliser and precision nitrogen for cotton',
    hotspots: ['c1_cotton'], appliesTo: ['flag_lm_prod'], reduction: 35, startYear: 2026,
    control: 'Low', horizon: 'Medium-term', investment: 195000, savings: 240000,
    description: 'Soil testing, split application and precision nitrogen on supplying cotton farms, cutting nitrous oxide and fertiliser cost.',
    implementation: {
      project: 'Precision nitrogen for cotton', owner: 'Raw Materials Manager',
      status: 'On track', risk: 'Medium',
      risks: ['Yield loss in a dry season would end farmer participation.', 'Nitrous oxide is modelled, not measured, so the reduction is hard to verify.'],
      advice: ['Underwrite the first season’s yield risk — it is cheaper than losing the cohort.', 'Record application rates per field so the inventory can use real data.'],
    },
    training: ['t_flag_fert', 't_flag_board'],
  },
  {
    id: 'l_regen_cotton', type: 'Land and agriculture (FLAG)', name: 'Regenerative cotton (soil carbon)',
    hotspots: ['c1_cotton'], appliesTo: ['flag_lm_co2'], reduction: 40, startYear: 2028,
    control: 'Low', horizon: 'Long-term', investment: 290000, savings: 45000,
    description: 'Cover cropping, reduced tillage and residue retention on supplying cotton farms, reducing net biogenic CO2 from land management.',
    implementation: {
      project: 'Regenerative cotton pilot', owner: 'Raw Materials Manager',
      status: 'Not started', risk: 'High',
      risks: ['Soil carbon measurement is expensive and slow to show a signal.', 'Gains are reversible and need permanence monitoring.'],
      advice: ['Keep this as a pilot in the model until measured data exists — do not bank it in the headline pathway.', 'Report reductions and removals on separate lines from the start.'],
    },
    training: ['t_flag_soil', 't_flag_board'],
  },
  {
    id: 'l_dcf', type: 'Land and agriculture (FLAG)', name: 'Deforestation- and conversion-free sourcing (2020 cutoff)',
    hotspots: ['c1_leather', 'c1_viscose'], appliesTo: ['flag_luc'], reduction: 85, startYear: 2027,
    control: 'Medium', horizon: 'Medium-term', investment: 380000, savings: 40000,
    description: 'Exclude leather and viscose linked to land converted after the 2020 cutoff date, with traceability and monitoring behind it.',
    implementation: {
      project: 'Deforestation-free sourcing', owner: 'Head of Sustainability',
      status: 'On track', risk: 'High',
      risks: ['Traceability for leather stands at 40%, so part of the volume cannot yet be verified.', 'Excluding a region can shift demand rather than remove the conversion.', 'Monitoring data and supplier declarations disagree in some origins.'],
      advice: ['Publish the cutoff date and the consequence of non-compliance before the season opens.', 'Treat untraceable volume as non-compliant in the model, not as unknown.'],
    },
    training: ['t_dcf', 't_traceability', 't_flag_board'],
  },
  {
    id: 'l_pulp', type: 'Land and agriculture (FLAG)', name: 'Certified low-risk pulp for viscose (FSC / PEFC)',
    hotspots: ['c1_viscose'], appliesTo: ['flag_luc'], reduction: 80, startYear: 2026,
    control: 'Medium', horizon: 'Short-term', investment: 150000, savings: 25000,
    description: 'Source viscose only from certified low-risk pulp, with chain of custody held to the dissolving pulp mill.',
    implementation: {
      project: 'Certified pulp for viscose', owner: 'Head of Materials',
      status: 'On track', risk: 'Medium',
      risks: ['Certified dissolving pulp capacity is concentrated in few mills.', 'Chain of custody breaks at the fibre producer if not contracted explicitly.'],
      advice: ['Contract chain of custody with the fibre producer, not only with the fabric mill.', 'Keep viscose traceability at or above the current 65% as a condition of growth.'],
    },
    training: ['t_dcf', 't_traceability', 't_flag_board'],
  },
]

export const LEVER_BY_ID = Object.fromEntries(LEVERS.map((l) => [l.id, l]))

export const LEVER_IDS = LEVERS.map((l) => l.id)

/** Editable fields of a lever, with their validation bounds (spec Section 9). */
export const EDITABLE = {
  reduction: { min: 0, max: 100, label: 'Reduction %', integer: false },
  startYear: { min: 2025, max: 2032, label: 'Start year', integer: true },
  investment: { min: 0, max: Infinity, label: 'Yearly investment', integer: false },
  savings: { min: 0, max: Infinity, label: 'Yearly savings', integer: false },
}

/** Default session overrides: none. "Reset all" returns here. */
export function defaultLeverState() {
  return Object.fromEntries(LEVERS.map((l) => [l.id, {
    reduction: l.reduction,
    startYear: l.startYear,
    investment: l.investment,
    savings: l.savings,
    control: l.control,
    horizon: l.horizon,
  }]))
}

export const SUPPLIER_LEVER_IDS = LEVERS
  .filter((l) => l.type === 'Supplier engagement')
  .map((l) => l.id)
