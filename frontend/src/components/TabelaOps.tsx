import { Table } from 'react-bootstrap'
import type { OpACustear } from '../api/ops'
import { formatarData } from '../utils/formatarData'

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
        </tr>
      </thead>
      <tbody>
        {ops.map((op) => (
          <tr key={`${op.numeroOp}-${op.numeroPedido}`}>
            <td>{op.numeroOp}</td>
            <td>{op.numeroPedido}</td>
            <td>{formatarData(op.dataEntrega)}</td>
            <td>
              {op.codigoProduto} - {op.descricaoProduto}
            </td>
            <td>
              {op.codigoCliente} - {op.nomeCliente}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
