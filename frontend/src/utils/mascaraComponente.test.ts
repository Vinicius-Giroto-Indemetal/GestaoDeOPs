import { expect, it } from 'vitest'
import { mascararComponente } from './mascaraComponente'

it('aplica a máscara 99.999.99999 conforme digita', () => {
  expect(mascararComponente('')).toBe('')
  expect(mascararComponente('01')).toBe('01')
  expect(mascararComponente('010')).toBe('01.0')
  expect(mascararComponente('01010')).toBe('01.010')
  expect(mascararComponente('010100')).toBe('01.010.0')
  expect(mascararComponente('0101000037')).toBe('01.010.00037')
})

it('ignora não dígitos e limita a 10 dígitos', () => {
  expect(mascararComponente('01.010.00037')).toBe('01.010.00037')
  expect(mascararComponente('ab01-01')).toBe('01.01')
  expect(mascararComponente('01010000379999')).toBe('01.010.00037')
})
