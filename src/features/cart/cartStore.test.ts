import { describe, expect, it } from 'vitest'
import { sanitizeStoredItems } from './cartStore'

const item = {
  id: 1,
  title: 'Mochila',
  thumbnail: '/cdn/a.webp',
  price: 10,
  discountPercentage: 5,
  stock: 2,
  quantity: 1,
}

describe('sanitizeStoredItems', () => {
  it('descarta datos corruptos del localStorage', () => {
    expect(sanitizeStoredItems('x')).toEqual([])
    expect(sanitizeStoredItems([null, { id: 'a' }])).toEqual([])
  })

  it('ajusta cantidades fuera de stock y quita duplicados', () => {
    const items = sanitizeStoredItems([{ ...item, quantity: 99 }, item])
    expect(items).toHaveLength(1)
    expect(items[0]?.quantity).toBe(2)
  })
})
