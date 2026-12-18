import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Spinner } from 'react-bootstrap'
import { definirLiberada, listarFila, removerDaFila, type ItemFila } from '../api/fila'
import FiltroFila from '../components/FiltroFila'
import TabelaFila from '../components/TabelaFila'
import { formatarNumero } from '../utils/formatarNumero'
import { FILTRO_FILA_VAZIO, filtrarFila, filtroFilaAtivo } from '../utils/filtrarFila'
import { somarMetrosLineares } from '../utils/somarMetrosLineares'

export default function FilaPage() {
  const [itens, setItens] = useState<ItemFila[] | null>(null)
  const [erro, setErro] = useState('')
  const [filtro, setFiltro] = useState(FILTRO_FILA_VAZIO)

  const carregar = useCallback(async () => {
    try {
      setItens(await listarFila())
      setErro('')
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao carregar a fila.')
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  async function executar(acao: () => Promise<unknown>) {
    try {
      await acao()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao atualizar a fila.')
      return
    }
    await carregar()
  }

  const filtrados = useMemo(() => filtrarFila(itens ?? [], filtro), [itens, filtro])
  const ops = filtrados.flatMap((item) => (item.detalhes ? [item.detalhes] : []))

  return (
    <>
      <h1 className="h3 mb-4">Fila de OPs</h1>
      {erro && <Alert variant="danger">{erro}</Alert>}
      {!itens && !erro && <Spinner animation="border" role="status" aria-label="Carregando fila" />}
      {itens && itens.length === 0 && <Alert variant="info">A fila está vazia.</Alert>}
      {itens && itens.length > 0 && (
        <>
          <FiltroFila filtro={filtro} onChange={setFiltro} />
          {filtrados.length === 0 ? (
            <Alert variant="info">Nenhuma OP na fila com esses filtros.</Alert>
          ) : (
            <>
              <p>
              {filtroFilaAtivo(filtro) ? `${filtrados.length} de ${itens.length}` : itens.length} OP(s) na fila · Total:{' '}
              {formatarNumero(somarMetrosLineares(ops))} m lineares
              </p>
              <TabelaFila
                itens={filtrados}
                onLiberar={(numeroOp, liberada) => executar(() => definirLiberada(numeroOp, liberada))}
                onRemover={(numeroOp) => executar(() => removerDaFila(numeroOp))}
              />
            </>
          )}
        </>
      )}
    </>
  )
}
