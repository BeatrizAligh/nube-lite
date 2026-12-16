import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { cartTotals } from '../features/cart/cartLogic'
import { useCartStore } from '../features/cart/cartStore'
import { Bruma } from './Bruma'
import { CART_TARGET_ID } from './FlyLayer'
import { Isotype } from './Isotype'

export function CartButton() {
  const items = useCartStore((state) => state.items)
  const pulse = useCartStore((state) => state.pulse)
  const open = useCartStore((state) => state.open)
  const panelOpen = useCartStore((state) => state.isOpen)
  const { count } = cartTotals(items)
  const [peek, setPeek] = useState(false)
  const [scope, animate] = useAnimate<HTMLButtonElement>()
  const reduce = useReducedMotion()

  useEffect(() => {
    if (pulse === 0) return
    if (!reduce && scope.current) {
      animate(scope.current, { scale: [1, 1.18, 0.94, 1.04, 1] }, { duration: 0.6, delay: 0.75 })
    }
    const show = window.setTimeout(() => setPeek(true), 650)
    const hide = window.setTimeout(() => setPeek(false), 2400)
    return () => {
      window.clearTimeout(show)
      window.clearTimeout(hide)
    }
  }, [pulse, animate, scope, reduce])

  return (
    <div className="relative">
      <AnimatePresence>
        {peek ? (
          <motion.div
            className="pointer-events-none absolute -top-2 -right-5 z-0 w-16 sm:w-20"
            initial={{ y: 40, rotate: 0, opacity: 0 }}
            animate={{ y: 34, rotate: -14, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 14 }}
          >
            <Bruma still pose="celebra" float={false} />
          </motion.div>
        ) : null}
      </AnimatePresence>
      <motion.button
        type="button"
        ref={scope}
        id={CART_TARGET_ID}
        onClick={open}
        aria-label={`Abrir tu carrito, ${count} ${count === 1 ? 'unidad' : 'unidades'}`}
        className="relative z-10 flex h-12 items-center gap-2 rounded-full bg-cobalto pr-2 pl-4 font-semibold text-white shadow-[0_8px_20px_rgba(36,71,238,0.35)] transition-colors hover:bg-cobalto-hondo"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.94 }}
      >
        <Isotype className="h-4 w-7" />
        <span className="hidden sm:inline">Tu nube</span>
        <span className="relative grid size-8 place-items-center overflow-hidden rounded-full bg-amarillo text-sm font-bold text-noche">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={count}
              initial={{ y: 18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -18, opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 500,
                damping: 22,
                delay: panelOpen || reduce ? 0 : 0.7,
              }}
            >
              {count}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.button>
    </div>
  )
}
