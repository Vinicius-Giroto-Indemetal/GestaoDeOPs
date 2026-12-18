import { formatarNumero } from '../utils/formatarNumero'

interface Props {
  pagina: number
  totalPaginas: number
  primeiro: number
  ultimo: number
  total: number
  onIrPara: (pagina: number) => void
}

export default function Paginacao({ pagina, totalPaginas, primeiro, ultimo, total, onIrPara }: Props) {
  if (totalPaginas <= 1) return null

  return (
    <nav className="paginacao" aria-label="Paginação">
      <span className="paginacao__resumo">
        {formatarNumero(primeiro)}–{formatarNumero(ultimo)} de {formatarNumero(total)} OPs
      </span>
      <div className="paginacao__controles">
        <button type="button" disabled={pagina === 1} onClick={() => onIrPara(pagina - 1)}>
          Anterior
        </button>
        <span aria-live="polite">
          Página {pagina} de {totalPaginas}
        </span>
        <button type="button" disabled={pagina === totalPaginas} onClick={() => onIrPara(pagina + 1)}>
          Próxima
        </button>
      </div>
    </nav>
  )
}
