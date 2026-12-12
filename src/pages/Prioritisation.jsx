// Prioritisation, spec Section 8: an editable, pre-filled table of every
// lever, with cost per tonne and the marginal abatement cost curve. Invalid
// edits are rejected inline and the cell keeps its previous value.

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HOTSPOT_BY_ID } from '../data/hotspots.js'
import {
  CONTROL_LEVELS, EDITABLE, HORIZONS, LEVERS, LEVER_BY_ID, LEVER_TYPES,
} from '../data/levers.js'
import { useStudio } from '../lib/state.jsx'
import { editedFields } from '../lib/engine.js'
import { formatCostPerTonne, formatEuro, formatInteger, formatNumber, formatPercent } from '../lib/format.js'
import Card, { CardBody, CardHeader } from '../components/ui/Card.jsx'
import Button from '../components/ui/Button.jsx'
import { Empty, PageHead, SectionHead, Stat } from '../components/ui/Section.jsx'
import InfoPoint from '../components/ui/InfoPoint.jsx'
import Explainer from '../components/ui/Explainer.jsx'
import { Callout, NextStep } from '../components/Journey.jsx'
import MaccChart from '../components/charts/MaccChart.jsx'

const COLUMNS = [
  { id: 'select', label: '', sortable: false },
  { id: 'type', label: 'Type' },
  { id: 'name', label: 'Lever' },
  { id: 'where', label: 'Hotspots and area' },
  { id: 'control', label: 'Control' },
  { id: 'horizon', label: 'Horizon' },
  { id: 'reduction', label: 'Reduction %', align: 'right' },
  { id: 'startYear', label: 'Start year', align: 'right' },
  { id: 'investment', label: 'Yearly investment €', align: 'right' },
  { id: 'savings', label: 'Yearly savings €', align: 'right' },
  { id: 'avoided', label: 'tCO2e avoided 2032', align: 'right' },
  { id: 'cost', label: 'Cost per tonne', align: 'right' },
]

function validate(field, raw) {
  const rule = EDITABLE[field]
  if (!rule) return { ok: true, value: raw }
  const v = Number(raw)
  if (raw === '' || !Number.isFinite(v)) return { ok: false, message: 'Enter a number.' }
  if (rule.integer && !Number.isInteger(v)) return { ok: false, message: 'Whole numbers only.' }
  if (v < rule.min) {
    return {
      ok: false,
      message: field === 'startYear'
        ? `Start year must be between ${EDITABLE.startYear.min} and ${EDITABLE.startYear.max}.`
        : field === 'reduction'
          ? 'Reduction must be between 0 and 100.'
          : 'Cannot be negative.',
    }
  }
  if (v > rule.max) {
    return {
      ok: false,
      message: field === 'startYear'
        ? `Start year must be between ${EDITABLE.startYear.min} and ${EDITABLE.startYear.max}.`
        : 'Reduction must be between 0 and 100.',
    }
  }
  return { ok: true, value: v }
}

function NumberCell({ leverId, field, value, width = 'w-[86px]' }) {
  const { dispatch } = useStudio()
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState(null)
  const shown = draft ?? String(value)

  function commit() {
    if (draft == null) return
    const result = validate(field, draft)
    if (!result.ok) {
      setError(result.message)
      setDraft(null) // keeps the previous value
      return
    }
    setError(null)
    setDraft(null)
    dispatch({ type: 'editLever', id: leverId, field, value: result.value })
  }

  return (
    <div className="inline-flex flex-col items-end">
      <input
        type="number"
        value={shown}
        aria-invalid={error ? 'true' : undefined}
        onChange={(e) => { setDraft(e.target.value); setError(null) }}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }}
        className={[
          width,
          'rounded-brand border bg-surface px-2 py-1 text-right text-[14px]',
          error ? 'border-action' : 'border-line focus:border-action',
        ].join(' ')}
      />
      {error ? (
        <span role="alert" className="mt-0.5 max-w-[150px] text-right text-[12.5px] font-semibold text-action">
          {error}
        </span>
      ) : null}
    </div>
  )
}

