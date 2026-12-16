import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Isotype } from './Isotype'

/**
 * Transición circular entre páginas (estilo «iris»): la pantalla se cubre y la página
 * nueva aparece por un círculo que se abre desde el centro.
 */
export function PageIris() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const [previous, setPrevious] = useState(pathname)
  const [run, setRun] = useState(0)
  // La capa solo existe durante la animación: al terminar se retira (no queda nada en pantalla).
  const [active, setActive] = useState(false)

  // Solo cuando cambia la página (no con filtros ni búsquedas).
  if (pathname !== previous) {
    setPrevious(pathname)
    if (!reduce) {
      setRun((value) => value + 1)
      setActive(true)
    }
  }

  useEffect(() => {
    if (!active) return
    const fallback = window.setTimeout(() => setActive(false), 1200)
    return () => window.clearTimeout(fallback)
  }, [active, run])

  if (!active) return null
  const radius =
    typeof window === 'undefined'
      ? 1600
      : Math.hypot(window.innerWidth, window.innerHeight) / 2 + 60

  return (
    <motion.div
      key={run}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] grid place-items-center bg-noche"
      initial={{ '--iris': '0px' } as Record<string, string>}
      animate={{ '--iris': `${radius}px` } as Record<string, string>}
      transition={{ duration: 0.75, ease: [0.65, 0, 0.35, 1], delay: 0.12 }}
      onAnimationComplete={() => setActive(false)}
      style={{
        maskImage:
          'radial-gradient(circle at 50% 50%, transparent var(--iris), #000 calc(var(--iris) + 1px))',
        WebkitMaskImage:
          'radial-gradient(circle at 50% 50%, transparent var(--iris), #000 calc(var(--iris) + 1px))',
      }}
    >
      <motion.span
        className="text-amarillo"
        initial={{ scale: 1, opacity: 1 }}
        animate={{ scale: 0.2, opacity: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <Isotype className="w-20" />
      </motion.span>
    </motion.div>
  )
}
