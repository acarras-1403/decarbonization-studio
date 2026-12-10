// Training modules, spec Section 8 "Training". Fictional content invented for
// this build within the spec's rules. Modules are keyed so that a module used
// by several levers appears once, listing every lever that needs it.

export const AUDIENCES = [
  'Sourcing and buying',
  'Design and product',
  'Operations / own site',
  'Tier 1 suppliers',
  'Tier 2 suppliers',
  'Farm and fibre suppliers',
  'Leadership',
]

export const TRAINING_MODULES = {
  t_ppa: { title: 'Renewable electricity sourcing and Scope 2 quality criteria', audience: 'Operations / own site', objective: 'Choose between a green tariff and a power purchase agreement, and evidence the Scope 2 quality criteria.', format: 'Workshop', duration: 'Half day' },
  t_refrig: { title: 'Refrigerant handling, leak detection and low-GWP alternatives', audience: 'Operations / own site', objective: 'Run a leak-detection routine and specify low-GWP refrigerants at replacement.', format: 'On-site coaching', duration: '1 day' },
  t_freight: { title: 'Freight mode choice and lead-time planning', audience: 'Sourcing and buying', objective: 'Plan orders so sea freight becomes the default and air stays an exception.', format: 'Workshop', duration: 'Half day' },
  t_pack: { title: 'Packaging specification and recycled content', audience: 'Sourcing and buying', objective: 'Write packaging specifications that cut weight and raise recycled content.', format: 'E-learning', duration: '2 hours' },
  t_heatpump: { title: 'Electrified process heat at the finishing site', audience: 'Operations / own site', objective: 'Operate heat pumps and manage the switchover from gas boilers safely.', format: 'On-site coaching', duration: '2 days' },
  t_fleet: { title: 'Electric fleet operation and charging', audience: 'Operations / own site', objective: 'Plan charging, routes and driver handover for an electric fleet.', format: 'E-learning', duration: '1.5 hours' },
  t_t2heat: { title: 'Low-temperature dyeing, heat recovery and coal phase-out', audience: 'Tier 2 suppliers', objective: 'Cut thermal demand in dyeing and finishing and replace coal-fired steam.', format: 'On-site coaching', duration: '3 days' },
  t_t2elec: { title: 'On-site solar and renewable sourcing for mills', audience: 'Tier 2 suppliers', objective: 'Size a rooftop solar system and build a renewable electricity case locally.', format: 'Workshop', duration: '1 day' },
  t_t1energy: { title: 'Energy efficiency and rooftop solar for assembly units', audience: 'Tier 1 suppliers', objective: 'Find and fix the common energy losses in a cut-and-sew unit.', format: 'On-site coaching', duration: '2 days' },
  t_supplier_data: { title: 'Supplier data programme — from spend to activity data', audience: 'Sourcing and buying', objective: 'Collect, check and use primary supplier activity data instead of spend proxies.', format: 'Workshop', duration: '1 day' },
  t_materials: { title: 'Preferred fibre portfolio and substantiating claims', audience: 'Sourcing and buying', objective: 'Apply the preferred fibre list and keep claims defensible.', format: 'Workshop', duration: '1 day' },
  t_recycled: { title: 'Recycled fibre quality and supplier qualification', audience: 'Sourcing and buying', objective: 'Qualify recycled polyester and wool suppliers on quality and chain of custody.', format: 'Workshop', duration: 'Half day' },
  t_leather: { title: 'Lower-impact leather and tannery selection', audience: 'Sourcing and buying', objective: 'Select tanneries on energy, chemistry and herd-level data.', format: 'Workshop', duration: 'Half day' },
  t_design_weight: { title: 'Designing for lower fabric weight', audience: 'Design and product', objective: 'Reduce grams per garment without losing performance or handfeel.', format: 'Workshop', duration: '1 day' },
  t_design_circ: { title: 'Mono-material design and recyclability', audience: 'Design and product', objective: 'Remove blends and trims that block recycling at end of life.', format: 'Workshop', duration: '1 day' },
  t_durability: { title: 'Durability testing and specification', audience: 'Design and product', objective: 'Set and test durability requirements that extend garment life.', format: 'E-learning', duration: '3 hours' },
  t_resale: { title: 'Repair, resale and service operations', audience: 'Operations / own site', objective: 'Run intake, repair and resale flows at store and warehouse level.', format: 'Workshop', duration: '1 day' },
  t_demand: { title: 'Demand planning and made-to-order lines', audience: 'Leadership', objective: 'Change the buying calendar and margin model so overproduction falls.', format: 'Workshop', duration: '1 day' },
  t_sbt_t2: { title: 'Science-based target setting for Tier 2 mills', audience: 'Tier 2 suppliers', objective: 'Build an inventory and submit a validated science-based target.', format: 'Workshop', duration: '2 days' },
  t_sbt_t1: { title: 'Science-based target setting for Tier 1 units', audience: 'Tier 1 suppliers', objective: 'Build an inventory and submit a validated science-based target.', format: 'Workshop', duration: '2 days' },
  t_flag_graze: { title: 'Regenerative grazing and FLAG accounting for wool', audience: 'Farm and fibre suppliers', objective: 'Change grazing management and record what the FLAG inventory needs.', format: 'On-site coaching', duration: '3 days' },
  t_flag_fert: { title: 'Precision nitrogen and fertiliser reduction', audience: 'Farm and fibre suppliers', objective: 'Cut synthetic nitrogen per hectare while holding fibre yield.', format: 'On-site coaching', duration: '2 days' },
  t_flag_soil: { title: 'Soil carbon practices and measurement', audience: 'Farm and fibre suppliers', objective: 'Apply cover cropping and reduced tillage, and measure soil carbon credibly.', format: 'Workshop', duration: '2 days' },
  t_dcf: { title: 'Deforestation- and conversion-free sourcing, 2020 cutoff', audience: 'Sourcing and buying', objective: 'Apply the 2020 cutoff date and handle a non-compliant supplier.', format: 'Workshop', duration: '1 day' },
  t_traceability: { title: 'Traceability to farm and forest', audience: 'Sourcing and buying', objective: 'Map a supply chain back to its origin and close the gaps that remain.', format: 'E-learning', duration: '3 hours' },
  t_flag_board: { title: 'FLAG targets and land-based claims for leadership', audience: 'Leadership', objective: 'Understand what a FLAG target commits the company to, and what it does not.', format: 'Workshop', duration: 'Half day' },
}
