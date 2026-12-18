import { Button, Modal } from 'react-bootstrap'

interface Props {
  numeroOp: number | null
  onConfirmar: (numeroOp: number) => void
  onCancelar: () => void
}

export default function ConfirmarRemocao({ numeroOp, onConfirmar, onCancelar }: Props) {
  return (
    <Modal show={numeroOp !== null} onHide={onCancelar} centered aria-labelledby="titulo-remocao">
      <Modal.Body>
        <h2 id="titulo-remocao" className="modal-titulo">
          Remover a OP {numeroOp} da fila?
        </h2>
        <p className="mb-0 text-secondary">A OP volta para a lista de OPs a custear.</p>
      </Modal.Body>
      <Modal.Footer className="border-0 pt-0">
        <Button variant="outline-secondary" onClick={onCancelar}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={() => numeroOp !== null && onConfirmar(numeroOp)}>
          Remover OP
        </Button>
      </Modal.Footer>
    </Modal>
  )
}
