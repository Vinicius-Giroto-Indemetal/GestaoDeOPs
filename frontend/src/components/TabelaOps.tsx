import { Fragment, useMemo, useState } from 'react'
import { Button, Form, Table } from 'react-bootstrap'
import type { OpACustear } from '../api/ops'
import { ordenarOps, type Ordenacao } from '../utils/ordenarOps'
import CabecalhosOrdenaveis from './CabecalhosOrdenaveis'
import CelulasDadosOp from './CelulasDadosOp'
import ComponentesDaOp from './ComponentesDaOp'

/** Seleção das OPs para incluir na fila. */
export interface SelecaoOps {
  selecionadas: Set<number>
  onAlternar: (numeroOp: number) => void
  onAlternarTodas: () => void
}

function LinhaOp({ op, selecao }: { op: OpACustear; selecao?: SelecaoOps }) {
  const [aberta, setAberta] = useState(false)

  return (
    <Fragment>
      <tr>
        {selecao && (
          <td>
            <Form.Check
              type="checkbox"
              aria-label={`Selecionar OP ${op.numeroOp}`}
              checked={selecao.selecionadas.has(op.numeroOp)}
              onChange={() => selecao.onAlternar(op.numeroOp)}
            />
          </td>
        )}
        <CelulasDadosOp op={op} />
        <td className="text-nowrap">
          <Button size="sm" variant="outline-secondary" onClick={() => setAberta(!aberta)}>
            {aberta ? 'Ocultar' : 'Componentes'}
          </Button>
        </td>
      </tr>
      {aberta && (
        <tr>
          <td colSpan={selecao ? 9 : 8} className="bg-light">
            <ComponentesDaOp numeroOp={op.numeroOp} />
          </td>
        </tr>
      )}
    </Fragment>
  )
}

export default function TabelaOps({ ops, selecao }: { ops: OpACustear[]; selecao?: SelecaoOps }) {
  const [ordenacao, setOrdenacao] = useState<Ordenacao>(null)
  const opsOrdenadas = useMemo(() => ordenarOps(ops, ordenacao), [ops, ordenacao])

  const todasMarcadas = ops.length > 0 && ops.every((op) => selecao?.selecionadas.has(op.numeroOp))

  return (
    <Table striped hover responsive size="sm" className="align-middle">
      <thead>
        <tr>
          {selecao && (
            <th>
              <Form.Check
                type="checkbox"
                aria-label="Selecionar todas as OPs"
                checked={todasMarcadas}
                onChange={selecao.onAlternarTodas}
              />
            </th>
          )}
          <CabecalhosOrdenaveis ordenacao={ordenacao} onOrdenar={setOrdenacao} colunaPadrao="dataEntrega" />
          <th />
        </tr>
      </thead>
      <tbody>
        {opsOrdenadas.map((op) => (
          <LinhaOp key={`${op.numeroOp}-${op.numeroPedido}`} op={op} selecao={selecao} />
        ))}
      </tbody>
    </Table>
  )
}
