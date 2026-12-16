import type React from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef } from 'react'
import { catalogQuery, categoriesQuery } from '../api/queries'
import { Bruma } from '../components/Bruma'
import { Reveal } from '../components/Reveal'
import { SkyScene } from '../components/SkyScene'
import { Floaties, type Floaty } from '../components/Floaties'
import { CatalogSkeleton, EmptyState, ErrorState } from '../features/catalog/CatalogStates'
import { CategoryBubbles } from '../features/catalog/CategoryBubbles'
import { FeaturedCard } from '../features/catalog/FeaturedCard'
import { Pagination } from '../features/catalog/Pagination'
import { ProductCard } from '../features/catalog/ProductCard'
import { SearchBox, type SearchControl } from '../features/catalog/SearchBox'
import { SortPills } from '../features/catalog/SortPills'
import { useCatalogParams } from '../features/catalog/useCatalogParams'
import { HERO_IMAGES, categoryLabel } from '../lib/categories'
import { useMediaQuery } from '../lib/useMediaQuery'

const HERO_FLOATIES: Floaty[] = [
  { kind: 'destello', x: 58, y: 8, size: 30, tone: 'amarillo' },
  { kind: 'destello', x: 96, y: 52, size: 22 },
  { kind: 'destello', x: 70, y: 86, size: 24, tone: 'amarillo' },
  { kind: 'punto', x: 66, y: 14, size: 10 },
  { kind: 'punto', x: 92, y: 44, size: 14, tone: 'amarillo' },
  { kind: 'aro', x: 88, y: 6, size: 26 },
  { kind: 'aro', x: 60, y: 60, size: 18, tone: 'amarillo' },
  { kind: 'nube', x: 84, y: 88, size: 70, tone: 'tinte' },
  { kind: 'nube', x: 44, y: 92, size: 52, tone: 'amarillo' },
  { kind: 'mas', x: 80, y: 34, size: 16 },
  { kind: 'destello', x: 40, y: 6, size: 18, tone: 'amarillo' },
  { kind: 'nube', x: 2, y: 80, size: 56, tone: 'tinte' },
]

const GRID_FLOATIES: Floaty[] = [
  { kind: 'destello', x: 98, y: 4, size: 22, tone: 'amarillo' },
  { kind: 'punto', x: -2, y: 30, size: 12 },
  { kind: 'nube', x: 97, y: 55, size: 54, tone: 'tinte' },
  { kind: 'destello', x: -2, y: 76, size: 18 },
  { kind: 'aro', x: 98, y: 82, size: 20 },
]

const FLOATING_PRODUCTS = [
  { src: HERO_IMAGES.glasses, className: 'top-[6%] left-[52%] w-28 sm:w-40', r: -12, delay: 0 },
  { src: HERO_IMAGES.lipstick, className: 'top-[34%] right-[0%] w-16 sm:w-24', r: 16, delay: -2 },
  {
    src: HERO_IMAGES.basketball,
    className: 'bottom-[6%] right-[6%] w-20 sm:w-28',
    r: 8,
    delay: -4,
  },
  { src: HERO_IMAGES.apple, className: 'bottom-[10%] left-[8%] w-16 sm:w-20', r: -10, delay: -1 },
  { src: HERO_IMAGES.lamp, className: 'top-[30%] left-[2%] w-16 sm:w-24', r: -14, delay: -3 },
]

