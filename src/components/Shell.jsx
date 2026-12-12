// Global shell, spec Section 8: left menu (collapsible to icons on narrow
// screens), header with the tool name, the company, Download PDF and Reset
// all, the status chips, and the fictional-data banner. Every menu item has
// its own URL path, so deep links work (netlify.toml redirects to index.html).

import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { COMPANY, FICTIONAL_BANNER } from '../data/company.js'
import { useStudio } from '../lib/state.jsx'
import { formatPercent } from '../lib/format.js'
import Button from './ui/Button.jsx'
import { downloadReport } from '../pdf/download.js'

export const NAV = [
  { to: '/overview', label: 'Overview', icon: 'O' },
  { to: '/inventory', label: 'Inventory hotspots', icon: 'I' },
  { to: '/levers', label: 'Levers', icon: 'L', badge: true },
  { to: '/prioritisation', label: 'Prioritisation', icon: 'P' },
  { to: '/dashboard', label: 'Decarbonization dashboard', icon: 'D' },
  { to: '/implementation', label: 'Implementation', icon: 'M' },
  { to: '/training', label: 'Training', icon: 'T' },
  { to: '/method-sensitivity', label: 'Method sensitivity', icon: 'S' },
]

function Chip({ tone = 'granate', children, action, onAction }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-2 rounded-brand border px-3 py-1 text-[14px] font-semibold',
        tone === 'granate'
          ? 'border-granate bg-surface text-action'
          : 'border-sage-dark bg-sage-light text-text-muted',
      ].join(' ')}
    >
      {children}
      {action ? (
        <button
          type="button" onClick={onAction}
          className="rounded-brand border border-current px-1.5 text-[13px] font-semibold hover:underline"
        >
          {action}
        </button>
      ) : null}
    </span>
  )
}

export default function Shell({ children }) {
  const { state, dispatch, model } = useStudio()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const count = state.selected.length

  async function onDownload() {
    setBusy(true)
    try {
      await downloadReport(model)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-body">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-3.5 md:gap-x-6 md:px-6">
          <button
            type="button"
            className="rounded-brand border border-action px-3 py-1.5 text-[15px] font-semibold text-action lg:hidden"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            Menu
          </button>
          {/* On a narrow screen the name takes a row of its own; squeezed
              between the menu button and the actions it collapsed to a
              sliver. */}
          <div className="order-first w-full min-w-0 lg:order-none lg:w-auto lg:flex-1">
            <h1 className="truncate text-[22px] leading-tight md:text-[25px]">Decarbonization Studio</h1>
            <p className="truncate text-[15px] text-text-meta">
              {`${COMPANY.name} — ${COMPANY.descriptor}`}
            </p>
          </div>
          <p className="hidden font-serif text-[17px] font-semibold text-action xl:block">
            Andrea Carrascosa
          </p>
          <div className="flex items-center gap-2">
            <Button onClick={onDownload} disabled={busy}>
              {busy ? 'Building PDF…' : 'Download PDF'}
            </Button>
            <Button variant="secondary" onClick={() => dispatch({ type: 'resetAll' })}>
              Reset all
            </Button>
          </div>
        </div>
        {(model.scenarioActive || model.restated) ? (
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2 px-4 pb-3 md:px-6">
            {model.scenarioActive ? (
              <Chip action="Reset scenario" onAction={() => dispatch({ type: 'resetScenario' })}>
                {`Scenario active — revenue growth ${formatPercent(model.state.growth * 100)}/yr, `
                  + `${model.adjustedHotspotCount} hotspot${model.adjustedHotspotCount === 1 ? '' : 's'} adjusted`}
              </Chip>
            ) : null}
            {model.restated ? (
              <Chip tone="sage" action="Clear restatements" onAction={() => dispatch({ type: 'resetMethods' })}>
                {`Base year restated (${model.state.methods.length} method change${model.state.methods.length === 1 ? '' : 's'})`}
              </Chip>
            ) : null}
          </div>
        ) : null}
      </header>

      <p className="border-b border-line bg-sage-light px-4 py-1.5 text-center text-[14px] font-semibold text-text-muted md:px-6">
        {FICTIONAL_BANNER}
      </p>

      <div className="mx-auto flex max-w-[1500px] gap-0 px-0 md:px-6">
        <nav
          aria-label="Sections"
          className={[
            'shrink-0 border-r border-line bg-surface lg:bg-transparent',
            open ? 'fixed inset-y-0 left-0 z-40 w-[280px] overflow-y-auto pt-4' : 'hidden',
            'lg:static lg:block lg:w-[244px] lg:pt-6',
          ].join(' ')}
        >
          <ul className="space-y-0.5 px-2">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => [
                    'flex min-h-[44px] items-center justify-between gap-2 rounded-brand px-3 py-2 text-[16px] no-underline',
                    isActive
                      ? 'bg-sage-light font-semibold text-action'
                      : 'text-text-main hover:bg-sage-light hover:text-action',
                  ].join(' ')}
                >
                  <span>{item.label}</span>
                  {item.badge && count > 0 ? (
                    <span className="inline-flex min-w-[26px] justify-center rounded-brand bg-action px-1.5 py-0.5 text-[13px] font-semibold text-action-fg">
                      {count}
                    </span>
                  ) : null}
                </NavLink>
              </li>
            ))}
          </ul>
          <p className="mt-6 px-5 pb-6 text-[13px] text-text-meta">
            Session only. Nothing is saved — closing the tab discards every edit.
          </p>
        </nav>

        {open ? (
          <button
            type="button" aria-label="Close menu"
            className="fixed inset-0 z-30 bg-ink/40 lg:hidden"
            onClick={() => setOpen(false)}
          />
        ) : null}

        <main className="min-w-0 flex-1 px-4 py-6 md:px-6 lg:pl-8">{children}</main>
      </div>

      <footer className="mt-10 border-t border-line bg-surface px-4 py-5 text-[14px] text-text-meta md:px-6">
        <div className="mx-auto max-w-[1500px]">
          <p className="font-serif text-[16px] font-semibold text-action">Andrea Carrascosa</p>
          <p className="mt-1 max-w-prose">{FICTIONAL_BANNER}</p>
          <button
            type="button"
            className="mt-2 text-action hover:underline"
            onClick={() => navigate('/overview')}
          >
            Back to Overview
          </button>
        </div>
      </footer>
    </div>
  )
}
