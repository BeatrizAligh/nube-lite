import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { productQuery } from '../../api/queries'
import { Stars } from '../../components/Stars'
import { discountedPrice, formatUsd } from '../../lib/format'
import { FEATURED_ID, studioPhoto } from '../../lib/studio'
import { useAddToCart } from '../cart/useAddToCart'

/** «Favorito de la semana»: foto de estudio inclinada que sale de la tarjeta. */
export function FeaturedCard() {
  const { data: product } = useQuery(productQuery(FEATURED_ID))
  const addToCart = useAddToCart()
  const imageRef = useRef<HTMLImageElement>(null)
  const reduce = useReducedMotion()
  const photo = studioPhoto(FEATURED_ID)
  if (!product || !photo) return null
  const price = discountedPrice(product.price, product.discountPercentage)

  return (
    <motion.section
      aria-labelledby="destacado-titulo"
      className="group relative mt-24 grid rounded-[40px] bg-linear-135 from-tinte to-tinte-fuerte p-6 pt-0 shadow-[0_24px_60px_rgba(16,26,56,0.1)] sm:p-10 md:grid-cols-[1fr_1fr] md:items-center md:pt-10"
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ type: 'spring', stiffness: 200, damping: 24 }}
    >
      <div className="relative z-10 order-2 md:order-1">
        <p className="inline-block rounded-full bg-amarillo px-3.5 py-1.5 text-sm font-bold text-noche">
          Favorito de la semana
        </p>
        <h3 id="destacado-titulo" className="mt-4 text-3xl leading-tight sm:text-[44px]">
          <Link
            to={`/productos/${product.id}`}
            className="rounded-md after:absolute after:inset-0 after:rounded-[40px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-cobalto"
          >
            {product.title}
          </Link>
        </h3>
        <Stars rating={product.rating} className="mt-3" />
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <p className="rounded-full bg-superficie px-5 py-3 font-display text-xl font-black tabular-nums shadow-[0_10px_24px_rgba(16,26,56,0.08)]">
            {formatUsd(price)}
          </p>
          <motion.button
            type="button"
            onClick={() => addToCart(product, 1, imageRef.current)}
            className="relative z-10 rounded-full bg-cobalto px-6 py-3 font-semibold text-white shadow-[0_14px_28px_rgba(36,71,238,0.35)] transition-colors hover:bg-cobalto-hondo"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
          >
            Agregar al carrito +
          </motion.button>
        </div>
      </div>
      <div className="relative order-1 -mt-16 mb-6 md:order-2 md:-my-24">
        <img
          ref={imageRef}
          src={photo}
          alt={product.title}
          width={600}
          height={600}
          loading="lazy"
          className="mx-auto w-[86%] max-w-[420px] rotate-6 rounded-[36px] shadow-[0_34px_60px_rgba(16,26,56,0.3)] ring-8 ring-superficie transition-transform duration-700 ease-[var(--ease-spring)] group-hover:rotate-2 group-hover:scale-[1.03]"
        />
      </div>
    </motion.section>
  )
}
