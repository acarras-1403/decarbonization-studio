// Bridge chart, spec Section 8 "Method sensitivity": original 2024 base, one
// bar per applied method item, restated base, then physical change (BAU growth
// and lever reductions) to the modelled 2032. Method bars and physical bars
// carry different fills, because telling the two apart is the whole point.

import { linear, niceTicks } from './scales.js'
import { formatNumber, formatSigned } from '../../lib/format.js'
import { LegendItem } from './Frame.jsx'

const PAD = { top: 26, right: 18, bottom: 64, left: 66 }
const METHOD_FILL = 'var(--action)'
const PHYSICAL_FILL = 'var(--accent)'
const TOTAL_FILL = 'var(--surface-alt)'

export default function BridgeChart({ bridge, height = 340 }) {
  const width = 760
  const steps = []
  steps.push({ label: 'Original 2024 base', value: bridge.original, kind: 'total' })
  for (const bar of bridge.methodBars) {
    steps.push({ label: bar.label, value: bar.value, kind: 'method' })
  }
  steps.push({ label: 'Restated 2024 base', value: bridge.restated, kind: 'total' })
  if (Math.abs(bridge.scenarioShift) > 0.5) {
    steps.push({ label: 'Scenario', value: bridge.scenarioShift, kind: 'physical' })
  }
  steps.push({ label: 'BAU growth to 2032', value: bridge.bauGrowth, kind: 'physical' })
  if (bridge.leverReduction !== 0) {
    steps.push({ label: 'Lever reductions', value: bridge.leverReduction, kind: 'physical' })
  }
  steps.push({ label: 'Modelled 2032', value: bridge.modelled, kind: 'total' })

  // Running total for the floating bars.
  let running = 0
  const laid = steps.map((s) => {
    if (s.kind === 'total') {
      running = s.value
      return { ...s, from: 0, to: s.value }
    }
    const from = running
    running += s.value
    return { ...s, from, to: running }
  })

  const peak = Math.max(...laid.map((s) => Math.max(s.from, s.to)))
  const { max, ticks } = niceTicks(peak)
  const plot = { x: PAD.left, y: PAD.top, w: width - PAD.left - PAD.right, h: height - PAD.top - PAD.bottom }
  const y = linear([0, max], [plot.y + plot.h, plot.y])
  const step = plot.w / laid.length
  const barW = Math.min(52, step * 0.62)

  return (
    <figure>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={plot.x} x2={plot.x + plot.w} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="0.75" />
            <text x={plot.x - 7} y={y(t) + 3.5} textAnchor="end" fontSize="11" fill="var(--text-meta)">
              {formatNumber(t)}
            </text>
          </g>
        ))}
        {laid.map((s, i) => {
          const cx = plot.x + i * step + step / 2
          const top = Math.min(y(s.from), y(s.to))
          const h = Math.max(1.2, Math.abs(y(s.to) - y(s.from)))
          const fill = s.kind === 'method' ? METHOD_FILL : s.kind === 'physical' ? PHYSICAL_FILL : TOTAL_FILL
          return (
            <g key={`${s.label}-${i}`}>
              <rect
                x={cx - barW / 2} y={top} width={barW} height={h}
                fill={fill} stroke={s.kind === 'total' ? 'var(--text-muted)' : 'none'} strokeWidth="0.9"
              />
              <text x={cx} y={top - 5} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--text-main)">
                {s.kind === 'total' ? formatNumber(s.value) : formatSigned(s.value)}
              </text>
              {i < laid.length - 1 ? (
                <line
                  x1={cx + barW / 2} x2={cx + step - barW / 2}
                  y1={y(s.to)} y2={y(s.to)} stroke="var(--line)" strokeWidth="0.8" strokeDasharray="2 2"
                />
              ) : null}
              {s.label.split(' ').reduce((lines, word) => {
                const i2 = lines.length - 1
                if (lines[i2] && (lines[i2] + ' ' + word).length <= 12) lines[i2] += ` ${word}`
                else lines.push(word)
                return lines
              }, []).map((line, k) => (
                <text
                  key={line + k} x={cx} y={plot.y + plot.h + 16 + k * 11} textAnchor="middle"
                  fontSize="10" fill="var(--text-meta)"
                >
                  {line}
                </text>
              ))}
            </g>
          )
        })}
        <line x1={plot.x} x2={plot.x + plot.w} y1={y(0)} y2={y(0)} stroke="var(--ink)" strokeWidth="1" />
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
        <LegendItem colour={METHOD_FILL} shape="rect">Method change — how it is measured</LegendItem>
        <LegendItem colour={PHYSICAL_FILL} shape="rect">Physical change — what the company does</LegendItem>
        <LegendItem colour={TOTAL_FILL} shape="rect">Total position</LegendItem>
      </div>
    </figure>
  )
}
