import { describe, expect, it } from 'vitest'
import { findAnswer } from './answers'

describe('chat de Bruma', () => {
  it('encuentra la respuesta por palabra clave, sin importar tildes', () => {
    expect(findAnswer('¿Cómo PAGO?')?.id).toBe('pago')
    expect(findAnswer('cuanto tarda el envio')?.id).toBe('envio')
  })

  it('no inventa respuesta si no entiende', () => {
    expect(findAnswer('xyz')).toBeUndefined()
  })
})
