// Vector chart drawing for the PDF. Same encoding as the screen, redrawn in
// millimetres so the report stays sharp at any zoom (no rasterised images).

import { HEX, typeHex } from '../lib/palette.js'
import { niceTicks, signedTicks } from '../components/charts/scales.js'

/** Pathway chart: BAU dashed, modelled solid granate, target sage dark. */
export function drawPathway(doc, w, { years, bau, modelled, target, gap, format }) {
  const height = 52
  const left = w.left + 17
  const width = w.contentW - 17
  w.space(height + 14)
  const top = w.y
  const bottom = top + height
  const peak = Math.max(...bau, ...modelled, ...target)
  const { max, ticks } = niceTicks(peak, 4)
  const x = (i) => left + (i / (years.length - 1)) * width
  const y = (v) => bottom - (v / max) * height

  doc.setLineWidth(0.15)
  doc.setFont(w.sans, 'normal', 400)
  doc.setFontSize(6.4)
  for (const t of ticks) {
    doc.setDrawColor(HEX.line)
    doc.line(left, y(t), left + width, y(t))
    doc.setTextColor(HEX.warmGrey)
    doc.text(format(t), left - 1.5, y(t) + 1, { align: 'right' })
  }
  years.forEach((yr, i) => {
    if (i % 2 === 0 || i === years.length - 1) {
      doc.setTextColor(HEX.warmGrey)
      doc.text(String(yr), x(i), bottom + 4, { align: 'center' })
    }
  })

  const line = (series, colour, widthMm, dash) => {
    doc.setDrawColor(colour)
    doc.setLineWidth(widthMm)
    if (dash) doc.setLineDashPattern(dash, 0)
    for (let i = 1; i < series.length; i += 1) {
      doc.line(x(i - 1), y(series[i - 1]), x(i), y(series[i]))
    }
    if (dash) doc.setLineDashPattern([], 0)
  }

  // The 2032 gap band.
  const gTop = Math.min(y(modelled[years.length - 1]), y(target[years.length - 1]))
  const gBottom = Math.max(y(modelled[years.length - 1]), y(target[years.length - 1]))
  if (gBottom - gTop > 0.3) {
    doc.setFillColor(gap.met ? HEX.sageLight : HEX.sageLight)
    doc.rect(x(years.length - 1) - 5, gTop, 5, gBottom - gTop, 'F')
    doc.setDrawColor(gap.met ? HEX.sageDark : HEX.granate)
    doc.setLineWidth(0.2)
    doc.rect(x(years.length - 1) - 5, gTop, 5, gBottom - gTop, 'D')
  }

  line(bau, HEX.warmGrey, 0.4, [1.4, 1.1])
  line(target, HEX.sageDark, 0.4, [0.7, 0.8])
  line(modelled, HEX.granate, 0.6)

  doc.setFontSize(6.4)
  doc.setTextColor(HEX.warmGrey)
  doc.text(`BAU ${format(bau[years.length - 1])}`, left + width, y(bau[years.length - 1]) - 1.6, { align: 'right' })
  doc.setTextColor(HEX.sageDark)
  doc.text(`Target ${format(target[years.length - 1])}`, left + width, y(target[years.length - 1]) + 3.4, { align: 'right' })
  doc.setFont(w.sans, 'normal', 600)
  doc.setTextColor(gap.met ? HEX.sageDark : HEX.granate)
  const label = gap.exact
    ? 'Target met'
    : gap.met
      ? `Target met, headroom ${format(-gap.value)} tCO2e`
      : `Shortfall ${format(gap.value)} tCO2e`
  doc.text(label, left + width, bottom + 9, { align: 'right' })

  doc.setFont(w.sans, 'normal', 400)
  doc.setFontSize(6.2)
  doc.setTextColor(HEX.warmGrey)
  doc.text('tCO2e', w.left, top - 1.5)
  w.y = bottom + 12
}

