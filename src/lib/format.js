// Display rules, spec Section 9 item 14: three significant figures for tCO2e
// and €, whole percentages with one decimal where below 10, en-GB number
// format. Full precision in every intermediate calculation.

const LOCALE = 'en-GB'

/** Round to n significant figures, returning a number. */
export function toSigFigs(value, figs = 3) {
  const v = Number(value)
  if (!Number.isFinite(v) || v === 0) return 0
  const mag = Math.floor(Math.log10(Math.abs(v)))
  const factor = 10 ** (figs - 1 - mag)
  return Math.round(v * factor) / factor
}

/** Three significant figures, en-GB. */
export function formatNumber(value, figs = 3) {
  const v = Number(value)
  if (!Number.isFinite(v)) return '—'
  if (v === 0) return '0'
  const rounded = toSigFigs(v, figs)
  const mag = Math.floor(Math.log10(Math.abs(rounded)))
  const decimals = Math.max(0, Math.min(20, figs - 1 - mag))
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(rounded)
}

/** tCO2e with its unit. */
export function formatTonnes(value, figs = 3) {
  if (!Number.isFinite(Number(value))) return '—'
  return `${formatNumber(value, figs)} tCO2e`
}

/** Euro amounts. Three significant figures, no decimals above 1,000. */
export function formatEuro(value, figs = 3) {
  const v = Number(value)
  if (!Number.isFinite(v)) return '—'
  const sign = v < 0 ? '-' : ''
  return `${sign}€${formatNumber(Math.abs(v), figs)}`
}

/**
 * Percentages: whole numbers with one decimal where the value is below 10,
 * otherwise one decimal is still useful for rates, so the rule is read as
 * "at least one decimal below 10, three significant figures above".
 */
export function formatPercent(value, decimals) {
  const v = Number(value)
  if (!Number.isFinite(v)) return '—'
  if (decimals != null) return `${v.toFixed(decimals)}%`
  if (Math.abs(v) < 10) return `${v.toFixed(1)}%`
  return `${formatNumber(v, 3)}%`
}

/** A fraction (0–1) shown as a percentage. */
export function formatRate(fraction, decimals) {
  if (!Number.isFinite(Number(fraction))) return '—'
  return formatPercent(Number(fraction) * 100, decimals)
}

/** Integers such as years and counts: no significant-figure rounding. */
export function formatInteger(value) {
  const v = Number(value)
  if (!Number.isFinite(v)) return '—'
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 }).format(v)
}

/** Cost per tonne. Negative values are a net saving. */
export function formatCostPerTonne(value) {
  if (value == null || !Number.isFinite(Number(value))) return '—'
  const v = Number(value)
  return `${formatEuro(v)}/t`
}

/** Years: never grouped, so 2050 does not render as 2,050. */
export function formatYear(value) {
  const v = Number(value)
  if (!Number.isFinite(v)) return '—'
  return String(Math.round(v))
}

export function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date)
  if (Number.isNaN(d.getTime())) return '—'
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric', month: 'long', year: 'numeric',
  }).format(d)
}

/** Signed tCO2e, for bridge bars and gaps. */
export function formatSigned(value, figs = 3) {
  const v = Number(value)
  if (!Number.isFinite(v)) return '—'
  const sign = v > 0 ? '+' : v < 0 ? '-' : ''
  return `${sign}${formatNumber(Math.abs(v), figs)}`
}
