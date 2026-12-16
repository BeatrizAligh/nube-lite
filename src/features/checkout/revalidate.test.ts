import { describe, expect, it } from 'vitest'
import type { Product } from '../../api/types'
import type { CartItem } from '../cart/cartLogic'
import { reconcile } from './revalidate'

const item: CartItem = {
  id: 1,
  title: 'Mochila',
  thumbnail: '/cdn/product-images/a/thumbnail.webp',
  price: 10,
  discountPercentage: 0,
  stock: 5,
  quantity: 3,
}
const product = (overrides: Partial<Product>): Product => ({
  id: 1,
  title: 'Mochila',
  description: '',
  category: 'womens-bags',
  price: 10,
  discountPercentage: 0,
  rating: 4,
  stock: 5,
  thumbnail: item.thumbnail,
  images: [],
  ...overrides,
})

describe('revalidación del carrito antes de confirmar', () => {
  it('no marca cambios si precio y stock siguen iguales', () => {
    expect(reconcile([item], [product({})]).changed).toBe(false)
  })

  it('ajusta la cantidad al stock actual y actualiza el precio', () => {
    const result = reconcile([item], [product({ stock: 2, price: 12 })])
    expect(result.changed).toBe(true)
    expect(result.items[0]).toMatchObject({ quantity: 2, price: 12, stock: 2 })
  })

  it('quita productos agotados o que ya no existen', () => {
    expect(reconcile([item], [product({ stock: 0 })]).items).toEqual([])
    expect(reconcile([item], []).items).toEqual([])
  })
})
