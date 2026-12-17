import type { OpACustear } from '../api/ops'

export type CampoOrdenacao =
  | 'numeroOp'
  | 'numeroPedido'
  | 'dataEntrega'
  | 'produto'
  | 'cliente'
  | 'larguraMaterial'
  | 'metrosLineares'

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

/** Sem ordenação escolhida, usa a data de entrega crescente. Desempata pelo número da OP. */
export function ordenarOps(ops: OpACustear[], ordenacao: Ordenacao): OpACustear[] {
  const { campo, direcao } = ordenacao ?? ORDENACAO_PADRAO
  const sinal = direcao === 'asc' ? 1 : -1
  return [...ops].sort(
    (a, b) => sinal * comparar(chave(a, campo), chave(b, campo)) || a.numeroOp - b.numeroOp,
  )
}