function Hero({
  q,
  onSearch,
  control,
}: {
  q: string
  onSearch: (value: string) => void
  control: React.Ref<SearchControl>
}) {
  const desktop = useMediaQuery('(min-width: 1024px)')
  return (
    <div className="relative -mt-24 overflow-hidden rounded-b-[40px] pt-24 sm:-mt-28 sm:rounded-b-[72px] sm:pt-28">
      <SkyScene />
      <section className="relative mx-auto grid max-w-6xl gap-10 px-4 pt-14 pb-28 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-20 lg:pb-36">
        <div className="relative z-10">
          {!desktop ? (
            <Bruma still pose="saludo" className="absolute -top-6 right-0 w-28 sm:w-40" />
          ) : null}
          <motion.h1
            className="pr-24 text-[44px] leading-[1.02] tracking-tight text-white sm:pr-36 sm:text-7xl lg:pr-0 lg:text-[96px]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          >
            Comprar se siente <span className="text-amarillo">más ligero.</span>
          </motion.h1>
          <motion.p
            className="mt-6 max-w-[34ch] text-lg leading-[30px] text-white/90 sm:text-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            Productos para tu día a día. Pagas con tarjeta, PSE o contraentrega, y te avisamos en
            cada paso.
          </motion.p>
          <div className="mt-9">
            <SearchBox value={q} onSearch={onSearch} control={control} />
          </div>
        </div>
        <div className="relative hidden min-h-[460px] lg:block" aria-hidden="true">
          <Floaties items={HERO_FLOATIES} />
          {FLOATING_PRODUCTS.map((item) => (
            <img
              key={item.src}
              src={item.src}
              alt=""
              className={`absolute animate-bob object-contain drop-shadow-[0_20px_18px_rgba(16,26,56,0.18)] ${item.className}`}
              style={{ ['--r' as string]: `${item.r}deg`, animationDelay: `${item.delay}s` }}
            />
          ))}
          <div className="absolute top-[22%] left-[22%] w-[62%]">
            {desktop ? <Bruma pose="saludo" className="relative z-10" /> : null}
            {/* Podio amarillo, como en la ilustración de referencia */}
            <div className="relative mx-auto -mt-10 h-14 w-[78%]">
              <div className="absolute inset-x-0 top-4 h-10 rounded-[50%] bg-[#e9d85a]" />
              <div className="absolute inset-x-0 top-4 h-6 bg-[#e9d85a]" />
              <div className="absolute inset-x-0 top-0 h-9 rounded-[50%] bg-amarillo shadow-[inset_0_-4px_0_rgba(0,0,0,0.04)]" />
            </div>
          </div>
          <span className="absolute top-[24%] right-[6%] z-20 -rotate-6 rounded-full bg-noche px-4 py-2 text-sm font-bold text-white">
            Envío gratis
          </span>
        </div>
      </section>
    </div>
  )
}

