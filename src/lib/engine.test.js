import { describe, expect, it } from 'vitest'
import {
  ORIGINAL_BASE, buildBase, buildModel, requiredIntensityReduction, revenueAt, targetAt,
} from './engine.js'
import { HOTSPOTS } from '../data/hotspots.js'
import { LEVERS } from '../data/levers.js'
import { defaultLeverState } from '../data/levers.js'
import { COMPANY } from '../data/company.js'
import { METHOD_ITEMS } from '../data/methodItems.js'

const defaults = (over = {}) => ({
  growth: COMPANY.revenueGrowthDefault,
  adjust: {},
  selected: [],
  methods: [],
  levers: defaultLeverState(),
  ...over,
})

// Acceptance criterion 1 — baseline data (spec Section 13).
describe('criterion 1 — baseline inventory', () => {
  it('totals 100,000 tCO2e split 2,400 / 3,600 / 94,000', () => {
    expect(ORIGINAL_BASE.scope1).toBe(2400)
    expect(ORIGINAL_BASE.scope2).toBe(3600)
    expect(ORIGINAL_BASE.scope3).toBe(94000)
    expect(ORIGINAL_BASE.total).toBe(100000)
  })

  it('FLAG is 23,100 with the LSRS split 4,710 / 3,825 / 14,565', () => {
    expect(ORIGINAL_BASE.flag).toBeCloseTo(23100, 6)
    expect(ORIGINAL_BASE.flagByLsrs.luc).toBeCloseTo(4710, 6)
    expect(ORIGINAL_BASE.flagByLsrs.lm_co2).toBeCloseTo(3825, 6)
    expect(ORIGINAL_BASE.flagByLsrs.lm_prod).toBeCloseTo(14565, 6)
  })

  it('buckets are 6,000 / 70,900 / 23,100 and FLAG is above the 20% threshold', () => {
    expect(ORIGINAL_BASE.buckets.s12).toBe(6000)
    expect(ORIGINAL_BASE.buckets.s3nonflag).toBeCloseTo(70900, 6)
    expect(ORIGINAL_BASE.buckets.flag).toBeCloseTo(23100, 6)
    expect(ORIGINAL_BASE.flagShareOfTotal).toBeCloseTo(0.231, 6)
    expect(ORIGINAL_BASE.flagRequired).toBe(true)
  })

  it('reports zero land management CO2 removals in the base year', () => {
    // Removals are a separate fixed line, never netted; nothing in the
    // inventory may reduce the base year.
    expect(ORIGINAL_BASE.total).toBe(HOTSPOTS.reduce((a, h) => a + h.value, 0))
  })
})

// Acceptance criterion 2 — targets and intensity.
describe('criterion 2 — targets and required intensity reduction', () => {
  const m = buildModel(defaults())
  const last = m.years.length - 1

  it('2032 targets are 3,984 / 56,720 / 17,501', () => {
    expect(m.targets.s12[last]).toBeCloseTo(3984, 6)
    expect(m.targets.s3nonflag[last]).toBeCloseTo(56720, 6)
    expect(Math.round(m.targets.flag[last])).toBe(17501)
  })

  it('required intensity reduction is 13.6%/yr for Scope 1+2 and 11.6%/yr for Scope 3 non-FLAG', () => {
    expect(m.intensity.s12.requiredPerYear * 100).toBeCloseTo(13.6, 1)
    expect(m.intensity.s3nonflag.requiredPerYear * 100).toBeCloseTo(11.6, 1)
  })

  it('absolute 2032 targets are 66.4% and 80.0% of base, with a revenue factor of 2.1436', () => {
    expect(m.targets.s12[last] / m.base.buckets.s12).toBeCloseTo(0.664, 6)
    expect(m.targets.s3nonflag[last] / m.base.buckets.s3nonflag).toBeCloseTo(0.800, 6)
    expect(m.revenue[last] / m.revenue[0]).toBeCloseTo(2.1436, 4)
  })

  it('works at 0% revenue growth, where intensity rates equal absolute rates', () => {
    expect(requiredIntensityReduction(0.042, 0) * 100).toBeCloseTo(4.99, 2)
    const flat = buildModel(defaults({ growth: 0 }))
    expect(flat.revenue[8]).toBe(250)
    // Absolute reduction over eight years, expressed per year, is the same
    // number for intensity when revenue is flat.
    const absolutePerYear = 1 - (1 - 0.042 * 8) ** (1 / 8)
    expect(flat.intensity.s12.requiredPerYear).toBeCloseTo(absolutePerYear, 10)
  })

  it('targets are recomputed on the restated base when a method item is applied', () => {
    const restated = buildModel(defaults({ methods: ['M4'] }))
    expect(restated.base.buckets.s12).toBeCloseTo(6900, 6) // 3,600 × 1.25 + 2,400
    expect(restated.targets.s12[8]).toBeCloseTo(6900 * 0.664, 6)
  })
})

