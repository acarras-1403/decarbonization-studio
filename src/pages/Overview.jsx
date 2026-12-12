// Overview, spec Section 8 — now the front door to the whole path, not just a
// summary. It opens with the welcome and the seven-step process map, carries
// the gap-to-target dashboard up from the Decarbonization dashboard view, and
// only then shows the base year, the targets and the commitments.

import { Link } from 'react-router-dom'
import {
  BUCKETS, COMPANY, FLAG_THRESHOLD, NET_ZERO, NO_DEFORESTATION, REMOVALS_2024,
  STANDARDS_FOOTNOTE, SUPPLIER_ENGAGEMENT,
} from '../data/company.js'
import { HOTSPOTS } from '../data/hotspots.js'
import { LEVERS } from '../data/levers.js'
import { TRAINING_MODULES } from '../data/training.js'
import { useStudio } from '../lib/state.jsx'
import { editedFields } from '../lib/engine.js'
import {
  formatInteger, formatNumber, formatPercent, formatRate, formatYear,
} from '../lib/format.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import { PageHead, SectionHead, Stat, Verdict } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { NextStep, ProcessMap } from '../components/Journey.jsx'
import JourneyChart from '../components/charts/JourneyChart.jsx'
import ScopeDonut from '../components/charts/ScopeDonut.jsx'
import { statusSolid } from '../lib/palette.js'

const SERIES_STYLE = {
  s12: { colour: 'var(--action)', dash: null },
  s3nonflag: { colour: 'var(--text-muted)', dash: null },
  flag: { colour: 'var(--accent)', dash: '5 4' },
}

