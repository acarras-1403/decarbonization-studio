// Calculation engine, spec Section 9. Every number on screen and in the PDF
// comes from here. Full precision throughout; rounding happens only in the
// formatters.
//
// Build decision — percentage method items are applied additively against the
// original baseline, i.e. restated = original × (1 + Σ effects). Only polyester
// carries two percentage items (M1 +7%, M2 −15%), so this is the single place
// it matters; applying them additively keeps the restated base and the
// significance meter in exact agreement (restated − original equals the sum of
// the signed per-item changes the meter reports).

import { BUCKETS, COMPANY, FLAG_THRESHOLD, SIGNIFICANCE_THRESHOLD, SUPPLIER_ENGAGEMENT, YEARS } from '../data/company.js'
import { HOTSPOTS, LSRS_IDS, PORTIONS } from '../data/hotspots.js'
import { LEVERS, LEVER_BY_ID } from '../data/levers.js'
import { METHOD_ITEMS } from '../data/methodItems.js'

const BASE_YEAR = COMPANY.baseYear
const TARGET_YEAR = COMPANY.targetYear
const SPAN = TARGET_YEAR - BASE_YEAR // 8 years
const RATE_BY_BUCKET = Object.fromEntries(BUCKETS.map((b) => [b.id, b.rate]))

const emptyPortions = () => ({ non_flag: 0, luc: 0, lm_co2: 0, lm_prod: 0 })

/** Which portions a lever acts on, for one hotspot. */
export function portionsOf(appliesTo) {
  if (Array.isArray(appliesTo)) {
    return appliesTo.map((p) => (p.startsWith('flag_') ? p.slice(5) : p))
  }
  if (appliesTo === 'total') return [...PORTIONS]
  if (appliesTo === 'non_flag') return ['non_flag']
  if (appliesTo === 'flag') return [...LSRS_IDS]
  if (appliesTo.startsWith('flag_')) return [appliesTo.slice(5)]
  return [appliesTo]
}

/** Which bucket a (hotspot, portion) pair belongs to. */
function bucketOf(hotspot, portion) {
  if (portion !== 'non_flag') return 'flag'
  return hotspot.scope === 3 ? 's3nonflag' : 's12'
}

/**
 * Base-year portions per hotspot, after method restatements and the scenario.
 * `methods` is a list of applied method ids; `adjust` maps hotspot id to a
 * fraction between −0.5 and +0.5.
 */
export function buildBase(methods = [], adjust = {}) {
  const applied = METHOD_ITEMS.filter((m) => methods.includes(m.id))
  const byHotspot = {}

  for (const h of HOTSPOTS) {
    let pctSum = 0
    let lucAdd = 0
    for (const m of applied) {
      const effect = m.effects[h.id]
      if (effect == null) continue
      if (m.kind === 'pct') pctSum += effect
      else lucAdd += effect
    }
    const restatedValue = h.value * (1 + pctSum)
    const flagPart = restatedValue * h.flagShare
    const p = emptyPortions()
    p.non_flag = restatedValue - flagPart
    if (h.lsrs) {
      p.luc = flagPart * h.lsrs.luc
      p.lm_co2 = flagPart * h.lsrs.lm_co2
      p.lm_prod = flagPart * h.lsrs.lm_prod
    }
    // Statistical land-use change lands on the FLAG land-use-change portion.
    p.luc += lucAdd

    const scenario = 1 + (Number(adjust[h.id]) || 0)
    for (const k of PORTIONS) p[k] = Math.max(0, p[k] * scenario)

    const total = PORTIONS.reduce((a, k) => a + p[k], 0)
    const flag = LSRS_IDS.reduce((a, k) => a + p[k], 0)
    byHotspot[h.id] = {
      ...p,
      total,
      flag,
      flagShare: total > 0 ? flag / total : 0,
      restated: pctSum !== 0 || lucAdd !== 0,
      scenarioed: scenario !== 1,
    }
  }

  const sum = (f) => HOTSPOTS.reduce((a, h) => a + f(byHotspot[h.id], h), 0)
  const total = sum((p) => p.total)
  const flag = sum((p) => p.flag)
  const buckets = {
    s12: sum((p, h) => (h.scope === 3 ? 0 : p.total)),
    s3nonflag: sum((p, h) => (h.scope === 3 ? p.non_flag : 0)),
    flag,
  }
  const flagByLsrs = Object.fromEntries(LSRS_IDS.map((k) => [k, sum((p) => p[k])]))

  return {
    byHotspot,
    buckets,
    total,
    scope1: sum((p, h) => (h.scope === 1 ? p.total : 0)),
    scope2: sum((p, h) => (h.scope === 2 ? p.total : 0)),
    scope3: sum((p, h) => (h.scope === 3 ? p.total : 0)),
    flag,
    flagByLsrs,
    flagShareOfTotal: total > 0 ? flag / total : 0,
    flagRequired: total > 0 && flag / total >= FLAG_THRESHOLD,
  }
}

