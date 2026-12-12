// Method sensitivity, spec Section 8: separate physical change from method
// change, and show the rebaselining risk. Any toggle here replaces the base
// year everywhere — targets, BAU, pathway and PDF.

import { useState } from 'react'
import { COMPANY, SIGNIFICANCE_THRESHOLD } from '../data/company.js'
import { HOTSPOT_BY_ID } from '../data/hotspots.js'
import { METHOD_EXPLANATION, METHOD_ITEMS } from '../data/methodItems.js'
import { useStudio } from '../lib/state.jsx'
import { methodMessage } from '../lib/engine.js'
import { formatNumber, formatPercent, formatSigned } from '../lib/format.js'
import { statusSolid } from '../lib/palette.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import Button from '../components/ui/Button.jsx'
import { PageHead, SectionHead, Stat, Verdict } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { NextStep } from '../components/Journey.jsx'
import Diagnosis from '../components/Diagnosis.jsx'
import BridgeChart from '../components/charts/BridgeChart.jsx'

function Meter({ value, threshold, above }) {
  const scale = Math.max(threshold * 2.4, value * 1.15, 12)
  const pct = (v) => `${Math.min(100, (v / scale) * 100)}%`
  return (
    <div>
      <div className="relative mb-1 h-4">
        <span
          className="absolute whitespace-nowrap text-[12.5px] font-semibold text-ink"
          style={{ left: pct(threshold), transform: 'translateX(-50%)' }}
        >
          {`${formatPercent(threshold, 0)} threshold`}
        </span>
      </div>
      <div className="relative h-7 w-full rounded-brand border border-line bg-surface">
        <div
          className="absolute inset-y-0 left-0 rounded-l-brand"
          style={{ width: pct(value), background: above ? statusSolid('At risk') : 'var(--accent)' }}
        />
        <div
          className="absolute inset-y-0 w-0 border-l-2 border-dashed border-ink"
          style={{ left: pct(threshold) }}
          aria-hidden="true"
        />
      </div>
      <p className="mt-1.5 font-semibold text-text-main">
        {`Cumulative effect: ${formatPercent(value)} of the original base`}
      </p>
    </div>
  )
}

function MessageBox({ text }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="rounded-brand border border-line bg-surface-alt px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-text-muted">Client communication</p>
        <Button variant="secondary" size="sm" onClick={copy}>
          {copied ? 'Copied' : 'Copy message'}
        </Button>
      </div>
      <p className="mt-2 max-w-prose text-[15px] text-text-main">{text}</p>
    </div>
  )
}

