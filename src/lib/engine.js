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

import {
  BUCKETS, COMPANY, FLAG_THRESHOLD, NO_DEFORESTATION, SIGNIFICANCE_THRESHOLD,
  SUPPLIER_ENGAGEMENT, YEARS,
} from '../data/company.js'
import { HOTSPOTS, LSRS_IDS, PORTIONS } from '../data/hotspots.js'
import { LEVERS, LEVER_BY_ID } from '../data/levers.js'
import { METHOD_ITEMS } from '../data/methodItems.js'
import { toSigFigs } from './format.js'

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
  // A third pathway: every lever in the library that acts on the portion,
  // selected or not. It is what makes the diagnosis exact — "selecting the
  // rest closes this" is a claim about overlapping levers, and summing their
  // standalone abatement would overstate it.
  const potential = { s12: zeros(), s3nonflag: zeros(), flag: zeros(), total: zeros() }
  // Residual emissions in the target year under that pathway, by hotspot area
  // and bucket: where the emissions still are once every lever has been used.
  const residualByArea = { s12: {}, s3nonflag: {}, flag: {}, total: {} }
  // Standalone target-year abatement per lever per bucket, for ranking.
  const avoidedByBucket = {}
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
      const allActing = actingOn[key] || []
      const acting = allActing.filter((id) => selectedSet.has(id))

      YEARS.forEach((year, i) => {
        const bauValue = baseValue * growthFactor[i]
        bau[bucket][i] += bauValue
        bau.total[i] += bauValue

        let potentialFactor = 1
        for (const id of allActing) {
          const l = leverById[id]
          if (year < l.startYear) continue
          potentialFactor *= 1 - Math.min(1, Math.max(0, l.reduction / 100))
        }
        const potentialValue = Math.max(0, bauValue * potentialFactor)
        potential[bucket][i] += potentialValue
        potential.total[i] += potentialValue
        if (i === YEARS.length - 1) {
          residualByArea[bucket][h.area] = (residualByArea[bucket][h.area] || 0) + potentialValue
          residualByArea.total[h.area] = (residualByArea.total[h.area] || 0) + potentialValue
        }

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

      const bau2032 = baseValue * growthFactor[YEARS.length - 1]
      bau2032ByPortion[key] = bau2032
      for (const id of allActing) {
        const l = leverById[id]
        if (l.startYear > TARGET_YEAR) continue
        const row = (avoidedByBucket[id] ||= { s12: 0, s3nonflag: 0, flag: 0, total: 0 })
        const value = bau2032 * (l.reduction / 100)
        row[bucket] += value
        row.total += value
      }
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
      avoidedByBucket: avoidedByBucket[l.id] || { s12: 0, s3nonflag: 0, flag: 0, total: 0 },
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

  // The reasoning behind every verdict, computed once with everything else.
  const fmt = (v) => toSigFigs(v, 3).toLocaleString('en-GB')
  const diagnosis = {}
  const BUCKET_NAMES = {
    s12: 'Scope 1+2', s3nonflag: 'Scope 3 non-FLAG', flag: 'FLAG', total: 'the whole footprint',
  }
  for (const id of [...bucketIds, 'total']) {
    diagnosis[id] = diagnoseBucket({
      bucketId: id,
      name: BUCKET_NAMES[id],
      gap: gap[id],
      potential2032: potential[id][last],
      residual: residualByArea[id],
      levers,
      leverResults,
      selectedSet,
      format: fmt,
    })
  }

  // Supplier engagement is a coverage target, not a tonnage one, so it has its
  // own reasoning: only the supplier levers move it, and only from their start
  // year.
  {
    const supplierLevers = levers.filter((l) => l.coverageGained)
    const chosen = supplierLevers.filter((l) => selectedSet.has(l.id))
    const missing = supplierLevers.filter((l) => !selectedSet.has(l.id))
    const availableCoverage = missing.reduce((a, l) => a + l.coverageGained, 0)
    const lateOnes = chosen.filter((l) => l.startYear > SUPPLIER_ENGAGEMENT.targetYear)
    const actions = []
    if (supplier.met) {
      actions.push({
        text: `The chosen supplier levers reach ${fmt(supplier.modelledFinal)}% by `
          + `${SUPPLIER_ENGAGEMENT.targetYear}. This target is about suppliers signing their own `
          + 'science-based targets, so it lives or dies on engagement, not on tonnes — check '
          + 'those projects are owned and resourced.',
        to: '/implementation',
        cta: 'See who owns the engagement',
      })
    } else if (missing.length) {
      actions.push({
        text: `Coverage starts at ${SUPPLIER_ENGAGEMENT.baseShare}% and only supplier engagement `
          + `levers add to it. ${missing.length} ${missing.length === 1 ? 'is' : 'are'} `
          + `unselected, worth ${fmt(availableCoverage)} percentage points between them — `
          + (availableCoverage >= supplier.shortfall
            ? 'enough to clear the target.'
            : `still ${fmt(supplier.shortfall - availableCoverage)} points short even if you `
              + 'take all of them, so the lever library itself would need another programme.')
          + ` The missing one${missing.length === 1 ? ' is' : 's are'} `
          + `${numberList(missing.map((l) => l.name))}.`,
        to: '/levers',
        cta: 'Select the supplier levers',
      })
    } else {
      actions.push({
        text: 'Every supplier engagement lever is already selected and coverage still falls '
          + `short of ${SUPPLIER_ENGAGEMENT.targetShare}%. Starting them earlier is the only `
          + 'move left in this model — coverage counts from a lever\u2019s start year.',
        to: '/prioritisation',
        cta: 'Bring the start years forward',
      })
    }
    if (lateOnes.length) {
      actions.push({
        text: `${lateOnes.length} selected supplier lever`
          + `${lateOnes.length === 1 ? '' : 's'} start`
          + `${lateOnes.length === 1 ? 's' : ''} after ${SUPPLIER_ENGAGEMENT.targetYear}, so `
          + `${lateOnes.length === 1 ? 'it adds' : 'they add'} nothing to this figure.`,
        to: '/prioritisation',
        cta: 'Fix the start years',
      })
    }
    diagnosis.supplier = {
      met: supplier.met,
      severity: supplier.met ? 'On track' : 'At risk',
      why: supplier.met
        ? `${fmt(supplier.modelledFinal)}% of Category 1 emissions sit with suppliers holding `
          + `their own targets by ${SUPPLIER_ENGAGEMENT.targetYear}, against the `
          + `${SUPPLIER_ENGAGEMENT.targetShare}% required.`
        : `Coverage reaches ${fmt(supplier.modelledFinal)}% by `
          + `${SUPPLIER_ENGAGEMENT.targetYear} against a ${SUPPLIER_ENGAGEMENT.targetShare}% `
          + `target — ${fmt(supplier.shortfall)} percentage points short. Coverage only moves `
          + 'when a supplier engagement lever is selected, and only from its start year.',
      actions,
    }
  }

  // Two findings that are not failures and must not be told to pick levers.
  diagnosis.flag = {
    ...diagnosis.flag,
    requirement: base.flagRequired ? {
      why: `FLAG is ${fmt(base.flagShareOfTotal * 100)}% of the footprint, above the `
        + `${FLAG_THRESHOLD * 100}% line in the SBTi FLAG Guidance. That is a fact about the `
        + 'inventory, not a shortfall: no choice of lever makes the requirement go away.',
      action: {
        text: 'Set a separate FLAG target alongside the energy and industry one, and hold the '
          + `no-deforestation commitment: ${NO_DEFORESTATION.commodities} `
          + `Cutoff ${NO_DEFORESTATION.cutoff}, target date ${NO_DEFORESTATION.targetDate}. `
          + 'Both are conditions of a valid submission, not optional extras.',
        to: '/inventory',
        cta: 'See what sits inside FLAG',
      },
    } : null,
  }

  diagnosis.significance = {
    met: !significance.above,
    severity: significance.above ? 'Delayed' : 'On track',
    why: significance.above
      ? `${significance.appliedCount} method change`
        + `${significance.appliedCount === 1 ? '' : 's'} together move the base year by `
        + `${fmt(significance.cumulativePct)}% of the original base, above the `
        + `${SIGNIFICANCE_THRESHOLD}% significance threshold. Each one is small on its own; `
        + 'significance is cumulative, which is what catches companies out.'
      : significance.appliedCount
        ? `${significance.appliedCount} method change`
          + `${significance.appliedCount === 1 ? '' : 's'} applied, moving the base by `
          + `${fmt(significance.cumulativePct)}% — under the ${SIGNIFICANCE_THRESHOLD}% threshold.`
        : 'No method change is applied, so the base year stands as reported.',
    actions: significance.above ? [{
      text: 'This is an accounting obligation, not a gap in the strategy — no lever fixes it. '
        + 'Recalculate the base year, restate every target against it, and disclose the change. '
        + 'Then tell the client plainly that the emissions did not change, the measurement did, '
        + 'or the restated number will read as a failure.',
      to: '/method-sensitivity',
      cta: 'Copy the client message',
    }] : [],
  }

  return {
    state: { growth, methods, adjust, selected, leverState, statuses },
    potential,
    residualByArea,
    diagnosis,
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
 * The reasoning behind every verdict the tool shows: why the number came out
 * that way, and what would actually change it.
 *
 * The rules this follows, in order, because a recommendation that is wrong is
 * worse than none:
 *  - A shortfall is only "closable by selection" when the potential pathway —
 *    every lever in the library applied, overlaps included — actually lands at
 *    or under the target. Summing standalone abatement would overstate it.
 *  - Where selection alone is not enough, the honest advice is to raise
 *    ambition on the areas that still carry the residual, and it names them.
 *  - Levers that start after the target year contribute nothing by 2032, so a
 *    late start year is called out separately from a shallow reduction rate.
 *  - Some findings are not failures at all. A FLAG share above 20% is a fact
 *    about the inventory and a requirement to meet; a restatement above the
 *    significance threshold is an accounting obligation. Neither is fixed by
 *    choosing more levers, and neither is told to.
 *  - A met target still gets a diagnosis, because "it works" is not the same
 *    as "it is safe".
 */
function numberList(names) {
  if (names.length === 1) return names[0]
  if (names.length === 2) return `${names[0]} and ${names[1]}`
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}

/** Where to push harder when selecting every remaining lever is not enough. */
function ambitionAction({ topAreas }) {
  if (!topAreas.length) return null
  return {
    text: 'Raise the ambition where the emissions still are. Even with every lever running, '
      + `${numberList(topAreas)} ${topAreas.length === 1 ? 'carries' : 'carry'} most of what is `
      + `left in ${TARGET_YEAR}. Increase the reduction rate on the levers acting there, or `
      + 'accept the shortfall and say so in the report — a target you cannot evidence is worse '
      + 'than a gap you have named.',
    to: '/prioritisation',
    cta: `Raise reductions in ${topAreas[0]}`,
  }
}

function diagnoseBucket({
  bucketId, name, gap, potential2032, residual, levers, leverResults, selectedSet, format,
}) {
  const inBucket = levers
    .filter((l) => (leverResults[l.id].avoidedByBucket[bucketId] || 0) > 0)
    .sort((a, b) => leverResults[b.id].avoidedByBucket[bucketId]
      - leverResults[a.id].avoidedByBucket[bucketId])
  const unselected = inBucket.filter((l) => !selectedSet.has(l.id))
  const chosen = inBucket.filter((l) => selectedSet.has(l.id))
  const late = levers.filter((l) => selectedSet.has(l.id)
    && l.startYear > TARGET_YEAR
    && l.hotspots.length > 0
    && (leverResults[l.id].avoidedByBucket[bucketId] || 0) === 0)
  const topAreas = Object.entries(residual || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([area]) => area)
  const headroom = gap.modelled - potential2032
  const actions = []

  if (gap.met) {
    const lowControl = chosen.filter((l) => l.control === 'Low')
    const why = gap.exact
      ? `Modelled ${TARGET_YEAR} emissions land exactly on the target.`
      : `Your levers take ${name} to ${format(gap.modelled)} tCO2e by ${TARGET_YEAR}, `
        + `${format(-gap.value)} tCO2e under the ${format(gap.target)} tCO2e target. `
        + `Business as usual would have been ${format(gap.bau)} tCO2e.`
    if (lowControl.length) {
      actions.push({
        text: `${lowControl.length} of the ${chosen.length} levers doing this work are low `
          + 'control — Garment Corp cannot deliver them on its own. The headroom disappears if '
          + 'those suppliers say no, so treat it as margin, not as surplus.',
        to: '/implementation',
        cta: 'See what could stop them',
      })
    }
    if (unselected.length) {
      actions.push({
        text: `${unselected.length} lever${unselected.length === 1 ? '' : 's'} in this bucket `
          + `${unselected.length === 1 ? 'is' : 'are'} still unselected. Adding the cheapest of `
          + 'them buys more margin for nothing, or lets you drop a lever you cannot defend.',
        to: '/prioritisation',
        cta: 'Check the cost curve',
      })
    }
    if (!actions.length) {
      actions.push({
        text: 'Nothing is left to add here and the target is already clear. The question an '
          + 'assessor asks next is not whether the reduction rates are ambitious but whether '
          + 'they are evidenced — check each one against something you could show.',
        to: '/prioritisation',
        cta: 'Review the inputs',
      })
    }
    return { met: true, severity: 'On track', closable: true, why, actions }
  }

  const cutting = gap.bau - gap.modelled > 1
  const why = cutting
    ? `Business as usual takes ${name} to ${format(gap.bau)} tCO2e by ${TARGET_YEAR} because `
      + `revenue keeps growing. Your selected levers bring it down to ${format(gap.modelled)} `
      + `tCO2e, and the target is ${format(gap.target)} tCO2e. That leaves `
      + `${format(gap.value)} tCO2e to find.`
    : `Nothing you have selected acts on ${name}, so the modelled pathway sits exactly on `
      + `business as usual: ${format(gap.modelled)} tCO2e by ${TARGET_YEAR}, driven by revenue `
      + `growth alone. The target is ${format(gap.target)} tCO2e, so the whole `
      + `${format(gap.value)} tCO2e is still to find.`

  const closable = potential2032 <= gap.target

  if (!chosen.length && unselected.length) {
    actions.push({
      text: `Nothing is selected in this bucket yet. ${unselected.length} levers act on it, and `
        + `using all of them would reach ${format(potential2032)} tCO2e — `
        + (closable ? 'enough to clear the target.'
          : `still ${format(potential2032 - gap.target)} tCO2e above the target.`)
        + ` Start with ${numberList(unselected.slice(0, 3).map((l) => l.name))}.`,
      to: '/levers',
      cta: 'Choose levers for this bucket',
    })
    if (!closable) actions.push(ambitionAction({ topAreas, numberList }))
  } else if (headroom > 1 && closable) {
    actions.push({
      text: `Selection alone can close this. ${unselected.length} lever`
        + `${unselected.length === 1 ? '' : 's'} in this bucket `
        + `${unselected.length === 1 ? 'is' : 'are'} still unselected, and taking all of them `
        + `reaches ${format(potential2032)} tCO2e — under the target, with overlaps already `
        + `accounted for. The three biggest are `
        + `${numberList(unselected.slice(0, 3).map((l) => l.name))}.`,
      to: '/levers',
      cta: 'Select more levers',
    })
  } else {
    if (unselected.length) {
      actions.push({
        text: `Selecting every remaining lever here would only reach `
          + `${format(potential2032)} tCO2e, still ${format(potential2032 - gap.target)} tCO2e `
          + 'above the target. More levers will not do it on their own.',
        to: '/levers',
        cta: 'Select what is left anyway',
      })
    } else {
      actions.push({
        text: 'Every lever in this bucket is already selected, so there is nothing left to add. '
          + 'The gap has to be closed by making the chosen levers deeper or earlier.',
        to: '/prioritisation',
        cta: 'Open the inputs',
      })
    }
    const extra = ambitionAction({ topAreas, numberList })
    if (extra) actions.push(extra)
  }

  if (late.length) {
    actions.push({
      text: `${late.length} selected lever${late.length === 1 ? '' : 's'} start`
        + `${late.length === 1 ? 's' : ''} after ${TARGET_YEAR} and so contribute`
        + `${late.length === 1 ? 's' : ''} nothing to this figure. Bring the start year forward `
        + 'or stop counting it towards the near-term target.',
      to: '/prioritisation',
      cta: 'Fix the start years',
    })
  }

  return {
    met: false,
    severity: closable ? 'At risk' : 'Delayed',
    closable,
    why,
    actions,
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
