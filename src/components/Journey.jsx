// The seven-step journey the left menu describes, in one place: the process
// map on the Overview, and the "next step" handoff that opens every view.
// Spec Section 8 lists the views; this module only adds the path between them.

import { Link } from 'react-router-dom'

/** The journey, in menu order. `next` is the step the handoff points at. */
export const STEPS = [
  {
    n: 1,
    to: '/inventory',
    title: 'Inventory hotspots',
    blurb: 'Find out where the 100,000 tCO2e actually comes from.',
  },
  {
    n: 2,
    to: '/levers',
    title: 'Levers',
    blurb: 'Choose what Garment Corp is going to do about it.',
  },
  {
    n: 3,
    to: '/prioritisation',
    title: 'Prioritisation',
    blurb: 'Set the numbers behind each choice. This is where the strategy gets real.',
  },
  {
    n: 4,
    to: '/dashboard',
    title: 'Decarbonization dashboard',
    blurb: 'See whether what you chose is enough.',
  },
  {
    n: 5,
    to: '/implementation',
    title: 'Implementation',
    blurb: 'Turn the chosen levers into projects, with owners and risks.',
  },
  {
    n: 6,
    to: '/training',
    title: 'Training',
    blurb: 'Work out what people need to learn to deliver them.',
  },
  {
    n: 7,
    to: '/method-sensitivity',
    title: 'Method sensitivity',
    blurb: 'Check what moves if the measurement changes rather than the company.',
  },
]

/**
 * The handoff that opens each view: where the visitor goes next and why.
 * Each one is worded for its own section — no repeated formula.
 */
export const HANDOFF = {
  '/overview': {
    to: '/inventory',
    cta: 'Open the inventory',
    text: 'Start where the emissions are. The 100,000 tCO2e is not spread evenly, and the whole '
      + 'strategy depends on which handful of hotspots carries it.',
  },
  '/inventory': {
    to: '/levers',
    cta: 'Pick your levers',
    text: 'Once you know which hotspots carry the footprint, choose the actions that act on them. '
      + 'You can also select levers from inside any hotspot below.',
  },
  '/levers': {
    to: '/prioritisation',
    cta: 'Go to Prioritisation',
    text: 'Selecting is the easy half. The numbers behind each lever — how deep it cuts, when it '
      + 'starts, what it costs — are set in Prioritisation, and they are what the model runs on.',
  },
  '/prioritisation': {
    to: '/dashboard',
    cta: 'Open the dashboard',
    text: 'Every figure you change here lands on the pathway. When the table reads the way you '
      + 'want it to, go and see what it adds up to against the 2032 targets.',
  },
  '/dashboard': {
    to: '/implementation',
    cta: 'Go to Implementation',
    text: 'A pathway that closes the gap is still only a chart. Implementation is where each '
      + 'lever gets an owner, a status and the risks that could stop it.',
  },
  '/implementation': {
    to: '/training',
    cta: 'See what people need to learn',
    text: 'Most of these projects fail on capability, not capital. Training shows what your '
      + 'buyers, designers and suppliers would have to learn to deliver them.',
  },
  '/training': {
    to: '/method-sensitivity',
    cta: 'Open Method sensitivity',
    text: 'One last thing worth checking before you present any of this: how much of a future '
      + 'change would be real, and how much would just be better measurement.',
  },
  '/method-sensitivity': {
    to: '/overview',
    cta: 'Back to the Overview',
    text: 'That is the full strategy, start to finish. Download the PDF from the header to take '
      + 'it with you, or go back to the top and change your mind about anything.',
  },
}

/**
 * The handoff box. It sits at the top of every view, under the heading, so the
 * next step is visible before the detail rather than after a long scroll.
 */
export function NextStep({ from }) {
  const step = HANDOFF[from]
  if (!step) return null
  const target = STEPS.find((s) => s.to === step.to)
  return (
    <div className="mb-6 overflow-hidden rounded-brand border border-line bg-sage-light">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-l-4 border-granate px-4 py-3.5">
        <div className="min-w-[240px] flex-1">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-text-muted">
            {target ? `Next — step ${target.n} of ${STEPS.length}` : 'Next'}
          </p>
          <p className="mt-0.5 max-w-prose text-[15.5px] text-text-main">{step.text}</p>
        </div>
        <Link
          to={step.to}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-brand bg-action px-4 py-2 font-semibold text-action-fg no-underline hover:bg-action-hover"
        >
          {step.cta}
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
    </div>
  )
}

