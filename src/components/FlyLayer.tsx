import { motion, useReducedMotion } from 'motion/react'
import { useFlyStore, type Flight } from '../features/cart/flyStore'

export const CART_TARGET_ID = 'carrito-destino'

function FlyingProduct({ flight }: { flight: Flight }) {
  const land = useFlyStore((state) => state.land)
  const target = document.getElementById(CART_TARGET_ID)?.getBoundingClientRect()
  const size = Math.min(flight.from.width, flight.from.height, 220)
  const startX = flight.from.x + flight.from.width / 2 - size / 2
  const startY = flight.from.y + flight.from.height / 2 - size / 2
  const endX = target ? target.left + target.width / 2 - size / 2 : window.innerWidth - size
  const endY = target ? target.top + target.height / 2 - size / 2 : 0
  const peakY = Math.min(startY, endY) - 140

  return (
    <motion.img
      src={flight.src}
      alt=""
      className="pointer-events-none fixed top-0 left-0 z-[80] object-contain drop-shadow-[0_18px_24px_rgba(16,26,56,0.25)]"
      style={{ width: size, height: size }}
      initial={{ x: startX, y: startY, scale: 1, rotate: 0, opacity: 1 }}
      animate={{
        x: [startX, startX + (endX - startX) * 0.35, endX],
        y: [startY, peakY, endY],
        scale: [1, 0.85, 0.12],
        rotate: [0, -14, 28],
        opacity: [1, 1, 0.2],
      }}
      transition={{ duration: 0.85, ease: [0.45, 0, 0.2, 1], times: [0, 0.4, 1] }}
      onAnimationComplete={() => land(flight.id)}
    />
  )
}

export function FlyLayer() {
  const flights = useFlyStore((state) => state.flights)
  const reduce = useReducedMotion()
  if (reduce) return null
  return (
    <div aria-hidden="true">
      {flights.map((flight) => (
        <FlyingProduct key={flight.id} flight={flight} />
      ))}
    </div>
  )
}
