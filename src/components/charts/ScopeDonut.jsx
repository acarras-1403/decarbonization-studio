// Emissions by scope as a donut: one arc per scope, with the FLAG share drawn
// as a darker inner band under the Scope 3 arc, and the base-year total in the
// centre. Replaces the earlier stacked bar, where Scope 1 and Scope 2 were too
// thin to label. Granate carries the two scopes Garment Corp controls outright
// and the pale sage step carries the 94% it does not, so the chart tells the
// story before the numbers are read.

import { formatNumber, formatPercent } from '../../lib/format.js'

const CX = 150
const CY = 150
const R_OUT = 118
const R_IN = 84
const BAND_OUT = 78
const BAND_IN = 58

function point(r, a) {
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)]
}

/** An annulus sector, clockwise from a0 to a1 (radians, 0 at twelve o'clock). */
function sector(r1, r2, a0, a1) {
  const sweep = a1 - a0
  if (sweep <= 0) return ''
  // A sector of a full turn has no end points to draw to, so split it in two.
  if (sweep >= Math.PI * 2 - 1e-6) {
    const half = a0 + Math.PI
    return `${sector(r1, r2, a0, half)} ${sector(r1, r2, half, a0 + Math.PI * 2)}`
  }
  const large = sweep > Math.PI ? 1 : 0
  const [ox0, oy0] = point(r2, a0)
  const [ox1, oy1] = point(r2, a1)
  const [ix1, iy1] = point(r1, a1)
  const [ix0, iy0] = point(r1, a0)
  return [
    `M ${ox0} ${oy0}`,
    `A ${r2} ${r2} 0 ${large} 1 ${ox1} ${oy1}`,
    `L ${ix1} ${iy1}`,
    `A ${r1} ${r1} 0 ${large} 0 ${ix0} ${iy0}`,
    'Z',
  ].join(' ')
}

function Swatch({ colour, inset }) {
  return (
    <span
      aria-hidden="true"
      className="mt-[5px] inline-block h-[13px] w-[13px] shrink-0 rounded-[3px] border border-ink/25"
      style={{ background: colour, marginLeft: inset ? '18px' : 0 }}
    />
  )
}

export default function ScopeDonut({ scope1, scope2, scope3, flag }) {
  const total = scope1 + scope2 + scope3
  if (!(total > 0)) return null

  const arcs = [
    {
      id: 's1',
      name: 'Scope 1',
      note: 'Fuel burnt on site — fully in Garment Corp’s hands',
      value: scope1,
      fill: 'var(--action)',
      label: '#FFFFFF',
    },
    {
      id: 's2',
      name: 'Scope 2',
      note: 'Purchased electricity, reported market-based',
      value: scope2,
      fill: 'var(--stage-3)',
      label: '#FFFFFF',
    },
    {
      id: 's3',
      name: 'Scope 3',
      note: 'The value chain — where almost all of it sits',
      value: scope3,
      fill: 'var(--stage-5)',
      label: 'var(--text-main)',
    },
  ]

  const full = Math.PI * 2
  let angle = 0
  const drawn = arcs.map((a) => {
    const sweep = (a.value / total) * full
    const a0 = angle
    angle += sweep
    return { ...a, a0, a1: angle, sweep, share: a.value / total }
  })

  // The FLAG band spans the FLAG share of the Scope 3 arc, under it.
  const s3 = drawn[drawn.length - 1]
  const flagSweep = scope3 > 0 ? (flag / scope3) * s3.sweep : 0
  const band = {
    a0: s3.a0,
    a1: s3.a0 + flagSweep,
    sweep: flagSweep,
    fill: 'var(--text-muted)',
  }

  const rows = [
    ...drawn.map((a) => ({
      key: a.id, name: a.name, note: a.note, value: a.value, share: a.share, fill: a.fill,
    })),
    {
      key: 'flag',
      name: 'of which FLAG',
      note: 'Land emissions inside Scope 3 — 23.1% of the total, so a FLAG target is required',
      value: flag,
      share: flag / total,
      fill: band.fill,
      inset: true,
    },
  ]

  function midLabel(a) {
    const mid = (a.a0 + a.a1) / 2
    const [x, y] = point((R_IN + R_OUT) / 2, mid)
    return { x, y }
  }

  const s3Mid = midLabel(s3)

  return (
    <figure className="flex flex-wrap items-center gap-x-8 gap-y-5">
      <svg
        viewBox="0 0 300 300"
        className="w-[min(300px,100%)] shrink-0"
        role="img"
        aria-label={`Emissions by scope in the base year: Scope 1 ${formatNumber(scope1)}, `
          + `Scope 2 ${formatNumber(scope2)}, Scope 3 ${formatNumber(scope3)} tCO2e, `
          + `of which FLAG ${formatNumber(flag)} tCO2e.`}
      >
        {drawn.map((a) => (
          <path
            key={a.id}
            d={sector(R_IN, R_OUT, a.a0, a.a1)}
            fill={a.fill}
            stroke="var(--surface)"
            strokeWidth="1.5"
          />
        ))}
        {band.sweep > 0 ? (
          <path d={sector(BAND_IN, BAND_OUT, band.a0, band.a1)} fill={band.fill} stroke="var(--surface)" strokeWidth="1.5" />
        ) : null}

        {/* Only the Scope 3 arc is thick enough at its mid-angle to hold a
            horizontal figure without the text spilling onto the page. The
            FLAG band is 20px of radius, so its share is carried by the list
            beside the chart instead, where it is stated twice. */}
        {s3.sweep > 0.4 ? (
          <text x={s3Mid.x} y={s3Mid.y + 4} textAnchor="middle" fontSize="13.5" fontWeight="600" fill="var(--text-main)">
            {formatPercent(s3.share * 100)}
          </text>
        ) : null}

        <text x={CX} y={CY - 4} textAnchor="middle" fontSize="25" fontWeight="600" fill="var(--action)" fontFamily="'Source Serif 4', Georgia, serif">
          {formatNumber(total)}
        </text>
        <text x={CX} y={CY + 16} textAnchor="middle" fontSize="11.5" fill="var(--text-meta)">
          tCO2e in the base year
        </text>
      </svg>

      <dl className="min-w-[260px] flex-1 space-y-2.5">
        {rows.map((r) => (
          <div key={r.key} className="flex items-start gap-2.5">
            <Swatch colour={r.fill} inset={r.inset} />
            <div className="min-w-0 flex-1">
              <dt className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className={r.inset ? 'text-[15px] text-text-muted' : 'font-semibold text-text-main'}>
                  {r.name}
                </span>
                <span className="font-semibold tabular-nums text-text-main">
                  {`${formatNumber(r.value)} tCO2e`}
                  <span className="ml-2 font-normal text-text-meta">{formatPercent(r.share * 100)}</span>
                </span>
              </dt>
              <dd className="text-[14px] leading-snug text-text-meta">{r.note}</dd>
            </div>
          </div>
        ))}
      </dl>
    </figure>
  )
}
