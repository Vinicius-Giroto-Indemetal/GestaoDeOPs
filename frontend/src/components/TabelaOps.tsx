import { Fragment, useMemo, useState } from 'react'
import { Badge, Button, Form, Table } from 'react-bootstrap'
import type { OpACustear } from '../api/ops'
import { ordenarOps, type Ordenacao } from '../utils/ordenarOps'
import CabecalhosOrdenaveis from './CabecalhosOrdenaveis'
import CelulasDadosOp from './CelulasDadosOp'
import ComponentesDaOp from './ComponentesDaOp'

/** Seleção para incluir na fila: OPs já na fila aparecem com selo e não podem ser marcadas. */
export interface SelecaoOps {
  naFila: Set<number>
  selecionadas: Set<number>
  onAlternar: (numeroOp: number) => void
  onAlternarTodas: () => void
}

function LinhaOp({ op, selecao }: { op: OpACustear; selecao?: SelecaoOps }) {
  const [aberta, setAberta] = useState(false)
  const naFila = selecao?.naFila.has(op.numeroOp) ?? false

  return (
    <Fragment>
      <tr>
        {selecao && (
          <td>
            <Form.Check
              type="checkbox"
              aria-label={`Selecionar OP ${op.numeroOp}`}
              disabled={naFila}
              checked={selecao.selecionadas.has(op.numeroOp)}
              onChange={() => selecao.onAlternar(op.numeroOp)}
            />
          </td>
        )}
        <CelulasDadosOp op={op} />
        <td className="text-nowrap">
          {naFila && (
            <Badge bg="success" className="me-2">
              Na fila
            </Badge>
          )}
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

  const elegiveis = selecao ? ops.filter((op) => !selecao.naFila.has(op.numeroOp)) : []
  const todasMarcadas =
    elegiveis.length > 0 && elegiveis.every((op) => selecao?.selecionadas.has(op.numeroOp))

  return (
    <Table striped hover responsive size="sm" className="align-middle">
      <thead>
        <tr>
          {selecao && (
            <th>
              <Form.Check
                type="checkbox"
                aria-label="Selecionar todas as OPs"
                disabled={elegiveis.length === 0}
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
