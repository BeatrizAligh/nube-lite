import { discountedPrice } from '../../lib/format'
import type { Product } from '../../api/types'

export interface CartItem {
  id: number
  title: string
  thumbnail: string
  price: number
  discountPercentage: number
  stock: number
  quantity: number
}

export interface CartTotals {
  /** Suma de precios de lista (sin descuento). */
  subtotal: number
  /** Dinero que se ahorra por los descuentos. */
  savings: number
  /** Lo que se paga. */
  total: number
  /** Unidades en el carrito. */
  count: number
}

const round2 = (value: number): number => Math.round(value * 100) / 100

export function clampQuantity(quantity: number, stock: number): number {
  if (stock < 1) return 0
  if (!Number.isFinite(quantity)) return 1
  return Math.min(Math.max(Math.trunc(quantity), 1), stock)
}

export function unitPrice(item: Pick<CartItem, 'price' | 'discountPercentage'>): number {
  return discountedPrice(item.price, item.discountPercentage)
}

export function lineSubtotal(item: CartItem): number {
  return round2(unitPrice(item) * item.quantity)
}

export function toCartItem(product: Product, quantity: number): CartItem {
  return {
    id: product.id,
    title: product.title,
    thumbnail: product.thumbnail,
    price: product.price,
    discountPercentage: product.discountPercentage,
    stock: product.stock,
    quantity: clampQuantity(quantity, product.stock),
  }
}

/** Agrega unidades: si el producto ya está, suma (sin pasar el stock) en vez de duplicar la línea. */
export function addItem(items: CartItem[], product: Product, quantity = 1): CartItem[] {
  if (product.stock < 1) return items
  const existing = items.find((item) => item.id === product.id)
  if (!existing) return [...items, toCartItem(product, quantity)]
  return items.map((item) =>
    item.id === product.id
      ? // Se refrescan precio, descuento y stock con los datos más recientes.
        toCartItem(product, clampQuantity(item.quantity + quantity, product.stock))
      : item,
  )
}

/** Descuenta del carrito las unidades ya pedidas (lo agregado durante el envío se conserva). */
export function subtractOrdered(
  items: CartItem[],
  ordered: { id: number; quantity: number }[],
): CartItem[] {
  return items
    .map((item) => {
      const sent = ordered.find((line) => line.id === item.id)?.quantity ?? 0
      return { ...item, quantity: item.quantity - sent }
    })
    .filter((item) => item.quantity > 0)
}

export function setQuantity(items: CartItem[], id: number, quantity: number): CartItem[] {
  return items.map((item) =>
    item.id === id ? { ...item, quantity: clampQuantity(quantity, item.stock) } : item,
  )
}

export function removeItem(items: CartItem[], id: number): CartItem[] {
  return items.filter((item) => item.id !== id)
}

export function cartTotals(items: CartItem[]): CartTotals {
  const subtotal = round2(items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  const total = round2(items.reduce((sum, item) => sum + lineSubtotal(item), 0))
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  return { subtotal, total, savings: round2(subtotal - total), count }
}
