// Inventory hotspots, spec Section 8: a clickable drill-down with a
// breadcrumb, a FLAG view, the hotspot panel and the scenario sliders. The
// baseline itself is locked — the scenario never changes it.

import { useMemo, useState } from 'react'
import { COMPANY, REMOVALS_2024 } from '../data/company.js'
import { HOTSPOTS, LSRS } from '../data/hotspots.js'
import { useStudio } from '../lib/state.jsx'
import { buildTree, descendPath, isLeaf, nodeAt, trail } from '../lib/tree.js'
import { treemap } from '../components/charts/scales.js'
import { formatInteger, formatNumber, formatPercent } from '../lib/format.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import Button from '../components/ui/Button.jsx'
import { PageHead, SectionHead } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { NextStep } from '../components/Journey.jsx'
import HotspotPanel from '../components/HotspotPanel.jsx'

const W = 760
const H = 420

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="shrink-0">
      <rect x="2.5" y="6" width="9" height="6.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M4.6 6V4.4a2.4 2.4 0 0 1 4.8 0V6" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export default function Inventory() {
  const { state, dispatch, model } = useStudio()
  const [path, setPath] = useState([])
  const [flagView, setFlagView] = useState(false)
  const [openHotspot, setOpenHotspot] = useState(null)
  const [scenarioOpen, setScenarioOpen] = useState(false)

  const tree = useMemo(() => buildTree(model.base), [model.base])
  const current = nodeAt(tree, path)
  const crumbs = trail(tree, path)
  const children = current.children || []

  const blocks = useMemo(() => treemap(
    [...children].sort((a, b) => b.value - a.value).map((c) => ({ ...c })),
    { x: 0, y: 0, w: W, h: H },
  ), [children])

  function onBlock(node) {
    if (isLeaf(node)) setOpenHotspot(node.id)
    else setPath(descendPath(tree, path, node.id))
  }

  const flagShareOf = (node) => (node.value > 0 ? node.flag / node.value : 0)

  return (
    <>
      <PageHead
        title="Inventory hotspots"
        aside={(
          <span className="inline-flex items-center gap-2 rounded-brand border border-sage-dark bg-sage-light px-3 py-1.5 text-[14px] font-semibold text-text-muted">
            <LockIcon />
            Locked baseline
          </span>
        )}
      >
        This is your baseline — the base year footprint, as reported, locked.
        <InfoPoint term="scope3" />
        <Explainer className="mt-2">
          <p>
            {'Click any block to go a level deeper: total, scope, category, area, then a single '
              + 'hotspot. Open a hotspot and you will see the levers that act on it, and you can '
              + 'select them from right there. Nothing on this page is editable — the base year '
              + 'only moves when you restate it in Method sensitivity.'}
          </p>
        </Explainer>
      </PageHead>

      <NextStep from="/inventory" />

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[15px]">
            {crumbs.map((node, i) => (
              <span key={node.id} className="flex items-center gap-1.5">
                {i > 0 ? <span aria-hidden="true" className="text-text-meta">/</span> : null}
                {i === crumbs.length - 1 ? (
                  <span className="font-semibold text-text-main">{node.name}</span>
                ) : (
                  <button
                    type="button"
                    className="font-semibold text-action hover:underline"
                    onClick={() => setPath(path.slice(0, i))}
                  >
                    {node.name}
                  </button>
                )}
              </span>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            {path.length ? (
              <Button variant="secondary" size="sm" onClick={() => setPath(path.slice(0, -1))}>
                Up one level
              </Button>
            ) : null}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-brand border border-line px-3 py-1.5 text-[15px]">
              <input
                type="checkbox" checked={flagView}
                onChange={(e) => setFlagView(e.target.checked)}
              />
              FLAG view
            </label>
          </div>
        </CardHeader>
        <CardBody>
          <p className="mb-3 text-[15px] text-text-meta">
            {`${current.name} — ${formatNumber(current.value)} tCO2e, `
              + `${formatPercent((current.value / model.base.total) * 100)} of the total.`}
          </p>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" style={{ maxHeight: 520 }}>
            {blocks.map((b) => {
              const share = flagShareOf(b)
              const fill = flagView
                ? (share > 0 ? 'var(--accent)' : 'var(--surface-alt)')
                : 'var(--surface-alt)'
              const roomy = b.w > 92 && b.h > 48
              const tight = b.w > 54 && b.h > 26
              return (
                <g
                  key={b.id}
                  className="cursor-pointer"
                  onClick={() => onBlock(b)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBlock(b) } }}
                >
                  <rect
                    x={b.x + 1} y={b.y + 1} width={Math.max(0.5, b.w - 2)} height={Math.max(0.5, b.h - 2)}
                    fill={fill} stroke="var(--action)" strokeWidth="1" rx="3"
                  />
                  {flagView && share > 0 && share < 1 ? (
                    <rect
                      x={b.x + 1} y={b.y + 1} width={Math.max(0.5, (b.w - 2) * share)}
                      height={Math.max(0.5, b.h - 2)}
                      fill="var(--action)" fillOpacity="0.22" rx="3"
                    />
                  ) : null}
                  {roomy ? (
                    <>
                      {b.name.split(' ').reduce((lines, word) => {
                        const i = lines.length - 1
                        const limit = Math.max(8, Math.floor(b.w / 7.2))
                        if (lines[i] && (`${lines[i]} ${word}`).length <= limit) lines[i] += ` ${word}`
                        else lines.push(word)
                        return lines
                      }, []).slice(0, 3).map((line, k) => (
                        <text
                          key={line + k} x={b.x + 9} y={b.y + 20 + k * 13}
                          fontSize="12" fontWeight="600" fill="var(--ink)"
                        >
                          {line}
                        </text>
                      ))}
                      <text x={b.x + 9} y={b.y + b.h - 22} fontSize="12.5" fontWeight="600" fill="var(--action)">
                        {`${formatNumber(b.value)} tCO2e`}
                      </text>
                      <text x={b.x + 9} y={b.y + b.h - 8} fontSize="11" fill="var(--text-meta)">
                        {`${formatPercent((b.value / current.value) * 100)} of level — `
                          + `${formatPercent((b.value / model.base.total) * 100)} of total`}
                      </text>
                      {flagView && share > 0 ? (
                        <text x={b.x + b.w - 9} y={b.y + 20} textAnchor="end" fontSize="11" fontWeight="600" fill="var(--text-muted)">
                          {`FLAG ${formatPercent(share * 100)}`}
                        </text>
                      ) : null}
                    </>
                  ) : tight ? (
                    <>
                      <text x={b.x + 6} y={b.y + 15} fontSize="10.5" fontWeight="600" fill="var(--ink)">
                        {b.name.length > Math.floor(b.w / 6) ? `${b.name.slice(0, Math.max(3, Math.floor(b.w / 6) - 1))}…` : b.name}
                      </text>
                      <text x={b.x + 6} y={b.y + 26} fontSize="10" fill="var(--action)">
                        {formatNumber(b.value)}
                      </text>
                    </>
                  ) : (
                    <title>{`${b.name} — ${formatNumber(b.value)} tCO2e`}</title>
                  )}
                </g>
              )
            })}
          </svg>
          <ul className="mt-4 divide-y divide-line border-t border-line text-[15px]">
            {[...children].sort((a, b) => b.value - a.value).map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <button
                  type="button"
                  className="text-left font-semibold text-action hover:underline"
                  onClick={() => onBlock(c)}
                >
                  {c.name}
                </button>
                <span className="flex flex-wrap items-center gap-4 text-text-meta">
                  <span className="font-semibold text-text-main">{`${formatNumber(c.value)} tCO2e`}</span>
                  <span>{`${formatPercent((c.value / current.value) * 100)} of level`}</span>
                  <span>{`${formatPercent((c.value / model.base.total) * 100)} of total`}</span>
                  {c.flag > 0 ? <span>{`FLAG ${formatNumber(c.flag)}`}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      {flagView ? (
        <Card className="mt-4">
          <CardHeader><h3 className="text-[19px]">FLAG emissions by LSRS category</h3></CardHeader>
          <CardBody>
            <ul className="space-y-1.5 text-[15px]">
              {LSRS.map((l) => (
                <li key={l.id} className="flex justify-between gap-3">
                  <span className="text-text-muted">{l.name}</span>
                  <span className="font-semibold">
                    {`${formatNumber(model.base.flagByLsrs[l.id])} tCO2e — `
                      + `${formatPercent(model.base.flag > 0 ? (model.base.flagByLsrs[l.id] / model.base.flag) * 100 : 0)} of FLAG`}
                  </span>
                </li>
              ))}
              <li className="flex justify-between gap-3 border-t border-line pt-1.5">
                <span className="text-text-muted">{REMOVALS_2024.label}</span>
                <span className="font-semibold">{formatInteger(REMOVALS_2024.value)}</span>
              </li>
            </ul>
            <p className="mt-2 max-w-prose text-[14px] text-text-meta">{REMOVALS_2024.note}</p>
          </CardBody>
        </Card>
      ) : null}

      {openHotspot ? (
        <div className="mt-4">
          <HotspotPanel hotspotId={openHotspot} onClose={() => setOpenHotspot(null)} />
        </div>
      ) : null}

      <section className="mt-6">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[19px]">Run a scenario — the baseline stays locked</h3>
              <p className="text-[14px] text-text-meta">
                Scenario values feed every view and the PDF. They never change the locked baseline display.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {model.scenarioActive ? (
                <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'resetScenario' })}>
                  Reset scenario
                </Button>
              ) : null}
              <Button
                variant="quiet" size="sm"
                aria-expanded={scenarioOpen}
                onClick={() => setScenarioOpen((v) => !v)}
              >
                {scenarioOpen ? 'Hide sliders' : 'Show sliders'}
              </Button>
            </div>
          </CardHeader>
          {scenarioOpen ? (
            <CardBody className="space-y-5">
              <div>
                <label htmlFor="growth" className="font-semibold text-text-main">
                  Revenue growth
                </label>
                <div className="mt-1 flex items-center gap-4">
                  <input
                    id="growth" type="range" min="0" max="20" step="0.5"
                    value={state.growth * 100}
                    onChange={(e) => dispatch({ type: 'setGrowth', value: Number(e.target.value) / 100 })}
                    className="w-full max-w-md"
                  />
                  <span className="w-28 shrink-0 font-semibold text-action">
                    {`${formatPercent(state.growth * 100)} per year`}
                  </span>
                </div>
                <p className="mt-1 text-[14px] text-text-meta">
                  {`Revenue in ${COMPANY.targetYear}: €${formatNumber(model.revenue[model.revenue.length - 1])} million.`}
                </p>
              </div>
              <div>
                <p className="font-semibold text-text-main">Hotspot adjustment</p>
                <p className="mb-2 text-[14px] text-text-meta">
                  Each slider moves one hotspot between −50% and +50% of its baseline.
                </p>
                <div className="grid gap-x-8 gap-y-2.5 xl:grid-cols-2">
                  {HOTSPOTS.map((h) => {
                    const adj = Number(state.adjust[h.id] || 0)
                    return (
                      <div key={h.id} className="flex items-center gap-3">
                        <label htmlFor={`adj-${h.id}`} className="w-[190px] shrink-0 truncate text-[15px]" title={h.name}>
                          {h.name}
                        </label>
                        <input
                          id={`adj-${h.id}`} type="range" min="-50" max="50" step="5"
                          value={adj * 100}
                          onChange={(e) => dispatch({ type: 'setAdjust', id: h.id, value: Number(e.target.value) / 100 })}
                          className="min-w-0 flex-1"
                        />
                        <span className={[
                          'w-[132px] shrink-0 text-right text-[14px]',
                          adj === 0 ? 'text-text-meta' : 'font-semibold text-action',
                        ].join(' ')}>
                          {`${adj > 0 ? '+' : ''}${formatPercent(adj * 100, 0)} — `
                            + `${formatNumber(model.base.byHotspot[h.id].total)}`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </CardBody>
          ) : null}
        </Card>
      </section>

      <section className="mt-6">
        <SectionHead title={<>Locked baseline, as reported<InfoPoint term="scenario" /></>}>
          The figures below never move. Method restatements and scenarios are shown against them.
        </SectionHead>
        <Card tone="alt">
          <CardBody>
            <dl className="grid gap-x-8 gap-y-1.5 text-[15px] sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Scope 1', model.original.scope1],
                ['Scope 2', model.original.scope2],
                ['Scope 3', model.original.scope3],
                ['Total', model.original.total],
                ['Scope 1+2', model.original.buckets.s12],
                ['Scope 3 non-FLAG', model.original.buckets.s3nonflag],
                ['FLAG', model.original.buckets.flag],
                [REMOVALS_2024.label, REMOVALS_2024.value],
              ].map(([label, v]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-text-muted">{label}</dt>
                  <dd className="font-semibold">{formatNumber(v)}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>
      </section>
    </>
  )
}
