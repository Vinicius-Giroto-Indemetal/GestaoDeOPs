import { expect, it } from 'vitest'
import type { OpACustear } from '../api/ops'
import { ordenarOps, proximaOrdenacao } from './ordenarOps'

const op = (numeroOp: number, dataEntrega: string, larguraMaterial: number, extra: Partial<OpACustear> = {}) =>
  ({
    numeroOp,
    numeroPedido: numeroOp * 10,
    dataEntrega,
    codigoProduto: 'P',
    descricaoProduto: 'Produto',
    codigoCliente: 1,
    nomeCliente: 'Cliente',
    larguraMaterial,
    metrosLineares: null,
    ...extra,
  }) as OpACustear

const numeros = (ops: OpACustear[]) => ops.map((o) => o.numeroOp)

it('sem ordenação usa a data de entrega crescente, desempatando pela OP', () => {
  const ops = [op(3, '2026-02-01', 1), op(2, '2026-01-01', 1), op(1, '2026-01-01', 1)]
  expect(numeros(ordenarOps(ops, null))).toEqual([1, 2, 3])
})

it('ordena números de forma numérica, crescente e decrescente', () => {
  const ops = [op(1, '2026-01-01', 100), op(2, '2026-01-01', 25), op(3, '2026-01-01', 330)]
  expect(numeros(ordenarOps(ops, { campo: 'larguraMaterial', direcao: 'asc' }))).toEqual([2, 1, 3])
  expect(numeros(ordenarOps(ops, { campo: 'larguraMaterial', direcao: 'desc' }))).toEqual([3, 1, 2])
})

it('ordena textos com ordem natural dos números', () => {
  const ops = [
    op(1, '2026-01-01', 1, { codigoCliente: 10, nomeCliente: 'B' }),
    op(2, '2026-01-01', 1, { codigoCliente: 9, nomeCliente: 'A' }),
  ]
  expect(numeros(ordenarOps(ops, { campo: 'cliente', direcao: 'asc' }))).toEqual([2, 1])
})

it('não altera o array recebido', () => {
  const ops = [op(2, '2026-02-01', 1), op(1, '2026-01-01', 1)]
  ordenarOps(ops, null)
  expect(numeros(ops)).toEqual([2, 1])
})

it('cicla crescente → decrescente → padrão e reinicia ao trocar de coluna', () => {
  const asc = proximaOrdenacao(null, 'larguraMaterial')
  expect(asc).toEqual({ campo: 'larguraMaterial', direcao: 'asc' })
  const desc = proximaOrdenacao(asc, 'larguraMaterial')
  expect(desc).toEqual({ campo: 'larguraMaterial', direcao: 'desc' })
  expect(proximaOrdenacao(desc, 'larguraMaterial')).toBeNull()
  expect(proximaOrdenacao(desc, 'numeroOp')).toEqual({ campo: 'numeroOp', direcao: 'asc' })
})

it('ordena metros lineares colocando os nulos primeiro no crescente', () => {
  const ops = [
    op(1, '2026-01-01', 1, { metrosLineares: 50 }),
    op(2, '2026-01-01', 1, { metrosLineares: null }),
    op(3, '2026-01-01', 1, { metrosLineares: 10 }),
  ]
  expect(numeros(ordenarOps(ops, { campo: 'metrosLineares', direcao: 'asc' }))).toEqual([2, 3, 1])
  expect(numeros(ordenarOps(ops, { campo: 'metrosLineares', direcao: 'desc' }))).toEqual([1, 3, 2])
})

it('ordena itens com OP opcional deixando os sem OP no fim', async () => {
  const { ordenarItens } = await import('./ordenarOps')
  const itens = [
    { id: 'a', op: op(1, '2026-01-20', 300) },
    { id: 'b', op: null },
    { id: 'c', op: op(2, '2026-01-05', 500) },
  ]

  const asc = ordenarItens(itens, { campo: 'dataEntrega', direcao: 'asc' }, (i) => i.op)
  const desc = ordenarItens(itens, { campo: 'dataEntrega', direcao: 'desc' }, (i) => i.op)

  expect(asc.map((i) => i.id)).toEqual(['c', 'a', 'b'])
  expect(desc.map((i) => i.id)).toEqual(['a', 'c', 'b'])
})