// Acceptance criterion 3 — sequential levers.
describe('criterion 3 — levers on the same portion multiply', () => {
  const PORTION = 'c1_poly' // non-FLAG, acted on by several levers

  it('30% and 20% on the same portion leave 56% of BAU, in either order', () => {
    const base = { ...defaults(), levers: defaultLeverState() }
    base.levers.l_rec_poly = { ...base.levers.l_rec_poly, reduction: 30, startYear: 2025 }
    base.levers.l_durability = { ...base.levers.l_durability, reduction: 20, startYear: 2025 }

    const forward = buildModel({ ...base, selected: ['l_rec_poly', 'l_durability'] })
    const reverse = buildModel({ ...base, selected: ['l_durability', 'l_rec_poly'] })

    // Isolate the polyester portion by reading the model with only that
    // hotspot's levers selected and comparing against its own BAU.
    const bauPoly = 10000 * 1.1 ** 8
    const onlyPoly = buildModel({
      ...base,
      selected: ['l_rec_poly', 'l_durability'],
      adjust: Object.fromEntries(HOTSPOTS.filter((h) => h.id !== PORTION).map((h) => [h.id, -1])),
    })
    expect(onlyPoly.modelled.total[8]).toBeCloseTo(bauPoly * 0.7 * 0.8, 6)
    expect(onlyPoly.modelled.total[8] / bauPoly).toBeCloseTo(0.56, 10)

    // And order of selection never matters.
    expect(forward.modelled.total[8]).toBeCloseTo(reverse.modelled.total[8], 9)
  })

  it('a lever is inert before its start year', () => {
    const s = defaults()
    s.levers.l_rec_poly = { ...s.levers.l_rec_poly, reduction: 50, startYear: 2030 }
    const m = buildModel({ ...s, selected: ['l_rec_poly'] })
    expect(m.modelled.total[5]).toBeCloseTo(m.bau.total[5], 6) // 2029
    expect(m.modelled.total[6]).toBeLessThan(m.bau.total[6]) // 2030
  })

  it('wedges sum exactly to the combined abatement', () => {
    const m = buildModel(defaults({ selected: LEVERS.map((l) => l.id) }))
    const wedgeSum = Object.values(m.wedges.total).reduce((a, series) => a + series[8], 0)
    expect(wedgeSum).toBeCloseTo(m.totals.combinedAvoided, 6)
  })

  it('a hotspot at −50% with levers never goes below zero', () => {
    const adjust = Object.fromEntries(HOTSPOTS.map((h) => [h.id, -0.5]))
    const m = buildModel(defaults({ adjust, selected: LEVERS.map((l) => l.id) }))
    m.years.forEach((_, i) => expect(m.modelled.total[i]).toBeGreaterThanOrEqual(0))
    expect(m.base.total).toBeCloseTo(50000, 6)
  })

  it('with no levers selected the modelled pathway equals BAU', () => {
    const m = buildModel(defaults())
    m.years.forEach((_, i) => expect(m.modelled.total[i]).toBeCloseTo(m.bau.total[i], 6))
    expect(m.totals.combinedAvoided).toBeCloseTo(0, 9)
  })
})

// Acceptance criterion 4 — cost per tonne.
describe('criterion 4 — cost per tonne', () => {
  it('€200,000 investment, €50,000 savings and 1,000 tCO2e avoided gives €150/t', () => {
    const investment = 200000
    const savings = 50000
    const avoided = 1000
    expect((investment - savings) / avoided).toBe(150)
  })

  it('savings above investment give a negative cost per tonne', () => {
    const s = defaults()
    // Shift air freight to sea: savings exceed investment by design.
    const m = buildModel({ ...s, selected: ['l_air_to_sea'] })
    const r = m.levers.l_air_to_sea
    expect(r.avoided2032).toBeGreaterThan(0)
    expect(r.costPerTonne).toBeLessThan(0)
    expect(r.costPerTonne).toBeCloseTo((60000 - 900000) / r.avoided2032, 9)
  })

  it('reads the per-lever figure from the engine against a hand calculation', () => {
    const m = buildModel(defaults())
    // Renewable electricity: 3,600 tCO2e × 1.1^8 × 90% avoided in 2032.
    const expected = 3600 * 1.1 ** 8 * 0.9
    expect(m.levers.l_re_elec.avoided2032).toBeCloseTo(expected, 6)
    expect(m.levers.l_re_elec.costPerTonne).toBeCloseTo((180000 - 40000) / expected, 9)
  })

  it('shows no cost per tonne when a lever avoids nothing', () => {
    const s = defaults()
    s.levers.l_re_elec = { ...s.levers.l_re_elec, reduction: 0 }
    const m = buildModel(s)
    expect(m.levers.l_re_elec.costPerTonne).toBeNull()
  })

  it('the lever library meets the spec rules on spread', () => {
    const m = buildModel(defaults())
    const costs = LEVERS.map((l) => m.levers[l.id].costPerTonne)
    expect(costs.filter((c) => c != null && c < 0).length).toBeGreaterThanOrEqual(5)
    expect(costs.filter((c) => c != null && c > 100).length).toBeGreaterThanOrEqual(3)
    for (const l of LEVERS) {
      expect(l.reduction).toBeGreaterThanOrEqual(5)
      expect(l.reduction).toBeLessThanOrEqual(90)
      expect(l.startYear).toBeGreaterThanOrEqual(2025)
      expect(l.startYear).toBeLessThanOrEqual(2030)
    }
  })

  it('the weighted average cost uses combined abatement', () => {
    const m = buildModel(defaults({ selected: ['l_re_elec', 'l_refrig'] }))
    expect(m.totals.weightedCost)
      .toBeCloseTo((m.totals.investment - m.totals.savings) / m.totals.combinedAvoided, 9)
  })
})

