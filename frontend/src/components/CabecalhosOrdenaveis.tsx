import { proximaOrdenacao, type CampoOrdenacao, type Ordenacao } from '../utils/ordenarOps'

const COLUNAS: { campo: CampoOrdenacao; titulo: string; className?: string }[] = [
  { campo: 'numeroOp', titulo: 'OP' },
  { campo: 'numeroPedido', titulo: 'Pedido' },
  { campo: 'dataEntrega', titulo: 'Entrega' },
  { campo: 'produto', titulo: 'Produto' },
  { campo: 'cliente', titulo: 'Cliente' },
  { campo: 'larguraMaterial', titulo: 'Largura (mm)', className: 'text-end' },
  { campo: 'metrosLineares', titulo: 'Metros lineares', className: 'text-end' },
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
    if (ordenacao?.campo === campo) return ordenacao.direcao === 'asc' ? ' ▲' : ' ▼'
    if (!ordenacao && campo === colunaPadrao) return <span className="text-muted"> ▲</span>
    return null
  }

  function ariaSort(campo: CampoOrdenacao) {
    if (ordenacao?.campo !== campo) return undefined
    return ordenacao.direcao === 'asc' ? 'ascending' : 'descending'
  }

  return (
    <>
      {COLUNAS.map(({ campo, titulo, className }) => (
        <th key={campo} className={`text-nowrap ${className ?? ''}`} aria-sort={ariaSort(campo)}>
          <button
            type="button"
            className={`btn btn-link p-0 text-reset text-decoration-none fw-bold ${className ?? ''}`}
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
