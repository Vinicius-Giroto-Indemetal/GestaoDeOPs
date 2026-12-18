import { useState } from 'react'
import { Alert, Button } from 'react-bootstrap'
import { incluirNaFila, numerosNaFila } from '../api/fila'
import { buscarOpsACustear, type FiltrosOps, type OpACustear } from '../api/ops'
import FiltroOps from '../components/FiltroOps'
import TabelaOps from '../components/TabelaOps'
import { formatarNumero } from '../utils/formatarNumero'
import { somarMetrosLineares } from '../utils/somarMetrosLineares'

export default function OpsACustearPage() {
  const [ops, setOps] = useState<OpACustear[] | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [naFila, setNaFila] = useState<Set<number>>(new Set())
  const [selecionadas, setSelecionadas] = useState<Set<number>>(new Set())

  async function buscar(filtros: FiltrosOps) {
    setCarregando(true)
    setErro('')
    setMensagem('')
    setSelecionadas(new Set())
    try {
      const encontradas = await buscarOpsACustear(filtros)
      setOps(encontradas)
      setNaFila(new Set(await numerosNaFila()))
    } catch (e) {
      setOps(null)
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
      setNaFila(new Set(await incluirNaFila(numeros)))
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
    const elegiveis = (ops ?? []).filter((op) => !naFila.has(op.numeroOp)).map((op) => op.numeroOp)
    const todasMarcadas = elegiveis.every((numero) => selecionadas.has(numero))
    setSelecionadas(todasMarcadas ? new Set() : new Set(elegiveis))
  }

  return (
    <>
      <h1 className="h3 mb-4">OPs a custear</h1>
      <FiltroOps carregando={carregando} onBuscar={buscar} />
      <div className="mt-4">
        {erro && <Alert variant="danger">{erro}</Alert>}
        {mensagem && <Alert variant="success">{mensagem}</Alert>}
        {ops && ops.length === 0 && <Alert variant="info">Nenhuma OP encontrada.</Alert>}
        {ops && ops.length > 0 && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <p className="mb-0">
                {ops.length} OP(s) encontrada(s) · Total: {formatarNumero(somarMetrosLineares(ops))} m lineares
              </p>
              <Button size="sm" disabled={selecionadas.size === 0} onClick={incluirSelecionadas}>
                Incluir selecionadas ({selecionadas.size})
              </Button>
            </div>
            <TabelaOps
              ops={ops}
              selecao={{ naFila, selecionadas, onAlternar: alternar, onAlternarTodas: alternarTodas }}
            />
          </>
        )}
      </div>
    </>
  )
}
