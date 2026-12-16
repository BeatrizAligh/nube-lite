import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../api/client'
import { productQuery } from '../api/queries'
import { Floaties, type Floaty } from '../components/Floaties'
import { QuantityStepper } from '../components/QuantityStepper'
import { Stars } from '../components/Stars'
import { ErrorState } from '../features/catalog/CatalogStates'
import { useCartStore } from '../features/cart/cartStore'
import { useAddToCart } from '../features/cart/useAddToCart'
import { studioPhoto } from '../lib/studio'
import { ArPreview } from '../features/product/ArPreview'
import { WishButton } from '../features/wishlist/WishButton'
import { categoryLabel } from '../lib/categories'
import { discountedPrice, formatDate, formatUsd } from '../lib/format'
import { useTilt } from '../lib/useTilt'
import { NotFoundPage } from './NotFoundPage'

const STAGE_FLOATIES: Floaty[] = [
  { kind: 'destello', x: 86, y: 6, size: 34, tone: 'amarillo' },
  { kind: 'destello', x: 4, y: 24, size: 22 },
  { kind: 'punto', x: 92, y: 58, size: 14 },
  { kind: 'punto', x: 2, y: 70, size: 10, tone: 'amarillo' },
  { kind: 'aro', x: 84, y: 86, size: 24 },
  { kind: 'nube', x: -6, y: 46, size: 62, tone: 'tinte' },
  { kind: 'nube', x: 80, y: 0, size: 48, tone: 'amarillo' },
  { kind: 'mas', x: 96, y: 34, size: 16 },
]

function DetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando producto"
      className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2"
    >
      <div className="aspect-square animate-pulse rounded-full bg-hueso" />
      <div className="space-y-5 pt-8">
        <div className="h-12 w-3/4 animate-pulse rounded-full bg-hueso" />
        <div className="h-6 w-1/3 animate-pulse rounded-full bg-hueso" />
        <div className="h-16 w-1/2 animate-pulse rounded-full bg-hueso-2" />
      </div>
    </div>
  )
}

/** El detalle se monta de nuevo al cambiar de producto (reinicia galería y cantidad). */
export function ProductPage() {
  const { id } = useParams()
  return <ProductDetail key={id} id={id} />
}

