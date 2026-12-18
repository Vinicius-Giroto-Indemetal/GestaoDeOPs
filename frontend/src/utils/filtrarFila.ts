import type { ItemFila } from '../api/fila'

export interface FiltroFila {
  liberada: '' | 'sim' | 'nao' // vazio = todas
}

export const FILTRO_FILA_VAZIO: FiltroFila = { liberada: '' }

export const filtroFilaAtivo = (f: FiltroFila) => f.liberada !== ''

export function filtrarFila(itens: ItemFila[], filtro: FiltroFila): ItemFila[] {
  return itens.filter((item) => {
    if (filtro.liberada === 'sim') return item.liberadaParaProducao
    if (filtro.liberada === 'nao') return !item.liberadaParaProducao
    return true
  })
}
