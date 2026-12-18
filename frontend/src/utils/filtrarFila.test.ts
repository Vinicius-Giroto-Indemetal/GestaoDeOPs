import { expect, it } from 'vitest'
import type { ItemFila } from '../api/fila'
import { filtrarFila, FILTRO_FILA_VAZIO } from './filtrarFila'

const item = (numeroOp: number, liberada: boolean) =>
  ({ numeroOp, liberadaParaProducao: liberada, incluidaEm: '2026-01-05T08:00:00', detalhes: null }) as ItemFila

const itens = [item(1, true), item(2, false), item(3, false)]
const numeros = (lista: ItemFila[]) => lista.map((i) => i.numeroOp)

it('sem filtro devolve tudo', () => {
  expect(numeros(filtrarFila(itens, FILTRO_FILA_VAZIO))).toEqual([1, 2, 3])
})

it('filtra liberadas e não liberadas', () => {
  expect(numeros(filtrarFila(itens, { liberada: 'sim' }))).toEqual([1])
  expect(numeros(filtrarFila(itens, { liberada: 'nao' }))).toEqual([2, 3])
})