function ProductDetail({ id }: { id: string | undefined }) {
  const productId = Number(id)
  const valid = Number.isInteger(productId) && productId > 0
  const {
    data: product,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    ...productQuery(productId),
    enabled: valid,
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 2,
  })
  const [selected, setSelected] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const imageRef = useRef<HTMLImageElement>(null)
  const tilt = useTilt(6)
  const addToCart = useAddToCart()
  const inCart = useCartStore(
    (state) => state.items.find((item) => item.id === productId)?.quantity ?? 0,
  )

  useEffect(() => {
    if (!added) return
    const timer = window.setTimeout(() => setAdded(false), 2200)
    return () => window.clearTimeout(timer)
  }, [added])

  useEffect(() => {
    if (product) document.title = `${product.title} · Nube Lite`
    return () => {
      document.title = 'Nube Lite · Comprar se siente más ligero'
    }
  }, [product])

  if (!valid || (isError && error instanceof ApiError && error.status === 404))
    return <NotFoundPage />
  if (isPending) return <DetailSkeleton />
  if (isError || !product) {
    return (
      <ErrorState
        title="No pudimos cargar este producto"
        description="Revisa tu conexión e inténtalo de nuevo."
        actionLabel="Reintentar"
        onAction={() => void refetch()}
      />
    )
  }

  // La foto de estudio, si existe, encabeza la galería.
  const photo = studioPhoto(product.id)
  const photoSmall = studioPhoto(product.id, 'small')
  const apiImages = product.images.length > 0 ? product.images : [product.thumbnail]
  const gallery = photo ? [photo, ...apiImages] : apiImages
  const mainImage = gallery[selected] ?? product.thumbnail
  const isPhoto = mainImage === photo
  // Carrusel circular: flechas, arrastre y teclado.
  const go = (step: number) =>
    setSelected((index) => (index + step + gallery.length) % gallery.length)
  const price = discountedPrice(product.price, product.discountPercentage)
  const discount = Math.round(product.discountPercentage)
  const reviews = product.reviews ?? []
  const outOfStock = product.stock < 1
  const available = Math.max(0, product.stock - inCart)
  const maxedOut = !outOfStock && available === 0
  const qty = Math.min(quantity, Math.max(available, 1))

  return (
    <article className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-6">
      <Link
        to="/productos"
        className="inline-flex items-center gap-2 rounded-full px-2 py-1 font-semibold text-cobalto transition-transform hover:-translate-x-1"
      >
        <span aria-hidden="true">‹</span> Volver al catálogo
      </Link>

      <div className="mt-6 grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <section className="min-w-0" aria-label="Galería de imágenes">
          <div className="relative">
            <Floaties items={STAGE_FLOATIES} />
            <motion.div
              className="relative mx-auto aspect-square w-full max-w-[560px]"
              style={tilt.style}
              onPointerMove={tilt.onPointerMove}
              onPointerLeave={tilt.onPointerLeave}
            >
              <div className="absolute inset-[4%] rounded-full bg-tinte" />
              <div className="absolute top-[10%] left-[16%] h-1/3 w-1/2 rounded-full bg-superficie/70 blur-3xl" />
              <div className="absolute inset-x-[26%] bottom-[6%] h-8 rounded-[50%] bg-noche/18 blur-md" />
              <AnimatePresence mode="wait">
                <motion.img
                  ref={imageRef}
                  key={mainImage}
                  src={mainImage}
                  // En móvil basta la foto de estudio de 600 px; en escritorio, la de 1000 px.
                  srcSet={
                    isPhoto && photoSmall ? `${photoSmall} 600w, ${mainImage} 1000w` : undefined
                  }
                  sizes={isPhoto ? '(min-width: 1024px) 520px, 90vw' : undefined}
                  alt={`${product.title}, imagen ${selected + 1} de ${gallery.length}`}
                  className={
                    isPhoto
                      ? 'absolute inset-[7%] size-[86%] rounded-[44px] object-cover shadow-[0_34px_60px_rgba(16,26,56,0.28)] ring-8 ring-superficie'
                      : 'absolute inset-[2%] size-[96%] object-contain drop-shadow-[0_28px_30px_rgba(16,26,56,0.2)]'
                  }
                  initial={{ opacity: 0, scale: 0.85, rotate: -8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, rotate: -3, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, rotate: 6, y: -10 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  drag={gallery.length > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.4}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) go(1)
                    else if (info.offset.x > 60) go(-1)
                  }}
                  style={{ cursor: gallery.length > 1 ? 'grab' : undefined }}
                />
              </AnimatePresence>
              {gallery.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Imagen anterior"
                    className="absolute top-1/2 left-0 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-superficie text-2xl font-bold text-cobalto shadow-[0_10px_24px_rgba(16,26,56,0.15)] transition-transform hover:-translate-x-1"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Imagen siguiente"
                    className="absolute top-1/2 right-0 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-superficie text-2xl font-bold text-cobalto shadow-[0_10px_24px_rgba(16,26,56,0.15)] transition-transform hover:translate-x-1"
                  >
                    ›
                  </button>
                  <p className="sr-only" aria-live="polite">
                    Imagen {selected + 1} de {gallery.length}
                  </p>
                </>
              ) : null}
              {discount >= 10 ? (
                <span className="absolute right-[6%] bottom-[16%] rotate-6 rounded-full bg-noche px-4 py-2 text-sm font-bold text-white">
                  Ahorras {discount}%
                </span>
              ) : null}
            </motion.div>
          </div>
          {gallery.length > 1 ? (
            <ul
              className="mt-8 flex max-w-full snap-x justify-start gap-3 overflow-x-auto px-1 pt-2 pb-3 [scrollbar-width:thin] sm:justify-center"
              aria-label="Miniaturas"
            >
              {gallery.map((src, index) => (
                <li key={src} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    aria-label={`Ver imagen ${index + 1}`}
                    aria-pressed={index === selected}
                    className={`relative size-20 shrink-0 snap-start rounded-[24px] bg-superficie transition-[transform,background-color,border-color,box-shadow,color] hover:-translate-y-1 sm:size-[92px] ${index === selected ? 'ring-3 ring-cobalto' : ''}`}
                  >
                    <img
                      src={
                        src === photo
                          ? (photoSmall ?? src)
                          : src === product.images[0]
                            ? product.thumbnail
                            : src
                      }
                      decoding="async"
                      alt=""
                      loading="lazy"
                      className={
                        src === photo
                          ? 'absolute inset-1 size-[calc(100%-8px)] rounded-[20px] object-cover'
                          : 'absolute -top-2 left-1 size-[90%] object-contain'
                      }
                    />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>

        <section aria-labelledby="producto-titulo" className="lg:pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/productos?categoria=${encodeURIComponent(product.category)}`}
              className="rounded-full bg-tinte px-3.5 py-1 text-sm font-semibold hover:bg-tinte-fuerte"
            >
              {categoryLabel(product.category)}
            </Link>
            {product.brand ? (
              <span className="text-[15px] font-semibold text-gris">{product.brand}</span>
            ) : null}
          </div>
          <h1 id="producto-titulo" className="mt-4 text-4xl leading-[1.05] sm:text-[54px]">
            {product.title}
          </h1>
          <div className="mt-4 flex items-center gap-3">
            <Stars rating={product.rating} size={18} />
            <a href="#resenas" className="font-semibold text-cobalto underline underline-offset-4">
              {reviews.length} {reviews.length === 1 ? 'reseña' : 'reseñas'}
            </a>
          </div>
          <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <p className="font-display text-5xl font-black tabular-nums sm:text-6xl">
              {formatUsd(price)}
            </p>
            {discount > 0 ? (
              <>
                <p className="text-xl text-gris-claro line-through tabular-nums">
                  <span className="sr-only">Precio sin descuento </span>
                  {formatUsd(product.price)}
                </p>
                <span className="rounded-full bg-amarillo text-noche px-3.5 py-1 font-bold">
                  −{discount}%
                </span>
              </>
            ) : null}
          </div>
          <p className="mt-6 max-w-[54ch] text-[17px] leading-7 text-gris">{product.description}</p>
          <p className="mt-5 flex items-center gap-2 font-semibold">
            <span
              className={`size-2.5 rounded-full ${outOfStock ? 'bg-error' : product.stock < 10 ? 'bg-amarillo text-noche-vivo' : 'bg-cobalto'}`}
              aria-hidden="true"
            />
            {outOfStock
              ? 'Agotado'
              : product.stock < 10
                ? `¡Solo quedan ${product.stock}!`
                : `Quedan ${product.stock} unidades`}
          </p>

          {inCart > 0 ? (
            <p className="mt-6 text-[15px] font-semibold text-cobalto">
              Ya tienes {inCart} en tu nube{maxedOut ? ': es todo el stock disponible.' : '.'}
            </p>
          ) : null}
          {!outOfStock && !maxedOut ? (
            <div className="mt-8">
              <p id="cantidad-label" className="mb-2 text-[15px] font-semibold text-gris">
                Cantidad
              </p>
              <QuantityStepper
                value={qty}
                max={available}
                onChange={(value) => setQuantity(Math.min(Math.max(value, 1), available))}
                label="Cantidad"
                size="lg"
              />
            </div>
          ) : null}

          <div className="mt-8 flex max-w-[540px] items-center gap-3">
            <motion.button
              type="button"
              disabled={outOfStock || maxedOut}
              onClick={() => {
                if (addToCart(product, qty, imageRef.current)) {
                  setAdded(true)
                  setQuantity(1)
                }
              }}
              className={`flex h-[76px] min-w-0 flex-1 items-center justify-center gap-3 rounded-full text-xl font-semibold transition-colors disabled:bg-gris-claro ${added ? 'bg-amarillo text-noche shadow-[0_16px_32px_rgba(245,239,157,0.7)]' : 'bg-cobalto text-white shadow-[0_16px_32px_rgba(36,71,238,0.4)] hover:bg-cobalto-hondo'}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.94, y: 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={added ? 'ok' : 'add'}
                  initial={{ y: 16, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -16, opacity: 0 }}
                >
                  {outOfStock
                    ? 'Agotado'
                    : added
                      ? '¡Va en tu nube!'
                      : maxedOut
                        ? 'Sin más unidades disponibles'
                        : 'Agregar al carrito'}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <WishButton product={product} size="lg" />
          </div>
          <p className="mt-4 text-[15px] text-gris">
            Pagas con tarjeta, PSE o contraentrega. Compra simulada y protegida.
          </p>
        </section>
      </div>

      <ArPreview product={product} />

      <section id="resenas" aria-labelledby="resenas-titulo" className="mt-24 scroll-mt-28">
        <h2 id="resenas-titulo" className="text-3xl sm:text-[40px]">
          Lo que dicen
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-gris">Todavía no hay reseñas de este producto.</p>
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {reviews.map((review, index) => (
              <motion.li
                key={`${review.reviewerName}-${index}`}
                className="rounded-[32px] bg-superficie p-7 shadow-[0_14px_40px_rgba(16,26,56,0.05)]"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: index * 0.08, type: 'spring', stiffness: 200, damping: 22 }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid size-11 place-items-center rounded-full bg-tinte font-display text-lg font-black text-cobalto"
                    aria-hidden="true"
                  >
                    {review.reviewerName.charAt(0)}
                  </span>
                  <div>
                    <p className="font-semibold">{review.reviewerName}</p>
                    <p className="text-sm text-gris">
                      <time dateTime={review.date}>{formatDate(review.date)}</time>
                    </p>
                  </div>
                </div>
                <Stars rating={review.rating} size={17} showValue={false} className="mt-4" />
                <p className="mt-3 text-lg">{review.comment}</p>
              </motion.li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}
