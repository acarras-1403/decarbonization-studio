// Levers, spec Section 8: the full library, browsable by hotspot or by type,
// with multi-select that syncs to every other view.

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { HOTSPOTS, HOTSPOT_BY_ID, HOTSPOTS_WITHOUT_LEVERS } from '../data/hotspots.js'
import { LEVERS, LEVER_TYPES } from '../data/levers.js'
import { useStudio } from '../lib/state.jsx'
import { formatCostPerTonne, formatInteger, formatNumber, formatPercent } from '../lib/format.js'
import { typeFill, typePattern, typeText } from '../lib/palette.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import Button from '../components/ui/Button.jsx'
import { PageHead } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { Callout, NextStep } from '../components/Journey.jsx'

function TypeBadge({ type }) {
  return (
    <span
      className="inline-flex items-center rounded-brand px-2 py-0.5 text-[13px] font-semibold"
      style={{
        background: typeFill(type),
        color: typeText(type),
        outline: typePattern(type) ? '1.5px dashed var(--ink)' : undefined,
        outlineOffset: typePattern(type) ? '-3px' : undefined,
      }}
    >
      {type}
    </span>
  )
}

function LeverCard({ lever, highlight }) {
  const { state, dispatch, model } = useStudio()
  const [open, setOpen] = useState(false)
  const effective = model.effectiveLevers[lever.id]
  const result = model.levers[lever.id]
  const checked = state.selected.includes(lever.id)

  return (
    <Card
      className={[
        'transition-colors',
        highlight ? 'border-action' : '',
        checked ? 'bg-surface' : '',
      ].join(' ')}
    >
      <CardBody className="space-y-2">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox" checked={checked}
            onChange={() => dispatch({ type: 'toggleLever', id: lever.id })}
            className="mt-1.5 shrink-0"
          />
          <span className="min-w-0">
            <span className="block font-semibold leading-snug text-text-main">{lever.name}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-2">
              <TypeBadge type={lever.type} />
              {lever.hotspots.map((id) => (
                <span key={id} className="rounded-brand border border-line px-2 py-0.5 text-[13px] text-text-meta">
                  {HOTSPOT_BY_ID[id].name}
                </span>
              ))}
            </span>
          </span>
        </label>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-[14px] sm:grid-cols-4">
          <div>
            <dt className="text-text-muted">Reduction</dt>
            <dd className="font-semibold">{formatPercent(effective.reduction, 0)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Cost per tonne</dt>
            <dd className="font-semibold">
              {formatCostPerTonne(result.costPerTonne)}
              {result.costPerTonne != null && result.costPerTonne < 0 ? (
                <span className="ml-1 font-normal text-text-muted">net saving</span>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="text-text-muted">Control</dt>
            <dd className="font-semibold">{effective.control}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Horizon</dt>
            <dd className="font-semibold">{effective.horizon}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="text-[14px] font-semibold text-action hover:underline"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide detail' : 'Show detail'}
        </button>
        {open ? (
          <div className="space-y-1.5 border-t border-line pt-2 text-[14px]">
            <p className="max-w-prose text-text-main">{lever.description}</p>
            <p className="text-text-meta">
              {`Acts from ${effective.startYear}. `
                + `Avoids ${formatNumber(result.avoided2032)} tCO2e a year in 2032, standalone. `
                + `Yearly investment €${formatNumber(effective.investment)}, `
                + `yearly savings €${formatNumber(effective.savings)}.`}
            </p>
            {lever.coverageGained ? (
              <p className="text-text-meta">
                {`Adds ${formatPercent(lever.coverageGained, 0)} of Category 1 emissions to supplier `
                  + 'engagement coverage from its start year.'}
              </p>
            ) : null}
            <p className="text-text-meta">
              {'Portion acted on: '}
              {Array.isArray(lever.appliesTo) ? lever.appliesTo.join(', ') : lever.appliesTo}
            </p>
          </div>
        ) : null}
      </CardBody>
    </Card>
  )
}

export default function Levers() {
  const { state, dispatch, model } = useStudio()
  const [params, setParams] = useSearchParams()
  const [grouping, setGrouping] = useState('hotspot')
  const [filters, setFilters] = useState([])
  const target = params.get('lever')
  const targetType = params.get('type')
  const refs = useRef({})

  const visibleTypes = filters.length ? filters : LEVER_TYPES
  const shown = useMemo(
    () => LEVERS.filter((l) => visibleTypes.includes(l.type)),
    [visibleTypes],
  )

  useEffect(() => {
    if (targetType && LEVER_TYPES.includes(targetType)) {
      setGrouping('type')
      setFilters([])
    }
  }, [targetType])

  useEffect(() => {
    const key = target
      ? `lever-${target}`
      : targetType
        ? `type-${targetType}`
        : null
    if (!key) return
    const el = refs.current[key]
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [target, targetType, grouping, shown])

  const byHotspot = useMemo(() => {
    const order = [...HOTSPOTS].sort((a, b) => model.base.byHotspot[b.id].total - model.base.byHotspot[a.id].total)
    return order.map((h) => ({
      hotspot: h,
      levers: shown.filter((l) => l.hotspots.includes(h.id)),
    }))
  }, [shown, model.base])

  const quickWinIds = LEVERS.filter((l) => l.type === 'Quick win').map((l) => l.id)

  function toggleFilter(type) {
    setFilters((f) => (f.includes(type) ? f.filter((x) => x !== type) : [...f, type]))
  }

  return (
    <>
      <PageHead
        title="Levers"
        aside={(
          <span className="rounded-brand border border-line bg-surface px-3 py-1.5 text-[14px] text-text-meta">
            {`${formatInteger(state.selected.length)} of ${formatInteger(LEVERS.length)} selected`}
          </span>
        )}
      >
        {'The aim here is to choose what Garment Corp will actually do: '
          + `${formatInteger(LEVERS.length)} levers, each tied to the hotspots it affects.`}
        <InfoPoint term="lever" />
        <Explainer className="mt-2">
          <p>
            {'Browse them by hotspot to attack your biggest numbers first, or by type to see the '
              + 'shape of the strategy. Nothing is committed: selecting a lever adds it to the '
              + 'model everywhere at once, and every number behind it is editable in the next '
              + 'step.'}
          </p>
        </Explainer>
      </PageHead>

      <NextStep from="/levers" />

      {state.selected.length ? (
        <Callout
          title={`Good — ${formatInteger(state.selected.length)} lever`
            + `${state.selected.length === 1 ? '' : 's'} selected.`}
          to="/prioritisation"
          cta="Go to Prioritisation"
        >
          <p>
            {'Those are the bones of the strategy. Now set the numbers behind them: how much each '
              + 'one cuts, when it starts, what it costs, how much of it Garment Corp controls. '
              + 'Those inputs are the strategy — everything downstream is calculated from them.'}
          </p>
        </Callout>
      ) : (
        <Callout title="Nothing selected yet.">
          <p>
            {'Tick a lever to add it to the model. If you want to see the pathway move immediately, '
              + 'start with "Select all quick wins" below — those are the four that pay for '
              + 'themselves.'}
          </p>
        </Callout>
      )}

      <Card className="mb-5">
        <CardBody className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-semibold text-text-muted">Group by</span>
            {[['hotspot', 'By hotspot'], ['type', 'By type']].map(([id, label]) => (
              <button
                key={id} type="button"
                onClick={() => setGrouping(id)}
                className={[
                  'min-h-[36px] rounded-brand border px-3 py-1 text-[15px] font-semibold',
                  grouping === id
                    ? 'border-action bg-action text-action-fg'
                    : 'border-action bg-surface text-action hover:bg-sage-light',
                ].join(' ')}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-semibold text-text-muted">Filter by type</span>
            {LEVER_TYPES.map((type) => (
              <button
                key={type} type="button"
                onClick={() => toggleFilter(type)}
                aria-pressed={filters.includes(type)}
                className={[
                  'min-h-[34px] rounded-brand border px-2.5 py-1 text-[14px] font-semibold',
                  filters.includes(type)
                    ? 'border-action bg-action text-action-fg'
                    : 'border-line bg-surface text-text-main hover:border-action hover:text-action',
                ].join(' ')}
              >
                {type}
              </button>
            ))}
            {filters.length ? (
              <button type="button" onClick={() => setFilters([])} className="text-[14px] font-semibold text-action hover:underline">
                Clear filters
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'selectMany', ids: quickWinIds })}>
              Select all quick wins
            </Button>
            <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'setSelected', ids: LEVERS.map((l) => l.id) })}>
              Select all
            </Button>
            <Button variant="quiet" size="sm" onClick={() => dispatch({ type: 'clearSelected' })}>
              Clear selection
            </Button>
            {target ? (
              <button type="button" className="text-[14px] font-semibold text-action hover:underline" onClick={() => setParams({})}>
                Clear highlight
              </button>
            ) : null}
          </div>
        </CardBody>
      </Card>

      {grouping === 'hotspot' ? (
        <div className="space-y-7">
          {byHotspot.map(({ hotspot, levers }) => (
            <section key={hotspot.id} ref={(el) => { refs.current[`hotspot-${hotspot.id}`] = el }}>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-[19px]">{hotspot.name}</h3>
                <p className="text-[14px] text-text-meta">
                  {`${hotspot.category} — ${hotspot.area} — `
                    + `${formatNumber(model.base.byHotspot[hotspot.id].total)} tCO2e`}
                </p>
              </div>
              {levers.length === 0 ? (
                <p className="rounded-brand border border-line bg-surface-alt px-4 py-3 text-[15px] text-text-meta">
                  {HOTSPOTS_WITHOUT_LEVERS.includes(hotspot.id)
                    ? 'No lever in this version.'
                    : 'No lever matches the current filters.'}
                </p>
              ) : (
                <div className="grid gap-3 xl:grid-cols-2">
                  {levers.map((lever) => (
                    <div key={lever.id} ref={(el) => { refs.current[`lever-${lever.id}`] = el }}>
                      <LeverCard lever={lever} highlight={target === lever.id} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-7">
          {LEVER_TYPES.filter((t) => visibleTypes.includes(t)).map((type) => {
            const levers = shown.filter((l) => l.type === type)
            if (!levers.length) return null
            return (
              <section key={type} ref={(el) => { refs.current[`type-${type}`] = el }}>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-[19px]">
                    {type}
                    <TypeBadge type={type} />
                  </h3>
                  <p className="text-[14px] text-text-meta">
                    {`${formatInteger(levers.length)} lever${levers.length === 1 ? '' : 's'}`}
                  </p>
                </div>
                <div className="grid gap-3 xl:grid-cols-2">
                  {levers.map((lever) => (
                    <div key={lever.id} ref={(el) => { refs.current[`lever-${lever.id}`] = el }}>
                      <LeverCard lever={lever} highlight={target === lever.id} />
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </>
  )
}
