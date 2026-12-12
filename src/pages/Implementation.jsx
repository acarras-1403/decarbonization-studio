// Implementation, spec Section 8 — now a board rather than a list.
//
// Builder override of spec Section 12 "editable project management": cards can
// be dragged between columns, and the status that results drives the board, the
// summary and the PDF. It is still session-only, like every other edit in this
// tool (D2) — "Reset board" and "Reset all" put every project back to its
// library status, and closing the tab discards the lot. No dates, no
// dependencies, no assignees beyond the owner role: the board shows standing,
// it does not run the programme.
//
// Dragging is a mouse affordance and does nothing on a touch screen, so every
// card also carries a "Move to" control. The status is never conveyed by
// colour alone: each column names itself and each card repeats its status.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LEVERS } from '../data/levers.js'
import { useStudio } from '../lib/state.jsx'
import { statusOf } from '../lib/engine.js'
import { formatCostPerTonne, formatEuro, formatInteger } from '../lib/format.js'
import { STATUSES, STATUS_MEANING, statusSoft, statusSolid } from '../lib/palette.js'
import Card, { CardBody } from '../components/ui/Card.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import Button from '../components/ui/Button.jsx'
import { Empty, PageHead, SectionHead } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { NextStep } from '../components/Journey.jsx'
import { TypeBadge } from '../components/HotspotPanel.jsx'

const RISKS = ['High', 'Medium', 'Low']

function Tag({ children, tone }) {
  return (
    <span
      className="inline-flex items-center rounded-brand border px-2 py-0.5 text-[13px] font-semibold"
      style={tone
        ? { borderColor: tone, background: 'var(--surface)', color: tone }
        : { borderColor: 'var(--line)', background: 'var(--surface)', color: 'var(--text-meta)' }}
    >
      {children}
    </span>
  )
}

function ProjectCard({ p, status, onMove, dragging, setDragging }) {
  const [open, setOpen] = useState(false)
  const solid = statusSolid(status)
  const moved = p.status !== status

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', p.lever.id)
        e.dataTransfer.effectAllowed = 'move'
        setDragging(p.lever.id)
      }}
      onDragEnd={() => setDragging(null)}
      className={[
        'rounded-brand border bg-surface',
        dragging === p.lever.id ? 'opacity-45' : '',
        'cursor-grab active:cursor-grabbing',
      ].join(' ')}
      style={{ borderColor: 'var(--line)', borderLeft: `4px solid ${solid}` }}
    >
      <div className="px-3.5 py-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="w-full text-left"
        >
          <span className="block font-serif text-[16px] font-semibold leading-snug text-action">
            {p.project}
          </span>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <TypeBadge type={p.lever.type} />
            <Tag tone={p.risk === 'High' ? solid : undefined}>{`${p.risk} risk`}</Tag>
            <Tag>{`From ${p.effective.startYear}`}</Tag>
          </span>
          <span className="mt-1.5 block text-[13px] text-text-meta">
            {p.owner}
            {moved ? <span className="ml-1.5 font-semibold" style={{ color: solid }}>moved</span> : null}
          </span>
          <span className="mt-1 block text-[13px] font-semibold text-action">
            {open ? 'Close details' : 'Open details'}
          </span>
        </button>

        {open ? (
          <div className="mt-2.5 space-y-2.5 border-t border-line pt-2.5">
            <p className="text-[14.5px] text-text-main">{p.lever.name}</p>
            <div>
              <p className="text-[14px] font-semibold text-text-muted">What could stop it</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-[14.5px]">
                {p.risks.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-[14px] font-semibold text-text-muted">What to do about it</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-[14.5px]">
                {p.advice.map((a) => <li key={a}>{a}</li>)}
              </ul>
            </div>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-line pt-2 text-[13.5px]">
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
          </div>
        ) : null}

        <label className="mt-2 flex items-center gap-1.5 border-t border-line pt-2 text-[12.5px] text-text-muted">
          <span className="shrink-0">Move to</span>
          <select
            value={status}
            onChange={(e) => onMove(p.lever.id, e.target.value)}
            aria-label={`Move ${p.project} to another column. Currently ${status}.`}
            className="min-h-[30px] min-w-0 flex-1 rounded-brand border px-1.5 py-0.5 text-[13px] font-semibold"
            style={{ borderColor: solid, color: solid, background: 'var(--surface)' }}
          >
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </div>
    </article>
  )
}

