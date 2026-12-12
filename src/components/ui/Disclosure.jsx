// A card that opens. The header is the whole control, so the summary line is
// readable before anything is expanded and the detail is one click away —
// used on the Overview to keep the page short without hiding the verdict.

import { useId, useState } from 'react'
import { cn } from '../../lib/cn.js'

export default function Disclosure({
  title, summary, badge, accent, defaultOpen = false, children, className,
}) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()

  return (
    <div
      className={cn('overflow-hidden rounded-brand border border-line bg-surface', className)}
      style={accent ? { borderLeft: `4px solid ${accent}` } : undefined}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-sage-light"
      >
        <span className="min-w-0 flex-1">
          {/* The badge sits on its own row rather than wrapping beside the
              title, so a row of cards with titles of different lengths still
              lines up. */}
          <span className="block font-serif text-[18px] font-semibold leading-tight text-action">
            {title}
          </span>
          {badge ? <span className="mt-1.5 block">{badge}</span> : null}
          {summary ? (
            <span className="mt-1 block text-[14.5px] leading-snug text-text-main">{summary}</span>
          ) : null}
        </span>
        <span
          className="mt-0.5 inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border border-action text-[13px] font-semibold text-action"
          aria-hidden="true"
        >
          {open ? '−' : '+'}
        </span>
      </button>
      <div id={id} hidden={!open} className="border-t border-line px-4 py-3.5">
        {children}
      </div>
    </div>
  )
}
