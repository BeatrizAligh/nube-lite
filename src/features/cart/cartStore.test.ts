import { describe, expect, it } from 'vitest'
import { sanitizeStoredItems } from './cartStore'

const item = {
  id: 1,
  title: 'Mochila',
  thumbnail: '/cdn/product-images/beauty/a/thumbnail.webp',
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

describe('imágenes guardadas', () => {
  it('descarta miniaturas con rutas no permitidas (por ejemplo, javascript: o dominios externos)', () => {
    const bad = [
      { ...item, id: 2, thumbnail: 'javascript:alert(1)' },
      { ...item, id: 3, thumbnail: 'https://evil.example/x.webp' },
    ]
    expect(sanitizeStoredItems(bad)).toEqual([])
  })
})
