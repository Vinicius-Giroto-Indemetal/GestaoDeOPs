/** Aplica a máscara 99.999.99999 mantendo apenas dígitos (máximo de 10 dígitos). */
export function mascararComponente(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 10)
  if (d.length <= 2) return d
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`
}
