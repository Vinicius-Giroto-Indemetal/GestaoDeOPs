import { proximaOrdenacao, type CampoOrdenacao, type Ordenacao } from '../utils/ordenarOps'
import { IconeOrdenacao } from './Icones'

const COLUNAS: { campo: CampoOrdenacao; titulo: string; className?: string }[] = [
  { campo: 'numeroOp', titulo: 'OP', className: 'num col-fixa-2' },
  { campo: 'numeroPedido', titulo: 'Pedido', className: 'num' },
  { campo: 'dataEntrega', titulo: 'Entrega' },
  { campo: 'produto', titulo: 'Produto' },
  { campo: 'cliente', titulo: 'Cliente' },
  { campo: 'quantidadePedido', titulo: 'Qtd. pedido', className: 'num' },
  { campo: 'quantidadeOp', titulo: 'Qtd. OP', className: 'num' },
  { campo: 'valorItem', titulo: 'Valor do item', className: 'num' },
  { campo: 'larguraMaterial', titulo: 'Largura (mm)', className: 'num' },
  { campo: 'metrosLineares', titulo: 'Metros lineares', className: 'num' },
]

interface Props {
  ordenacao: Ordenacao
  onOrdenar: (ordenacao: Ordenacao) => void
  /** Coluna que mostra a seta esmaecida enquanto não há ordenação escolhida (a ordem padrão da tabela). */
  colunaPadrao?: CampoOrdenacao
}

/** Células `<th>` das colunas de dados da OP, clicáveis para ordenar (crescente → decrescente → sem ordenação). */
export default function CabecalhosOrdenaveis({ ordenacao, onOrdenar, colunaPadrao }: Props) {
  function indicador(campo: CampoOrdenacao) {
    if (ordenacao?.campo === campo) return <IconeOrdenacao className="ordenar__seta" direcao={ordenacao.direcao} />
    if (!ordenacao && campo === colunaPadrao) {
      return <IconeOrdenacao className="ordenar__seta ordenar__seta--padrao" direcao="asc" />
    }
    return <IconeOrdenacao className="ordenar__seta" direcao="asc" />
  }

  function ariaSort(campo: CampoOrdenacao) {
    if (ordenacao?.campo !== campo) return undefined
    return ordenacao.direcao === 'asc' ? 'ascending' : 'descending'
  }

  return (
    <>
      {COLUNAS.map(({ campo, titulo, className }) => (
        <th key={campo} className={className} scope="col" aria-sort={ariaSort(campo)}>
          <button
            type="button"
            className="ordenar"
            title={`Ordenar por ${titulo.toLowerCase()}`}
            onClick={() => onOrdenar(proximaOrdenacao(ordenacao, campo))}
          >
            {titulo}
            {indicador(campo)}
          </button>
        </th>
      ))}
    </>
  )
}
