/** Converte 'yyyy-MM-dd' em 'dd/MM/yyyy' sem passar por Date (evita deslocamento de fuso). */
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

/** Converte 'yyyy-MM-ddTHH:mm:ss' em 'dd/MM/yyyy HH:mm' sem passar por Date. */
export function formatarDataHora(iso: string): string {
  const [data, hora = ''] = iso.split('T')
  return `${formatarData(data)} ${hora.slice(0, 5)}`.trim()
}
