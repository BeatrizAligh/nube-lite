import { z } from 'zod'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface OrderLineSummary {
  id: number
  title: string
  quantity: number
  subtotal: number
}

export interface ConfirmedOrder {
  id: number
  units: number
  total: number
  savings: number
  payment: string
  lines: OrderLineSummary[]
}

const storedOrder = z.object({
  id: z.number().int().positive(),
  units: z.number().int().nonnegative(),
  total: z.number().nonnegative(),
  savings: z.number().nonnegative(),
  payment: z.enum(['Tarjeta', 'PSE', 'Contraentrega']),
  lines: z.array(
    z.object({
      id: z.number().int(),
      title: z.string(),
      quantity: z.number().int().positive(),
      subtotal: z.number().nonnegative(),
    }),
  ),
})

interface OrderState {
  last: ConfirmedOrder | null
  /** Primer nombre: solo en memoria, nunca se guarda. */
  firstName: string
  set: (order: ConfirmedOrder, firstName: string) => void
}

/** Último pedido. Sobrevive a una recarga (sessionStorage) sin guardar datos personales. */
export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      last: null,
      firstName: '',
      set: (order, firstName) => set({ last: order, firstName }),
    }),
    {
      name: 'nube-lite-pedido',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ last: state.last }),
      version: 1,
      // Un registro viejo o alterado se descarta: la página redirige al catálogo.
      merge: (persisted, current) => {
        const parsed = storedOrder.safeParse((persisted as { last?: unknown } | null)?.last)
        return { ...current, last: parsed.success ? parsed.data : null }
      },
    },
  ),
)
