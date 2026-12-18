import type { OpACustear } from '../api/ops'

export type CampoOrdenacao =
  | 'numeroOp'
  | 'numeroPedido'
  | 'dataEntrega'
  | 'produto'
  | 'cliente'
  | 'larguraMaterial'
  | 'metrosLineares'
  | 'quantidadePedido'
  | 'quantidadeOp'
  | 'valorItem'

export type Direcao = 'asc' | 'desc'
export type Ordenacao = { campo: CampoOrdenacao; direcao: Direcao } | null

const ORDENACAO_PADRAO = { campo: 'dataEntrega', direcao: 'asc' } as const

/** Ciclo de cliques no cabeçalho: crescente → decrescente → sem ordenação (volta ao padrão). */
export function proximaOrdenacao(atual: Ordenacao, campo: CampoOrdenacao): Ordenacao {
  if (atual?.campo !== campo) return { campo, direcao: 'asc' }
  return atual.direcao === 'asc' ? { campo, direcao: 'desc' } : null
}

function chave(op: OpACustear, campo: CampoOrdenacao): number | string {
  switch (campo) {
    case 'produto':
      return `${op.codigoProduto} - ${op.descricaoProduto}`
    case 'cliente':
      return `${op.codigoCliente} - ${op.nomeCliente}`
    default:
      return op[campo] ?? Number.NEGATIVE_INFINITY
  }
}

function comparar(a: number | string, b: number | string): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), 'pt-BR', { numeric: true })
}

/** Ordena itens que carregam uma OP (ex.: itens da fila); os sem OP vão para o fim. Desempata pelo número da OP. */
export function ordenarItens<T>(
  itens: T[],
  ordenacao: { campo: CampoOrdenacao; direcao: Direcao },
  extrairOp: (item: T) => OpACustear | null,
): T[] {
  const { campo, direcao } = ordenacao
  const sinal = direcao === 'asc' ? 1 : -1
  return [...itens].sort((a, b) => {
    const opA = extrairOp(a)
    const opB = extrairOp(b)
    if (!opA || !opB) return Number(!opA) - Number(!opB)
    return sinal * comparar(chave(opA, campo), chave(opB, campo)) || opA.numeroOp - opB.numeroOp
  })
}

/** Sem ordenação escolhida, usa a data de entrega crescente. */
export function ordenarOps(ops: OpACustear[], ordenacao: Ordenacao): OpACustear[] {
  return ordenarItens(ops, ordenacao ?? ORDENACAO_PADRAO, (op) => op)
}
