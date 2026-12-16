import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { fetchProduct } from '../../api/products'
import { setTheme } from '../theme/theme'
import { useCartStore } from '../cart/cartStore'

interface Shortcut {
  key: string
  label: string
  hint: string
  run: (go: (to: string, toResults?: boolean) => void) => void | Promise<void>
}

const fillCart = async () => {
  const [mascara, lipstick] = await Promise.all([fetchProduct(1), fetchProduct(4)])
  const { replace, add } = useCartStore.getState()
  replace([])
  add(mascara, 2)
  add(lipstick, 1)
}

/** Atajos para revisar cada vista y estado que pide el enunciado. */
const SHORTCUTS: Shortcut[] = [
  {
    key: '1',
    label: 'Catálogo',
    hint: 'HU-01 · grilla de 12',
    run: (go) => go('/productos', true),
  },
  {
    key: '2',
    label: 'Cargando',
    hint: 'HU-01 · esqueleto',
    run: (go) => go('/productos?simular=carga', true),
  },
  {
    key: '3',
    label: 'Error con «Reintentar»',
    hint: 'HU-01',
    run: (go) => go('/productos?simular=error', true),
  },
  { key: '4', label: 'Lista vacía', hint: 'HU-01', run: (go) => go('/productos?q=zzzzzz', true) },
  {
    key: '5',
    label: 'Búsqueda + categoría + orden en la URL',
    hint: 'HU-02',
    run: (go) => go('/productos?q=lip&categoria=beauty&orden=precio-desc', true),
  },
  {
    key: '6',
    label: 'Detalle con galería y reseñas',
    hint: 'HU-03',
    run: (go) => go('/productos/1'),
  },
  {
    key: '7',
    label: 'Producto inexistente (404)',
    hint: 'HU-03',
    run: (go) => go('/productos/999999'),
  },
  {
    key: '8',
    label: 'Carrito con productos',
    hint: 'HU-04 · agrega 2 de ejemplo',
    run: async (go) => {
      await fillCart()
      go('/carrito')
    },
  },
  {
    key: '9',
    label: 'Checkout con resumen',
    hint: 'HU-05',
    run: async (go) => {
      if (useCartStore.getState().items.length === 0) await fillCart()
      go('/checkout')
    },
  },
  {
    key: '0',
    label: 'Checkout con carrito vacío',
    hint: 'HU-05 · redirige al catálogo',
    run: (go) => {
      useCartStore.getState().replace([])
      go('/checkout')
    },
  },
  { key: 'f', label: 'Favoritos', hint: 'Bonus', run: (go) => go('/favoritos') },
  {
    key: 'm',
    label: 'Alternar modo oscuro',
    hint: 'Bonus',
    run: () => setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark'),
  },
]

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

export function DemoPanel() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const panelRef = useRef<HTMLDivElement>(null)

  const run = (shortcut: Shortcut) => {
    setOpen(false)
    // Los estados del catálogo se ven en la sección de productos: se baja directo a ella.
    const go = (to: string, toResults = false) =>
      navigate(to, toResults ? { state: { irAResultados: true } } : undefined)
    Promise.resolve(shortcut.run(go)).catch(() =>
      toast.error('No se pudo preparar ese estado. Revisa tu conexión.'),
    )
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === '?') {
        event.preventDefault()
        setOpen((value) => !value)
        return
      }
      if (!open) return
      if (event.key === 'Escape') setOpen(false)
      const shortcut = SHORTCUTS.find((item) => item.key === event.key.toLowerCase())
      if (shortcut) {
        event.preventDefault()
        run(shortcut)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    if (open) panelRef.current?.querySelector('button')?.focus()
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10"
      >
        Atajos de revisión <kbd className="ml-1 rounded bg-white/15 px-1.5">?</kbd>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[70] grid place-items-center bg-noche/50 p-4 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setOpen(false)
            }}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="atajos-titulo"
              data-lenis-prevent
              className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-superficie p-6 text-tinta shadow-[0_30px_70px_rgba(16,26,56,0.35)] sm:p-8"
              initial={{ y: 30, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 30, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="atajos-titulo" className="text-2xl sm:text-3xl">
                    Atajos de revisión
                  </h2>
                  <p className="mt-1 text-sm text-gris">
                    Vistas y estados que pide la prueba. Pulsa la tecla o haz clic.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar los atajos"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-blanco"
                >
                  ✕
                </button>
              </div>
              <ul className="mt-5 space-y-2">
                {SHORTCUTS.map((shortcut) => (
                  <li key={shortcut.key}>
                    <button
                      type="button"
                      onClick={() => run(shortcut)}
                      className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-tinte focus-visible:bg-tinte"
                    >
                      <kbd className="grid size-8 shrink-0 place-items-center rounded-lg bg-cobalto font-display font-black text-white">
                        {shortcut.key.toUpperCase()}
                      </kbd>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{shortcut.label}</span>
                        <span className="block text-xs text-gris">{shortcut.hint}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
