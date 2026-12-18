import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Button, Spinner } from 'react-bootstrap'
import { liberarNaFila, listarFila, removerDaFila, type ItemFila } from '../api/fila'
import FiltroFila from '../components/FiltroFila'
import ModalProcessando from '../components/ModalProcessando'
import TabelaFila from '../components/TabelaFila'
import { useProcessamento } from '../hooks/useProcessamento'
import { formatarNumero } from '../utils/formatarNumero'
import { FILTRO_FILA_VAZIO, filtrarFila, filtroFilaAtivo } from '../utils/filtrarFila'
import { somarMetrosLineares } from '../utils/somarMetrosLineares'

export default function FilaPage() {
  const [itens, setItens] = useState<ItemFila[] | null>(null)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [filtro, setFiltro] = useState(FILTRO_FILA_VAZIO)
  const [selecionadas, setSelecionadas] = useState<Set<number>>(new Set())
  const { processando, processar } = useProcessamento()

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

  /** Roda a ação dentro do pop-up bloqueante; só fecha depois de gravar e recarregar a fila. */
  async function executar(textoAcao: string, acao: () => Promise<unknown>, sucesso: string) {
    setErro('')
    setMensagem('')
    try {
      await processar(textoAcao, async () => {
        await acao()
        setItens(await listarFila())
      })
      setSelecionadas(new Set())
      setMensagem(sucesso)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao atualizar a fila.')
      await carregar()
    }
  }

  function liberarSelecionadas() {
    const numeros = [...selecionadas]
    executar(
      `Liberando ${numeros.length} OP(s) para produção`,
      () => liberarNaFila(numeros),
      `${numeros.length} OP(s) liberada(s) para produção.`,
    )
  }

  function remover(numeroOp: number) {
    executar(`Removendo a OP ${numeroOp} da fila`, () => removerDaFila(numeroOp), `OP ${numeroOp} removida da fila.`)
  }

  const filtrados = useMemo(() => filtrarFila(itens ?? [], filtro), [itens, filtro])
  const ops = filtrados.flatMap((item) => (item.detalhes ? [item.detalhes] : []))

  function alternar(numeroOp: number) {
    const proxima = new Set(selecionadas)
    if (!proxima.delete(numeroOp)) proxima.add(numeroOp)
    setSelecionadas(proxima)
  }

  function alternarTodas() {
    const elegiveis = filtrados.filter((item) => !item.liberadaParaProducao).map((item) => item.numeroOp)
    const todasMarcadas = elegiveis.every((numero) => selecionadas.has(numero))
    setSelecionadas(todasMarcadas ? new Set() : new Set(elegiveis))
  }

  return (
    <>
      <ModalProcessando acao={processando} />
      <h1 className="h3 mb-4">Fila de OPs</h1>
      {erro && <Alert variant="danger">{erro}</Alert>}
      {mensagem && <Alert variant="success">{mensagem}</Alert>}
      {!itens && !erro && <Spinner animation="border" role="status" aria-label="Carregando fila" />}
      {itens && itens.length === 0 && <Alert variant="info">A fila está vazia.</Alert>}
      {itens && itens.length > 0 && (
        <>
          <FiltroFila filtro={filtro} onChange={setFiltro} />
          {filtrados.length === 0 ? (
            <Alert variant="info">Nenhuma OP na fila com esses filtros.</Alert>
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <p className="mb-0">
                  {filtroFilaAtivo(filtro) ? `${filtrados.length} de ${itens.length}` : itens.length} OP(s) na fila ·
                  Total: {formatarNumero(somarMetrosLineares(ops))} m lineares
                </p>
                <Button size="sm" disabled={selecionadas.size === 0} onClick={liberarSelecionadas}>
                  Liberar selecionadas ({selecionadas.size})
                </Button>
              </div>
              <TabelaFila
                itens={filtrados}
                selecao={{ selecionadas, onAlternar: alternar, onAlternarTodas: alternarTodas }}
                onRemover={remover}
              />
            </>
          )}
        </>
      )}
    </>
  )
}
