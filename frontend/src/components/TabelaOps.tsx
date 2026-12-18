import { Fragment, useMemo, useState } from 'react'
import { Form } from 'react-bootstrap'
import type { OpACustear } from '../api/ops'
import { usePaginacao } from '../hooks/usePaginacao'
import { ordenarOps, type Ordenacao } from '../utils/ordenarOps'
import { statusDaOp } from '../utils/statusOp'
import CabecalhosOrdenaveis from './CabecalhosOrdenaveis'
import CelulasDadosOp from './CelulasDadosOp'
import ComponentesDaOp from './ComponentesDaOp'
import { IconeChevron } from './Icones'
import Paginacao from './Paginacao'

/** Seleção das OPs para incluir na fila. */
export interface SelecaoOps {
  selecionadas: Set<number>
  onAlternar: (numeroOp: number) => void
  onAlternarTodas: () => void
}

function LinhaOp({ op, selecao }: { op: OpACustear; selecao?: SelecaoOps }) {
  const [aberta, setAberta] = useState(false)
  const status = statusDaOp(op.dataEntrega, false)

  return (
    <Fragment>
      <tr
        className="linha-op"
        data-status={status}
        data-aberta={aberta}
        data-selecionada={selecao?.selecionadas.has(op.numeroOp) ?? false}
      >
        {selecao && (
          <td className="col-fixa-1">
            <Form.Check
              type="checkbox"
              aria-label={`Selecionar OP ${op.numeroOp}`}
              checked={selecao.selecionadas.has(op.numeroOp)}
              onChange={() => selecao.onAlternar(op.numeroOp)}
            />
          </td>
        )}
        <CelulasDadosOp op={op} />
        <td>
          <div className="acoes">
            <button
              type="button"
              className="botao-icone"
              aria-expanded={aberta}
              aria-label={`${aberta ? 'Ocultar' : 'Mostrar'} componentes da OP ${op.numeroOp}`}
              onClick={() => setAberta(!aberta)}
            >
              <IconeChevron className="botao-icone__seta" />
            </button>
          </div>
        </td>
      </tr>
      {aberta && (
        <tr className="linha-painel" data-status={status}>
          <td colSpan={selecao ? 12 : 11}>
            <div className="painel">
              <ComponentesDaOp numeroOp={op.numeroOp} />
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  )
}

/** `reiniciarPaginaQuando`: valor que, ao mudar (ex.: nova busca), volta a tabela à página 1. */
export default function TabelaOps({
  ops,
  selecao,
  reiniciarPaginaQuando,
}: {
  ops: OpACustear[]
  selecao?: SelecaoOps
  reiniciarPaginaQuando?: unknown
}) {
  const [ordenacao, setOrdenacao] = useState<Ordenacao>(null)
  const opsOrdenadas = useMemo(() => ordenarOps(ops, ordenacao), [ops, ordenacao])
  const paginacao = usePaginacao(opsOrdenadas, [ordenacao, reiniciarPaginaQuando])

  const todasMarcadas = ops.length > 0 && ops.every((op) => selecao?.selecionadas.has(op.numeroOp))

  return (
    <>
    <div className="tabela-rolavel">
      <table className="tabela-ops">
        <colgroup>
          {selecao && <col style={{ width: 44 }} />}
          <col style={{ width: 110 }} />
          <col style={{ width: 110 }} />
          <col style={{ width: 160 }} />
          <col />
          <col style={{ width: 110 }} />
          <col style={{ width: 110 }} />
          <col style={{ width: 130 }} />
          <col style={{ width: 300 }} />
          <col style={{ width: 140 }} />
          <col style={{ width: 164 }} />
          <col style={{ width: 56 }} />
        </colgroup>
        <thead>
          <tr>
            {selecao && (
              <th className="col-fixa-1">
                <Form.Check
                  type="checkbox"
                  aria-label="Selecionar todas as OPs"
                  checked={todasMarcadas}
                  onChange={selecao.onAlternarTodas}
                />
              </th>
            )}
            <CabecalhosOrdenaveis ordenacao={ordenacao} onOrdenar={setOrdenacao} colunaPadrao="dataEntrega" />
            <th>
              <span className="visually-hidden">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {paginacao.itens.map((op) => (
            <LinhaOp key={`${op.numeroOp}-${op.numeroPedido}`} op={op} selecao={selecao} />
          ))}
        </tbody>
      </table>
    </div>
    <Paginacao {...paginacao} total={opsOrdenadas.length} onIrPara={paginacao.irPara} />
    </>
  )
}
