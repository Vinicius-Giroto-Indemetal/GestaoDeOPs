import { Button } from 'react-bootstrap'

export interface ItemResumo {
  texto: string
  /** Cor de status da amostra (variável CSS), quando o item representa um status. */
  cor?: string
  discreto?: boolean
}

interface Props {
  resumo: ItemResumo[]
  rotuloAcao: string
  selecionadas: number
  onAcao: () => void
}

/** Faixa fixa no topo ao rolar: resumo em uma linha e a ação em lote, desabilitada com 0 selecionadas. */
export default function BarraDeAcao({ resumo, rotuloAcao, selecionadas, onAcao }: Props) {
  return (
    <div className="barra-acao">
      <ul className="resumo">
        {resumo.map(({ texto, cor, discreto }) => (
          <li key={texto} className={`resumo__item ${discreto ? 'resumo__item--discreto' : ''}`}>
            {cor && <span className="amostra" style={{ ['--cor' as string]: cor }} aria-hidden="true" />}
            {texto}
          </li>
        ))}
      </ul>
      <Button disabled={selecionadas === 0} onClick={onAcao}>
        {rotuloAcao} ({selecionadas})
      </Button>
    </div>
  )
}
