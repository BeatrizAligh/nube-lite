import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { useForm, useWatch } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { createOrder } from '../api/orders'
import { fetchProduct } from '../api/products'
import { reconcile, StaleCartError } from '../features/checkout/revalidate'
import { Bruma } from '../components/Bruma'
import { cartTotals, lineSubtotal } from '../features/cart/cartLogic'
import { useCartStore } from '../features/cart/cartStore'
import {
  checkoutSchema,
  PAYMENT_METHODS,
  type CheckoutData,
  type CheckoutInput,
} from '../features/checkout/checkoutSchema'
import { useOrderStore, type ConfirmedOrder } from '../features/checkout/orderStore'
import { formatUsd } from '../lib/format'

interface FieldProps {
  id: keyof CheckoutInput
  label: string
  error?: string
  className?: string
  children: (props: {
    id: string
    'aria-invalid': boolean
    'aria-describedby'?: string
  }) => React.ReactNode
}

function Field({ id, label, error, className = '', children }: FieldProps) {
  const errorId = `${id}-error`
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[15px] font-semibold">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? errorId : undefined,
      })}
      {error ? (
        <motion.p
          id={errorId}
          className="mt-2 text-sm font-semibold text-error"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 0] }}
          transition={{ duration: 0.35 }}
        >
          {error}
        </motion.p>
      ) : null}
    </div>
  )
}

const inputClass =
  'h-14 w-full rounded-[18px] border-2 border-transparent bg-blanco px-5 text-[17px] transition-colors outline-none placeholder:text-gris-claro focus-visible:border-cobalto focus-visible:bg-superficie aria-[invalid=true]:border-error'

interface OrderSnapshot {
  firstName: string
  order: ConfirmedOrder
}