export function CatalogPage() {
  const { query, update } = useCatalogParams()
  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery(catalogQuery(query))
  const { data: categories } = useQuery(categoriesQuery())
  const reduce = useReducedMotion()
  const unknownCategory =
    Boolean(query.category) &&
    Boolean(categories) &&
    !categories?.some((category) => category.slug === query.category)

  // ?pagina= fuera de rango: se lleva a la última página válida.
  useEffect(() => {
    if (data && !isPlaceholderData && data.total > 0 && query.page > data.pages) {
      update({ page: data.pages }, { replace: true })
    }
  }, [data, isPlaceholderData, query.page, update])
  const resultsRef = useRef<HTMLElement>(null)
  const lastPage = useRef(query.page)
  // Solo la paginación desplaza a la grilla; un filtro que vuelve a la página 1 no.
  const fromPagination = useRef(false)
  // Atajos de revisión: ?simular=carga|error muestra esos estados a demanda.
  const [searchParams] = useSearchParams()
  const simular = searchParams.get('simular')
  const navigate = useNavigate()
  const searchControl = useRef<SearchControl>(null)
  const location = useLocation()

  // Enlaces como «Mejor calificados» piden bajar directo a los productos.
  useEffect(() => {
    const state = location.state as { irAResultados?: boolean } | null
    if (!state?.irAResultados) return
    const timer = window.setTimeout(
      () =>
        resultsRef.current?.scrollIntoView({
          behavior: reduce ? 'auto' : 'smooth',
          block: 'start',
        }),
      80,
    )
    return () => window.clearTimeout(timer)
  }, [location.key, location.state, reduce])

  const onSearch = useCallback((q: string) => update({ q }, { replace: true }), [update])

  // Solo al cambiar de página (no al montar, ni con el doble efecto de StrictMode).
  useEffect(() => {
    if (lastPage.current === query.page) return
    lastPage.current = query.page
    if (!fromPagination.current) return
    fromPagination.current = false
    resultsRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [query.page, reduce])

  const clearFilters = () => {
    searchControl.current?.cancel()
    update({ q: '', category: '', sort: 'relevancia' })
  }
  const heading = unknownCategory
    ? 'Categoría no encontrada'
    : query.q
      ? `Resultados para “${query.q}”`
      : query.category
        ? categoryLabel(query.category)
        : 'Ofertas del día'

  return (
    <>
      <Hero q={query.q} onSearch={onSearch} control={searchControl} />

      <section aria-labelledby="categorias-titulo" className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <Reveal>
          <h2 id="categorias-titulo" className="text-3xl sm:text-[44px]">
            Explora por categoría
          </h2>
          <CategoryBubbles
            value={query.category}
            // «Todo» es explorar desde cero: también limpia la búsqueda.
            onChange={(category) => {
              if (!category) {
                searchControl.current?.cancel()
                update({ category: '', q: '' })
                return
              }
              // Lo que se estaba escribiendo se aplica junto con la categoría, en un solo cambio.
              const pending = searchControl.current?.takePending() ?? null
              update(pending === null ? { category } : { category, q: pending })
            }}
          />
        </Reveal>
      </section>

      <section
        ref={resultsRef}
        aria-labelledby="resultados-titulo"
        className="relative mx-auto max-w-6xl scroll-mt-28 px-4 pt-16 pb-24 sm:px-6"
      >
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="resultados-titulo" className="text-3xl sm:text-[44px]">
              {heading}
            </h2>
            <p className="mt-1 text-gris" aria-live="polite">
              {data ? `${data.total} ${data.total === 1 ? 'producto' : 'productos'} · ` : ''}
              Precios en dólares con el descuento ya aplicado.
            </p>
          </div>
          <SortPills
            value={query.sort}
            onChange={(sort) => {
              const pending = searchControl.current?.takePending() ?? null
              update(pending === null ? { sort } : { sort, q: pending })
            }}
          />
        </Reveal>

        {!query.q && !query.category && query.page === 1 ? <FeaturedCard /> : null}

        <div className="relative mt-20">
          <Floaties items={GRID_FLOATIES} className="hidden xl:block xl:-inset-x-10" />
          {simular === 'carga' || isPending ? (
            <CatalogSkeleton />
          ) : simular === 'error' ? (
            <ErrorState
              title="No pudimos cargar los productos"
              description="Revisa tu conexión e inténtalo de nuevo. (Estado simulado para la revisión.)"
              actionLabel="Reintentar"
              onAction={() => navigate('/productos')}
            />
          ) : isError && !data ? (
            <ErrorState
              title="No pudimos cargar los productos"
              description="Revisa tu conexión e inténtalo de nuevo."
              actionLabel="Reintentar"
              onAction={() => void refetch()}
            />
          ) : unknownCategory || (data && data.products.length === 0) ? (
            <EmptyState
              title={
                unknownCategory
                  ? 'Esa categoría no existe'
                  : query.q
                    ? `No encontramos “${query.q}”`
                    : 'No hay productos aquí'
              }
              description="Prueba con otra palabra o quita el filtro de categoría."
              actionLabel="Limpiar filtros"
              onAction={clearFilters}
            />
          ) : data ? (
            <div
              className={`grid grid-cols-1 gap-x-3 gap-y-10 pt-8 sm:grid-cols-2 transition-opacity duration-300 sm:gap-x-6 sm:gap-y-16 lg:grid-cols-4 ${isPlaceholderData ? 'opacity-50' : ''}`}
              aria-busy={isPlaceholderData}
            >
              {data.products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          ) : null}
          {isError && data ? (
            <p role="alert" className="mt-8 text-center text-error">
              No se pudo actualizar la lista.{' '}
              <button
                type="button"
                className="font-semibold underline"
                onClick={() => void refetch()}
              >
                Reintentar
              </button>
            </p>
          ) : null}
        </div>

        {data && !unknownCategory ? (
          <Pagination
            page={query.page}
            pages={data.pages}
            onChange={(page) => {
              fromPagination.current = true
              const pending = searchControl.current?.takePending() ?? null
              update(pending === null ? { page } : { page: 1, q: pending }, {})
            }}
          />
        ) : null}
      </section>
    </>
  )
}
