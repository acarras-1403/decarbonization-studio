// PDF strategy report, spec Section 3 "Export Arm": A4 portrait, eleven
// sections in order, brand fonts embedded as subsets, hand-drawn vector
// charts, and a footer on every page. Browser only, no server function.

import { jsPDF } from 'jspdf'
import {
  ASSUMPTIONS, BUCKETS, COMPANY, DISCLAIMER, FICTIONAL_BANNER, NET_ZERO,
  NO_DEFORESTATION, REMOVALS_2024, STANDARDS_FOOTNOTE, SUPPLIER_ENGAGEMENT,
  SIGNIFICANCE_THRESHOLD,
} from '../data/company.js'
import { HOTSPOTS, HOTSPOT_BY_ID, LSRS } from '../data/hotspots.js'
import { LEVERS } from '../data/levers.js'
import { METHOD_ITEMS } from '../data/methodItems.js'
import { TRAINING_MODULES, AUDIENCES } from '../data/training.js'
import { HORIZONS } from '../data/levers.js'
import { methodMessage, statusOf } from '../lib/engine.js'
import {
  formatCostPerTonne, formatDate, formatEuro, formatInteger, formatNumber,
  formatPercent, formatRate, formatSigned, formatYear,
} from '../lib/format.js'
import { HEX, statusHex } from '../lib/palette.js'
import {
  SOURCESANS3_REGULAR, SOURCESANS3_SEMIBOLD, SOURCESERIF4_SEMIBOLD,
} from './fonts/embedded.js'
import { drawBars, drawBridge, drawCoverage, drawMacc, drawPathway } from './charts.js'

const PAGE = { w: 210, h: 297 }
const M = { left: 18, right: 18, top: 20, bottom: 22 }
const CONTENT_W = PAGE.w - M.left - M.right
const SERIF = 'SourceSerif4'
const SANS = 'SourceSans3'

// The embedded fonts are subset to a fixed character set. Anything outside it
// would silently vanish, so every string is mapped onto that set first.
const REPLACE = [
  [/−/g, '-'], // minus sign
  [/→/g, 'to'], // right arrow
  [/÷/g, '/'], // division sign
  [/•/g, '-'], // bullet
  [/·/g, '-'], // middle dot, which the brand bans anyway
  [/€/g, '€'],
]

function safe(text) {
  let out = String(text ?? '')
  for (const [from, to] of REPLACE) out = out.replace(from, to)
  // Anything still outside the subset becomes a hyphen rather than disappearing.
  return out.replace(/[^ -~ÁÉÍÓÚÜÑáéíóúüñ€—–‘’“”…×≥≤°µ† ¹²³⁰⁴⁵⁶⁷⁸⁹⁻]/g, '-')
}

function registerFonts(doc) {
  doc.addFileToVFS(SOURCESERIF4_SEMIBOLD.file, SOURCESERIF4_SEMIBOLD.base64)
  doc.addFont(SOURCESERIF4_SEMIBOLD.file, SERIF, 'normal', 600)
  doc.addFileToVFS(SOURCESANS3_REGULAR.file, SOURCESANS3_REGULAR.base64)
  doc.addFont(SOURCESANS3_REGULAR.file, SANS, 'normal', 400)
  doc.addFileToVFS(SOURCESANS3_SEMIBOLD.file, SOURCESANS3_SEMIBOLD.base64)
  doc.addFont(SOURCESANS3_SEMIBOLD.file, SANS, 'normal', 600)
}

class Writer {
  constructor(doc) {
    this.doc = doc
    this.y = M.top
    this.left = M.left
    this.contentW = CONTENT_W
    this.sans = SANS
    this.serif = SERIF
  }

  heading(text, size = 15) {
    this.space(size * 0.5 + 6)
    this.doc.setFont(SERIF, 'normal', 600)
    this.doc.setFontSize(size)
    this.doc.setTextColor(HEX.granate)
    this.doc.text(safe(text), M.left, this.y)
    this.y += size * 0.42
    this.doc.setDrawColor(HEX.granate)
    this.doc.setLineWidth(0.5)
    this.doc.line(M.left, this.y, M.left + CONTENT_W, this.y)
    this.y += 6
  }

  subheading(text, size = 11) {
    this.space(10)
    this.doc.setFont(SANS, 'normal', 600)
    this.doc.setFontSize(size)
    this.doc.setTextColor(HEX.ink)
    this.doc.text(safe(text), M.left, this.y)
    this.y += 5.6
  }

