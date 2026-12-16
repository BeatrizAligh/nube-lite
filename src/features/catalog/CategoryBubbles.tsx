import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { categoriesQuery, categoryCoversQuery } from '../../api/queries'
import { Isotype } from '../../components/Isotype'
import { CATEGORY_IMAGES, categoryLabel } from '../../lib/categories'

interface CategoryBubblesProps {
  value: string
  onChange: (slug: string) => void
}

const ROT = [0, 8, -6, 6, -10, 8, -8]

export function CategoryBubbles({ value, onChange }: CategoryBubblesProps) {
  const { data, isError, refetch } = useQuery(categoriesQuery())
  // Las categorías sin imagen propia usan la miniatura de su primer producto.
  const { data: covers } = useQuery(categoryCoversQuery())
  const options = [{ slug: '', name: 'Todo' }, ...(data ?? [])]
  const railRef = useRef<HTMLDivElement>(null)

  // La rueda del mouse mueve el carrusel de lado; en los extremos vuelve a mover la página.
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const max = rail.scrollWidth - rail.clientWidth
      if (max <= 0) return
      const atStart = rail.scrollLeft <= 0 && event.deltaY < 0
      const atEnd = rail.scrollLeft >= max - 1 && event.deltaY > 0
      if (atStart || atEnd) return
      event.preventDefault()
      rail.scrollBy({ left: event.deltaY, behavior: 'auto' })
    }
    rail.addEventListener('wheel', onWheel, { passive: false })
    return () => rail.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <div>
      {isError ? (
        <p className="mb-3 text-sm text-gris">
          No cargaron las categorías.{' '}
          <button
            type="button"
            className="font-semibold text-cobalto underline"
            onClick={() => void refetch()}
          >
            Reintentar
          </button>
        </p>
      ) : null}
      <div
        ref={railRef}
        data-lenis-prevent
        role="group"
        aria-label="Filtrar por categoría"
        className="-mx-4 -mt-4 -mb-8 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pt-12 pb-14 [scrollbar-width:none] sm:-mx-6 sm:gap-7 sm:scroll-px-6 sm:px-6"
      >
        {options.map((category, index) => {
          const selected = category.slug === value
          const image = CATEGORY_IMAGES[category.slug] ?? covers?.[category.slug]
          const label = category.slug ? categoryLabel(category.slug, category.name) : 'Todo'
          return (
            <motion.button
              key={category.slug || 'todo'}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(category.slug)}
              className="group flex w-[88px] shrink-0 snap-start flex-col items-center gap-3 rounded-3xl sm:w-[120px]"
              whileTap={{ scale: 0.92 }}
            >
              <motion.span
                className={`relative grid size-[84px] place-items-center rounded-full sm:size-[120px] ${selected ? 'bg-cobalto shadow-[0_14px_28px_rgba(36,71,238,0.35)]' : 'bg-tinte group-hover:bg-tinte-fuerte'}`}
                animate={{ scale: selected ? 1.08 : 1 }}
                whileHover={{ scale: selected ? 1.1 : 1.06 }}
                transition={{ type: 'spring', stiffness: 400, damping: 14 }}
              >
                {category.slug === '' ? (
                  <Isotype className="h-9 w-14 text-amarillo sm:h-12 sm:w-20" />
                ) : image ? (
                  <img
                    src={image}
                    alt=""
                    className="absolute -top-[6%] left-[2%] w-[96%] object-contain drop-shadow-[0_10px_10px_rgba(16,26,56,0.15)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-2 group-hover:scale-110"
                    style={{ rotate: `${ROT[index % ROT.length] ?? 0}deg` }}
                  />
                ) : (
                  <span
                    className={`font-display text-3xl font-black sm:text-4xl ${selected ? 'text-amarillo' : 'text-cobalto'}`}
                    aria-hidden="true"
                  >
                    {label.charAt(0)}
                  </span>
                )}
              </motion.span>
              <span
                className={`text-center text-sm leading-tight sm:text-[15px] ${selected ? 'font-bold' : 'font-semibold'}`}
              >
                {label}
              </span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
