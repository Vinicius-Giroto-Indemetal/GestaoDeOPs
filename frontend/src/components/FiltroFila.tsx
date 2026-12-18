import { Button, Col, Form, Row } from 'react-bootstrap'
import { FILTRO_FILA_VAZIO, filtroFilaAtivo, type FiltroFila as Filtro } from '../utils/filtrarFila'

interface Props {
  filtro: Filtro
  onChange: (filtro: Filtro) => void
}

export default function FiltroFila({ filtro, onChange }: Props) {
  const periodoInvalido =
    filtro.incluidaDe !== '' && filtro.incluidaAte !== '' && filtro.incluidaDe > filtro.incluidaAte

  return (
    <Form onSubmit={(e) => e.preventDefault()} className="mb-3">
      <Row className="g-3 align-items-end">
        <Col xs={12} sm={4} md={3}>
          <Form.Group controlId="filtroLiberada">
            <Form.Label>Liberada</Form.Label>
            <Form.Select
              value={filtro.liberada}
              onChange={(e) => onChange({ ...filtro, liberada: e.target.value as Filtro['liberada'] })}
            >
              <option value="">Todas</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </Form.Select>
          </Form.Group>
        </Col>
        <Col xs={12} sm={4} md={3}>
          <Form.Group controlId="incluidaDe">
            <Form.Label>Incluída de</Form.Label>
            <Form.Control
              type="date"
              value={filtro.incluidaDe}
              onChange={(e) => onChange({ ...filtro, incluidaDe: e.target.value })}
            />
          </Form.Group>
        </Col>
        <Col xs={12} sm={4} md={3}>
          <Form.Group controlId="incluidaAte">
            <Form.Label>Incluída até</Form.Label>
            <Form.Control
              type="date"
              value={filtro.incluidaAte}
              isInvalid={periodoInvalido}
              onChange={(e) => onChange({ ...filtro, incluidaAte: e.target.value })}
            />
            <Form.Control.Feedback type="invalid">
              A data final deve ser maior ou igual à inicial.
            </Form.Control.Feedback>
          </Form.Group>
        </Col>
        {filtroFilaAtivo(filtro) && (
          <Col xs={12} md={3}>
            <Button variant="outline-secondary" onClick={() => onChange(FILTRO_FILA_VAZIO)}>
              Limpar filtros
            </Button>
          </Col>
        )}
      </Row>
    </Form>
  )
}
