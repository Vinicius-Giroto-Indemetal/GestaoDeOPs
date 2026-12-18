import { useEffect, useState } from 'react'
import { paginar, type Pagina } from '../utils/paginar'

/** Pagina a lista; volta à página 1 sempre que algum valor de `reiniciarQuando` muda. */
export function usePaginacao<T>(lista: T[], reiniciarQuando: unknown[]): Pagina<T> & { irPara: (pagina: number) => void } {
  const [pagina, setPagina] = useState(1)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setPagina(1), reiniciarQuando)

  return { ...paginar(lista, pagina), irPara: setPagina }
}