function SelectCell({ leverId, field, value, options }) {
  const { dispatch } = useStudio()
  return (
    <select
      value={value}
      onChange={(e) => dispatch({ type: 'editLever', id: leverId, field, value: e.target.value })}
      className="rounded-brand border border-line bg-surface px-2 py-1 text-[14px] focus:border-action"
    >
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

export default function Prioritisation() {
  const { state, dispatch, model } = useStudio()
  const navigate = useNavigate()
  const [sort, setSort] = useState({ key: 'avoided', dir: 'desc' })
  const [typeFilter, setTypeFilter] = useState([])
  const [controlFilter, setControlFilter] = useState([])
  const [horizonFilter, setHorizonFilter] = useState([])
  const [showAll, setShowAll] = useState(false)

  const rows = useMemo(() => LEVERS.map((lever) => {
    const e = model.effectiveLevers[lever.id]
    const r = model.levers[lever.id]
    return {
      id: lever.id,
      lever,
      type: lever.type,
      name: lever.name,
      where: lever.hotspots.map((id) => HOTSPOT_BY_ID[id].name).join(', '),
      area: [...new Set(lever.hotspots.map((id) => HOTSPOT_BY_ID[id].area))].join(', '),
      control: e.control,
      horizon: e.horizon,
      reduction: e.reduction,
      startYear: e.startYear,
      investment: e.investment,
      savings: e.savings,
      avoided: r.avoided2032,
      cost: r.costPerTonne,
      selected: state.selected.includes(lever.id),
      edited: editedFields(LEVER_BY_ID[lever.id], state.levers),
    }
  }), [model, state.selected, state.levers])

  const filtered = rows.filter((r) => (
    (!typeFilter.length || typeFilter.includes(r.type))
    && (!controlFilter.length || controlFilter.includes(r.control))
    && (!horizonFilter.length || horizonFilter.includes(r.horizon))
  ))

  const sorted = useMemo(() => {
    const dir = sort.dir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      const av = a[sort.key]
      const bv = b[sort.key]
      if (av == null && bv == null) return 0
      if (av == null) return 1
      if (bv == null) return -1
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
      return String(av).localeCompare(String(bv), 'en-GB') * dir
    })
  }, [filtered, sort])

  const maccBars = useMemo(() => rows
    .filter((r) => showAll || r.selected)
    .filter((r) => r.avoided > 0 && r.cost != null)
    .sort((a, b) => a.cost - b.cost)
    .map((r) => ({ id: r.id, name: r.name, type: r.type, avoided: r.avoided, cost: r.cost, selected: r.selected })),
  [rows, showAll])

  function toggleSort(key) {
    setSort((s) => (s.key === key
      ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: typeof rows[0]?.[key] === 'number' ? 'desc' : 'asc' }))
  }

  function chipRow(label, options, value, setValue) {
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
            {o}
          </button>
        ))}
      </div>
    )
  }

  const editedPerLever = LEVERS
    .filter((l) => state.selected.includes(l.id))
    .map((l) => editedFields(l, state.levers).length)
  const editedTotal = editedPerLever.reduce((a, b) => a + b, 0)
  const editedLeverCount = editedPerLever.filter((n) => n > 0).length

  return (
    <>
      <PageHead title="Prioritisation">
        These inputs are the strategy. Change any of them and watch the curve move.
        <InfoPoint term="costPerTonne" />
        <Explainer className="mt-2">
          <p>
            {'Every reduction, start year, investment and saving in the table below feeds the '
              + 'pathway, the gap, the cost curve and the PDF. They arrive pre-filled with '
              + 'plausible figures, so nothing here is a measurement — it is an argument you '
              + 'build. Edited cells carry a marker, and nothing is saved, so experiment freely.'}
          </p>
        </Explainer>
      </PageHead>

      <NextStep from="/prioritisation" />

      {!state.selected.length ? (
        <Callout title="The table is empty." to="/levers" cta="Go and pick levers">
          <p>
            {'There is nothing to prioritise until you have chosen some levers. Pick them first, '
              + 'then come back and set the numbers behind each one.'}
          </p>
        </Callout>
      ) : null}

      <section className="mb-7">
        <SectionHead title={<>Your cost curve<InfoPoint term="macc" /></>}>
          What your choices cost, cheapest first. Click any bar to open that lever.
        </SectionHead>

        <Explainer className="mb-3" label="What does this curve mean?">
          <p>
            {'Every selected lever is one bar: its width is the tCO2e it would avoid in 2032, its '
              + 'height is what each of those tonnes costs. Anything below the zero line saves '
              + 'more than it costs, so it is worth doing whether or not there is a target.'}
          </p>
          <p>
            <span className="font-semibold">One thing it does not show.</span>
            {' The widths do not add up. Each bar is that lever running on its own, which is the '
              + 'only fair way to compare costs between them. Two levers acting on the same '
              + 'emissions overlap, so the portfolio delivers less than the sum of the widths — '
              + 'the dashboard uses the combined figure, and so does the gap.'}
            <InfoPoint term="standalone" />
          </p>
        </Explainer>

        <div className="mb-3 rounded-brand border border-granate bg-sage-light">
          <div className="border-l-4 border-granate px-4 py-3">
            <p className="font-serif text-[17px] font-semibold text-action">
              Model the table below to change this curve.
            </p>
            <p className="mt-1 max-w-prose text-[15px] text-text-main">
              A deeper cut widens a bar, a higher investment pushes it up, a saving pushes it
              below the line.
            </p>
            <button
              type="button"
              onClick={() => document.getElementById('lever-inputs')?.scrollIntoView({
                behavior: 'smooth', block: 'start',
              })}
              className="mt-2.5 inline-flex min-h-[40px] items-center gap-2 rounded-brand bg-action px-4 py-1.5 font-semibold text-action-fg hover:bg-action-hover"
            >
              Go to the inputs table
              <span aria-hidden="true">&darr;</span>
            </button>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[15px] text-text-meta">
              {`${formatInteger(maccBars.length)} lever${maccBars.length === 1 ? '' : 's'} on the curve`}
              {editedTotal
                ? ` — redrawn from ${formatInteger(editedTotal)} figure`
                  + `${editedTotal === 1 ? '' : 's'} you changed on `
                  + `${formatInteger(editedLeverCount)} lever${editedLeverCount === 1 ? '' : 's'}`
                : ''}
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[15px]">
              <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
              Show all levers, unselected ones in grey
            </label>
          </CardHeader>
          <CardBody>
            {maccBars.length ? (
              <MaccChart bars={maccBars} onPick={(b) => navigate(`/levers?lever=${b.id}`)} />
            ) : (
              <Empty title="No curve to draw yet">
                <p>
                  A bar needs a selected lever that avoids something and has a cost. Select some
                  levers, or tick &ldquo;Show all levers&rdquo; above to see the whole library in
                  grey and judge what you are leaving out.
                </p>
              </Empty>
            )}
          </CardBody>
        </Card>

      </section>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total yearly investment" value={formatEuro(model.totals.investment)}
          note={`Across ${formatInteger(state.selected.length)} selected lever${state.selected.length === 1 ? '' : 's'}`}
        />
        <Stat label="Total yearly savings" value={formatEuro(model.totals.savings)} note="Operating savings, undiscounted" />
        <Stat
          label="Total tCO2e avoided" value={formatNumber(model.totals.combinedAvoided)} unit="tCO2e/yr"
          note="Combined, from the pathway model in 2032"
        />
        <Stat
          label="Weighted average cost"
          value={model.totals.weightedCost == null ? '—' : formatCostPerTonne(model.totals.weightedCost)}
          note={model.totals.weightedCost != null && model.totals.weightedCost < 0
            ? 'Net saving across the portfolio'
            : 'Net cost across the portfolio'}
        />
      </div>

      <Card className="mb-5">
        <CardBody className="space-y-3">
          {chipRow('Type', LEVER_TYPES, typeFilter, setTypeFilter)}
          {chipRow('Control', CONTROL_LEVELS, controlFilter, setControlFilter)}
          {chipRow('Horizon', HORIZONS, horizonFilter, setHorizonFilter)}
          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <Button variant="secondary" size="sm" onClick={() => dispatch({ type: 'setSelected', ids: LEVERS.map((l) => l.id) })}>
              Select all
            </Button>
            <Button variant="quiet" size="sm" onClick={() => dispatch({ type: 'clearSelected' })}>
              Clear selection
            </Button>
            {(typeFilter.length || controlFilter.length || horizonFilter.length) ? (
              <button
                type="button"
                className="text-[14px] font-semibold text-action hover:underline"
                onClick={() => { setTypeFilter([]); setControlFilter([]); setHorizonFilter([]) }}
              >
                Clear filters
              </button>
            ) : null}
            <span className="text-[14px] text-text-meta">
              {`Showing ${formatInteger(sorted.length)} of ${formatInteger(LEVERS.length)} levers`}
            </span>
          </div>
        </CardBody>
      </Card>

      <Card className="mb-6 scroll-mt-4" id="lever-inputs">
        <CardHeader>
          <h3 className="text-[19px]">Lever inputs and results</h3>
          <p className="mt-1 max-w-prose text-[15px] text-text-meta">
            These are the inputs behind the curve above. Edited cells carry a marker, and nothing
            is saved after the tab closes.
          </p>
        </CardHeader>
        <CardBody className="overflow-x-auto px-0 py-0">
          <table className="w-full min-w-[1180px] text-[14px]">
            <caption className="sr-only">Lever inputs, abatement and cost per tonne</caption>
            <thead>
              <tr className="border-b border-granate bg-sage-light text-left">
                {COLUMNS.map((c) => (
                  <th
                    key={c.id} scope="col"
                    className={[
                      'px-3 py-2.5 font-semibold',
                      c.align === 'right' ? 'text-right' : 'text-left',
                    ].join(' ')}
                  >
                    {c.sortable === false ? (
                      <span className="sr-only">Select</span>
                    ) : (
                      <button
                        type="button" onClick={() => toggleSort(c.id === 'where' ? 'where' : c.id)}
                        className="font-semibold text-text-main hover:text-action"
                      >
                        {c.label}
                        {sort.key === c.id ? (
                          <span aria-hidden="true" className="ml-1 text-action">
                            {sort.dir === 'asc' ? '↑' : '↓'}
                          </span>
                        ) : null}
                      </button>
                    )}
                  </th>
                ))}
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">Reset</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr
                  key={r.id}
                  className={[
                    'border-b border-line align-top',
                    r.selected ? 'bg-surface-alt' : 'bg-surface',
                  ].join(' ')}
                >
                  <td className="px-3 py-2">
                    <input
                      type="checkbox" checked={r.selected}
                      aria-label={`Select ${r.name}`}
                      onChange={() => dispatch({ type: 'toggleLever', id: r.id })}
                    />
                  </td>
                  <td className="px-3 py-2">{r.type}</td>
                  <td className="max-w-[230px] px-3 py-2 font-semibold text-text-main">
                    {r.name}
                    {r.edited.length ? (
                      <span className="ml-1.5 inline-flex items-center rounded-brand border border-action px-1.5 text-[12px] font-semibold text-action">
                        edited
                      </span>
                    ) : null}
                  </td>
                  <td className="max-w-[190px] px-3 py-2 text-text-meta">
                    {r.where}
                    <span className="block text-[13px]">{r.area}</span>
                  </td>
                  <td className="px-3 py-2">
                    <SelectCell leverId={r.id} field="control" value={r.control} options={CONTROL_LEVELS} />
                  </td>
                  <td className="px-3 py-2">
                    <SelectCell leverId={r.id} field="horizon" value={r.horizon} options={HORIZONS} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <NumberCell leverId={r.id} field="reduction" value={r.reduction} width="w-[74px]" />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <NumberCell leverId={r.id} field="startYear" value={r.startYear} width="w-[74px]" />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <NumberCell leverId={r.id} field="investment" value={r.investment} width="w-[106px]" />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <NumberCell leverId={r.id} field="savings" value={r.savings} width="w-[106px]" />
                  </td>
                  <td className="px-3 py-2 text-right font-semibold">{formatNumber(r.avoided)}</td>
                  <td className="px-3 py-2 text-right font-semibold">
                    {r.cost == null ? '—' : (
                      <span className={r.cost < 0 ? 'text-text-muted' : undefined}>
                        {formatCostPerTonne(r.cost)}
                        {r.cost < 0 ? <span className="block text-[13px] font-normal">net saving</span> : null}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      disabled={!r.edited.length}
                      onClick={() => dispatch({ type: 'resetLever', id: r.id })}
                      className="text-[13px] font-semibold text-action hover:underline disabled:cursor-not-allowed disabled:text-text-meta disabled:no-underline"
                    >
                      Reset
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-granate bg-surface font-semibold">
                <td className="px-3 py-3" colSpan={8}>
                  {`Selected levers — ${formatInteger(state.selected.length)}`}
                </td>
                <td className="px-3 py-3 text-right">{formatEuro(model.totals.investment)}</td>
                <td className="px-3 py-3 text-right">{formatEuro(model.totals.savings)}</td>
                <td className="px-3 py-3 text-right">{formatNumber(model.totals.combinedAvoided)}</td>
                <td className="px-3 py-3 text-right">
                  {model.totals.weightedCost == null ? '—' : formatCostPerTonne(model.totals.weightedCost)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </CardBody>
      </Card>
    </>
  )
}
