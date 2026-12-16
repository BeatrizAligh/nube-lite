import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Bruma } from '../components/Bruma'
import { Isotype } from '../components/Isotype'
import { useOrderStore } from '../features/checkout/orderStore'
import { formatUsd } from '../lib/format'

const COLORS = ['#F2E66B', '#F5EF9D', '#2447EE', '#FFFFFF']

function Confetti() {
  const reduce = useReducedMotion()
  const pieces = useMemo(
    () =>
      Array.from({ length: 54 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 9) * 0.12,
        size: 8 + ((i * 7) % 14),
        color: COLORS[i % COLORS.length] ?? '#F5EF9D',
        cloud: i % 6 === 0,
        drift: ((i * 13) % 80) - 40,
        spin: ((i * 47) % 540) - 270,
      })),
    [],
  )
  if (reduce) return null
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-0"
          style={{ left: `${p.left}%`, color: p.color }}
          initial={{ y: -40, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '110vh', x: p.drift, rotate: p.spin, opacity: [1, 1, 0.6] }}
          transition={{ duration: 3.2 + (i % 5) * 0.4, delay: p.delay, ease: 'easeIn' }}
        >
          {p.cloud ? (
            <Isotype className="h-4 w-7" />
          ) : (
            <span
              className="block rounded-[3px]"
              style={{ width: p.size, height: p.size * 0.55, background: p.color }}
            />
          )}
        </motion.span>
      ))}
    </div>
  )
}

export function ConfirmationPage() {
  const order = useOrderStore((state) => state.last)
  const firstName = useOrderStore((state) => state.firstName)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  if (!order) return <Navigate to="/productos" replace />

  return (
    <section className="relative mx-3 mt-6 overflow-hidden rounded-[48px] bg-noche px-6 py-16 text-white sm:mx-6 sm:px-14 sm:py-24">
      <Confetti />
      <div
        className="absolute top-1/2 left-[22%] size-[520px] -translate-1/2 rounded-full bg-cobalto/50 blur-[90px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div
          initial={{ scale: 0.4, y: 80, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 11, delay: 0.1 }}
          className="mx-auto w-56 sm:w-80"
        >
          <Bruma pose="celebra" decorative={false} />
        </motion.div>
        <div>
          <motion.h1
            className="text-5xl leading-none sm:text-[80px]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 160, damping: 16 }}
          >
            ¡Pedido confirmado{firstName ? `, ${firstName}` : ''}!
          </motion.h1>
          <p className="mt-5 font-display text-3xl font-black text-amarillo">Pedido #{order.id}</p>
          <p className="mt-3 text-lg text-[#c9cee4]">Te avisaremos cuando esté en camino.</p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            <li className="rounded-full bg-white/10 px-4 py-2 text-[15px] font-semibold">
              {order.units} {order.units === 1 ? 'unidad' : 'unidades'}
            </li>
            <li className="rounded-full bg-white/10 px-4 py-2 text-[15px] font-semibold">
              Total {formatUsd(order.total)}
            </li>
            <li className="rounded-full bg-white/10 px-4 py-2 text-[15px] font-semibold">
              {order.payment}
            </li>
          </ul>
          <ul
            className="mt-6 max-w-md space-y-2 rounded-[24px] bg-white/5 p-5 text-[15px]"
            aria-label="Resumen del pedido"
          >
            {order.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-4">
                <span className="min-w-0 truncate">
                  {line.quantity} × {line.title}
                </span>
                <span className="font-semibold tabular-nums">{formatUsd(line.subtotal)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-4 border-t border-white/15 pt-2 text-amarillo">
              <span>Ahorraste</span>
              <span className="font-bold tabular-nums">{formatUsd(order.savings)}</span>
            </li>
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link
              to="/productos"
              className="rounded-full bg-amarillo px-8 py-4 text-lg font-bold text-noche transition-transform hover:-translate-y-0.5"
            >
              Volver a la tienda
            </Link>
            <span className="text-[15px] text-[#c9cee4]">Tu carrito quedó vacío.</span>
          </div>
        </div>
      </div>
    </section>
  )
}
