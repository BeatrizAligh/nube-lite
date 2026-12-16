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
    },
  ),
)