  body(text, opts = {}) {
    const size = opts.size || 9
    const colour = opts.colour || HEX.ink
    const weight = opts.weight || 400
    const width = opts.width || CONTENT_W
    this.doc.setFont(SANS, 'normal', weight)
    this.doc.setFontSize(size)
    this.doc.setTextColor(colour)
    const lines = this.doc.splitTextToSize(safe(text), width)
    for (const line of lines) {
      this.space(size * 0.5)
      this.doc.text(line, opts.x ?? M.left, this.y)
      this.y += size * 0.48
    }
    this.y += opts.gap ?? 2
  }

  bullets(items, opts = {}) {
    for (const item of items) this.body(`-  ${item}`, { gap: 1, ...opts })
    this.y += 1.5
  }

  space(needed) {
    if (this.y + needed > PAGE.h - M.bottom) this.page()
  }

  page() {
    this.doc.addPage()
    this.y = M.top
  }

  rule(colour = HEX.line) {
    this.space(4)
    this.doc.setDrawColor(colour)
    this.doc.setLineWidth(0.2)
    this.doc.line(M.left, this.y, M.left + CONTENT_W, this.y)
    this.y += 4
  }

  /**
   * The hairline between two rows. jsPDF draws text from its baseline, so a
   * rule placed from the row height alone lands on the NEXT row's capitals —
   * which is how the rules came to cross the words. This centres it in the
   * white band between the previous row's descenders and those capitals.
   * `size` is in points; cap height and descender are that size in mm.
   */
  rowRule(size, leading, pad) {
    const cap = size * 0.247
    const desc = size * 0.078
    const gap = Math.max(0, (leading + pad - cap - desc) / 2)
    const y = this.y - cap - gap
    this.doc.setDrawColor(HEX.line)
    this.doc.setLineWidth(0.12)
    this.doc.line(M.left, y, M.left + CONTENT_W, y)
  }

  /** Label and value rows, used for the executive summary. */
  pairs(rows, labelWidth = 86) {
    const valueWidth = CONTENT_W - labelWidth - 4
    for (const { label, value } of rows) {
      this.doc.setFont(SANS, 'normal', 600)
      this.doc.setFontSize(8.6)
      const labelLines = this.doc.splitTextToSize(safe(label), labelWidth)
      this.doc.setFont(SANS, 'normal', 400)
      const valueLines = this.doc.splitTextToSize(safe(value ?? '-'), valueWidth)
      const height = Math.max(labelLines.length, valueLines.length) * 4.2 + 2.2
      this.space(height)
      const top = this.y
      this.doc.setFont(SANS, 'normal', 600)
      this.doc.setTextColor(HEX.sageDark)
      labelLines.forEach((l, i) => this.doc.text(l, M.left, top + i * 4.2))
      this.doc.setFont(SANS, 'normal', 400)
      this.doc.setTextColor(HEX.ink)
      valueLines.forEach((l, i) => this.doc.text(l, M.left + labelWidth + 4, top + i * 4.2))
      this.y = top + height
      this.rowRule(8.6, 4.2, 2.2)
    }
    this.y += 2
  }

  /** Data table with a sage-light header band and a granate underline. */
  table(headers, rows, widths, opts = {}) {
    const align = opts.align || headers.map(() => 'left')
    const size = opts.size || 7.6
    const rowH = opts.rowH || 5
    const drawHead = () => {
      this.space(rowH + 3)
      this.doc.setFillColor(HEX.sageLight)
      this.doc.rect(M.left, this.y - 3.7, CONTENT_W, rowH, 'F')
      this.doc.setFont(SANS, 'normal', 600)
      this.doc.setFontSize(size)
      this.doc.setTextColor(HEX.ink)
      let x = M.left
      headers.forEach((h, i) => {
        const wid = widths[i]
        this.doc.text(safe(h), align[i] === 'right' ? x + wid - 1.4 : x + 1.4, this.y,
          { align: align[i] === 'right' ? 'right' : 'left' })
        x += wid
      })
      this.doc.setDrawColor(HEX.granate)
      this.doc.setLineWidth(0.3)
      this.doc.line(M.left, this.y + 1.4, M.left + CONTENT_W, this.y + 1.4)
      this.y += rowH + 1
    }
    drawHead()
    for (const row of rows) {
      // Rows wrap, so the height depends on the tallest cell.
      this.doc.setFont(SANS, 'normal', 400)
      this.doc.setFontSize(size)
      const cells = row.map((cell, i) => this.doc.splitTextToSize(safe(cell ?? ''), widths[i] - 3))
      const lines = Math.max(...cells.map((c) => c.length), 1)
      const height = lines * (size * 0.47) + 1.6
      if (this.y + height > PAGE.h - M.bottom) { this.page(); drawHead() }
      let x = M.left
      this.doc.setTextColor(HEX.ink)
      cells.forEach((cell, i) => {
        const wid = widths[i]
        cell.forEach((line, k) => {
          this.doc.text(line, align[i] === 'right' ? x + wid - 1.4 : x + 1.4,
            this.y + k * (size * 0.47), { align: align[i] === 'right' ? 'right' : 'left' })
        })
        x += wid
      })
      this.y += height
      this.rowRule(size, size * 0.47, 1.6)
    }
    this.y += 3
  }

