// Implementation, spec Section 8: read-only project cards for the selected
// levers, grouped by status. Nothing here is editable — editable project
// management is out of scope (spec Section 12).

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LEVERS } from '../data/levers.js'
import { useStudio } from '../lib/state.jsx'
import { formatCostPerTonne, formatEuro, formatInteger } from '../lib/format.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import { Empty, PageHead } from '../components/ui/Section.jsx'
import { TypeBadge } from '../components/HotspotPanel.jsx'

const STATUSES = ['On track', 'At risk', 'Delayed', 'Not started']
const RISKS = ['High', 'Medium', 'Low']

function Tag({ children, strong }) {
  return (
    <span className={[
      'inline-flex items-center rounded-brand border px-2 py-0.5 text-[13px] font-semibold',
      strong ? 'border-transparent bg-action text-action-fg' : 'border-line bg-surface text-text-muted',
    ].join(' ')}>
      {children}
    </span>
  )
}

export default function Implementation() {
  const { state, model } = useStudio()
  const [statusFilter, setStatusFilter] = useState([])
  const [riskFilter, setRiskFilter] = useState([])

  const projects = LEVERS
    .filter((l) => state.selected.includes(l.id))
    .map((l) => ({
      lever: l,
      effective: model.effectiveLevers[l.id],
      result: model.levers[l.id],
      ...l.implementation,
    }))

  const filtered = projects.filter((p) => (
    (!statusFilter.length || statusFilter.includes(p.status))
    && (!riskFilter.length || riskFilter.includes(p.risk))
  ))

  const countBy = (key, value) => projects.filter((p) => p[key] === value).length

  if (!projects.length) {
    return (
      <>
        <PageHead title="Implementation">
          A high-level snapshot of how the strategy would be run once adopted. Read-only.
        </PageHead>
        <Empty title="No levers selected">
          <p>Select levers and each one appears here as a project card with its owner, status and risks.</p>
          <Link to="/levers" className="mt-2 inline-block font-semibold">Open the lever library</Link>
        </Empty>
      </>
    )
  }

  function chipRow(label, options, value, setValue, key) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[14px] font-semibold text-text-muted">{label}</span>
        {options.map((o) => (
          <button
            key={o} type="button"
            aria-pressed={value.includes(o)}
            onClick={() => setValue(value.includes(o) ? value.filter((x) => x !== o) : [...value, o])}
            className={[
              'min-h-[34px] rounded-brand border px-2.5 py-1 text-[14px] font-semibold',
              value.includes(o)
                ? 'border-action bg-action text-action-fg'
                : 'border-line bg-surface text-text-main hover:border-action hover:text-action',
            ].join(' ')}
          >
            {`${o} (${countBy(key, o)})`}
          </button>
        ))}
      </div>
    )
  }

  return (
    <>
      <PageHead title="Implementation">
        {`${formatInteger(projects.length)} project${projects.length === 1 ? '' : 's'}, one per selected `
          + 'lever. Owner roles only, no personal names. Statuses and risks are fictional.'}
      </PageHead>

      <Card className="mb-5">
        <CardBody className="space-y-3">
          {chipRow('Status', STATUSES, statusFilter, setStatusFilter, 'status')}
          {chipRow('Risk level', RISKS, riskFilter, setRiskFilter, 'risk')}
          {(statusFilter.length || riskFilter.length) ? (
            <button
              type="button"
              className="text-[14px] font-semibold text-action hover:underline"
              onClick={() => { setStatusFilter([]); setRiskFilter([]) }}
            >
              Clear filters
            </button>
          ) : null}
        </CardBody>
      </Card>

      <div className="space-y-7">
        {STATUSES.filter((s) => filtered.some((p) => p.status === s)).map((status) => (
          <section key={status}>
            <h3 className="mb-2 text-[21px]">{status}</h3>
            <div className="grid gap-3 xl:grid-cols-2">
              {filtered.filter((p) => p.status === status).map((p) => (
                <Card key={p.lever.id}>
                  <CardHeader>
                    <h4 className="text-[18px]">{p.project}</h4>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-[14px] text-text-meta">
                      <TypeBadge type={p.lever.type} />
                      <Tag>{p.owner}</Tag>
                      <Tag strong={p.risk === 'High'}>{`${p.risk} risk`}</Tag>
                      <Tag>{`From ${p.effective.startYear}`}</Tag>
                    </p>
                  </CardHeader>
                  <CardBody className="space-y-3">
                    <p className="max-w-prose text-[15px] text-text-main">{p.lever.name}</p>
                    <div>
                      <p className="font-semibold text-text-muted">Top risks</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
                        {p.risks.map((r) => <li key={r}>{r}</li>)}
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-text-muted">Actionable advice</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
                        {p.advice.map((a) => <li key={a}>{a}</li>)}
                      </ul>
                    </div>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 border-t border-line pt-2 text-[14px]">
                      <div>
                        <dt className="text-text-muted">Yearly investment</dt>
                        <dd className="font-semibold">{formatEuro(p.effective.investment)}</dd>
                      </div>
                      <div>
                        <dt className="text-text-muted">Cost per tonne</dt>
                        <dd className="font-semibold">
                          {formatCostPerTonne(p.result.costPerTonne)}
                          {p.result.costPerTonne != null && p.result.costPerTonne < 0 ? (
                            <span className="ml-1 font-normal text-text-muted">net saving</span>
                          ) : null}
                        </dd>
                      </div>
                    </dl>
                  </CardBody>
                </Card>
              ))}
            </div>
          </section>
        ))}
        {filtered.length === 0 ? (
          <Empty title="No project matches the filters">
            <p>Clear a filter to see the selected levers again.</p>
          </Empty>
        ) : null}
      </div>

      <Card className="mt-6" tone="alt">
        <CardBody>
          <p className="mb-2 font-semibold text-text-main">Summary</p>
          <div className="grid gap-x-8 gap-y-1.5 text-[15px] sm:grid-cols-2">
            <div>
              <p className="font-semibold text-text-muted">By status</p>
              <ul className="mt-1 space-y-0.5">
                {STATUSES.map((s) => (
                  <li key={s} className="flex justify-between gap-3">
                    <span>{s}</span>
                    <span className="font-semibold">{formatInteger(countBy('status', s))}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-text-muted">By risk level</p>
              <ul className="mt-1 space-y-0.5">
                {RISKS.map((r) => (
                  <li key={r} className="flex justify-between gap-3">
                    <span>{`${r} risk`}</span>
                    <span className="font-semibold">{formatInteger(countBy('risk', r))}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardBody>
      </Card>
    </>
  )
}
