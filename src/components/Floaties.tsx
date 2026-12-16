import type { CSSProperties } from 'react'
import { Isotype } from './Isotype'

type Kind = 'destello' | 'punto' | 'aro' | 'nube' | 'mas'

export interface Floaty {
  kind: Kind
  /** Posición en % del contenedor. */
  x: number
  y: number
  size: number
  tone?: 'amarillo' | 'cobalto' | 'tinte' | 'blanco'
  delay?: number
}

const TONES = {
  amarillo: 'text-amarillo-vivo',
  cobalto: 'text-cobalto',
  tinte: 'text-[#d9e1ff]',
  blanco: 'text-white',
} as const

function Shape({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'destello':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-full">
          <path d="M12 0c.9 6.2 5.8 11.1 12 12-6.2.9-11.1 5.8-12 12-.9-6.2-5.8-11.1-12-12C6.2 11.1 11.1 6.2 12 0Z" />
        </svg>
      )
    case 'punto':
      return <span className="block size-full rounded-full bg-current" />
    case 'aro':
      return <span className="block size-full rounded-full border-[3px] border-current" />
    case 'mas':
      return (
        <svg
          viewBox="0 0 24 24"
          className="size-full"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M12 3v18M3 12h18" />
        </svg>
      )
    case 'nube':
      return <Isotype className="size-full" />
  }
}

/** Detalles decorativos que flotan (destellos, nubecitas, puntos). Son solo decoración. */
export function Floaties({ items, className = '' }: { items: Floaty[]; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {items.map((item, index) => {
        const style: CSSProperties = {
          left: `${item.x}%`,
          top: `${item.y}%`,
          width: item.size,
          height: item.kind === 'nube' ? item.size * 0.6 : item.size,
          animationDelay: `${item.delay ?? (index % 7) * -0.9}s`,
          animationDuration: item.kind === 'destello' ? undefined : `${5 + (index % 5)}s`,
        }
        const animation = item.kind === 'destello' ? 'animate-twinkle' : 'animate-bob'
        return (
          <span
            key={index}
            className={`absolute ${animation} ${TONES[item.tone ?? 'cobalto']}`}
            style={style}
          >
            <Shape kind={item.kind} />
          </span>
        )
      })}
    </div>
  )
}
