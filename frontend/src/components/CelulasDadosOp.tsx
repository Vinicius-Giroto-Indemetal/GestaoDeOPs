import type { OpACustear } from '../api/ops'
import { formatarData } from '../utils/formatarData'
import { formatarNumero } from '../utils/formatarNumero'

/** As sete células de dados da OP, na mesma ordem de {@link CabecalhosOrdenaveis}. */
export default function CelulasDadosOp({ op }: { op: OpACustear }) {
  return (
    <>
      <td>{op.numeroOp}</td>
      <td>{op.numeroPedido}</td>
      <td>{formatarData(op.dataEntrega)}</td>
      <td>
        {op.codigoProduto} - {op.descricaoProduto}
      </td>
      <td>
        {op.codigoCliente} - {op.nomeCliente}
      </td>
      <td className="text-end">{formatarNumero(op.larguraMaterial)}</td>
      <td className="text-end">{op.metrosLineares === null ? '-' : formatarNumero(op.metrosLineares)}</td>
    </>
  )
}
