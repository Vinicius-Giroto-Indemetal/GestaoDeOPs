import type { ItemFila } from '../api/fila'

export interface FiltroFila {
  liberada: '' | 'sim' | 'nao' // vazio = todas
  incluidaDe: string // yyyy-MM-dd, vazio = sem limite
  incluidaAte: string
}

export const FILTRO_FILA_VAZIO: FiltroFila = { liberada: '', incluidaDe: '', incluidaAte: '' }

export const filtroFilaAtivo = (f: FiltroFila) => f.liberada !== '' || f.incluidaDe !== '' || f.incluidaAte !== ''

/** Compara só a data (yyyy-MM-dd) de inclusão, inclusive nos extremos, sem passar por Date (evita fuso). */
export function filtrarFila(itens: ItemFila[], filtro: FiltroFila): ItemFila[] {
  return itens.filter((item) => {
    if (filtro.liberada === 'sim' && !item.liberadaParaProducao) return false
    if (filtro.liberada === 'nao' && item.liberadaParaProducao) return false
    const dia = item.incluidaEm.slice(0, 10)
    if (filtro.incluidaDe && dia < filtro.incluidaDe) return false
    if (filtro.incluidaAte && dia > filtro.incluidaAte) return false
    return true
  })
}
