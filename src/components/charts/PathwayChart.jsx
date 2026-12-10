// Gap-to-target chart, spec Section 8 "Decarbonization dashboard": BAU dashed,
// modelled pathway solid granate, SBTi target line sage dark, and the 2032 gap
// shaded and labelled in tCO2e.

import Frame, { LegendItem, PAD } from './Frame.jsx'
import { linear, niceTicks, path } from './scales.js'
import { formatNumber, formatPercent } from '../../lib/format.js'

export default function PathwayChart({ years, bau, modelled, target, gap, title, height = 320 }) {
  const width = 760
  const peak = Math.max(...bau, ...modelled, ...target)
  const { max, ticks } = niceTicks(peak)
  const plot = { x: PAD.left, y: PAD.top, w: width - PAD.left - PAD.right, h: height - PAD.top - PAD.bottom }
  const x = linear([years[0], years[years.length - 1]], [plot.x, plot.x + plot.w])
  const y = linear([0, max], [plot.y + plot.h, plot.y])

  const pts = (series) => years.map((yr, i) => [x(yr), y(series[i])])
  const last = years.length - 1
  const gapTop = Math.min(y(modelled[last]), y(target[last]))
  const gapBottom = Math.max(y(modelled[last]), y(target[last]))
  const shortfall = gap.value > 0

  return (
    <Frame
      width={width} height={height} title={title}
      yTicks={ticks.map((t) => ({ value: t, y: y(t) }))}
      xTicks={years.map((yr) => ({ value: yr, x: x(yr) }))}
      yFormat={(v) => formatNumber(v)}
      yLabel="tCO2e"
      legend={(
        <>
          <LegendItem colour="var(--text-meta)" dash="5 4">Business as usual</LegendItem>
          <LegendItem colour="var(--action)">Modelled with selected levers</LegendItem>
          <LegendItem colour="var(--text-muted)" dash="2 3">SBTi target</LegendItem>
          <LegendItem colour={shortfall ? 'var(--action)' : 'var(--accent)'} shape="rect">
            {shortfall ? 'Shortfall in 2032' : 'Headroom in 2032'}
          </LegendItem>
        </>
      )}
    >
      {() => (
        <>
          {/* 2032 gap band */}
          {Math.abs(gapBottom - gapTop) > 0.6 ? (
            <rect
              x={x(years[last]) - 26} y={gapTop} width={26}
              height={Math.max(1, gapBottom - gapTop)}
              fill={shortfall ? 'var(--action)' : 'var(--accent)'} fillOpacity="0.18"
              stroke={shortfall ? 'var(--action)' : 'var(--accent)'} strokeWidth="0.75"
            />
          ) : null}
          <path d={path(pts(bau))} fill="none" stroke="var(--text-meta)" strokeWidth="1.75" strokeDasharray="5 4" />
          <path d={path(pts(target))} fill="none" stroke="var(--text-muted)" strokeWidth="1.75" strokeDasharray="2 3" />
          <path d={path(pts(modelled))} fill="none" stroke="var(--action)" strokeWidth="2.5" />
          {years.map((yr, i) => (
            <circle key={yr} cx={x(yr)} cy={y(modelled[i])} r="2.4" fill="var(--action)" />
          ))}
          {/* Every mark carries a text label (brand rule). */}
          <text x={x(years[last])} y={y(bau[last]) - 7} textAnchor="end" fontSize="11" fill="var(--text-meta)">
            {`BAU ${formatNumber(bau[last])}`}
          </text>
          {/* The band sits between the two lines, so the target label goes on the
              far side of its line from the band and the gap label beyond the band. */}
          <text
            x={x(years[last])} y={shortfall ? y(target[last]) + 14 : y(target[last]) - 7}
            textAnchor="end" fontSize="11" fill="var(--text-muted)"
          >
            {`Target ${formatNumber(target[last])}`}
          </text>
          {(() => {
            // The band can be only a few pixels tall, so the label carries a
            // plate in the page colour and never has to compete with a line.
            const text = gap.exact
              ? 'Target met'
              : shortfall
                ? `Shortfall ${formatNumber(gap.value)} tCO2e (${formatPercent(gap.pctOfTarget)} of target)`
                : `Target met with ${formatNumber(-gap.value)} tCO2e headroom`
            const ty = shortfall ? gapTop - 9 : gapBottom + 19
            const tw = text.length * 5.75 + 8
            const tx = x(years[last])
            return (
              <>
                <rect
                  x={tx - tw} y={ty - 10} width={tw} height={14}
                  fill="var(--surface)" rx="2"
                />
                <text
                  x={tx - 4} y={ty} textAnchor="end" fontSize="11.5" fontWeight="600"
                  fill={shortfall ? 'var(--action)' : 'var(--text-muted)'}
                >
                  {text}
                </text>
              </>
            )
          })()}
        </>
      )}
    </Frame>
  )
}
