import type { OpACustear } from './ops'
import { del, get, patch, post } from './http'

export interface ItemFila {
  numeroOp: number
  liberadaParaProducao: boolean
  incluidaEm: string // ISO yyyy-MM-ddTHH:mm:ss
  detalhes: OpACustear | null // nulo se a OP não está mais liberada no Sapiens
}

export const listarFila = () => get<ItemFila[]>('/api/fila')

export const numerosNaFila = () => get<number[]>('/api/fila/numeros')

export const incluirNaFila = (numerosOp: number[]) => post<number[]>('/api/fila', { numerosOp })

export const removerDaFila = (numeroOp: number) => del<null>(`/api/fila/${numeroOp}`)

export const definirLiberada = (numeroOp: number, liberada: boolean) =>
  patch<null>(`/api/fila/${numeroOp}/liberada`, { liberada })
