import type { Product } from '../../api/types'
import type { CartItem } from '../cart/cartLogic'

/** El carrito cambió respecto del catálogo actual: se muestra este mensaje al usuario. */
export class StaleCartError extends Error {
  constructor() {
    super(
      'Actualizamos precios o disponibilidad de tu nube. Revisa el resumen y confirma de nuevo.',
    )
    this.name = 'StaleCartError'
  }
}

/**
 * Compara el carrito guardado con los productos recién consultados.
 * Devuelve el carrito actualizado y si hubo cambios (precio, descuento o stock insuficiente).
 */
export function reconcile(
  items: CartItem[],
  fresh: Product[],
): { items: CartItem[]; changed: boolean } {
  let changed = false
  const next: CartItem[] = []
  for (const item of items) {
    const product = fresh.find((candidate) => candidate.id === item.id)
    if (!product || product.stock < 1) {
      changed = true
      continue
    }
    const quantity = Math.min(item.quantity, product.stock)
    if (
      quantity !== item.quantity ||
      product.price !== item.price ||
      product.discountPercentage !== item.discountPercentage
    ) {
      changed = true
    }
    next.push({
      ...item,
      price: product.price,
      discountPercentage: product.discountPercentage,
      stock: product.stock,
      quantity,
    })
  }
  return { items: next, changed }
}
