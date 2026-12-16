import { create } from 'zustand'

export interface Flight {
  id: number
  src: string
  from: { x: number; y: number; width: number; height: number }
}

interface FlyState {
  flights: Flight[]
  launch: (src: string, fromElement: Element | null) => void
  land: (id: number) => void
}

let nextId = 1

/** Vuelos de producto hacia el carrito (solo animación). */
export const useFlyStore = create<FlyState>()((set) => ({
  flights: [],
  launch: (src, fromElement) => {
    if (!fromElement) return
    const rect = fromElement.getBoundingClientRect()
    const flight: Flight = {
      id: nextId++,
      src,
      from: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
    }
    set((state) => ({ flights: [...state.flights, flight] }))
  },
  land: (id) => set((state) => ({ flights: state.flights.filter((f) => f.id !== id) })),
}))
