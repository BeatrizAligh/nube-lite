import { request } from './client'
import type { CreatedCart, OrderLine } from './types'
import { createdCartSchema } from './schemas'

/**
 * Crea el pedido (simulado con POST /carts/add). Solo viajan ids y cantidades:
 * los datos personales del formulario no se envían ni se guardan, y no hay datos de pago.
 */
export function createOrder(lines: OrderLine[]): Promise<CreatedCart> {
  const products = lines
    .filter((line) => Number.isInteger(line.id) && line.quantity > 0)
    .map((line) => ({ id: line.id, quantity: Math.trunc(line.quantity) }))
  return request<CreatedCart>('/carts/add', {
    method: 'POST',
    body: { userId: 1, products },
    schema: createdCartSchema,
  })
}
