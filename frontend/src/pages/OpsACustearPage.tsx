import { useCallback, useMemo, useState } from 'react'
import { Alert } from 'react-bootstrap'
import { incluirNaFila, numerosNaFila } from '../api/fila'
import { buscarOpsACustear, type FiltrosOps, type OpACustear } from '../api/ops'
import BarraDeAcao from '../components/BarraDeAcao'
import ModalProcessando from '../components/ModalProcessando'
import FiltroOps from '../components/FiltroOps'
import TabelaOps from '../components/TabelaOps'
import Toast from '../components/Toast'
import { useProcessamento } from '../hooks/useProcessamento'
import { contarOps, contarOpsComAdjetivo, formatarMetros } from '../utils/formatarNumero'
import { somarMetrosLineares } from '../utils/somarMetrosLineares'
import { diasDeAtraso } from '../utils/statusOp'

export default function OpsACustearPage() {
  const [encontradas, setEncontradas] = useState<OpACustear[] | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [naFila, setNaFila] = useState<Set<number>>(new Set())
  const [selecionadas, setSelecionadas] = useState<Set<number>>(new Set())
  const { processando, processar } = useProcessamento()

  // OPs que já estão na fila não aparecem na lista a custear.
  const ops = useMemo(
    () => encontradas?.filter((op) => !naFila.has(op.numeroOp)) ?? null,
    [encontradas, naFila],
  )
  const ocultas = (encontradas?.length ?? 0) - (ops?.length ?? 0)
  const atrasadas = ops?.filter((op) => diasDeAtraso(op.dataEntrega) > 0).length ?? 0
  const fecharToast = useCallback(() => setMensagem(''), [])

  async function buscar(filtros: FiltrosOps) {
    setCarregando(true)
    setErro('')
    setMensagem('')
    setSelecionadas(new Set())
    try {
      const resultado = await buscarOpsACustear(filtros)
      setNaFila(new Set(await numerosNaFila()))
      setEncontradas(resultado)
    } catch (e) {
      setEncontradas(null)
      setErro(e instanceof Error ? e.message : 'Erro ao buscar OPs.')
    } finally {
      setCarregando(false)
    }
  }

  async function incluirSelecionadas() {
    setErro('')
    setMensagem('')
    const numeros = [...selecionadas]
    try {
      await processar(`Incluindo ${contarOps(numeros.length)} na fila`, async () => {
        setNaFila(new Set(await incluirNaFila(numeros)))
      })
      setSelecionadas(new Set())
      setMensagem(`${contarOpsComAdjetivo(numeros.length, 'incluída', 'incluídas')} na fila`)
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Erro ao incluir na fila.')
    }
  }

  function alternar(numeroOp: number) {
    const proxima = new Set(selecionadas)
    if (!proxima.delete(numeroOp)) proxima.add(numeroOp)
    setSelecionadas(proxima)
  }

  function alternarTodas() {
    const numeros = (ops ?? []).map((op) => op.numeroOp)
    const todasMarcadas = numeros.every((numero) => selecionadas.has(numero))
    setSelecionadas(todasMarcadas ? new Set() : new Set(numeros))
  }

  return (
    <>
      <ModalProcessando acao={processando} />
      <Toast mensagem={mensagem} onFechar={fecharToast} />
      <h1 className="pagina__titulo">OPs</h1>
      <FiltroOps carregando={carregando} onBuscar={buscar} />
      {erro && (
        <Alert variant="danger">
          {erro}
          <span className="dica">Confira os filtros e clique em Buscar de novo.</span>
        </Alert>
      )}
      {encontradas && encontradas.length === 0 && (
        <Alert variant="info">
          Nenhuma OP encontrada.
          <span className="dica">Amplie o período de entrega ou limpe os outros filtros.</span>
        </Alert>
      )}
      {ops && ops.length === 0 && encontradas && encontradas.length > 0 && (
        <Alert variant="info">
          Todas as OPs encontradas já estão na fila.
          <span className="dica">Veja a tela Fila para liberá-las.</span>
        </Alert>
      )}
      {ops && ops.length > 0 && (
        <>
          <BarraDeAcao
            resumo={[
              { texto: `${contarOps(ops.length)} ${ops.length === 1 ? 'encontrada' : 'encontradas'}` },
              ...(atrasadas > 0
                ? [{ texto: `${atrasadas} ${atrasadas === 1 ? 'atrasada' : 'atrasadas'}`, cor: 'var(--status-atrasada)' }]
                : []),
              { texto: `${formatarMetros(somarMetrosLineares(ops))} m lineares` },
              ...(ocultas > 0
                ? [{ texto: `${ocultas} já ${ocultas === 1 ? 'está' : 'estão'} na fila e não ${ocultas === 1 ? 'é exibida' : 'são exibidas'}`, discreto: true }]
                : []),
            ]}
            rotuloAcao="Incluir selecionadas"
            selecionadas={selecionadas.size}
            onAcao={incluirSelecionadas}
          />
          <TabelaOps
            ops={ops}
            reiniciarPaginaQuando={encontradas}
            selecao={{ selecionadas, onAlternar: alternar, onAlternarTodas: alternarTodas }}
          />
        </>
      )}
    </>
  )
}
