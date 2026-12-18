import { expect, it } from 'vitest'
import { paginar } from './paginar'

const lista = Array.from({ length: 25 }, (_, i) => i + 1)

it('devolve 10 itens por página por padrão', () => {
  const p = paginar(lista, 1)
  expect(p.itens).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  expect(p.totalPaginas).toBe(3)
  expect([p.primeiro, p.ultimo]).toEqual([1, 10])
})

it('a última página traz o resto', () => {
  const p = paginar(lista, 3)
  expect(p.itens).toEqual([21, 22, 23, 24, 25])
  expect([p.primeiro, p.ultimo]).toEqual([21, 25])
})

it('ajusta a página quando ela deixou de existir', () => {
  expect(paginar(lista, 9).pagina).toBe(3)
  expect(paginar(lista, 0).pagina).toBe(1)
})

it('lista vazia tem uma página sem itens', () => {
  const p = paginar([], 1)
  expect(p).toMatchObject({ pagina: 1, totalPaginas: 1, itens: [], primeiro: 0, ultimo: 0 })
})
