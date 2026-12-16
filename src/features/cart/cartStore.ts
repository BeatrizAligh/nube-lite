import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Product } from '../../api/types'
import { addItem, removeItem, setQuantity, type CartItem } from './cartLogic'

interface CartState {
  items: CartItem[]
  /** Se incrementa en cada "agregar" para disparar animaciones (rebote del contador, Bruma). */
  pulse: number
  isOpen: boolean
  add: (product: Product, quantity?: number) => void
  setQuantity: (id: number, quantity: number) => void
  remove: (id: number) => void
  clear: () => void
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
      clear: () => set({ items: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: 'nube-lite-carrito',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
)
