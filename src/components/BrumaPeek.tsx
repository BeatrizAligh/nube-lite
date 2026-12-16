import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition } from 'motion/react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useMediaQuery } from '../lib/useMediaQuery'
import { Bruma } from './Bruma'

type Side = 'izquierda' | 'derecha' | 'abajo'
const SIDES: Side[] = ['derecha', 'izquierda', 'abajo']

const PLACES: Record<
  Side,
  { box: string; hidden: TargetAndTransition; shown: TargetAndTransition; rotate: number }
> = {
  derecha: { box: 'right-0 bottom-[24%]', hidden: { x: '110%' }, shown: { x: '38%' }, rotate: -18 },
  izquierda: {
    box: 'left-0 bottom-[34%]',
    hidden: { x: '-110%' },
    shown: { x: '-38%' },
    rotate: 18,
  },
  abajo: { box: 'bottom-0 left-[10%]', hidden: { y: '110%' }, shown: { y: '42%' }, rotate: 0 },
}

/** De vez en cuando Bruma se asoma por un borde, saluda y se vuelve a esconder. */
export function BrumaPeek() {
  const reduce = useReducedMotion()
  const [side, setSide] = useState<Side | null>(null)
  // Solo en pantallas grandes: en móvil y tablet taparía acciones de compra.
  const wide = useMediaQuery('(min-width: 1280px)')
  // Solo en catálogo y detalle: en carrito y checkout no debe tapar nada.
  const { pathname } = useLocation()
  const enabled = wide && pathname.startsWith('/productos')

  useEffect(() => {
    if (reduce || !enabled) return
    let timer = 0
    let turn = 0
    const schedule = (wait: number) => {
      timer = window.setTimeout(() => {
        setSide(SIDES[turn++ % SIDES.length] ?? 'derecha')
        timer = window.setTimeout(() => {
          setSide(null)
          schedule(22_000 + Math.random() * 18_000)
        }, 4200)
      }, wait)
    }
    schedule(12_000)
    return () => window.clearTimeout(timer)
  }, [reduce, enabled])

  if (!enabled || reduce) return null
  const place = side ? PLACES[side] : null

  return (
    <AnimatePresence>
      {side && place ? (
        <motion.div
          key={side}
          aria-hidden="true"
          className={`pointer-events-none fixed z-30 w-40 ${place.box}`}
          initial={place.hidden}
          animate={place.shown}
          exit={place.hidden}
          transition={{ type: 'spring', stiffness: 140, damping: 16 }}
        >
          <motion.div
            style={{ rotate: place.rotate }}
            animate={{ rotate: [place.rotate, place.rotate + 6, place.rotate - 4, place.rotate] }}
            transition={{ duration: 1.4, delay: 0.5, ease: 'easeInOut' }}
          >
            {/* Modelo 3D saludando (la ilustración queda como respaldo mientras carga). */}
            <Bruma pose="saludo" float={false} className="w-full" />
          </motion.div>
          <motion.span
            className={`absolute -top-6 rounded-full bg-superficie px-3 py-1.5 text-sm font-bold whitespace-nowrap text-tinta shadow-[0_10px_24px_rgba(16,26,56,0.15)] ${side === 'derecha' ? 'right-[60%]' : 'left-[60%]'}`}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 400, damping: 16 }}
          >
            ¡Psst! ¿Ya viste las ofertas?
          </motion.span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