export default function Overview() {
  const { state, model } = useStudio()
  const last = model.years.length - 1
  const base = model.base
  const picked = state.selected.length

  const editedCount = LEVERS.filter((l) => editedFields(l, state.levers).length > 0).length
  const moduleCount = new Set(
    LEVERS.filter((l) => state.selected.includes(l.id))
      .flatMap((l) => (l.training || []).filter((id) => TRAINING_MODULES[id])),
  ).size
  const totalGap = model.gap.total

  // Each box reports what the data says about that step, not whether the
  // visitor has been there — nothing is stored between views.
  const states = {
    '/inventory': {
      label: `${formatInteger(HOTSPOTS.length)} hotspots, base year locked`,
    },
    '/levers': picked
      ? { done: true, label: `${formatInteger(picked)} of ${formatInteger(LEVERS.length)} selected` }
      : { label: 'Nothing selected yet — start here' },
    '/prioritisation': editedCount
      ? { done: true, label: `${formatInteger(editedCount)} lever${editedCount === 1 ? '' : 's'} edited` }
      : { label: 'Defaults in place, ready to change' },
    '/dashboard': picked
      ? {
        done: true,
        label: totalGap.met
          ? `Total target met, ${formatNumber(-totalGap.value)} tCO2e of headroom`
          : `Total shortfall ${formatNumber(totalGap.value)} tCO2e`,
      }
      : { label: 'Business as usual until you pick levers' },
    '/implementation': picked
      ? { done: true, label: `${formatInteger(picked)} project${picked === 1 ? '' : 's'} on the board` }
      : { label: 'No projects until levers are chosen' },
    '/training': moduleCount
      ? { done: true, label: `${formatInteger(moduleCount)} module${moduleCount === 1 ? '' : 's'} required` }
      : { label: 'No modules until levers are chosen' },
    '/method-sensitivity': model.restated
      ? {
        done: true,
        label: `${formatInteger(state.methods.length)} method change`
          + `${state.methods.length === 1 ? '' : 's'} applied, `
          + `${formatPercent(model.significance.cumulativePct)} significance`,
      }
      : { label: 'No restatement applied' },
  }

  return (
    <>
      <PageHead
        title="Welcome to your Decarbonization Studio"
        aside={(
          <p className="rounded-brand border border-line bg-surface px-3 py-2 text-[14px] text-text-meta">
            {`Base year ${COMPANY.baseYear} — target year ${COMPANY.targetYear}`}
          </p>
        )}
      >
        {`This is the whole path from ${COMPANY.name}'s ${formatNumber(model.original.total)} tCO2e `
          + 'footprint to a modelled 2032 strategy. Please work through the seven steps below in '
          + 'order — each one feeds the next, and the menu on the left is the same path. '
          + `${COMPANY.name} is a ${COMPANY.descriptor}; every figure in here is fictional.`}
      </PageHead>

      <NextStep from="/overview" />

      <section>
        <SectionHead title="Your seven steps">
          Click any box to go straight to that step. Each one tells you where it stands right now,
          so you can see what your choices have changed.
        </SectionHead>
        <ProcessMap states={states} />
      </section>

      <section className="mt-9">
        <SectionHead title={<>Your decarbonization dashboard<InfoPoint term="gap" /></>}>
          {picked
            ? `This is the short version, built from the ${formatInteger(picked)} lever`
              + `${picked === 1 ? '' : 's'} you have selected: modelled 2032 emissions against the `
              + '2032 target, per bucket. A shortfall means the plan does not get there yet. Open '
              + 'the full dashboard to see the pathway behind each number.'
            : 'Nothing is selected yet, so this reads the distance from business as usual to the '
              + 'target — the whole job, before any lever. Pick levers and every tile here moves.'}
        </SectionHead>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[...BUCKETS.map((b) => ({ id: b.id, name: b.name })), { id: 'total', name: 'Total' }].map((b) => {
            const gap = model.gap[b.id]
            const tone = gap.exact || gap.met ? statusSolid('On track') : statusSolid('At risk')
            return (
              <Link
                key={b.id} to="/dashboard"
                className="block rounded-brand border bg-surface px-4 py-3 no-underline hover:border-action"
                style={{ borderColor: 'var(--line)', borderLeft: `4px solid ${tone}` }}
              >
                <p className="text-[14px] font-semibold uppercase tracking-wide text-text-muted">{b.name}</p>
                <p className="mt-0.5 font-serif text-[23px] font-semibold leading-tight" style={{ color: tone }}>
                  {gap.exact ? 'Target met' : `${formatNumber(Math.abs(gap.value))} tCO2e`}
                </p>
                <p className="mt-1 text-[14px]" style={{ color: tone, fontWeight: 600 }}>
                  {gap.exact ? 'Modelled 2032 equals the target'
                    : gap.met ? 'Target met, with headroom' : 'Shortfall against the target'}
                </p>
                <p className="mt-1.5 text-[13.5px] font-semibold text-action">Open the full dashboard &rarr;</p>
              </Link>
            )
          })}
        </div>
        {!picked ? (
          <p className="mt-3 text-[15px] text-text-meta">
            {'No levers are selected, so the modelled pathway is business as usual. '}
            <Link to="/levers" className="font-semibold">Go and choose some</Link>
            {' and come back.'}
          </p>
        ) : null}
      </section>

      <section className="mt-9">
        <SectionHead title={<>Near-term targets to 2032<InfoPoint term="linearContraction" /></>}>
          These targets are not a choice. The SBTi method sets them from your base year, one rate
          per bucket, and everything else in this tool is about closing the distance to them.
          Revenue grows
          {` ${formatPercent(model.state.growth * 100)}`}
          {' a year, so intensity has to fall faster than absolute emissions.'}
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
                  <h3 className="text-[19px]">
                    {bucket.name}
                    <InfoPoint term="bucket" />
                  </h3>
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
                      <dt className="text-text-muted">
                        Required intensity reduction
                        <InfoPoint term="intensity" />
                      </dt>
                      <dd className="font-semibold text-action">
                        {`${formatRate(intensity.requiredPerYear)} per year`}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-text-muted">{`Intensity ${COMPANY.baseYear}`}</dt>
                      <dd>{`${formatNumber(intensity.base2024)} tCO2e per €M`}</dd>
                    </div>
                  </dl>
                  <p
                    className="border-t border-line pt-2 text-[14px] font-semibold"
                    style={{ color: statusSolid(gap.met ? 'On track' : 'At risk') }}
                  >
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
      </section>

      <section className="mt-9">
        <SectionHead title={<>Journey to 2032<InfoPoint term="bau" /></>}>
          Revenue climbs while every target line falls. That widening gap is the whole intensity
          challenge: emissions per million euros has to drop far faster than emissions themselves.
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

      <section className="mt-9">
        <SectionHead title="Where the emissions are today">
          {`This is your baseline: ${COMPANY.baseYear}, as reported, locked. Nothing you do in this `
            + 'tool changes it. Scope 1 and Scope 2 are the parts Garment Corp decides on its own, '
            + 'and together they are under a sixteenth of the footprint.'}
          <InfoPoint term="scope3" />
        </SectionHead>
        <Card>
          <CardBody>
            <ScopeDonut
              scope1={base.scope1} scope2={base.scope2} scope3={base.scope3} flag={base.flag}
            />
            <p className="mt-4 border-t border-line pt-3 text-[15px] text-text-meta">
              {'Those three arcs hide 22 hotspots. '}
              <Link to="/inventory" className="font-semibold">Open the inventory drill-down</Link>
              {' to see which ones actually carry the weight.'}
            </p>
          </CardBody>
        </Card>
      </section>

      <section className="mt-9">
        <SectionHead title="Commitments that sit alongside the targets">
          Three of these are required by the standard once FLAG crosses 20% of the footprint; the
          net-zero line is shown as text only, since long-term target setting is outside this tool.
        </SectionHead>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <h3 className="text-[19px]">
                FLAG check
                <InfoPoint term="flag" />
              </h3>
              <p className="text-[14px] text-text-meta">
                Emissions from the land behind the materials — the wool, the cotton, the viscose pulp.
              </p>
            </CardHeader>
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
                  ? 'FLAG is at or above 20% of the total, so a separate FLAG target is required — '
                    + 'it is not a choice.'
                  : 'FLAG has fallen below 20% of the total in this scenario. The FLAG target is '
                    + 'still shown, labelled voluntary.'}
                <InfoPoint term="flagThreshold" />
              </Verdict>
              <p className="border-t border-line pt-2 text-[14px] font-semibold text-text-muted">
                Split by LSRS category
                <InfoPoint term="lsrs" />
              </p>
              <ul className="space-y-1 text-[15px]">
                {Object.entries(base.flagByLsrs).map(([key, value]) => (
                  <li key={key} className="flex justify-between gap-3">
                    <span className="text-text-muted">
                      {key === 'luc' ? 'Land use change'
                        : key === 'lm_co2' ? 'Land management net biogenic CO2'
                          : 'Land management production emissions'}
                      {key === 'luc' ? <InfoPoint term="luc" /> : null}
                    </span>
                    <span className="font-semibold">{`${formatNumber(value)} tCO2e`}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-3 border-t border-line pt-1.5">
                  <span className="text-text-muted">
                    {REMOVALS_2024.label}
                    <InfoPoint term="removals" />
                  </span>
                  <span className="font-semibold">{formatInteger(REMOVALS_2024.value)}</span>
                </li>
              </ul>
              <p className="text-[14px] text-text-meta">{REMOVALS_2024.note}</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-[19px]">No-deforestation commitment</h3>
              <p className="text-[14px] text-text-meta">
                Required alongside a FLAG target. The only real cure for land use change is to stop
                buying from converted land.
              </p>
            </CardHeader>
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
            <CardHeader>
              <h3 className="text-[19px]">
                Supplier engagement
                <InfoPoint term="supplierCoverage" />
              </h3>
              <p className="text-[14px] text-text-meta">
                A target about relationships rather than tonnes: how much of your purchased-goods
                footprint sits with suppliers who have their own targets.
              </p>
            </CardHeader>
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
            <CardHeader>
              <h3 className="text-[19px]">Net zero</h3>
              <p className="text-[14px] text-text-meta">
                Noted, not modelled. Long-term target setting under the Net-Zero Standard is outside
                this tool.
              </p>
            </CardHeader>
            <CardBody>
              <Stat label="Long-term ambition" value={formatYear(NET_ZERO.year)} note="Shown as text only" />
              <p className="mt-2 max-w-prose text-[15px] text-text-meta">{NET_ZERO.text}</p>
            </CardBody>
          </Card>
        </div>
      </section>

      <p className="mt-9 max-w-prose border-t border-line pt-4 text-[14px] text-text-meta">
        {STANDARDS_FOOTNOTE}
      </p>
    </>
  )
}
