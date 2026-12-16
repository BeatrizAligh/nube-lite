import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Bruma } from '../../components/Bruma'
import { QuantityStepper } from '../../components/QuantityStepper'
import { formatUsd } from '../../lib/format'
import { cartTotals, lineSubtotal, unitPrice } from './cartLogic'
import { useCartStore } from './cartStore'

interface CartViewProps {
  /** Se llama al navegar fuera (para cerrar el panel). */
  onNavigate?: () => void
  headingId?: string
}

export function CartView({ onNavigate, headingId }: CartViewProps) {
  const items = useCartStore((state) => state.items)
  const setQuantity = useCartStore((state) => state.setQuantity)
  const remove = useCartStore((state) => state.remove)
  const totals = cartTotals(items)
  const lines = items.length

  if (lines === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
        <motion.div
          initial={{ scale: 0.6, rotate: -10, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 12 }}
        >
          <Bruma still pose="explora" className="w-40" />
        </motion.div>
        <h2 id={headingId} className="text-3xl">
          Tu nube está vacía
        </h2>
        <p className="max-w-xs text-gris">
          Agrega algo que te guste y lo guardamos aquí, aunque cierres la página.
        </p>
        <Link
          to="/productos"
          onClick={onNavigate}
          className="mt-2 rounded-full bg-cobalto px-6 py-3 font-semibold text-white shadow-[0_10px_24px_rgba(36,71,238,0.35)] transition-transform hover:-translate-y-0.5"
        >
          Explorar el catálogo
        </Link>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-6 pt-2 pb-4 sm:px-8">
        <h2 id={headingId} className="text-4xl sm:text-[44px]">
          Tu nube
        </h2>
        <p className="text-gris">
          {lines} {lines === 1 ? 'producto' : 'productos'}, {totals.count}{' '}
          {totals.count === 1 ? 'unidad' : 'unidades'}
        </p>
      </div>
      <ul className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-4 sm:px-8">
        <AnimatePresence>
          {items.map((item, index) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, x: 70, rotate: 4, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, x: -140, rotate: -8, scale: 0.9, transition: { duration: 0.28 } }}
              transition={{ type: 'spring', stiffness: 280, damping: 18, delay: index * 0.06 }}
              className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-x-3 sm:grid-cols-[84px_minmax(0,1fr)_auto] sm:gap-x-4"
            >
              <div className="relative size-16 rounded-[22px] bg-tinte sm:size-[84px] sm:rounded-[26px]">
                {/* Rebota cada vez que cambia la cantidad */}
                <motion.img
                  key={item.quantity}
                  src={item.thumbnail}
                  alt=""
                  className="absolute -top-2 left-0 size-[70px] object-contain sm:-top-3 sm:size-[90px] drop-shadow-[0_10px_10px_rgba(16,26,56,0.15)]"
                  loading="lazy"
                  initial={{ scale: 1.25, rotate: -16, y: -6 }}
                  animate={{ scale: 1, rotate: -6, y: 0 }}
                  whileHover={{ rotate: 4, scale: 1.08 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 12 }}
                />
              </div>
              <div className="min-w-0">
                <p className="leading-5 font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-gris">{formatUsd(unitPrice(item))} c/u</p>
                <div className="mt-2 flex flex-wrap items-center gap-2 sm:gap-3">
                  <QuantityStepper
                    value={item.quantity}
                    max={item.stock}
                    onChange={(value) => setQuantity(item.id, value)}
                    label={`Cantidad de ${item.title}`}
                  />
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    className="rounded-full px-2 py-1 text-sm font-semibold text-gris underline underline-offset-4 hover:text-error"
                  >
                    Quitar<span className="sr-only"> {item.title}</span>
                  </button>
                </div>
              </div>
              <motion.p
                key={lineSubtotal(item)}
                className="col-start-2 mt-2 justify-self-start font-display text-lg font-black tabular-nums sm:col-start-3 sm:row-start-1 sm:mt-0 sm:justify-self-auto"
                initial={{ scale: 1.25, y: -4 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 14 }}
              >
                {formatUsd(lineSubtotal(item))}
              </motion.p>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="space-y-3 border-t border-linea px-6 pt-5 pb-6 sm:px-8">
        <dl className="space-y-3">
          <div className="flex justify-between text-gris">
            <dt>Subtotal</dt>
            <dd className="font-semibold text-tinta tabular-nums">{formatUsd(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between rounded-2xl bg-amarillo text-noche px-4 py-3 font-semibold">
            <dt>Ahorro por descuentos</dt>
            <motion.dd
              key={totals.savings}
              className="font-bold tabular-nums"
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 14 }}
            >
              −{formatUsd(totals.savings)}
            </motion.dd>
          </div>
          <div className="flex items-baseline justify-between pt-1">
            <dt className="font-display text-xl font-black">Total</dt>
            <dd className="font-display text-3xl font-black tabular-nums">
              <motion.span
                key={totals.total}
                initial={{ scale: 1.25, rotate: -3 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 11 }}
                className="inline-block"
              >
                {formatUsd(totals.total)}
              </motion.span>
            </dd>
          </div>
        </dl>
        <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.96 }}>
          <Link
            to="/checkout"
            onClick={onNavigate}
            className="relative flex h-16 items-center justify-center overflow-hidden rounded-full bg-cobalto text-lg font-semibold text-white shadow-[0_12px_26px_rgba(36,71,238,0.35)]"
          >
            {/* Destello que recorre el botón al abrir el carrito */}
            <motion.span
              aria-hidden="true"
              className="absolute inset-y-0 w-1/3 -skew-x-12 bg-white/25"
              initial={{ left: '-40%' }}
              animate={{ left: '140%' }}
              transition={{ duration: 0.9, delay: 0.5, ease: 'easeInOut' }}
            />
            <span className="relative">Ir a pagar</span>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
