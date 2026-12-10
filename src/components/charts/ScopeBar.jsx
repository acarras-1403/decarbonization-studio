// Emissions by scope, with the FLAG share marked inside Scope 3. One stacked
// bar, every segment labelled.

import { formatNumber, formatPercent } from '../../lib/format.js'
import { LegendItem } from './Frame.jsx'

export default function ScopeBar({ scope1, scope2, scope3, flag }) {
  const total = scope1 + scope2 + scope3
  if (!(total > 0)) return null
  const segments = [
    { id: 's1', name: 'Scope 1', value: scope1, fill: 'var(--action)', text: '#FFFFFF' },
    { id: 's2', name: 'Scope 2', value: scope2, fill: 'var(--action-hover)', text: '#FFFFFF' },
    { id: 's3nf', name: 'Scope 3 non-FLAG', value: scope3 - flag, fill: 'var(--surface-alt)', text: 'var(--ink)' },
    { id: 'flag', name: 'Scope 3 FLAG', value: flag, fill: 'var(--accent)', text: 'var(--ink)' },
  ]
  const width = 760
  const height = 68
  let x = 0
  return (
    <figure>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img">
        {segments.map((s) => {
          const w = (s.value / total) * width
          const x0 = x
          x += w
          return (
            <g key={s.id}>
              <rect x={x0} y={0} width={Math.max(0.5, w)} height={34} fill={s.fill} stroke="var(--surface)" strokeWidth="0.8" />
              {w > 96 ? (
                <text x={x0 + w / 2} y={22} textAnchor="middle" fontSize="12" fontWeight="600" fill={s.text}>
                  {formatNumber(s.value)}
                </text>
              ) : null}
              <text x={Math.min(width - 2, x0 + w / 2)} y={50} textAnchor="middle" fontSize="11" fill="var(--text-meta)">
                {formatPercent((s.value / total) * 100)}
              </text>
              {w <= 96 ? (
                <text x={Math.min(width - 2, x0 + w / 2)} y={63} textAnchor="middle" fontSize="10" fill="var(--text-meta)">
                  {formatNumber(s.value)}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>
      <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1.5">
        {segments.map((s) => (
          <LegendItem key={s.id} colour={s.fill} shape="rect">{`${s.name} ${formatNumber(s.value)} tCO2e`}</LegendItem>
        ))}
      </div>
    </figure>
  )
}