export function CheckoutPage() {
  const items = useCartStore((state) => state.items)
  const settle = useCartStore((state) => state.settle)
  const replaceItems = useCartStore((state) => state.replace)
  const saveOrder = useOrderStore((state) => state.set)
  const navigate = useNavigate()
  const totals = cartTotals(items)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutInput, unknown, CheckoutData>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched',
    defaultValues: {
      nombre: '',
      correo: '',
      telefono: '',
      direccion: '',
      ciudad: '',
      pago: undefined,
    },
  })
  const payment = useWatch({ control, name: 'pago' })

  // El pedido viaja como instantánea: lo que se edite durante el envío no se mezcla.
  // onSuccess vive en las opciones de la mutación, así se aplica aunque la página se desmonte.
  const order = useMutation({
    mutationFn: async (snapshot: OrderSnapshot) => {
      // Antes de confirmar se revalidan precio y stock contra la API: un carrito guardado
      // hace días (o alterado) no se confirma con datos viejos.
      const current = useCartStore.getState().items
      const fresh = await Promise.all(current.map((item) => fetchProduct(item.id)))
      const result = reconcile(current, fresh)
      if (result.changed) {
        replaceItems(result.items)
        throw new StaleCartError()
      }
      return createOrder(
        snapshot.order.lines.map((line) => ({ id: line.id, quantity: line.quantity })),
      )
    },
    onSuccess: (cart, snapshot) => {
      saveOrder({ ...snapshot.order, id: cart.id }, snapshot.firstName)
      settle(snapshot.order.lines)
    },
  })

  // HU-05: sin productos no hay checkout (salvo mientras se envía o justo después de confirmar).
  if (items.length === 0 && !order.isPending && !order.isSuccess)
    return <Navigate to="/productos" replace />

  const onSubmit = (data: CheckoutData) => {
    if (order.isPending) return
    const snapshot: OrderSnapshot = {
      firstName: data.nombre.split(' ')[0] ?? '',
      order: {
        id: 0,
        units: totals.count,
        total: totals.total,
        savings: totals.savings,
        payment: PAYMENT_METHODS.find((method) => method.value === data.pago)?.label ?? '',
        lines: items.map((item) => ({
          id: item.id,
          title: item.title,
          quantity: item.quantity,
          subtotal: lineSubtotal(item),
        })),
      },
    }
    order.mutate(snapshot, {
      onSuccess: () => navigate('/checkout/confirmacion', { replace: true }),
    })
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 pb-24 sm:px-6">
      <div className="relative">
        <h1 className="text-4xl sm:text-[56px]">Finaliza tu compra</h1>
        <p className="mt-2 text-lg text-gris">
          Revisa tus datos y elige cómo pagar. Tardas menos de un minuto.
        </p>
        <Bruma still pose="explora" className="absolute -top-8 right-0 hidden w-36 lg:block" />
      </div>

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-[40px] bg-superficie p-6 shadow-[0_20px_50px_rgba(16,26,56,0.05)] sm:p-12"
          aria-describedby="checkout-privacidad"
        >
          <fieldset>
            <legend className="font-display text-2xl font-black">¿A quién se lo enviamos?</legend>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field
                id="nombre"
                label="Nombre completo"
                error={errors.nombre?.message}
                className="sm:col-span-2"
              >
                {(a11y) => (
                  <input
                    {...a11y}
                    {...register('nombre')}
                    autoComplete="name"
                    maxLength={80}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field id="correo" label="Correo" error={errors.correo?.message}>
                {(a11y) => (
                  <input
                    {...a11y}
                    {...register('correo')}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    maxLength={120}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field id="telefono" label="Teléfono" error={errors.telefono?.message}>
                {(a11y) => (
                  <input
                    {...a11y}
                    {...register('telefono')}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={14}
                    placeholder="300 123 4567"
                    className={inputClass}
                  />
                )}
              </Field>
              <Field
                id="direccion"
                label="Dirección"
                error={errors.direccion?.message}
                className="sm:col-span-2"
              >
                {(a11y) => (
                  <input
                    {...a11y}
                    {...register('direccion')}
                    autoComplete="street-address"
                    maxLength={120}
                    className={inputClass}
                  />
                )}
              </Field>
              <Field id="ciudad" label="Ciudad" error={errors.ciudad?.message}>
                {(a11y) => (
                  <input
                    {...a11y}
                    {...register('ciudad')}
                    autoComplete="address-level2"
                    maxLength={60}
                    className={inputClass}
                  />
                )}
              </Field>
            </div>
          </fieldset>

          <fieldset className="mt-10" aria-describedby={errors.pago ? 'pago-error' : undefined}>
            <legend className="font-display text-2xl font-black">¿Cómo quieres pagar?</legend>
            <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {PAYMENT_METHODS.map((method) => {
                const checked = payment === method.value
                return (
                  <label
                    key={method.value}
                    className={`relative cursor-pointer rounded-[24px] border-2 p-5 transition-[transform,background-color,border-color,box-shadow,color] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalto ${checked ? 'border-cobalto bg-tinte shadow-[0_10px_24px_rgba(36,71,238,0.15)]' : 'border-linea hover:-translate-y-0.5 hover:border-[#c9d2f5]'}`}
                  >
                    <input
                      type="radio"
                      value={method.value}
                      {...register('pago')}
                      className="sr-only"
                    />
                    <span className="block pr-8 font-display text-lg font-black [overflow-wrap:anywhere]">
                      {method.label}
                    </span>
                    <span className="mt-1 block text-[13px] leading-5 text-gris">
                      {method.hint}
                    </span>
                    {checked ? (
                      <motion.span
                        className="absolute top-3 right-3 grid size-7 place-items-center rounded-full bg-amarillo text-noche text-sm font-bold"
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                        aria-hidden="true"
                      >
                        ✓
                      </motion.span>
                    ) : null}
                  </label>
                )
              })}
            </div>
            {errors.pago ? (
              <p id="pago-error" className="mt-3 text-sm font-semibold text-error">
                {errors.pago.message}
              </p>
            ) : null}
          </fieldset>

          <ul id="checkout-privacidad" className="mt-8 space-y-2 text-sm text-gris">
            <li className="flex gap-2">
              <span aria-hidden="true">🔒</span> Compra simulada: nunca pedimos datos de tarjeta ni
              contraseñas.
            </li>
            <li className="flex gap-2">
              <span aria-hidden="true">☁️</span> Tus datos solo se usan para este pedido: no los
              guardamos en el navegador.
            </li>
          </ul>

          {order.isError ? (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-[#fdecec] px-5 py-4 text-[#a51d1d] dark:bg-[#481e2b] dark:text-[#ffb4ab]"
            >
              <span className="font-semibold">
                {order.error instanceof StaleCartError
                  ? order.error.message
                  : 'No pudimos confirmar tu pedido. Tus datos siguen aquí.'}
              </span>
              <button
                type="submit"
                className="rounded-full bg-error px-4 py-2 font-semibold text-white"
              >
                Reintentar
              </button>
            </div>
          ) : null}

          <motion.button
            type="submit"
            disabled={order.isPending}
            aria-busy={order.isPending}
            className="mt-8 flex h-16 w-full items-center justify-center gap-3 rounded-full bg-cobalto text-lg font-semibold text-white shadow-[0_12px_28px_rgba(36,71,238,0.35)] transition-colors hover:bg-cobalto-hondo disabled:cursor-wait disabled:bg-gris-claro lg:hidden"
            whileTap={{ scale: 0.96 }}
          >
            {order.isPending ? 'Confirmando…' : `Confirmar pedido · ${formatUsd(totals.total)}`}
          </motion.button>
          <button
            type="submit"
            disabled={order.isPending}
            id="confirmar-escritorio"
            className="hidden"
            tabIndex={-1}
            aria-hidden="true"
          />
        </form>

        <aside
          aria-labelledby="resumen-titulo"
          className="rounded-[40px] bg-noche p-8 text-white lg:sticky lg:top-28"
        >
          <h2 id="resumen-titulo" className="text-3xl">
            Tu pedido
          </h2>
          <ul className="mt-6 space-y-5">
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[56px_1fr_auto] items-center gap-4">
                <span className="relative size-14 rounded-[18px] bg-superficie">
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="absolute -top-2 -left-1 size-16 -rotate-6 object-contain"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{item.title}</span>
                  <span className="text-sm text-[#c9cee4]">× {item.quantity}</span>
                </span>
                <span className="font-semibold tabular-nums">{formatUsd(lineSubtotal(item))}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-white/15 pt-5">
            <div className="flex justify-between text-[#c9cee4]">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-white tabular-nums">
                {formatUsd(totals.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between font-semibold text-amarillo">
              <dt>Ahorro por descuentos</dt>
              <dd className="font-bold tabular-nums">−{formatUsd(totals.savings)}</dd>
            </div>
            <div className="flex justify-between text-[#c9cee4]">
              <dt>Envío</dt>
              <dd className="font-semibold text-white">Gratis</dd>
            </div>
            <div className="flex items-baseline justify-between pt-3">
              <dt className="font-display text-xl font-black">Total</dt>
              <dd className="font-display text-3xl font-black tabular-nums">
                {formatUsd(totals.total)}
              </dd>
            </div>
          </dl>
          <motion.button
            type="button"
            onClick={() => document.getElementById('confirmar-escritorio')?.click()}
            disabled={order.isPending}
            aria-busy={order.isPending}
            className="mt-8 hidden h-16 w-full items-center justify-center rounded-full bg-amarillo text-lg font-bold text-noche shadow-[0_12px_28px_rgba(245,239,157,0.35)] transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60 lg:flex"
            whileTap={{ scale: 0.96 }}
          >
            {order.isPending ? 'Confirmando…' : 'Confirmar pedido'}
          </motion.button>
        </aside>
      </div>
    </div>
  )
}