  /** A sage-light panel, for a verdict or a client message. */
  panel(lines, opts = {}) {
    const size = opts.size || 8.8
    this.doc.setFont(SANS, 'normal', 400)
    this.doc.setFontSize(size)
    const wrapped = lines.flatMap((l) => this.doc.splitTextToSize(safe(l), CONTENT_W - 8))
    const height = wrapped.length * (size * 0.5) + 6
    this.space(height + 2)
    this.doc.setFillColor(HEX.sageLight)
    this.doc.rect(M.left, this.y - 1, CONTENT_W, height, 'F')
    this.doc.setDrawColor(HEX.line)
    this.doc.setLineWidth(0.2)
    this.doc.rect(M.left, this.y - 1, CONTENT_W, height, 'D')
    this.doc.setTextColor(opts.colour || HEX.ink)
    wrapped.forEach((line, i) => this.doc.text(line, M.left + 4, this.y + 4 + i * (size * 0.5)))
    this.y += height + 3
  }
}

/**
 * The reasoning behind a verdict, printed under the chart it belongs to, so
 * the report says the same thing the screen does rather than leaving the
 * reader with a number and no advice.
 */
function writeDiagnosis(w, diagnosis) {
  if (!diagnosis) return
  w.space(26)
  w.body('Why this is the answer', { weight: 600, size: 8.2, gap: 0.5 })
  w.body(diagnosis.why, { size: 8.2, gap: 1.5 })
  if (diagnosis.actions?.length) {
    w.body(diagnosis.met ? 'What to watch' : 'What would close it',
      { weight: 600, size: 8.2, gap: 0.5 })
    w.bullets(diagnosis.actions.map((a) => a.text), { size: 8 })
  }
}

function scenarioLabel(model) {
  if (!model.scenarioActive) return null
  const n = model.adjustedHotspotCount
  return `Scenario: revenue growth ${formatPercent(model.state.growth * 100)}/yr, `
    + `${n} hotspot${n === 1 ? '' : 's'} adjusted`
}

function restatementLabel(model) {
  if (!model.restated) return null
  const n = model.state.methods.length
  return `Base year restated: ${n} method change${n === 1 ? '' : 's'} applied`
}

export function reportFileName() {
  const d = new Date()
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return `decarbonisation-strategy-garment-corp-${stamp}.pdf`
}

