// An inline "What does this mean?" disclosure. The page shows one short line;
// the full explanation sits behind this control, closed by default, so the
// guidance is there for a first-time reader without burying everyone else in
// prose. Same +/- affordance as Disclosure, but with no card around it.

import { useId, useState } from 'react'
import { cn } from '../../lib/cn.js'

export default function Explainer({
  label = 'What does this mean?', children, className, tone = 'plain',
}) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <div className={cn('max-w-prose', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-[36px] items-center gap-2 text-[15px] font-semibold text-action hover:text-action-hover"
      >
        <span
          className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border border-action text-[13px] leading-none"
          aria-hidden="true"
        >
          {open ? '−' : '+'}
        </span>
        {label}
      </button>
      <div
        id={id}
        hidden={!open}
        className={cn(
          'mt-1.5 space-y-2 text-[15px] leading-relaxed text-text-main',
          tone === 'boxed' && 'rounded-brand border border-line bg-surface px-4 py-3',
        )}
      >
        {children}
      </div>
    </div>
  )
}
