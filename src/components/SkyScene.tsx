import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { Isotype } from './Isotype'

/** Nube plana de ilustración: lóbulos y base recta (dibujo propio). */
export function FlatCloud({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 200" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M40 200c-30 0-40-40-12-56 4-38 46-58 78-38 14-48 86-62 116-18 34-30 96-14 104 38 38 0 58 44 34 74Z"
      />
    </svg>
  )
}

/** Banco de nubes ancho y continuo. */
export function CloudBank({ className = '' }: { className?: string }) {
  const bumps = Array.from({ length: 12 }, (_, i) => i)
  return (
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className={className} aria-hidden="true">
      <g fill="currentColor">
        {bumps.map((i) => (
          <circle
            key={i}
            cx={i * 130 + 40}
            cy={i % 2 === 0 ? 110 : 140}
            r={i % 3 === 0 ? 120 : 95}
          />
        ))}
        <rect x="0" y="140" width="1440" height="80" />
      </g>
    </svg>
  )
}

/** Grano de papel sobre el cielo, como en la ilustración de referencia. */
function Grain() {
  return (
    <svg className="absolute inset-0 size-full opacity-[0.16] mix-blend-overlay" aria-hidden="true">
      <filter id="grano">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grano)" />
    </svg>
  )
}

const SPARKLE =
  'M12 0c.9 6.2 5.8 11.1 12 12-6.2.9-11.1 5.8-12 12-.9-6.2-5.8-11.1-12-12C6.2 11.1 11.1 6.2 12 0Z'

function useLayer(scrollY: MotionValue<number>, distance: number, reduce: boolean | null) {
  return useTransform(scrollY, [0, 900], [0, reduce ? 0 : distance])
}

/**
 * Escena del hero: cielo cobalto de día (azul noche con luna y estrellas en modo oscuro)
 * con capas de nubes que se mueven a distinta velocidad al hacer scroll.
 */
export function SkyScene() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const fondo = useLayer(scrollY, 60, reduce)
  const medio = useLayer(scrollY, 140, reduce)
  const frente = useLayer(scrollY, -120, reduce)
  const cierre = useLayer(scrollY, -200, reduce)

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#1730d8_0%,#2447ee_55%,#2f55ff_100%)] dark:bg-[linear-gradient(180deg,#0a1030_0%,#111a44_60%,#16205a_100%)]" />

      {/* Nubes lejanas, lentas */}
      <motion.div className="absolute inset-0" style={{ y: fondo }}>
        <FlatCloud className="absolute -top-10 -right-24 w-[620px] text-[#3b5cf5] opacity-90 dark:text-[#2a45d8]" />
        <FlatCloud className="absolute top-[52%] -left-40 w-[560px] text-[#3456f3] opacity-80 dark:text-[#2340d0]" />
        <FlatCloud className="absolute top-[30%] right-[8%] w-[520px] text-[#9fb0f7] opacity-55 dark:text-[#6f82e6]" />
      </motion.div>

      {/* Noche: luna y estrellas */}
      <div className="absolute top-[8%] right-[30%] hidden dark:block">
        <svg viewBox="0 0 60 60" className="w-16 drop-shadow-[0_0_18px_rgba(245,239,157,0.55)]">
          <path fill="#f5ef9d" d="M40 6a26 26 0 1 0 14 44A22 22 0 0 1 40 6Z" />
        </svg>
        <svg viewBox="0 0 24 24" className="absolute -top-4 -left-16 w-4 animate-twinkle">
          <path fill="#f5ef9d" d={SPARKLE} />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="absolute top-14 -left-10 w-5 animate-twinkle [animation-delay:-1.2s]"
        >
          <path fill="#f5ef9d" d={SPARKLE} />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="absolute -top-2 left-24 w-3 animate-twinkle [animation-delay:-2s]"
        >
          <path fill="#f5ef9d" d={SPARKLE} />
        </svg>
      </div>

      {/* Nubes medias (solo en pantallas grandes, para no tapar el texto en móvil) */}
      <motion.div className="absolute inset-0" style={{ y: medio }}>
        <FlatCloud className="absolute top-[22%] right-[-2%] hidden w-[460px] animate-[deriva_38s_ease-in-out_infinite] text-[#f6f3ea] lg:block dark:text-[#aab6f2]" />
        <FlatCloud className="absolute top-[44%] right-[22%] hidden w-[300px] animate-[deriva_46s_ease-in-out_infinite_reverse] text-[#b8c4fa] opacity-80 lg:block dark:text-[#7d8fe8]" />
        <div className="absolute top-[80%] left-[4%] hidden animate-[deriva_30s_ease-in-out_infinite] items-center text-[#f6f3ea] sm:flex">
          <span className="mr-1 flex flex-col gap-1.5">
            <span className="block h-1 w-10 rounded-full bg-amarillo" />
            <span className="block h-1 w-14 rounded-full bg-amarillo" />
          </span>
          <Isotype className="w-20" />
        </div>
      </motion.div>

      {/* Bancos al frente: suben más rápido; la base sólida evita que se vea un borde. */}
      <motion.div className="absolute inset-x-0 bottom-[-406px]" style={{ y: frente }}>
        <CloudBank className="block h-28 w-full text-[#b8c4fa] opacity-70 sm:h-36 dark:text-[#9aa8f0] dark:opacity-60" />
        <div className="-mt-px h-[400px] bg-[#b8c4fa] opacity-70 dark:bg-[#9aa8f0] dark:opacity-60" />
      </motion.div>
      <motion.div className="absolute inset-x-0 bottom-[-414px]" style={{ y: cierre }}>
        <CloudBank className="block h-28 w-full text-blanco sm:h-36" />
        <div className="-mt-px h-[400px] bg-blanco" />
      </motion.div>
      <Grain />
    </div>
  )
}
