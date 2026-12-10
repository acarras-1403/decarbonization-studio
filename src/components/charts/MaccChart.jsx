// Marginal abatement cost curve, spec Section 8 "Prioritisation": one bar per
// lever, width = tCO2e avoided per year in 2032 (standalone), height = cost
// per tonne, ordered lowest to highest cost, bars below zero are net savings.

import { useState } from 'react'
import { linear, signedTicks } from './scales.js'
import { formatCostPerTonne, formatNumber } from '../../lib/format.js'
import { typeFill, typePattern } from '../../lib/palette.js'
import { LegendItem } from './Frame.jsx'

const PAD = { top: 22, right: 18, bottom: 54, left: 72 }

export default function MaccChart({ bars, height = 340, onPick }) {
  const [active, setActive] = useState(null)
  const width = 760
  const plot = { x: PAD.left, y: PAD.top, w: width - PAD.left - PAD.right, h: height - PAD.top - PAD.bottom }
  const usable = bars.filter((b) => b.avoided > 0 && b.cost != null)

  if (!usable.length) {
    return (
      <p className="rounded-brand border border-line bg-surface-alt px-4 py-6 text-text-meta">
        No lever with a measurable abatement in 2032. Select levers to build the curve.
      </p>
    )
  }

  const totalWidth = usable.reduce((a, b) => a + b.avoided, 0)
  const costs = usable.map((b) => b.cost)
  const { min, max, ticks } = signedTicks(Math.min(0, ...costs), Math.max(0, ...costs))
  const x = linear([0, totalWidth], [plot.x, plot.x + plot.w])
  const y = linear([min, max], [plot.y + plot.h, plot.y])
  const zero = y(0)

  let cursor = 0
  const laid = usable.map((b) => {
    const x0 = x(cursor)
    cursor += b.avoided
    const x1 = x(cursor)
    return { ...b, x0, x1, w: Math.max(0.8, x1 - x0) }
  })
  const shown = active ? laid.find((b) => b.id === active) : null
  const types = [...new Set(laid.filter((b) => b.selected).map((b) => b.type))]

  return (
    <figure>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img">
        <defs>
          {types.filter(typePattern).map((type) => (
            <pattern
              key={type} id={`macc-${type.replace(/\W/g, '')}`}
              width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"
            >
              <rect width="6" height="6" fill={typeFill(type)} />
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--surface)" strokeWidth="1.6" />
            </pattern>
          ))}
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={plot.x} x2={plot.x + plot.w} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="0.75" />
            <text x={plot.x - 7} y={y(t) + 3.5} textAnchor="end" fontSize="11" fill="var(--text-meta)">
              {formatNumber(t)}
            </text>
          </g>
        ))}
        {laid.map((b) => {
          const top = b.cost >= 0 ? y(b.cost) : zero
          const h = Math.max(1, Math.abs(y(b.cost) - zero))
          const fill = b.selected
            ? (typePattern(b.type) ? `url(#macc-${b.type.replace(/\W/g, '')})` : typeFill(b.type))
            : 'var(--nodata)'
          return (
            <rect
              key={b.id} x={b.x0} y={top} width={b.w} height={h}
              fill={fill} stroke="var(--surface)" strokeWidth="0.6"
              opacity={b.selected ? 1 : 0.55}
              className="cursor-pointer"
              onMouseEnter={() => setActive(b.id)}
              onMouseLeave={() => setActive(null)}
              onClick={() => onPick?.(b)}
            >
              <title>{`${b.name} — ${formatCostPerTonne(b.cost)}, ${formatNumber(b.avoided)} tCO2e/yr`}</title>
            </rect>
          )
        })}
        <line x1={plot.x} x2={plot.x + plot.w} y1={zero} y2={zero} stroke="var(--ink)" strokeWidth="1.2" />
        <text x={plot.x + plot.w} y={zero - 5} textAnchor="end" fontSize="10.5" fill="var(--text-meta)">
          €0 per tCO2e — below this line the lever saves money
        </text>
        <line x1={plot.x} x2={plot.x} y1={plot.y} y2={plot.y + plot.h} stroke="var(--line)" />
        <text x={14} y={plot.y + plot.h / 2} fontSize="11" fill="var(--text-meta)" textAnchor="middle" transform={`rotate(-90 14 ${plot.y + plot.h / 2})`}>
          € per tCO2e
        </text>
        <text x={plot.x + plot.w / 2} y={plot.y + plot.h + 20} textAnchor="middle" fontSize="11" fill="var(--text-meta)">
          {`Cumulative abatement in 2032, tCO2e per year — ${formatNumber(totalWidth)} tCO2e across the curve`}
        </text>
        {shown ? (
          <text
            x={Math.min(plot.x + plot.w, Math.max(plot.x, (shown.x0 + shown.x1) / 2))}
            y={plot.y - 7} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--action)"
          >
            {`${shown.name} — ${formatCostPerTonne(shown.cost)}, ${formatNumber(shown.avoided)} tCO2e/yr`}
          </text>
        ) : (
          <text x={plot.x} y={plot.y - 7} fontSize="11" fill="var(--text-meta)">
            Hover or tap a bar for the lever behind it
          </text>
        )}
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
        {types.map((type) => (
          <LegendItem key={type} colour={typeFill(type)} shape="rect" pattern={typePattern(type)}>{type}</LegendItem>
        ))}
        {laid.some((b) => !b.selected) ? (
          <LegendItem colour="var(--nodata)" shape="rect">Not selected</LegendItem>
        ) : null}
      </div>
    </figure>
  )
}
