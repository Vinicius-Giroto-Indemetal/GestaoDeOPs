import { useEffect, useState } from 'react'
import { Alert, Col, Row, Spinner } from 'react-bootstrap'
import { buscarDetalheDaOp, type DetalheOp } from '../api/ops'
import { formatarNumero } from '../utils/formatarNumero'

const numeroOuTraco = (valor: number | null) => (valor === null ? '-' : formatarNumero(valor))

function Campo({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <Col xs={6} md={4} lg={2}>
      <div className="text-muted small">{rotulo}</div>
      <div className="fw-semibold">{valor}</div>
    </Col>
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

  if (erro) return <Alert variant="danger" className="mb-2">{erro}</Alert>
  if (!detalhe) return <Spinner size="sm" animation="border" role="status" aria-label="Carregando detalhes" />

  const dimensoes =
    detalhe.largura === null || detalhe.altura === null
      ? '-'
      : `${formatarNumero(detalhe.largura)} x ${formatarNumero(detalhe.altura)}`

  return (
    <Row className="g-3 mb-3">
      <Campo rotulo="Dimensões (mm)" valor={dimensoes} />
      <Campo rotulo="Nº de carreiras" valor={numeroOuTraco(detalhe.numeroCarreiras)} />
      <Campo rotulo="Qtd. etiquetas" valor={numeroOuTraco(detalhe.quantidadeEtiquetas)} />
      <Campo rotulo="Puxada" valor={formatarNumero(detalhe.puxada)} />
      <Campo rotulo="Quantidade prevista" valor={numeroOuTraco(detalhe.quantidadePrevista)} />
      <Campo rotulo="Largura do material (mm)" valor={formatarNumero(detalhe.larguraMaterial)} />
      <Campo rotulo="Metragem (m)" valor={numeroOuTraco(detalhe.metrosLineares)} />
    </Row>
  )
}
