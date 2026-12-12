// Every verdict in this tool is shown with its reasoning: why the number came
// out that way, and what would actually change it. The recommendations are
// computed in src/lib/engine.js from the model itself, not written here, so
// they name real levers, real areas and real tonnages.

import { Link } from 'react-router-dom'
import { statusSoft, statusSolid } from '../lib/palette.js'

function Action({ action, tone }) {
  return (
    <li className="flex flex-col gap-2 border-t border-line pt-2.5 first:border-t-0 first:pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <p className="max-w-prose text-[15px] leading-snug text-text-main">{action.text}</p>
      <Link
        to={action.to}
        className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-brand px-3.5 py-1.5 text-[14.5px] font-semibold text-white no-underline hover:opacity-90"
        style={{ background: tone }}
      >
        {action.cta}
        <span aria-hidden="true">&rarr;</span>
      </Link>
    </li>
  )
}

/**
 * `diagnosis` is one entry of model.diagnosis. `label` overrides the badge
 * text where the finding is not a pass or a fail.
 */
export default function Diagnosis({
  diagnosis, okLabel = 'On track to target', failLabel = 'Short of target',
  actionsLabel, className,
}) {
  if (!diagnosis) return null
  const tone = statusSolid(diagnosis.severity)
  const soft = statusSoft(diagnosis.severity)

  return (
    <section
      aria-label="Diagnosis"
      className={['rounded-brand border', className].filter(Boolean).join(' ')}
      style={{ borderColor: tone, background: soft }}
    >
      <div className="px-4 py-3.5">
        <p className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center rounded-brand px-2 py-0.5 text-[14px] font-semibold text-white"
            style={{ background: tone }}
          >
            {diagnosis.met ? okLabel : failLabel}
          </span>
          <span className="text-[13px] font-semibold uppercase tracking-wide text-text-main">
            Why this is the answer
          </span>
        </p>
        <p className="mt-1.5 max-w-prose text-[15.5px] leading-relaxed text-text-main">
          {diagnosis.why}
        </p>

        {diagnosis.actions?.length ? (
          <>
            <p className="mt-3.5 border-t pt-3 text-[13px] font-semibold uppercase tracking-wide text-text-main"
              style={{ borderColor: tone }}
            >
              {actionsLabel || (diagnosis.met ? 'What to watch' : 'What would close it')}
            </p>
            <ul className="mt-2 space-y-2.5">
              {diagnosis.actions.map((a) => (
                <Action key={a.cta + a.to} action={a} tone={tone} />
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </section>
  )
}

/** A finding that is a requirement rather than a shortfall. */
export function Requirement({ requirement }) {
  if (!requirement) return null
  const tone = statusSolid('Not started')
  return (
    <section
      aria-label="Requirement"
      className="rounded-brand border bg-surface-alt"
      style={{ borderColor: tone }}
    >
      <div className="px-4 py-3.5">
        <p className="text-[13px] font-semibold uppercase tracking-wide text-text-main">
          Why this applies
        </p>
        <p className="mt-1.5 max-w-prose text-[15.5px] leading-relaxed text-text-main">
          {requirement.why}
        </p>
        <p className="mt-3.5 border-t border-line pt-3 text-[13px] font-semibold uppercase tracking-wide text-text-main">
          What it obliges you to do
        </p>
        <ul className="mt-2">
          <Action action={requirement.action} tone={tone} />
        </ul>
      </div>
    </section>
  )
}
