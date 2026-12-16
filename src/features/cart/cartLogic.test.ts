import { describe, expect, it } from 'vitest'
import type { Product } from '../../api/types'
import {
  addItem,
  cartTotals,
  clampQuantity,
  removeItem,
  setQuantity,
  subtractOrdered,
} from './cartLogic'

const product = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  title: 'Mochila',
  description: '',
  category: 'womens-bags',
  price: 100,
  discountPercentage: 10,
  rating: 4,
  stock: 5,
  thumbnail: 'mochila.webp',
  images: [],
  ...overrides,
})

describe('addItem', () => {
  it('agrega una línea nueva con la cantidad pedida', () => {
    const items = addItem([], product(), 2)
    expect(items).toHaveLength(1)
    expect(items[0]?.quantity).toBe(2)
  })

  it('suma unidades si el producto ya existe, sin duplicar la línea', () => {
    const items = addItem(addItem([], product(), 2), product(), 1)
    expect(items).toHaveLength(1)
    expect(items[0]?.quantity).toBe(3)
  })

  it('nunca supera el stock disponible', () => {
    const items = addItem(addItem([], product({ stock: 5 }), 4), product({ stock: 5 }), 3)
    expect(items[0]?.quantity).toBe(5)
  })

  it('no agrega productos agotados', () => {
    expect(addItem([], product({ stock: 0 }))).toEqual([])
  })
})

describe('setQuantity y removeItem', () => {
  it('mantiene la cantidad entre 1 y el stock', () => {
    const items = addItem([], product({ stock: 5 }), 2)
    expect(setQuantity(items, 1, 0)[0]?.quantity).toBe(1)
    expect(setQuantity(items, 1, 99)[0]?.quantity).toBe(5)
    expect(setQuantity(items, 1, 3)[0]?.quantity).toBe(3)
  })

  it('quita la línea del carrito', () => {
    const items = addItem(addItem([], product()), product({ id: 2 }))
    expect(removeItem(items, 1).map((item) => item.id)).toEqual([2])
  })

  it('clampQuantity ignora decimales y valores no numéricos', () => {
    expect(clampQuantity(2.7, 5)).toBe(2)
    expect(clampQuantity(Number.NaN, 5)).toBe(1)
  })
})

describe('cartTotals', () => {
  it('calcula subtotal, ahorro, total y unidades', () => {
    let items = addItem([], product({ price: 100, discountPercentage: 10 }), 2)
    items = addItem(items, product({ id: 2, price: 39.99, discountPercentage: 15.2 }), 1)
    expect(cartTotals(items)).toEqual({ subtotal: 239.99, total: 213.91, savings: 26.08, count: 3 })
  })

  it('devuelve ceros con el carrito vacío', () => {
    expect(cartTotals([])).toEqual({ subtotal: 0, total: 0, savings: 0, count: 0 })
  })

  it('al confirmar, solo descuenta las unidades que se pidieron', () => {
    const items = addItem(addItem([], product(), 2), product({ id: 99 }), 1)
    const left = subtractOrdered(items, [
      { id: 1, quantity: 1 },
      { id: 99, quantity: 1 },
    ])
    expect(left).toHaveLength(1)
    expect(left[0]?.quantity).toBe(1)
  })
})
