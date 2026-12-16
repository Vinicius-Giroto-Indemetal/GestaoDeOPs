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
}

export interface ComponenteOp {
  sequencia: number
  codigoComponente: string
  derivacao: string
  descricao: string
}

export interface FiltrosOps {
  dataEntregaInicio: string
  dataEntregaFim: string
  codigoComponente: string // vazio = sem filtro
  larguraMaterial: string // vazio = sem filtro
}

export function buscarOpsACustear({ dataEntregaInicio, dataEntregaFim, codigoComponente, larguraMaterial }: FiltrosOps) {
  const params = new URLSearchParams({ dataEntregaInicio, dataEntregaFim })
  if (codigoComponente.trim()) params.set('codigoComponente', codigoComponente.trim())
  if (larguraMaterial.trim()) params.set('larguraMaterial', larguraMaterial.trim())
  return get<OpACustear[]>(`/api/ops/a-custear?${params}`)
}

export const buscarComponentesDaOp = (numeroOp: number) =>
  get<ComponenteOp[]>(`/api/ops/${numeroOp}/componentes`)
