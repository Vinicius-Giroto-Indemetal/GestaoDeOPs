import { Fragment, useMemo, useState } from 'react'
import { Badge, Button, Form, Table } from 'react-bootstrap'
import type { ItemFila } from '../api/fila'
import { ordenarItens, type Ordenacao } from '../utils/ordenarOps'
import CabecalhosOrdenaveis from './CabecalhosOrdenaveis'
import CelulasDadosOp from './CelulasDadosOp'
import ComponentesDaOp from './ComponentesDaOp'
import DetalhesDaOp from './DetalhesDaOp'

/** Seleção das OPs para liberar: as já liberadas não podem ser marcadas. */
export interface SelecaoFila {
  selecionadas: Set<number>
  onAlternar: (numeroOp: number) => void
  onAlternarTodas: () => void
}

interface Props {
  itens: ItemFila[]
  selecao: SelecaoFila
  onRemover: (numeroOp: number) => void
}

function LinhaFila({ item, selecao, onRemover }: { item: ItemFila } & Omit<Props, 'itens'>) {
  const [aberta, setAberta] = useState(false)

  return (
    <Fragment>
      <tr>
        <td>
          <Form.Check
            type="checkbox"
            aria-label={`Selecionar OP ${item.numeroOp}`}
            disabled={item.liberadaParaProducao}
            checked={selecao.selecionadas.has(item.numeroOp)}
            onChange={() => selecao.onAlternar(item.numeroOp)}
          />
        </td>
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
        <td>{item.liberadaParaProducao ? <Badge bg="success">Liberada</Badge> : '-'}</td>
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
export default function TabelaFila({ itens, selecao, onRemover }: Props) {
  const [ordenacao, setOrdenacao] = useState<Ordenacao>(null)
  const itensOrdenados = useMemo(
    () => (ordenacao ? ordenarItens(itens, ordenacao, (item) => item.detalhes) : itens),
    [itens, ordenacao],
  )

  const elegiveis = itens.filter((item) => !item.liberadaParaProducao)
  const todasMarcadas = elegiveis.length > 0 && elegiveis.every((item) => selecao.selecionadas.has(item.numeroOp))

  return (
    <Table striped hover responsive size="sm" className="align-middle">
      <thead>
        <tr>
          <th>
            <Form.Check
              type="checkbox"
              aria-label="Selecionar todas as OPs"
              disabled={elegiveis.length === 0}
              checked={todasMarcadas}
              onChange={selecao.onAlternarTodas}
            />
          </th>
          <CabecalhosOrdenaveis ordenacao={ordenacao} onOrdenar={setOrdenacao} />
          <th>Liberada</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {itensOrdenados.map((item) => (
          <LinhaFila key={item.numeroOp} item={item} selecao={selecao} onRemover={onRemover} />
        ))}
      </tbody>
    </Table>
  )
}
