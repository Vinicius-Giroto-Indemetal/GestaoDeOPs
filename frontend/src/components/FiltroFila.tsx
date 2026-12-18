import { Button, Col, Form, Row } from 'react-bootstrap'
import { FILTRO_FILA_VAZIO, filtroFilaAtivo, type FiltroFila as Filtro } from '../utils/filtrarFila'

interface Props {
  filtro: Filtro
  onChange: (filtro: Filtro) => void
}

export default function FiltroFila({ filtro, onChange }: Props) {
  return (
    <Form onSubmit={(e) => e.preventDefault()} className="painel-filtros">
      <Row className="g-3 align-items-end">
        <Col xs={12} sm={6} md={3} lg={2}>
          <Form.Group controlId="filtroLiberada">
            <Form.Label>Liberada</Form.Label>
            <Form.Select
              value={filtro.liberada}
              onChange={(e) => onChange({ liberada: e.target.value as Filtro['liberada'] })}
            >
              <option value="">Todas</option>
              <option value="sim">Sim</option>
              <option value="nao">Não</option>
            </Form.Select>
          </Form.Group>
        </Col>
        {filtroFilaAtivo(filtro) && (
          <Col xs={12} sm={6} md={3}>
            <Button variant="outline-secondary" onClick={() => onChange(FILTRO_FILA_VAZIO)}>
              Limpar filtro
            </Button>
          </Col>
        )}
      </Row>
    </Form>
  )
}
