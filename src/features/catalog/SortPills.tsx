import { motion } from 'motion/react'
import type { SortOption } from '../../api/types'

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'relevancia', label: 'Relevancia' },
  { value: 'precio-asc', label: 'Menor precio' },
  { value: 'precio-desc', label: 'Mayor precio' },
  { value: 'calificacion', label: 'Mejor calificados' },
]

export function SortPills({
  value,
  onChange,
}: {
  value: SortOption
  onChange: (value: SortOption) => void
}) {
  return (
    <div
      role="group"
      aria-label="Ordenar productos"
      className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-superficie p-1.5 shadow-[0_8px_24px_rgba(16,26,56,0.06)] [scrollbar-width:none]"
    >
      {OPTIONS.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`relative shrink-0 rounded-full px-4 py-2.5 text-[15px] font-semibold whitespace-nowrap transition-colors ${selected ? 'text-white' : 'text-tinta hover:text-cobalto'}`}
          >
            {selected ? (
              <motion.span
                layoutId="orden-activo"
                className="absolute inset-0 rounded-full bg-cobalto"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
