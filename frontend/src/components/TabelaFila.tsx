import { Fragment, useMemo, useState } from 'react'
import { Form } from 'react-bootstrap'
import type { ItemFila } from '../api/fila'
import { usePaginacao } from '../hooks/usePaginacao'
import { ordenarItens, type Ordenacao } from '../utils/ordenarOps'
import { statusDaOp } from '../utils/statusOp'
import BadgeStatus from './BadgeStatus'
import CabecalhosOrdenaveis from './CabecalhosOrdenaveis'
import CelulasDadosOp from './CelulasDadosOp'
import ComponentesDaOp from './ComponentesDaOp'
import ConfirmarRemocao from './ConfirmarRemocao'
import DetalhesDaOp from './DetalhesDaOp'
import { IconeChevron } from './Icones'
import MenuAcoes from './MenuAcoes'
import Paginacao from './Paginacao'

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
  /** Valor que, ao mudar (ex.: filtro), volta a tabela à página 1. */
  reiniciarPaginaQuando?: unknown
}

interface PropsLinha {
  item: ItemFila
  selecao: SelecaoFila
  onPedirRemocao: (numeroOp: number) => void
}

function LinhaFila({ item, selecao, onPedirRemocao }: PropsLinha) {
  const [aberta, setAberta] = useState(false)
  const status = statusDaOp(item.detalhes?.dataEntrega ?? null, item.liberadaParaProducao)

  return (
    <Fragment>
      <tr
        className="linha-op"
        data-status={status}
        data-aberta={aberta}
        data-selecionada={selecao.selecionadas.has(item.numeroOp)}
      >
        <td className="col-fixa-1">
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
            <td className="num celula-numero col-fixa-2">{item.numeroOp}</td>
            <td colSpan={9} className="sem-dados">
              OP não encontrada no Sapiens (não está mais liberada).
            </td>
          </>
        )}
        <td>
          <BadgeStatus status={status === 'liberada' || status === 'desconhecida' ? status : 'pendente'} />
        </td>
        <td>
          <div className="acoes">
            <button
              type="button"
              className="botao-icone"
              aria-expanded={aberta}
              aria-label={`${aberta ? 'Ocultar' : 'Mostrar'} detalhes da OP ${item.numeroOp}`}
              disabled={!item.detalhes}
              onClick={() => setAberta(!aberta)}
            >
              <IconeChevron className="botao-icone__seta" />
            </button>
            <MenuAcoes numeroOp={item.numeroOp} onRemover={() => onPedirRemocao(item.numeroOp)} />
          </div>
        </td>
      </tr>
      {aberta && (
        <tr className="linha-painel" data-status={status}>
          <td colSpan={13}>
            <div className="painel">
              <DetalhesDaOp numeroOp={item.numeroOp} />
              <ComponentesDaOp numeroOp={item.numeroOp} />
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  )
}

/** Sem ordenação escolhida, mantém a ordem de inclusão devolvida pelo servidor. */
export default function TabelaFila({ itens, selecao, onRemover, reiniciarPaginaQuando }: Props) {
  const [ordenacao, setOrdenacao] = useState<Ordenacao>(null)
  const [removendo, setRemovendo] = useState<number | null>(null)
  const itensOrdenados = useMemo(
    () => (ordenacao ? ordenarItens(itens, ordenacao, (item) => item.detalhes) : itens),
    [itens, ordenacao],
  )
  const paginacao = usePaginacao(itensOrdenados, [ordenacao, reiniciarPaginaQuando])

  const elegiveis = itens.filter((item) => !item.liberadaParaProducao)
  const todasMarcadas = elegiveis.length > 0 && elegiveis.every((item) => selecao.selecionadas.has(item.numeroOp))

  return (
    <>
      <div className="tabela-rolavel">
        <table className="tabela-ops">
          <colgroup>
            <col style={{ width: 44 }} />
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
            <col style={{ width: 148 }} />
            <col style={{ width: 88 }} />
          </colgroup>
          <thead>
            <tr>
              <th className="col-fixa-1">
                <Form.Check
                  type="checkbox"
                  aria-label="Selecionar todas as OPs"
                  disabled={elegiveis.length === 0}
                  checked={todasMarcadas}
                  onChange={selecao.onAlternarTodas}
                />
              </th>
              <CabecalhosOrdenaveis ordenacao={ordenacao} onOrdenar={setOrdenacao} />
              <th scope="col">Status</th>
              <th>
                <span className="visually-hidden">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {paginacao.itens.map((item) => (
              <LinhaFila key={item.numeroOp} item={item} selecao={selecao} onPedirRemocao={setRemovendo} />
            ))}
          </tbody>
        </table>
      </div>
      <Paginacao {...paginacao} total={itensOrdenados.length} onIrPara={paginacao.irPara} />
      <ConfirmarRemocao
        numeroOp={removendo}
        onCancelar={() => setRemovendo(null)}
        onConfirmar={(numeroOp) => {
          setRemovendo(null)
          onRemover(numeroOp)
        }}
      />
    </>
  )
}