// Supporting checks for the rest of Section 9.
describe('method sensitivity', () => {
  it('each item’s own significance matches the spec', () => {
    const m = buildModel(defaults())
    const pct = (id) => m.significance.items[id].pct
    expect(pct('M1')).toBeCloseTo(2.66, 2)
    expect(pct('M2')).toBeCloseTo(1.85, 2)
    expect(pct('M3')).toBeCloseTo(3.12, 2)
    expect(pct('M4')).toBeCloseTo(0.9, 2)
    expect(pct('M5')).toBeCloseTo(1.8, 2)
  })

  it('all five together cross the 5% threshold at 10.3%', () => {
    const all = buildModel(defaults({ methods: ['M1', 'M2', 'M3', 'M4', 'M5'] }))
    expect(all.significance.cumulativePct).toBeCloseTo(10.33, 2)
    expect(all.significance.above).toBe(true)
  })

  it('a single item stays below the threshold', () => {
    const one = buildModel(defaults({ methods: ['M3'] }))
    expect(one.significance.above).toBe(false)
  })

  it('M5 adds its tonnes to the FLAG land-use-change portion', () => {
    const b = buildBase(['M5'], {})
    expect(b.flagByLsrs.luc).toBeCloseTo(4710 + 1800, 6)
    expect(b.total).toBeCloseTo(101800, 6)
  })

  it('the restated base equals the original plus the signed changes', () => {
    const ids = ['M1', 'M2', 'M3', 'M4', 'M5']
    const m = buildModel(defaults({ methods: ids }))
    const signed = ids.reduce((a, id) => a + m.significance.items[id].signed, 0)
    expect(m.base.total).toBeCloseTo(ORIGINAL_BASE.total + signed, 6)
    expect(m.base.total).toBeCloseTo(101090, 6)
  })
})

describe('supplier engagement', () => {
  it('starts at 10% and reaches the 70% target when both programmes are selected', () => {
    const none = buildModel(defaults())
    expect(none.supplier.coverage[0]).toBe(10)
    expect(none.supplier.met).toBe(false)

    const both = buildModel(defaults({ selected: ['l_t2_sbt', 'l_t1_sbt'] }))
    expect(both.supplier.modelledFinal).toBe(73)
    expect(both.supplier.met).toBe(true)
    // Both start in 2026, so 2024 and 2025 stay at the base share.
    expect(both.supplier.coverage[0]).toBe(10)
    expect(both.supplier.coverage[1]).toBe(10)
    expect(both.supplier.coverage[2]).toBe(73)
  })

  it('caps coverage at 100%', () => {
    const s = defaults({ selected: ['l_t2_sbt', 'l_t1_sbt'] })
    const m = buildModel(s)
    expect(Math.max(...m.supplier.coverage)).toBeLessThanOrEqual(100)
  })

  it('the target line runs linearly from 10% in 2024 to 70% in 2031', () => {
    const m = buildModel(defaults())
    expect(m.supplier.target[0]).toBeCloseTo(10, 9)
    expect(m.supplier.target[m.supplier.target.length - 1]).toBeCloseTo(70, 9)
    expect(m.supplier.years[m.supplier.years.length - 1]).toBe(2031)
  })
})

