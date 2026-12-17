import { Fragment, useMemo, useState } from 'react'
import { Button, Table } from 'react-bootstrap'
import type { OpACustear } from '../api/ops'
import { formatarData } from '../utils/formatarData'
import { ordenarOps, proximaOrdenacao, type CampoOrdenacao, type Ordenacao } from '../utils/ordenarOps'
import ComponentesDaOp from './ComponentesDaOp'

const formatarNumero = (valor: number) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

const COLUNAS: { campo: CampoOrdenacao; titulo: string; className?: string }[] = [
  { campo: 'numeroOp', titulo: 'OP' },
  { campo: 'numeroPedido', titulo: 'Pedido' },
  { campo: 'dataEntrega', titulo: 'Entrega' },
  { campo: 'produto', titulo: 'Produto' },
  { campo: 'cliente', titulo: 'Cliente' },
  { campo: 'larguraMaterial', titulo: 'Largura (mm)', className: 'text-end' },
  { campo: 'metrosLineares', titulo: 'Metros lineares', className: 'text-end' },
]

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
        <td className="text-end">{formatarNumero(op.larguraMaterial)}</td>
        <td className="text-end">{op.metrosLineares === null ? '-' : formatarNumero(op.metrosLineares)}</td>
        <td>
          <Button size="sm" variant="outline-secondary" onClick={() => setAberta(!aberta)}>
            {aberta ? 'Ocultar' : 'Componentes'}
          </Button>
        </td>
      </tr>
      {aberta && (
        <tr>
          <td colSpan={8} className="bg-light">
            <ComponentesDaOp numeroOp={op.numeroOp} />
          </td>
        </tr>
      )}
    </Fragment>
  )
}

export default function TabelaOps({ ops }: { ops: OpACustear[] }) {
  const [ordenacao, setOrdenacao] = useState<Ordenacao>(null)
  const opsOrdenadas = useMemo(() => ordenarOps(ops, ordenacao), [ops, ordenacao])

  function indicador(campo: CampoOrdenacao) {
    if (ordenacao?.campo === campo) return ordenacao.direcao === 'asc' ? ' ▲' : ' ▼'
    if (!ordenacao && campo === 'dataEntrega') return <span className="text-muted"> ▲</span>
    return null
  }

  function ariaSort(campo: CampoOrdenacao) {
    if (ordenacao?.campo !== campo) return undefined
    return ordenacao.direcao === 'asc' ? 'ascending' : 'descending'
  }

  return (
    <Table striped hover responsive size="sm" className="align-middle">
      <thead>
        <tr>
          {COLUNAS.map(({ campo, titulo, className }) => (
            <th key={campo} className={`text-nowrap ${className ?? ''}`} aria-sort={ariaSort(campo)}>
              <button
                type="button"
                className={`btn btn-link p-0 text-reset text-decoration-none fw-bold ${className ?? ''}`}
                onClick={() => setOrdenacao(proximaOrdenacao(ordenacao, campo))}
              >
                {titulo}
                {indicador(campo)}
              </button>
            </th>
          ))}
          <th />
        </tr>
      </thead>
      <tbody>
        {opsOrdenadas.map((op) => (
          <LinhaOp key={`${op.numeroOp}-${op.numeroPedido}`} op={op} />
        ))}
      </tbody>
    </Table>
  )
}
