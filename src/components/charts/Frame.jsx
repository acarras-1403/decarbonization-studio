// Shared chart frame: hairline axes, tick labels, generous white space. Every
// chart that uses it gets the same geometry, so the eye compares across views.

export const PAD = { top: 18, right: 18, bottom: 34, left: 62 }

export default function Frame({
  width = 760, height = 300, pad = PAD, xTicks = [], yTicks = [], yFormat = String,
  xFormat = String, title, children, yLabel, legend, className,
}) {
  const plot = {
    x: pad.left,
    y: pad.top,
    w: width - pad.left - pad.right,
    h: height - pad.top - pad.bottom,
  }
  return (
    <figure className={className}>
      {title ? (
        <figcaption className="mb-2 font-semibold text-text-main">{title}</figcaption>
      ) : null}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        style={{ maxHeight: height * 1.1 }}
      >
        {yTicks.map((t) => (
          <g key={`y${t.value}`}>
            <line
              x1={plot.x} x2={plot.x + plot.w} y1={t.y} y2={t.y}
              stroke="var(--line)" strokeWidth="0.75"
            />
            <text
              x={plot.x - 7} y={t.y + 3.5} textAnchor="end"
              fontSize="11" fill="var(--text-meta)"
            >
              {yFormat(t.value)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text
            key={`x${t.value}`} x={t.x} y={plot.y + plot.h + 16} textAnchor="middle"
            fontSize="11" fill="var(--text-meta)"
          >
            {xFormat(t.value)}
          </text>
        ))}
        {yLabel ? (
          <text
            x={12} y={plot.y + plot.h / 2} fontSize="11" fill="var(--text-meta)"
            textAnchor="middle" transform={`rotate(-90 12 ${plot.y + plot.h / 2})`}
          >
            {yLabel}
          </text>
        ) : null}
        <line
          x1={plot.x} x2={plot.x} y1={plot.y} y2={plot.y + plot.h}
          stroke="var(--line)" strokeWidth="1"
        />
        {children(plot)}
      </svg>
      {legend ? <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">{legend}</div> : null}
    </figure>
  )
}

/** A legend entry: a mark plus its words, so colour is never the only cue. */
export function LegendItem({ colour, dash, shape = 'line', children, pattern }) {
  return (
    <span className="inline-flex items-center gap-2 text-[14px] text-text-meta">
      <svg width="18" height="12" aria-hidden="true">
        {shape === 'line' ? (
          <line
            x1="0" y1="6" x2="18" y2="6" stroke={colour} strokeWidth="2"
            strokeDasharray={dash || undefined}
          />
        ) : (
          <>
            <rect x="1" y="1" width="16" height="10" fill={colour} />
            {/* Types past the fifth reuse a fill, so they also carry a hatch. */}
            {pattern ? (
              <>
                <path d="M1 11 L11 1 M7 11 L17 1" stroke="var(--surface)" strokeWidth="1.6" />
                <rect x="1" y="1" width="16" height="10" fill="none" stroke="var(--ink)" strokeWidth="0.8" />
              </>
            ) : null}
          </>
        )}
      </svg>
      {children}
    </span>
  )
}