/** Supplier engagement coverage against its target line. */
export function drawCoverage(doc, w, { years, coverage, target }) {
  const height = 36
  const left = w.left + 14
  const width = w.contentW - 14
  w.space(height + 14)
  const top = w.y
  const bottom = top + height
  const x = (i) => left + (i / (years.length - 1)) * width
  const y = (v) => bottom - (v / 100) * height

  doc.setFont(w.sans, 'normal', 400)
  doc.setFontSize(6.4)
  for (const t of [0, 25, 50, 70, 100]) {
    doc.setDrawColor(t === 70 ? HEX.sageDark : HEX.line)
    doc.setLineWidth(t === 70 ? 0.25 : 0.15)
    doc.line(left, y(t), left + width, y(t))
    doc.setTextColor(HEX.warmGrey)
    doc.text(`${t}%`, left - 1.5, y(t) + 1, { align: 'right' })
  }
  years.forEach((yr, i) => {
    if (i % 2 === 0 || i === years.length - 1) {
      doc.setTextColor(HEX.warmGrey)
      doc.text(String(yr), x(i), bottom + 4, { align: 'center' })
    }
  })
  doc.setDrawColor(HEX.sageDark)
  doc.setLineWidth(0.35)
  doc.setLineDashPattern([0.7, 0.8], 0)
  for (let i = 1; i < years.length; i += 1) doc.line(x(i - 1), y(target[i - 1]), x(i), y(target[i]))
  doc.setLineDashPattern([], 0)
  doc.setDrawColor(HEX.granate)
  doc.setLineWidth(0.6)
  for (let i = 1; i < years.length; i += 1) doc.line(x(i - 1), y(coverage[i - 1]), x(i), y(coverage[i]))

  doc.setFont(w.sans, 'normal', 600)
  doc.setFontSize(6.6)
  doc.setTextColor(HEX.granate)
  doc.text(`Modelled ${Math.round(coverage[coverage.length - 1])}%`, left + width, y(coverage[coverage.length - 1]) - 1.8, { align: 'right' })
  doc.setTextColor(HEX.sageDark)
  doc.text('Target 70% by 2031', left + width, y(70) + 3.6, { align: 'right' })
  w.y = bottom + 10
}

/** Marginal abatement cost curve, same encoding as the screen. */
export function drawMacc(doc, w, { bars, format }) {
  if (!bars.length) return
  const height = 64
  const left = w.left + 16
  const width = w.contentW - 16
  w.space(height + 16)
  const top = w.y
  const totalWidth = bars.reduce((a, b) => a + b.avoided, 0)
  const costs = bars.map((b) => b.cost)
  const { min, max, ticks } = signedTicks(Math.min(0, ...costs), Math.max(0, ...costs), 4)
  const y = (v) => top + ((max - v) / (max - min)) * height
  const zero = y(0)

  doc.setFont(w.sans, 'normal', 400)
  doc.setFontSize(6.4)
  for (const t of ticks) {
    doc.setDrawColor(HEX.line)
    doc.setLineWidth(0.15)
    doc.line(left, y(t), left + width, y(t))
    doc.setTextColor(HEX.warmGrey)
    doc.text(format(t), left - 1.5, y(t) + 1, { align: 'right' })
  }

  let cursor = 0
  for (const b of bars) {
    const x0 = left + (cursor / totalWidth) * width
    cursor += b.avoided
    const x1 = left + (cursor / totalWidth) * width
    const barTop = b.cost >= 0 ? y(b.cost) : zero
    const h = Math.max(0.3, Math.abs(y(b.cost) - zero))
    doc.setFillColor(b.selected ? typeHex(b.type) : HEX.noData)
    doc.rect(x0, barTop, Math.max(0.4, x1 - x0), h, 'F')
    doc.setDrawColor(HEX.white)
    doc.setLineWidth(0.1)
    doc.rect(x0, barTop, Math.max(0.4, x1 - x0), h, 'D')
  }
  doc.setDrawColor(HEX.ink)
  doc.setLineWidth(0.3)
  doc.line(left, zero, left + width, zero)
  doc.setFontSize(6.2)
  doc.setTextColor(HEX.warmGrey)
  doc.text('EUR per tCO2e', w.left, top - 1.5)
  doc.text(
    `Cumulative abatement in 2032: ${format(totalWidth)} tCO2e per year`,
    left + width, top + height + 4, { align: 'right' },
  )
  doc.text(
    'The heavy line is EUR 0 per tCO2e: a bar below it saves money, a bar above it costs money.',
    w.left, top + height + 4,
  )
  w.y = top + height + 8
}