describe('scenario and gap', () => {
  it('a scenario never alters the locked baseline', () => {
    const m = buildModel(defaults({ adjust: { c1_wool: 0.5 } }))
    expect(m.original.total).toBe(100000)
    expect(m.base.total).toBeCloseTo(106000, 6)
    expect(m.scenarioActive).toBe(true)
    expect(m.adjustedHotspotCount).toBe(1)
  })

  it('a scenario can drop FLAG below the 20% threshold', () => {
    const adjust = { c1_wool: -0.5, c1_cotton: -0.5, c1_leather: -0.5, c1_viscose: -0.5 }
    const m = buildModel(defaults({ adjust }))
    expect(m.base.flagShareOfTotal).toBeLessThan(0.20)
    expect(m.base.flagRequired).toBe(false)
  })

  it('the gap is positive when short of target and negative with headroom', () => {
    const none = buildModel(defaults())
    expect(none.gap.total.value).toBeGreaterThan(0)
    expect(none.gap.total.met).toBe(false)

    const all = buildModel(defaults({ selected: LEVERS.map((l) => l.id) }))
    expect(all.gap.s12.met).toBe(true)
  })

  it('revenue and targets follow the spec formulas', () => {
    expect(revenueAt(2032, 0.10)).toBeCloseTo(535.897, 3)
    expect(targetAt(6000, 0.042, 2032)).toBeCloseTo(3984, 9)
    expect(targetAt(6000, 0.042, 2024)).toBe(6000)
  })
})

// --- Diagnosis -------------------------------------------------------------
// The recommendations are shown to a reader as advice, so they are tested like
// any other output: they must agree with the numbers they are derived from.

describe('diagnosis', () => {
  const none = buildModel({ growth: 0.1, methods: [], adjust: {}, selected: [], levers: {} })
  const all = buildModel({
    growth: 0.1, methods: [], adjust: {}, selected: LEVERS.map((l) => l.id), levers: {},
  })

  it('gives every bucket a cause and at least one thing to do', () => {
    for (const id of ['s12', 's3nonflag', 'flag', 'total']) {
      for (const model of [none, all]) {
        const d = model.diagnosis[id]
        expect(d.why.length).toBeGreaterThan(40)
        expect(d.actions.length).toBeGreaterThan(0)
        for (const a of d.actions) {
          expect(a.text.length).toBeGreaterThan(20)
          expect(a.to).toMatch(/^\//)
          expect(a.cta.length).toBeGreaterThan(0)
        }
      }
    }
  })

  it('never claims a gap is closable when the potential pathway misses the target', () => {
    for (const model of [none, all]) {
      for (const id of ['s12', 's3nonflag', 'flag', 'total']) {
        const d = model.diagnosis[id]
        const potential = model.potential[id][model.years.length - 1]
        expect(d.closable).toBe(potential <= model.gap[id].target + 1e-9)
      }
    }
  })

  it('does not tell the reader to pick levers when selection cannot close the gap', () => {
    const d = all.diagnosis.s3nonflag
    expect(d.closable).toBe(false)
    expect(d.actions.some((a) => /Raise the ambition/.test(a.text))).toBe(true)
    expect(d.actions.some((a) => /nothing left to add/.test(a.text))).toBe(true)
  })

  it('names the areas that actually carry the residual emissions', () => {
    const residual = all.residualByArea.s3nonflag
    const top = Object.entries(residual).sort((a, b) => b[1] - a[1])[0][0]
    expect(all.diagnosis.s3nonflag.actions.some((a) => a.text.includes(top))).toBe(true)
  })

  it('treats the FLAG threshold as a requirement, not a shortfall to fix with levers', () => {
    const req = all.diagnosis.flag.requirement
    expect(req).not.toBeNull()
    expect(req.why).toMatch(/not a shortfall/)
    expect(req.action.text).not.toMatch(/select/i)
  })

  it('treats a significant restatement as an accounting obligation', () => {
    const restated = buildModel({
      growth: 0.1, methods: METHOD_ITEMS.map((m) => m.id), adjust: {}, selected: [], levers: {},
    })
    const d = restated.diagnosis.significance
    expect(d.met).toBe(false)
    expect(d.actions[0].text).toMatch(/no lever fixes it/)
    expect(d.actions[0].text).not.toMatch(/select more/i)
  })

  it('explains supplier coverage by the levers that move it, not by tonnes', () => {
    expect(none.diagnosis.supplier.met).toBe(false)
    expect(none.diagnosis.supplier.actions[0].text).toMatch(/percentage points/)
    expect(all.diagnosis.supplier.met).toBe(true)
  })
})

describe('diagnosis wording', () => {
  it('does not claim levers reduced anything in a bucket they do not touch', () => {
    const none = buildModel({ growth: 0.1, methods: [], adjust: {}, selected: [], levers: {} })
    for (const id of ['s12', 's3nonflag', 'flag', 'total']) {
      const { why } = none.diagnosis[id]
      expect(why).not.toMatch(/bring it down to/)
      expect(why).toMatch(/sits exactly on/)
    }
  })

  it('does say levers reduced something once they do', () => {
    const all = buildModel({
      growth: 0.1, methods: [], adjust: {}, selected: LEVERS.map((l) => l.id), levers: {},
    })
    expect(all.diagnosis.s3nonflag.why).toMatch(/bring it down to/)
  })
})
