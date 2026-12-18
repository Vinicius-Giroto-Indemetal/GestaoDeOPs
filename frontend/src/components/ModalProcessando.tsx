import { Modal, Spinner } from 'react-bootstrap'

/** Pop-up que bloqueia toda a tela (sem fechar por clique fora nem Esc) enquanto uma ação grava no banco. */
export default function ModalProcessando({ acao }: { acao: string | null }) {
  return (
    <Modal show={acao !== null} backdrop="static" keyboard={false} centered aria-label="Processando">
      <Modal.Body className="text-center py-4">
        <Spinner animation="border" role="status" aria-hidden="true" className="mb-3" />
        <h2 className="modal-titulo">Processando...</h2>
        <p className="mb-0 text-secondary">{acao}</p>
      </Modal.Body>
    </Modal>
  )
}
