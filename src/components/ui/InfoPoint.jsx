// An ⓘ point beside a term. Click to read a two-sentence definition from
// src/data/glossary.js; click again, press Escape, or click away to close.
// Sage dark, not granate, so "explain this" never competes with "do this".

import { useEffect, useId, useRef, useState } from 'react'
import { GLOSSARY } from '../../data/glossary.js'

export default function InfoPoint({ term, align = 'left' }) {
  const entry = GLOSSARY[term]
  const [open, setOpen] = useState(false)
  const wrap = useRef(null)
  const id = useId()

  useEffect(() => {
    if (!open) return undefined
    function onDoc(e) {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false)
    }
    function onKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!entry) return null

  return (
    <span ref={wrap} className="relative inline-block align-middle">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`What ${entry.term} means`}
        onClick={() => setOpen((v) => !v)}
        className={[
          'ml-1 inline-flex h-[19px] w-[19px] items-center justify-center rounded-full',
          'border border-sage-dark font-sans text-[12px] font-semibold leading-none',
          'align-middle',
          open ? 'bg-sage-dark text-white' : 'bg-surface text-sage-dark hover:bg-sage-light',
        ].join(' ')}
      >
        i
      </button>
      {open ? (
        <span
          id={id}
          role="note"
          className={[
            'absolute top-full z-30 mt-1.5 block w-[min(330px,78vw)] rounded-brand',
            'border border-sage-dark bg-surface px-3.5 py-3 text-left',
            align === 'right' ? 'right-0' : 'left-0',
          ].join(' ')}
        >
          <span className="block font-serif text-[16px] font-semibold text-action">{entry.term}</span>
          <span className="mt-1 block text-[14.5px] font-normal leading-relaxed text-text-main">
            {entry.text}
          </span>
        </span>
      ) : null}
    </span>
  )
}
