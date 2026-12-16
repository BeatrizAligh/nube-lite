import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { productSchema, SAFE_IMAGE } from '../../api/schemas'
import type { Product } from '../../api/types'

/** Lo guardado se valida igual que una respuesta de la API: se descarta lo inválido. */
export function sanitizeWishlist(value: unknown): Product[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<number>()
  const products: Product[] = []
  for (const raw of value) {
    const parsed = productSchema.safeParse(raw)
    if (!parsed.success || seen.has(parsed.data.id) || !SAFE_IMAGE.test(parsed.data.thumbnail))
      continue
    seen.add(parsed.data.id)
    products.push(parsed.data)
  }
  return products
}

/** Quita lo pesado (galería y reseñas): para la lista basta lo que muestra la tarjeta. */
function slim(product: Product): Product {
  return { ...product, images: [], reviews: [], description: '' }
}

export function toggleWish(items: Product[], product: Product): Product[] {
  return items.some((item) => item.id === product.id)
    ? items.filter((item) => item.id !== product.id)
    : [slim(product), ...items]
}

interface WishlistState {
  items: Product[]
  toggle: (product: Product) => boolean
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      // Devuelve true si el producto quedó guardado.
      toggle: (product) => {
        const wished = !get().items.some((item) => item.id === product.id)
        set({ items: toggleWish(get().items, product) })
        return wished
      },
    }),
    {
      name: 'nube-lite-favoritos',
      partialize: (state) => ({ items: state.items }),
      merge: (persisted, current) => ({
        ...current,
        items: sanitizeWishlist((persisted as { items?: unknown } | null)?.items),
      }),
    },
  ),
)

export const useIsWished = (id: number) =>
  useWishlistStore((state) => state.items.some((item) => item.id === id))
