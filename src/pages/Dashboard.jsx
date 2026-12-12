// Decarbonization dashboard, spec Section 8: the chosen levers modelled
// against the targets, with the 2032 gap, the wedge view and supplier
// engagement coverage.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BUCKETS, COMPANY, SUPPLIER_ENGAGEMENT } from '../data/company.js'
import { useStudio } from '../lib/state.jsx'
import { formatInteger, formatNumber, formatPercent, formatRate } from '../lib/format.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import { Empty, PageHead, SectionHead, Stat, Verdict } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import { NextStep } from '../components/Journey.jsx'
import Diagnosis from '../components/Diagnosis.jsx'
import PathwayChart from '../components/charts/PathwayChart.jsx'
import WedgeChart from '../components/charts/WedgeChart.jsx'
import CoverageChart from '../components/charts/CoverageChart.jsx'

const VIEWS = [
  ...BUCKETS.map((b) => ({ id: b.id, name: b.name })),
  { id: 'total', name: 'Total' },
]

export default function Dashboard() {
  const { state, model } = useStudio()
  const navigate = useNavigate()
  const [bucket, setBucket] = useState('total')
  const last = model.years.length - 1
  const gap = model.gap[bucket]
  const intensity = model.intensity[bucket]
  const wedges = model.wedges[bucket]
  const hasWedges = Object.keys(wedges).length > 0
  const bucketName = VIEWS.find((v) => v.id === bucket).name
  const voluntaryFlag = bucket === 'flag' && !model.base.flagRequired

  return (
    <>
      <PageHead title="Decarbonization dashboard">
        {'This is the answer: what your chosen levers actually deliver. Switch bucket below to '
          + 'find where the plan holds and where it does not.'}
        <InfoPoint term="bau" />
        <Explainer className="mt-2">
          <p>
            {'Every chart here reads one bucket at a time, '
              + `${COMPANY.baseYear} to ${COMPANY.targetYear}. The dashed line is where Garment `
              + 'Corp ends up doing nothing, the granate line is your plan, and the dotted line '
              + 'is the target. Where the granate line finishes above the dotted one you have a '
              + 'gap, and the diagnosis underneath each chart says what would close it.'}
          </p>
        </Explainer>
      </PageHead>

      <NextStep from="/dashboard" />

      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Bucket">
        {VIEWS.map((v) => (
          <button
            key={v.id} type="button"
            onClick={() => setBucket(v.id)}
            aria-pressed={bucket === v.id}
            className={[
              'min-h-[40px] rounded-brand border px-3.5 py-1.5 text-[15px] font-semibold',
              bucket === v.id
                ? 'border-action bg-action text-action-fg'
                : 'border-action bg-surface text-action hover:bg-sage-light',
            ].join(' ')}
          >
            {v.name}
          </button>
        ))}
      </div>

      {voluntaryFlag ? (
        <p className="mb-4 rounded-brand border border-sage-dark bg-sage-light px-4 py-2.5 text-[15px] text-text-muted">
          FLAG emissions are below 20% of the total in this scenario, so a FLAG target is not
          required. The target below is shown as voluntary.
        </p>
      ) : null}

      {state.selected.length === 0 ? (
        <div className="mb-5">
          <Empty title="There is no plan to show yet">
            <p>
              With nothing selected the modelled pathway sits exactly on business as usual, so the
              gap below is the full distance to the target — the whole job, undone.
            </p>
            <Link to="/levers" className="mt-2 inline-block font-semibold">Go and choose levers</Link>
          </Empty>
        </div>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label={`Modelled ${COMPANY.targetYear}`} value={formatNumber(gap.modelled)} unit="tCO2e"
          note={`Business as usual would be ${formatNumber(gap.bau)} tCO2e`}
        />
        <Stat
          label="Reduction against base"
          value={formatPercent(model.base.buckets[bucket] != null
            ? (1 - gap.modelled / (bucket === 'total' ? model.base.total : model.base.buckets[bucket])) * 100
            : model.totals.reductionVsBase)}
          note={`Base ${COMPANY.baseYear}: `
            + `${formatNumber(bucket === 'total' ? model.base.total : model.base.buckets[bucket])} tCO2e`}
        />
        <Stat
          label={`Gap in ${COMPANY.targetYear}`}
          value={gap.exact ? 'Target met' : formatNumber(Math.abs(gap.value))}
          unit={gap.exact ? undefined : 'tCO2e'}
          note={gap.exact ? 'Modelled equals target'
            : gap.met
              ? `Headroom of ${formatPercent(Math.abs(gap.pctOfTarget))} below the target`
              : `Shortfall of ${formatPercent(gap.pctOfTarget)} above the target`}
        />
        <Stat
          label="Intensity reduction per year"
          value={formatRate(intensity.achievedPerYear)}
          note={`Required: ${formatRate(intensity.requiredPerYear)} a year`}
          tone="alt"
        />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <h3 className="text-[19px]">{`Gap to target — ${bucketName}`}</h3>
          <Verdict ok={gap.met} okLabel="On track to target" failLabel="Short of target">
            {gap.exact
              ? `Modelled ${COMPANY.targetYear} emissions equal the target exactly.`
              : gap.met
                ? `Target met with ${formatNumber(-gap.value)} tCO2e headroom.`
                : `Shortfall ${formatNumber(gap.value)} tCO2e, `
                  + `${formatPercent(gap.pctOfTarget)} of the ${COMPANY.targetYear} target.`}
          </Verdict>
        </CardHeader>
        <CardBody>
          <PathwayChart
            years={model.years}
            bau={model.bau[bucket]}
            modelled={model.modelled[bucket]}
            target={model.targets[bucket]}
            gap={gap}
          />
          <Diagnosis className="mt-5" diagnosis={model.diagnosis[bucket]} />
        </CardBody>
      </Card>

      <section className="mb-6">
        <SectionHead title={<>Which lever types close the gap<InfoPoint term="wedges" /></>}>
          Each band is one lever type's share of the reduction below business as usual. Click a band
          to open those levers.
        </SectionHead>
        <Card>
          <CardBody>
            {hasWedges ? (
              <>
                <WedgeChart
                  years={model.years}
                  bau={model.bau[bucket]}
                  modelled={model.modelled[bucket]}
                  target={model.targets[bucket]}
                  wedges={wedges}
                  onSelectType={(type) => navigate(`/levers?type=${encodeURIComponent(type)}`)}
                />
                <ul className="mt-4 divide-y divide-line border-t border-line text-[15px]">
                  {Object.entries(wedges)
                    .sort((a, b) => b[1][last] - a[1][last])
                    .map(([type, series]) => (
                      <li key={type} className="flex flex-wrap items-center justify-between gap-3 py-2">
                        <button
                          type="button"
                          className="font-semibold text-action hover:underline"
                          onClick={() => navigate(`/levers?type=${encodeURIComponent(type)}`)}
                        >
                          {type}
                        </button>
                        <span className="flex flex-wrap items-center gap-4 text-text-meta">
                          <span className="font-semibold text-text-main">
                            {`${formatNumber(series[last])} tCO2e in ${COMPANY.targetYear}`}
                          </span>
                          <span>
                            {`${formatPercent(model.totals.combinedAvoided > 0
                              ? (series[last] / model.totals.combinedAvoided) * 100 : 0)} of the reduction`}
                          </span>
                        </span>
                      </li>
                    ))}
                  <li className="flex flex-wrap items-center justify-between gap-3 py-2 font-semibold">
                    <span>Combined abatement</span>
                    <span>{`${formatNumber(model.totals.combinedAvoided)} tCO2e in ${COMPANY.targetYear}`}</span>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <Empty title="No reduction to show in this bucket">
                  <p>
                    Nothing you have selected acts on this bucket, so there is no wedge to draw.
                    The reasoning below says what would act on it.
                  </p>
                </Empty>
                <Diagnosis className="mt-4" diagnosis={model.diagnosis[bucket]} />
              </>
            )}
          </CardBody>
        </Card>
      </section>

      <section>
        <SectionHead title="Supplier engagement coverage">
          {`${formatPercent(SUPPLIER_ENGAGEMENT.baseShare, 0)} of Category 1 emissions in `
            + `${COMPANY.baseYear} came from suppliers with validated science-based targets. `
            + `The target is ${formatPercent(SUPPLIER_ENGAGEMENT.targetShare, 0)} by `
            + `${SUPPLIER_ENGAGEMENT.targetYear}.`}
        </SectionHead>
        <Card>
          <CardHeader>
            <Verdict ok={model.supplier.met}>
              {model.supplier.met
                ? `Modelled coverage reaches ${formatPercent(model.supplier.modelledFinal, 0)} by `
                  + `${SUPPLIER_ENGAGEMENT.targetYear}.`
                : `Modelled coverage reaches ${formatPercent(model.supplier.modelledFinal, 0)}, `
                  + `short of the target by ${formatPercent(model.supplier.shortfall, 0)}.`}
            </Verdict>
          </CardHeader>
          <CardBody>
            <CoverageChart
              years={model.supplier.years}
              coverage={model.supplier.coverage}
              target={model.supplier.target}
            />
            <Diagnosis
              className="mt-5"
              diagnosis={model.diagnosis.supplier}
              okLabel="Coverage target met"
              failLabel="Short of coverage target"
            />
            <p className="mt-3 text-[15px] text-text-meta">
              {model.selectedLevers.filter((l) => l.coverageGained).length
                ? `From ${formatInteger(model.selectedLevers.filter((l) => l.coverageGained).length)} `
                  + 'selected supplier engagement lever'
                  + `${model.selectedLevers.filter((l) => l.coverageGained).length === 1 ? '' : 's'}.`
                : 'No supplier engagement lever selected, so coverage stays at the base share.'}
            </p>
          </CardBody>
        </Card>
      </section>
    </>
  )
}
