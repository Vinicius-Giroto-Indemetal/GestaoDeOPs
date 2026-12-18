import type { StatusOp } from '../utils/statusOp'
import { IconeCheck, IconeRelogio } from './Icones'

/** Liberada (ciano) ou Pendente (neutro): sempre ícone e texto, nunca só cor. */
export default function BadgeStatus({ status }: { status: StatusOp }) {
  if (status === 'liberada') {
    return (
      <span className="status-badge status-badge--liberada">
        <IconeCheck tamanho={13} />
        Liberada
      </span>
    )
  }
  if (status === 'desconhecida') {
    return <span className="status-badge status-badge--desconhecida">Fora do Sapiens</span>
  }
  return (
    <span className="status-badge status-badge--pendente">
      <IconeRelogio tamanho={13} />
      Pendente
    </span>
  )
}
