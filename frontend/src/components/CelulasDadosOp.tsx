import type { OpACustear } from '../api/ops'
import { formatarData } from '../utils/formatarData'
import { formatarMetros, formatarMoeda, formatarNumero } from '../utils/formatarNumero'
import { diasDeAtraso } from '../utils/statusOp'
import { IconeRelogio } from './Icones'

const textoAtraso = (dias: number) => `${dias} ${dias === 1 ? 'dia' : 'dias'} de atraso`

/** As dez células de dados da OP, na mesma ordem de {@link CabecalhosOrdenaveis}. */
export default function CelulasDadosOp({ op }: { op: OpACustear }) {
  const atraso = diasDeAtraso(op.dataEntrega)
  const produto = `${op.codigoProduto} - ${op.descricaoProduto}`
  const cliente = `${op.codigoCliente} - ${op.nomeCliente}`

  return (
    <>
      <td className="num celula-numero col-fixa-2">{op.numeroOp}</td>
      <td className="num">{op.numeroPedido}</td>
      <td>
        <span className={`entrega ${atraso > 0 ? 'entrega--atrasada' : ''}`}>{formatarData(op.dataEntrega)}</span>
        {atraso > 0 && (
          <span className="entrega__atraso entrega--atrasada">
            <IconeRelogio tamanho={12} />
            {textoAtraso(atraso)}
          </span>
        )}
      </td>
      <td>
        <span className="clamp-2" title={produto}>
          {produto}
        </span>
      </td>
      <td>
        <span className="clamp-2" title={cliente}>
          {cliente}
        </span>
      </td>
      <td className="num">{op.quantidadePedido === null ? '-' : formatarNumero(op.quantidadePedido)}</td>
      <td className="num">{op.quantidadeOp === null ? '-' : formatarNumero(op.quantidadeOp)}</td>
      <td className="num">{op.valorItem === null ? '-' : formatarMoeda(op.valorItem)}</td>
      <td className="num">{formatarNumero(op.larguraMaterial)}</td>
      <td className="num">{op.metrosLineares === null ? '-' : formatarMetros(op.metrosLineares)}</td>
    </>
  )
}
