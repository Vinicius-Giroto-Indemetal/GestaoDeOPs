import { useState, type FormEvent } from 'react'
import { Button, Col, Form, Row } from 'react-bootstrap'

interface Props {
  carregando: boolean
  onBuscar: (dataInicio: string, dataFim: string) => void
}

export default function FiltroPeriodoEntrega({ carregando, onBuscar }: Props) {
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')

  const periodoInvalido = dataInicio !== '' && dataFim !== '' && dataInicio > dataFim

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (!periodoInvalido) onBuscar(dataInicio, dataFim)
  }

  return (
    <Form onSubmit={enviar} noValidate={false}>
      <Row className="g-3 align-items-end">
        <Col xs={12} sm={4} md={3}>
          <Form.Group controlId="dataInicio">
            <Form.Label>Entrega de</Form.Label>
            <Form.Control type="date" required value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
          </Form.Group>
        </Col>
        <Col xs={12} sm={4} md={3}>
          <Form.Group controlId="dataFim">
            <Form.Label>Entrega até</Form.Label>
            <Form.Control
              type="date"
              required
              value={dataFim}
              isInvalid={periodoInvalido}
              onChange={(e) => setDataFim(e.target.value)}
            />
            <Form.Control.Feedback type="invalid">
              A data final deve ser maior ou igual à inicial.
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        <Col xs={12} sm={4} md={3}>
          <Button type="submit" disabled={carregando || periodoInvalido}>
            {carregando ? 'Buscando...' : 'Buscar'}
          </Button>
        </Col>
      </Row>
    </Form>
  )
}
