import { z } from 'zod'
import { SAFE_IMAGE } from '../../api/schemas'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Product } from '../../api/types'
import {
  addItem,
  clampQuantity,
  removeItem,
  setQuantity,
  subtractOrdered,
  type CartItem,
} from './cartLogic'

const storedItem = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  // Solo imágenes de rutas permitidas: un valor alterado en localStorage no llega a un src.
  thumbnail: z.string().regex(SAFE_IMAGE),
  price: z.number().nonnegative(),
  discountPercentage: z.number().min(0).max(100),
  stock: z.number().int().nonnegative(),
  quantity: z.number(),
})

/** Lo guardado en localStorage no es confiable: se valida y se corrige antes de usarlo. */
export function sanitizeStoredItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<number>()
  const items: CartItem[] = []
  for (const raw of value) {
    const parsed = storedItem.safeParse(raw)
    if (!parsed.success || seen.has(parsed.data.id) || parsed.data.stock < 1) continue
    seen.add(parsed.data.id)
    items.push({ ...parsed.data, quantity: clampQuantity(parsed.data.quantity, parsed.data.stock) })
  }
  return items
}

interface CartState {
  items: CartItem[]
  /** Se incrementa en cada "agregar" para disparar animaciones (rebote del contador, Bruma). */
  pulse: number
  isOpen: boolean
  add: (product: Product, quantity?: number) => void
  setQuantity: (id: number, quantity: number) => void
  remove: (id: number) => void
  settle: (ordered: { id: number; quantity: number }[]) => void
  replace: (items: CartItem[]) => void
  open: () => void
  close: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      pulse: 0,
      isOpen: false,
      add: (product, quantity = 1) =>
        set((state) => ({
          items: addItem(state.items, product, quantity),
          pulse: state.pulse + 1,
        })),
      setQuantity: (id, quantity) =>
        set((state) => ({ items: setQuantity(state.items, id, quantity) })),
      remove: (id) => set((state) => ({ items: removeItem(state.items, id) })),
      settle: (ordered) => set((state) => ({ items: subtractOrdered(state.items, ordered) })),
      replace: (items) => set({ items }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: 'nube-lite-carrito',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      merge: (persisted, current) => ({
        ...current,
        items: sanitizeStoredItems((persisted as { items?: unknown } | null)?.items),
      }),
    },
  ),
)
