import { cn } from '../../lib/cn.js'

/** A page heading with its one-line purpose. */
export function PageHead({ title, children, aside }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-[30px]">{title}</h2>
        {children ? <p className="mt-1 max-w-prose text-text-meta">{children}</p> : null}
      </div>
      {aside}
    </div>
  )
}

export function SectionHead({ title, children, className }) {
  return (
    <div className={cn('mb-3', className)}>
      <h3 className="text-[21px]">{title}</h3>
      {children ? <p className="mt-1 max-w-prose text-[15px] text-text-meta">{children}</p> : null}
    </div>
  )
}

/** A figure with its value, unit and a one-line basis. */
export function Stat({ label, value, unit, note, tone = 'plain' }) {
  return (
    <div className={cn(
      'rounded-brand border px-4 py-3',
      tone === 'alt' ? 'border-line bg-surface-alt' : 'border-line bg-surface',
    )}>
      <p className="text-[14px] font-semibold uppercase tracking-wide text-text-muted">{label}</p>
      <p className="mt-0.5 font-serif text-[25px] font-semibold leading-tight text-action">
        {value}
        {unit ? <span className="ml-1 font-sans text-[15px] font-semibold text-text-meta">{unit}</span> : null}
      </p>
      {note ? <p className="mt-1 text-[14px] text-text-meta">{note}</p> : null}
    </div>
  )
}

/** A yes/no verdict with the reason beside it. */
export function Verdict({ ok, children, okLabel = 'Met', failLabel = 'Not met' }) {
  return (
    <p className="flex flex-wrap items-center gap-2">
      <span className={cn(
        'inline-flex items-center rounded-brand border px-2 py-0.5 text-[14px] font-semibold',
        ok ? 'border-sage-dark bg-sage-light text-text-muted' : 'border-transparent bg-action text-action-fg',
      )}>
        {ok ? okLabel : failLabel}
      </span>
      <span className="text-[15px] text-text-main">{children}</span>
    </p>
  )
}

export function Empty({ title, children }) {
  return (
    <div className="rounded-brand border border-line bg-surface-alt px-5 py-8 text-center">
      <p className="font-serif text-[19px] font-semibold text-action">{title}</p>
      <div className="mt-1.5 text-[15px] text-text-meta">{children}</div>
    </div>
  )
}
