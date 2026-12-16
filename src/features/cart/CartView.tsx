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
        <Bruma still pose="explora" className="w-40" />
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
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 80, transition: { duration: 0.25 } }}
              className="grid grid-cols-[84px_1fr_auto] items-start gap-x-4"
            >
              <div className="relative size-[84px] rounded-[26px] bg-tinte">
                <img
                  src={item.thumbnail}
                  alt=""
                  className="absolute -top-3 left-0 size-[90px] -rotate-6 object-contain drop-shadow-[0_10px_10px_rgba(16,26,56,0.15)]"
                  loading="lazy"
                />
              </div>
              <div className="min-w-0">
                <p className="leading-5 font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-gris">{formatUsd(unitPrice(item))} c/u</p>
                <div className="mt-2 flex items-center gap-3">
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
              <p className="font-display text-lg font-black tabular-nums">
                {formatUsd(lineSubtotal(item))}
              </p>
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
            <dd className="font-bold tabular-nums">−{formatUsd(totals.savings)}</dd>
          </div>
          <div className="flex items-baseline justify-between pt-1">
            <dt className="font-display text-xl font-black">Total</dt>
            <dd className="font-display text-3xl font-black tabular-nums">
              <motion.span
                key={totals.total}
                initial={{ scale: 1.12 }}
                animate={{ scale: 1 }}
                className="inline-block"
              >
                {formatUsd(totals.total)}
              </motion.span>
            </dd>
          </div>
        </dl>
        <Link
          to="/checkout"
          onClick={onNavigate}
          className="flex h-16 items-center justify-center rounded-full bg-cobalto text-lg font-semibold text-white shadow-[0_12px_26px_rgba(36,71,238,0.35)] transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
        >
          Ir a pagar
        </Link>
      </div>
    </div>
  )
}
