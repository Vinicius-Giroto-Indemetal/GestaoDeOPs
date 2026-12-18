import { expect, it } from 'vitest'
import { contarOps, contarOpsComAdjetivo, formatarMetros } from './formatarNumero'

it('formata metros sempre com 2 casas em pt-BR', () => {
  expect(formatarMetros(1449.9)).toBe('1.449,90')
  expect(formatarMetros(2106.5)).toBe('2.106,50')
  expect(formatarMetros(847)).toBe('847,00')
})

it('concorda singular e plural de OP', () => {
  expect(contarOps(1)).toBe('1 OP')
  expect(contarOps(3)).toBe('3 OPs')
  expect(contarOpsComAdjetivo(1, 'liberada', 'liberadas')).toBe('1 OP liberada')
  expect(contarOpsComAdjetivo(4, 'liberada', 'liberadas')).toBe('4 OPs liberadas')
})
