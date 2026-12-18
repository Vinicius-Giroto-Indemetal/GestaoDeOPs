import { useEffect, useState } from 'react'
import { Alert, Spinner, Table } from 'react-bootstrap'
import { buscarComponentesDaOp, type ComponenteOp } from '../api/ops'
import { formatarNumero } from '../utils/formatarNumero'

export default function ComponentesDaOp({ numeroOp }: { numeroOp: number }) {
  const [componentes, setComponentes] = useState<ComponenteOp[] | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true
    buscarComponentesDaOp(numeroOp)
      .then((dados) => ativo && setComponentes(dados))
      .catch((e) => ativo && setErro(e instanceof Error ? e.message : 'Erro ao buscar componentes.'))
    return () => {
      ativo = false
    }
  }, [numeroOp])

  if (erro) return <Alert variant="danger" className="mb-0">{erro}</Alert>
  if (!componentes) return <Spinner size="sm" animation="border" role="status" aria-label="Carregando componentes" />
  if (componentes.length === 0) return <span className="text-muted">OP sem componentes.</span>

  return (
    <Table size="sm" borderless className="mb-0">
      <thead>
        <tr>
          <th>Seq.</th>
          <th>Componente</th>
          <th>Derivação</th>
          <th>Descrição</th>
          <th>Família</th>
          <th className="text-end">Qtd. prevista</th>
        </tr>
      </thead>
      <tbody>
        {componentes.map((c) => (
          <tr key={c.sequencia}>
            <td>{c.sequencia}</td>
            <td>{c.codigoComponente}</td>
            <td>{c.derivacao}</td>
            <td>{c.descricao}</td>
            <td>{c.familia}</td>
            <td className="text-end">{c.quantidadePrevista === null ? '-' : formatarNumero(c.quantidadePrevista, 5)}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
