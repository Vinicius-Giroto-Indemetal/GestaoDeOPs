import { get } from './http'

export interface OpACustear {
  numeroOp: number
  numeroPedido: number
  dataEntrega: string // ISO yyyy-MM-dd
  codigoProduto: string
  descricaoProduto: string
  codigoCliente: number
  nomeCliente: string
  larguraMaterial: number
  metrosLineares: number | null
  quantidadePedido: number | null
  quantidadeOp: number | null
  valorItem: number | null
}

export interface ComponenteOp {
  sequencia: number
  codigoComponente: string
  derivacao: string
  descricao: string
  familia: string
  quantidadePrevista: number | null
}

export interface FiltrosOps {
  dataEntregaInicio: string // obrigatório, exceto quando há número da OP
  dataEntregaFim: string
  numeroOp: string // vazio = sem filtro
  codigoComponente: string // vazio = sem filtro
  larguraMaterial: string // vazio = sem filtro
  codigoFilial: string // vazio = todas as filiais (1 ou 3)
  situacoes: string[] // vazio = todas as situações da OP
}

export function buscarOpsACustear(filtros: FiltrosOps) {
  const { dataEntregaInicio, dataEntregaFim, numeroOp, codigoComponente, larguraMaterial, codigoFilial, situacoes } = filtros
  const params = new URLSearchParams()
  if (numeroOp.trim()) params.set('numeroOp', numeroOp.trim())
  if (dataEntregaInicio) params.set('dataEntregaInicio', dataEntregaInicio)
  if (dataEntregaFim) params.set('dataEntregaFim', dataEntregaFim)
  if (codigoComponente.trim()) params.set('codigoComponente', codigoComponente.trim())
  if (larguraMaterial.trim()) params.set('larguraMaterial', larguraMaterial.trim())
  if (codigoFilial) params.set('codigoFilial', codigoFilial)
  situacoes.forEach((situacao) => params.append('situacoes', situacao))
  return get<OpACustear[]>(`/api/ops/a-custear?${params}`)
}

export const buscarComponentesDaOp = (numeroOp: number) =>
  get<ComponenteOp[]>(`/api/ops/${numeroOp}/componentes`)

export interface DetalheOp {
  numeroOp: number
  largura: number | null
  altura: number | null
  numeroCarreiras: number | null
  quantidadeEtiquetas: number | null
  puxada: number
  quantidadePrevista: number | null
  larguraMaterial: number
  metrosLineares: number | null
}

export const buscarDetalheDaOp = (numeroOp: number) => get<DetalheOp>(`/api/ops/${numeroOp}/detalhes`)
