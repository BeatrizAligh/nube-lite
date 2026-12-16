import { useQueryClient } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { productQuery } from '../../api/queries'
import type { Product } from '../../api/types'
import { Stars } from '../../components/Stars'
import { categoryLabel } from '../../lib/categories'
import { POP_CATEGORIES, studioPhoto } from '../../lib/studio'
import { discountedPrice, formatUsd } from '../../lib/format'
import { useTilt } from '../../lib/useTilt'
import { useAddToCart } from '../cart/useAddToCart'
import { WishButton } from '../wishlist/WishButton'

/** Escenarios con degradado suave (azul y amarillo de la marca). */
const STAGES = [
  'bg-linear-160 from-tinte to-tinte-fuerte',
  'bg-linear-160 from-tinte-2 to-amarillo/45 dark:to-tinte-fuerte',
] as const
/** Formas de la marca que acompañan a cada producto (rotan por posición). */
function CardShape({ variant }: { variant: number }) {
  const common =
    'pointer-events-none absolute text-cobalto/25 transition-transform duration-700 ease-[var(--ease-spring)]'
  if (variant === 0) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={`${common} top-[30%] left-[9%] size-6 group-hover:rotate-45`}
        aria-hidden="true"
      >
        <path
          d="M12 2c.6 5 2.9 7.4 8 8-5.1.6-7.4 3-8 8-.6-5-2.9-7.4-8-8 5.1-.6 7.4-3 8-8Z"
          fill="currentColor"
        />
      </svg>
    )
  }
  if (variant === 1) {
    return (
      <span
        className={`${common} top-[34%] right-[9%] size-5 rounded-full border-[3px] border-current group-hover:-translate-y-2`}
        aria-hidden="true"
      />
    )
  }
  return (
    <svg
      viewBox="0 0 40 20"
      className={`${common} top-[32%] left-[7%] w-9 group-hover:translate-x-1`}
      aria-hidden="true"
    >
      <path d="M8 18h24a6 6 0 0 0 0-12 8 8 0 0 0-15-2A7 7 0 0 0 8 18Z" fill="currentColor" />
    </svg>
  )
}

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const imageRef = useRef<HTMLImageElement>(null)
  const tilt = useTilt(7)
  const queryClient = useQueryClient()
  const addToCart = useAddToCart()
  const price = discountedPrice(product.price, product.discountPercentage)
  const discount = Math.round(product.discountPercentage)
  const out = product.stock < 1
  const photo = studioPhoto(product.id)
  // Sale de la tarjeta solo si su silueta lo permite (y no hay foto de estudio).
  const pops = !photo && POP_CATEGORIES.has(product.category)
  const prefetch = () => void queryClient.prefetchQuery(productQuery(product.id))

  const plus = (
    <motion.button
      type="button"
      disabled={out}
      onClick={() => addToCart(product, 1, imageRef.current)}
      aria-label={out ? `${product.title} agotado` : `Agregar ${product.title} al carrito`}
      className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-cobalto text-white shadow-[0_10px_20px_rgba(36,71,238,0.35)] transition-colors hover:bg-cobalto-hondo disabled:bg-gris-claro sm:size-12"
      whileHover={{ scale: 1.1, rotate: 90 }}
      whileTap={{ scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 400, damping: 12 }}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5 sm:size-6"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    </motion.button>
  )

  return (
    <motion.article
      className="group relative h-full"
      initial={{ opacity: 0, y: 48, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 200, damping: 22, delay: (index % 4) * 0.07 }}
      onPointerEnter={prefetch}
      onFocus={prefetch}
    >
      {/* Tarjeta contenida: foto en su escenario arriba, datos y acción abajo. */}
      <motion.div
        className="relative flex h-full flex-col rounded-[30px] bg-superficie p-2 shadow-[0_16px_36px_rgba(16,26,56,0.08)] ring-1 ring-linea transition-shadow duration-300 group-hover:shadow-[0_26px_50px_rgba(36,71,238,0.18)] sm:p-2.5"
        style={tilt.style}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        whileHover={{ y: -8 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        <div
          className={`relative aspect-[10/9] rounded-[24px] ${photo ? 'overflow-hidden' : ''} ${STAGES[(index + Math.floor(index / 4)) % 2]} shadow-[inset_0_2px_0_rgba(255,255,255,0.6),inset_0_-20px_34px_rgba(16,26,56,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]`}
        >
          {photo ? (
            // Foto de estudio: ocupa todo el escenario.
            <img
              ref={imageRef}
              src={photo}
              alt={product.title}
              loading="lazy"
              width={600}
              height={600}
              className="absolute inset-0 size-full rounded-[24px] object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
            />
          ) : (
            <>
              <span
                className="absolute top-[8%] left-1/2 size-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_45%,var(--color-superficie)_0%,transparent_70%)] opacity-80"
                aria-hidden="true"
              />
              <CardShape variant={index % 3} />
              <span
                className="absolute bottom-[9%] left-1/2 h-[7%] w-[52%] -translate-x-1/2 rounded-[50%] bg-[rgba(10,16,40,0.24)] blur-[8px] transition-[opacity,transform] duration-500 group-hover:scale-x-75 group-hover:opacity-50"
                aria-hidden="true"
              />
              <img
                ref={imageRef}
                src={product.thumbnail}
                alt={product.title}
                loading="lazy"
                width={300}
                height={300}
                className={`absolute left-1/2 aspect-square -translate-x-1/2 object-contain object-bottom drop-shadow-[0_14px_14px_rgba(16,26,56,0.22)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-3 group-hover:scale-[1.06] ${
                  pops ? 'bottom-[5%] w-[106%]' : 'bottom-[8%] w-[80%]'
                }`}
              />
            </>
          )}
          {discount > 0 ? (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-amarillo px-2.5 py-0.5 text-[13px] font-bold text-noche sm:top-3 sm:left-3 sm:text-sm">
              −{discount}%
            </span>
          ) : null}
          <WishButton product={product} className="absolute top-2 right-2 !size-9 sm:!size-10" />
        </div>

        <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1 sm:px-2 sm:pt-4">
          <h3 className="line-clamp-2 min-h-10 text-[15px] leading-5 font-bold sm:min-h-11 sm:text-[17px] sm:leading-[22px]">
            <Link
              to={`/productos/${product.id}`}
              className="rounded-md after:absolute after:inset-0 after:rounded-[30px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-cobalto"
            >
              {product.title}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-[13px] text-gris sm:text-sm">
            {product.brand ?? categoryLabel(product.category)}
          </p>
          <Stars rating={product.rating} size={12} className="mt-1.5 text-[13px]" />
          {/* Móvil: precio en su propia fila para que siempre quepa; escritorio: acción a la derecha. */}
          <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 pt-3">
            <p className="col-span-2 font-display text-base leading-6 font-black whitespace-nowrap tabular-nums min-[380px]:text-lg sm:col-span-1 sm:text-[22px] sm:leading-7">
              {formatUsd(price)}
            </p>
            {discount > 0 ? (
              <p className="col-start-1 row-start-2 self-center text-xs text-gris-claro line-through tabular-nums sm:self-start sm:text-[13px]">
                <span className="sr-only">Antes </span>
                {formatUsd(product.price)}
              </p>
            ) : null}
            <div className="col-start-2 row-start-2 sm:row-span-2 sm:row-start-1 sm:self-center">
              {plus}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  )
}
