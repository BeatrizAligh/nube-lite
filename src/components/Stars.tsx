import { formatRating } from '../lib/format'

interface StarsProps {
  rating: number
  size?: number
  showValue?: boolean
  className?: string
}

export function Stars({ rating, size = 14, showValue = true, className = '' }: StarsProps) {
  const pct = Math.max(0, Math.min(100, (rating / 5) * 100))
  const label = `Calificación ${formatRating(rating)} de 5`
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        role="img"
        aria-label={label}
        className="relative inline-flex"
        style={{ fontSize: size }}
      >
        <span className="tracking-[0.08em] text-[#cfd6f5]" aria-hidden="true">
          ★★★★★
        </span>
        <span
          className="absolute inset-y-0 left-0 overflow-hidden tracking-[0.08em] whitespace-nowrap text-cobalto"
          style={{ width: `${pct}%` }}
          aria-hidden="true"
        >
          ★★★★★
        </span>
      </span>
      {showValue ? (
        <span className="text-sm font-semibold text-gris" aria-hidden="true">
          {formatRating(rating)}
        </span>
      ) : null}
    </span>
  )
}
