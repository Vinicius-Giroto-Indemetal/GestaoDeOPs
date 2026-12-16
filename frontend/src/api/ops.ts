import { get } from './http'

export interface OpACustear {
  numeroOp: number
  numeroPedido: number
  dataEntrega: string // ISO yyyy-MM-dd
  codigoProduto: string
  descricaoProduto: string
  codigoCliente: number
  nomeCliente: string
}

export const buscarOpsACustear = (dataEntregaInicio: string, dataEntregaFim: string) =>
  get<OpACustear[]>(
    `/api/ops/a-custear?${new URLSearchParams({ dataEntregaInicio, dataEntregaFim })}`,
  )
