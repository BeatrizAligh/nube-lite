import { describe, expect, it } from 'vitest'
import type { Product } from '../../api/types'
import { sanitizeWishlist, toggleWish } from './wishlistStore'

const product: Product = {
  id: 7,
  title: 'Lámpara',
  description: 'Una lámpara',
  category: 'home-decoration',
  price: 20,
  discountPercentage: 10,
  rating: 4.5,
  stock: 3,
  brand: 'Luz',
  thumbnail: '/cdn/l.webp',
  images: ['/cdn/l1.webp'],
  reviews: [],
}

describe('lista de deseos', () => {
  it('agrega y quita el mismo producto al alternar', () => {
    const once = toggleWish([], product)
    expect(once).toHaveLength(1)
    expect(once[0]?.images).toEqual([])
    expect(toggleWish(once, product)).toEqual([])
  })

  it('descarta favoritos corruptos guardados', () => {
    expect(sanitizeWishlist('x')).toEqual([])
    expect(sanitizeWishlist([{ id: 'a' }, null])).toEqual([])
  })
})
