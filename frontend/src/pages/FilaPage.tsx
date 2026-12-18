import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Spinner } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { liberarNaFila, listarFila, removerDaFila, type ItemFila } from '../api/fila'
import BarraDeAcao from '../components/BarraDeAcao'
import FiltroFila from '../components/FiltroFila'
import ModalProcessando from '../components/ModalProcessando'
import TabelaFila from '../components/TabelaFila'
import Toast from '../components/Toast'
import { useProcessamento } from '../hooks/useProcessamento'
import { contarOps, contarOpsComAdjetivo, formatarMetros } from '../utils/formatarNumero'
import { FILTRO_FILA_VAZIO, filtrarFila, filtroFilaAtivo } from '../utils/filtrarFila'
import { somarMetrosLineares } from '../utils/somarMetrosLineares'
import { diasDeAtraso } from '../utils/statusOp'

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
      `Liberando ${contarOps(numeros.length)} para produção`,
      () => liberarNaFila(numeros),
      contarOpsComAdjetivo(numeros.length, 'liberada', 'liberadas'),
    )
  }

  function remover(numeroOp: number) {
    executar(`Removendo a OP ${numeroOp} da fila`, () => removerDaFila(numeroOp), `OP ${numeroOp} removida da fila.`)
  }

  const filtrados = useMemo(() => filtrarFila(itens ?? [], filtro), [itens, filtro])
  const ops = filtrados.flatMap((item) => (item.detalhes ? [item.detalhes] : []))
  const liberadas = filtrados.filter((item) => item.liberadaParaProducao).length
  const atrasadas = filtrados.filter(
    (item) => !item.liberadaParaProducao && item.detalhes && diasDeAtraso(item.detalhes.dataEntrega) > 0,
  ).length
  const fecharToast = useCallback(() => setMensagem(''), [])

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
      <Toast mensagem={mensagem} onFechar={fecharToast} />
      <h1 className="pagina__titulo">Fila de OPs</h1>
      {erro && (
        <Alert variant="danger">
          {erro}
          <span className="dica">Atualize a página. Se o erro continuar, avise o suporte.</span>
        </Alert>
      )}
      {!itens && !erro && <Spinner animation="border" role="status" aria-label="Carregando fila" />}
      {itens && itens.length === 0 && (
        <Alert variant="info">
          A fila está vazia.
          <span className="dica">
            Inclua OPs a partir da tela <Link to="/">OPs</Link>.
          </span>
        </Alert>
      )}
      {itens && itens.length > 0 && (
        <>
          <FiltroFila filtro={filtro} onChange={setFiltro} />
          {filtrados.length === 0 ? (
            <Alert variant="info">
              Nenhuma OP na fila com esses filtros.
              <span className="dica">Mude o filtro ou use Limpar filtro.</span>
            </Alert>
          ) : (
            <>
              <BarraDeAcao
                resumo={[
                  {
                    texto: `${filtroFilaAtivo(filtro) ? `${filtrados.length} de ${itens.length}` : itens.length} ${itens.length === 1 ? 'OP' : 'OPs'} na fila`,
                  },
                  { texto: `${liberadas} ${liberadas === 1 ? 'liberada' : 'liberadas'}`, cor: 'var(--status-liberada)' },
                  { texto: `${atrasadas} ${atrasadas === 1 ? 'atrasada' : 'atrasadas'}`, cor: 'var(--status-atrasada)' },
                  { texto: `${formatarMetros(somarMetrosLineares(ops))} m lineares` },
                ]}
                rotuloAcao="Liberar selecionadas"
                selecionadas={selecionadas.size}
                onAcao={liberarSelecionadas}
              />
              <TabelaFila
                itens={filtrados}
                selecao={{ selecionadas, onAlternar: alternar, onAlternarTodas: alternarTodas }}
                onRemover={remover}
                reiniciarPaginaQuando={filtro}
              />
            </>
          )}
        </>
      )}
    </>
  )
}
