import { motion } from 'motion/react'

interface QuantityStepperProps {
  value: number
  max: number
  onChange: (value: number) => void
  label: string
  size?: 'sm' | 'lg'
}

export function QuantityStepper({
  value,
  max,
  onChange,
  label,
  size = 'sm',
}: QuantityStepperProps) {
  const big = size === 'lg'
  const btn = `grid place-items-center rounded-full font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${big ? 'size-12 text-2xl' : 'size-9 text-lg'}`
  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex items-center rounded-full bg-superficie p-1 shadow-[0_8px_24px_rgba(16,26,56,0.07)] ${big ? 'gap-2' : 'gap-1'}`}
    >
      <motion.button
        type="button"
        whileTap={{ scale: 0.85 }}
        className={`${btn} bg-blanco text-tinta hover:bg-tinte`}
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Quitar una unidad"
      >
        −
      </motion.button>
      <output
        aria-live="polite"
        className={`text-center font-display font-black tabular-nums ${big ? 'w-10 text-2xl' : 'w-7 text-lg'}`}
      >
        <motion.span
          key={value}
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </output>
      <motion.button
        type="button"
        whileTap={{ scale: 0.85 }}
        className={`${btn} bg-cobalto text-white hover:bg-cobalto-hondo`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Agregar una unidad"
      >
        +
      </motion.button>
    </div>
  )
}
