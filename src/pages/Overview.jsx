// Overview, spec Section 8 — the front door to the whole path.
//
// Session 3 cut it back: the gap-to-target tiles were removed at the builder's
// request (the full dashboard is step 4 of the journey, and the verdict now
// rides on each target card instead), the target cards moved under the journey
// chart and open on click rather than showing everything at once, and the
// commitments start closed. What is left is: welcome, the path, the journey to
// 2032 with its targets, the base year, and the commitments.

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
import { statusSolid } from '../lib/palette.js'
import Card, { CardBody } from '../components/ui/Card.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import Disclosure from '../components/ui/Disclosure.jsx'
import { PageHead, SectionHead, Stat, Verdict } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { ProcessMap } from '../components/Journey.jsx'
import Diagnosis, { Requirement } from '../components/Diagnosis.jsx'
import JourneyChart from '../components/charts/JourneyChart.jsx'
import ScopeDonut from '../components/charts/ScopeDonut.jsx'

const SERIES_STYLE = {
  s12: { colour: 'var(--action)', dash: null },
  s3nonflag: { colour: 'var(--text-muted)', dash: null },
  flag: { colour: 'var(--accent)', dash: '5 4' },
}

/** The coloured verdict that rides on a collapsed target card. */
function GapBadge({ gap }) {
  const tone = statusSolid(gap.met || gap.exact ? 'On track' : 'At risk')
  return (
    <span
      className="inline-flex items-center rounded-brand px-2 py-0.5 text-[13px] font-semibold text-white"
      style={{ background: tone }}
    >
      {gap.exact ? 'On target'
        : gap.met ? `Met, ${formatNumber(-gap.value)} tCO2e spare`
          : `Short by ${formatNumber(gap.value)} tCO2e`}
    </span>
  )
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
          + 'footprint to a modelled 2032 strategy. Please go through the steps below in order.'}
        <Explainer className="mt-2">
          <p>
            {'Each step feeds the next, and the menu on the left is the same path, so you can '
              + 'come back to any of them. Nothing is saved: closing the tab discards every edit '
              + `and restores the defaults. ${COMPANY.name} is a ${COMPANY.descriptor}; every `
              + 'figure in here is fictional.'}
          </p>
        </Explainer>
      </PageHead>

      <section>
        <SectionHead title="Your seven steps">
          Click any box to go straight to that step. Each one tells you where it stands right now,
          so you can see what your choices have changed.
        </SectionHead>
        <ProcessMap states={states} />
      </section>

      <section className="mt-9">
        <SectionHead title={<>Journey to 2032<InfoPoint term="linearContraction" /></>}>
          Revenue climbs while every target line falls.
        </SectionHead>
        <Explainer className="mb-3" label="Why that gap matters">
          <p>
            {'That widening gap is the whole intensity challenge: emissions per million euros has '
              + 'to drop far faster than emissions themselves, because the business is growing '
              + `underneath them. Revenue grows ${formatPercent(model.state.growth * 100)} a year `
              + 'in this model, and each target line falls by a fixed share of the 2024 base every '
              + 'year to 2032.'}
          </p>
        </Explainer>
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
          </CardBody>
        </Card>

        <p className="mb-3 mt-5 max-w-prose text-[15px] text-text-meta">
          Those three lines are your targets, and they are not a choice — the SBTi method sets them
          from your base year, one rate per bucket. Open a card for the arithmetic behind it.
          <InfoPoint term="bucket" />
        </p>
        <div className="grid gap-3 lg:grid-cols-3">
          {BUCKETS.map((bucket) => {
            const baseValue = base.buckets[bucket.id]
            const target = model.targets[bucket.id][last]
            const reduction = baseValue - target
            const intensity = model.intensity[bucket.id]
            const gap = model.gap[bucket.id]
            return (
              <Disclosure
                key={bucket.id}
                title={bucket.name}
                badge={<GapBadge gap={gap} />}
                summary={`${formatNumber(baseValue)} tCO2e in ${COMPANY.baseYear} down to `
                  + `${formatNumber(target)} tCO2e by ${COMPANY.targetYear}. `
                  + `${bucket.ambition} — ${bucket.note}`}
                accent={statusSolid(gap.met || gap.exact ? 'On track' : 'At risk')}
              >
                <dl className="space-y-1.5 text-[15px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">{`Base ${COMPANY.baseYear}`}</dt>
                    <dd className="font-semibold">{`${formatNumber(baseValue)} tCO2e`}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">{`Target ${COMPANY.targetYear}`}</dt>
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
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">{`Intensity target ${COMPANY.targetYear}`}</dt>
                    <dd>{`${formatNumber(intensity.target2032)} tCO2e per €M`}</dd>
                  </div>
                </dl>
                <Diagnosis className="mt-3" diagnosis={model.diagnosis[bucket.id]} />
                <Link to="/dashboard" className="mt-2.5 inline-block text-[15px] font-semibold">
                  See the pathway behind this &rarr;
                </Link>
              </Disclosure>
            )
          })}
        </div>
      </section>

      <section className="mt-9">
        <SectionHead title="Where the emissions are today">
          {`This is your baseline: ${COMPANY.baseYear}, as reported, locked.`}
          <InfoPoint term="scope3" />
        </SectionHead>
        <Explainer className="mb-3" label="What the donut is telling you">
          <p>
            {'Nothing you do in this tool changes these figures. Scope 1 and Scope 2 are the parts '
              + 'Garment Corp decides on its own, and together they are under a sixteenth of the '
              + 'footprint — which is why almost every lever in here points at someone else\'s '
              + 'factory, farm or fleet.'}
          </p>
        </Explainer>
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
          Open any of them for the detail.
        </SectionHead>
        <Explainer className="mb-3" label="Why these four, and not others">
          <p>
            {'Three of them are required by the standard once FLAG crosses 20% of the footprint: '
              + 'a FLAG target, no deforestation on the FLAG commodities, and supplier engagement '
              + 'on Category 1. The net-zero line is text only, since long-term target setting '
              + 'sits outside this tool.'}
          </p>
        </Explainer>
        <div className="grid gap-3 lg:grid-cols-2">
          <Disclosure
            title="FLAG check"
            badge={(
              <span
                className="inline-flex items-center rounded-brand px-2 py-0.5 text-[13px] font-semibold text-white"
                style={{ background: statusSolid(base.flagRequired ? 'At risk' : 'On track') }}
              >
                {base.flagRequired ? 'FLAG target required' : 'Not required'}
              </span>
            )}
            summary={`FLAG is ${formatPercent(base.flagShareOfTotal * 100)} of the total, against a `
              + `${formatPercent(FLAG_THRESHOLD * 100, 0)} threshold — emissions from the land `
              + 'behind the wool, the cotton and the viscose pulp.'}
          >
            <Stat
              label="FLAG share of total"
              value={formatPercent(base.flagShareOfTotal * 100)}
              note={`${formatNumber(base.flag)} tCO2e of ${formatNumber(base.total)} tCO2e`}
            />
            <div className="mb-2.5 mt-2.5">
              <Verdict
                ok={base.flagRequired}
                okLabel="FLAG target required"
                failLabel="FLAG target not required"
              >
                {base.flagRequired
                  ? 'Not a choice — see why below.'
                  : 'FLAG has fallen below 20% of the total in this scenario. The FLAG target is '
                    + 'still shown, labelled voluntary.'}
                <InfoPoint term="flagThreshold" />
              </Verdict>
            </div>
            {model.diagnosis.flag.requirement ? (
              <Requirement requirement={model.diagnosis.flag.requirement} />
            ) : null}
            <p className="mt-2.5 border-t border-line pt-2 text-[14px] font-semibold text-text-muted">
              Split by LSRS category
              <InfoPoint term="lsrs" />
            </p>
            <ul className="mt-1 space-y-1 text-[15px]">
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
            <p className="mt-1 text-[14px] text-text-meta">{REMOVALS_2024.note}</p>
          </Disclosure>

          <Disclosure
            title="No-deforestation commitment"
            summary={`${NO_DEFORESTATION.commodities} Cutoff ${NO_DEFORESTATION.cutoff}, `
              + `target date ${NO_DEFORESTATION.targetDate}.`}
          >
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
            <p className="mt-2 max-w-prose text-[14.5px] text-text-meta">
              Required alongside a FLAG target. The only real cure for land use change is to stop
              buying from converted land.
            </p>
          </Disclosure>

          <Disclosure
            title="Supplier engagement"
            badge={(
              <span
                className="inline-flex items-center rounded-brand px-2 py-0.5 text-[13px] font-semibold text-white"
                style={{ background: statusSolid(model.supplier.met ? 'On track' : 'At risk') }}
              >
                {model.supplier.met ? 'Target met' : 'Short of target'}
              </span>
            )}
            summary={`${formatPercent(model.supplier.modelledFinal, 0)} of Category 1 emissions `
              + `covered by ${SUPPLIER_ENGAGEMENT.targetYear} on the selected levers, against a `
              + `${formatPercent(SUPPLIER_ENGAGEMENT.targetShare, 0)} target.`}
          >
            <Stat
              label="Modelled coverage in 2031"
              value={formatPercent(model.supplier.modelledFinal, 0)}
              note={`From ${formatPercent(SUPPLIER_ENGAGEMENT.baseShare, 0)} in ${COMPANY.baseYear}, `
                + `against a ${formatPercent(SUPPLIER_ENGAGEMENT.targetShare, 0)} target by `
                + `${SUPPLIER_ENGAGEMENT.targetYear}`}
            />
            <Diagnosis
              className="mt-2.5"
              diagnosis={model.diagnosis.supplier}
              okLabel="Coverage target met"
              failLabel="Short of coverage target"
            />
            <p className="mt-2 text-[14px] text-text-meta">
              {SUPPLIER_ENGAGEMENT.basis}
              <InfoPoint term="supplierCoverage" />
            </p>
            <Link to="/dashboard" className="mt-1.5 inline-block text-[15px] font-semibold">
              See the coverage path &rarr;
            </Link>
          </Disclosure>

          <Disclosure
            title="Net zero"
            summary={`Long-term ambition ${formatYear(NET_ZERO.year)}, shown as text only. Noted, `
              + 'not modelled.'}
          >
            <Stat label="Long-term ambition" value={formatYear(NET_ZERO.year)} note="Shown as text only" />
            <p className="mt-2 max-w-prose text-[15px] text-text-meta">{NET_ZERO.text}</p>
          </Disclosure>
        </div>
      </section>

      <p className="mt-9 max-w-prose border-t border-line pt-4 text-[14px] text-text-meta">
        {STANDARDS_FOOTNOTE}
      </p>
    </>
  )
}
