import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { CloudBank } from './SkyScene'

/** Nube esponjosa hecha con círculos (dibujo propio, sin recursos externos). */
function Puff({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 90" className={className} aria-hidden="true">
      <g fill="currentColor">
        <circle cx="60" cy="55" r="32" />
        <circle cx="100" cy="40" r="40" />
        <circle cx="142" cy="55" r="30" />
        <rect x="30" y="55" width="140" height="35" rx="17" />
      </g>
    </svg>
  )
}

/**
 * Paisaje de fondo con parallax: cordillera lejana, colinas y nubes en capas que se
 * desplazan a distinta velocidad con el scroll. Fijo detrás del contenido; decorativo.
 */
export function ParallaxSky() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const k = reduce ? 0 : 1
  const montanas = useTransform(scrollY, [0, 4000], [0, -140 * k])
  const colinas = useTransform(scrollY, [0, 4000], [0, -320 * k])
  const nubesLejos = useTransform(scrollY, [0, 4000], [0, -600 * k])
  const nubesCerca = useTransform(scrollY, [0, 4000], [0, -1300 * k])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden sm:block"
    >
      {/* Luz del cielo */}
      <div className="absolute inset-x-0 top-0 h-[60vh] bg-[radial-gradient(ellipse_at_70%_0%,var(--color-tinte)_0%,transparent_65%)]" />

      {/* Nubes lejanas, lentas */}
      <motion.div className="absolute inset-0 text-superficie" style={{ y: nubesLejos }}>
        <Puff className="absolute top-[14%] left-[6%] w-56 animate-[deriva_40s_ease-in-out_infinite] opacity-90 drop-shadow-[0_10px_20px_rgba(36,71,238,0.10)]" />
        <Puff className="absolute top-[38%] right-[4%] w-72 animate-[deriva_52s_ease-in-out_infinite_reverse] opacity-90 drop-shadow-[0_10px_20px_rgba(36,71,238,0.10)]" />
        <Puff className="absolute top-[92%] left-[28%] w-64 animate-[deriva_46s_ease-in-out_infinite] opacity-90" />
        <Puff className="absolute top-[150%] right-[18%] w-60 animate-[deriva_44s_ease-in-out_infinite_reverse] opacity-90" />
        <Puff className="absolute top-[210%] left-[8%] w-72 animate-[deriva_50s_ease-in-out_infinite] opacity-90" />
      </motion.div>

      {/* Bancos de nubes (lejanos y cercanos) con base sólida para no mostrar bordes. */}
      <motion.div
        className="absolute inset-x-0 bottom-[calc(-4vh-600px)] text-tinte"
        style={{ y: montanas }}
      >
        <CloudBank className="block h-[22vh] w-full" />
        <div className="-mt-px h-[600px] bg-current" />
      </motion.div>
      <motion.div
        className="absolute inset-x-0 bottom-[calc(-10vh-600px)] text-tinte-fuerte opacity-70"
        style={{ y: colinas }}
      >
        <CloudBank className="block h-[18vh] w-full" />
        <div className="-mt-px h-[600px] bg-current" />
      </motion.div>

      {/* Nubecitas rápidas, al frente */}
      <motion.div className="absolute inset-0 text-cobalto" style={{ y: nubesCerca }}>
        <Puff className="absolute top-[55%] left-[44%] w-20 opacity-[0.12]" />
        <Puff className="absolute top-[120%] right-[34%] w-24 opacity-[0.12]" />
        <Puff className="absolute top-[190%] left-[22%] w-16 opacity-[0.12]" />
      </motion.div>
    </div>
  )
}
