import { Fragment, useState } from 'react'
import { Button, Table } from 'react-bootstrap'
import type { OpACustear } from '../api/ops'
import { formatarData } from '../utils/formatarData'
import ComponentesDaOp from './ComponentesDaOp'

function LinhaOp({ op }: { op: OpACustear }) {
  const [aberta, setAberta] = useState(false)

  return (
    <Fragment>
      <tr>
        <td>{op.numeroOp}</td>
        <td>{op.numeroPedido}</td>
        <td>{formatarData(op.dataEntrega)}</td>
        <td>
          {op.codigoProduto} - {op.descricaoProduto}
        </td>
        <td>
          {op.codigoCliente} - {op.nomeCliente}
        </td>
        <td>
          <Button size="sm" variant="outline-secondary" onClick={() => setAberta(!aberta)}>
            {aberta ? 'Ocultar' : 'Componentes'}
          </Button>
        </td>
      </tr>
      {aberta && (
        <tr>
          <td colSpan={6} className="bg-light">
            <ComponentesDaOp numeroOp={op.numeroOp} />
          </td>
        </tr>
      )}
    </Fragment>
  )
}

export default function TabelaOps({ ops }: { ops: OpACustear[] }) {
  return (
    <Table striped hover responsive size="sm">
      <thead>
        <tr>
          <th>OP</th>
          <th>Pedido</th>
          <th>Entrega</th>
          <th>Produto</th>
          <th>Cliente</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {ops.map((op) => (
          <LinhaOp key={`${op.numeroOp}-${op.numeroPedido}`} op={op} />
        ))}
      </tbody>
    </Table>
  )
}