export default function MethodSensitivity() {
  const { state, dispatch, model } = useStudio()
  const sig = model.significance
  const originalTotal = model.original.total

  return (
    <>
      <PageHead title="Method sensitivity">
        {'Not every change in a footprint is a real change. Switch an item on below and watch '
          + 'the base year restate and every target move with it.'}
        <InfoPoint term="restatement" />
        <Explainer className="mt-2">
          <p>
            {'This section separates what Garment Corp actually did from how it was measured. A '
              + 'method change moves the number without a tonne of emissions changing hands, so '
              + 'the base year has to be restated rather than counted as progress. Each item '
              + 'looks small on its own; together they cross the 5% line where the SBTi requires '
              + 'a recalculation, which is the point.'}
          </p>
        </Explainer>
      </PageHead>

      <NextStep from="/method-sensitivity" />

      <Explainer className="mb-5" tone="boxed" label="Why a restatement is not progress">
        <p>{METHOD_EXPLANATION}</p>
      </Explainer>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label={`Original ${COMPANY.baseYear} base`} value={formatNumber(originalTotal)} unit="tCO2e"
          note="Locked, as reported"
        />
        <Stat
          label={`Base ${COMPANY.baseYear} in force`} value={formatNumber(model.base.total)} unit="tCO2e"
          note={model.restated
            ? `${state.methods.length} method change${state.methods.length === 1 ? '' : 's'} applied`
            : 'No restatement applied'}
          tone={model.restated ? 'alt' : 'plain'}
        />
        <Stat
          label="Cumulative significance" value={formatPercent(sig.cumulativePct)}
          note={`Against a ${formatPercent(SIGNIFICANCE_THRESHOLD, 0)} threshold`}
        />
        <Stat
          label={`Modelled ${COMPANY.targetYear}`} value={formatNumber(model.gap.total.modelled)} unit="tCO2e"
          note={`Total target ${formatNumber(model.gap.total.target)} tCO2e`}
        />
      </div>

      <Card className="mb-6">
        <CardHeader><h3 className="text-[19px]">Significance meter</h3></CardHeader>
        <CardBody className="space-y-3">
          <Meter value={sig.cumulativePct} threshold={SIGNIFICANCE_THRESHOLD} above={sig.above} />
          <Verdict
            ok={!sig.above}
            okLabel="Below threshold"
            failLabel="Above threshold"
            severe
          >
            {sig.above
              ? 'Base year and targets must be recalculated.'
              : 'No recalculation required on the items applied.'}
          </Verdict>
          <Diagnosis
            diagnosis={model.diagnosis.significance}
            okLabel="Below threshold"
            failLabel="Recalculation required"
            actionsLabel="What this obliges you to do"
          />
        </CardBody>
      </Card>

      <Card className="mb-6">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[19px]">Method changes</h3>
          {model.restated ? (
            <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'resetMethods' })}>
              Clear all restatements
            </Button>
          ) : null}
        </CardHeader>
        <CardBody className="overflow-x-auto px-0 py-0">
          <table className="w-full min-w-[980px] text-[14px]">
            <caption className="sr-only">Method sensitivity items and their effect on the base year</caption>
            <thead>
              <tr className="border-b border-granate bg-sage-light text-left">
                <th scope="col" className="px-3 py-2.5 font-semibold">Apply</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Id</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Method change</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Affected hotspots</th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">Effect on the base</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Recommended action</th>
              </tr>
            </thead>
            <tbody>
              {METHOD_ITEMS.map((item) => {
                const s = sig.items[item.id]
                const applied = state.methods.includes(item.id)
                return (
                  <tr key={item.id} className={[
                    'border-b border-line align-top',
                    applied ? 'bg-surface-alt' : 'bg-surface',
                  ].join(' ')}>
                    <td className="px-3 py-3">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox" checked={applied}
                          aria-label={`Apply restatement ${item.id}`}
                          onChange={() => dispatch({ type: 'toggleMethod', id: item.id })}
                        />
                        <span className="text-[13px] font-semibold text-text-muted">
                          {applied ? 'Applied' : 'Off'}
                        </span>
                      </label>
                    </td>
                    <td className="px-3 py-3 font-semibold text-action">{item.id}</td>
                    <td className="max-w-[260px] px-3 py-3 font-semibold text-text-main">{item.change}</td>
                    <td className="max-w-[190px] px-3 py-3 text-text-meta">
                      {item.hotspots.map((id) => HOTSPOT_BY_ID[id].name).join(', ')}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span className="block font-semibold">{`${formatSigned(s.signed)} tCO2e`}</span>
                      <span className="block text-[13px] text-text-meta">
                        {`${formatPercent(s.pct)} of the original base`}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-text-meta">{item.effectLabel}</span>
                    </td>
                    <td className="max-w-[260px] px-3 py-3 text-text-main">{item.action}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-granate bg-surface font-semibold">
                <td className="px-3 py-3" colSpan={4}>
                  {`Applied: ${state.methods.length} of ${METHOD_ITEMS.length}`}
                </td>
                <td className="px-3 py-3 text-right">
                  <span className="block">{`${formatSigned(model.bridge.restated - originalTotal)} tCO2e`}</span>
                  <span className="block text-[13px] font-normal text-text-meta">
                    {`${formatPercent(sig.cumulativePct)} cumulative`}
                  </span>
                </td>
                <td className="px-3 py-3 font-normal text-text-meta">
                  {sig.above ? 'Recalculate base year and targets' : 'No recalculation required'}
                </td>
              </tr>
            </tfoot>
          </table>
        </CardBody>
      </Card>

      <section className="mb-6">
        <SectionHead title={<>Method change against physical change<InfoPoint term="significance" /></>}>
          {`From the original ${COMPANY.baseYear} base, through the applied method items to the `
            + `restated base, then through physical change to the modelled ${COMPANY.targetYear}.`}
        </SectionHead>
        <Card>
          <CardBody>
            <BridgeChart bridge={model.bridge} />
          </CardBody>
        </Card>
      </section>

      {state.methods.length ? (
        <section>
          <SectionHead title="What to tell the client">
            One message per applied item, with the live figures filled in.
          </SectionHead>
          <div className="space-y-4">
            {METHOD_ITEMS.filter((item) => state.methods.includes(item.id)).map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <h4 className="text-[18px]">{`${item.id} — ${item.change}`}</h4>
                </CardHeader>
                <CardBody>
                  <MessageBox text={methodMessage(item, model, (v) => formatNumber(v))} />
                </CardBody>
              </Card>
            ))}
          </div>
        </section>
      ) : (
        <p className="rounded-brand border border-line bg-surface-alt px-4 py-5 text-[15px] text-text-meta">
          Apply a method change to see the client communication message for it, with the restated
          figure filled in.
        </p>
      )}
    </>
  )
}
