// Shared helpers for the hand-rolled SVG charts. No charting library (spec
// Section 4): one layout idiom shared by the interface and the PDF.

/** A linear scale from a data domain to pixels. */
export function linear(domain, range) {
  const [d0, d1] = domain
  const [r0, r1] = range
  const span = d1 - d0 || 1
  const fn = (v) => r0 + ((v - d0) / span) * (r1 - r0)
  fn.invert = (p) => d0 + ((p - r0) / (r1 - r0 || 1)) * span
  fn.domain = domain
  fn.range = range
  return fn
}

/** A band scale for categorical axes. */
export function band(count, range, padding = 0.2) {
  const [r0, r1] = range
  const step = (r1 - r0) / Math.max(1, count)
  const width = step * (1 - padding)
  const fn = (i) => r0 + i * step + (step - width) / 2
  fn.width = width
  fn.step = step
  return fn
}

/** A rounded upper bound and about five ticks for a value axis. */
export function niceTicks(max, count = 5) {
  if (!(max > 0)) return { max: 1, ticks: [0, 1] }
  const raw = max / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const norm = raw / mag
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag
  const top = Math.ceil(max / step) * step
  const ticks = []
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Number(v.toFixed(10)))
  return { max: top, ticks }
}

/** Ticks for an axis that spans zero, as the MACC does. */
export function signedTicks(min, max, count = 5) {
  const span = Math.max(Math.abs(min), Math.abs(max))
  const { max: top, ticks } = niceTicks(span, Math.max(2, Math.round(count / 2)))
  const all = [...ticks.slice(1).reverse().map((t) => -t), ...ticks]
  return { min: -top, max: top, ticks: all }
}

export function path(points) {
  return points
    .filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
    .join(' ')
}

export function area(top, bottom) {
  const up = top.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
  const down = [...bottom].reverse().map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
  if (!up.length) return ''
  return `M${up.join(' L')} L${down.join(' L')} Z`
}

/** Squarified-enough treemap: rows of blocks that fill the given rectangle. */
export function treemap(values, rect) {
  const total = values.reduce((a, v) => a + v.value, 0)
  if (!(total > 0)) return []
  const out = []
  let { x, y, w, h } = rect
  let remaining = [...values]
  let remainingTotal = total

  while (remaining.length) {
    const horizontal = w >= h
    const side = horizontal ? h : w
    // Take as many items as keep an acceptable aspect ratio in this row.
    let rowTotal = 0
    let take = 0
    let bestRatio = Infinity
    for (let i = 0; i < remaining.length; i += 1) {
      const nextTotal = rowTotal + remaining[i].value
      const depth = ((nextTotal / remainingTotal) * (horizontal ? w : h))
      const worst = Math.max(
        ...remaining.slice(0, i + 1).map((item) => {
          const length = (item.value / nextTotal) * side
          return Math.max(depth / length, length / depth)
        }),
      )
      if (worst > bestRatio && i > 0) break
      bestRatio = worst
      rowTotal = nextTotal
      take = i + 1
    }
    const row = remaining.slice(0, take)
    const depth = (rowTotal / remainingTotal) * (horizontal ? w : h)
    let offset = 0
    for (const item of row) {
      const length = (item.value / rowTotal) * side
      out.push(horizontal
        ? { ...item, x, y: y + offset, w: depth, h: length }
        : { ...item, x: x + offset, y, w: length, h: depth })
      offset += length
    }
    if (horizontal) { x += depth; w -= depth } else { y += depth; h -= depth }
    remaining = remaining.slice(take)
    remainingTotal -= rowTotal
    if (w <= 0.01 || h <= 0.01) break
  }
  return out
}
