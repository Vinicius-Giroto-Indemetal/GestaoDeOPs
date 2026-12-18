import { useEffect, useState } from 'react'
import { Alert, Spinner } from 'react-bootstrap'
import { buscarDetalheDaOp, type DetalheOp } from '../api/ops'
import { formatarMetros, formatarNumero } from '../utils/formatarNumero'

const numeroOuTraco = (valor: number | null) => (valor === null ? '-' : formatarNumero(valor))

function Campo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <dt>{rotulo}</dt>
      <dd>{valor}</dd>
    </div>
  )
}

export default function DetalhesDaOp({ numeroOp }: { numeroOp: number }) {
  const [detalhe, setDetalhe] = useState<DetalheOp | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true
    buscarDetalheDaOp(numeroOp)
      .then((dados) => ativo && setDetalhe(dados))
      .catch((e) => ativo && setErro(e instanceof Error ? e.message : 'Erro ao buscar detalhes.'))
    return () => {
      ativo = false
    }
  }, [numeroOp])

  if (erro) {
    return (
      <Alert variant="danger" className="m-3">
        {erro}
        <span className="dica">Feche o painel e abra de novo para tentar outra vez.</span>
      </Alert>
    )
  }
  if (!detalhe) {
    return (
      <div className="painel__carregando">
        <Spinner size="sm" animation="border" role="status" aria-label="Carregando detalhes" />
      </div>
    )
  }

  const dimensoes =
    detalhe.largura === null || detalhe.altura === null
      ? '-'
      : `${formatarNumero(detalhe.largura)} x ${formatarNumero(detalhe.altura)}`

  return (
    <dl className="faixa-resumo">
      <Campo rotulo="Dimensões (mm)" valor={dimensoes} />
      <Campo rotulo="Nº de carreiras" valor={numeroOuTraco(detalhe.numeroCarreiras)} />
      <Campo rotulo="Qtd. etiquetas" valor={numeroOuTraco(detalhe.quantidadeEtiquetas)} />
      <Campo rotulo="Puxada" valor={formatarNumero(detalhe.puxada)} />
      <Campo rotulo="Quantidade prevista" valor={numeroOuTraco(detalhe.quantidadePrevista)} />
      <Campo rotulo="Largura do material (mm)" valor={formatarNumero(detalhe.larguraMaterial)} />
      <Campo rotulo="Metragem (m)" valor={detalhe.metrosLineares === null ? '-' : formatarMetros(detalhe.metrosLineares)} />
    </dl>
  )
}
