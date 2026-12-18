import { expect, it } from 'vitest'
import type { ItemFila } from '../api/fila'
import { filtrarFila, FILTRO_FILA_VAZIO } from './filtrarFila'

const item = (numeroOp: number, liberada: boolean, incluidaEm: string) =>
  ({ numeroOp, liberadaParaProducao: liberada, incluidaEm, detalhes: null }) as ItemFila

const itens = [
  item(1, true, '2026-01-05T08:00:00'),
  item(2, false, '2026-01-10T23:59:59'),
  item(3, false, '2026-01-15T00:00:00'),
]
const numeros = (lista: ItemFila[]) => lista.map((i) => i.numeroOp)

it('sem filtro devolve tudo', () => {
  expect(numeros(filtrarFila(itens, FILTRO_FILA_VAZIO))).toEqual([1, 2, 3])
})

it('filtra liberadas e não liberadas', () => {
  expect(numeros(filtrarFila(itens, { ...FILTRO_FILA_VAZIO, liberada: 'sim' }))).toEqual([1])
  expect(numeros(filtrarFila(itens, { ...FILTRO_FILA_VAZIO, liberada: 'nao' }))).toEqual([2, 3])
})

it('período é inclusivo nos dois extremos e cada extremo é opcional', () => {
  const periodo = { ...FILTRO_FILA_VAZIO, incluidaDe: '2026-01-10', incluidaAte: '2026-01-15' }
  expect(numeros(filtrarFila(itens, periodo))).toEqual([2, 3])
  expect(numeros(filtrarFila(itens, { ...FILTRO_FILA_VAZIO, incluidaDe: '2026-01-11' }))).toEqual([3])
  expect(numeros(filtrarFila(itens, { ...FILTRO_FILA_VAZIO, incluidaAte: '2026-01-05' }))).toEqual([1])
})

it('inclusão às 23:59 do último dia continua dentro do período', () => {
  expect(numeros(filtrarFila(itens, { ...FILTRO_FILA_VAZIO, incluidaAte: '2026-01-10' }))).toEqual([1, 2])
})

it('combina liberada com período', () => {
  const filtro = { liberada: 'nao' as const, incluidaDe: '2026-01-11', incluidaAte: '' }
  expect(numeros(filtrarFila(itens, filtro))).toEqual([3])
})