/** Horizontal bars with a text label on each, for the top hotspots. */
export function drawBars(doc, w, { items, format }) {
  const labelW = 62
  const barW = w.contentW - labelW - 40
  const peak = items.reduce((m, i) => Math.max(m, i.value || 0), 0)
  for (const item of items) {
    w.space(6.4)
    doc.setFont(w.sans, 'normal', 400)
    doc.setFontSize(7.4)
    doc.setTextColor(HEX.ink)
    const name = doc.splitTextToSize(item.label, labelW - 2)[0] || ''
    doc.text(name, w.left, w.y + 2.4)
    const x = w.left + labelW
    doc.setFillColor(HEX.sageLight)
    doc.rect(x, w.y, barW, 3.2, 'F')
    if (peak > 0 && item.value > 0) {
      doc.setFillColor(item.fill || HEX.granate)
      doc.rect(x, w.y, Math.max(0.5, (item.value / peak) * barW), 3.2, 'F')
    }
    doc.setTextColor(HEX.warmGrey)
    doc.setFontSize(7)
    doc.text(
      `${format(item.value)}   ${item.share}`,
      w.left + w.contentW, w.y + 2.6, { align: 'right' },
    )
    w.y += 6.4
  }
  w.y += 2
}

/** Bridge chart: method bars in granate, physical bars in sage. */
export function drawBridge(doc, w, { steps, format }) {
  const height = 46
  const left = w.left + 16
  const width = w.contentW - 16
  w.space(height + 20)
  const top = w.y
  const bottom = top + height
  const peak = Math.max(...steps.map((s) => Math.max(s.from, s.to)))
  const { max, ticks } = niceTicks(peak, 4)
  const y = (v) => bottom - (v / max) * height
  const step = width / steps.length
  const barW = Math.min(14, step * 0.6)

  doc.setFont(w.sans, 'normal', 400)
  doc.setFontSize(6.4)
  for (const t of ticks) {
    doc.setDrawColor(HEX.line)
    doc.setLineWidth(0.15)
    doc.line(left, y(t), left + width, y(t))
    doc.setTextColor(HEX.warmGrey)
    doc.text(format(t), left - 1.5, y(t) + 1, { align: 'right' })
  }
  steps.forEach((s, i) => {
    const cx = left + i * step + step / 2
    const barTop = Math.min(y(s.from), y(s.to))
    const h = Math.max(0.35, Math.abs(y(s.to) - y(s.from)))
    doc.setFillColor(s.kind === 'method' ? HEX.granate : s.kind === 'physical' ? HEX.sage : HEX.sageLight)
    doc.rect(cx - barW / 2, barTop, barW, h, 'F')
    if (s.kind === 'total') {
      doc.setDrawColor(HEX.sageDark)
      doc.setLineWidth(0.2)
      doc.rect(cx - barW / 2, barTop, barW, h, 'D')
    }
    doc.setFont(w.sans, 'normal', 600)
    doc.setFontSize(6.2)
    doc.setTextColor(HEX.ink)
    doc.text(s.kind === 'total' ? format(s.value) : `${s.value > 0 ? '+' : s.value < 0 ? '-' : ''}${format(Math.abs(s.value))}`,
      cx, barTop - 1.2, { align: 'center' })
    doc.setFont(w.sans, 'normal', 400)
    doc.setFontSize(5.8)
    doc.setTextColor(HEX.warmGrey)
    const lines = doc.splitTextToSize(s.label, step - 1)
    lines.slice(0, 3).forEach((line, k) => doc.text(line, cx, bottom + 3.6 + k * 2.8, { align: 'center' }))
  })
  doc.setDrawColor(HEX.ink)
  doc.setLineWidth(0.25)
  doc.line(left, y(0), left + width, y(0))
  w.y = bottom + 15
}
