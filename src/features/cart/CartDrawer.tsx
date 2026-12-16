import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { CART_TARGET_ID } from '../../components/FlyLayer'
import { CartView } from './CartView'
import { useCartStore } from './cartStore'

function Panel({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <motion.dialog
      ref={ref}
      aria-labelledby="carrito-titulo"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className="fixed inset-y-0 right-0 left-auto m-0 flex h-dvh max-h-none w-full max-w-[480px] flex-col overflow-hidden rounded-l-[36px] bg-white p-0 text-noche shadow-[-20px_0_60px_rgba(16,26,56,0.2)] backdrop:bg-noche/45 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex justify-end px-6 pt-6 sm:px-8">
        <button
          type="button"
          onClick={onClose}
          className="grid size-12 place-items-center rounded-full bg-blanco text-2xl transition-transform hover:rotate-90"
          aria-label="Cerrar el carrito"
        >
          ✕
        </button>
      </div>
      <CartView onNavigate={onClose} headingId="carrito-titulo" />
    </motion.dialog>
  )
}

export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen)
  const close = useCartStore((state) => state.close)
  const { pathname } = useLocation()

  useEffect(() => {
    close()
  }, [pathname, close])

  // Al cerrar, el foco vuelve al botón del carrito (no se pierde en <body>).
  const closeAndRestoreFocus = () => {
    close()
    window.requestAnimationFrame(() => document.getElementById(CART_TARGET_ID)?.focus())
  }

  return (
    <AnimatePresence>{isOpen ? <Panel onClose={closeAndRestoreFocus} /> : null}</AnimatePresence>
  )
}
