import { motion, useReducedMotion } from 'motion/react'
import { lazy, Suspense, type CSSProperties } from 'react'

export type BrumaPose = 'saludo' | 'explora' | 'celebra'

const MODEL_URL: string = import.meta.env.VITE_BRUMA_MODEL_URL ?? '/bruma/bruma.glb'
const BrumaModel = lazy(() => import('./BrumaModel'))

interface BrumaProps {
  pose?: BrumaPose
  className?: string
  style?: CSSProperties
  /** Si es true, Bruma flota suavemente. */
  float?: boolean
  decorative?: boolean
  /** Fuerza la ilustración (sin cargar el visor 3D) en lugares secundarios. */
  still?: boolean
}

/**
 * Mascota Bruma. Usa el modelo 3D animado (GLB) si existe VITE_BRUMA_MODEL_URL;
 * mientras tanto muestra la ilustración del manual de marca.
 */
export function Bruma({
  pose = 'saludo',
  className = '',
  style,
  float = true,
  decorative = true,
  still = false,
}: BrumaProps) {
  // Con movimiento reducido no se carga el modelo animado: queda la ilustración.
  const reduce = useReducedMotion()
  const fallback = (
    <img
      src="/bruma/bruma-320.webp"
      srcSet="/bruma/bruma-320.webp 320w, /bruma/bruma.webp 640w"
      sizes="(min-width: 1024px) 240px, 160px"
      decoding="async"
      alt={decorative ? '' : 'Bruma, la mascota de Nube Lite'}
      className="size-full object-contain drop-shadow-[0_24px_30px_rgba(16,26,56,0.18)]"
      draggable={false}
    />
  )
  return (
    <motion.div
      className={`select-none ${float ? 'animate-bob' : ''} ${className}`}
      style={style}
      aria-hidden={decorative ? true : undefined}
      whileHover={{ scale: 1.06, rotate: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 14 }}
    >
      {MODEL_URL && !still && !reduce ? (
        <Suspense fallback={fallback}>
          <BrumaModel src={MODEL_URL} pose={pose} />
        </Suspense>
      ) : (
        fallback
      )}
    </motion.div>
  )
}
