import { motion, useReducedMotion } from 'motion/react'
import { toast } from 'sonner'
import type { Product } from '../../api/types'
import { useIsWished, useWishlistStore } from './wishlistStore'

interface WishButtonProps {
  product: Product
  className?: string
  size?: 'md' | 'lg'
}

/** Corazón para guardar en favoritos. Estado anunciado con aria-pressed. */
export function WishButton({ product, className = '', size = 'md' }: WishButtonProps) {
  const wished = useIsWished(product.id)
  const toggle = useWishlistStore((state) => state.toggle)
  const reduce = useReducedMotion()
  const dimension = size === 'lg' ? 'size-[76px]' : 'size-11'

  return (
    <motion.button
      type="button"
      aria-pressed={wished}
      aria-label={
        wished ? `Quitar ${product.title} de favoritos` : `Guardar ${product.title} en favoritos`
      }
      whileTap={reduce ? undefined : { scale: 0.8 }}
      onClick={() => {
        const saved = toggle(product)
        toast(saved ? 'Guardado en favoritos' : 'Quitado de favoritos', {
          description: product.title,
        })
      }}
      className={`relative z-10 grid ${dimension} shrink-0 place-items-center rounded-full bg-superficie/90 shadow-[0_10px_22px_rgba(16,26,56,0.14)] backdrop-blur transition-colors hover:bg-superficie ${className}`}
    >
      <motion.svg
        key={wished ? 'on' : 'off'}
        viewBox="0 0 24 24"
        className={size === 'lg' ? 'size-8' : 'size-6'}
        initial={reduce ? false : { scale: 0.4 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 14 }}
        aria-hidden="true"
      >
        <path
          d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"
          fill={wished ? '#ef4f6b' : 'none'}
          stroke={wished ? '#ef4f6b' : 'currentColor'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </motion.svg>
    </motion.button>
  )
}
