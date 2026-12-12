// Chart colour assignment. The categorical scale has five steps (brand file
// section 1) and the lever library has seven types, so the last two cycle back
// to steps 1 and 2 and are drawn with an outline pattern, per the brand rule
// "beyond five categories, cycle. Do not invent a sixth hue."

import { LEVER_TYPES } from '../data/levers.js'

export const STAGE_COUNT = 5

export function stepFor(index) {
  return (index % STAGE_COUNT) + 1
}

/** { fill, text, pattern } per lever type, stable everywhere it is drawn. */
export const TYPE_STYLE = Object.fromEntries(LEVER_TYPES.map((type, i) => {
  const step = stepFor(i)
  return [type, {
    fill: `var(--stage-${step})`,
    text: `var(--stage-fg-${step})`,
    // The two types past the fifth step reuse a colour, so they also carry a
    // hatch so colour is never the only difference.
    pattern: i >= STAGE_COUNT,
    patternId: `hatch-${i}`,
  }]
}))

export function typeFill(type) {
  return TYPE_STYLE[type]?.fill || 'var(--nodata)'
}

export function typeText(type) {
  return TYPE_STYLE[type]?.text || 'var(--nodata-fg)'
}

export function typePattern(type) {
  return TYPE_STYLE[type]?.pattern || false
}

/** Three-level ramp for control level — one hue, three strengths. */
export const CONTROL_FILL = { High: 'var(--q-high)', Medium: 'var(--q-medium)', Low: 'var(--q-low)' }
export const CONTROL_TEXT = { High: 'var(--q-high-fg)', Medium: 'var(--q-medium-fg)', Low: 'var(--q-low-fg)' }
export const CONTROL_LINE = { High: 'var(--q-high)', Medium: 'var(--q-medium)', Low: 'var(--q-low-line)' }

/** Hex equivalents, for the PDF (which cannot read CSS variables). */
export const HEX = {
  stage: ['#7A1F2B', '#944229', '#9F5F2E', '#B59345', '#A7BF6F'],
  stageFg: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#1F1D1B', '#1F1D1B'],
  control: { High: '#7A1F2B', Medium: '#B7C0A6', Low: '#F3F5EF' },
  granate: '#7A1F2B',
  granateDark: '#5C1520',
  sage: '#8A9A7B',
  sageDark: '#5E6E52',
  sageLight: '#E6EBE1',
  ink: '#1F1D1B',
  warmGrey: '#6B6560',
  line: '#D9D4CC',
  white: '#FFFFFF',
  noData: '#CFCAC2',
}

export function typeHex(type) {
  const i = LEVER_TYPES.indexOf(type)
  return i < 0 ? HEX.noData : HEX.stage[i % STAGE_COUNT]
}

export function typeHexFg(type) {
  const i = LEVER_TYPES.indexOf(type)
  return i < 0 ? HEX.ink : HEX.stageFg[i % STAGE_COUNT]
}

// --- Delivery status -------------------------------------------------------
// Builder override of the brand's "granate is the only action colour" rule.
// Granate is reserved for navigation and actions; status carries its own hues
// so "At risk" and "Delayed" read before the words are read. Contrast of each
// pair is recorded in src/index.css.
export const STATUSES = ['On track', 'At risk', 'Delayed', 'Not started']

const STATUS_VAR = {
  'On track': 'ontrack',
  'At risk': 'atrisk',
  Delayed: 'delayed',
  'Not started': 'notstarted',
}

const STATUS_HEX = {
  'On track': '#2F6B40',
  'At risk': '#A14A06',
  Delayed: '#B3261E',
  'Not started': '#6B6560',
}

/** { solid, soft, hex } per status, stable in every view and in the PDF. */
export const STATUS_STYLE = Object.fromEntries(STATUSES.map((s) => [s, {
  solid: `var(--st-${STATUS_VAR[s]})`,
  soft: `var(--st-${STATUS_VAR[s]}-soft)`,
  hex: STATUS_HEX[s],
}]))

export function statusSolid(status) {
  return STATUS_STYLE[status]?.solid || 'var(--text-meta)'
}

export function statusSoft(status) {
  return STATUS_STYLE[status]?.soft || 'var(--surface-alt)'
}

export function statusHex(status) {
  return STATUS_HEX[status] || HEX.warmGrey
}

/** Plain-English definition of each column, shown on the board itself. */
export const STATUS_MEANING = {
  'On track': 'Started, funded, and moving at the pace the pathway assumes.',
  'At risk': 'Moving, but something outside Garment Corp’s control could stop it. '
    + 'Usually a supplier’s decision, not yours.',
  Delayed: 'Already behind the start year in your model. The pathway is assuming a date this '
    + 'project will miss.',
  'Not started': 'Agreed, nothing begun. Fine if the start year is years out. A problem if it '
    + 'is not.',
}
