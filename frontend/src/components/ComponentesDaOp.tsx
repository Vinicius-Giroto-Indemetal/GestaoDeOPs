import { useEffect, useState } from 'react'
import { Alert, Spinner } from 'react-bootstrap'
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

  if (erro) {
    return (
      <Alert variant="danger" className="m-3">
        {erro}
        <span className="dica">Feche o painel e abra de novo para tentar outra vez.</span>
      </Alert>
    )
  }
  if (!componentes) {
    return (
      <div className="painel__carregando">
        <Spinner size="sm" animation="border" role="status" aria-label="Carregando componentes" />
      </div>
    )
  }
  if (componentes.length === 0) return <p className="painel__carregando mb-0 text-secondary">OP sem componentes.</p>

  return (
    <div className="componentes">
      <table>
        <thead>
          <tr>
            <th>Seq.</th>
            <th>Componente</th>
            <th>Derivação</th>
            <th>Descrição</th>
            <th>Família</th>
            <th className="num">Qtd. prevista</th>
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
              <td className="num">{c.quantidadePrevista === null ? '-' : formatarNumero(c.quantidadePrevista, 5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
