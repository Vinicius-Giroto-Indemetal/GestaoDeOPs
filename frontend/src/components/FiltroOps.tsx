import { useState, type FormEvent } from 'react'
import { Button, Col, Dropdown, Form, Row } from 'react-bootstrap'
import type { FiltrosOps } from '../api/ops'
import { mascararComponente } from '../utils/mascaraComponente'
import { resumirSituacoes, SITUACOES_OP } from '../utils/situacoesOp'

interface Props {
  carregando: boolean
  onBuscar: (filtros: FiltrosOps) => void
}

export default function FiltroOps({ carregando, onBuscar }: Props) {
  const [numeroOp, setNumeroOp] = useState('')
  const [dataEntregaInicio, setDataEntregaInicio] = useState('')
  const [dataEntregaFim, setDataEntregaFim] = useState('')
  const [codigoComponente, setCodigoComponente] = useState('')
  const [larguraMaterial, setLarguraMaterial] = useState('')
  const [codigoFilial, setCodigoFilial] = useState('')
  const [situacoes, setSituacoes] = useState<string[]>([])

  function alternarSituacao(codigo: string) {
    setSituacoes((atuais) => (atuais.includes(codigo) ? atuais.filter((s) => s !== codigo) : [...atuais, codigo]))
  }

  // Com número da OP o período é opcional, mas se uma das datas for preenchida a outra também deve ser.
  const periodoObrigatorio = numeroOp.trim() === '' || dataEntregaInicio !== '' || dataEntregaFim !== ''

  const periodoInvalido =
    dataEntregaInicio !== '' && dataEntregaFim !== '' && dataEntregaInicio > dataEntregaFim

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (!periodoInvalido)
      onBuscar({ numeroOp, dataEntregaInicio, dataEntregaFim, codigoComponente, larguraMaterial, codigoFilial, situacoes })
  }

  return (
    <Form onSubmit={enviar} className="painel-filtros">
      <Row className="g-3 align-items-end">
        <Col xs={12} sm={6} md={2} lg={2}>
          <Form.Group controlId="numeroOp">
            <Form.Label>Nº da OP</Form.Label>
            <Form.Control
              type="text"
              inputMode="numeric"
              placeholder="Opcional"
              value={numeroOp}
              onChange={(e) => setNumeroOp(e.target.value.replace(/\D/g, ''))}
            />
          </Form.Group>
        </Col>
        <Col xs={12} sm={6} md={2} lg={2}>
          <Form.Group controlId="dataInicio">
            <Form.Label>Entrega de</Form.Label>
            <Form.Control
              type="date"
              required={periodoObrigatorio}
              value={dataEntregaInicio}
              onChange={(e) => setDataEntregaInicio(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col xs={12} sm={6} md={2} lg={2}>
          <Form.Group controlId="dataFim">
            <Form.Label>Entrega até</Form.Label>
            <Form.Control
              type="date"
              required={periodoObrigatorio}
              value={dataEntregaFim}
              isInvalid={periodoInvalido}
              onChange={(e) => setDataEntregaFim(e.target.value)}
            />
            <Form.Control.Feedback type="invalid">
              A data final deve ser maior ou igual à inicial.
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col xs={12} sm={6} md={3} lg={2}>
          <Form.Group controlId="codigoComponente">
            <Form.Label>Componente (opcional)</Form.Label>
            <Form.Control
              type="text"
              placeholder="99.999.99999"
              inputMode="numeric"
              maxLength={12}
              value={codigoComponente}
              onChange={(e) => setCodigoComponente(mascararComponente(e.target.value))}
            />
          </Form.Group>
        </Col>
        <Col xs={12} sm={6} md={3} lg={2}>
          <Form.Group controlId="larguraMaterial">
            <Form.Label>Largura do material (mm)</Form.Label>
            <Form.Control
              type="number"
              min={0}
              step="any"
              value={larguraMaterial}
              onChange={(e) => setLarguraMaterial(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col xs={12} sm={6} md={2} lg={1}>
          <Form.Group controlId="codigoFilial">
            <Form.Label>Filial</Form.Label>
            <Form.Select value={codigoFilial} onChange={(e) => setCodigoFilial(e.target.value)}>
              <option value="">Todas</option>
              <option value="1">1</option>
              <option value="3">3</option>
            </Form.Select>
          </Form.Group>
        </Col>
        <Col xs={12} sm={6} md={3} lg={2}>
          <Form.Group controlId="situacoes">
            <Form.Label>Situação da OP</Form.Label>
            <Dropdown autoClose="outside">
              <Dropdown.Toggle id="situacoes" variant="outline-secondary" className="w-100 text-start">
                {resumirSituacoes(situacoes)}
              </Dropdown.Toggle>
              <Dropdown.Menu className="px-3 py-2">
                {SITUACOES_OP.map(({ codigo, rotulo }) => (
                  <Form.Check
                    key={codigo}
                    type="checkbox"
                    id={`situacao-${codigo}`}
                    label={`${codigo} · ${rotulo}`}
                    checked={situacoes.includes(codigo)}
                    onChange={() => alternarSituacao(codigo)}
                  />
                ))}
              </Dropdown.Menu>
            </Dropdown>
          </Form.Group>
        </Col>
        <Col xs={12} sm={6} md={2} lg={1}>
          <Button type="submit" className="w-100" disabled={carregando || periodoInvalido}>
            {carregando ? 'Buscando...' : 'Buscar'}
          </Button>
        </Col>
      </Row>
    </Form>
  )
}
