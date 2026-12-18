import { expect, it } from 'vitest'
import { diasDeAtraso, statusDaOp } from './statusOp'

it('conta os dias de atraso e zera quando a entrega não passou', () => {
  expect(diasDeAtraso('2026-12-07', '2026-12-18')).toBe(11)
  expect(diasDeAtraso('2026-11-30', '2026-12-01')).toBe(1)
  expect(diasDeAtraso('2026-12-18', '2026-12-18')).toBe(0)
  expect(diasDeAtraso('2026-12-25', '2026-12-18')).toBe(0)
})

it('classifica: liberada vence atraso, depois atrasada, pendente e desconhecida', () => {
  expect(statusDaOp('2026-12-01', true, '2026-12-18')).toBe('liberada')
  expect(statusDaOp('2026-12-01', false, '2026-12-18')).toBe('atrasada')
  expect(statusDaOp('2026-12-18', false, '2026-12-18')).toBe('pendente')
  expect(statusDaOp(null, false, '2026-12-18')).toBe('desconhecida')
})
