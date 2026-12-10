// Overview, spec Section 8: where Garment Corp stands, where it must be by
// 2032, and how steep the journey is. Every card links to the view behind it.

import { Link } from 'react-router-dom'
import {
  BUCKETS, COMPANY, FLAG_THRESHOLD, NET_ZERO, NO_DEFORESTATION, REMOVALS_2024,
  STANDARDS_FOOTNOTE, SUPPLIER_ENGAGEMENT,
} from '../data/company.js'
import { useStudio } from '../lib/state.jsx'
import {
  formatInteger, formatNumber, formatPercent, formatRate, formatYear,
} from '../lib/format.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import { Empty, PageHead, SectionHead, Stat, Verdict } from '../components/ui/Section.jsx'
import JourneyChart from '../components/charts/JourneyChart.jsx'
import ScopeBar from '../components/charts/ScopeBar.jsx'

const SERIES_STYLE = {
  s12: { colour: 'var(--action)', dash: null },
  s3nonflag: { colour: 'var(--text-muted)', dash: null },
  flag: { colour: 'var(--accent)', dash: '5 4' },
}

export default function Overview() {
  const { model } = useStudio()
  const last = model.years.length - 1
  const base = model.base

  return (
    <>
      <PageHead
        title="Overview"
        aside={(
          <p className="rounded-brand border border-line bg-surface px-3 py-2 text-[14px] text-text-meta">
            {`Base year ${COMPANY.baseYear} — target year ${COMPANY.targetYear}`}
          </p>
        )}
      >
        {`${COMPANY.name} is a ${COMPANY.descriptor}. ${COMPANY.profile}`}
      </PageHead>

      <SectionHead title="Near-term targets to 2032">
        Linear absolute contraction from the base year in force. Revenue grows
        {` ${formatPercent(model.state.growth * 100)}`} a year, so intensity must fall faster than
        absolute emissions.
      </SectionHead>
      <div className="grid gap-4 lg:grid-cols-3">
        {BUCKETS.map((bucket) => {
          const baseValue = base.buckets[bucket.id]
          const target = model.targets[bucket.id][last]
          const reduction = baseValue - target
          const intensity = model.intensity[bucket.id]
          const gap = model.gap[bucket.id]
          return (
            <Card key={bucket.id}>
              <CardHeader>
                <h3 className="text-[19px]">{bucket.name}</h3>
                <p className="text-[14px] text-text-meta">{`${bucket.ambition} — ${bucket.note}`}</p>
              </CardHeader>
              <CardBody className="space-y-2.5">
                <dl className="space-y-1.5 text-[15px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Base {COMPANY.baseYear}</dt>
                    <dd className="font-semibold">{`${formatNumber(baseValue)} tCO2e`}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Target {COMPANY.targetYear}</dt>
                    <dd className="font-semibold">{`${formatNumber(target)} tCO2e`}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Absolute reduction required</dt>
                    <dd className="font-semibold">
                      {`${formatPercent((reduction / baseValue) * 100)} — ${formatNumber(reduction)} tCO2e`}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-line pt-1.5">
                    <dt className="text-text-muted">Required intensity reduction</dt>
                    <dd className="font-semibold text-action">
                      {`${formatRate(intensity.requiredPerYear)} per year`}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">{`Intensity ${COMPANY.baseYear}`}</dt>
                    <dd>{`${formatNumber(intensity.base2024)} tCO2e per €M`}</dd>
                  </div>
                </dl>
                <p className="border-t border-line pt-2 text-[14px] text-text-meta">
                  {gap.met
                    ? `Target met with ${formatNumber(-gap.value)} tCO2e headroom on the selected levers.`
                    : `Shortfall of ${formatNumber(gap.value)} tCO2e on the selected levers.`}
                </p>
                <Link to="/dashboard" className="inline-block text-[15px] font-semibold">
                  Open in the dashboard
                </Link>
              </CardBody>
            </Card>
          )
        })}
      </div>

      <section className="mt-8">
        <SectionHead title="Journey to 2032">
          Revenue rises while every target line falls. The distance between the two is the
          intensity challenge.
        </SectionHead>
        <Card>
          <CardBody>
            <JourneyChart
              years={model.years}
              revenue={model.revenue}
              series={BUCKETS.map((b) => ({
                id: b.id,
                name: b.name,
                values: model.targets[b.id],
                ...SERIES_STYLE[b.id],
              }))}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {BUCKETS.map((b) => (
                <Stat
                  key={b.id}
                  tone="alt"
                  label={`${b.name} intensity target`}
                  value={formatNumber(model.intensity[b.id].target2032)}
                  unit="tCO2e per €M"
                  note={`Down from ${formatNumber(model.intensity[b.id].base2024)} in ${COMPANY.baseYear}, `
                    + `a fall of ${formatRate(model.intensity[b.id].requiredPerYear)} a year`}
                />
              ))}
            </div>
          </CardBody>
        </Card>
      </section>

      <section className="mt-8">
        <SectionHead title="Emissions by scope">
          {`Base year ${COMPANY.baseYear}, ${formatNumber(base.total)} tCO2e in total. `
            + 'Scope 2 is reported market-based.'}
        </SectionHead>
        <Card>
          <CardBody>
            <ScopeBar
              scope1={base.scope1} scope2={base.scope2} scope3={base.scope3} flag={base.flag}
            />
            <p className="mt-3 text-[15px] text-text-meta">
              <Link to="/inventory">Open the inventory drill-down</Link>
              {' to see the hotspots behind these totals.'}
            </p>
          </CardBody>
        </Card>
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><h3 className="text-[19px]">FLAG check</h3></CardHeader>
          <CardBody className="space-y-2">
            <Stat
              label="FLAG share of total"
              value={formatPercent(base.flagShareOfTotal * 100)}
              note={`${formatNumber(base.flag)} tCO2e of ${formatNumber(base.total)} tCO2e, `
                + `against a ${formatPercent(FLAG_THRESHOLD * 100, 0)} threshold`}
            />
            <Verdict
              ok={base.flagRequired}
              okLabel="FLAG target required"
              failLabel="FLAG target not required"
            >
              {base.flagRequired
                ? 'FLAG emissions are at or above 20% of the total, so a separate FLAG target is required.'
                : 'FLAG emissions have fallen below 20% of the total in this scenario. The FLAG target is '
                  + 'still shown, labelled voluntary.'}
            </Verdict>
            <ul className="space-y-1 border-t border-line pt-2 text-[15px]">
              {Object.entries(base.flagByLsrs).map(([key, value]) => (
                <li key={key} className="flex justify-between gap-3">
                  <span className="text-text-muted">
                    {key === 'luc' ? 'Land use change'
                      : key === 'lm_co2' ? 'Land management net biogenic CO2'
                        : 'Land management production emissions'}
                  </span>
                  <span className="font-semibold">{`${formatNumber(value)} tCO2e`}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3 border-t border-line pt-1.5">
                <span className="text-text-muted">{REMOVALS_2024.label}</span>
                <span className="font-semibold">{formatInteger(REMOVALS_2024.value)}</span>
              </li>
            </ul>
            <p className="text-[14px] text-text-meta">{REMOVALS_2024.note}</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><h3 className="text-[19px]">No-deforestation commitment</h3></CardHeader>
          <CardBody>
            <dl className="space-y-2 text-[15px]">
              <div>
                <dt className="font-semibold text-text-muted">Commodities in scope</dt>
                <dd>{NO_DEFORESTATION.commodities}</dd>
              </div>
              <div>
                <dt className="font-semibold text-text-muted">Deforestation and conversion cutoff</dt>
                <dd>{NO_DEFORESTATION.cutoff}</dd>
              </div>
              <div>
                <dt className="font-semibold text-text-muted">Target date</dt>
                <dd>{NO_DEFORESTATION.targetDate}</dd>
                <dd className="text-[14px] text-text-meta">{NO_DEFORESTATION.targetBasis}</dd>
              </div>
              <div>
                <dt className="font-semibold text-text-muted">Status</dt>
                <dd>{NO_DEFORESTATION.status}</dd>
              </div>
              <div>
                <dt className="font-semibold text-text-muted">Framework</dt>
                <dd>{NO_DEFORESTATION.framework}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><h3 className="text-[19px]">Supplier engagement</h3></CardHeader>
          <CardBody className="space-y-2">
            <Stat
              label="Modelled coverage in 2031"
              value={formatPercent(model.supplier.modelledFinal, 0)}
              note={`From ${formatPercent(SUPPLIER_ENGAGEMENT.baseShare, 0)} in ${COMPANY.baseYear}, `
                + `against a ${formatPercent(SUPPLIER_ENGAGEMENT.targetShare, 0)} target by `
                + `${SUPPLIER_ENGAGEMENT.targetYear}`}
            />
            <Verdict ok={model.supplier.met}>
              {model.supplier.met
                ? 'The selected supplier engagement levers reach the target.'
                : `Short of the target by ${formatPercent(model.supplier.shortfall, 0)} of Category 1 emissions.`}
            </Verdict>
            <p className="text-[14px] text-text-meta">{SUPPLIER_ENGAGEMENT.basis}</p>
            <Link to="/dashboard" className="inline-block text-[15px] font-semibold">
              See the coverage path
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><h3 className="text-[19px]">Net zero</h3></CardHeader>
          <CardBody>
            <Stat label="Long-term ambition" value={formatYear(NET_ZERO.year)} note="Shown as text only" />
            <p className="mt-2 max-w-prose text-[15px] text-text-meta">{NET_ZERO.text}</p>
          </CardBody>
        </Card>
      </div>

      <section className="mt-8">
        <SectionHead title="Gap to 2032 target with selected levers">
          {model.state.selected.length
            ? `${formatInteger(model.state.selected.length)} lever`
              + `${model.state.selected.length === 1 ? '' : 's'} selected.`
            : 'No levers selected yet, so the modelled pathway is business as usual.'}
        </SectionHead>
        {model.state.selected.length === 0 ? (
          <Empty title="No levers selected">
            <p>The gap below is the full distance from business as usual to the target.</p>
            <Link to="/levers" className="mt-2 inline-block font-semibold">Open the lever library</Link>
          </Empty>
        ) : null}
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[...BUCKETS.map((b) => ({ id: b.id, name: b.name })), { id: 'total', name: 'Total' }].map((b) => {
            const gap = model.gap[b.id]
            return (
              <Link
                key={b.id} to="/dashboard"
                className="block rounded-brand border border-line bg-surface px-4 py-3 no-underline hover:border-action"
              >
                <p className="text-[14px] font-semibold uppercase tracking-wide text-text-muted">{b.name}</p>
                <p className="mt-0.5 font-serif text-[23px] font-semibold leading-tight text-action">
                  {gap.exact ? 'Target met' : `${formatNumber(Math.abs(gap.value))} tCO2e`}
                </p>
                <p className="mt-1 text-[14px] text-text-meta">
                  {gap.exact ? 'Modelled 2032 equals the target.'
                    : gap.met ? 'Target met, with headroom' : 'Shortfall against the target'}
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      <p className="mt-8 max-w-prose border-t border-line pt-4 text-[14px] text-text-meta">
        {STANDARDS_FOOTNOTE}
      </p>
    </>
  )
}
