// Wedge view, spec Section 8: stacked areas of reduction by lever type sitting
// under the BAU line, so it is visible which types close the gap.

import Frame, { LegendItem, PAD } from './Frame.jsx'
import { area, linear, niceTicks, path } from './scales.js'
import { formatNumber } from '../../lib/format.js'
import { typeFill, typePattern } from '../../lib/palette.js'

export default function WedgeChart({
  years, bau, modelled, target, wedges, onSelectType, height = 320,
}) {
  const width = 760
  const types = Object.keys(wedges)
  const peak = Math.max(...bau, ...target)
  const { max, ticks } = niceTicks(peak)
  const plot = { x: PAD.left, y: PAD.top, w: width - PAD.left - PAD.right, h: height - PAD.top - PAD.bottom }
  const x = linear([years[0], years[years.length - 1]], [plot.x, plot.x + plot.w])
  const y = linear([0, max], [plot.y + plot.h, plot.y])

  // Stack the wedges downwards from BAU, so the bottom edge is the modelled
  // pathway and each band is one lever type's contribution.
  let cumulative = years.map(() => 0)
  const bands = types.map((type) => {
    const top = years.map((yr, i) => [x(yr), y(bau[i] - cumulative[i])])
    cumulative = cumulative.map((c, i) => c + (wedges[type][i] || 0))
    const bottom = years.map((yr, i) => [x(yr), y(bau[i] - cumulative[i])])
    const total2032 = wedges[type][years.length - 1] || 0
    return { type, top, bottom, total2032 }
  })

  return (
    <Frame
      width={width} height={height}
      yTicks={ticks.map((t) => ({ value: t, y: y(t) }))}
      xTicks={years.map((yr) => ({ value: yr, x: x(yr) }))}
      yFormat={(v) => formatNumber(v)}
      yLabel="tCO2e"
      legend={(
        <>
          {bands.map(({ type, total2032 }) => (
            <LegendItem key={type} colour={typeFill(type)} shape="rect" pattern={typePattern(type)}>
              {`${type} ${formatNumber(total2032)} tCO2e`}
            </LegendItem>
          ))}
          <LegendItem colour="var(--text-muted)" dash="2 3">SBTi target</LegendItem>
        </>
      )}
    >
      {() => (
        <>
          <defs>
            {bands.filter((b) => typePattern(b.type)).map(({ type }) => (
              <pattern
                key={type} id={`wedge-${type.replace(/\W/g, '')}`}
                width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"
              >
                <rect width="6" height="6" fill={typeFill(type)} />
                <line x1="0" y1="0" x2="0" y2="6" stroke="var(--surface)" strokeWidth="1.6" />
              </pattern>
            ))}
          </defs>
          {bands.map(({ type, top, bottom }) => (
            <path
              key={type}
              d={area(top, bottom)}
              fill={typePattern(type) ? `url(#wedge-${type.replace(/\W/g, '')})` : typeFill(type)}
              stroke="var(--surface)" strokeWidth="0.6"
              className={onSelectType ? 'cursor-pointer' : undefined}
              onClick={onSelectType ? () => onSelectType(type) : undefined}
            >
              <title>{type}</title>
            </path>
          ))}
          <path d={path(years.map((yr, i) => [x(yr), y(bau[i])]))} fill="none" stroke="var(--text-meta)" strokeWidth="1.75" strokeDasharray="5 4" />
          <path d={path(years.map((yr, i) => [x(yr), y(target[i])]))} fill="none" stroke="var(--text-muted)" strokeWidth="1.75" strokeDasharray="2 3" />
          <path d={path(years.map((yr, i) => [x(yr), y(modelled[i])]))} fill="none" stroke="var(--action)" strokeWidth="2.5" />
          <text x={x(years[years.length - 1])} y={y(bau[years.length - 1]) - 7} textAnchor="end" fontSize="11" fill="var(--text-meta)">
            {`BAU ${formatNumber(bau[years.length - 1])}`}
          </text>
          <text x={x(years[years.length - 1])} y={y(modelled[years.length - 1]) + 14} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--action)">
            {`Modelled ${formatNumber(modelled[years.length - 1])}`}
          </text>
        </>
      )}
    </Frame>
  )
}
