import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useEffect, type CSSProperties } from 'react'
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

/** Cada detalle se desplaza con el mouse según su profundidad: efecto de capas. */
function FloatyItem({
  item,
  index,
  px,
  py,
}: {
  item: Floaty
  index: number
  px: MotionValue<number>
  py: MotionValue<number>
}) {
  const depth = (index % 2 === 0 ? 1 : -1) * (8 + (index % 4) * 7)
  const x = useTransform(px, (v) => v * depth)
  const y = useTransform(py, (v) => v * depth)
  const style: CSSProperties = {
    left: `${item.x}%`,
    top: `${item.y}%`,
    width: item.size,
    height: item.kind === 'nube' ? item.size * 0.6 : item.size,
  }
  const animation = item.kind === 'destello' ? 'animate-twinkle' : 'animate-bob'
  return (
    <motion.span className="absolute" style={{ ...style, x, y }}>
      <span
        className={`block size-full ${animation} ${TONES[item.tone ?? 'cobalto']}`}
        style={{
          animationDelay: `${item.delay ?? (index % 7) * -0.9}s`,
          animationDuration: item.kind === 'destello' ? undefined : `${5 + (index % 5)}s`,
        }}
      >
        <Shape kind={item.kind} />
      </span>
    </motion.span>
  )
}

/** Detalles decorativos que flotan (destellos, nubecitas, puntos) y siguen al mouse. */
export function Floaties({ items, className = '' }: { items: Floaty[]; className?: string }) {
  const reduce = useReducedMotion()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const px = useSpring(rawX, { stiffness: 60, damping: 18 })
  const py = useSpring(rawY, { stiffness: 60, damping: 18 })

  useEffect(() => {
    if (reduce) return
    const onMove = (event: PointerEvent) => {
      rawX.set((event.clientX / window.innerWidth) * 2 - 1)
      rawY.set((event.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, rawX, rawY])

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {items.map((item, index) => (
        <FloatyItem key={index} item={item} index={index} px={px} py={py} />
      ))}
    </div>
  )
}
