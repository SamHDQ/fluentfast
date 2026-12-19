interface Segment {
  value: number // minutos hechos
  max: number // meta en minutos
  color: string
}

interface Props {
  segments: Segment[]
  size?: number
  stroke?: number
  centerTop: string
  centerBottom: string
}

/** Anillo dividido en N segmentos iguales (uno por meta), cada uno se llena con su progreso. */
export default function ProgressRing({
  segments,
  size = 220,
  stroke = 16,
  centerTop,
  centerBottom
}: Props) {
  const r = (size - stroke) / 2
  const c = size / 2
  const circumference = 2 * Math.PI * r
  const n = segments.length
  const gapDeg = 8
  const segDeg = 360 / n - gapDeg
  const segLen = (segDeg / 360) * circumference

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {segments.map((seg, i) => {
          const startDeg = (360 / n) * i + gapDeg / 2
          const ratio = Math.min(1, seg.value / seg.max)
          const rotate = `rotate(${startDeg} ${c} ${c})`
          return (
            <g key={i} transform={rotate}>
              <circle
                cx={c}
                cy={c}
                r={r}
                fill="none"
                stroke="rgb(var(--border))"
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${segLen} ${circumference}`}
              />
              {ratio > 0 && (
                <circle
                  cx={c}
                  cy={c}
                  r={r}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  strokeDasharray={`${segLen * ratio} ${circumference}`}
                  style={{ transition: 'stroke-dasharray 0.4s ease' }}
                />
              )}
            </g>
          )
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold">{centerTop}</span>
        <span className="text-sm text-neutral-400">{centerBottom}</span>
      </div>
    </div>
  )
}