/** The locked baseline: no method items, no scenario. */
export const ORIGINAL_BASE = buildBase([], {})

/** Revenue, € million. */
export function revenueAt(year, growth) {
  return COMPANY.revenueBase * (1 + growth) ** (year - BASE_YEAR)
}

/** Linear absolute contraction target for one bucket. */
export function targetAt(baseValue, rate, year) {
  return baseValue * (1 - rate * (year - BASE_YEAR))
}

/**
 * Required intensity reduction per year for a bucket:
 * 1 − (I_target(2032) ÷ I(2024))^(1/8). Independent of the base level, because
 * revenue cancels in the ratio.
 */
export function requiredIntensityReduction(rate, growth) {
  const absoluteRatio = 1 - rate * SPAN
  const revenueFactor = (1 + growth) ** SPAN
  if (absoluteRatio <= 0) return 1
  return 1 - (absoluteRatio / revenueFactor) ** (1 / SPAN)
}

/** Effective lever values after session edits. */
export function effectiveLever(lever, leverState) {
  const edit = leverState?.[lever.id] || {}
  return {
    ...lever,
    reduction: edit.reduction ?? lever.reduction,
    startYear: edit.startYear ?? lever.startYear,
    investment: edit.investment ?? lever.investment,
    savings: edit.savings ?? lever.savings,
    control: edit.control ?? lever.control,
    horizon: edit.horizon ?? lever.horizon,
  }
}

/** True where a session edit differs from the lever's default. */
export function editedFields(lever, leverState) {
  const edit = leverState?.[lever.id] || {}
  const keys = ['reduction', 'startYear', 'investment', 'savings', 'control', 'horizon']
  return keys.filter((k) => edit[k] !== undefined && edit[k] !== lever[k])
}

/**
 * The whole model. One call recomputes every figure the interface and the PDF
 * need, so there is only ever one source of truth for a given session state.
 */
