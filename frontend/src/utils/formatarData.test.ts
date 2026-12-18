import { expect, it } from 'vitest'
import { formatarData, formatarDataHora } from './formatarData'

it('formata a data sem deslocar o dia', () => {
  expect(formatarData('2026-01-05')).toBe('05/01/2026')
})

it('formata data e hora ignorando os segundos', () => {
  expect(formatarDataHora('2026-01-05T08:30:15')).toBe('05/01/2026 08:30')
  expect(formatarDataHora('2026-01-05T08:30:15.123456')).toBe('05/01/2026 08:30')
})
