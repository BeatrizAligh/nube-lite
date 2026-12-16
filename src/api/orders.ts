import { request } from './client'
import type { CreatedCart, OrderLine } from './types'

/** Simula la creación del pedido con POST /carts/add de DummyJSON. */
export function createOrder(lines: OrderLine[]): Promise<CreatedCart> {
  return request<CreatedCart>('/carts/add', {
    method: 'POST',
    body: { userId: 1, products: lines },
  })
}
