import { describe, expect, it } from 'vitest'
import { checkoutSchema } from './checkoutSchema'

const valid = {
  nombre: 'Ana María Gómez',
  correo: 'ana@correo.com',
  telefono: '300 123 4567',
  direccion: 'Calle 45 # 12-30',
  ciudad: 'Medellín',
  pago: 'contraentrega',
}

describe('checkoutSchema', () => {
  it('acepta datos válidos y normaliza el teléfono', () => {
    const result = checkoutSchema.safeParse(valid)
    expect(result.success).toBe(true)
    expect(result.data?.telefono).toBe('3001234567')
  })

  it('rechaza correo mal formado, teléfono incompleto y HTML', () => {
    const result = checkoutSchema.safeParse({
      ...valid,
      correo: 'ana@',
      telefono: '300 12',
      nombre: '<b>Ana</b>',
    })
    expect(result.success).toBe(false)
    const fields = result.error?.issues.map((issue) => issue.path[0])
    expect(fields).toEqual(expect.arrayContaining(['correo', 'telefono', 'nombre']))
  })
})
