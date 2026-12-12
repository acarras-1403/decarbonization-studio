// Training, spec Section 8: the training package the client needs to deliver
// the selected levers, grouped by audience. A module used by several levers
// appears once, listing every lever behind it. Read-only.

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AUDIENCES, TRAINING_MODULES } from '../data/training.js'
import { HORIZONS, LEVERS } from '../data/levers.js'
import { useStudio } from '../lib/state.jsx'
import { formatInteger } from '../lib/format.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import { Empty, PageHead } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { NextStep } from '../components/Journey.jsx'
import { TypeBadge } from '../components/HotspotPanel.jsx'

// Priority comes from the lever's time horizon; the earliest horizon among the
// levers sharing a module wins.
const PRIORITY_RANK = Object.fromEntries(HORIZONS.map((h, i) => [h, i]))

export default function Training() {
  const { state, model } = useStudio()
  const [audienceFilter, setAudienceFilter] = useState([])

  const modules = useMemo(() => {
    const map = new Map()
    for (const lever of LEVERS) {
      if (!state.selected.includes(lever.id)) continue
      const horizon = model.effectiveLevers[lever.id].horizon
      for (const id of lever.training || []) {
        const definition = TRAINING_MODULES[id]
        if (!definition) continue
        if (!map.has(id)) map.set(id, { id, ...definition, levers: [], priority: horizon })
        const entry = map.get(id)
        entry.levers.push(lever)
        if (PRIORITY_RANK[horizon] < PRIORITY_RANK[entry.priority]) entry.priority = horizon
      }
    }
    return [...map.values()]
  }, [state.selected, model.effectiveLevers])

  const shown = modules.filter((m) => !audienceFilter.length || audienceFilter.includes(m.audience))

  if (!modules.length) {
    return (
      <>
        <PageHead title="Training">
          Levers fail when nobody knows how to run them. This is the training your selected levers
          would demand, grouped by who needs it.
        </PageHead>
        <NextStep from="/training" />
        <Empty title="No training to plan yet">
          <p>
            Each lever carries the modules it depends on. Choose some levers and this page builds
            the training package for them, grouped by audience.
          </p>
          <Link to="/levers" className="mt-2 inline-block font-semibold">Go and choose levers</Link>
        </Empty>
      </>
    )
  }

  return (
    <>
      <PageHead title="Training">
        {'Levers fail when nobody knows how to run them. This is the training your selected '
          + `levers demand: ${formatInteger(modules.length)} module`
          + `${modules.length === 1 ? '' : 's'} across `
          + `${formatInteger(new Set(modules.map((m) => m.audience)).size)} audience`
          + `${new Set(modules.map((m) => m.audience)).size === 1 ? '' : 's'}.`}
        <InfoPoint term="horizon" />
        <Explainer className="mt-2">
          <p>
            {'The audiences are your buyers, your designers, your Tier 1 and Tier 2 suppliers and '
              + 'the farms. Where several levers need the same module it appears once, with every '
              + 'lever behind it listed, and priority follows the earliest time horizon among '
              + 'those levers.'}
          </p>
        </Explainer>
      </PageHead>

      <NextStep from="/training" />

      <Card className="mb-5">
        <CardBody>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-semibold text-text-muted">Audience</span>
            {AUDIENCES.filter((a) => modules.some((m) => m.audience === a)).map((a) => (
              <button
                key={a} type="button"
                aria-pressed={audienceFilter.includes(a)}
                onClick={() => setAudienceFilter(
                  audienceFilter.includes(a) ? audienceFilter.filter((x) => x !== a) : [...audienceFilter, a],
                )}
                className={[
                  'min-h-[34px] rounded-brand border px-2.5 py-1 text-[14px] font-semibold',
                  audienceFilter.includes(a)
                    ? 'border-action bg-action text-action-fg'
                    : 'border-line bg-surface text-text-main hover:border-action hover:text-action',
                ].join(' ')}
              >
                {`${a} (${modules.filter((m) => m.audience === a).length})`}
              </button>
            ))}
            {audienceFilter.length ? (
              <button
                type="button"
                className="text-[14px] font-semibold text-action hover:underline"
                onClick={() => setAudienceFilter([])}
              >
                Clear filter
              </button>
            ) : null}
          </div>
        </CardBody>
      </Card>

      <div className="space-y-7">
        {AUDIENCES.filter((a) => shown.some((m) => m.audience === a)).map((audience) => (
          <section key={audience}>
            <h3 className="mb-2 text-[21px]">{audience}</h3>
            <div className="grid gap-3 xl:grid-cols-2">
              {shown
                .filter((m) => m.audience === audience)
                .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
                .map((m) => (
                  <Card key={m.id}>
                    <CardHeader>
                      <h4 className="text-[18px]">{m.title}</h4>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-[14px] text-text-meta">
                        <span className="rounded-brand border border-line bg-surface px-2 py-0.5 font-semibold">
                          {m.format}
                        </span>
                        <span className="rounded-brand border border-line bg-surface px-2 py-0.5 font-semibold">
                          {m.duration}
                        </span>
                        <span className="rounded-brand border border-action bg-surface px-2 py-0.5 font-semibold text-action">
                          {`Priority: ${m.priority}`}
                        </span>
                      </p>
                    </CardHeader>
                    <CardBody className="space-y-2.5">
                      <div>
                        <p className="font-semibold text-text-muted">Learning objective</p>
                        <p className="text-[15px]">{m.objective}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-text-muted">
                          {`Linked lever${m.levers.length === 1 ? '' : 's'} (${m.levers.length})`}
                        </p>
                        <ul className="mt-1 space-y-1.5">
                          {m.levers.map((l) => (
                            <li key={l.id} className="text-[15px]">
                              <span className="block">{l.name}</span>
                              <TypeBadge type={l.type} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardBody>
                  </Card>
                ))}
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
