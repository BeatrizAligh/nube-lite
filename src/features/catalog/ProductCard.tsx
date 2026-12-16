import { useQueryClient } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { productQuery } from '../../api/queries'
import type { Product } from '../../api/types'
import { Stars } from '../../components/Stars'
import { discountedPrice, formatUsd } from '../../lib/format'
import { useTilt } from '../../lib/useTilt'
import { useAddToCart } from '../cart/useAddToCart'
import { WishButton } from '../wishlist/WishButton'

const TINTS = ['bg-tinte', 'bg-tinte-2'] as const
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
  const prefetch = () => void queryClient.prefetchQuery(productQuery(product.id))

  return (
    <motion.article
      className="group relative"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24, delay: (index % 12) * 0.04 }}
      onPointerEnter={prefetch}
      onFocus={prefetch}
    >
      <motion.div
        className={`relative aspect-square rounded-[40px] ${TINTS[(index + Math.floor(index / 4)) % 2]} transition-[background-color,box-shadow] duration-300 group-hover:bg-tinte-fuerte group-hover:shadow-[0_24px_40px_rgba(36,71,238,0.22)]`}
        style={tilt.style}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        whileHover={{ y: -10 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        {/* Escenario: luz interior, halo, podio y sombra de contacto para dar volumen. */}
        <span
          className="absolute inset-0 rounded-[40px] shadow-[inset_0_2px_0_rgba(255,255,255,0.55),inset_0_-24px_40px_rgba(16,26,56,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),inset_0_-24px_40px_rgba(0,0,0,0.18)]"
          aria-hidden="true"
        />
        <span
          className="absolute top-[12%] left-1/2 size-[66%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_40%,var(--color-superficie)_0%,transparent_68%)] opacity-90"
          aria-hidden="true"
        />
        <CardShape variant={index % 3} />
        <span
          className="absolute bottom-[13%] left-1/2 h-[17%] w-[70%] -translate-x-1/2 rounded-[50%] bg-[linear-gradient(180deg,var(--color-superficie)_0%,var(--color-tinte-fuerte)_100%)] shadow-[0_14px_22px_rgba(16,26,56,0.14),inset_0_-5px_10px_rgba(16,26,56,0.08)]"
          aria-hidden="true"
        />
        <span
          className="absolute bottom-[19%] left-1/2 h-[6%] w-[50%] -translate-x-1/2 rounded-[50%] bg-[rgba(10,16,40,0.26)] blur-[7px] transition-[opacity,transform] duration-500 group-hover:scale-x-75 group-hover:opacity-50"
          aria-hidden="true"
        />
        <img
          ref={imageRef}
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          width={300}
          height={300}
          className="absolute bottom-[11%] left-1/2 aspect-square w-[80%] -translate-x-1/2 object-contain object-bottom drop-shadow-[0_12px_14px_rgba(16,26,56,0.2)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-4 group-hover:scale-[1.05]"
        />
        {discount > 0 ? (
          <span className="absolute top-4 left-4 rounded-full bg-amarillo text-noche px-3 py-1 text-[15px] font-bold">
            −{discount}%
          </span>
        ) : null}
        <WishButton
          product={product}
          className="absolute right-3 bottom-3 opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100 sm:aria-pressed:opacity-100"
        />
      </motion.div>
      <div className="mt-5 grid grid-cols-1 items-end gap-x-3 px-1 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <h3 className="line-clamp-2 min-h-12 font-sans text-lg leading-6 font-semibold">
            <Link
              to={`/productos/${product.id}`}
              className="rounded-md after:absolute after:inset-0 after:rounded-[40px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-cobalto"
            >
              {product.title}
            </Link>
          </h3>
          <Stars rating={product.rating} className="mt-1.5" />
          <p className="mt-1.5 font-display text-xl leading-7 font-black whitespace-nowrap tabular-nums sm:text-[26px] sm:leading-8">
            {formatUsd(price)}
          </p>
          {discount > 0 ? (
            <p className="text-sm text-gris-claro line-through tabular-nums">
              <span className="sr-only">Antes </span>
              {formatUsd(product.price)}
            </p>
          ) : null}
        </div>
        <motion.button
          type="button"
          disabled={out}
          onClick={() => addToCart(product, 1, imageRef.current)}
          aria-label={out ? `${product.title} agotado` : `Agregar ${product.title} al carrito`}
          className="absolute top-3 right-3 z-10 grid size-11 shrink-0 place-items-center sm:relative sm:top-auto sm:right-auto sm:size-14 rounded-full bg-cobalto text-white shadow-[0_10px_20px_rgba(36,71,238,0.35)] transition-colors hover:bg-cobalto-hondo disabled:bg-gris-claro"
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.8 }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </motion.button>
      </div>
    </motion.article>
  )
}
