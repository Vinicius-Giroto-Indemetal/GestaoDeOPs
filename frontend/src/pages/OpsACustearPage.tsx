import { useState } from 'react'
import { Alert } from 'react-bootstrap'
import { buscarOpsACustear, type OpACustear } from '../api/ops'
import FiltroPeriodoEntrega from '../components/FiltroPeriodoEntrega'
import TabelaOps from '../components/TabelaOps'

export default function OpsACustearPage() {
  const [ops, setOps] = useState<OpACustear[] | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function buscar(dataInicio: string, dataFim: string) {
    setCarregando(true)
    setErro('')
    try {
      setOps(await buscarOpsACustear(dataInicio, dataFim))
    } catch (e) {
      setOps(null)
      setErro(e instanceof Error ? e.message : 'Erro ao buscar OPs.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <>
      <h1 className="h3 mb-4">OPs a custear</h1>
      <FiltroPeriodoEntrega carregando={carregando} onBuscar={buscar} />
      <div className="mt-4">
        {erro && <Alert variant="danger">{erro}</Alert>}
        {ops && ops.length === 0 && <Alert variant="info">Nenhuma OP encontrada no período.</Alert>}
        {ops && ops.length > 0 && (
          <>
            <p className="text-muted">{ops.length} OP(s) encontrada(s)</p>
            <TabelaOps ops={ops} />
          </>
        )}
      </div>
    </>
  )
}
