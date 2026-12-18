export type StatusOp = 'liberada' | 'atrasada' | 'pendente' | 'desconhecida'

/** Data de hoje em 'yyyy-MM-dd', no fuso local. */
export function hojeIso(): string {
  const agora = new Date()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')
  return `${agora.getFullYear()}-${mes}-${dia}`
}

const diasDesdeEpoca = (iso: string) => {
  const [ano, mes, dia] = iso.split('-').map(Number)
  return Date.UTC(ano, mes - 1, dia) / 86_400_000
}

/** Quantos dias a entrega ('yyyy-MM-dd') passou de hoje; 0 se está no prazo. */
export const diasDeAtraso = (dataEntrega: string, hoje: string = hojeIso()) =>
  Math.max(0, diasDesdeEpoca(hoje) - diasDesdeEpoca(dataEntrega))

/** Liberada vale mais que atraso; sem dados da OP no Sapiens o status é desconhecido. */
export function statusDaOp(dataEntrega: string | null, liberada: boolean, hoje: string = hojeIso()): StatusOp {
  if (liberada) return 'liberada'
  if (dataEntrega === null) return 'desconhecida'
  return diasDeAtraso(dataEntrega, hoje) > 0 ? 'atrasada' : 'pendente'
}