export async function buildReport(model) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  registerFonts(doc)
  const w = new Writer(doc)
  const last = model.years.length - 1
  const base = model.base
  const selected = LEVERS.filter((l) => model.state.selected.includes(l.id))
  const scenario = scenarioLabel(model)
  const restatement = restatementLabel(model)
  const num = (v) => formatNumber(v)

  // 1. Cover -----------------------------------------------------------------
  doc.setFont(SERIF, 'normal', 600)
  doc.setFontSize(20)
  doc.setTextColor(HEX.granate)
  doc.text('Andrea Carrascosa', M.left, 54)
  doc.setDrawColor(HEX.sage)
  doc.setLineWidth(0.6)
  doc.line(M.left, 60, M.left + 44, 60)

  doc.setFontSize(27)
  doc.setTextColor(HEX.granate)
  doc.text(doc.splitTextToSize(safe('Decarbonisation strategy'), CONTENT_W), M.left, 96)
  doc.setFontSize(19)
  doc.setTextColor(HEX.ink)
  doc.text(safe(`${COMPANY.name} — ${COMPANY.descriptor}`), M.left, 110)

  doc.setFont(SANS, 'normal', 400)
  doc.setFontSize(10)
  doc.setTextColor(HEX.warmGrey)
  let cy = 132
  for (const line of [
    `Base year ${COMPANY.baseYear}`,
    `Target year ${COMPANY.targetYear}`,
    `Report date ${formatDate(new Date())}`,
    'Decarbonization Studio',
  ]) {
    doc.text(safe(line), M.left, cy)
    cy += 6
  }
  if (scenario || restatement) {
    cy += 4
    doc.setFont(SANS, 'normal', 600)
    doc.setTextColor(HEX.granate)
    if (scenario) { doc.text(safe(scenario), M.left, cy); cy += 6 }
    if (restatement) { doc.text(safe(restatement), M.left, cy); cy += 6 }
  }
  doc.setFont(SANS, 'normal', 600)
  doc.setFontSize(10)
  doc.setTextColor(HEX.granate)
  doc.text(safe(FICTIONAL_BANNER), M.left, 246)
  doc.setFont(SANS, 'normal', 400)
  doc.setFontSize(8)
  doc.setTextColor(HEX.warmGrey)
  doc.text(doc.splitTextToSize(safe(STANDARDS_FOOTNOTE), CONTENT_W), M.left, 254)

  // 2. Executive summary -----------------------------------------------------
  w.page()
  w.heading('Executive summary')
  w.table(
    ['Bucket', 'Base 2024', 'Target 2032', 'Absolute cut', 'Intensity cut/yr', 'Modelled 2032', 'Gap 2032'],
    BUCKETS.map((b) => {
      const g = model.gap[b.id]
      return [
        b.name,
        num(base.buckets[b.id]),
        num(model.targets[b.id][last]),
        formatPercent((1 - model.targets[b.id][last] / base.buckets[b.id]) * 100),
        formatRate(model.intensity[b.id].requiredPerYear),
        num(g.modelled),
        g.exact ? 'Met' : g.met ? `Met, ${num(-g.value)} spare` : `+${num(g.value)}`,
      ]
    }).concat([[
      'Total',
      num(base.total),
      num(model.targets.total[last]),
      formatPercent((1 - model.targets.total[last] / base.total) * 100),
      formatRate(model.intensity.total.requiredPerYear),
      num(model.gap.total.modelled),
      model.gap.total.met ? `Met, ${num(-model.gap.total.value)} spare` : `+${num(model.gap.total.value)}`,
    ]]),
    [34, 22, 23, 21, 25, 24, 25],
    { align: ['left', 'right', 'right', 'right', 'right', 'right', 'right'] },
  )
  w.body('All emission figures are tCO2e. A positive gap is a shortfall against the target.',
    { colour: HEX.warmGrey, size: 8 })
  w.pairs([
    { label: 'Levers selected', value: `${formatInteger(selected.length)} of ${formatInteger(LEVERS.length)}` },
    { label: 'Combined abatement in 2032', value: `${num(model.totals.combinedAvoided)} tCO2e per year` },
    { label: 'Reduction against the base year', value: formatPercent(model.totals.reductionVsBase) },
    { label: 'Total yearly investment', value: formatEuro(model.totals.investment) },
    { label: 'Total yearly savings', value: formatEuro(model.totals.savings) },
    {
      label: 'Weighted average cost per tonne',
      value: model.totals.weightedCost == null
        ? '-'
        : `${formatCostPerTonne(model.totals.weightedCost)}`
          + `${model.totals.weightedCost < 0 ? ' (net saving)' : ''}`,
    },
    {
      label: `Supplier engagement coverage in ${SUPPLIER_ENGAGEMENT.targetYear}`,
      value: `${formatPercent(model.supplier.modelledFinal, 0)} modelled against a `
        + `${formatPercent(SUPPLIER_ENGAGEMENT.targetShare, 0)} target `
        + `(${model.supplier.met ? 'met' : `short by ${formatPercent(model.supplier.shortfall, 0)}`})`,
    },
    { label: 'Revenue 2024 and 2032', value: `€${num(model.revenue[0])}M to €${num(model.revenue[last])}M, growing ${formatPercent(model.state.growth * 100)} a year` },
    { label: 'Net zero', value: `${formatYear(NET_ZERO.year)} (long-term ambition, not modelled here)` },
  ])
  if (scenario) w.panel([scenario], { colour: HEX.granate })
  if (restatement) w.panel([restatement], { colour: HEX.granate })

  // 3. Baseline inventory and hotspots --------------------------------------
  w.page()
  w.heading('Baseline inventory and hotspots')
  w.body(`Base year ${COMPANY.baseYear}. Scope 2 is reported ${COMPANY.scope2Basis}. `
    + (model.restated
      ? `The base year has been restated from ${num(model.original.total)} to ${num(base.total)} tCO2e.`
      : 'No method restatement is applied, so these are the figures as reported.'),
  { colour: HEX.warmGrey, size: 8.4 })
  w.subheading('By scope and category')
  const byCategory = []
  for (const h of HOTSPOTS) {
    const row = byCategory.find((r) => r.key === h.category)
    const value = base.byHotspot[h.id].total
    const flag = base.byHotspot[h.id].flag
    if (row) { row.value += value; row.flag += flag } else {
      byCategory.push({ key: h.category, value, flag })
    }
  }
  w.table(
    ['Scope and category', 'tCO2e', 'Share of total', 'of which FLAG'],
    byCategory.map((r) => [r.key, num(r.value), formatPercent((r.value / base.total) * 100), r.flag > 0 ? num(r.flag) : '-'])
      .concat([['Total', num(base.total), '100%', num(base.flag)]]),
    [78, 32, 32, 32],
    { align: ['left', 'right', 'right', 'right'] },
  )
  w.subheading('Category 1 hotspot breakdown')
  w.table(
    ['Area', 'Hotspot', 'tCO2e', 'Share of Category 1'],
    (() => {
      const cat1 = HOTSPOTS.filter((h) => h.category === 'Scope 3 Cat 1')
      const total = cat1.reduce((a, h) => a + base.byHotspot[h.id].total, 0)
      return cat1.map((h) => [
        h.area, h.name, num(base.byHotspot[h.id].total),
        formatPercent((base.byHotspot[h.id].total / total) * 100),
      ])
    })(),
    [52, 68, 27, 27],
    { align: ['left', 'left', 'right', 'right'] },
  )
  w.subheading('Top ten hotspots')
  drawBars(doc, w, {
    format: num,
    items: [...HOTSPOTS]
      .sort((a, b) => base.byHotspot[b.id].total - base.byHotspot[a.id].total)
      .slice(0, 10)
      .map((h) => ({
        label: h.name,
        value: base.byHotspot[h.id].total,
        share: formatPercent((base.byHotspot[h.id].total / base.total) * 100),
      })),
  })

  // 4. FLAG split and no-deforestation --------------------------------------
  w.page()
  w.heading('FLAG split and no-deforestation')
  w.pairs([
    { label: 'FLAG emissions', value: `${num(base.flag)} tCO2e` },
    { label: 'FLAG share of total', value: formatPercent(base.flagShareOfTotal * 100) },
    {
      label: 'FLAG target check',
      value: base.flagRequired
        ? 'FLAG target required - FLAG is at or above 20% of the total'
        : 'FLAG target not required in this scenario - FLAG is below 20% of the total. The target is shown as voluntary.',
    },
  ])
  w.table(
    ['LSRS category', 'tCO2e', 'Share of FLAG', 'Share of total'],
    LSRS.map((l) => [
      l.name, num(base.flagByLsrs[l.id]),
      formatPercent(base.flag > 0 ? (base.flagByLsrs[l.id] / base.flag) * 100 : 0),
      formatPercent((base.flagByLsrs[l.id] / base.total) * 100),
    ]),
    [78, 32, 32, 32],
    { align: ['left', 'right', 'right', 'right'] },
  )
  w.panel([
    `${REMOVALS_2024.label}: ${formatInteger(REMOVALS_2024.value)} tCO2e.`,
    REMOVALS_2024.note,
  ])
  if (model.diagnosis.flag.requirement) {
    w.space(30)
    w.body('Why this applies', { weight: 600, size: 8.2, gap: 0.5 })
    w.body(model.diagnosis.flag.requirement.why, { size: 8.2, gap: 1.5 })
    w.body('What it obliges you to do', { weight: 600, size: 8.2, gap: 0.5 })
    w.bullets([model.diagnosis.flag.requirement.action.text], { size: 8 })
  }

  w.subheading('No-deforestation commitment')
  w.pairs([
    { label: 'Commodities in scope', value: NO_DEFORESTATION.commodities },
    { label: 'Deforestation and conversion cutoff', value: NO_DEFORESTATION.cutoff },
    { label: 'Target date', value: `${NO_DEFORESTATION.targetDate} - ${NO_DEFORESTATION.targetBasis}` },
    { label: 'Status', value: NO_DEFORESTATION.status },
    { label: 'Framework', value: NO_DEFORESTATION.framework },
  ])

  // 5. Selected levers -------------------------------------------------------
  w.page()
  w.heading('Selected levers')
  if (!selected.length) {
    w.panel(['No levers selected. The modelled pathway equals business as usual, and sections 5 to 9 '
      + 'carry no lever content.'], { colour: HEX.granate })
  } else {
    w.table(
      ['Type', 'Lever', 'Hotspots', 'Ctrl', 'Horizon', 'Cut %', 'From', 'Invest EUR/yr', 'Save EUR/yr', 'tCO2e/yr', 'EUR/t'],
      selected.map((l) => {
        const e = model.effectiveLevers[l.id]
        const r = model.levers[l.id]
        return [
          l.type, l.name, l.hotspots.map((id) => HOTSPOT_BY_ID[id].name).join(', '),
          e.control, e.horizon, formatPercent(e.reduction, 0), String(e.startYear),
          num(e.investment), num(e.savings), num(r.avoided2032),
          r.costPerTonne == null ? '-' : num(r.costPerTonne),
        ]
      }),
      [19, 38, 32, 10, 15, 11, 10, 17, 17, 16, 13],
      {
        align: ['left', 'left', 'left', 'left', 'left', 'right', 'right', 'right', 'right', 'right', 'right'],
        size: 6.8,
      },
    )
    w.body('tCO2e/yr is the standalone abatement in 2032. EUR/t is (yearly investment less yearly '
      + 'savings) divided by that abatement; a negative figure is a net saving.',
    { colour: HEX.warmGrey, size: 7.6 })
  }

  // 6. Marginal abatement cost curve ----------------------------------------
  w.page()
  w.heading('Marginal abatement cost curve')
  const maccBars = selected
    .map((l) => ({
      id: l.id, name: l.name, type: l.type,
      avoided: model.levers[l.id].avoided2032,
      cost: model.levers[l.id].costPerTonne,
      selected: true,
    }))
    .filter((b) => b.avoided > 0 && b.cost != null)
    .sort((a, b) => a.cost - b.cost)
  if (!maccBars.length) {
    w.panel(['No lever with a measurable abatement in 2032, so there is no curve to draw.'])
  } else {
    w.body('Bar width is the tCO2e avoided per year in 2032 if the lever ran on its own. Bar height '
      + 'is the cost per tonne. Bars below the zero line save money. Colour follows the lever type.',
    { colour: HEX.warmGrey, size: 8.2 })
    drawMacc(doc, w, { bars: maccBars, format: num })
    w.table(
      ['Order', 'Lever', 'Type', 'tCO2e/yr', 'EUR/t'],
      maccBars.map((b, i) => [String(i + 1), b.name, b.type, num(b.avoided), num(b.cost)]),
      [16, 86, 36, 26, 24],
      { align: ['right', 'left', 'left', 'right', 'right'], size: 7.2 },
    )
  }

  // 7. Pathway against target and gap ---------------------------------------
  w.page()
  w.heading('Pathway against target and gap')
  w.body('Business as usual is dashed and grows with revenue. The modelled pathway is the solid '
    + 'granate line. The target line is the SBTi linear absolute contraction on the base year in '
    + 'force. The band at 2032 is the gap.', { colour: HEX.warmGrey, size: 8.2 })
  for (const bucket of [...BUCKETS, { id: 'total', name: 'Total' }]) {
    w.subheading(bucket.name)
    drawPathway(doc, w, {
      years: model.years,
      bau: model.bau[bucket.id],
      modelled: model.modelled[bucket.id],
      target: model.targets[bucket.id],
      gap: model.gap[bucket.id],
      format: num,
    })
    writeDiagnosis(w, model.diagnosis[bucket.id])
  }
  w.space(60)
  w.subheading('Supplier engagement coverage')
  w.body(`${formatPercent(SUPPLIER_ENGAGEMENT.baseShare, 0)} of Category 1 emissions in `
    + `${COMPANY.baseYear} came from suppliers with validated science-based targets. `
    + `The target is ${formatPercent(SUPPLIER_ENGAGEMENT.targetShare, 0)} by `
    + `${SUPPLIER_ENGAGEMENT.targetYear}.`, { colour: HEX.warmGrey, size: 8.2 })
  drawCoverage(doc, w, {
    years: model.supplier.years,
    coverage: model.supplier.coverage,
    target: model.supplier.target,
  })
  writeDiagnosis(w, model.diagnosis.supplier)
  w.subheading('Reduction by lever type in 2032')
  const wedgeRows = Object.entries(model.wedges.total).sort((a, b) => b[1][last] - a[1][last])
  if (wedgeRows.length) {
    w.table(
      ['Lever type', 'tCO2e avoided in 2032', 'Share of the reduction'],
      wedgeRows.map(([type, series]) => [
        type, num(series[last]),
        formatPercent(model.totals.combinedAvoided > 0 ? (series[last] / model.totals.combinedAvoided) * 100 : 0),
      ]).concat([['Combined abatement', num(model.totals.combinedAvoided), '100%']]),
      [84, 45, 45],
      { align: ['left', 'right', 'right'] },
    )
  } else {
    w.panel(['No levers selected, so there is no reduction to attribute.'])
  }

  // 8. Implementation and risks ---------------------------------------------
  w.page()
  w.heading('Implementation and risks')
  if (!selected.length) {
    w.panel(['No levers selected.'])
  } else {
    const moved = selected.filter((l) => statusOf(l, model.state.statuses) !== l.implementation.status)
    if (moved.length) {
      w.panel([`${moved.length} project${moved.length === 1 ? '' : 's'} were moved on the board `
        + 'during this session. The statuses below are the ones in force when this report was '
        + 'generated, not the library defaults.'])
    }
    for (const l of selected) {
      const p = l.implementation
      const e = model.effectiveLevers[l.id]
      const r = model.levers[l.id]
      const live = statusOf(l, model.state.statuses)
      w.space(42)
      w.subheading(p.project, 10.5)
      w.body(`${l.name} - ${l.type}`, { colour: HEX.sageDark, size: 8.2, gap: 1 })
      w.body(`Status ${live}`, { colour: statusHex(live), weight: 600, size: 8.5, gap: 1 })
      w.body(`Owner ${p.owner}. Risk level ${p.risk}. Starts ${e.startYear}. `
        + `Yearly investment ${formatEuro(e.investment)}. Cost per tonne `
        + `${r.costPerTonne == null ? '-' : formatCostPerTonne(r.costPerTonne)}`
        + `${r.costPerTonne != null && r.costPerTonne < 0 ? ' (net saving)' : ''}.`,
      { size: 8.2, gap: 1.5 })
      w.body('Top risks', { weight: 600, size: 8.2, gap: 0.5 })
      w.bullets(p.risks, { size: 8 })
      w.body('Actionable advice', { weight: 600, size: 8.2, gap: 0.5 })
      w.bullets(p.advice, { size: 8 })
      w.rule()
    }
  }

  // 9. Training plan ---------------------------------------------------------
  w.page()
  w.heading('Training plan')
  const rank = Object.fromEntries(HORIZONS.map((h, i) => [h, i]))
  const modules = new Map()
  for (const l of selected) {
    for (const id of l.training || []) {
      const def = TRAINING_MODULES[id]
      if (!def) continue
      if (!modules.has(id)) modules.set(id, { ...def, levers: [], priority: model.effectiveLevers[l.id].horizon })
      const entry = modules.get(id)
      entry.levers.push(l.name)
      const h = model.effectiveLevers[l.id].horizon
      if (rank[h] < rank[entry.priority]) entry.priority = h
    }
  }
  if (!modules.size) {
    w.panel(['No levers selected, so there is no training package.'])
  } else {
    w.body(`${formatInteger(modules.size)} module${modules.size === 1 ? '' : 's'}. A module needed by `
      + 'several levers appears once, with every lever listed.', { colour: HEX.warmGrey, size: 8.2 })
    for (const audience of AUDIENCES) {
      const list = [...modules.values()]
        .filter((m) => m.audience === audience)
        .sort((a, b) => rank[a.priority] - rank[b.priority])
      if (!list.length) continue
      w.subheading(audience)
      w.table(
        ['Module', 'Learning objective', 'Format', 'Duration', 'Priority', 'Levers'],
        list.map((m) => [m.title, m.objective, m.format, m.duration, m.priority, m.levers.join('; ')]),
        [36, 48, 20, 16, 20, 34],
        { size: 7, align: ['left', 'left', 'left', 'left', 'left', 'left'] },
      )
    }
  }

  // 10. Method sensitivity and rebaselining risk -----------------------------
  w.page()
  w.heading('Method sensitivity and rebaselining risk')
  w.body('Physical changes - real reductions, organic growth or decline - do not trigger a base-year '
    + 'recalculation. Method changes, structural changes and errors can. SBTi expects a '
    + `recalculation when the cumulative change is significant (${formatPercent(SIGNIFICANCE_THRESHOLD, 0)} threshold).`,
  { colour: HEX.warmGrey, size: 8.2 })
  w.table(
    ['Id', 'Method change', 'Affected hotspots', 'Effect on base', '% of base', 'Applied', 'Recommended action'],
    METHOD_ITEMS.map((m) => {
      const s = model.significance.items[m.id]
      return [
        m.id, m.change, m.hotspots.map((id) => HOTSPOT_BY_ID[id].name).join(', '),
        `${formatSigned(s.signed)} tCO2e`, formatPercent(s.pct),
        s.applied ? 'Yes' : 'No', m.action,
      ]
    }),
    [10, 40, 32, 22, 15, 13, 42],
    { size: 6.8, align: ['left', 'left', 'left', 'right', 'right', 'left', 'left'] },
  )
  w.panel([
    `Cumulative significance of the applied items: ${formatPercent(model.significance.cumulativePct)} `
      + `of the original ${COMPANY.baseYear} base of ${num(model.original.total)} tCO2e.`,
    model.significance.above
      ? `Above the ${formatPercent(SIGNIFICANCE_THRESHOLD, 0)} threshold - base year and targets must be recalculated.`
      : `Below the ${formatPercent(SIGNIFICANCE_THRESHOLD, 0)} threshold - no recalculation required on the items applied.`,
  ], { colour: model.significance.above ? HEX.granate : HEX.ink })
  writeDiagnosis(w, model.diagnosis.significance)
  w.subheading('Method change against physical change')
  {
    const steps = []
    let running = 0
    const push = (label, value, kind) => {
      if (kind === 'total') { running = value; steps.push({ label, value, kind, from: 0, to: value }) } else {
        const from = running
        running += value
        steps.push({ label, value, kind, from, to: running })
      }
    }
    push(`Original ${COMPANY.baseYear} base`, model.bridge.original, 'total')
    for (const bar of model.bridge.methodBars) push(bar.label, bar.value, 'method')
    push(`Restated ${COMPANY.baseYear} base`, model.bridge.restated, 'total')
    if (Math.abs(model.bridge.scenarioShift) > 0.5) push('Scenario', model.bridge.scenarioShift, 'physical')
    push('BAU growth', model.bridge.bauGrowth, 'physical')
    if (model.bridge.leverReduction !== 0) push('Lever cuts', model.bridge.leverReduction, 'physical')
    push(`Modelled ${COMPANY.targetYear}`, model.bridge.modelled, 'total')
    drawBridge(doc, w, { steps, format: num })
  }
  w.body('Granate bars are method change. Sage bars are physical change. Outlined bars are total positions.',
    { colour: HEX.warmGrey, size: 7.6 })
  if (model.state.methods.length) {
    w.subheading('Client communication')
    for (const item of METHOD_ITEMS.filter((m) => model.state.methods.includes(m.id))) {
      w.body(`${item.id} - ${item.change}`, { weight: 600, size: 8.6, gap: 1 })
      w.panel([methodMessage(item, model, num)], { size: 8.2 })
    }
  }

  // 11. Assumptions and disclaimer ------------------------------------------
  w.page()
  w.heading('Assumptions and disclaimer')
  w.bullets(ASSUMPTIONS, { size: 8.8 })
  w.rule(HEX.granate)
  w.body(DISCLAIMER, { weight: 600, size: 10 })
  w.y += 3
  w.body(STANDARDS_FOOTNOTE, { colour: HEX.warmGrey, size: 8 })

  // Footer on every page -----------------------------------------------------
  const total = doc.getNumberOfPages()
  const marker = [scenario, restatement].filter(Boolean).join(' — ')
  for (let p = 1; p <= total; p += 1) {
    doc.setPage(p)
    doc.setDrawColor(HEX.line)
    doc.setLineWidth(0.2)
    doc.line(M.left, PAGE.h - 14, PAGE.w - M.right, PAGE.h - 14)
    doc.setFont(SANS, 'normal', 400)
    doc.setFontSize(7.4)
    doc.setTextColor(HEX.warmGrey)
    doc.text(safe(`Decarbonization Studio — ${COMPANY.name}`), M.left, PAGE.h - 9.8)
    doc.text(safe(FICTIONAL_BANNER), PAGE.w / 2, PAGE.h - 9.8, { align: 'center' })
    doc.text(safe(`Page ${formatInteger(p)} of ${formatInteger(total)}`), PAGE.w - M.right, PAGE.h - 9.8, { align: 'right' })
    if (marker) {
      doc.setTextColor(HEX.granate)
      doc.setFontSize(6.8)
      doc.text(safe(marker), PAGE.w / 2, PAGE.h - 6, { align: 'center' })
    }
  }

  return doc.output('blob')
}
