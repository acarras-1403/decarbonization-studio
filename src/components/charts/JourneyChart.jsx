// "Journey to 2032", spec Section 8 Overview: revenue bars in € million on the
// left axis, the three absolute target lines in tCO2e on the right axis.

import Frame, { LegendItem } from './Frame.jsx'
import { band, linear, niceTicks, path } from './scales.js'
import { formatNumber } from '../../lib/format.js'

const PAD = { top: 18, right: 66, bottom: 34, left: 56 }

export default function JourneyChart({ years, revenue, series, height = 320 }) {
  const width = 760
  const plot = { x: PAD.left, y: PAD.top, w: width - PAD.left - PAD.right, h: height - PAD.top - PAD.bottom }
  const rev = niceTicks(Math.max(...revenue))
  const emissionPeak = Math.max(...series.flatMap((s) => s.values))
  const em = niceTicks(emissionPeak)

  const xb = band(years.length, [plot.x, plot.x + plot.w], 0.32)
  const yRev = linear([0, rev.max], [plot.y + plot.h, plot.y])
  const yEm = linear([0, em.max], [plot.y + plot.h, plot.y])
  const centre = (i) => xb(i) + xb.width / 2

  return (
    <Frame
      width={width} height={height} pad={PAD}
      yTicks={rev.ticks.map((t) => ({ value: t, y: yRev(t) }))}
      xTicks={years.map((yr, i) => ({ value: yr, x: centre(i) }))}
      yFormat={(v) => formatNumber(v)}
      yLabel="Revenue, € million"
      legend={(
        <>
          <LegendItem colour="var(--surface-alt)" shape="rect">Revenue, € million</LegendItem>
          {series.map((s) => (
            <LegendItem key={s.id} colour={s.colour} dash={s.dash}>{`${s.name} target, tCO2e`}</LegendItem>
          ))}
        </>
      )}
    >
      {() => (
        <>
          {years.map((yr, i) => (
            <g key={yr}>
              <rect
                x={xb(i)} y={yRev(revenue[i])} width={xb.width}
                height={Math.max(0.5, plot.y + plot.h - yRev(revenue[i]))}
                fill="var(--surface-alt)" stroke="var(--accent)" strokeWidth="0.75"
              />
              <text
                x={centre(i)} y={yRev(revenue[i]) - 4} textAnchor="middle"
                fontSize="10" fill="var(--text-meta)"
              >
                {formatNumber(revenue[i])}
              </text>
            </g>
          ))}
          {series.map((s) => (
            <g key={s.id}>
              <path
                d={path(years.map((_, i) => [centre(i), yEm(s.values[i])]))}
                fill="none" stroke={s.colour} strokeWidth="2" strokeDasharray={s.dash || undefined}
              />
              <text
                x={plot.x + plot.w + 5} y={yEm(s.values[years.length - 1]) + 3.5}
                fontSize="10.5" fill={s.colour} fontWeight="600"
              >
                {formatNumber(s.values[years.length - 1])}
              </text>
            </g>
          ))}
          <text
            x={width - 10} y={plot.y + plot.h / 2} fontSize="11" fill="var(--text-meta)"
            textAnchor="middle" transform={`rotate(90 ${width - 10} ${plot.y + plot.h / 2})`}
          >
            Target emissions, tCO2e
          </text>
        </>
      )}
    </Frame>
  )
}
