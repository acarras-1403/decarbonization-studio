// Supplier engagement coverage, spec Section 8: modelled coverage against the
// linear target line to 70% in 2031.

import Frame, { LegendItem, PAD } from './Frame.jsx'
import { linear, path } from './scales.js'
import { formatPercent } from '../../lib/format.js'

export default function CoverageChart({ years, coverage, target, height = 260, title }) {
  const width = 760
  const plot = { x: PAD.left, y: PAD.top, w: width - PAD.left - PAD.right, h: height - PAD.top - PAD.bottom }
  const x = linear([years[0], years[years.length - 1]], [plot.x, plot.x + plot.w])
  const y = linear([0, 100], [plot.y + plot.h, plot.y])
  const ticks = [0, 25, 50, 70, 100]
  const last = years.length - 1
  const met = coverage[last] >= target[last]

  return (
    <Frame
      width={width} height={height} title={title}
      yTicks={ticks.map((t) => ({ value: t, y: y(t) }))}
      xTicks={years.map((yr) => ({ value: yr, x: x(yr) }))}
      yFormat={(v) => `${v}%`}
      yLabel="Coverage of Category 1"
      legend={(
        <>
          <LegendItem colour="var(--action)">Modelled coverage from selected levers</LegendItem>
          <LegendItem colour="var(--text-muted)" dash="2 3">Target path to 70% by 2031</LegendItem>
        </>
      )}
    >
      {() => (
        <>
          <path d={path(years.map((yr, i) => [x(yr), y(target[i])]))} fill="none" stroke="var(--text-muted)" strokeWidth="1.75" strokeDasharray="2 3" />
          <path d={path(years.map((yr, i) => [x(yr), y(coverage[i])]))} fill="none" stroke="var(--action)" strokeWidth="2.5" />
          {years.map((yr, i) => (
            <circle key={yr} cx={x(yr)} cy={y(coverage[i])} r="2.4" fill="var(--action)" />
          ))}
          {/* Modelled and target meet near 70% in 2031, so they are labelled on
              opposite sides of their lines. */}
          <text
            x={x(years[last])} y={met ? y(target[last]) + 15 : y(target[last]) - 8}
            textAnchor="end" fontSize="11" fill="var(--text-muted)"
          >
            {`Target ${formatPercent(target[last], 0)}`}
          </text>
          <text
            x={x(years[last])} y={met ? y(coverage[last]) - 8 : y(coverage[last]) + 16} textAnchor="end"
            fontSize="11.5" fontWeight="600" fill="var(--action)"
          >
            {`Modelled ${formatPercent(coverage[last], 0)}`}
          </text>
        </>
      )}
    </Frame>
  )
}