export function buildModel(state) {
  const growth = Number(state.growth ?? COMPANY.revenueGrowthDefault)
  const methods = state.methods || []
  const adjust = state.adjust || {}
  const selected = state.selected || []
  const leverState = state.levers || {}
  const statuses = state.statuses || {}

  const base = buildBase(methods, adjust)
  const levers = LEVERS.map((l) => effectiveLever(l, leverState))
  const leverById = Object.fromEntries(levers.map((l) => [l.id, l]))
  const selectedLevers = selected.map((id) => leverById[id]).filter(Boolean)

  // Portion-level index: for each (hotspot, portion) the levers acting on it.
  const actingOn = {}
  for (const l of levers) {
    for (const hid of l.hotspots) {
      for (const portion of portionsOf(l.appliesTo)) {
        const key = `${hid}|${portion}`
        ;(actingOn[key] ||= []).push(l.id)
      }
    }
  }

  const revenue = YEARS.map((y) => revenueAt(y, growth))
  const growthFactor = YEARS.map((y) => (1 + growth) ** (y - BASE_YEAR))

  const bucketIds = ['s12', 's3nonflag', 'flag']
  const zeros = () => YEARS.map(() => 0)
  const bau = { s12: zeros(), s3nonflag: zeros(), flag: zeros(), total: zeros() }
  const modelled = { s12: zeros(), s3nonflag: zeros(), flag: zeros(), total: zeros() }
  // Wedges: reduction by lever type, per bucket, per year.
  const wedges = {}
  for (const b of [...bucketIds, 'total']) wedges[b] = {}

  const bau2032ByPortion = {}
  const selectedSet = new Set(selected)

  for (const h of HOTSPOTS) {
    const p = base.byHotspot[h.id]
    for (const portion of PORTIONS) {
      const baseValue = p[portion]
      if (baseValue <= 0) continue
      const bucket = bucketOf(h, portion)
      const key = `${h.id}|${portion}`
      const acting = (actingOn[key] || []).filter((id) => selectedSet.has(id))

      YEARS.forEach((year, i) => {
        const bauValue = baseValue * growthFactor[i]
        bau[bucket][i] += bauValue
        bau.total[i] += bauValue

        let factor = 1
        const live = []
        for (const id of acting) {
          const l = leverById[id]
          if (year < l.startYear) continue
          const pr = Math.min(1, Math.max(0, l.reduction / 100))
          factor *= 1 - pr
          live.push({ id, type: l.type, p: pr })
        }
        const modelledValue = Math.max(0, bauValue * factor)
        modelled[bucket][i] += modelledValue
        modelled.total[i] += modelledValue

        // Attribute the combined reduction on this portion to the live levers
        // in proportion to −ln(1 − p), so the wedges sum exactly to the total.
        const reduction = bauValue - modelledValue
        if (reduction > 0 && live.length) {
          const weights = live.map((x) => (x.p >= 1 ? Infinity : -Math.log(1 - x.p)))
          const anyInfinite = weights.some((w) => !Number.isFinite(w))
          const usable = anyInfinite
            ? weights.map((w) => (Number.isFinite(w) ? 0 : 1))
            : weights
          const totalWeight = usable.reduce((a, w) => a + w, 0)
          if (totalWeight > 0) {
            live.forEach((x, k) => {
              const share = (reduction * usable[k]) / totalWeight
              ;(wedges[bucket][x.type] ||= zeros())[i] += share
              ;(wedges.total[x.type] ||= zeros())[i] += share
            })
          }
        }
      })

      bau2032ByPortion[key] = baseValue * growthFactor[YEARS.length - 1]
    }
  }

  // Targets, per bucket, on the base currently in force.
  const targets = {}
  for (const id of bucketIds) {
    targets[id] = YEARS.map((y) => Math.max(0, targetAt(base.buckets[id], RATE_BY_BUCKET[id], y)))
  }
  targets.total = YEARS.map((_, i) => bucketIds.reduce((a, id) => a + targets[id][i], 0))

  const last = YEARS.length - 1
  const gap = {}
  for (const id of [...bucketIds, 'total']) {
    const value = modelled[id][last] - targets[id][last]
    gap[id] = {
      value,
      target: targets[id][last],
      modelled: modelled[id][last],
      bau: bau[id][last],
      pctOfTarget: targets[id][last] > 0 ? (value / targets[id][last]) * 100 : null,
      met: value <= 0,
      exact: Math.abs(value) < 1e-9,
    }
  }

  // Intensity, per bucket.
  const intensity = {}
  for (const id of bucketIds) {
    const base2024 = base.buckets[id] / revenue[0]
    const target2032 = targets[id][last] / revenue[last]
    const modelled2032 = modelled[id][last] / revenue[last]
    intensity[id] = {
      base2024,
      target2032,
      modelled2032,
      requiredPerYear: requiredIntensityReduction(RATE_BY_BUCKET[id], growth),
      achievedPerYear: base2024 > 0 && modelled2032 > 0
        ? 1 - (modelled2032 / base2024) ** (1 / SPAN)
        : (base2024 > 0 ? 1 : 0),
    }
  }
  {
    const base2024 = base.total / revenue[0]
    const target2032 = targets.total[last] / revenue[last]
    const modelled2032 = modelled.total[last] / revenue[last]
    intensity.total = {
      base2024,
      target2032,
      modelled2032,
      requiredPerYear: base2024 > 0 && target2032 > 0 ? 1 - (target2032 / base2024) ** (1 / SPAN) : 0,
      achievedPerYear: base2024 > 0 && modelled2032 > 0 ? 1 - (modelled2032 / base2024) ** (1 / SPAN) : 0,
    }
  }

  // Per-lever standalone abatement in 2032, and cost per tonne.
  const leverResults = {}
  for (const l of levers) {
    let avoided = 0
    for (const hid of l.hotspots) {
      for (const portion of portionsOf(l.appliesTo)) {
        avoided += (bau2032ByPortion[`${hid}|${portion}`] || 0) * (l.reduction / 100)
      }
    }
    const net = l.investment - l.savings
    leverResults[l.id] = {
      avoided2032: avoided,
      net,
      costPerTonne: avoided > 0 ? net / avoided : null,
      selected: selectedSet.has(l.id),
      active2032: selectedSet.has(l.id) && l.startYear <= TARGET_YEAR,
    }
  }

  const combinedAvoided = bau.total[last] - modelled.total[last]
  const investment = selectedLevers.reduce((a, l) => a + l.investment, 0)
  const savings = selectedLevers.reduce((a, l) => a + l.savings, 0)

  // Supplier engagement coverage.
  const supplierYears = []
  for (let y = BASE_YEAR; y <= SUPPLIER_ENGAGEMENT.targetYear; y += 1) supplierYears.push(y)
  const supplierSpan = SUPPLIER_ENGAGEMENT.targetYear - BASE_YEAR
  const supplier = {
    years: supplierYears,
    coverage: supplierYears.map((y) => Math.min(100, SUPPLIER_ENGAGEMENT.baseShare
      + selectedLevers
        .filter((l) => l.coverageGained && l.startYear <= y)
        .reduce((a, l) => a + l.coverageGained, 0))),
    target: supplierYears.map((y) => SUPPLIER_ENGAGEMENT.baseShare
      + ((SUPPLIER_ENGAGEMENT.targetShare - SUPPLIER_ENGAGEMENT.baseShare) * (y - BASE_YEAR)) / supplierSpan),
  }
  supplier.modelledFinal = supplier.coverage[supplier.coverage.length - 1]
  supplier.met = supplier.modelledFinal >= SUPPLIER_ENGAGEMENT.targetShare
  supplier.shortfall = SUPPLIER_ENGAGEMENT.targetShare - supplier.modelledFinal

  // Method significance, always measured against the original locked base.
  const significance = { items: {}, cumulativePct: 0, cumulativeAbs: 0 }
  for (const m of METHOD_ITEMS) {
    let signed = 0
    let absolute = 0
    for (const hid of Object.keys(m.effects)) {
      const hotspot = HOTSPOTS.find((h) => h.id === hid)
      const delta = m.kind === 'pct' ? hotspot.value * m.effects[hid] : m.effects[hid]
      signed += delta
      absolute += Math.abs(delta)
    }
    significance.items[m.id] = {
      signed,
      absolute,
      pct: (absolute / ORIGINAL_BASE.total) * 100,
      applied: methods.includes(m.id),
    }
    if (methods.includes(m.id)) {
      significance.cumulativeAbs += absolute
      significance.cumulativePct += (absolute / ORIGINAL_BASE.total) * 100
    }
  }
  significance.above = significance.cumulativePct >= SIGNIFICANCE_THRESHOLD
  significance.appliedCount = methods.length

  // Bridge chart: original base → method bars → restated base → BAU growth →
  // lever reductions → modelled 2032 (spec Section 8, Method sensitivity).
  const restatedNoScenario = buildBase(methods, {})
  const bridge = {
    original: ORIGINAL_BASE.total,
    methodBars: METHOD_ITEMS.filter((m) => methods.includes(m.id))
      .map((m) => ({ id: m.id, label: m.id, value: significance.items[m.id].signed, kind: 'method' })),
    restated: restatedNoScenario.total,
    bauGrowth: bau.total[last] - base.total,
    leverReduction: -(bau.total[last] - modelled.total[last]),
    modelled: modelled.total[last],
    scenarioShift: base.total - restatedNoScenario.total,
  }

  return {
    state: { growth, methods, adjust, selected, leverState, statuses },
    years: YEARS,
    revenue,
    base,
    original: ORIGINAL_BASE,
    restated: methods.length > 0,
    scenarioActive: growth !== COMPANY.revenueGrowthDefault
      || Object.values(adjust).some((v) => Number(v) !== 0),
    adjustedHotspotCount: Object.values(adjust).filter((v) => Number(v) !== 0).length,
    targets,
    bau,
    modelled,
    gap,
    intensity,
    wedges,
    levers: leverResults,
    effectiveLevers: leverById,
    selectedLevers,
    totals: {
      investment,
      savings,
      net: investment - savings,
      combinedAvoided,
      weightedCost: combinedAvoided > 0 ? (investment - savings) / combinedAvoided : null,
      reductionVsBase: base.total > 0 ? (1 - modelled.total[last] / base.total) * 100 : 0,
    },
    supplier,
    significance,
    bridge,
  }
}

/**
 * The delivery status a project shows: the one the visitor dragged it to, else
 * the library default. Status is presentation only — it never feeds the
 * pathway, the gap or the cost curve.
 */
export function statusOf(lever, statuses) {
  return statuses?.[lever.id] || lever.implementation.status
}

/** Fills {original} and {restated} in a method item's client message. */
export function methodMessage(item, model, format) {
  const original = format(ORIGINAL_BASE.total)
  const restated = format(buildBase([item.id], {}).total)
  return item.message.replace('{original}', original).replace('{restated}', restated)
}

export { BASE_YEAR, TARGET_YEAR, SPAN, RATE_BY_BUCKET, LEVER_BY_ID }
