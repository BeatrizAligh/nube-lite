import { create } from 'zustand'

export interface ConfirmedOrder {
  id: number
  units: number
  total: number
  payment: string
  firstName: string
}

/** Último pedido confirmado. Vive solo en memoria: los datos personales no se persisten. */
export const useOrderStore = create<{
  last: ConfirmedOrder | null
  set: (order: ConfirmedOrder) => void
}>()((set) => ({ last: null, set: (order) => set({ last: order }) }))