export default function Implementation() {
  const { state, dispatch, model } = useStudio()
  const [riskFilter, setRiskFilter] = useState([])
  const [dragging, setDragging] = useState(null)
  const [over, setOver] = useState(null)

  const projects = LEVERS
    .filter((l) => state.selected.includes(l.id))
    .map((l) => ({
      lever: l,
      effective: model.effectiveLevers[l.id],
      result: model.levers[l.id],
      ...l.implementation,
      live: statusOf(l, state.statuses),
    }))

  const shown = projects.filter((p) => !riskFilter.length || riskFilter.includes(p.risk))
  const countIn = (status) => projects.filter((p) => p.live === status).length
  const movedCount = projects.filter((p) => p.live !== p.status).length

  function onMove(id, status) {
    dispatch({ type: 'setLeverStatus', id, status })
  }

  if (!projects.length) {
    return (
      <>
        <PageHead title="Implementation">
          Every lever you select becomes a project on this board, with the owner who would run it
          and the risks that could stop it.
        </PageHead>
        <NextStep from="/implementation" />
        <Empty title="Nothing to run yet">
          <p>
            The board fills itself from your selected levers. Go and choose some, and each one
            arrives here as a card you can open and move.
          </p>
          <Link to="/levers" className="mt-2 inline-block font-semibold">Open the lever library</Link>
        </Empty>
      </>
    )
  }

  return (
    <>
      <PageHead title="Implementation">
        {`Every lever you selected is a project here — ${formatInteger(projects.length)} of them. `
          + 'The column a card sits in is where that project stands today.'}
        <Explainer className="mt-2">
          <p>
            {'Open a card for its owner, the risks and what to do about them, and drag it to '
              + 'another column when its standing changes — on a touch screen use the "Move to" '
              + 'menu on the card instead. The board is only a view of your selections: owner '
              + 'roles only, no names, and every status and risk is fictional.'}
          </p>
        </Explainer>
      </PageHead>

      <NextStep from="/implementation" />

      <Card className="mb-5" tone="alt">
        <CardBody className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[14px] font-semibold text-text-muted">Show risk level</span>
            {RISKS.map((r) => (
              <button
                key={r} type="button"
                aria-pressed={riskFilter.includes(r)}
                onClick={() => setRiskFilter(
                  riskFilter.includes(r) ? riskFilter.filter((x) => x !== r) : [...riskFilter, r],
                )}
                className={[
                  'min-h-[34px] rounded-brand border px-2.5 py-1 text-[14px] font-semibold',
                  riskFilter.includes(r)
                    ? 'border-action bg-action text-action-fg'
                    : 'border-line bg-surface text-text-main hover:border-action hover:text-action',
                ].join(' ')}
              >
                {`${r} (${projects.filter((p) => p.risk === r).length})`}
              </button>
            ))}
            {riskFilter.length ? (
              <button
                type="button"
                className="text-[14px] font-semibold text-action hover:underline"
                onClick={() => setRiskFilter([])}
              >
                Clear filter
              </button>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3 text-[14px] text-text-meta">
            <span>
              {movedCount
                ? `${formatInteger(movedCount)} card${movedCount === 1 ? '' : 's'} moved this visit. `
                  + 'Nothing is saved — the board resets when you close the tab.'
                : 'Drag a card to another column, or use the "Move to" control on the card itself. '
                  + 'Nothing is saved.'}
            </span>
            {movedCount ? (
              <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'resetStatuses' })}>
                Reset board
              </Button>
            ) : null}
          </div>
        </CardBody>
      </Card>

      <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4 xl:items-stretch">
        {STATUSES.map((status) => {
          const cards = shown.filter((p) => p.live === status)
          const solid = statusSolid(status)
          const soft = statusSoft(status)
          const isOver = over === status
          return (
            <section
              key={status}
              onDragOver={(e) => { e.preventDefault(); setOver(status) }}
              onDragLeave={() => setOver((o) => (o === status ? null : o))}
              onDrop={(e) => {
                e.preventDefault()
                const id = e.dataTransfer.getData('text/plain')
                if (id) onMove(id, status)
                setOver(null)
                setDragging(null)
              }}
              aria-label={`${status} — ${countIn(status)} project${countIn(status) === 1 ? '' : 's'}`}
              className="flex min-w-0 flex-col rounded-brand border"
              style={{
                borderColor: isOver ? solid : 'var(--line)',
                borderWidth: isOver ? '2px' : '1px',
                background: soft,
              }}
            >
              <header
                className="rounded-t-[6px] px-3.5 py-2.5"
                style={{ background: solid, color: '#FFFFFF' }}
              >
                <p className="flex items-baseline justify-between gap-2">
                  <span className="font-serif text-[17.5px] font-semibold">{status}</span>
                  <span className="rounded-brand bg-white/25 px-2 py-0.5 text-[13.5px] font-semibold tabular-nums">
                    {formatInteger(countIn(status))}
                  </span>
                </p>
              </header>
              <p
                className="border-b px-3.5 py-2.5 text-[13.5px] leading-snug"
                style={{ borderColor: 'var(--line)', color: 'var(--text-main)' }}
              >
                {STATUS_MEANING[status]}
              </p>
              <div className="flex-1 space-y-3 overflow-y-auto p-3 xl:max-h-[640px]">
                {cards.length ? cards.map((p) => (
                  <ProjectCard
                    key={p.lever.id}
                    p={p}
                    status={status}
                    onMove={onMove}
                    dragging={dragging}
                    setDragging={setDragging}
                  />
                )) : (
                  <p className="rounded-brand border border-dashed px-3 py-6 text-center text-[13.5px] text-text-meta"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    {riskFilter.length && countIn(status)
                      ? 'Hidden by the risk filter.'
                      : 'Nothing here. Drop a card in.'}
                  </p>
                )}
              </div>
            </section>
          )
        })}
      </div>

      <section className="mt-8">
        <SectionHead title={<>Where the programme stands<InfoPoint term="control" /></>}>
          Counts follow the board, so they move as you do. Risk level is how likely the project is
          to slip, which is not the same thing as where it sits today.
        </SectionHead>
        <Card tone="alt">
          <CardBody>
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <div>
                <p className="font-semibold text-text-muted">By column</p>
                <ul className="mt-1.5 space-y-1">
                  {STATUSES.map((s) => (
                    <li key={s} className="flex items-center justify-between gap-3 text-[15px]">
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="inline-block h-[11px] w-[11px] rounded-[2px]"
                          style={{ background: statusSolid(s) }}
                        />
                        {s}
                      </span>
                      <span className="font-semibold tabular-nums">{formatInteger(countIn(s))}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-text-muted">By risk level</p>
                <ul className="mt-1.5 space-y-1">
                  {RISKS.map((r) => (
                    <li key={r} className="flex items-center justify-between gap-3 text-[15px]">
                      <span>{`${r} risk`}</span>
                      <span className="font-semibold tabular-nums">
                        {formatInteger(projects.filter((p) => p.risk === r).length)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardBody>
        </Card>
      </section>
    </>
  )
}
