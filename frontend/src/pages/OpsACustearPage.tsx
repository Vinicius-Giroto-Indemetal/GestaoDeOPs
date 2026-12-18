import { useMemo, useState } from 'react'
import { Alert, Button } from 'react-bootstrap'
import { incluirNaFila, numerosNaFila } from '../api/fila'
import { buscarOpsACustear, type FiltrosOps, type OpACustear } from '../api/ops'
import ModalProcessando from '../components/ModalProcessando'
import FiltroOps from '../components/FiltroOps'
import TabelaOps from '../components/TabelaOps'
import { useProcessamento } from '../hooks/useProcessamento'
import { formatarNumero } from '../utils/formatarNumero'
import { somarMetrosLineares } from '../utils/somarMetrosLineares'

export default function OpsACustearPage() {
  const [encontradas, setEncontradas] = useState<OpACustear[] | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [naFila, setNaFila] = useState<Set<number>>(new Set())
  const [selecionadas, setSelecionadas] = useState<Set<number>>(new Set())
  const { processando, processar } = useProcessamento()

  // OPs que já estão na fila não aparecem na lista a custear.
  const ops = useMemo(() => encontradas?.filter((op) => !naFila.has(op.numeroOp)) ?? null, [encontradas, naFila])
  const ocultas = (encontradas?.length ?? 0) - (ops?.length ?? 0)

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
      await processar(`Incluindo ${numeros.length} OP(s) na fila`, async () => {
        setNaFila(new Set(await incluirNaFila(numeros)))
      })
      setSelecionadas(new Set())
      setMensagem(`${numeros.length} OP(s) incluída(s) na fila.`)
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
      <h1 className="h3 mb-4">OPs a custear</h1>
      <FiltroOps carregando={carregando} onBuscar={buscar} />
      <div className="mt-4">
        {erro && <Alert variant="danger">{erro}</Alert>}
        {mensagem && <Alert variant="success">{mensagem}</Alert>}
        {encontradas && encontradas.length === 0 && <Alert variant="info">Nenhuma OP encontrada.</Alert>}
        {ops && ops.length === 0 && encontradas && encontradas.length > 0 && (
          <Alert variant="info">Todas as OPs encontradas já estão na fila.</Alert>
        )}
        {ops && ops.length > 0 && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <p className="mb-0">
                {ops.length} OP(s) encontrada(s) · Total: {formatarNumero(somarMetrosLineares(ops))} m lineares
                {ocultas > 0 && (
                  <span className="text-muted"> · {ocultas} OP(s) já estão na fila e não são exibidas</span>
                )}
              </p>
              <Button size="sm" disabled={selecionadas.size === 0} onClick={incluirSelecionadas}>
                Incluir selecionadas ({selecionadas.size})
              </Button>
            </div>
            <TabelaOps
              ops={ops}
              selecao={{ selecionadas, onAlternar: alternar, onAlternarTodas: alternarTodas }}
            />
          </>
        )}
      </div>
    </>
  )
}
