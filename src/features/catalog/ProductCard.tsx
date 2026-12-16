import { useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { productQuery } from '../../api/queries'
import type { Product } from '../../api/types'
import { Stars } from '../../components/Stars'
import { categoryLabel } from '../../lib/categories'
import { studioPhoto } from '../../lib/studio'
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
  const photo = studioPhoto(product.id, 'small')
  // Carrusel de la miniatura: foto de estudio (si hay), miniatura y hasta 2 fotos más de la API.
  const gallery = [...(photo ? [photo] : []), product.thumbnail, ...product.images.slice(1, 3)]
  const [slide, setSlide] = useState(0)
  const [direction, setDirection] = useState(1)
  const current = gallery[slide] ?? product.thumbnail
  const currentIsPhoto = current === photo
  const go = (step: number) => {
    setDirection(step)
    setSlide((value) => (value + step + gallery.length) % gallery.length)
  }
  const prefetch = () => void queryClient.prefetchQuery(productQuery(product.id))

  const plus = (
    <motion.button
      type="button"
      disabled={out}
      onClick={() => addToCart(product, 1, imageRef.current)}
      aria-label={out ? `${product.title} agotado` : `Agregar ${product.title} al carrito`}
      className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full bg-cobalto text-white shadow-[0_10px_20px_rgba(36,71,238,0.35)] transition-colors hover:bg-cobalto-hondo disabled:bg-gris-claro"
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
  )

  return (
    <motion.article
      className="group relative h-full"
      initial={{ opacity: 0, y: 70, scale: 0.9, rotate: index % 2 === 0 ? -4 : 4 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 15, delay: (index % 4) * 0.08 }}
      onPointerEnter={prefetch}
      onFocus={prefetch}
    >
      {/* Tarjeta contenida: foto en su escenario arriba, datos y acción abajo. */}
      <motion.div
        className="relative flex h-full flex-col rounded-[30px] bg-superficie p-2.5 shadow-[0_16px_36px_rgba(16,26,56,0.08)] ring-1 ring-linea transition-shadow duration-300 group-hover:shadow-[0_26px_50px_rgba(36,71,238,0.18)]"
        style={tilt.style}
        onPointerMove={tilt.onPointerMove}
        onPointerLeave={tilt.onPointerLeave}
        whileHover={{ y: -8 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      >
        <div
          className={`relative aspect-[10/9] rounded-[24px] overflow-hidden ${STAGES[(index + Math.floor(index / 4)) % 2]} shadow-[inset_0_2px_0_rgba(255,255,255,0.6),inset_0_-20px_34px_rgba(16,26,56,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]`}
        >
          <span
            className="absolute top-[8%] left-1/2 size-[70%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_50%_45%,var(--color-superficie)_0%,transparent_70%)] opacity-80"
            aria-hidden="true"
          />
          <CardShape variant={index % 3} />
          <span
            className="absolute bottom-[9%] left-1/2 h-[7%] w-[52%] -translate-x-1/2 rounded-[50%] bg-[rgba(10,16,40,0.24)] blur-[8px] transition-[opacity,transform] duration-500 group-hover:scale-x-75 group-hover:opacity-50"
            aria-hidden="true"
          />
          <AnimatePresence initial={false} custom={direction}>
            <motion.img
              key={current}
              ref={imageRef}
              src={current}
              alt={
                slide === 0
                  ? product.title
                  : `${product.title}, foto ${slide + 1} de ${gallery.length}`
              }
              loading="lazy"
              width={currentIsPhoto ? 600 : 300}
              height={currentIsPhoto ? 600 : 300}
              custom={direction}
              initial={{ opacity: 0, x: direction * 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -60, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className={
                currentIsPhoto
                  ? 'absolute inset-0 size-full rounded-[24px] object-cover'
                  : 'absolute inset-x-[10%] bottom-[8%] aspect-square w-[80%] object-contain object-bottom drop-shadow-[0_14px_14px_rgba(16,26,56,0.22)]'
              }
            />
          </AnimatePresence>
          {gallery.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={`Foto anterior de ${product.title}`}
                className="absolute top-1/2 left-2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-superficie/90 text-xl font-bold text-cobalto shadow-[0_6px_14px_rgba(16,26,56,0.15)] transition-opacity focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={`Foto siguiente de ${product.title}`}
                className="absolute top-1/2 right-2 z-10 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-superficie/90 text-xl font-bold text-cobalto shadow-[0_6px_14px_rgba(16,26,56,0.15)] transition-opacity focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100"
              >
                ›
              </button>
              <div
                className="absolute inset-x-0 bottom-2.5 z-10 flex justify-center gap-1.5"
                aria-hidden="true"
              >
                {gallery.map((src, dot) => (
                  <span
                    key={src}
                    className={`h-1.5 rounded-full transition-all duration-300 ${dot === slide ? 'w-5 bg-cobalto' : 'w-1.5 bg-noche/25'}`}
                  />
                ))}
              </div>
            </>
          ) : null}
          {discount > 0 ? (
            <span className="absolute top-3 left-3 rounded-full bg-amarillo px-2.5 py-0.5 text-sm font-bold text-noche">
              −{discount}%
            </span>
          ) : null}
          <WishButton product={product} className="absolute top-2 right-2 !size-10" />
        </div>

        <div className="flex flex-1 flex-col px-2 pt-4 pb-1">
          <h3 className="line-clamp-2 min-h-11 text-[17px] leading-[22px] font-bold">
            <Link
              to={`/productos/${product.id}`}
              className="rounded-md after:absolute after:inset-0 after:rounded-[30px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-cobalto"
            >
              {product.title}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-sm text-gris">
            {product.brand ?? categoryLabel(product.category)}
          </p>
          <Stars rating={product.rating} size={12} className="mt-1.5 text-[13px]" />
          {/* Móvil: precio en su propia fila para que siempre quepa; escritorio: acción a la derecha. */}
          <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 pt-3">
            <p className="font-display text-[22px] leading-7 font-black whitespace-nowrap tabular-nums">
              {formatUsd(price)}
            </p>
            {discount > 0 ? (
              <p className="col-start-1 row-start-2 self-start text-[13px] text-gris-claro line-through tabular-nums">
                <span className="sr-only">Antes </span>
                {formatUsd(product.price)}
              </p>
            ) : null}
            <div className="col-start-2 row-span-2 row-start-1 self-center">{plus}</div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  )
}
