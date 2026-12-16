import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Isotype } from './Isotype'

/**
 * Fondo con profundidad: manchas de color y nubes en tres capas que se desplazan
 * a distinta velocidad con el scroll. Fijo detrás del contenido y solo decorativo.
 */
export function ParallaxSky() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const lejos = useTransform(scrollY, [0, 4000], [0, reduce ? 0 : -260])
  const medio = useTransform(scrollY, [0, 4000], [0, reduce ? 0 : -620])
  const cerca = useTransform(scrollY, [0, 4000], [0, reduce ? 0 : -1100])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: lejos }}>
        <span className="absolute -top-32 -left-40 size-[520px] rounded-full bg-tinte opacity-70 blur-3xl" />
        <span className="absolute top-[60%] -right-48 size-[560px] rounded-full bg-tinte-2 opacity-80 blur-3xl" />
        <span className="absolute top-[140%] left-[20%] size-[480px] rounded-full bg-tinte opacity-60 blur-3xl" />
      </motion.div>
      <motion.div className="absolute inset-0 text-tinte-fuerte" style={{ y: medio }}>
        <Isotype className="absolute top-[18%] left-[4%] w-40 opacity-50" />
        <Isotype className="absolute top-[75%] right-[6%] w-56 opacity-40" />
        <Isotype className="absolute top-[130%] left-[10%] w-48 opacity-45" />
        <Isotype className="absolute top-[180%] right-[14%] w-40 opacity-40" />
      </motion.div>
      <motion.div className="absolute inset-0 text-cobalto" style={{ y: cerca }}>
        <Isotype className="absolute top-[45%] left-[48%] w-16 opacity-10" />
        <Isotype className="absolute top-[110%] right-[30%] w-20 opacity-10" />
        <Isotype className="absolute top-[210%] left-[30%] w-14 opacity-10" />
      </motion.div>
    </div>
  )
}
