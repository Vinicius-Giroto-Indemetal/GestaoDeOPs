export const OPS_POR_PAGINA = 10

export interface Pagina<T> {
  /** Página efetiva (1..totalPaginas), já ajustada se a lista encolheu. */
  pagina: number
  totalPaginas: number
  itens: T[]
  /** Posição (1-based) do primeiro e do último item exibidos; 0 quando a lista é vazia. */
  primeiro: number
  ultimo: number
}

export function paginar<T>(lista: T[], pagina: number, tamanho = OPS_POR_PAGINA): Pagina<T> {
  const totalPaginas = Math.max(1, Math.ceil(lista.length / tamanho))
  const efetiva = Math.min(Math.max(1, pagina), totalPaginas)
  const inicio = (efetiva - 1) * tamanho
  const itens = lista.slice(inicio, inicio + tamanho)
  return {
    pagina: efetiva,
    totalPaginas,
    itens,
    primeiro: itens.length ? inicio + 1 : 0,
    ultimo: inicio + itens.length,
  }
}
