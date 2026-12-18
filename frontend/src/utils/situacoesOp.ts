/** Situações da OP no Sapiens (E900COP.SITORP). */
export const SITUACOES_OP = [
  { codigo: 'E', rotulo: 'Explodida' },
  { codigo: 'L', rotulo: 'Liberada' },
  { codigo: 'A', rotulo: 'Andamento' },
  { codigo: 'F', rotulo: 'Finalizada' },
  { codigo: 'C', rotulo: 'Cancelada' },
  { codigo: 'S', rotulo: 'Suspensa' },
  { codigo: 'R', rotulo: 'Reabilitada' },
] as const

/** Texto do botão do filtro: nenhuma marcada = todas as situações. */
export function resumirSituacoes(selecionadas: string[]): string {
  if (selecionadas.length === 0) return 'Todas'
  if (selecionadas.length <= 3) {
    return SITUACOES_OP.filter((s) => selecionadas.includes(s.codigo))
      .map((s) => s.codigo)
      .join(', ')
  }
  return `${selecionadas.length} situações`
}
