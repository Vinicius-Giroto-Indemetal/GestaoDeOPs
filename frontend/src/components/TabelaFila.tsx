import { Fragment, useMemo, useState } from 'react'
import { Button, Form, Table } from 'react-bootstrap'
import type { ItemFila } from '../api/fila'
import { formatarDataHora } from '../utils/formatarData'
import { ordenarItens, type Ordenacao } from '../utils/ordenarOps'
import CabecalhosOrdenaveis from './CabecalhosOrdenaveis'
import CelulasDadosOp from './CelulasDadosOp'
import ComponentesDaOp from './ComponentesDaOp'
import DetalhesDaOp from './DetalhesDaOp'

interface Props {
  itens: ItemFila[]
  onLiberar: (numeroOp: number, liberada: boolean) => void
  onRemover: (numeroOp: number) => void
}

function LinhaFila({ item, onLiberar, onRemover }: { item: ItemFila } & Omit<Props, 'itens'>) {
  const [aberta, setAberta] = useState(false)

  return (
    <Fragment>
      <tr>
        {item.detalhes ? (
          <CelulasDadosOp op={item.detalhes} />
        ) : (
          <>
            <td>{item.numeroOp}</td>
            <td colSpan={6} className="text-muted">
              OP não encontrada no Sapiens (não está mais liberada).
            </td>
          </>
        )}
        <td>
          <Form.Check
            type="switch"
            aria-label={`Liberar OP ${item.numeroOp} para produção`}
            checked={item.liberadaParaProducao}
            onChange={(e) => onLiberar(item.numeroOp, e.target.checked)}
          />
        </td>
        <td className="text-nowrap">{formatarDataHora(item.incluidaEm)}</td>
        <td className="text-nowrap">
          {item.detalhes && (
            <Button size="sm" variant="outline-secondary" className="me-2" onClick={() => setAberta(!aberta)}>
              {aberta ? 'Ocultar' : 'Detalhes'}
            </Button>
          )}
          <Button size="sm" variant="outline-danger" onClick={() => onRemover(item.numeroOp)}>
            Remover
          </Button>
        </td>
      </tr>
      {aberta && (
        <tr>
          <td colSpan={10} className="bg-light">
            <DetalhesDaOp numeroOp={item.numeroOp} />
            <ComponentesDaOp numeroOp={item.numeroOp} />
          </td>
        </tr>
      )}
    </Fragment>
  )
}

/** Sem ordenação escolhida, mantém a ordem de inclusão devolvida pelo servidor. */
export default function TabelaFila({ itens, onLiberar, onRemover }: Props) {
  const [ordenacao, setOrdenacao] = useState<Ordenacao>(null)
  const itensOrdenados = useMemo(
    () => (ordenacao ? ordenarItens(itens, ordenacao, (item) => item.detalhes) : itens),
    [itens, ordenacao],
  )

  return (
    <Table striped hover responsive size="sm" className="align-middle">
      <thead>
        <tr>
          <CabecalhosOrdenaveis ordenacao={ordenacao} onOrdenar={setOrdenacao} />
          <th>Liberada</th>
          <th className="text-nowrap">Incluída em</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {itensOrdenados.map((item) => (
          <LinhaFila key={item.numeroOp} item={item} onLiberar={onLiberar} onRemover={onRemover} />
        ))}
      </tbody>
    </Table>
  )
}
