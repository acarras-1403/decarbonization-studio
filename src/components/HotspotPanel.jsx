// Hotspot panel, spec Section 8 "Inventory hotspots": emissions, share of
// total, the FLAG portion with its LSRS split, and the levers for this hotspot
// with a checkbox each.

import { Link } from 'react-router-dom'
import { HOTSPOT_BY_ID, LSRS } from '../data/hotspots.js'
import { LEVERS } from '../data/levers.js'
import { useStudio } from '../lib/state.jsx'
import { formatCostPerTonne, formatNumber, formatPercent } from '../lib/format.js'
import { typeFill, typeText } from '../lib/palette.js'
import Card, { CardBody, CardHeader } from './ui/Card.jsx'

export function TypeBadge({ type }) {
  return (
    <span
      className="inline-flex items-center rounded-brand px-2 py-0.5 text-[13px] font-semibold"
      style={{ background: typeFill(type), color: typeText(type) }}
    >
      {type}
    </span>
  )
}

export default function HotspotPanel({ hotspotId, onClose }) {
  const { state, dispatch, model } = useStudio()
  const hotspot = HOTSPOT_BY_ID[hotspotId]
  const portions = model.base.byHotspot[hotspotId]
  const levers = LEVERS.filter((l) => l.hotspots.includes(hotspotId))

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[21px]">{hotspot.name}</h3>
          <p className="text-[14px] text-text-meta">
            {`${hotspot.category} — ${hotspot.area}`}
          </p>
        </div>
        {onClose ? (
          <button type="button" onClick={onClose} className="text-[15px] font-semibold text-action hover:underline">
            Close
          </button>
        ) : null}
      </CardHeader>
      <CardBody className="space-y-4">
        <dl className="grid gap-x-6 gap-y-1.5 text-[15px] sm:grid-cols-2">
          <div className="flex justify-between gap-3">
            <dt className="text-text-muted">Emissions</dt>
            <dd className="font-semibold">{`${formatNumber(portions.total)} tCO2e`}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-muted">Share of total</dt>
            <dd className="font-semibold">
              {formatPercent((portions.total / model.base.total) * 100)}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-muted">FLAG portion</dt>
            <dd className="font-semibold">
              {portions.flag > 0
                ? `${formatNumber(portions.flag)} tCO2e — ${formatPercent(portions.flagShare * 100)}`
                : 'None'}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-text-muted">Non-FLAG portion</dt>
            <dd className="font-semibold">{`${formatNumber(portions.non_flag)} tCO2e`}</dd>
          </div>
        </dl>

        {portions.flag > 0 ? (
          <div className="rounded-brand border border-line bg-surface-alt px-4 py-3">
            <p className="mb-1.5 font-semibold text-text-main">FLAG split under the LSRS</p>
            <ul className="space-y-1 text-[15px]">
              {LSRS.map((l) => (
                <li key={l.id} className="flex justify-between gap-3">
                  <span className="text-text-muted">{l.name}</span>
                  <span className="font-semibold">
                    {`${formatNumber(portions[l.id])} tCO2e — `
                      + `${formatPercent(portions.flag > 0 ? (portions[l.id] / portions.flag) * 100 : 0)}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div>
          <p className="mb-2 font-semibold text-text-main">
            {levers.length
              ? `Levers for this hotspot (${levers.length})`
              : 'Levers for this hotspot'}
          </p>
          {levers.length === 0 ? (
            <p className="rounded-brand border border-line bg-surface-alt px-4 py-3 text-[15px] text-text-meta">
              No lever in this version.
            </p>
          ) : (
            <ul className="space-y-2">
              {levers.map((lever) => {
                const result = model.levers[lever.id]
                const effective = model.effectiveLevers[lever.id]
                const checked = state.selected.includes(lever.id)
                return (
                  <li key={lever.id} className="rounded-brand border border-line px-3 py-2.5">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox" checked={checked}
                        onChange={() => dispatch({ type: 'toggleLever', id: lever.id })}
                        className="mt-1 shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold text-text-main">{lever.name}</span>
                        <span className="mt-1 flex flex-wrap items-center gap-2 text-[14px] text-text-meta">
                          <TypeBadge type={lever.type} />
                          <span>{`${formatPercent(effective.reduction, 0)} reduction`}</span>
                          <span>{`from ${effective.startYear}`}</span>
                          <span>{formatCostPerTonne(result.costPerTonne)}</span>
                          {result.costPerTonne != null && result.costPerTonne < 0 ? (
                            <span className="font-semibold text-text-muted">net saving</span>
                          ) : null}
                        </span>
                      </span>
                    </label>
                    <Link
                      to={`/levers?lever=${lever.id}`}
                      className="mt-1.5 inline-block pl-7 text-[14px] font-semibold"
                    >
                      Open in Levers
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
