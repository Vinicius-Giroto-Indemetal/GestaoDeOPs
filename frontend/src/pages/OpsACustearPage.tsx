import { useState } from 'react'
import { Alert } from 'react-bootstrap'
import { buscarOpsACustear, type FiltrosOps, type OpACustear } from '../api/ops'
import FiltroOps from '../components/FiltroOps'
import TabelaOps from '../components/TabelaOps'
import { formatarNumero } from '../utils/formatarNumero'
import { somarMetrosLineares } from '../utils/somarMetrosLineares'

export default function OpsACustearPage() {
  const [ops, setOps] = useState<OpACustear[] | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function buscar(filtros: FiltrosOps) {
    setCarregando(true)
    setErro('')
    try {
      setOps(await buscarOpsACustear(filtros))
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
      <FiltroOps carregando={carregando} onBuscar={buscar} />
      <div className="mt-4">
        {erro && <Alert variant="danger">{erro}</Alert>}
        {ops && ops.length === 0 && <Alert variant="info">Nenhuma OP encontrada.</Alert>}
        {ops && ops.length > 0 && (
          <>
            <p className="text-muted">
              {ops.length} OP(s) encontrada(s) · Total: {formatarNumero(somarMetrosLineares(ops))} m lineares
            </p>
            <TabelaOps ops={ops} />
          </>
        )}
      </div>
    </>
  )
}