/** The journey splits in two: decide the strategy, then run it. */
export const PHASES = [
  {
    id: 'plan',
    label: 'Plan',
    range: 'Steps 1 to 4',
    blurb: 'Decide what Garment Corp will do and prove it reaches the 2032 targets. Work across '
      + 'these four in order — each one feeds the next.',
    steps: STEPS.slice(0, 4),
  },
  {
    id: 'implement',
    label: 'Implement',
    range: 'Steps 5 to 7',
    blurb: 'Turn the plan into something a business can run: who owns each project, what people '
      + 'must learn, and how much of any future change would be real rather than better '
      + 'measurement.',
    steps: STEPS.slice(4),
  },
]

/**
 * The process map on the Overview: one clickable box per step, grouped into
 * the two phases and set on a band of its own so the path reads as the
 * backbone of the page. `states` maps a step path to a short status line.
 */
export function ProcessMap({ states = {} }) {
  return (
    <div className="rounded-brand border border-sage-dark bg-journey px-4 py-5 sm:px-5">
      {PHASES.map((phase, i) => (
        <section key={phase.id} className={i ? 'mt-6 border-t border-sage-dark pt-5' : ''}>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="font-serif text-[20px] font-semibold text-action">{phase.label}</h3>
            <span className="rounded-brand border border-action px-2 py-0.5 text-[13px] font-semibold text-action">
              {phase.range}
            </span>
          </div>
          <p className="mb-3.5 max-w-prose text-[14.5px] leading-snug text-ink">{phase.blurb}</p>
          <StepGrid steps={phase.steps} states={states} centred={phase.steps.length < 4} />
        </section>
      ))}
    </div>
  )
}

/**
 * Eight columns rather than four, so a phase of three boxes can be centred on
 * a whole column: each box spans two, and a short phase starts at column two,
 * leaving one empty column either side. The boxes stay the same width as the
 * four-box phase above them.
 */
function StepGrid({ steps, states, centred }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-8">
      {steps.map((step, i) => {
        const state = states[step.to]
        const done = Boolean(state?.done)
        return (
          <li
            key={step.to}
            className={[
              'flex xl:col-span-2',
              centred && i === 0 ? 'xl:col-start-2' : '',
            ].join(' ')}
          >
            <Link
              to={step.to}
              className={[
                'group flex h-full w-full flex-col rounded-brand border bg-surface px-4 py-3.5 no-underline',
                'hover:border-action hover:bg-sage-light',
                done ? 'border-granate' : 'border-line',
              ].join(' ')}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={[
                    'inline-flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full',
                    'font-sans text-[14px] font-semibold',
                    done ? 'bg-action text-action-fg' : 'border border-action bg-surface text-action',
                  ].join(' ')}
                >
                  {step.n}
                </span>
                <span className="font-serif text-[17.5px] font-semibold leading-tight text-action">
                  {step.title}
                </span>
              </span>
              <span className="mt-2 block text-[14.5px] leading-snug text-text-main">{step.blurb}</span>
              <span className="mt-auto block pt-2.5 text-[13.5px] font-semibold text-text-muted">
                {state?.label || 'Not opened yet'}
              </span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * The message that appears once the visitor has done something — selected
 * levers, edited the table — telling them what it unlocked and where to go.
 * Granate left edge so it reads as the live, earned instruction, not chrome.
 */
export function Callout({ title, children, to, cta }) {
  return (
    <div className="mb-5 rounded-brand border border-granate bg-surface">
      <div className="border-l-4 border-granate px-4 py-3.5">
        <p className="font-serif text-[18px] font-semibold text-action">{title}</p>
        <div className="mt-1 max-w-prose text-[15.5px] text-text-main">{children}</div>
        {to ? (
          <Link
            to={to}
            className="mt-2.5 inline-flex min-h-[40px] items-center gap-2 rounded-brand bg-action px-4 py-1.5 font-semibold text-action-fg no-underline hover:bg-action-hover"
          >
            {cta}
            <span aria-hidden="true">&rarr;</span>
          </Link>
        ) : null}
      </div>
    </div>
  )
}
