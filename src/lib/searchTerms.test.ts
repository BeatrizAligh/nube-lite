import { describe, expect, it } from 'vitest'
import { toApiQuery } from './searchTerms'

describe('toApiQuery', () => {
  it('traduce palabras en español sin importar tildes ni plural', () => {
    expect(toApiQuery('Lámpara')).toBe('lamp')
    expect(toApiQuery('lamparas')).toBe('lamp')
    expect(toApiQuery('relojes')).toBe('watch')
  })

  it('deja intactas las palabras que no conoce', () => {
    expect(toApiQuery('iPhone 13')).toBe('iPhone 13')
  })
})
