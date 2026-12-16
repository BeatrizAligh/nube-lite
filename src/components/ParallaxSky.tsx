import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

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
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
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

      {/* Cordillera lejana. La base sólida de 600 px evita que se vea el borde al subir. */}
      <motion.div
        className="absolute inset-x-0 bottom-[calc(-6vh-600px)] text-tinte"
        style={{ y: montanas }}
      >
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="block h-[34vh] w-full">
          <path
            fill="currentColor"
            d="M0 320V190l120-70 110 50 130-100 140 90 120-50 140 80 140-100 140 60 140-70 140 80 120-40v200Z"
          />
          <path
            fill="var(--color-superficie)"
            opacity="0.7"
            d="M360 70l-34 26 18 4 16-12 18 14 16-6zM900 90l-30 24 16 2 14-10 16 12 16-6zM1180 80l-28 22 15 3 13-9 15 11 14-5z"
          />
        </svg>
        <div className="-mt-px h-[600px] bg-current" />
      </motion.div>

      {/* Colinas cercanas, con la misma base sólida. */}
      <motion.div
        className="absolute inset-x-0 bottom-[calc(-10vh-600px)] text-tinte-fuerte opacity-80"
        style={{ y: colinas }}
      >
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="block h-[26vh] w-full">
          <path fill="currentColor" d="M0 320V240q180-90 360-10t360-10 360 20 360-40v120Z" />
        </svg>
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
