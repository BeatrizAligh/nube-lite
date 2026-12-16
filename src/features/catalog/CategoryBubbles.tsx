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

  // Carrusel con deslizamiento suave: la rueda y el arrastre con el mouse mueven un
  // objetivo y el desplazamiento lo alcanza con inercia. En los extremos, la rueda mueve la página.
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let target = rail.scrollLeft
    let frame = 0
    const max = () => rail.scrollWidth - rail.clientWidth
    const clamp = (value: number) => Math.max(0, Math.min(max(), value))
    const tick = () => {
      target = clamp(target)
      const previous = rail.scrollLeft
      const diff = target - previous
      if (reduce || Math.abs(diff) < 1) {
        rail.scrollLeft = target
        frame = 0
        return
      }
      rail.scrollLeft = previous + diff * 0.14
      // Si el navegador ya no puede avanzar (redimensión o redondeo), se termina.
      if (rail.scrollLeft === previous) {
        rail.scrollLeft = target
        frame = 0
        return
      }
      frame = requestAnimationFrame(tick)
    }
    const glide = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return // zoom del navegador
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (max() <= 0) return
      const atStart = target <= 0 && event.deltaY < 0
      const atEnd = target >= max() - 1 && event.deltaY > 0
      if (atStart || atEnd) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientWidth : 1
      target = clamp(target + event.deltaY * unit * 1.4)
      glide()
    }

    // Arrastre con el mouse (en táctil ya existe el deslizamiento nativo).
    let dragging = false
    let moved = 0
    let startX = 0
    let startTarget = 0
    let lastX = 0
    let velocity = 0
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      dragging = true
      moved = 0
      startX = lastX = event.clientX
      startTarget = target = rail.scrollLeft
      velocity = 0
    }
    const onMove = (event: PointerEvent) => {
      if (!dragging) return
      moved = Math.max(moved, Math.abs(event.clientX - startX))
      velocity = event.clientX - lastX
      lastX = event.clientX
      target = clamp(startTarget - (event.clientX - startX))
      glide()
    }
    const onUp = () => {
      if (!dragging) return
      dragging = false
      target = clamp(target - velocity * 12) // inercia al soltar
      glide()
    }
    // Si fue un arrastre, el clic al soltar no selecciona una categoría.
    const onClick = (event: MouseEvent) => {
      if (moved > 6) {
        event.preventDefault()
        event.stopPropagation()
        moved = 0
      }
    }
    const sync = () => {
      if (!frame && !dragging) target = rail.scrollLeft
    }

    rail.addEventListener('wheel', onWheel, { passive: false })
    const onCancel = () => {
      dragging = false
      velocity = 0
      moved = 0
    }
    rail.addEventListener('pointerdown', onDown)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    rail.addEventListener('click', onClick, true)
    rail.addEventListener('scroll', sync, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      rail.removeEventListener('wheel', onWheel)
      rail.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      rail.removeEventListener('click', onClick, true)
      rail.removeEventListener('scroll', sync)
    }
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
        className="-mx-4 -mt-4 -mb-8 flex cursor-grab scroll-px-4 gap-4 select-none active:cursor-grabbing overflow-x-auto px-4 pt-12 pb-14 [scrollbar-width:none] sm:-mx-6 sm:gap-7 sm:scroll-px-6 sm:px-6"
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
              className="group flex w-[88px] shrink-0 flex-col items-center gap-3 rounded-3xl sm:w-[120px]"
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
                    loading="lazy"
                    decoding="async"
                    draggable={false}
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
