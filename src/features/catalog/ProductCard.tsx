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
const TILTS = [0, -4, 5, -3, 6, -5]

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
        <span
          className="absolute inset-x-[18%] bottom-[14%] h-5 rounded-[50%] bg-noche/20 blur-[9px] transition-[opacity,transform] duration-300 group-hover:scale-x-75 group-hover:opacity-60"
          aria-hidden="true"
        />
        <span
          className="absolute top-[8%] left-[10%] h-1/3 w-1/2 rounded-full bg-superficie/60 blur-2xl"
          aria-hidden="true"
        />
        <img
          ref={imageRef}
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          width={300}
          height={300}
          className="absolute -top-[9%] left-[6%] w-[88%] object-contain drop-shadow-[0_16px_18px_rgba(16,26,56,0.18)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-3 group-hover:scale-[1.07] group-hover:-rotate-6"
          style={{ rotate: `${TILTS[index % TILTS.length] ?? 0}deg` }}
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
